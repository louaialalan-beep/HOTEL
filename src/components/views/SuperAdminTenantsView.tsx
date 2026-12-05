import React, { useMemo, useState } from 'react';
import {
  Building2,
  Plus,
  Search,
  LayoutGrid,
  Table2,
  Crown,
  CheckCircle2,
  Clock,
  PauseCircle,
  Blocks,
  ArrowRight,
  ArrowUpLeft,
  X,
  RotateCcw,
  Calendar,
  BedDouble,
  DollarSign,
  Sliders,
} from 'lucide-react';
import {
  CurrencyCode,
  FeatureFlagKey,
  PlanTier,
  SubscriptionStatus,
  TenantContext,
} from '../../types/pms';
import { INITIAL_FEATURE_FLAGS } from '../../data/mockData';
import { useTenantAndFlags } from '../../context/TenantAndFlagsContext';
import {
  computeTenantPortfolioMetrics,
  filterTenants,
  PLAN_MONTHLY_PRICE_USD,
} from '../../utils/saasBookingLogic';
import { AccessDeniedGuard } from '../common/AccessDeniedGuard';

interface SuperAdminTenantsViewProps {
  onBackToCommand: () => void;
  onNotify: (message: string) => void;
}

const PLAN_META: Record<
  PlanTier,
  { label: string; badgeClass: string; isVip?: boolean }
> = {
  starter: {
    label: 'Starter',
    badgeClass: 'bg-[#F2F4F3] text-[#3A4440] border border-[#CDD3D0]',
  },
  professional: {
    label: 'Pro',
    badgeClass: 'bg-[#EAF1EE] text-[#154230] border border-[#154230]/20',
  },
  enterprise: {
    label: 'Enterprise',
    badgeClass: 'bg-[#F7F1E6] text-[#6B5229] border border-[#D2B887]',
    isVip: true,
  },
};

const STATUS_META: Record<
  SubscriptionStatus,
  {
    label: string;
    badgeClass: string;
    dotClass: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  active: {
    label: 'نشط',
    badgeClass: 'bg-[#EAF1EE] text-[#154230]',
    dotClass: 'bg-[#154230]',
    icon: CheckCircle2,
  },
  trial: {
    label: 'تجريبي',
    badgeClass: 'bg-[#F7F1E6] text-[#6B5229] border border-[#D2B887]',
    dotClass: 'bg-[#A6824A]',
    icon: Clock,
  },
  suspended: {
    label: 'معلق',
    badgeClass: 'bg-[#F5ECEC] text-[#5D1E21] border border-[#E3D2D3]',
    dotClass: 'bg-[#5D1E21]',
    icon: PauseCircle,
  },
};

