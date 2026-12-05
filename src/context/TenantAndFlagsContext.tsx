import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AuditLogEntry,
  FeatureFlagKey,
  FeatureFlagRecord,
  NavModuleId,
  RbacMatrix,
  RbacModuleKey,
  RbacPermissionLevel,
  TenantContext,
  UserRole,
} from '../types/pms';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_FEATURE_FLAGS,
  INITIAL_TENANTS,
} from '../data/mockData';
import {
  ApiResponseSource,
  flagsApi,
  isRemoteApiConfigured,
  setApiContextHeaders,
} from '../services/api';
import {
  DEFAULT_RBAC_MATRIX,
  getEffectiveModuleAccess,
} from '../utils/phase1Operations';

export interface RoleMeta {
  role: UserRole;
  labelAr: string;
  labelEn: string;
  shortCode: string;
  scopeSummary: string;
  canManageFlags: boolean;
  canSwitchProperty: boolean;
}

export const USER_ROLE_META: Record<UserRole, RoleMeta> = {
  super_admin: {
    role: 'super_admin',
    labelAr: 'مدير المنصة العام',
    labelEn: 'Super Admin',
    shortCode: 'SA',
    scopeSummary: 'صلاحية كاملة للفروع، الباقات، ومتجر الملحقات',
    canManageFlags: true,
    canSwitchProperty: true,
  },
  hotel_admin: {
    role: 'hotel_admin',
    labelAr: 'مدير الفندق',
    labelEn: 'Hotel Admin',
    shortCode: 'HA',
    scopeSummary: 'إدارة عمليات الفرع وتفعيل الملحقات المعتمدة',
    canManageFlags: true,
    canSwitchProperty: true,
  },
  front_desk: {
    role: 'front_desk',
    labelAr: 'المكتب الأمامي',
    labelEn: 'Front Desk',
    shortCode: 'FD',
    scopeSummary: 'الحجوزات، التسكين، والمغادرة السريعة',
    canManageFlags: false,
    canSwitchProperty: true,
  },
  housekeeping: {
    role: 'housekeeping',
    labelAr: 'التدبير المنزلي',
    labelEn: 'Housekeeping',
    shortCode: 'HK',
    scopeSummary: 'متابعة نظافة الأجنحة ومهام التفتيش',
    canManageFlags: false,
    canSwitchProperty: true,
  },
  accountant: {
    role: 'accountant',
    labelAr: 'المحاسب المالي',
    labelEn: 'Accountant',
    shortCode: 'AC',
    scopeSummary: 'الفواتير، الصناديق، التدقيق الليلي وZATCA',
    canManageFlags: false,
    canSwitchProperty: true,
  },
};

export const MODULE_FEATURE_FLAG_MAP: Partial<Record<NavModuleId, FeatureFlagKey>> = {
  sales_channels: 'channel_manager',
  hr_staff: 'hr_payroll',
  events_banquets: 'events_banquets',
};

const STORAGE_PREFIX = 'nexapms_flags_v1_';
const RBAC_STORAGE_KEY = 'nexapms_rbac_matrix_v1';

