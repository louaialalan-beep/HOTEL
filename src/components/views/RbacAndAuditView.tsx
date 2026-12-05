import React, { useMemo, useState } from 'react';
import {
  ShieldCheck,
  History,
  Search,
  RotateCcw,
  ArrowRight,
  Lock,
  CheckCircle2,
  Eye,
  Ban,
  Download,
  AlertTriangle,
  Users,
} from 'lucide-react';
import {
  AuditLogEntry,
  RbacModuleKey,
  RbacPermissionLevel,
  UserRole,
} from '../../types/pms';
import { useTenantAndFlags, USER_ROLE_META } from '../../context/TenantAndFlagsContext';
import { filterAuditLogs } from '../../utils/phase1Operations';
import { AccessDeniedGuard } from '../common/AccessDeniedGuard';

interface RbacAndAuditViewProps {
  onBackToCommand: () => void;
  onNotify: (message: string) => void;
}

const ROLES_ORDER: UserRole[] = [
  'super_admin',
  'hotel_admin',
  'front_desk',
  'housekeeping',
  'accountant',
];

const RBAC_MODULES: { key: RbacModuleKey; code: string; labelAr: string; group: string }[] = [
  { key: 'operations_command', code: 'UI-001', labelAr: 'مركز قيادة العمليات', group: 'المكتب الأمامي' },
  { key: 'reservation_wizard', code: 'UI-003', labelAr: 'محرك إنشاء الحجوزات', group: 'المكتب الأمامي' },
  { key: 'folio_management', code: 'UI-005', labelAr: 'محفظة وتقسيم الفواتير', group: 'المالية' },
  { key: 'guest_directory', code: 'UI-009', labelAr: 'أرشيف وسجل النزلاء 360°', group: 'علاقات النزلاء' },
  { key: 'housekeeping_matrix', code: 'UI-021', labelAr: 'مصفوفة التدبير الفندقي الحية', group: 'العمليات' },
  { key: 'night_audit', code: 'UI-078', labelAr: 'مركز التدقيق الليلي التلقائي', group: 'المالية' },
  { key: 'plugin_store', code: 'UI-PM0', labelAr: 'متجر الملحقات والإضافات', group: 'SaaS والإعدادات' },
  { key: 'rbac_audit', code: 'UI-114', labelAr: 'الصلاحيات وسجل التدقيق الأمني', group: 'الأمن والحوكمة' },
];

const LEVEL_CYCLE: RbacPermissionLevel[] = ['full', 'read', 'none'];

const LEVEL_META: Record<
  RbacPermissionLevel,
  { label: string; className: string; icon: React.ComponentType<{ className?: string }> }
> = {
  full: {
    label: 'تحكم كامل',
    className: 'bg-[#EAF1EE] text-[#154230] border border-[#154230]/25 hover:bg-[#DCE8E2]',
    icon: CheckCircle2,
  },
  read: {
    label: 'عرض فقط',
    className: 'bg-[#F7F1E6] text-[#6B5229] border border-[#D2B887] hover:bg-[#E6E2DA]',
    icon: Eye,
  },
  none: {
    label: 'محجوب',
    className: 'bg-[#F5ECEC] text-[#5D1E21] border border-[#E3D2D3] hover:bg-[#E3D2D3]/60',
    icon: Ban,
  },
};

