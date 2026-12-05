import React, { useMemo, useState } from 'react';
import {
  Blocks,
  Sparkles,
  Share2,
  KeyRound,
  Briefcase,
  PartyPopper,
  ShieldCheck,
  Lock,
  Building2,
  Crown,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  History,
  Server,
} from 'lucide-react';
import { FeatureFlagKey, FeatureFlagRecord, PlanTier } from '../../types/pms';
import { useTenantAndFlags, USER_ROLE_META } from '../../context/TenantAndFlagsContext';
import { AccessDeniedGuard } from '../common/AccessDeniedGuard';

interface PluginStoreViewProps {
  onBackToCommand: () => void;
  onNotify: (message: string) => void;
}

const FLAG_ICONS: Record<FeatureFlagKey, React.ComponentType<{ className?: string }>> = {
  ai_pricing: Sparkles,
  channel_manager: Share2,
  smart_key: KeyRound,
  hr_payroll: Briefcase,
  events_banquets: PartyPopper,
};

const CATEGORY_LABELS: Record<FeatureFlagRecord['category'], string> = {
  revenue: 'الإيرادات والتسعير الذكي',
  distribution: 'التوزيع والقنوات',
  iot: 'الأقفال وإنترنت الأشياء',
  operations: 'الموارد البشرية والعمليات',
  events: 'الفعاليات والقاعات',
};

const PLAN_LABELS: Record<PlanTier, string> = {
  starter: 'الباقة الأساسية (Starter)',
  professional: 'الباقة الاحترافية (Professional)',
  enterprise: 'الباقة المؤسسية (Enterprise)',
};

const MODULE_LABELS_AR: Record<string, string> = {
  sales_channels: 'المبيعات والقنوات',
  hr_staff: 'الموارد البشرية',
  events_banquets: 'الفعاليات والحفلات',
};

