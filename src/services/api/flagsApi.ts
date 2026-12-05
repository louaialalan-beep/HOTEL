import {
  AuditLogEntry,
  FeatureFlagKey,
  FeatureFlagRecord,
  TenantContext,
} from '../../types/pms';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_FEATURE_FLAGS,
  INITIAL_TENANTS,
} from '../../data/mockData';
import { apiRequest, ApiResponse, getApiContextHeaders } from './client';

let localTenantsStore: TenantContext[] = INITIAL_TENANTS.map((t) => ({ ...t }));
let localFlagsByProperty: Record<string, FeatureFlagRecord[]> = {};
let localAuditLogs: AuditLogEntry[] = INITIAL_AUDIT_LOGS.map((entry) => ({ ...entry }));

function getOrInitFlagsForProperty(
  propertyId: string,
  overrides?: Partial<Record<FeatureFlagKey, boolean>>
): FeatureFlagRecord[] {
  if (!localFlagsByProperty[propertyId]) {
    localFlagsByProperty[propertyId] = INITIAL_FEATURE_FLAGS.map((flag) => ({
      ...flag,
      enabled:
        overrides && typeof overrides[flag.key] === 'boolean'
          ? overrides[flag.key]!
          : propertyId === 'prop-redsea-03' && flag.key === 'events_banquets'
          ? false
          : flag.enabled,
    }));
  }
  return localFlagsByProperty[propertyId];
}

export const flagsApi = {
  async listTenants(
    options: { tenantId?: string; baseUrlOverride?: string; fetchImpl?: typeof fetch } = {}
  ): Promise<ApiResponse<TenantContext[]>> {
    return apiRequest<TenantContext[]>('/api/v1/flags/tenants', {
      method: 'GET',
      tenantId: options.tenantId,
      baseUrlOverride: options.baseUrlOverride,
      fetchImpl: options.fetchImpl,
      fallback: () => localTenantsStore.map((t) => ({ ...t })),
    });
  },

  async createTenant(
    tenant: TenantContext,
    initialFlags?: Partial<Record<FeatureFlagKey, boolean>>,
    options: { baseUrlOverride?: string; fetchImpl?: typeof fetch } = {}
  ): Promise<ApiResponse<TenantContext>> {
    return apiRequest<TenantContext>('/api/v1/flags/tenants', {
      method: 'POST',
      tenantId: tenant.tenantId,
      propertyId: tenant.propertyId,
      body: { tenant, initial_flags: initialFlags },
      baseUrlOverride: options.baseUrlOverride,
      fetchImpl: options.fetchImpl,
      fallback: () => {
        const created: TenantContext = { ...tenant };
        localTenantsStore = [...localTenantsStore, created];
        getOrInitFlagsForProperty(created.propertyId, initialFlags);
        return created;
      },
    });
  },

  async updateTenant(
    propertyId: string,
    updates: Partial<TenantContext>,
    options: { tenantId?: string; baseUrlOverride?: string; fetchImpl?: typeof fetch } = {}
  ): Promise<ApiResponse<TenantContext | null>> {
    const ctx = getApiContextHeaders();
    const tenantId = options.tenantId || ctx.tenantId;
    return apiRequest<TenantContext | null>(`/api/v1/flags/tenants/${propertyId}`, {
      method: 'PATCH',
      tenantId,
      propertyId,
      body: updates,
      baseUrlOverride: options.baseUrlOverride,
      fetchImpl: options.fetchImpl,
      fallback: () => {
        let updated: TenantContext | null = null;
        localTenantsStore = localTenantsStore.map((t) => {
          if (t.propertyId === propertyId) {
            updated = { ...t, ...updates };
            return updated;
          }
          return t;
        });
        return updated;
      },
    });
  },

  async listFlags(
    options: { tenantId?: string; propertyId?: string; baseUrlOverride?: string; fetchImpl?: typeof fetch } = {}
  ): Promise<ApiResponse<FeatureFlagRecord[]>> {
    const ctx = getApiContextHeaders();
    const tenantId = options.tenantId || ctx.tenantId;
    const propertyId = options.propertyId || ctx.propertyId;

    return apiRequest<FeatureFlagRecord[]>('/api/v1/flags', {
      method: 'GET',
      tenantId,
      propertyId,
      baseUrlOverride: options.baseUrlOverride,
      fetchImpl: options.fetchImpl,
      query: { property_id: propertyId },
      fallback: () => getOrInitFlagsForProperty(propertyId).map((f) => ({ ...f })),
    });
  },

  async toggleFlag(
    key: FeatureFlagKey,
    enabled: boolean,
    options: { tenantId?: string; propertyId?: string; baseUrlOverride?: string; fetchImpl?: typeof fetch } = {}
  ): Promise<ApiResponse<FeatureFlagRecord | null>> {
    const ctx = getApiContextHeaders();
    const tenantId = options.tenantId || ctx.tenantId;
    const propertyId = options.propertyId || ctx.propertyId;

    return apiRequest<FeatureFlagRecord | null>(`/api/v1/flags/${key}`, {
      method: 'PATCH',
      tenantId,
      propertyId,
      baseUrlOverride: options.baseUrlOverride,
      fetchImpl: options.fetchImpl,
      body: { enabled, property_id: propertyId },
      fallback: () => {
        const list = getOrInitFlagsForProperty(propertyId);
        let updated: FeatureFlagRecord | null = null;
        localFlagsByProperty[propertyId] = list.map((flag) => {
          if (flag.key === key) {
            updated = { ...flag, enabled };
            return updated;
          }
          return flag;
        });
        return updated;
      },
    });
  },

  async listAuditLogs(
    options: { tenantId?: string; propertyId?: string } = {}
  ): Promise<ApiResponse<AuditLogEntry[]>> {
    const ctx = getApiContextHeaders();
    const tenantId = options.tenantId || ctx.tenantId;
    const propertyId = options.propertyId || ctx.propertyId;

    return apiRequest<AuditLogEntry[]>('/api/v1/flags/audit-logs', {
      method: 'GET',
      tenantId,
      propertyId,
      query: { property_id: propertyId },
      fallback: () =>
        localAuditLogs
          .filter((entry) => entry.tenantId === tenantId)
          .map((entry) => ({ ...entry })),
    });
  },

  async appendAuditLog(
    entry: Omit<AuditLogEntry, 'id'>
  ): Promise<ApiResponse<AuditLogEntry>> {
    return apiRequest<AuditLogEntry>('/api/v1/flags/audit-logs', {
      method: 'POST',
      tenantId: entry.tenantId,
      propertyId: entry.propertyId,
      body: entry,
      fallback: () => {
        const created: AuditLogEntry = {
          ...entry,
          id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        };
        localAuditLogs = [created, ...localAuditLogs];
        return created;
      },
    });
  },

  resetLocalStore(): void {
    localTenantsStore = INITIAL_TENANTS.map((t) => ({ ...t }));
    localFlagsByProperty = {};
    localAuditLogs = INITIAL_AUDIT_LOGS.map((entry) => ({ ...entry }));
  },
};
