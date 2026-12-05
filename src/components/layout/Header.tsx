import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  AlertTriangle,
  Crown,
  BarChart3,
  Moon,
  CalendarRange,
  LayoutGrid,
  Bell,
  RefreshCw,
  Layers,
  ChevronDown,
  Check,
  Building2,
  ShieldCheck,
} from 'lucide-react';
import { TopViewId, UserRole } from '../../types/pms';
import { useTenantAndFlags, USER_ROLE_META } from '../../context/TenantAndFlagsContext';

interface HeaderProps {
  activeTopView: TopViewId;
  onSelectTopView: (viewId: TopViewId) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenEmergencyManifest: () => void;
  onRefreshData?: () => void;
  onNotify?: (message: string) => void;
}

const TERMINAL_OPTIONS: { id: TopViewId; code: string; label: string; desc: string; tone: string }[] = [
  { id: 'operations_command', code: 'UI-001', label: 'مركز قيادة العمليات (Front Desk Command)', desc: 'مراقبة الغرف والأحداث وتدفق النزلاء', tone: '#154230' },
  { id: 'express_checkin', code: 'UI-004', label: 'قارئ الجوازات والدخول السريع (Express Check-In)', desc: 'مسح ضوئي 3M QS1000 وبرمجة Salto RFID', tone: '#154230' },
  { id: 'folio_management', code: 'UI-005', label: 'محفظة الفواتير وتقسيم الحسابات (Folio Split)', desc: 'فصل حسابات الأفراد والشركات والوفود', tone: '#154230' },
  { id: 'express_departure', code: 'UI-006', label: 'المغادرة السريعة وتسوية الـ IoT (Departure)', desc: 'تسوية الميني بار والتحقق الآمن واسترجاع الوديعة', tone: '#5D1E21' },
  { id: 'upsell_upgrade', code: 'UI-007', label: 'ترقية الأجنحة والمبيعات (Upsell Terminal)', desc: 'محرك RevPAG وعمولات الطاقم الميداني', tone: '#A6824A' },
  { id: 'group_master', code: 'UI-015', label: 'حزم الوفود والمجموعات (Group Master Block)', desc: 'تخصيص الغرف وإدارة الاعتماد الجماعي', tone: '#154230' },
  { id: 'guest_directory', code: 'UI-009', label: 'أرشيف وسجل النزلاء (Guest 360° Archive)', desc: 'الملف الفندقي الشامل وسجل التفضيلات الدقيقة', tone: '#154230' },
  { id: 'cashiering_shift', code: 'UI-010', label: 'الصندوق وإغلاق الوردية (Cashiering Z-Report)', desc: 'عد النقدية ومطابقة العهدة وإغلاق ZATCA', tone: '#154230' },
  { id: 'housekeeping_matrix', code: 'UI-021', label: 'مصفوفة التدبير الفندقي الحية (Housekeeping Matrix)', desc: 'حالة الغرف حسب الطوابق، كانبان المهام، واعتماد التفتيش', tone: '#154230' },
  { id: 'direct_booking', code: 'UI-061', label: 'محرك الحجز المباشر للنزلاء (Direct Booking Engine)', desc: 'بوابة الحجز الفاخرة مع خطط الأسعار والأكواد وحساب الضرائب', tone: '#A6824A' },
  { id: 'night_audit', code: 'UI-078', label: 'مركز التدقيق الليلي التلقائي (Night Audit Center)', desc: 'إقفال اليوم المالي، تسوية المعوقات، وترحيل الرسوم والضرائب', tone: '#154230' },
  { id: 'rbac_audit', code: 'UI-114', label: 'الصلاحيات وسجل التدقيق الأمني (RBAC & Audit Log)', desc: 'مصفوفة صلاحيات الأدوار الخمسة وسجل الحركات الحساسة', tone: '#154230' },
  { id: 'super_admin_tenants', code: 'UI-SA0', label: 'إدارة المستأجرين والاشتراكات (Super Admin SaaS)', desc: 'إدارة الفنادق المشتركة، الباقات، وتفعيل الملحقات لكل فرع', tone: '#154230' },
  { id: 'plugin_store', code: 'UI-PM0', label: 'متجر الملحقات والإضافات (Plugins & Flags)', desc: 'التفعيل اللحظي للوحدات المتقدمة وصلاحيات الفروع', tone: '#154230' },
];