export const PluginStoreView: React.FC<PluginStoreViewProps> = ({
  onBackToCommand,
  onNotify,
}) => {
  const {
    activeTenant,
    currentRole,
    currentRoleMeta,
    flagRecords,
    auditLogs,
    apiSource,
    canManageFlags,
    canAccessModule,
    toggleFeatureFlag,
  } = useTenantAndFlags();

  const [categoryFilter, setCategoryFilter] = useState<'all' | FeatureFlagRecord['category']>('all');
  const [busyKey, setBusyKey] = useState<FeatureFlagKey | null>(null);

  const enabledCount = useMemo(
    () => flagRecords.filter((f) => f.enabled).length,
    [flagRecords]
  );

  const monthlyAddonsTotalUSD = useMemo(
    () => flagRecords.filter((f) => f.enabled).reduce((sum, f) => sum + f.monthlyPriceUSD, 0),
    [flagRecords]
  );

  const filteredFlags = useMemo(() => {
    if (categoryFilter === 'all') return flagRecords;
    return flagRecords.filter((f) => f.category === categoryFilter);
  }, [flagRecords, categoryFilter]);

  if (!canAccessModule('plugin_store')) {
    return (
      <AccessDeniedGuard
        screenCode="UI-PM0"
        screenTitle="متجر الملحقات والإضافات"
        requiredRolesHint="مدير المنصة، مدير الفندق، المكتب الأمامي (عرض)، المحاسب (عرض)"
        onBackToCommand={onBackToCommand}
      />
    );
  }

  const handleToggle = async (flag: FeatureFlagRecord) => {
    setBusyKey(flag.key);
    try {
      const result = await toggleFeatureFlag(flag.key);
      if (!result.ok) {
        onNotify(result.reason || 'لا تملك الصلاحية لتعديل هذا الملحق.');
        return;
      }
      onNotify(
        result.enabled
          ? `تم تفعيل ملحق "${flag.nameAr}" لحظياً على ${activeTenant.propertyName}.`
          : `تم إيقاف ملحق "${flag.nameAr}" وإخفاء وحدته من الشريط الجانبي.`
      );
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div
      className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#F8F9FA] select-none"
      style={{ direction: 'rtl' }}
      data-testid="plugin-store-view"
    >
      {/* Top Banner */}
      <div className="bg-white p-4 rounded-[18px] border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#154230] text-white flex items-center justify-center shrink-0">
            <Blocks className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-[8px] bg-[#101111] text-white font-mono">
                UI-PM0
              </span>
              <h1 className="text-lg font-bold text-[#101111]">
                متجر الملحقات والإضافات وإدارة الميزات
              </h1>
              <span className="text-xs text-[#6A7470]">
                {activeTenant.propertyName} · {activeTenant.currency}
              </span>
            </div>
            <p className="text-xs text-[#6A7470] mt-0.5">
              تفعيل وتعطيل الوحدات السحابية لحظياً لكل فرع مع ربط مباشر بالشريط الجانبي وسجل التدقيق المؤسسي.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBackToCommand}
            className="h-[34px] px-3.5 rounded-[10px] text-[13px] font-medium border border-[#CDD3D0] bg-white text-[#3A4440] hover:bg-[#F2F4F3] flex items-center gap-2 transition-colors cursor-pointer"
          >
            <ArrowRight className="w-4 h-4 text-[#154230]" />
            <span>العودة لمركز العمليات</span>
          </button>
        </div>
      </div>

      {/* Mandatory 5-Card KPI Strip (DESIGN.md Section 11: 5 equal cards, height 84px, 1 dark emerald card) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        {/* Card 1: Dark Emerald Anchor Card */}
        <div className="h-[84px] rounded-[18px] px-4 py-3 bg-[#154230] text-white border border-[#0D2D20] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <Blocks className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-[#DCE8E2] truncate">الملحقات المفعّلة</div>
            <div className="text-2xl font-bold font-mono tabular-nums leading-tight">
              {enabledCount} / {flagRecords.length}
            </div>
          </div>
        </div>

        {/* Card 2: Active Property */}
        <div className="h-[84px] rounded-[18px] px-4 py-3 bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#EAF1EE] text-[#154230] flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-[#6A7470] truncate">الفرع النشط</div>
            <div className="text-[14px] font-bold text-[#101111] truncate">
              {activeTenant.city || activeTenant.propertyId}
            </div>
            <div className="text-[11px] text-[#6A7470] font-mono truncate" dir="ltr">
              {activeTenant.propertyId}
            </div>
          </div>
        </div>

        {/* Card 3: Plan Tier */}
        <div className="h-[84px] rounded-[18px] px-4 py-3 bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F7F1E6] text-[#A6824A] flex items-center justify-center shrink-0">
            <Crown className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-[#6A7470] truncate">فئة الاشتراك</div>
            <div className="text-[15px] font-bold text-[#101111] capitalize truncate">
              {activeTenant.planTier}
            </div>
            <div className="text-[11px] text-[#6B5229] font-mono tabular-nums">
              ${monthlyAddonsTotalUSD} / شهر
            </div>
          </div>
        </div>

        {/* Card 4: RBAC Role */}
        <div className="h-[84px] rounded-[18px] px-4 py-3 bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              canManageFlags
                ? 'bg-[#EAF1EE] text-[#154230]'
                : 'bg-[#F5ECEC] text-[#5D1E21]'
            }`}
          >
            {canManageFlags ? <ShieldCheck className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
          </div>
          <div className="min-w-0">
            <div className="text-xs text-[#6A7470] truncate">صلاحية الدور الحالي</div>
            <div className="text-[14px] font-bold text-[#101111] truncate">
              {currentRoleMeta.labelAr}
            </div>
            <div
              className={`text-[11px] font-semibold truncate ${
                canManageFlags ? 'text-[#154230]' : 'text-[#5D1E21]'
              }`}
            >
              {canManageFlags ? 'تعديل الملحقات متاح' : 'عرض فقط (مقيّد)'}
            </div>
          </div>
        </div>

        {/* Card 5: API Gateway Mode */}
        <div className="h-[84px] rounded-[18px] px-4 py-3 bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F2F4F3] text-[#3A4440] flex items-center justify-center shrink-0">
            <Server className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-[#6A7470] truncate">وضع بوابة API v1</div>
            <div className="text-[14px] font-bold text-[#101111] truncate">
              {apiSource === 'remote' ? 'FastAPI متصل' : 'محاكاة محلية ذكية'}
            </div>
            <div className="text-[11px] text-[#6A7470] font-mono truncate" dir="ltr">
              X-Tenant-ID: {activeTenant.tenantId}
            </div>
          </div>
        </div>
      </div>

      {/* RBAC Warning Banner for non-admin roles */}
      {!canManageFlags && (
        <div
          className="rounded-[18px] bg-[#F5ECEC] border border-[#E3D2D3] px-4 py-3 flex items-center justify-between gap-3"
          role="alert"
          data-testid="rbac-readonly-banner"
        >
          <div className="flex items-center gap-2.5 text-[#5D1E21]">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <div className="text-[13px]">
              <span className="font-bold">وصول للقراءة فقط: </span>
              دور <span className="font-bold">{currentRoleMeta.labelAr}</span> ({currentRole}) لا يملك
              صلاحية تفعيل أو تعطيل الملحقات. انتقل لدور مدير المنصة أو مدير الفندق من الترويسة لإجراء التغييرات.
            </div>
          </div>
        </div>
      )}

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: `كل الملحقات (${flagRecords.length})` },
              { id: 'revenue', label: 'الإيرادات والذكاء' },
              { id: 'distribution', label: 'التوزيع والقنوات' },
              { id: 'iot', label: 'الأقفال الذكية' },
              { id: 'operations', label: 'الموارد البشرية' },
              { id: 'events', label: 'الفعاليات والقاعات' },
            ] as const
          ).map((tab) => {
            const isActive = categoryFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategoryFilter(tab.id)}
                className={`h-[30px] px-3 rounded-full text-[12.5px] font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#101111] text-white border-[#101111] font-semibold'
                    : 'bg-white text-[#3A4440] border-[#D5DAD8] hover:bg-[#F2F4F3]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="text-xs text-[#6A7470]">
          <span>الباقة النشطة: </span>
          <span className="font-semibold text-[#101111]">
            {PLAN_LABELS[activeTenant.planTier]}
          </span>
        </div>
      </div>

      {/* Feature Flag Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredFlags.map((flag) => {
          const Icon = FLAG_ICONS[flag.key];
          const isBusy = busyKey === flag.key;
          const linkedLabel = flag.linkedModuleId
            ? MODULE_LABELS_AR[flag.linkedModuleId]
            : null;

          return (
            <div
              key={flag.key}
              data-testid={`flag-card-${flag.key}`}
              className={`rounded-[18px] bg-white border p-5 flex flex-col justify-between gap-4 shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-colors ${
                flag.enabled
                  ? 'border-[rgba(21,66,48,0.22)]'
                  : 'border-[rgba(16,34,28,0.08)] bg-[#FFFFFF]'
              }`}
            >
              <div className="space-y-3">
                {/* Card Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        flag.enabled
                          ? 'bg-[#EAF1EE] text-[#154230]'
                          : 'bg-[#F2F4F3] text-[#6A7470]'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-[14.5px] font-bold text-[#101111] leading-snug">
                        {flag.nameAr}
                      </h2>
                      <div className="text-xs text-[#6A7470] font-mono truncate" dir="ltr">
                        {flag.key} · {flag.version}
                      </div>
                    </div>
                  </div>

                  {/* Status Badge (DESIGN.md Section 12 & 13) */}
                  <span
                    className={`h-6 px-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 ${
                      flag.enabled
                        ? 'bg-[#EAF1EE] text-[#154230]'
                        : 'bg-[#F2F4F3] text-[#6A7470] border border-[#CDD3D0]'
                    }`}
                  >
                    <span
                      className={`w-[7px] h-[7px] rounded-full ${
                        flag.enabled ? 'bg-[#154230]' : 'bg-[#98A19D]'
                      }`}
                    />
                    <span>{flag.enabled ? 'مفعّل' : 'متوقف'}</span>
                  </span>
                </div>

                {/* Description */}
                <p className="text-[13px] text-[#3A4440] leading-relaxed">{flag.description}</p>

                {/* Metadata line (clean typographic separators) */}
                <div className="pt-2 border-t border-[rgba(16,34,28,0.06)] space-y-1.5 text-xs text-[#6A7470]">
                  <div className="flex items-center justify-between gap-2">
                    <span>الفئة: {CATEGORY_LABELS[flag.category]}</span>
                    <span className="font-mono font-semibold text-[#101111] tabular-nums">
                      ${flag.monthlyPriceUSD}/شهر
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span>
                      الربط الجانبي:{' '}
                      <strong className="text-[#101111]">
                        {linkedLabel ? `وحدة "${linkedLabel}"` : 'ميزة مضمّنة داخل الشاشات'}
                      </strong>
                    </span>
                    {flag.isVipCapability && (
                      <span
                        dir="ltr"
                        className="text-[#6B5229] bg-[#F7F1E6] border border-[#D2B887] px-2 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0"
                      >
                        VIP · Enterprise
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Footer */}
              <div className="pt-3 border-t border-[rgba(16,34,28,0.06)] flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 text-xs">
                  {flag.enabled ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-[#154230]" />
                      <span className="text-[#154230] font-semibold">نشط في بيئة الفرع</span>
                    </>
                  ) : (
                    <span className="text-[#6A7470]">مخفي عن واجهة التشغيل</span>
                  )}
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={flag.enabled}
                  aria-label={`تبديل حالة ${flag.nameAr}`}
                  data-testid={`toggle-flag-${flag.key}`}
                  disabled={isBusy || !canManageFlags}
                  onClick={() => handleToggle(flag)}
                  className={`h-[34px] px-3.5 rounded-[10px] text-[13px] font-semibold flex items-center gap-2 transition-colors whitespace-nowrap ${
                    !canManageFlags
                      ? 'bg-[#F2F4F3] text-[#98A19D] border border-[#CDD3D0] cursor-not-allowed'
                      : flag.enabled
                      ? 'bg-[#F5ECEC] text-[#5D1E21] border border-[#E3D2D3] hover:bg-[#E3D2D3]/60 cursor-pointer'
                      : 'bg-[#154230] text-white hover:bg-[#1B5640] cursor-pointer'
                  }`}
                >
                  <span>{isBusy ? 'جاري التحديث...' : flag.enabled ? 'تعطيل الملحق' : 'تفعيل الآن'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Enterprise Audit Log Table (AuditLogEntry) */}
      <div className="rounded-[18px] bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden">
        <div className="px-4 py-3.5 border-b border-[rgba(16,34,28,0.07)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-[#154230]" />
            <h2 className="text-[14.5px] font-bold text-[#101111]">
              سجل التدقيق اللحظي للتغييرات (Audit Log)
            </h2>
          </div>
          <span className="text-xs text-[#6A7470] font-mono tabular-nums">
            {auditLogs.length} سجل
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="h-[46px] text-xs font-medium text-[#6A7470] bg-[#F8F9FA] border-b border-[rgba(16,34,28,0.07)]">
                <th className="px-4 font-semibold text-[#101111]">التوقيت</th>
                <th className="px-4 font-semibold text-[#101111]">المنفّذ والدور</th>
                <th className="px-4 font-semibold text-[#101111]">الحدث</th>
                <th className="px-4 font-semibold text-[#101111]">الكيان / الفرع</th>
                <th className="px-4 font-semibold text-[#101111]">الملخص</th>
                <th className="px-4 font-semibold text-[#101111]">المستوى</th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.slice(0, 8).map((entry) => (
                <tr
                  key={entry.id}
                  className="h-[54px] text-[13px] border-b border-[rgba(16,34,28,0.05)] hover:bg-[#EDF3F0]/50 transition-colors"
                >
                  <td className="px-4 font-mono text-xs text-[#6A7470] tabular-nums whitespace-nowrap" dir="ltr">
                    {entry.timestamp}
                  </td>
                  <td className="px-4 whitespace-nowrap">
                    <div className="font-semibold text-[#101111]">{entry.actorName}</div>
                    <div className="text-xs text-[#6A7470]">
                      {USER_ROLE_META[entry.actorRole]?.labelEn || entry.actorRole}
                    </div>
                  </td>
                  <td className="px-4 font-mono text-xs font-semibold text-[#154230] whitespace-nowrap" dir="ltr">
                    {entry.action}
                  </td>
                  <td className="px-4 font-mono text-xs text-[#3A4440] whitespace-nowrap" dir="ltr">
                    {entry.entityId} · {entry.propertyId}
                  </td>
                  <td className="px-4 text-[#3A4440] max-w-md truncate">{entry.summary}</td>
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
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
