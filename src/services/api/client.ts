import { UserRole } from '../../types/pms';
import { DEFAULT_PROPERTY_ID, DEFAULT_TENANT_ID } from '../../data/mockData';

export type ApiResponseSource = 'remote' | 'fallback';

export interface ApiRequestOptions<T> {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined>;
  headers?: Record<string, string>;
  tenantId?: string;
  propertyId?: string;
  userRole?: UserRole;
  timeoutMs?: number;
  baseUrlOverride?: string;
  fetchImpl?: typeof fetch;
  fallback: () => T | Promise<T>;
}

export interface ApiResponse<T> {
  data: T;
  source: ApiResponseSource;
  status: number;
  tenantId: string;
  propertyId: string;
  endpoint: string;
}

interface ActiveApiHeaderContext {
  tenantId: string;
  propertyId: string;
  userRole: UserRole;
}

const activeContext: ActiveApiHeaderContext = {
  tenantId: DEFAULT_TENANT_ID,
  propertyId: DEFAULT_PROPERTY_ID,
  userRole: 'super_admin',
};

export function setApiContextHeaders(ctx: Partial<ActiveApiHeaderContext>): void {
  if (ctx.tenantId) activeContext.tenantId = ctx.tenantId;
  if (ctx.propertyId) activeContext.propertyId = ctx.propertyId;
  if (ctx.userRole) activeContext.userRole = ctx.userRole;
}

export function getApiContextHeaders(): ActiveApiHeaderContext {
  return { ...activeContext };
}

export function getApiBaseUrl(override?: string): string {
  if (typeof override === 'string') {
    return override.trim().replace(/\/+$/, '');
  }
  const env = (import.meta as { env?: Record<string, string | undefined> }).env;
  const raw = env?.VITE_API_BASE_URL ?? '';
  return raw.trim().replace(/\/+$/, '');
}

export function isRemoteApiConfigured(override?: string): boolean {
  return getApiBaseUrl(override).length > 0;
}

export function buildApiUrl(
  baseUrl: string,
  path: string,
  query?: Record<string, string | number | boolean | undefined>
): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const fullPath = normalizedPath.startsWith('/api/v1')
    ? normalizedPath
    : `/api/v1${normalizedPath}`;
  const params = new URLSearchParams();

  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        params.set(key, String(value));
      }
    });
  }

  const queryString = params.toString();
  const suffix = queryString ? `?${queryString}` : '';
  return `${baseUrl}${fullPath}${suffix}`;
}

export function buildTenantRequestHeaders(options: {
  tenantId?: string;
  propertyId?: string;
  userRole?: UserRole;
  headers?: Record<string, string>;
}): Record<string, string> {
  const tenantId = options.tenantId || activeContext.tenantId;
  const propertyId = options.propertyId || activeContext.propertyId;
  const userRole = options.userRole || activeContext.userRole;

  return {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    'X-Tenant-ID': tenantId,
    'X-Property-ID': propertyId,
    'X-User-Role': userRole,
    ...options.headers,
  };
}

/**
 * Unified NexaPMS API client.
 * - Reads VITE_API_BASE_URL for FastAPI backend integration (/api/v1/*).
 * - Always attaches X-Tenant-ID, X-Property-ID, and X-User-Role headers.
 * - Automatically falls back to local deterministic data when no backend is configured or reachable.
 */
export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions<T>
): Promise<ApiResponse<T>> {
  const tenantId = options.tenantId || activeContext.tenantId;
  const propertyId = options.propertyId || activeContext.propertyId;
  const baseUrl = getApiBaseUrl(options.baseUrlOverride);
  const endpoint = buildApiUrl(baseUrl, path, options.query);
  const method = options.method || 'GET';

  if (!baseUrl) {
    const data = await options.fallback();
    return {
      data,
      source: 'fallback',
      status: 200,
      tenantId,
      propertyId,
      endpoint,
    };
  }

  const fetchFn = options.fetchImpl ?? globalThis.fetch;
  const controller = new AbortController();
  const timeoutMs = options.timeoutMs ?? 5000;
  const timeoutHandle = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const headers = buildTenantRequestHeaders({
      tenantId,
      propertyId,
      userRole: options.userRole,
      headers: options.headers,
    });

    const response = await fetchFn(endpoint, {
      method,
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} on ${endpoint}`);
    }

    const payload = (await response.json()) as T;
    return {
      data: payload,
      source: 'remote',
      status: response.status,
      tenantId,
      propertyId,
      endpoint,
    };
  } catch {
    const data = await options.fallback();
    return {
      data,
      source: 'fallback',
      status: 200,
      tenantId,
      propertyId,
      endpoint,
    };
  } finally {
    clearTimeout(timeoutHandle);
  }
}