export const SuperAdminTenantsView: React.FC<SuperAdminTenantsViewProps> = ({
  onBackToCommand,
  onNotify,
}) => {
  const {
    tenants,
    activeTenant,
    currentRole,
    switchProperty,
    getFlagsForProperty,
    toggleFeatureFlagForProperty,
    createTenant,
    updateTenantSubscription,
  } = useTenantAndFlags();

  const [displayMode, setDisplayMode] = useState<'table' | 'cards'>('table');
  const [searchQuery, setSearchQuery] = useState('');
  const [planFilter, setPlanFilter] = useState<'all' | PlanTier>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | SubscriptionStatus>('all');

  // Add New Tenant Modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [formPropertyName, setFormPropertyName] = useState('');
  const [formPropertyNameEn, setFormPropertyNameEn] = useState('');
  const [formCity, setFormCity] = useState('');
  const [formRoomsCount, setFormRoomsCount] = useState('120');
  const [formPlanTier, setFormPlanTier] = useState<PlanTier>('enterprise');
  const [formCurrency, setFormCurrency] = useState<CurrencyCode>('SAR');
  const [formStatus, setFormStatus] = useState<SubscriptionStatus>('active');
  const [formRenewalDate, setFormRenewalDate] = useState('2027-12-31');
  const [formAdminEmail, setFormAdminEmail] = useState('');
  const [formFlags, setFormFlags] = useState<Record<FeatureFlagKey, boolean>>({
    ai_pricing: true,
    channel_manager: true,
    smart_key: true,
    hr_payroll: true,
    events_banquets: true,
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Per-Tenant Feature Flags Drawer/Modal state
  const [flagsModalPropertyId, setFlagsModalPropertyId] = useState<string | null>(null);
  const [busyFlagKey, setBusyFlagKey] = useState<FeatureFlagKey | null>(null);

  const metrics = useMemo(() => computeTenantPortfolioMetrics(tenants), [tenants]);

  const filteredTenants = useMemo(
    () =>
      filterTenants(tenants, {
        searchQuery,
        planTier: planFilter,
        status: statusFilter,
      }),
    [tenants, searchQuery, planFilter, statusFilter]
  );

  // Strictly restricted to Super Admin role
  if (currentRole !== 'super_admin') {
    return (
      <AccessDeniedGuard
        screenCode="UI-SA0"
        screenTitle="لوحة إدارة المستأجرين والاشتراكات السحابية"
        requiredRolesHint="مدير المنصة العام (Super Admin) حصراً"
        onBackToCommand={onBackToCommand}
      />
    );
  }

  const flagsModalTenant: TenantContext | null = flagsModalPropertyId
    ? tenants.find((t) => t.propertyId === flagsModalPropertyId) || null
    : null;
  const flagsModalRecords = flagsModalPropertyId
    ? getFlagsForProperty(flagsModalPropertyId)
    : [];

  const resetAddForm = () => {
    setFormPropertyName('');
    setFormPropertyNameEn('');
    setFormCity('');
    setFormRoomsCount('120');
    setFormPlanTier('enterprise');
    setFormCurrency('SAR');
    setFormStatus('active');
    setFormRenewalDate('2027-12-31');
    setFormAdminEmail('');
    setFormFlags({
      ai_pricing: true,
      channel_manager: true,
      smart_key: true,
      hr_payroll: true,
      events_banquets: true,
    });
    setFormError(null);
  };

  const handlePlanChange = (nextPlan: PlanTier) => {
    setFormPlanTier(nextPlan);
    if (nextPlan === 'starter') {
      setFormFlags({
        ai_pricing: false,
        channel_manager: true,
        smart_key: false,
        hr_payroll: false,
        events_banquets: false,
      });
    } else if (nextPlan === 'professional') {
      setFormFlags({
        ai_pricing: true,
        channel_manager: true,
        smart_key: true,
        hr_payroll: true,
        events_banquets: false,
      });
    } else {
      setFormFlags({
        ai_pricing: true,
        channel_manager: true,
        smart_key: true,
        hr_payroll: true,
        events_banquets: true,
      });
    }
  };

  const handleCreateTenantSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const parsedRooms = Number(formRoomsCount);
    if (!formPropertyName.trim()) {
      setFormError('يرجى إدخال اسم الفندق أو المنتجع باللغة العربية.');
      return;
    }
    if (!formPropertyNameEn.trim()) {
      setFormError('يرجى إدخال الاسم التجاري باللغة الإنجليزية (يظهر في رمز المستأجر والترويسة).');
      return;
    }
    if (!formCity.trim()) {
      setFormError('يرجى تحديد المدينة.');
      return;
    }
    if (!Number.isFinite(parsedRooms) || parsedRooms < 1) {
      setFormError('يرجى إدخال عدد غرف نشطة صحيح (غرفة واحدة على الأقل).');
      return;
    }
    if (!formRenewalDate) {
      setFormError('يرجى تحديد تاريخ تجديد الاشتراك.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await createTenant({
        propertyName: formPropertyName,
        propertyNameEn: formPropertyNameEn,
        city: formCity,
        roomsCount: Math.round(parsedRooms),
        planTier: formPlanTier,
        currency: formCurrency,
        subscriptionStatus: formStatus,
        renewalDate: formRenewalDate,
        monthlyFeeUSD: PLAN_MONTHLY_PRICE_USD[formPlanTier],
        adminEmail: formAdminEmail,
        initialFlags: formFlags,
      });

      if (!res.ok || !res.tenant) {
        setFormError(res.reason || 'تعذّر إنشاء المستأجر الجديد.');
        return;
      }

      onNotify(
        `تمت إضافة "${res.tenant.propertyName}" بنجاح وتحديث قائمة تبديل الفروع في الترويسة فورياً.`
      );
      setIsAddModalOpen(false);
      resetAddForm();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleTenantFlag = async (propertyId: string, key: FeatureFlagKey) => {
    setBusyFlagKey(key);
    try {
      const res = await toggleFeatureFlagForProperty(propertyId, key);
      if (!res.ok) {
        onNotify(res.reason || 'تعذّر تحديث الملحق.');
        return;
      }
      const targetTenant = tenants.find((t) => t.propertyId === propertyId);
      const targetFlag = INITIAL_FEATURE_FLAGS.find((f) => f.key === key);
      onNotify(
        `${res.enabled ? 'تم تفعيل' : 'تم تعطيل'} ملحق "${targetFlag?.nameAr || key}" لـ ${
          targetTenant?.propertyName || propertyId
        }.`
      );
    } finally {
      setBusyFlagKey(null);
    }
  };

  const handleStatusChange = async (
    tenant: TenantContext,
    nextStatus: SubscriptionStatus
  ) => {
    const res = await updateTenantSubscription(tenant.propertyId, {
      subscriptionStatus: nextStatus,
    });
    if (res.ok) {
      onNotify(
        `تم تحديث حالة اشتراك "${tenant.propertyName}" إلى "${STATUS_META[nextStatus].label}".`
      );
    }
  };

  return (
    <div
      className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#F8F9FA] select-none"
      style={{ direction: 'rtl' }}
      data-testid="super-admin-tenants-view"
    >
      {/* Top Banner */}
      <div className="bg-white p-4 rounded-[18px] border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#154230] text-white flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-[8px] bg-[#101111] text-white font-mono">
                UI-SA0
              </span>
              <h1 className="text-lg font-bold text-[#101111]">
                إدارة المستأجرين والاشتراكات السحابية (SaaS Tenants)
              </h1>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#F7F1E6] text-[#6B5229] border border-[#D2B887]">
                Super Admin Console
              </span>
            </div>
            <p className="text-xs text-[#6A7470] mt-0.5">
              إدارة الفنادق والمنتجعات المشتركة في المنصة، الباقات، حالات الاشتراك، وتفعيل الملحقات لكل فرع باستقلالية تامة.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Dual View Toggle */}
          <div className="flex items-center p-1 rounded-[10px] bg-[#F2F4F3] border border-[#CDD3D0]">
            <button
              type="button"
              data-testid="tenants-view-table-btn"
              onClick={() => setDisplayMode('table')}
              className={`h-[28px] px-2.5 rounded-[8px] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                displayMode === 'table'
                  ? 'bg-[#154230] text-white'
                  : 'text-[#3A4440] hover:text-[#101111]'
              }`}
            >
              <Table2 className="w-3.5 h-3.5" />
              <span>جدول</span>
            </button>
            <button
              type="button"
              data-testid="tenants-view-cards-btn"
              onClick={() => setDisplayMode('cards')}
              className={`h-[28px] px-2.5 rounded-[8px] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                displayMode === 'cards'
                  ? 'bg-[#154230] text-white'
                  : 'text-[#3A4440] hover:text-[#101111]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>بطاقات</span>
            </button>
          </div>

          <button
            type="button"
            data-testid="open-add-tenant-modal-btn"
            onClick={() => {
              resetAddForm();
              setIsAddModalOpen(true);
            }}
            className="h-[34px] px-3.5 rounded-[10px] text-[13px] font-semibold bg-[#154230] hover:bg-[#1B5640] text-white flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة فندق / مستأجر جديد</span>
          </button>

          <button
            type="button"
            onClick={onBackToCommand}
            className="h-[34px] px-3 rounded-[10px] text-[13px] font-medium border border-[#CDD3D0] bg-white text-[#3A4440] hover:bg-[#F2F4F3] flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ArrowRight className="w-4 h-4 text-[#154230]" />
            <span>العودة</span>
          </button>
        </div>
      </div>

      {/* Mandatory 5-Card KPI Strip (h-[84px], 1 Dark Emerald Anchor Card) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="h-[84px] rounded-[18px] px-4 py-3 bg-[#154230] text-white border border-[#0D2D20] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-[#DCE8E2] truncate">إجمالي الفنادق المشتركة</div>
            <div
              className="text-2xl font-bold font-mono tabular-nums leading-tight"
              data-testid="tenants-total-count"
            >
              {metrics.totalTenants}
            </div>
          </div>
        </div>

        <div className="h-[84px] rounded-[18px] px-4 py-3 bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#EAF1EE] text-[#154230] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-[#6A7470] truncate">اشتراكات نشطة</div>
            <div className="text-2xl font-bold text-[#101111] font-mono tabular-nums leading-tight">
              {metrics.activeCount}
            </div>
          </div>
        </div>

        <div className="h-[84px] rounded-[18px] px-4 py-3 bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F7F1E6] text-[#A6824A] flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-[#6A7470] truncate">تجريبي / معلق</div>
            <div className="text-2xl font-bold text-[#6B5229] font-mono tabular-nums leading-tight">
              {metrics.trialCount} / {metrics.suspendedCount}
            </div>
          </div>
        </div>

        <div className="h-[84px] rounded-[18px] px-4 py-3 bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#EAF1EE] text-[#154230] flex items-center justify-center shrink-0">
            <BedDouble className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-[#6A7470] truncate">إجمالي الغرف النشطة</div>
            <div className="text-2xl font-bold text-[#101111] font-mono tabular-nums leading-tight">
              {metrics.totalActiveRooms.toLocaleString('en-US')}
            </div>
          </div>
        </div>

        <div className="h-[84px] rounded-[18px] px-4 py-3 bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F7F1E6] text-[#A6824A] flex items-center justify-center shrink-0">
            <DollarSign className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-[#6A7470] truncate">إيراد الاشتراكات الشهري (MRR)</div>
            <div className="text-xl font-bold text-[#154230] font-mono tabular-nums leading-tight" dir="ltr">
              ${metrics.monthlyMrrUSD.toLocaleString('en-US')}
            </div>
          </div>
        </div>
      </div>

      {/* Advanced Filter Bar */}
      <div className="bg-white p-3.5 rounded-[18px] border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-[240px]">
            <Search className="w-4 h-4 text-[#6A7470] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              data-testid="tenants-search-input"
              aria-label="بحث باسم الفندق أو المدينة أو المعرّف"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="بحث باسم الفندق، المدينة، أو الرمز..."
              className="w-full h-9 pr-9 pl-3 rounded-[10px] text-[13px] bg-[#F2F4F3] border border-[#CDD3D0] focus:border-[#154230] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            data-testid="tenants-plan-filter"
            aria-label="تصفية حسب الباقة"
            value={planFilter}
            onChange={(e) => setPlanFilter(e.target.value as 'all' | PlanTier)}
            className="h-9 px-3 rounded-[10px] text-[13px] border border-[#CDD3D0] bg-white text-[#101111]"
          >
            <option value="all">جميع الباقات</option>
            <option value="enterprise">Enterprise</option>
            <option value="professional">Pro (Professional)</option>
            <option value="starter">Starter</option>
          </select>

          <select
            data-testid="tenants-status-filter"
            aria-label="تصفية حسب حالة الاشتراك"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | SubscriptionStatus)}
            className="h-9 px-3 rounded-[10px] text-[13px] border border-[#CDD3D0] bg-white text-[#101111]"
          >
            <option value="all">جميع الحالات</option>
            <option value="active">نشط (Active)</option>
            <option value="trial">تجريبي (Trial)</option>
            <option value="suspended">معلق (Suspended)</option>
          </select>
        </div>

        {(searchQuery || planFilter !== 'all' || statusFilter !== 'all') && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setPlanFilter('all');
              setStatusFilter('all');
            }}
            className="h-9 px-3 rounded-[10px] text-xs font-semibold border border-[#CDD3D0] bg-white text-[#3A4440] hover:bg-[#F2F4F3] flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>مسح الفلاتر</span>
          </button>
        )}
      </div>

      {/* View Mode 1: Table */}
      {displayMode === 'table' && (
        <div
          className="rounded-[18px] bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden"
          data-testid="tenants-table-view"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="h-[48px] text-xs font-semibold text-[#6A7470] bg-[#F8F9FA] border-b border-[rgba(16,34,28,0.07)]">
                  <th className="px-4 text-[#101111]">الفندق / المنتجع</th>
                  <th className="px-4 text-[#101111]">الباقة</th>
                  <th className="px-4 text-[#101111]">الغرف النشطة</th>
                  <th className="px-4 text-[#101111]">حالة الاشتراك</th>
                  <th className="px-4 text-[#101111]">تاريخ التجديد</th>
                  <th className="px-4 text-[#101111]">الملحقات (Flags)</th>
                  <th className="px-4 text-[#101111] text-left">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filteredTenants.map((tenant) => {
                  const status: SubscriptionStatus = tenant.subscriptionStatus || 'active';
                  const planMeta = PLAN_META[tenant.planTier];
                  const statusMeta = STATUS_META[status];
                  const propFlags = getFlagsForProperty(tenant.propertyId);
                  const enabledFlagsCount = propFlags.filter((f) => f.enabled).length;
                  const isActiveBranch = activeTenant.propertyId === tenant.propertyId;

                  return (
                    <tr
                      key={tenant.propertyId}
                      data-testid={`tenant-row-${tenant.propertyId}`}
                      className="h-[64px] text-[13px] border-b border-[rgba(16,34,28,0.05)] hover:bg-[#EDF3F0]/50 transition-colors"
                    >
                      <td className="px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-xl bg-[#EAF1EE] text-[#154230] flex items-center justify-center font-bold text-xs shrink-0">
                            {tenant.currency}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-[#101111] flex items-center gap-1.5">
                              <span>{tenant.propertyName}</span>
                              {isActiveBranch && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#154230] text-white font-semibold">
                                  النشط حالياً
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-[#6A7470] flex items-center gap-1.5">
                              <span>{tenant.city}</span>
                              <span>·</span>
                              <span className="font-mono" dir="ltr">
                                {tenant.propertyId}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 whitespace-nowrap">
                        <span
                          className={`h-6 px-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-1 ${planMeta.badgeClass}`}
                        >
                          {planMeta.isVip && <Crown className="w-3 h-3 text-[#A6824A]" />}
                          <span>{planMeta.label}</span>
                        </span>
                        <div className="text-[11px] font-mono text-[#6A7470] mt-0.5" dir="ltr">
                          ${tenant.monthlyFeeUSD ?? PLAN_MONTHLY_PRICE_USD[tenant.planTier]}/mo
                        </div>
                      </td>

                      <td className="px-4 whitespace-nowrap">
                        <span className="font-mono font-bold text-[#101111] tabular-nums">
                          {tenant.roomsCount || 0}
                        </span>
                        <span className="text-xs text-[#6A7470] mr-1">غرفة</span>
                      </td>

                      <td className="px-4 whitespace-nowrap">
                        <select
                          aria-label={`تغيير حالة اشتراك ${tenant.propertyName}`}
                          data-testid={`tenant-status-select-${tenant.propertyId}`}
                          value={status}
                          onChange={(e) =>
                            handleStatusChange(tenant, e.target.value as SubscriptionStatus)
                          }
                          className={`h-7 px-2.5 rounded-full text-xs font-semibold cursor-pointer focus:outline-none ${statusMeta.badgeClass}`}
                        >
                          <option value="active">نشط</option>
                          <option value="trial">تجريبي</option>
                          <option value="suspended">معلق</option>
                        </select>
                      </td>

                      <td className="px-4 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 text-xs font-mono text-[#3A4440] tabular-nums">
                          <Calendar className="w-3.5 h-3.5 text-[#6A7470]" />
                          <span dir="ltr">{tenant.renewalDate || '2027-01-01'}</span>
                        </div>
                      </td>

                      <td className="px-4 whitespace-nowrap">
                        <button
                          type="button"
                          data-testid={`manage-flags-btn-${tenant.propertyId}`}
                          onClick={() => setFlagsModalPropertyId(tenant.propertyId)}
                          className="h-8 px-2.5 rounded-[9px] bg-[#F2F4F3] hover:bg-[#EAF1EE] border border-[#CDD3D0] text-xs font-semibold text-[#154230] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Sliders className="w-3.5 h-3.5" />
                          <span>
                            {enabledFlagsCount} / {propFlags.length} ملحقات
                          </span>
                        </button>
                      </td>

                      <td className="px-4 whitespace-nowrap text-left">
                        <button
                          type="button"
                          data-testid={`switch-tenant-btn-${tenant.propertyId}`}
                          disabled={isActiveBranch}
                          onClick={() => {
                            switchProperty(tenant.propertyId);
                            onNotify(`تم التبديل الفوري إلى فرع "${tenant.propertyName}".`);
                          }}
                          className={`h-8 px-3 rounded-[9px] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                            isActiveBranch
                              ? 'bg-[#F2F4F3] text-[#98A19D] cursor-default'
                              : 'bg-[#154230] hover:bg-[#1B5640] text-white cursor-pointer'
                          }`}
                        >
                          <span>{isActiveBranch ? 'مفعّل' : 'التبديل للفرع'}</span>
                          {!isActiveBranch && <ArrowUpLeft className="w-3.5 h-3.5" />}
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {filteredTenants.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-sm text-[#6A7470]">
                      لا توجد فنادق مطابقة لمعايير التصفية الحالية.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* View Mode 2: Cards */}
      {displayMode === 'cards' && (
        <div
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
          data-testid="tenants-cards-view"
        >
          {filteredTenants.map((tenant) => {
            const status: SubscriptionStatus = tenant.subscriptionStatus || 'active';
            const planMeta = PLAN_META[tenant.planTier];
            const statusMeta = STATUS_META[status];
            const propFlags = getFlagsForProperty(tenant.propertyId);
            const enabledFlagsCount = propFlags.filter((f) => f.enabled).length;
            const isActiveBranch = activeTenant.propertyId === tenant.propertyId;

            return (
              <div
                key={tenant.propertyId}
                data-testid={`tenant-card-${tenant.propertyId}`}
                className={`rounded-[18px] bg-white border p-5 flex flex-col justify-between gap-4 shadow-[0_2px_8px_rgba(0,0,0,0.04)] ${
                  isActiveBranch
                    ? 'border-[#154230]/40 ring-1 ring-[#154230]/15'
                    : 'border-[rgba(16,34,28,0.08)]'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h2 className="text-[15px] font-bold text-[#101111]">
                          {tenant.propertyName}
                        </h2>
                      </div>
                      <div className="text-xs text-[#6A7470] font-mono mt-0.5" dir="ltr">
                        {tenant.propertyNameEn || tenant.propertyId}
                      </div>
                    </div>
                    <span
                      className={`h-6 px-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 ${statusMeta.badgeClass}`}
                    >
                      <span className={`w-[7px] h-[7px] rounded-full ${statusMeta.dotClass}`} />
                      <span>{statusMeta.label}</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[rgba(16,34,28,0.06)] text-xs">
                    <div className="p-2 rounded-[10px] bg-[#F8F9FA]">
                      <div className="text-[#6A7470]">الباقة</div>
                      <div className="font-bold text-[#101111] mt-0.5">{planMeta.label}</div>
                    </div>
                    <div className="p-2 rounded-[10px] bg-[#F8F9FA]">
                      <div className="text-[#6A7470]">الغرف</div>
                      <div className="font-bold font-mono text-[#101111] mt-0.5">
                        {tenant.roomsCount || 0}
                      </div>
                    </div>
                    <div className="p-2 rounded-[10px] bg-[#F8F9FA]">
                      <div className="text-[#6A7470]">التجديد</div>
                      <div className="font-bold font-mono text-[#101111] mt-0.5" dir="ltr">
                        {tenant.renewalDate || '2027-01-01'}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {propFlags.map((flag) => (
                      <span
                        key={flag.key}
                        className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                          flag.enabled
                            ? 'bg-[#EAF1EE] text-[#154230]'
                            : 'bg-[#F2F4F3] text-[#98A19D] line-through'
                        }`}
                      >
                        {flag.nameAr.split(' ')[0]}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-[rgba(16,34,28,0.06)] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setFlagsModalPropertyId(tenant.propertyId)}
                    className="h-9 px-3 rounded-[10px] bg-[#F2F4F3] hover:bg-[#EAF1EE] border border-[#CDD3D0] text-xs font-semibold text-[#154230] flex items-center gap-1.5 cursor-pointer"
                  >
                    <Blocks className="w-3.5 h-3.5" />
                    <span>الملحقات ({enabledFlagsCount}/{propFlags.length})</span>
                  </button>

                  <button
                    type="button"
                    disabled={isActiveBranch}
                    onClick={() => {
                      switchProperty(tenant.propertyId);
                      onNotify(`تم التبديل الفوري إلى فرع "${tenant.propertyName}".`);
                    }}
                    className={`h-9 px-3.5 rounded-[10px] text-xs font-semibold flex items-center gap-1.5 ${
                      isActiveBranch
                        ? 'bg-[#EAF1EE] text-[#154230] cursor-default'
                        : 'bg-[#154230] hover:bg-[#1B5640] text-white cursor-pointer'
                    }`}
                  >
                    <span>{isActiveBranch ? 'الفرع النشط حالياً' : 'التبديل للفرع'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal 1: Add New Hotel / Tenant */}
      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#10221C]/55 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="إضافة فندق أو مستأجر جديد"
          data-testid="add-tenant-modal"
        >
          <div className="w-full max-w-2xl rounded-[18px] bg-white border border-[rgba(16,34,28,0.12)] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-5 py-4 bg-[#10221C] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-[10px] bg-[#154230] flex items-center justify-center">
                  <Plus className="w-4 h-4 text-[#A6824A]" />
                </div>
                <div>
                  <h2 className="text-[15px] font-bold">إضافة فندق / مستأجر جديد للمنصة</h2>
                  <p className="text-xs text-[#98A19D]">
                    سيتم إنشاء سياق المستأجر وإضافته فوراً إلى قائمة تبديل الفروع (Property Switcher)
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="إغلاق نافذة إضافة مستأجر"
                onClick={() => setIsAddModalOpen(false)}
                className="w-8 h-8 rounded-[9px] hover:bg-white/10 flex items-center justify-center text-[#CDD3D0] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleCreateTenantSubmit}
              className="p-5 overflow-y-auto space-y-4 text-right"
            >
              {formError && (
                <div
                  role="alert"
                  className="p-3 rounded-[12px] bg-[#F5ECEC] border border-[#E3D2D3] text-xs font-semibold text-[#5D1E21]"
                >
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#3A4440] mb-1">
                    اسم الفندق / المنتجع (بالعربية) *
                  </label>
                  <input
                    type="text"
                    data-testid="tenant-name-ar-input"
                    value={formPropertyName}
                    onChange={(e) => setFormPropertyName(e.target.value)}
                    placeholder="مثال: منتجع نكسا العلا الصحراوي"
                    className="w-full h-9 px-3 rounded-[10px] text-[13px] bg-[#F8F9FA] border border-[#CDD3D0] focus:border-[#154230] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3A4440] mb-1">
                    الاسم التجاري (بالإنجليزية) *
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    data-testid="tenant-name-en-input"
                    value={formPropertyNameEn}
                    onChange={(e) => setFormPropertyNameEn(e.target.value)}
                    placeholder="NEXA ALULA DESERT RESORT"
                    className="w-full h-9 px-3 rounded-[10px] text-[13px] bg-[#F8F9FA] border border-[#CDD3D0] focus:border-[#154230] focus:bg-white focus:outline-none text-left"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3A4440] mb-1">
                    المدينة *
                  </label>
                  <input
                    type="text"
                    data-testid="tenant-city-input"
                    value={formCity}
                    onChange={(e) => setFormCity(e.target.value)}
                    placeholder="العلا / دبي / الرياض"
                    className="w-full h-9 px-3 rounded-[10px] text-[13px] bg-[#F8F9FA] border border-[#CDD3D0] focus:border-[#154230] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3A4440] mb-1">
                    عدد الغرف النشطة *
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={2500}
                    data-testid="tenant-rooms-input"
                    value={formRoomsCount}
                    onChange={(e) => setFormRoomsCount(e.target.value)}
                    className="w-full h-9 px-3 rounded-[10px] text-[13px] font-mono bg-[#F8F9FA] border border-[#CDD3D0] focus:border-[#154230] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3A4440] mb-1">
                    باقة الاشتراك (Plan Tier)
                  </label>
                  <select
                    data-testid="tenant-plan-select"
                    value={formPlanTier}
                    onChange={(e) => handlePlanChange(e.target.value as PlanTier)}
                    className="w-full h-9 px-3 rounded-[10px] text-[13px] bg-white border border-[#CDD3D0] focus:border-[#154230] focus:outline-none"
                  >
                    <option value="starter">Starter ($390/شهر)</option>
                    <option value="professional">Pro — Professional ($790/شهر)</option>
                    <option value="enterprise">Enterprise ($1,490/شهر)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3A4440] mb-1">
                    حالة الاشتراك
                  </label>
                  <select
                    data-testid="tenant-sub-status-select"
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as SubscriptionStatus)}
                    className="w-full h-9 px-3 rounded-[10px] text-[13px] bg-white border border-[#CDD3D0] focus:border-[#154230] focus:outline-none"
                  >
                    <option value="active">نشط (Active)</option>
                    <option value="trial">تجريبي (Trial)</option>
                    <option value="suspended">معلق (Suspended)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3A4440] mb-1">
                    العملة الأساسية
                  </label>
                  <select
                    data-testid="tenant-currency-select"
                    value={formCurrency}
                    onChange={(e) => setFormCurrency(e.target.value as CurrencyCode)}
                    className="w-full h-9 px-3 rounded-[10px] text-[13px] bg-white border border-[#CDD3D0] focus:border-[#154230] focus:outline-none"
                  >
                    <option value="SAR">SAR — ريال سعودي</option>
                    <option value="AED">AED — درهم إماراتي</option>
                    <option value="USD">USD — دولار أمريكي</option>
                    <option value="SYP">SYP — ليرة سورية</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3A4440] mb-1">
                    تاريخ تجديد الاشتراك *
                  </label>
                  <input
                    type="date"
                    data-testid="tenant-renewal-input"
                    value={formRenewalDate}
                    onChange={(e) => setFormRenewalDate(e.target.value)}
                    className="w-full h-9 px-3 rounded-[10px] text-[13px] font-mono bg-[#F8F9FA] border border-[#CDD3D0] focus:border-[#154230] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3A4440] mb-1">
                  بريد مدير الفندق (اختياري)
                </label>
                <input
                  type="email"
                  dir="ltr"
                  value={formAdminEmail}
                  onChange={(e) => setFormAdminEmail(e.target.value)}
                  placeholder="gm@newproperty.com"
                  className="w-full h-9 px-3 rounded-[10px] text-[13px] bg-[#F8F9FA] border border-[#CDD3D0] focus:border-[#154230] focus:bg-white focus:outline-none text-left"
                />
              </div>

              {/* Independent Initial Feature Flags Selection */}
              <div className="pt-2 border-t border-[rgba(16,34,28,0.08)]">
                <div className="text-xs font-bold text-[#101111] mb-2 flex items-center gap-1.5">
                  <Blocks className="w-3.5 h-3.5 text-[#154230]" />
                  <span>الملحقات البرمجية المفعّلة لهذا الفندق (Feature Flags)</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {INITIAL_FEATURE_FLAGS.map((flag) => {
                    const checked = formFlags[flag.key];
                    return (
                      <label
                        key={flag.key}
                        className={`p-2.5 rounded-[12px] border flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                          checked
                            ? 'bg-[#EAF1EE]/60 border-[#154230]/30'
                            : 'bg-[#F8F9FA] border-[#CDD3D0]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#101111] truncate">
                            {flag.nameAr}
                          </div>
                          <div className="text-[11px] text-[#6A7470] font-mono" dir="ltr">
                            {flag.key}
                          </div>
                        </div>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setFormFlags((prev) => ({ ...prev, [flag.key]: e.target.checked }))
                          }
                          className="w-4 h-4 accent-[#154230] shrink-0"
                        />
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-[rgba(16,34,28,0.08)] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="h-9 px-4 rounded-[10px] text-xs font-semibold border border-[#CDD3D0] bg-white text-[#3A4440] hover:bg-[#F2F4F3] cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  data-testid="submit-new-tenant-btn"
                  disabled={isSubmitting}
                  className="h-9 px-4 rounded-[10px] text-xs font-semibold bg-[#154230] hover:bg-[#1B5640] text-white cursor-pointer"
                >
                  {isSubmitting ? 'جاري الإنشاء...' : 'اعتماد وإضافة الفندق للمنصة'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Independent Per-Tenant Feature Flags Manager */}
      {flagsModalTenant && (
        <div
          className="fixed inset-0 z-50 bg-[#10221C]/55 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`إدارة الملحقات البرمجية لـ ${flagsModalTenant.propertyName}`}
          data-testid="tenant-flags-modal"
        >
          <div className="w-full max-w-xl rounded-[18px] bg-white border border-[rgba(16,34,28,0.12)] shadow-2xl overflow-hidden">
            <div className="px-5 py-4 bg-[#10221C] text-white flex items-center justify-between">
              <div className="min-w-0">
                <div className="text-xs text-[#A6824A] font-mono" dir="ltr">
                  {flagsModalTenant.propertyId} · {flagsModalTenant.planTier.toUpperCase()}
                </div>
                <h2 className="text-[15px] font-bold truncate">
                  ملحقات الفرع: {flagsModalTenant.propertyName}
                </h2>
              </div>
              <button
                type="button"
                aria-label="إغلاق نافذة إدارة الملحقات"
                onClick={() => setFlagsModalPropertyId(null)}
                className="w-8 h-8 rounded-[9px] hover:bg-white/10 flex items-center justify-center text-[#CDD3D0] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3 max-h-[65vh] overflow-y-auto">
              {flagsModalRecords.map((flag) => {
                const isBusy = busyFlagKey === flag.key;
                return (
                  <div
                    key={flag.key}
                    className="p-3.5 rounded-[14px] border border-[rgba(16,34,28,0.08)] bg-[#F8F9FA] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-bold text-[#101111] flex items-center gap-2">
                        <span>{flag.nameAr}</span>
                        <span className="text-[11px] font-mono text-[#6A7470]" dir="ltr">
                          {flag.key}
                        </span>
                      </div>
                      <p className="text-xs text-[#6A7470] mt-0.5">{flag.description}</p>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={flag.enabled}
                      data-testid={`tenant-flag-toggle-${flagsModalTenant.propertyId}-${flag.key}`}
                      disabled={isBusy}
                      onClick={() => handleToggleTenantFlag(flagsModalTenant.propertyId, flag.key)}
                      className={`h-8 px-3 rounded-[9px] text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
                        flag.enabled
                          ? 'bg-[#EAF1EE] text-[#154230] border border-[#154230]/25 hover:bg-[#DCE8E2]'
                          : 'bg-[#F5ECEC] text-[#5D1E21] border border-[#E3D2D3] hover:bg-[#E3D2D3]/60'
                      }`}
                    >
                      {isBusy ? '...' : flag.enabled ? 'مفعّل' : 'متوقف'}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="px-5 py-3.5 border-t border-[rgba(16,34,28,0.08)] flex items-center justify-between">
              <span className="text-xs text-[#6A7470]">
                التغييرات تُحفظ مستقلة لكل فندق وتُوثّق في سجل التدقيق الأمني (UI-116).
              </span>
              <button
                type="button"
                data-testid="close-tenant-flags-modal-btn"
                onClick={() => setFlagsModalPropertyId(null)}
                className="h-8 px-4 rounded-[9px] bg-[#154230] text-white text-xs font-semibold hover:bg-[#1B5640] cursor-pointer"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