export const RbacAndAuditView: React.FC<RbacAndAuditViewProps> = ({
  onBackToCommand,
  onNotify,
}) => {
  const {
    activeTenant,
    currentRoleMeta,
    rbacMatrix,
    auditLogs,
    canAccessModule,
    canEditModule,
    updateRbacPermission,
    resetRbacMatrix,
  } = useTenantAndFlags();

  const [activeTab, setActiveTab] = useState<'rbac' | 'audit'>('rbac');

  // Audit Log Advanced Filter state
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [entityFilter, setEntityFilter] = useState<'all' | AuditLogEntry['entityType']>('all');
  const [severityFilter, setSeverityFilter] = useState<'all' | AuditLogEntry['severity']>('all');
  const [timeRange, setTimeRange] = useState<'all' | 'today' | 'last_hour' | 'last_24h'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const hasAccess = canAccessModule('rbac_audit');
  const canEditRbac = canEditModule('rbac_audit');

  const filteredLogs = useMemo(
    () =>
      filterAuditLogs(auditLogs, {
        role: roleFilter,
        entityType: entityFilter,
        severity: severityFilter,
        timeRange,
        searchQuery,
      }),
    [auditLogs, roleFilter, entityFilter, severityFilter, timeRange, searchQuery]
  );

  const warningCount = useMemo(
    () => auditLogs.filter((l) => l.severity === 'warning' || l.severity === 'critical').length,
    [auditLogs]
  );

  const flagEventsCount = useMemo(
    () => auditLogs.filter((l) => l.entityType === 'feature_flag').length,
    [auditLogs]
  );

  if (!hasAccess) {
    return (
      <AccessDeniedGuard
        screenCode="UI-114"
        screenTitle="الصلاحيات وسجل التدقيق الأمني"
        requiredRolesHint="مدير المنصة، مدير الفندق، أو المحاسب المالي (للعرض)"
        onBackToCommand={onBackToCommand}
      />
    );
  }

  const handleCyclePermission = async (role: UserRole, moduleKey: RbacModuleKey) => {
    if (!canEditRbac) {
      onNotify(`صلاحية "${currentRoleMeta.labelAr}" للعرض فقط في مصفوفة الصلاحيات.`);
      return;
    }
    if (role === 'super_admin') {
      onNotify('صلاحيات مدير المنصة العام (Super Admin) محمية ولا يمكن تعديلها.');
      return;
    }
    const current = rbacMatrix[role][moduleKey];
    const next = LEVEL_CYCLE[(LEVEL_CYCLE.indexOf(current) + 1) % LEVEL_CYCLE.length];
    const res = await updateRbacPermission(role, moduleKey, next);
    if (!res.ok) {
      onNotify(res.reason || 'تعذر تحديث الصلاحية.');
      return;
    }
    onNotify(
      `تم تحديث صلاحية "${USER_ROLE_META[role].labelAr}" إلى "${LEVEL_META[next].label}" وتسجيل الحركة أمنياً.`
    );
  };

  const handleExportAuditCsv = () => {
    const header = 'timestamp,actorName,actorRole,action,entityType,entityId,propertyId,severity,summary';
    const rows = filteredLogs.map((l) =>
      [
        l.timestamp,
        `"${l.actorName}"`,
        l.actorRole,
        l.action,
        l.entityType,
        l.entityId,
        l.propertyId,
        l.severity,
        `"${l.summary.replace(/"/g, '""')}"`,
      ].join(',')
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexapms-audit-${activeTenant.propertyId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify(`تم تصدير ${filteredLogs.length} سجل تدقيق أمني بصيغة CSV.`);
  };

  return (
    <div
      className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#F8F9FA] select-none"
      style={{ direction: 'rtl' }}
      data-testid="rbac-audit-view"
    >
      {/* Top Banner */}
      <div className="bg-white p-4 rounded-[18px] border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#154230] text-white flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-bold font-mono px-2 py-0.5 rounded-[8px] bg-[#101111] text-white">
                {activeTab === 'rbac' ? 'UI-114' : 'UI-116'}
              </span>
              <h1 className="text-lg font-bold text-[#101111]">
                الصلاحيات وسجل التدقيق الأمني
              </h1>
              <span className="text-xs text-[#6A7470]">
                {activeTenant.propertyName} · X-Tenant-ID: {activeTenant.tenantId}
              </span>
            </div>
            <p className="text-xs text-[#6A7470] mt-0.5">
              إدارة مصفوفة صلاحيات الأدوار الخمسة (RBAC) ومراقبة الحركات الحساسة وتغييرات الملحقات لحظياً.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Primary Tabs */}
          <div className="h-[34px] p-[3px] rounded-[10px] border border-[#CDD3D0] bg-white flex items-center gap-1">
            <button
              type="button"
              data-testid="tab-rbac-matrix"
              onClick={() => setActiveTab('rbac')}
              className={`h-[26px] px-3 rounded-[7px] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeTab === 'rbac'
                  ? 'bg-[#154230] text-white'
                  : 'text-[#3A4440] hover:bg-[#F2F4F3]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>مصفوفة الصلاحيات (RBAC)</span>
            </button>
            <button
              type="button"
              data-testid="tab-security-audit"
              onClick={() => setActiveTab('audit')}
              className={`h-[26px] px-3 rounded-[7px] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeTab === 'audit'
                  ? 'bg-[#154230] text-white'
                  : 'text-[#3A4440] hover:bg-[#F2F4F3]'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>سجل التدقيق الأمني ({auditLogs.length})</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onBackToCommand}
            className="h-[34px] px-3.5 rounded-[10px] text-[13px] font-medium border border-[#CDD3D0] bg-white text-[#3A4440] hover:bg-[#F2F4F3] flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowRight className="w-4 h-4 text-[#154230]" />
            <span>العودة</span>
          </button>
        </div>
      </div>

      {/* Mandatory 5-Card KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="h-[84px] rounded-[18px] px-4 py-3 bg-[#154230] text-white border border-[#0D2D20] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="text-xs text-[#DCE8E2]">الأدوار المعتمدة (RBAC)</div>
            <div className="text-2xl font-bold font-mono tabular-nums">{ROLES_ORDER.length}</div>
          </div>
        </div>

        <div className="h-[84px] rounded-[18px] px-4 py-3 bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#EAF1EE] text-[#154230] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-[#6A7470]">الوحدات المحمية</div>
            <div className="text-2xl font-bold text-[#101111] font-mono tabular-nums">
              {RBAC_MODULES.length}
            </div>
          </div>
        </div>

        <div className="h-[84px] rounded-[18px] px-4 py-3 bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#EAF1EE] text-[#154230] flex items-center justify-center shrink-0">
            <History className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-[#6A7470]">إجمالي سجلات التدقيق</div>
            <div className="text-2xl font-bold text-[#101111] font-mono tabular-nums">
              {auditLogs.length}
            </div>
          </div>
        </div>

        <div className="h-[84px] rounded-[18px] px-4 py-3 bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F7F1E6] text-[#A6824A] flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-[#6A7470]">حركات الملحقات UI-PM0</div>
            <div className="text-2xl font-bold text-[#6B5229] font-mono tabular-nums">
              {flagEventsCount}
            </div>
          </div>
        </div>

        <div className="h-[84px] rounded-[18px] px-4 py-3 bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F5ECEC] text-[#5D1E21] flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-[#6A7470]">تنبيهات أمنية / تحذيرات</div>
            <div className="text-2xl font-bold text-[#5D1E21] font-mono tabular-nums">
              {warningCount}
            </div>
          </div>
        </div>
      </div>

      {/* TAB 1: RBAC Matrix (UI-114) */}
      {activeTab === 'rbac' && (
        <div
          className="rounded-[18px] bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden"
          data-testid="rbac-matrix-panel"
        >
          <div className="p-4 border-b border-[rgba(16,34,28,0.07)] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-bold text-[#101111]">
                مصفوفة صلاحيات الأدوار على وحدات النظام (UI-114)
              </h2>
              <p className="text-xs text-[#6A7470] mt-0.5">
                اضغط على أي خلية لتبديل مستوى الوصول بين (تحكم كامل ← عرض فقط ← محجوب). يسري التعديل لحظياً على حماية الشاشات.
              </p>
            </div>

            {canEditRbac && (
              <button
                type="button"
                onClick={async () => {
                  await resetRbacMatrix();
                  onNotify('تمت استعادة مصفوفة الصلاحيات الافتراضية المعتمدة.');
                }}
                className="h-[34px] px-3 rounded-[10px] border border-[#CDD3D0] bg-white text-xs font-semibold text-[#3A4440] hover:bg-[#F2F4F3] flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>استعادة الافتراضي</span>
              </button>
            )}
          </div>

          {!canEditRbac && (
            <div className="mx-4 mt-3 rounded-[12px] bg-[#F5ECEC] border border-[#E3D2D3] px-3.5 py-2 text-xs text-[#5D1E21]">
              دور <strong>{currentRoleMeta.labelAr}</strong> يملك صلاحية عرض فقط لمصفوفة الصلاحيات.
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="h-[50px] text-xs font-medium text-[#6A7470] bg-[#F8F9FA] border-b border-[rgba(16,34,28,0.07)]">
                  <th className="px-4 font-bold text-[#101111] min-w-[230px]">الوحدة / الشاشة</th>
                  {ROLES_ORDER.map((roleKey) => (
                    <th key={roleKey} className="px-3 text-center font-bold text-[#101111]">
                      <div>{USER_ROLE_META[roleKey].labelAr}</div>
                      <div className="text-[11px] font-mono font-normal text-[#6A7470]">
                        {roleKey}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {RBAC_MODULES.map((mod) => (
                  <tr
                    key={mod.key}
                    className="h-[56px] border-b border-[rgba(16,34,28,0.05)] hover:bg-[#EDF3F0]/40 transition-colors"
                  >
                    <td className="px-4">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#F2F4F3] text-[#154230]">
                          {mod.code}
                        </span>
                        <div>
                          <div className="text-[13.5px] font-bold text-[#101111]">
                            {mod.labelAr}
                          </div>
                          <div className="text-[11px] text-[#6A7470]">{mod.group}</div>
                        </div>
                      </div>
                    </td>

                    {ROLES_ORDER.map((roleKey) => {
                      const level = rbacMatrix[roleKey][mod.key];
                      const meta = LEVEL_META[level];
                      const Icon = meta.icon;
                      const isLockedSuperAdmin = roleKey === 'super_admin';

                      return (
                        <td key={roleKey} className="px-3 text-center">
                          <button
                            type="button"
                            disabled={!canEditRbac || isLockedSuperAdmin}
                            data-testid={`rbac-cell-${roleKey}-${mod.key}`}
                            onClick={() => handleCyclePermission(roleKey, mod.key)}
                            className={`h-7 px-2.5 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                              meta.className
                            } ${
                              !canEditRbac || isLockedSuperAdmin
                                ? 'opacity-80 cursor-default'
                                : 'cursor-pointer'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5 shrink-0" />
                            <span>{meta.label}</span>
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: Security Audit Log (UI-116) */}
      {activeTab === 'audit' && (
        <div
          className="rounded-[18px] bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden"
          data-testid="security-audit-panel"
        >
          {/* Advanced Filter Bar */}
          <div className="p-4 border-b border-[rgba(16,34,28,0.07)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative w-[220px]">
                <Search className="w-4 h-4 text-[#6A7470] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  data-testid="audit-search-input"
                  aria-label="بحث بالمستخدم أو نوع الحدث"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="بحث بالمستخدم، الحدث، أو الملخص..."
                  className="w-full h-9 pr-9 pl-3 rounded-[10px] text-[13px] bg-[#F2F4F3] border border-[#CDD3D0] focus:border-[#154230] focus:bg-white focus:outline-none"
                />
              </div>

              <select
                data-testid="audit-role-filter"
                aria-label="تصفية سجل التدقيق حسب الدور"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as 'all' | UserRole)}
                className="h-9 px-3 rounded-[10px] text-[13px] border border-[#CDD3D0] bg-white"
              >
                <option value="all">جميع الأدوار</option>
                {ROLES_ORDER.map((r) => (
                  <option key={r} value={r}>
                    {USER_ROLE_META[r].labelAr}
                  </option>
                ))}
              </select>

              <select
                data-testid="audit-time-filter"
                aria-label="تصفية سجل التدقيق حسب الفترة الزمنية"
                value={timeRange}
                onChange={(e) =>
                  setTimeRange(e.target.value as 'all' | 'today' | 'last_hour' | 'last_24h')
                }
                className="h-9 px-3 rounded-[10px] text-[13px] border border-[#CDD3D0] bg-white"
              >
                <option value="all">كامل الأرشيف الزمني</option>
                <option value="last_hour">آخر ساعة</option>
                <option value="last_24h">آخر 24 ساعة</option>
                <option value="today">اليوم المالي الحالي</option>
              </select>

              <select
                aria-label="تصفية حسب نوع الكيان"
                value={entityFilter}
                onChange={(e) =>
                  setEntityFilter(e.target.value as 'all' | AuditLogEntry['entityType'])
                }
                className="h-9 px-3 rounded-[10px] text-[13px] border border-[#CDD3D0] bg-white"
              >
                <option value="all">كل الكيانات</option>
                <option value="feature_flag">ملحقات UI-PM0</option>
                <option value="rbac">الصلاحيات RBAC</option>
                <option value="night_audit">التدقيق الليلي</option>
                <option value="room">الغرف والتدبير</option>
                <option value="tenant">تبديل الفروع</option>
              </select>

              <select
                aria-label="تصفية حسب مستوى الأهمية"
                value={severityFilter}
                onChange={(e) =>
                  setSeverityFilter(e.target.value as 'all' | AuditLogEntry['severity'])
                }
                className="h-9 px-3 rounded-[10px] text-[13px] border border-[#CDD3D0] bg-white"
              >
                <option value="all">كل المستويات</option>
                <option value="info">اعتيادي</option>
                <option value="warning">تنبيه</option>
                <option value="critical">حرج</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setRoleFilter('all');
                  setEntityFilter('all');
                  setSeverityFilter('all');
                  setTimeRange('all');
                  setSearchQuery('');
                }}
                className="h-9 px-3 rounded-[10px] text-xs font-medium border border-[#CDD3D0] bg-white text-[#3A4440] hover:bg-[#F2F4F3] flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>مسح</span>
              </button>

              <button
                type="button"
                onClick={handleExportAuditCsv}
                className="h-9 px-3.5 rounded-[10px] text-xs font-semibold bg-[#154230] text-white hover:bg-[#1B5640] flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>تصدير CSV</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="h-[46px] text-xs font-medium text-[#6A7470] bg-[#F8F9FA] border-b border-[rgba(16,34,28,0.07)]">
                  <th className="px-4 font-semibold text-[#101111]">التوقيت</th>
                  <th className="px-4 font-semibold text-[#101111]">المستخدم والدور</th>
                  <th className="px-4 font-semibold text-[#101111]">الحركة الحساسة</th>
                  <th className="px-4 font-semibold text-[#101111]">الكيان / الفرع</th>
                  <th className="px-4 font-semibold text-[#101111]">التفاصيل</th>
                  <th className="px-4 font-semibold text-[#101111]">الأهمية</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-xs text-[#6A7470]">
                      لا توجد سجلات مطابقة لمعايير البحث والفلترة الحالية.
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((entry) => (
                    <tr
                      key={entry.id}
                      data-testid={`audit-row-${entry.action}`}
                      className="h-[54px] text-[13px] border-b border-[rgba(16,34,28,0.05)] hover:bg-[#EDF3F0]/40 transition-colors"
                    >
                      <td
                        dir="ltr"
                        className="px-4 font-mono text-xs text-[#6A7470] tabular-nums whitespace-nowrap"
                      >
                        {entry.timestamp}
                      </td>
                      <td className="px-4 whitespace-nowrap">
                        <div className="font-semibold text-[#101111]">{entry.actorName}</div>
                        <div className="text-xs text-[#6A7470]">
                          {USER_ROLE_META[entry.actorRole]?.labelAr || entry.actorRole}
                        </div>
                      </td>
                      <td
                        dir="ltr"
                        className="px-4 font-mono text-xs font-semibold text-[#154230] whitespace-nowrap"
                      >
                        {entry.action}
                      </td>
                      <td
                        dir="ltr"
                        className="px-4 font-mono text-xs text-[#3A4440] whitespace-nowrap"
                      >
                        {entry.entityId} · {entry.propertyId}
                      </td>
                      <td className="px-4 text-[#3A4440] max-w-md">{entry.summary}</td>
                      <td className="px-4 whitespace-nowrap">
                        <span
                          className={`h-6 px-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 ${
                            entry.severity === 'critical' || entry.severity === 'warning'
                              ? 'bg-[#F5ECEC] text-[#5D1E21]'
                              : 'bg-[#EAF1EE] text-[#154230]'
                          }`}
                        >
                          <span className="w-[7px] h-[7px] rounded-full bg-current" />
                          <span>
                            {entry.severity === 'critical'
                              ? 'حرج'
                              : entry.severity === 'warning'
                              ? 'تنبيه'
                              : 'اعتيادي'}
                          </span>
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