const ROLE_LIST: UserRole[] = [
  'super_admin',
  'hotel_admin',
  'front_desk',
  'housekeeping',
  'accountant',
];

export const Header: React.FC<HeaderProps> = ({
  activeTopView,
  onSelectTopView,
  searchQuery,
  onSearchChange,
  onOpenEmergencyManifest,
  onRefreshData,
  onNotify,
}) => {
  const {
    tenants,
    activeTenant,
    currentRole,
    currentRoleMeta,
    switchProperty,
    setCurrentRole,
  } = useTenantAndFlags();

  const [isTerminalMenuOpen, setIsTerminalMenuOpen] = useState(false);
  const [isPropertyMenuOpen, setIsPropertyMenuOpen] = useState(false);
  const [isRoleMenuOpen, setIsRoleMenuOpen] = useState(false);

  const terminalMenuRef = useRef<HTMLDivElement>(null);
  const propertyMenuRef = useRef<HTMLDivElement>(null);
  const roleMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (terminalMenuRef.current && !terminalMenuRef.current.contains(target)) {
        setIsTerminalMenuOpen(false);
      }
      if (propertyMenuRef.current && !propertyMenuRef.current.contains(target)) {
        setIsPropertyMenuOpen(false);
      }
      if (roleMenuRef.current && !roleMenuRef.current.contains(target)) {
        setIsRoleMenuOpen(false);
      }
    };
    if (isTerminalMenuOpen || isPropertyMenuOpen || isRoleMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isTerminalMenuOpen, isPropertyMenuOpen, isRoleMenuOpen]);

  const currentTerminal = TERMINAL_OPTIONS.find((t) => t.id === activeTopView);

  return (
    <header className="h-16 px-4 xl:px-5 bg-white border-b border-[rgba(16,34,28,0.07)] flex items-center justify-between gap-2 select-none z-20 min-w-0">
      {/* Right Zone in RTL: Property Switcher + Core Top Navigation */}
      <div className="flex items-center gap-1.5 shrink-0">
        {/* Property / Branch Switcher */}
        <div className="relative shrink-0" ref={propertyMenuRef}>
          <button
            type="button"
            data-testid="property-switcher-btn"
            aria-expanded={isPropertyMenuOpen}
            aria-label="تبديل الفندق أو الفرع النشط"
            onClick={() => {
              setIsPropertyMenuOpen((prev) => !prev);
              setIsTerminalMenuOpen(false);
              setIsRoleMenuOpen(false);
            }}
            className="h-[34px] px-2.5 rounded-[10px] bg-[#EAF1EE] border border-[#154230]/25 text-[#154230] hover:bg-[#DCE8E2] text-[12px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer max-w-[162px] 2xl:max-w-[210px] whitespace-nowrap"
          >
            <Building2 className="w-3.5 h-3.5 shrink-0 text-[#154230]" />
            <span className="truncate">{activeTenant.propertyName}</span>
            <ChevronDown className="w-3.5 h-3.5 shrink-0 opacity-75" />
          </button>

          {isPropertyMenuOpen && (
            <div
              data-testid="property-switcher-menu"
              className="absolute right-0 top-full mt-1.5 w-[300px] rounded-[12px] bg-white border border-[rgba(16,34,28,0.08)] shadow-[0_4px_16px_rgba(16,34,28,0.12)] p-1.5 z-50 text-right space-y-1"
              style={{ direction: 'rtl' }}
            >
              <div className="px-2.5 py-1.5 border-b border-[rgba(16,34,28,0.06)] flex items-center justify-between">
                <span className="text-xs font-bold text-[#101111]">اختيار الفندق / الفرع</span>
                <span className="text-[11px] font-mono text-[#6A7470]">{tenants.length} فروع</span>
              </div>
              {tenants.map((tenant) => {
                const isSelected = tenant.propertyId === activeTenant.propertyId;
                return (
                  <button
                    key={tenant.propertyId}
                    type="button"
                    data-testid={`property-option-${tenant.propertyId}`}
                    onClick={() => {
                      switchProperty(tenant.propertyId);
                      setIsPropertyMenuOpen(false);
                      onNotify?.(`تم التبديل إلى فرع ${tenant.propertyName} (${tenant.currency}).`);
                    }}
                    className={`w-full p-2.5 rounded-[9px] text-right flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#EAF1EE] text-[#154230]'
                        : 'hover:bg-[#F2F4F3] text-[#101111]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-[13px] font-bold truncate">{tenant.propertyName}</div>
                      <div className="text-xs text-[#6A7470] flex items-center gap-1.5 mt-0.5">
                        <span>{tenant.city}</span>
                        <span>·</span>
                        <span className="font-mono">{tenant.currency}</span>
                        <span>·</span>
                        <span className="capitalize">{tenant.planTier}</span>
                      </div>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-[#154230] shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Operations Command */}
        <button
          type="button"
          onClick={() => onSelectTopView('operations_command')}
          className={`h-[34px] px-2.5 rounded-[10px] text-[12px] font-medium flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
            activeTopView === 'operations_command'
              ? 'bg-[#154230] text-white font-semibold shadow-sm'
              : 'bg-white border border-[#CDD3D0] text-[#3A4440] hover:bg-[#F2F4F3]'
          }`}
        >
          <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden 2xl:inline">Operations Command</span>
          <span className="2xl:hidden">العمليات</span>
        </button>

        {/* Tape Chart */}
        <button
          type="button"
          onClick={() => onSelectTopView('tape_chart')}
          className={`h-[34px] px-2.5 rounded-[10px] text-[12px] font-medium flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
            activeTopView === 'tape_chart'
              ? 'bg-[#154230] text-white font-semibold shadow-sm'
              : 'bg-white border border-[#CDD3D0] text-[#3A4440] hover:bg-[#F2F4F3]'
          }`}
        >
          <CalendarRange className="w-3.5 h-3.5 shrink-0" />
          <span>Tape Chart</span>
        </button>

        {/* Night Audit */}
        <button
          type="button"
          onClick={() => onSelectTopView('night_audit')}
          className={`h-[34px] px-2.5 rounded-[10px] text-[12px] font-medium flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
            activeTopView === 'night_audit'
              ? 'bg-[#154230] text-white font-semibold shadow-sm'
              : 'bg-white border border-[#CDD3D0] text-[#3A4440] hover:bg-[#F2F4F3]'
          }`}
        >
          <Moon className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden 2xl:inline">Night Audit</span>
          <span className="2xl:hidden">التدقيق</span>
        </button>

        {/* Analytics (2xl desktop shortcut; also accessible via Sidebar) */}
        <button
          type="button"
          onClick={() => onSelectTopView('analytics')}
          className={`h-[34px] px-2.5 rounded-[10px] text-[12px] font-medium hidden 2xl:flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
            activeTopView === 'analytics'
              ? 'bg-[#154230] text-white font-semibold shadow-sm'
              : 'bg-white border border-[#CDD3D0] text-[#3A4440] hover:bg-[#F2F4F3]'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5 shrink-0" />
          <span>Analytics</span>
        </button>

        {/* VIP Protocol (Gold token #A6824A strictly for VIP) */}
        <button
          type="button"
          onClick={() => onSelectTopView('vip_protocol')}
          className={`h-[34px] px-2.5 rounded-[10px] text-[12px] font-medium flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
            activeTopView === 'vip_protocol'
              ? 'bg-[#A6824A] text-white font-semibold shadow-sm'
              : 'bg-[#F7F1E6] border border-[#D2B887] text-[#6B5229] hover:bg-[#E6E2DA]'
          }`}
        >
          <Crown className={`w-3.5 h-3.5 shrink-0 ${activeTopView === 'vip_protocol' ? 'text-white' : 'text-[#A6824A]'}`} />
          <span>VIP</span>
        </button>

        {/* Emergency Manifest (Burgundy token #5D1E21) */}
        <button
          type="button"
          onClick={onOpenEmergencyManifest}
          className="h-[34px] px-2.5 rounded-[10px] text-[12px] font-semibold flex items-center gap-1.5 bg-[#F5ECEC] border border-[#E3D2D3] text-[#5D1E21] hover:bg-[#E3D2D3] transition-all cursor-pointer whitespace-nowrap shrink-0"
        >
          <AlertTriangle className="w-3.5 h-3.5 text-[#5D1E21] shrink-0" />
          <span className="hidden 2xl:inline">Emergency Manifest</span>
          <span className="2xl:hidden">الطوارئ</span>
        </button>

        {/* Dedicated Operations Terminals Switcher */}
        <div className="relative shrink-0" ref={terminalMenuRef}>
          <button
            type="button"
            data-testid="terminals-menu-btn"
            aria-expanded={isTerminalMenuOpen}
            onClick={() => {
              setIsTerminalMenuOpen((prev) => !prev);
              setIsPropertyMenuOpen(false);
              setIsRoleMenuOpen(false);
            }}
            className={`h-[34px] px-2.5 rounded-[10px] text-[12px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
              currentTerminal && currentTerminal.id !== 'operations_command'
                ? 'bg-[#154230] text-white border border-[#0D2D20]'
                : 'bg-white border border-[#CDD3D0] text-[#154230] hover:bg-[#F2F4F3]'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-[#A6824A] shrink-0" />
            <span>
              {currentTerminal && currentTerminal.id !== 'operations_command'
                ? currentTerminal.code
                : 'المحطات'}
            </span>
            <ChevronDown className="w-3.5 h-3.5 opacity-70 shrink-0" />
          </button>

          {isTerminalMenuOpen && (
            <div
              className="absolute right-0 top-full mt-1.5 w-[330px] rounded-[12px] bg-white border border-[rgba(16,34,28,0.08)] shadow-[0_4px_16px_rgba(16,34,28,0.12)] p-1.5 z-50 text-right space-y-1"
              style={{ direction: 'rtl' }}
            >
              <div className="px-2.5 py-2 border-b border-[rgba(16,34,28,0.06)] flex items-center justify-between">
                <span className="text-xs font-bold text-[#101111]">محطات التشغيل الفندقي (Terminals)</span>
                <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-[#EAF1EE] text-[#154230]">
                  {TERMINAL_OPTIONS.length} شاشات
                </span>
              </div>
              <div className="max-h-[380px] overflow-y-auto space-y-1 p-0.5">
                {TERMINAL_OPTIONS.map((term) => {
                  const isSelected = activeTopView === term.id;
                  return (
                    <button
                      key={term.id}
                      type="button"
                      data-testid={`term-btn-${term.code.toLowerCase()}`}
                      onClick={() => {
                        onSelectTopView(term.id);
                        setIsTerminalMenuOpen(false);
                      }}
                      className={`w-full p-2.5 rounded-[9px] text-right flex items-start gap-2.5 transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#154230] text-white shadow-sm'
                          : 'hover:bg-[#F2F4F3] text-[#101111]'
                      }`}
                    >
                      <span
                        className={`text-[11px] font-bold font-mono px-1.5 py-0.5 rounded-[6px] shrink-0 mt-0.5 ${
                          isSelected
                            ? 'bg-white/20 text-white'
                            : 'bg-[#EAF1EE] text-[#154230] border border-[#CDD3D0]'
                        }`}
                      >
                        {term.code}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="text-[12.5px] font-bold truncate">{term.label}</div>
                        <div className={`text-xs truncate ${isSelected ? 'text-[#DCE8E2]' : 'text-[#6A7470]'}`}>
                          {term.desc}
                        </div>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-[#A6824A] shrink-0 mt-1" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Center: Global Search Bar with [⌘K] shortcut */}
      <div className="flex-1 min-w-[140px] max-w-[260px] relative">
        <Search className="w-3.5 h-3.5 text-[#6A7470] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          aria-label="بحث شامل في الغرف والحجوزات والنزلاء"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="بحث غرفة، حجز، نزيل..."
          className="w-full h-[34px] pr-8 pl-10 rounded-[10px] text-[12.5px] bg-[#F2F4F3] border border-[#CDD3D0] focus:border-[#154230] focus:bg-white focus:outline-none transition-all placeholder:text-[#98A19D]"
        />
        <div className="absolute left-2 top-1/2 -translate-y-1/2 flex items-center">
          <kbd className="px-1.5 py-0.5 text-[11px] font-semibold text-[#6A7470] bg-white border border-[#CDD3D0] rounded">
            ⌘K
          </kbd>
        </div>
      </div>

      {/* Left Zone in RTL: Utilities + Active Role Indicator & Switcher */}
      <div className="flex items-center gap-2 shrink-0">
        {onRefreshData && (
          <button
            type="button"
            onClick={onRefreshData}
            aria-label="تحديث البيانات المباشرة"
            title="تحديث البيانات المباشرة"
            className="w-[30px] h-[30px] rounded-[10px] border border-[#D5DAD8] bg-white flex items-center justify-center text-[#3A4440] hover:bg-[#F2F4F3] transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        )}

        <button
          type="button"
          aria-label="مركز الإشعارات والتنبيهات"
          title="مركز الإشعارات والتنبيهات"
          onClick={() => onNotify?.('لا توجد تنبيهات حرجة جديدة في هذا الفرع.')}
          className="w-[30px] h-[30px] rounded-[10px] border border-[#D5DAD8] bg-white flex items-center justify-center text-[#3A4440] hover:bg-[#F2F4F3] relative transition-colors cursor-pointer"
        >
          <Bell className="w-3.5 h-3.5" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-[#5D1E21] rounded-full" />
        </button>

        {/* Active Role Indicator & RBAC Switcher */}
        <div className="relative ps-2 border-s border-[#D5DAD8]" ref={roleMenuRef}>
          <button
            type="button"
            data-testid="role-indicator-btn"
            aria-expanded={isRoleMenuOpen}
            aria-label="مؤشر الدور النشط وتبديل الصلاحية"
            onClick={() => {
              setIsRoleMenuOpen((prev) => !prev);
              setIsPropertyMenuOpen(false);
              setIsTerminalMenuOpen(false);
            }}
            className="h-[36px] px-2 rounded-[10px] hover:bg-[#F2F4F3] flex items-center gap-2 transition-colors cursor-pointer"
          >
            <div className="w-8 h-8 rounded-[10px] bg-[#154230] text-white flex items-center justify-center font-bold text-xs tracking-wider shrink-0">
              {currentRoleMeta.shortCode}
            </div>
            <div className="hidden lg:flex flex-col text-right leading-tight max-w-[125px]">
              <span className="text-[12.5px] font-semibold text-[#101111] truncate">
                {currentRoleMeta.labelAr}
              </span>
              <span className="text-[11px] text-[#154230] font-medium truncate">
                {currentRoleMeta.labelEn}
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#6A7470] shrink-0" />
          </button>

          {isRoleMenuOpen && (
            <div
              data-testid="role-switcher-menu"
              className="absolute left-0 top-full mt-1.5 w-[280px] rounded-[12px] bg-white border border-[rgba(16,34,28,0.08)] shadow-[0_4px_16px_rgba(16,34,28,0.12)] p-1.5 z-50 text-right space-y-1"
              style={{ direction: 'rtl' }}
            >
              <div className="px-2.5 py-1.5 border-b border-[rgba(16,34,28,0.06)] flex items-center justify-between">
                <span className="text-xs font-bold text-[#101111] flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#154230]" />
                  <span>الدور التشغيلي النشط (RBAC)</span>
                </span>
              </div>
              {ROLE_LIST.map((roleKey) => {
                const meta = USER_ROLE_META[roleKey];
                const isSelected = currentRole === roleKey;
                return (
                  <button
                    key={roleKey}
                    type="button"
                    data-testid={`role-option-${roleKey}`}
                    onClick={() => {
                      setCurrentRole(roleKey);
                      setIsRoleMenuOpen(false);
                      onNotify?.(`تم تفعيل الدور التشغيلي: ${meta.labelAr} (${meta.labelEn}).`);
                    }}
                    className={`w-full p-2 rounded-[9px] text-right flex items-start justify-between gap-2 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#EAF1EE] text-[#154230]'
                        : 'hover:bg-[#F2F4F3] text-[#101111]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-[13px] font-bold flex items-center gap-1.5">
                        <span>{meta.labelAr}</span>
                        <span className="text-[11px] font-mono text-[#6A7470]">{meta.shortCode}</span>
                      </div>
                      <div className="text-xs text-[#6A7470] truncate mt-0.5">
                        {meta.scopeSummary}
                      </div>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-[#154230] shrink-0 mt-0.5" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