function readStoredFlags(propertyId: string): Partial<Record<FeatureFlagKey, boolean>> | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${propertyId}`);
    if (!raw) return null;
    return JSON.parse(raw) as Partial<Record<FeatureFlagKey, boolean>>;
  } catch {
    return null;
  }
}

function writeStoredFlags(propertyId: string, flags: FeatureFlagRecord[]): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const map: Record<string, boolean> = {};
    flags.forEach((f) => {
      map[f.key] = f.enabled;
    });
    window.localStorage.setItem(`${STORAGE_PREFIX}${propertyId}`, JSON.stringify(map));
  } catch {
    // Ignore storage quota or restricted iframe errors
  }
}

function readStoredRbacMatrix(): RbacMatrix {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return DEFAULT_RBAC_MATRIX;
    const raw = window.localStorage.getItem(RBAC_STORAGE_KEY);
    if (!raw) return DEFAULT_RBAC_MATRIX;
    const parsed = JSON.parse(raw) as Partial<RbacMatrix>;
    return {
      super_admin: { ...DEFAULT_RBAC_MATRIX.super_admin },
      hotel_admin: { ...DEFAULT_RBAC_MATRIX.hotel_admin, ...(parsed.hotel_admin || {}) },
      front_desk: { ...DEFAULT_RBAC_MATRIX.front_desk, ...(parsed.front_desk || {}) },
      housekeeping: { ...DEFAULT_RBAC_MATRIX.housekeeping, ...(parsed.housekeeping || {}) },
      accountant: { ...DEFAULT_RBAC_MATRIX.accountant, ...(parsed.accountant || {}) },
    };
  } catch {
    return DEFAULT_RBAC_MATRIX;
  }
}

function writeStoredRbacMatrix(matrix: RbacMatrix): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(RBAC_STORAGE_KEY, JSON.stringify(matrix));
  } catch {
    // Ignore storage errors
  }
}

export function formatNowTimestamp(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(
    now.getHours()
  )}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}

export interface RecordAuditInput {
  action: string;
  entityType: AuditLogEntry['entityType'];
  entityId: string;
  summary: string;
  severity?: AuditLogEntry['severity'];
}

export interface CreateTenantInput {
  propertyName: string;
  propertyNameEn: string;
  city: string;
  roomsCount: number;
  planTier: TenantContext['planTier'];
  currency: TenantContext['currency'];
  subscriptionStatus: NonNullable<TenantContext['subscriptionStatus']>;
  renewalDate: string;
  monthlyFeeUSD: number;
  adminEmail?: string;
  initialFlags?: Partial<Record<FeatureFlagKey, boolean>>;
}

export interface TenantAndFlagsContextValue {
  tenants: TenantContext[];
  activeTenant: TenantContext;
  currentRole: UserRole;
  currentRoleMeta: RoleMeta;
  featureFlags: Record<FeatureFlagKey, boolean>;
  flagRecords: FeatureFlagRecord[];
  flagsByProperty: Record<string, FeatureFlagRecord[]>;
  auditLogs: AuditLogEntry[];
  rbacMatrix: RbacMatrix;
  apiSource: ApiResponseSource;
  canManageFlags: boolean;
  switchProperty: (propertyId: string) => void;
  setCurrentRole: (role: UserRole) => void;
  isFeatureEnabled: (key: FeatureFlagKey) => boolean;
  isModuleEnabled: (moduleId: NavModuleId) => boolean;
  getModuleAccess: (moduleKey: RbacModuleKey) => RbacPermissionLevel;
  canAccessModule: (moduleKey: RbacModuleKey) => boolean;
  canEditModule: (moduleKey: RbacModuleKey) => boolean;
  updateRbacPermission: (
    targetRole: UserRole,
    moduleKey: RbacModuleKey,
    level: RbacPermissionLevel
  ) => Promise<{ ok: boolean; reason?: string }>;
  resetRbacMatrix: () => Promise<void>;
  recordAuditEvent: (input: RecordAuditInput) => Promise<void>;
  toggleFeatureFlag: (
    key: FeatureFlagKey
  ) => Promise<{ ok: boolean; enabled?: boolean; reason?: string }>;
  getFlagsForProperty: (propertyId: string) => FeatureFlagRecord[];
  toggleFeatureFlagForProperty: (
    propertyId: string,
    key: FeatureFlagKey
  ) => Promise<{ ok: boolean; enabled?: boolean; reason?: string }>;
  createTenant: (
    input: CreateTenantInput
  ) => Promise<{ ok: boolean; tenant?: TenantContext; reason?: string }>;
  updateTenantSubscription: (
    propertyId: string,
    updates: Partial<Pick<TenantContext, 'planTier' | 'subscriptionStatus' | 'renewalDate' | 'monthlyFeeUSD' | 'roomsCount'>>
  ) => Promise<{ ok: boolean; reason?: string }>;
}

const TenantAndFlagsContext = createContext<TenantAndFlagsContextValue | null>(null);

export const TenantAndFlagsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tenants, setTenants] = useState<TenantContext[]>(INITIAL_TENANTS);
  const [activeTenant, setActiveTenant] = useState<TenantContext>(INITIAL_TENANTS[0]);
  const [currentRole, setCurrentRoleState] = useState<UserRole>('super_admin');
  const [rbacMatrix, setRbacMatrix] = useState<RbacMatrix>(() => readStoredRbacMatrix());
  const [flagRecords, setFlagRecords] = useState<FeatureFlagRecord[]>(() => {
    const stored = readStoredFlags(INITIAL_TENANTS[0].propertyId);
    if (!stored) return INITIAL_FEATURE_FLAGS;
    return INITIAL_FEATURE_FLAGS.map((flag) => ({
      ...flag,
      enabled: typeof stored[flag.key] === 'boolean' ? stored[flag.key]! : flag.enabled,
    }));
  });
  const [flagsByProperty, setFlagsByProperty] = useState<Record<string, FeatureFlagRecord[]>>(() => {
    const map: Record<string, FeatureFlagRecord[]> = {};
    INITIAL_TENANTS.forEach((tenant) => {
      const stored = readStoredFlags(tenant.propertyId);
      map[tenant.propertyId] = INITIAL_FEATURE_FLAGS.map((flag) => ({
        ...flag,
        enabled:
          stored && typeof stored[flag.key] === 'boolean'
            ? stored[flag.key]!
            : tenant.propertyId === 'prop-redsea-03' && flag.key === 'events_banquets'
            ? false
            : flag.enabled,
      }));
    });
    return map;
  });
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [apiSource, setApiSource] = useState<ApiResponseSource>(() =>
    isRemoteApiConfigured() ? 'remote' : 'fallback'
  );

  // Keep API client headers synchronized with active tenant, property, and role
  useEffect(() => {
    setApiContextHeaders({
      tenantId: activeTenant.tenantId,
      propertyId: activeTenant.propertyId,
      userRole: currentRole,
    });
  }, [activeTenant.tenantId, activeTenant.propertyId, currentRole]);

  // Hydrate tenant catalog once on mount via /api/v1/flags/tenants
  useEffect(() => {
    let active = true;
    flagsApi.listTenants({ tenantId: activeTenant.tenantId }).then((res) => {
      if (!active) return;
      setApiSource(res.source);
      if (res.data.length > 0) {
        setTenants(res.data);
      }
    });
    return () => {
      active = false;
    };
  }, [activeTenant.tenantId]);

  // Reload feature flags & audit logs when active property changes
  useEffect(() => {
    let active = true;
    Promise.all([
      flagsApi.listFlags({
        tenantId: activeTenant.tenantId,
        propertyId: activeTenant.propertyId,
      }),
      flagsApi.listAuditLogs({
        tenantId: activeTenant.tenantId,
        propertyId: activeTenant.propertyId,
      }),
    ]).then(([flagsRes, logsRes]) => {
      if (!active) return;
      setApiSource(flagsRes.source);
      const stored = readStoredFlags(activeTenant.propertyId);
      const mergedFlags = flagsRes.data.map((flag) => ({
        ...flag,
        enabled: stored && typeof stored[flag.key] === 'boolean' ? stored[flag.key]! : flag.enabled,
      }));
      setFlagRecords(mergedFlags);
      setFlagsByProperty((prev) => ({
        ...prev,
        [activeTenant.propertyId]: mergedFlags,
      }));
      setAuditLogs(logsRes.data);
    });
    return () => {
      active = false;
    };
  }, [activeTenant.tenantId, activeTenant.propertyId]);

  const featureFlags = useMemo<Record<FeatureFlagKey, boolean>>(() => {
    return flagRecords.reduce(
      (acc, flag) => {
        acc[flag.key] = flag.enabled;
        return acc;
      },
      {
        ai_pricing: true,
        channel_manager: true,
        smart_key: true,
        hr_payroll: true,
        events_banquets: true,
      } as Record<FeatureFlagKey, boolean>
    );
  }, [flagRecords]);

  const currentRoleMeta = USER_ROLE_META[currentRole];

  const getModuleAccess = useCallback(
    (moduleKey: RbacModuleKey): RbacPermissionLevel =>
      getEffectiveModuleAccess(rbacMatrix, currentRole, moduleKey),
    [rbacMatrix, currentRole]
  );

  const canAccessModule = useCallback(
    (moduleKey: RbacModuleKey): boolean => getModuleAccess(moduleKey) !== 'none',
    [getModuleAccess]
  );

  const canEditModule = useCallback(
    (moduleKey: RbacModuleKey): boolean => getModuleAccess(moduleKey) === 'full',
    [getModuleAccess]
  );

  const canManageFlags = useMemo(
    () => getModuleAccess('plugin_store') === 'full',
    [getModuleAccess]
  );

  const recordAuditEvent = useCallback(
    async (input: RecordAuditInput) => {
      const auditRes = await flagsApi.appendAuditLog({
        tenantId: activeTenant.tenantId,
        propertyId: activeTenant.propertyId,
        timestamp: formatNowTimestamp(),
        actorName: currentRoleMeta.labelAr,
        actorRole: currentRole,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId,
        summary: input.summary,
        severity: input.severity ?? 'info',
        ipAddress: '10.24.8.14',
      });
      setAuditLogs((prev) => [auditRes.data, ...prev]);
    },
    [activeTenant.tenantId, activeTenant.propertyId, currentRole, currentRoleMeta.labelAr]
  );

  const isFeatureEnabled = useCallback(
    (key: FeatureFlagKey) => Boolean(featureFlags[key]),
    [featureFlags]
  );

  const isModuleEnabled = useCallback(
    (moduleId: NavModuleId) => {
      const requiredFlag = MODULE_FEATURE_FLAG_MAP[moduleId];
      if (!requiredFlag) return true;
      return Boolean(featureFlags[requiredFlag]);
    },
    [featureFlags]
  );

  const switchProperty = useCallback(
    (propertyId: string) => {
      const next = tenants.find((t) => t.propertyId === propertyId);
      if (!next || next.propertyId === activeTenant.propertyId) return;

      setApiContextHeaders({
        tenantId: next.tenantId,
        propertyId: next.propertyId,
        userRole: currentRole,
      });
      setActiveTenant(next);

      flagsApi
        .appendAuditLog({
          tenantId: next.tenantId,
          propertyId: next.propertyId,
          timestamp: formatNowTimestamp(),
          actorName: currentRoleMeta.labelAr,
          actorRole: currentRole,
          action: 'PROPERTY_CONTEXT_SWITCHED',
          entityType: 'tenant',
          entityId: next.propertyId,
          summary: `تبديل سياق التشغيل النشط إلى ${next.propertyName} (${next.currency})`,
          severity: 'info',
          ipAddress: '10.24.8.14',
        })
        .then((res) => {
          setAuditLogs((prev) => [res.data, ...prev]);
        });
    },
    [tenants, activeTenant.propertyId, currentRole, currentRoleMeta.labelAr]
  );

  const setCurrentRole = useCallback(
    (role: UserRole) => {
      if (role === currentRole) return;
      setCurrentRoleState(role);
      setApiContextHeaders({
        tenantId: activeTenant.tenantId,
        propertyId: activeTenant.propertyId,
        userRole: role,
      });

      const nextMeta = USER_ROLE_META[role];
      flagsApi
        .appendAuditLog({
          tenantId: activeTenant.tenantId,
          propertyId: activeTenant.propertyId,
          timestamp: formatNowTimestamp(),
          actorName: nextMeta.labelAr,
          actorRole: role,
          action: 'RBAC_ROLE_SWITCHED',
          entityType: 'rbac',
          entityId: role,
          summary: `تفعيل الدور التشغيلي: ${nextMeta.labelAr} (${nextMeta.labelEn})`,
          severity: 'info',
          ipAddress: '10.24.8.14',
        })
        .then((res) => {
          setAuditLogs((prev) => [res.data, ...prev]);
        });
    },
    [currentRole, activeTenant.tenantId, activeTenant.propertyId]
  );

  const updateRbacPermission = useCallback(
    async (
      targetRole: UserRole,
      moduleKey: RbacModuleKey,
      level: RbacPermissionLevel
    ): Promise<{ ok: boolean; reason?: string }> => {
      if (getModuleAccess('rbac_audit') !== 'full') {
        return {
          ok: false,
          reason: `صلاحية "${currentRoleMeta.labelAr}" لا تسمح بتعديل مصفوفة الصلاحيات.`,
        };
      }
      if (targetRole === 'super_admin') {
        return {
          ok: false,
          reason: 'صلاحيات مدير المنصة العام (Super Admin) محمية ولا يمكن تقليصها.',
        };
      }

      setRbacMatrix((prev) => {
        const next: RbacMatrix = {
          ...prev,
          [targetRole]: {
            ...prev[targetRole],
            [moduleKey]: level,
          },
        };
        writeStoredRbacMatrix(next);
        return next;
      });

      const levelLabel = level === 'full' ? 'تحكم كامل' : level === 'read' ? 'عرض فقط' : 'محجوب';
      await recordAuditEvent({
        action: 'RBAC_PERMISSION_UPDATED',
        entityType: 'rbac',
        entityId: `${targetRole}:${moduleKey}`,
        summary: `تعديل صلاحية "${USER_ROLE_META[targetRole].labelAr}" على وحدة (${moduleKey}) إلى "${levelLabel}"`,
        severity: level === 'none' ? 'warning' : 'info',
      });

      return { ok: true };
    },
    [getModuleAccess, currentRoleMeta.labelAr, recordAuditEvent]
  );

  const resetRbacMatrix = useCallback(async () => {
    setRbacMatrix(DEFAULT_RBAC_MATRIX);
    writeStoredRbacMatrix(DEFAULT_RBAC_MATRIX);
    await recordAuditEvent({
      action: 'RBAC_MATRIX_RESET',
      entityType: 'rbac',
      entityId: 'default_policy',
      summary: 'استعادة مصفوفة الصلاحيات الافتراضية المعتمدة للنظام',
      severity: 'warning',
    });
  }, [recordAuditEvent]);

  const toggleFeatureFlag = useCallback(
    async (
      key: FeatureFlagKey
    ): Promise<{ ok: boolean; enabled?: boolean; reason?: string }> => {
      if (!canManageFlags) {
        return {
          ok: false,
          reason: `صلاحية "${currentRoleMeta.labelAr}" لا تسمح بتعديل وحدات الملحقات. يتطلب دور مدير الفندق أو مدير المنصة.`,
        };
      }

      const target = flagRecords.find((f) => f.key === key);
      if (!target) {
        return { ok: false, reason: 'الوحدة غير موجودة.' };
      }

      const nextEnabled = !target.enabled;
      const response = await flagsApi.toggleFlag(key, nextEnabled, {
        tenantId: activeTenant.tenantId,
        propertyId: activeTenant.propertyId,
      });
      setApiSource(response.source);

      setFlagRecords((prev) => {
        const nextList = prev.map((item) =>
          item.key === key ? { ...item, enabled: nextEnabled } : item
        );
        writeStoredFlags(activeTenant.propertyId, nextList);
        setFlagsByProperty((map) => ({ ...map, [activeTenant.propertyId]: nextList }));
        return nextList;
      });

      await recordAuditEvent({
        action: nextEnabled ? 'FEATURE_FLAG_ENABLED' : 'FEATURE_FLAG_DISABLED',
        entityType: 'feature_flag',
        entityId: key,
        summary: `${nextEnabled ? 'تفعيل' : 'تعطيل'} الملحق "${target.nameAr}" في ${activeTenant.propertyName}`,
        severity: nextEnabled ? 'info' : 'warning',
      });

      return { ok: true, enabled: nextEnabled };
    },
    [
      canManageFlags,
      currentRoleMeta.labelAr,
      flagRecords,
      activeTenant.tenantId,
      activeTenant.propertyId,
      activeTenant.propertyName,
      recordAuditEvent,
    ]
  );

  const getFlagsForProperty = useCallback(
    (propertyId: string): FeatureFlagRecord[] => {
      if (flagsByProperty[propertyId]) {
        return flagsByProperty[propertyId];
      }
      const stored = readStoredFlags(propertyId);
      return INITIAL_FEATURE_FLAGS.map((flag) => ({
        ...flag,
        enabled: stored && typeof stored[flag.key] === 'boolean' ? stored[flag.key]! : flag.enabled,
      }));
    },
    [flagsByProperty]
  );

  const toggleFeatureFlagForProperty = useCallback(
    async (
      propertyId: string,
      key: FeatureFlagKey
    ): Promise<{ ok: boolean; enabled?: boolean; reason?: string }> => {
      if (currentRole !== 'super_admin') {
        return {
          ok: false,
          reason: 'إدارة الملحقات البرمجية على مستوى المنصة متاحة حصراً لدور مدير المنصة العام (Super Admin).',
        };
      }
      const targetTenant = tenants.find((t) => t.propertyId === propertyId);
      if (!targetTenant) {
        return { ok: false, reason: 'الفندق / المستأجر غير موجود.' };
      }

      const currentList = getFlagsForProperty(propertyId);
      const targetFlag = currentList.find((f) => f.key === key);
      if (!targetFlag) {
        return { ok: false, reason: 'الملحق غير موجود.' };
      }

      const nextEnabled = !targetFlag.enabled;
      const response = await flagsApi.toggleFlag(key, nextEnabled, {
        tenantId: targetTenant.tenantId,
        propertyId,
      });
      setApiSource(response.source);

      const nextList = currentList.map((item) =>
        item.key === key ? { ...item, enabled: nextEnabled } : item
      );
      writeStoredFlags(propertyId, nextList);
      setFlagsByProperty((prev) => ({ ...prev, [propertyId]: nextList }));

      if (propertyId === activeTenant.propertyId) {
        setFlagRecords(nextList);
      }

      await recordAuditEvent({
        action: nextEnabled ? 'TENANT_FLAG_ENABLED' : 'TENANT_FLAG_DISABLED',
        entityType: 'feature_flag',
        entityId: `${propertyId}:${key}`,
        summary: `${nextEnabled ? 'تفعيل' : 'تعطيل'} الملحق "${targetFlag.nameAr}" لفرع ${targetTenant.propertyName}`,
        severity: nextEnabled ? 'info' : 'warning',
      });

      return { ok: true, enabled: nextEnabled };
    },
    [currentRole, tenants, getFlagsForProperty, activeTenant.propertyId, recordAuditEvent]
  );

  const createTenant = useCallback(
    async (
      input: CreateTenantInput
    ): Promise<{ ok: boolean; tenant?: TenantContext; reason?: string }> => {
      if (currentRole !== 'super_admin') {
        return {
          ok: false,
          reason: 'إضافة فندق أو مستأجر جديد متاحة حصراً لدور مدير المنصة العام (Super Admin).',
        };
      }

      const slug = input.propertyNameEn
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 14) || 'hotel';
      const propertyId = `prop-${slug}-${String(tenants.length + 1).padStart(2, '0')}`;

      const newTenant: TenantContext = {
        tenantId: activeTenant.tenantId,
        propertyId,
        propertyName: input.propertyName.trim(),
        propertyNameEn: input.propertyNameEn.trim().toUpperCase(),
        city: input.city.trim(),
        roomsCount: input.roomsCount,
        planTier: input.planTier,
        currency: input.currency,
        subscriptionStatus: input.subscriptionStatus,
        renewalDate: input.renewalDate,
        monthlyFeeUSD: input.monthlyFeeUSD,
        adminEmail: input.adminEmail?.trim() || undefined,
      };

      const res = await flagsApi.createTenant(newTenant, input.initialFlags);
      setApiSource(res.source);

      const initialFlagRecords = INITIAL_FEATURE_FLAGS.map((flag) => ({
        ...flag,
        enabled:
          input.initialFlags && typeof input.initialFlags[flag.key] === 'boolean'
            ? input.initialFlags[flag.key]!
            : flag.enabled,
      }));
      writeStoredFlags(res.data.propertyId, initialFlagRecords);

      setTenants((prev) => [...prev, res.data]);
      setFlagsByProperty((prev) => ({
        ...prev,
        [res.data.propertyId]: initialFlagRecords,
      }));

      await recordAuditEvent({
        action: 'TENANT_CREATED',
        entityType: 'tenant',
        entityId: res.data.propertyId,
        summary: `إضافة فندق/مستأجر جديد "${res.data.propertyName}" (${res.data.planTier} · ${res.data.roomsCount} غرفة)`,
        severity: 'info',
      });

      return { ok: true, tenant: res.data };
    },
    [currentRole, tenants.length, activeTenant.tenantId, recordAuditEvent]
  );

  const updateTenantSubscription = useCallback(
    async (
      propertyId: string,
      updates: Partial<
        Pick<
          TenantContext,
          'planTier' | 'subscriptionStatus' | 'renewalDate' | 'monthlyFeeUSD' | 'roomsCount'
        >
      >
    ): Promise<{ ok: boolean; reason?: string }> => {
      if (currentRole !== 'super_admin') {
        return {
          ok: false,
          reason: 'تعديل حالة الاشتراك متاح حصراً لدور مدير المنصة العام (Super Admin).',
        };
      }
      const target = tenants.find((t) => t.propertyId === propertyId);
      if (!target) {
        return { ok: false, reason: 'المستأجر غير موجود.' };
      }

      const res = await flagsApi.updateTenant(propertyId, updates, {
        tenantId: target.tenantId,
      });
      setApiSource(res.source);

      setTenants((prev) =>
        prev.map((t) => (t.propertyId === propertyId ? { ...t, ...updates } : t))
      );
      if (activeTenant.propertyId === propertyId) {
        setActiveTenant((prev) => ({ ...prev, ...updates }));
      }

      await recordAuditEvent({
        action: 'TENANT_SUBSCRIPTION_UPDATED',
        entityType: 'tenant',
        entityId: propertyId,
        summary: `تحديث اشتراك "${target.propertyName}" (${updates.planTier || target.planTier} · ${updates.subscriptionStatus || target.subscriptionStatus})`,
        severity: updates.subscriptionStatus === 'suspended' ? 'warning' : 'info',
      });

      return { ok: true };
    },
    [currentRole, tenants, activeTenant.propertyId, recordAuditEvent]
  );

  const value = useMemo<TenantAndFlagsContextValue>(
    () => ({
      tenants,
      activeTenant,
      currentRole,
      currentRoleMeta,
      featureFlags,
      flagRecords,
      flagsByProperty,
      auditLogs,
      rbacMatrix,
      apiSource,
      canManageFlags,
      switchProperty,
      setCurrentRole,
      isFeatureEnabled,
      isModuleEnabled,
      getModuleAccess,
      canAccessModule,
      canEditModule,
      updateRbacPermission,
      resetRbacMatrix,
      recordAuditEvent,
      toggleFeatureFlag,
      getFlagsForProperty,
      toggleFeatureFlagForProperty,
      createTenant,
      updateTenantSubscription,
    }),
    [
      tenants,
      activeTenant,
      currentRole,
      currentRoleMeta,
      featureFlags,
      flagRecords,
      flagsByProperty,
      auditLogs,
      rbacMatrix,
      apiSource,
      canManageFlags,
      switchProperty,
      setCurrentRole,
      isFeatureEnabled,
      isModuleEnabled,
      getModuleAccess,
      canAccessModule,
      canEditModule,
      updateRbacPermission,
      resetRbacMatrix,
      recordAuditEvent,
      toggleFeatureFlag,
      getFlagsForProperty,
      toggleFeatureFlagForProperty,
      createTenant,
      updateTenantSubscription,
    ]
  );

  return (
    <TenantAndFlagsContext.Provider value={value}>
      {children}
    </TenantAndFlagsContext.Provider>
  );
};

export function useTenantAndFlags(): TenantAndFlagsContextValue {
  const ctx = useContext(TenantAndFlagsContext);
  if (!ctx) {
    throw new Error('useTenantAndFlags must be used within TenantAndFlagsProvider');
  }
  return ctx;
}
