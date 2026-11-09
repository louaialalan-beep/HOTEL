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
  LogOut,
  Radio,
} from 'lucide-react';
import { NavModuleId } from '../../types/pms';

interface SidebarProps {
  activeModule: NavModuleId;
  onSelectModule: (module: NavModuleId) => void;
  onOpenQuickDispatch: () => void;
}

export const NAV_ITEMS: {
  id: NavModuleId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}[] = [
  { id: 'overview', label: 'لوحة الإشراف العام', icon: LayoutDashboard },
  { id: 'reservations', label: 'الحجوزات والنزلاء', icon: CalendarDays },
  { id: 'checkin_queue', label: 'طابور التسكين', icon: UserCheck, badge: '8' },
  { id: 'housekeeping', label: 'الغرف والتدبير', icon: BedDouble },
  { id: 'maintenance', label: 'الصيانة والهندسة', icon: Wrench },
  { id: 'pos_dining', label: 'المطاعم ونقاط البيع', icon: UtensilsCrossed },
  { id: 'sales_channels', label: 'المبيعات والقنوات', icon: Share2 },
  { id: 'crm_guests', label: 'علاقات النزلاء', icon: UsersRound },
  { id: 'finance_audit', label: 'المالية والتدقيق', icon: Calculator },
  { id: 'hr_staff', label: 'الموارد البشرية', icon: Briefcase },
  { id: 'inventory', label: 'المخزون والمشتريات', icon: Package },
  { id: 'events_banquets', label: 'الفعاليات والحفلات', icon: PartyPopper },
  { id: 'reports_analytics', label: 'التقارير والتحليلات', icon: BarChart3 },
  { id: 'system_config', label: 'إدارة النظام', icon: Sliders },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeModule,
  onSelectModule,
  onOpenQuickDispatch,
}) => {
  return (
    <aside
      className="w-[232px] min-w-[232px] h-screen bg-[#10221C] text-white flex flex-col justify-between border-s border-[rgba(255,255,255,0.06)] select-none z-30"
      style={{ direction: 'rtl' }}
    >
      {/* Brand & Top Action */}
      <div className="p-3.5 pb-2">
        {/* Header Logo */}
        <div className="flex items-center justify-between gap-2 px-1 py-1 mb-3">
          <div>
            <div className="text-[14px] font-bold tracking-wide text-white flex items-center gap-1.5">
              <span>NEXAPMS</span>
              <span className="text-[10px] px-1 py-0.5 rounded bg-[#A6824A] text-white font-semibold">
                ENTERPRISE
              </span>
            </div>
            <div className="text-[10.5px] text-[#A6824A] tracking-wider font-light">
              GRAND HERITAGE RESORT
            </div>
          </div>
          <div className="w-8 h-8 rounded-lg bg-[rgba(255,255,255,0.08)] border border-[rgba(166,130,74,0.3)] flex items-center justify-center text-[#A6824A]">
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
          <span>Quick Dispatch ⚡</span>
        </button>
      </div>

      {/* Mandatory 14 Nav Items */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-1 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeModule === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectModule(item.id)}
              className={`w-full h-10 px-2.5 rounded-xl flex items-center justify-between text-[13.5px] transition-all cursor-pointer ${
                isActive
                  ? 'bg-[rgba(255,255,255,0.09)] text-white font-semibold border-s-2 border-[#A6824A]'
                  : 'text-[#98A19D] hover:text-white hover:bg-[rgba(255,255,255,0.04)] font-normal'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon className={`w-[18px] h-[18px] ${isActive ? 'text-[#A6824A]' : 'text-[#6A7470]'}`} />
                <span className="truncate">{item.label}</span>
              </div>
              {item.badge && (
                <span
                  className={`min-w-5 h-5 px-1.5 rounded-full text-[11px] font-bold flex items-center justify-center ${
                    isActive ? 'bg-[#154230] text-white' : 'bg-[rgba(255,255,255,0.1)] text-[#CDD3D0]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Footer Indicators & Links */}
      <div className="p-3 border-t border-[rgba(255,255,255,0.06)] space-y-2 text-xs">
        {/* ZATCA Phase 2 Pill */}
        <div className="h-[28px] px-2.5 rounded-full bg-[rgba(21,66,48,0.4)] border border-[#154230] flex items-center justify-between text-[11.5px] text-[#EAF1EE]">
          <span className="font-semibold tracking-wider">ON-LINE</span>
          <div className="flex items-center gap-1.5">
            <span>ZATCA Phase 2</span>
            <span className="w-2 h-2 rounded-full bg-[#154230] shadow-[0_0_8px_#1B5640] animate-pulse"></span>
          </div>
        </div>

        {/* Support & Configuration links */}
        <div className="pt-1 flex flex-col space-y-1 text-[#6A7470]">
          <button
            type="button"
            onClick={() => onSelectModule('system_config')}
            className="flex items-center justify-between px-2 py-1 hover:text-[#CDD3D0] rounded-lg transition-colors"
          >
            <span className="flex items-center gap-1.5 text-[12px]">
              <Printer className="w-3.5 h-3.5" /> Peripherals & ZATCA
            </span>
          </button>
          <button
            type="button"
            onClick={() => onSelectModule('system_config')}
            className="flex items-center justify-between px-2 py-1 hover:text-[#CDD3D0] rounded-lg transition-colors"
          >
            <span className="flex items-center gap-1.5 text-[12px]">
              <Settings className="w-3.5 h-3.5" /> System Config
            </span>
          </button>
        </div>

        {/* Latency & Stream info */}
        <div className="px-2 pt-1 flex items-center justify-between text-[10.5px] text-[#6A7470]">
          <span>0.12ms</span>
          <div className="flex items-center gap-1 text-[#A6824A]">
            <Radio className="w-3 h-3 text-[#A6824A]" />
            <span>WebSocket Live</span>
          </div>
        </div>
      </div>
    </aside>
  );
};
