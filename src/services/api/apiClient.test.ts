import test from 'node:test';
import assert from 'node:assert/strict';
import {
  apiRequest,
  buildApiUrl,
  buildTenantRequestHeaders,
  setApiContextHeaders,
} from './client';
import { reservationsApi } from './reservationsApi';
import { roomsApi } from './roomsApi';
import { foliosApi } from './foliosApi';
import { flagsApi } from './flagsApi';

test('buildApiUrl normalizes /api/v1 prefix and appends query params cleanly', () => {
  assert.equal(
    buildApiUrl('https://api.nexapms.io', '/reservations', { property_id: 'prop-ghr-01' }),
    'https://api.nexapms.io/api/v1/reservations?property_id=prop-ghr-01'
  );
  assert.equal(
    buildApiUrl('https://api.nexapms.io', '/api/v1/rooms', { floor: 5 }),
    'https://api.nexapms.io/api/v1/rooms?floor=5'
  );
});

test('apiRequest attaches X-Tenant-ID, X-Property-ID, and X-User-Role headers on remote calls', async () => {
  let capturedUrl = '';
  let capturedHeaders: Record<string, string> = {};

  const mockFetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    capturedUrl = String(input);
    capturedHeaders = (init?.headers as Record<string, string>) || {};
    return new Response(JSON.stringify({ ok: true, count: 3 }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }) as typeof fetch;

  setApiContextHeaders({
    tenantId: 'tenant-nexa-group',
    propertyId: 'prop-damascus-02',
    userRole: 'hotel_admin',
  });

  const res = await apiRequest<{ ok: boolean; count: number }>('/api/v1/rooms', {
    baseUrlOverride: 'https://fastapi.nexapms.local',
    fetchImpl: mockFetch,
    fallback: () => ({ ok: false, count: 0 }),
  });

  assert.equal(res.source, 'remote');
  assert.equal(res.data.count, 3);
  assert.equal(capturedUrl, 'https://fastapi.nexapms.local/api/v1/rooms');
  assert.equal(capturedHeaders['X-Tenant-ID'], 'tenant-nexa-group');
  assert.equal(capturedHeaders['X-Property-ID'], 'prop-damascus-02');
  assert.equal(capturedHeaders['X-User-Role'], 'hotel_admin');
});

test('apiRequest falls back to local data when VITE_API_BASE_URL is empty or remote fetch fails', async () => {
  const emptyBaseRes = await apiRequest<string[]>('/api/v1/flags', {
    baseUrlOverride: '',
    fallback: () => ['ai_pricing', 'smart_key'],
  });
  assert.equal(emptyBaseRes.source, 'fallback');
  assert.deepEqual(emptyBaseRes.data, ['ai_pricing', 'smart_key']);

  const failingFetch = (async () => {
    throw new Error('ECONNREFUSED');
  }) as unknown as typeof fetch;

  const networkFailRes = await apiRequest<string[]>('/api/v1/flags', {
    baseUrlOverride: 'https://unreachable.local',
    fetchImpl: failingFetch,
    fallback: () => ['fallback_ok'],
  });
  assert.equal(networkFailRes.source, 'fallback');
  assert.deepEqual(networkFailRes.data, ['fallback_ok']);
});

test('reservationsApi and roomsApi isolate records per propertyId in fallback mode', async () => {
  reservationsApi.resetLocalStore();
  roomsApi.resetLocalStore();

  const riyadhRes = await reservationsApi.list({
    tenantId: 'tenant-nexa-group',
    propertyId: 'prop-ghr-01',
    baseUrlOverride: '',
  });
  const damascusRes = await reservationsApi.list({
    tenantId: 'tenant-nexa-group',
    propertyId: 'prop-damascus-02',
    baseUrlOverride: '',
  });

  assert.equal(riyadhRes.source, 'fallback');
  assert.equal(damascusRes.source, 'fallback');
  assert.ok(riyadhRes.data.length > 0);
  assert.ok(damascusRes.data.length > 0);
  assert.ok(riyadhRes.data.every((r) => r.propertyId === 'prop-ghr-01'));
  assert.ok(damascusRes.data.every((r) => r.propertyId === 'prop-damascus-02'));

  const damascusRooms = await roomsApi.list({
    tenantId: 'tenant-nexa-group',
    propertyId: 'prop-damascus-02',
    baseUrlOverride: '',
  });
  assert.ok(damascusRooms.data.length > 0);
  assert.ok(damascusRooms.data.every((r) => r.propertyId === 'prop-damascus-02'));
});

test('flagsApi toggles feature flags per property and foliosApi returns night audit summary', async () => {
  flagsApi.resetLocalStore();
  foliosApi.resetLocalStore();

  const toggled = await flagsApi.toggleFlag('channel_manager', false, {
    tenantId: 'tenant-nexa-group',
    propertyId: 'prop-ghr-01',
    baseUrlOverride: '',
  });
  assert.equal(toggled.data?.enabled, false);

  const afterList = await flagsApi.listFlags({
    tenantId: 'tenant-nexa-group',
    propertyId: 'prop-ghr-01',
    baseUrlOverride: '',
  });
  const cmFlag = afterList.data.find((f) => f.key === 'channel_manager');
  assert.equal(cmFlag?.enabled, false);

  const auditRes = await foliosApi.getNightAuditSummary({
    tenantId: 'tenant-nexa-group',
    propertyId: 'prop-damascus-02',
  });
  assert.equal(auditRes.data?.propertyId, 'prop-damascus-02');
  assert.equal(auditRes.data?.status, 'balanced');

  const headers = buildTenantRequestHeaders({
    tenantId: 'tenant-nexa-group',
    propertyId: 'prop-ghr-01',
    userRole: 'accountant',
  });
  assert.equal(headers['X-Tenant-ID'], 'tenant-nexa-group');
});
