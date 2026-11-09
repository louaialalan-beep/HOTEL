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
  Volume2,
  Lock,
  RefreshCw,
  Layers,
  ChevronDown,
  Check,
} from 'lucide-react';
import { TopViewId } from '../../types/pms';

interface HeaderProps {
  activeTopView: TopViewId;
  onSelectTopView: (viewId: TopViewId) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenEmergencyManifest: () => void;
  onRefreshData?: () => void;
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
];

export const Header: React.FC<HeaderProps> = ({
  activeTopView,
  onSelectTopView,
  searchQuery,
  onSearchChange,
  onOpenEmergencyManifest,
  onRefreshData,
}) => {
  const [isTerminalMenuOpen, setIsTerminalMenuOpen] = useState(false);
  const terminalMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (terminalMenuRef.current && !terminalMenuRef.current.contains(e.target as Node)) {
        setIsTerminalMenuOpen(false);
      }
    };
    if (isTerminalMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isTerminalMenuOpen]);

  const currentTerminal = TERMINAL_OPTIONS.find((t) => t.id === activeTopView);

  return (
    <header className="h-16 px-6 bg-white border-b border-[rgba(16,34,28,0.07)] flex items-center justify-between gap-4 select-none z-20">
      {/* Top Navigation Views (Right side in RTL) */}
      <div className="flex items-center gap-2">
        {/* Operations Command */}
        <button
          type="button"
          onClick={() => onSelectTopView('operations_command')}
          className={`h-[38px] px-3.5 rounded-[10px] text-[13px] font-medium flex items-center gap-2 transition-all cursor-pointer ${
            activeTopView === 'operations_command'
              ? 'bg-[#154230] text-white font-semibold shadow-sm'
              : 'bg-white border border-[#CDD3D0] text-[#3A4440] hover:bg-[#F2F4F3]'
          }`}
        >
          <LayoutGrid className="w-4 h-4" />
          <span>Operations Command</span>
        </button>

        {/* Tape Chart */}
        <button
          type="button"
          onClick={() => onSelectTopView('tape_chart')}
          className={`h-[38px] px-3.5 rounded-[10px] text-[13px] font-medium flex items-center gap-2 transition-all cursor-pointer ${
            activeTopView === 'tape_chart'
              ? 'bg-[#154230] text-white font-semibold shadow-sm'
              : 'bg-white border border-[#CDD3D0] text-[#3A4440] hover:bg-[#F2F4F3]'
          }`}
        >
          <CalendarRange className="w-4 h-4" />
          <span>Tape Chart</span>
        </button>

        {/* Night Audit */}
        <button
          type="button"
          onClick={() => onSelectTopView('night_audit')}
          className={`h-[38px] px-3.5 rounded-[10px] text-[13px] font-medium flex items-center gap-2 transition-all cursor-pointer ${
            activeTopView === 'night_audit'
              ? 'bg-[#154230] text-white font-semibold shadow-sm'
              : 'bg-white border border-[#CDD3D0] text-[#3A4440] hover:bg-[#F2F4F3]'
          }`}
        >
          <Moon className="w-4 h-4" />
          <span>Night Audit</span>
        </button>

        {/* Analytics */}
        <button
          type="button"
          onClick={() => onSelectTopView('analytics')}
          className={`h-[38px] px-3.5 rounded-[10px] text-[13px] font-medium flex items-center gap-2 transition-all cursor-pointer ${
            activeTopView === 'analytics'
              ? 'bg-[#154230] text-white font-semibold shadow-sm'
              : 'bg-white border border-[#CDD3D0] text-[#3A4440] hover:bg-[#F2F4F3]'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Analytics</span>
        </button>

        {/* VIP Protocol (Gold token #A6824A) */}
        <button
          type="button"
          onClick={() => onSelectTopView('vip_protocol')}
          className={`h-[38px] px-3.5 rounded-[10px] text-[13px] font-medium flex items-center gap-2 transition-all cursor-pointer ${
            activeTopView === 'vip_protocol'
              ? 'bg-[#A6824A] text-white font-semibold shadow-sm'
              : 'bg-[#F7F1E6] border border-[#D2B887] text-[#6B5229] hover:bg-[#E6E2DA]'
          }`}
        >
          <Crown className="w-4 h-4 text-[#A6824A]" />
          <span>VIP Protocol</span>
        </button>

        {/* Emergency Manifest (Burgundy token #5D1E21) */}
        <button
          type="button"
          onClick={onOpenEmergencyManifest}
          className="h-[38px] px-3.5 rounded-[10px] text-[13px] font-semibold flex items-center gap-2 bg-[#F5ECEC] border border-[#E3D2D3] text-[#5D1E21] hover:bg-[#E3D2D3] transition-all cursor-pointer active:scale-95"
        >
          <AlertTriangle className="w-4 h-4 text-[#5D1E21]" />
          <span>Emergency Manifest</span>
        </button>

        {/* Dedicated Operations Terminals Switcher (7 Core Terminals) */}
        <div className="relative" ref={terminalMenuRef}>
          <button
            type="button"
            data-testid="terminals-menu-btn"
            onClick={() => setIsTerminalMenuOpen((prev) => !prev)}
            className={`h-[38px] px-3.5 rounded-[10px] text-[12.5px] font-semibold flex items-center gap-2 transition-all cursor-pointer shadow-sm ${
              currentTerminal && currentTerminal.id !== 'operations_command'
                ? 'bg-[#154230] text-white border border-[#0D2D20]'
                : 'bg-white border border-[#CDD3D0] text-[#154230] hover:bg-[#F2F4F3]'
            }`}
          >
            <Layers className="w-4 h-4 text-[#A6824A]" />
            <span>
              {currentTerminal && currentTerminal.id !== 'operations_command'
                ? currentTerminal.code
                : 'المحطات المتخصصة (Terminals)'}
            </span>
            <ChevronDown className="w-3.5 h-3.5 opacity-70" />
          </button>

          {isTerminalMenuOpen && (
            <div
              className="absolute right-0 top-full mt-1.5 w-[330px] rounded-[18px] bg-white border border-[rgba(16,34,28,0.12)] shadow-[0_12px_32px_rgba(0,0,0,0.14)] p-2 z-50 text-right space-y-1 animate-in fade-in zoom-in-95 duration-100"
              style={{ direction: 'rtl' }}
            >
              <div className="px-3 py-2 border-b border-[rgba(16,34,28,0.06)] flex items-center justify-between">
                <span className="text-xs font-bold text-[#101111]">محطات التشغيل الفندقي (Operations Terminals)</span>
                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#EAF1EE] text-[#154230]">7 Terminals</span>
              </div>
              <div className="max-h-[380px] overflow-y-auto space-y-1 p-1">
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
                      className={`w-full p-2.5 rounded-[12px] text-right flex items-start gap-2.5 transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#154230] text-white shadow-sm'
                          : 'hover:bg-[#F2F4F3] text-[#101111]'
                      }`}
                    >
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-[6px] shrink-0 mt-0.5 ${
                          isSelected ? 'bg-white/20 text-white' : 'bg-[#EAF1EE] text-[#154230] border border-[#CDD3D0]'
                        }`}
                      >
                        {term.code}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="text-[12px] font-bold truncate">{term.label}</div>
                        <div className={`text-[10.5px] truncate ${isSelected ? 'text-[#CDD3D0]' : 'text-[#6A7470]'}`}>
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


      {/* Global Search Bar with [K] shortcut */}
      <div className="flex-1 max-w-md mx-3 relative">
        <Search className="w-4 h-4 text-[#6A7470] absolute right-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="البحث برقم الغرفة، كود الحجز، أو اسم النزيل..."
          className="w-full h-9 pr-9 pl-12 rounded-[10px] text-[13px] bg-[#F2F4F3] border border-[#CDD3D0] focus:border-[#154230] focus:bg-white focus:outline-none transition-all placeholder:text-[#98A19D]"
        />
        <div className="absolute left-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
          <kbd className="px-1.5 py-0.5 text-[10.5px] font-semibold text-[#6A7470] bg-white border border-[#CDD3D0] rounded">
            ⌘K
          </kbd>
        </div>
      </div>

      {/* Real-time Status & Utilities (Left side in RTL) */}
      <div className="flex items-center gap-2.5">
        {/* WS Zero-latency status badge */}
        <div className="h-[30px] px-2.5 rounded-full bg-[#EAF1EE] border border-[#154230]/20 flex items-center gap-1.5 text-xs text-[#154230] font-medium">
          <span className="w-2 h-2 rounded-full bg-[#154230] animate-pulse"></span>
          <span>WS CONNECTED • 4ms</span>
        </div>

        {/* Refresh button */}
        {onRefreshData && (
          <button
            type="button"
            onClick={onRefreshData}
            title="تحديث البيانات المباشرة"
            className="w-[30px] h-[30px] rounded-[10px] border border-[#D5DAD8] bg-white flex items-center justify-center text-[#3A4440] hover:bg-[#F2F4F3] transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Audio Alert toggle */}
        <button
          type="button"
          title="التنبيهات الصوتية للردهة"
          className="w-[30px] h-[30px] rounded-[10px] border border-[#D5DAD8] bg-white flex items-center justify-center text-[#3A4440] hover:bg-[#F2F4F3] transition-colors"
        >
          <Volume2 className="w-3.5 h-3.5" />
        </button>

        {/* Notifications */}
        <button
          type="button"
          title="مركز الإشعارات والتنبيهات"
          className="w-[30px] h-[30px] rounded-[10px] border border-[#D5DAD8] bg-white flex items-center justify-center text-[#3A4440] hover:bg-[#F2F4F3] relative transition-colors"
        >
          <Bell className="w-3.5 h-3.5" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-[#5D1E21] rounded-full"></span>
        </button>

        {/* User Profile Avatar */}
        <div className="flex items-center gap-2 ps-2 border-s border-[#D5DAD8]">
          <div className="w-8 h-8 rounded-full bg-[#154230] text-white flex items-center justify-center font-bold text-xs tracking-wider">
            CP
          </div>
          <div className="hidden lg:flex flex-col text-right">
            <span className="text-[12.5px] font-semibold text-[#101111] leading-tight">
              كبير مسؤولي العمليات
            </span>
            <span className="text-[10.5px] text-[#6A7470]">Grand Heritage Duty</span>
          </div>
        </div>
      </div>
    </header>
  );
};
