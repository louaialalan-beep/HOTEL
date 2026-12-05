import React from 'react';
import {
  LayoutDashboard,
  CalendarDays,
  UserCheck,
  BedDouble,
  Wrench,
  UtensilsCrossed,
  Share2,
  UsersRound,
  Calculator,
  Briefcase,
  Package,
  PartyPopper,
  BarChart3,
  Sliders,
  Zap,
  ShieldCheck,
  Printer,
  Settings,
  Radio,
  Blocks,
  Lock,
  Building2,
  Globe,
} from 'lucide-react';
import { FeatureFlagKey, NavModuleId, RbacModuleKey } from '../../types/pms';
import {
  MODULE_FEATURE_FLAG_MAP,
  useTenantAndFlags,
} from '../../context/TenantAndFlagsContext';

interface SidebarProps {
  activeModule: NavModuleId;
  isPluginStoreActive?: boolean;
  onSelectModule: (module: NavModuleId) => void;
  onOpenPluginStore: () => void;
  onOpenQuickDispatch: () => void;
}

export const NAV_ITEMS: {
  id: NavModuleId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  screenCode?: string;
  featureFlag?: FeatureFlagKey;
  rbacModule?: RbacModuleKey;
  superAdminOnly?: boolean;
}[] = [
  { id: 'overview', label: 'لوحة الإشراف العام', icon: LayoutDashboard, rbacModule: 'operations_command' },
  { id: 'reservations', label: 'الحجوزات والنزلاء', icon: CalendarDays },
  {
    id: 'direct_booking',
    label: 'محرك الحجز المباشر',
    icon: Globe,
    screenCode: 'UI-061',
  },
  { id: 'checkin_queue', label: 'طابور التسكين', icon: UserCheck, badge: '8' },
  {
    id: 'housekeeping',
    label: 'مصفوفة التدبير الحية',
    icon: BedDouble,
    screenCode: 'UI-021',
    rbacModule: 'housekeeping_matrix',
  },
  { id: 'maintenance', label: 'الصيانة والهندسة', icon: Wrench },
  { id: 'pos_dining', label: 'المطاعم ونقاط البيع', icon: UtensilsCrossed },
  {
    id: 'sales_channels',
    label: 'المبيعات والقنوات',
    icon: Share2,
    featureFlag: 'channel_manager',
  },
  { id: 'crm_guests', label: 'علاقات النزلاء', icon: UsersRound, rbacModule: 'guest_directory' },
  {
    id: 'finance_audit',
    label: 'مركز التدقيق الليلي',
    icon: Calculator,
    screenCode: 'UI-078',
    rbacModule: 'night_audit',
  },
  {
    id: 'hr_staff',
    label: 'الموارد البشرية',
    icon: Briefcase,
    featureFlag: 'hr_payroll',
  },
  { id: 'inventory', label: 'المخزون والمشتريات', icon: Package },
  {
    id: 'events_banquets',
    label: 'الفعاليات والحفلات',
    icon: PartyPopper,
    featureFlag: 'events_banquets',
  },
  { id: 'reports_analytics', label: 'التقارير والتحليلات', icon: BarChart3 },
  {
    id: 'system_config',
    label: 'الصلاحيات والتدقيق',
    icon: Sliders,
    screenCode: 'UI-114',
    rbacModule: 'rbac_audit',
  },
  {
    id: 'super_admin_tenants',
    label: 'المستأجرون والاشتراكات',
    icon: Building2,
    screenCode: 'UI-SA0',
    superAdminOnly: true,
  },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeModule,
  isPluginStoreActive = false,
  onSelectModule,
  onOpenPluginStore,
  onOpenQuickDispatch,
}) => {
  const { activeTenant, currentRole, flagRecords, isModuleEnabled, canAccessModule } = useTenantAndFlags();

  const visibleNavItems = NAV_ITEMS.filter((item) => isModuleEnabled(item.id));
  const activeFlagsCount = flagRecords.filter((f) => f.enabled).length;
  const isPluginStoreLocked = !canAccessModule('plugin_store');

  return (
    <aside
      className="w-[232px] min-w-[232px] h-screen bg-[#10221C] text-white flex flex-col justify-between border-s border-[rgba(255,255,255,0.06)] select-none z-30"
      style={{ direction: 'rtl' }}
    >
      {/* Brand & Top Action */}
      <div className="p-3.5 pb-2">
        {/* Header Logo */}
        <div className="flex items-center justify-between gap-2 px-1 py-1 mb-3">
          <div className="min-w-0">
            <div className="text-[14px] font-bold tracking-wide text-white flex items-center gap-1.5">
              <span>NEXAPMS</span>
              <span className="text-[11px] px-1.5 py-0.5 rounded bg-[#A6824A] text-white font-semibold">
                {activeTenant.planTier === 'enterprise' ? 'VIP' : 'PRO'}
              </span>
            </div>
            <div
              dir="ltr"
              className="text-[11px] text-[#A6824A] tracking-wider font-light truncate text-right"
            >
              {activeTenant.propertyNameEn || activeTenant.propertyName}
            </div>
          </div>
          <div className="w-8 h-8 rounded-[10px] bg-[rgba(255,255,255,0.08)] border border-[rgba(166,130,74,0.3)] flex items-center justify-center text-[#A6824A] shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
        </div>

        {/* Quick Dispatch Button */}
        <button
          type="button"
          onClick={onOpenQuickDispatch}
          className="w-full h-[38px] px-3 rounded-[10px] bg-[#E6E2DA] hover:bg-[#F7F1E6] text-[#10221C] font-semibold text-[13px] border border-[#A6824A] shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer group active:scale-[0.98]"
        >
          <Zap className="w-4 h-4 text-[#A6824A] fill-[#A6824A] group-hover:scale-110 transition-transform" />
          <span>حجز تكتيكي فوري</span>
        </button>
      </div>

      {/* Core Nav Items dynamically filtered by Feature Flags */}
      <nav
        aria-label="القائمة الرئيسية للنظام"
        className="flex-1 overflow-y-auto px-2.5 py-1 space-y-1"
      >
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = !isPluginStoreActive && activeModule === item.id;
          const isFlagControlled = Boolean(MODULE_FEATURE_FLAG_MAP[item.id]);
          const isLocked =
            Boolean(item.superAdminOnly && currentRole !== 'super_admin') ||
            Boolean(item.rbacModule && !canAccessModule(item.rbacModule));
          return (
            <button
              key={item.id}
              type="button"
              data-testid={`sidebar-nav-${item.id}`}
              onClick={() => onSelectModule(item.id)}
              className={`w-full h-10 px-2.5 rounded-xl flex items-center justify-between text-[13.5px] transition-all cursor-pointer ${
                isActive
                  ? 'bg-[rgba(255,255,255,0.09)] text-white font-semibold border-s-2 border-[#A6824A]'
                  : isLocked
                  ? 'text-[#6A7470] hover:text-[#98A19D] hover:bg-[rgba(255,255,255,0.03)] font-normal'
                  : 'text-[#98A19D] hover:text-white hover:bg-[rgba(255,255,255,0.04)] font-normal'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Icon
                  className={`w-[18px] h-[18px] shrink-0 ${
                    isActive ? 'text-[#A6824A]' : isLocked ? 'text-[#515C58]' : 'text-[#6A7470]'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </div>
              {isLocked ? (
                <Lock className="w-3.5 h-3.5 text-[#98A19D] shrink-0" aria-label="محجوب بالصلاحيات" />
              ) : item.badge ? (
                <span
                  className={`min-w-5 h-5 px-1.5 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${
                    isActive ? 'bg-[#154230] text-white' : 'bg-[rgba(255,255,255,0.1)] text-[#CDD3D0]'
                  }`}
                >
                  {item.badge}
                </span>
              ) : item.screenCode ? (
                <span
                  dir="ltr"
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded shrink-0 ${
                    isActive
                      ? 'bg-[#154230] text-[#DCE8E2]'
                      : 'bg-[rgba(255,255,255,0.06)] text-[#98A19D]'
                  }`}
                >
                  {item.screenCode}
                </span>
              ) : isFlagControlled ? (
                <span className="text-[11px] text-[#A6824A]/90 font-mono shrink-0">ADD-ON</span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* Dedicated Plugins & Feature Flags Marketplace Section (UI-PM0) */}
      <div className="px-2.5 pt-2 pb-2 border-t border-[rgba(255,255,255,0.08)]">
        <div className="px-2 pb-1 text-[11px] text-[#98A19D] font-medium flex items-center justify-between">
          <span>الملحقات السحابية</span>
          <span className="font-mono text-[#A6824A]">UI-PM0</span>
        </div>
        <button
          type="button"
          data-testid="sidebar-plugin-store-btn"
          onClick={onOpenPluginStore}
          className={`w-full h-10 px-2.5 rounded-xl flex items-center justify-between text-[13px] transition-all cursor-pointer ${
            isPluginStoreActive
              ? 'bg-[#154230] text-white font-semibold border border-[#A6824A]/60'
              : 'bg-[rgba(255,255,255,0.05)] text-[#EAF1EE] hover:bg-[rgba(255,255,255,0.1)] border border-[rgba(255,255,255,0.08)]'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <Blocks className="w-[18px] h-[18px] text-[#A6824A] shrink-0" />
            <span className="truncate">متجر الملحقات والإضافات</span>
          </div>
          {isPluginStoreLocked ? (
            <Lock className="w-3.5 h-3.5 text-[#98A19D] shrink-0" aria-label="محجوب بالصلاحيات" />
          ) : (
            <span className="min-w-5 h-5 px-1.5 rounded-full bg-[#154230] text-white text-[11px] font-bold font-mono flex items-center justify-center shrink-0">
              {activeFlagsCount}/{flagRecords.length}
            </span>
          )}
        </button>
      </div>

      {/* Bottom Footer Indicators & Links */}
      <div className="p-3 pt-2 border-t border-[rgba(255,255,255,0.06)] space-y-2 text-xs">
        <div className="h-[28px] px-2.5 rounded-full bg-[rgba(21,66,48,0.4)] border border-[#154230] flex items-center justify-between text-[11.5px] text-[#EAF1EE]">
          <span className="font-semibold tracking-wider">ON-LINE</span>
          <div className="flex items-center gap-1.5">
            <span>ZATCA Phase 2</span>
            <span className="w-2 h-2 rounded-full bg-[#1B5640]" />
          </div>
        </div>

        <div className="pt-0.5 flex flex-col space-y-1 text-[#98A19D]">
          <button
            type="button"
            onClick={() => onSelectModule('system_config')}
            className="flex items-center justify-between px-2 py-1 hover:text-white rounded-[8px] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-1.5 text-xs">
              <Printer className="w-3.5 h-3.5" /> مركز الدعم والأجهزة
            </span>
          </button>
          <button
            type="button"
            onClick={() => onSelectModule('system_config')}
            className="flex items-center justify-between px-2 py-1 hover:text-white rounded-[8px] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-1.5 text-xs">
              <Settings className="w-3.5 h-3.5" /> إعدادات الفرع
            </span>
          </button>
        </div>

        <div className="px-2 pt-0.5 flex items-center justify-between text-[11px] text-[#98A19D]">
          <span className="font-mono">{activeTenant.currency}</span>
          <div className="flex items-center gap-1 text-[#A6824A]">
            <Radio className="w-3 h-3 text-[#A6824A]" />
            <span>متصل بالخادم</span>
          </div>
        </div>
      </div>
    </aside>
  );
};
