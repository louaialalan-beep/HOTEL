import React from 'react';
import {
  Filter,
  LayoutGrid,
  List,
  Kanban,
  CalendarRange,
  Plus,
  Lock,
  EyeOff,
  Eye,
  Snowflake,
  ChevronDown,
} from 'lucide-react';
import { ViewMode, FilterState } from '../../types/pms';

interface ToolbarProps {
  isFilterPanelOpen: boolean;
  onToggleFilterPanel: () => void;
  appliedFiltersCount: number;
  filters: FilterState;
  onQuickFilterChange: (quick: FilterState['quickFilter']) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  onOpenCreateReservation: () => void;
  isScreenFrozen: boolean;
  onToggleFreeze: () => void;
  areAmountsHidden: boolean;
  onToggleHideAmounts: () => void;
  counts: {
    all: number;
    arrivals: number;
    in_house: number;
    departures: number;
    pending: number;
    vip: number;
  };
}

export const Toolbar: React.FC<ToolbarProps> = ({
  isFilterPanelOpen,
  onToggleFilterPanel,
  appliedFiltersCount,
  filters,
  onQuickFilterChange,
  viewMode,
  onViewModeChange,
  onOpenCreateReservation,
  isScreenFrozen,
  onToggleFreeze,
  areAmountsHidden,
  onToggleHideAmounts,
  counts,
}) => {
  return (
    <div className="h-[52px] px-6 gap-2.5 bg-white border-b border-[rgba(16,34,28,0.07)] flex items-center justify-between select-none z-10">
      {/* Right side: Advanced Filter toggle + Status Chips */}
      <div className="flex items-center gap-2">
        {/* Advanced Filter Toggle Button */}
        <button
          type="button"
          onClick={onToggleFilterPanel}
          className={`h-[34px] px-3.5 rounded-[10px] text-[13px] font-medium border flex items-center gap-2 transition-all cursor-pointer ${
            isFilterPanelOpen
              ? 'border-[#154230] bg-[#EAF1EE] text-[#154230] font-semibold'
              : 'border-[#CDD3D0] bg-white text-[#3A4440] hover:bg-[#F2F4F3]'
          }`}
        >
          <Filter className="w-4 h-4" />
          <span>تصفية متقدمة</span>
          {appliedFiltersCount > 0 && (
            <span className="min-w-5 h-5 px-1.5 rounded-full bg-[#154230] text-white text-[11.5px] font-bold flex items-center justify-center">
              {appliedFiltersCount}
            </span>
          )}
        </button>

        <div className="w-[1px] h-6 bg-[#CDD3D0] mx-1"></div>

        {/* Status Chips with counters */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
          <button
            type="button"
            onClick={() => onQuickFilterChange('all')}
            className={`h-[30px] px-3 rounded-full text-[12.5px] border transition-all cursor-pointer flex items-center gap-1.5 ${
              filters.quickFilter === 'all'
                ? 'bg-[#101111] text-white border-[#101111] font-semibold'
                : 'border-[#D5DAD8] bg-white text-[#3A4440] hover:bg-[#F2F4F3]'
            }`}
          >
            <span>الكل</span>
            <span className="opacity-80">({counts.all})</span>
          </button>

          <button
            type="button"
            onClick={() => onQuickFilterChange('arrivals')}
            className={`h-[30px] px-3 rounded-full text-[12.5px] border transition-all cursor-pointer flex items-center gap-1.5 ${
              filters.quickFilter === 'arrivals'
                ? 'bg-[#101111] text-white border-[#101111] font-semibold'
                : 'border-[#D5DAD8] bg-white text-[#3A4440] hover:bg-[#F2F4F3]'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-[#154230]"></span>
            <span>وصول اليوم</span>
            <span className="font-semibold">({counts.arrivals})</span>
          </button>

          <button
            type="button"
            onClick={() => onQuickFilterChange('in_house')}
            className={`h-[30px] px-3 rounded-full text-[12.5px] border transition-all cursor-pointer flex items-center gap-1.5 ${
              filters.quickFilter === 'in_house'
                ? 'bg-[#101111] text-white border-[#101111] font-semibold'
                : 'border-[#D5DAD8] bg-white text-[#3A4440] hover:bg-[#F2F4F3]'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-[#1B5640]"></span>
            <span>مقيمون حالياً</span>
            <span className="font-semibold">({counts.in_house})</span>
          </button>

          <button
            type="button"
            onClick={() => onQuickFilterChange('departures')}
            className={`h-[30px] px-3 rounded-full text-[12.5px] border transition-all cursor-pointer flex items-center gap-1.5 ${
              filters.quickFilter === 'departures'
                ? 'bg-[#101111] text-white border-[#101111] font-semibold'
                : 'border-[#D5DAD8] bg-white text-[#3A4440] hover:bg-[#F2F4F3]'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-[#5D1E21]"></span>
            <span>مغادرة اليوم</span>
            <span className="font-semibold">({counts.departures})</span>
          </button>

          <button
            type="button"
            onClick={() => onQuickFilterChange('pending')}
            className={`h-[30px] px-3 rounded-full text-[12.5px] border transition-all cursor-pointer flex items-center gap-1.5 ${
              filters.quickFilter === 'pending'
                ? 'bg-[#101111] text-white border-[#101111] font-semibold'
                : 'border-[#D5DAD8] bg-white text-[#3A4440] hover:bg-[#F2F4F3]'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-[#A6824A]"></span>
            <span>قيد الانتظار</span>
            <span className="font-semibold">({counts.pending})</span>
          </button>

          <button
            type="button"
            onClick={() => onQuickFilterChange('vip')}
            className={`h-[30px] px-3 rounded-full text-[12.5px] border transition-all cursor-pointer flex items-center gap-1.5 ${
              filters.quickFilter === 'vip'
                ? 'bg-[#A6824A] text-white border-[#A6824A] font-semibold'
                : 'border-[#D2B887] bg-[#F7F1E6] text-[#6B5229] hover:bg-[#E6E2DA]'
            }`}
          >
            <span>VIP فقط</span>
            <span className="font-bold">({counts.vip})</span>
          </button>
        </div>
      </div>

      {/* Left side: View Switcher + New Reservation Button + Utilities */}
      <div className="flex items-center gap-2">
        {/* View Mode Toggle Switch */}
        <div className="h-[34px] p-[3px] rounded-[10px] border border-[#CDD3D0] bg-[#F2F4F3] flex items-center gap-1">
          <button
            type="button"
            onClick={() => onViewModeChange('kanban')}
            title="عرض كانبان"
            className={`h-7 px-2.5 rounded-[8px] text-xs font-medium flex items-center gap-1 transition-all cursor-pointer ${
              viewMode === 'kanban'
                ? 'bg-[#154230] text-white font-semibold shadow-xs'
                : 'text-[#6A7470] hover:text-[#101111]'
            }`}
          >
            <Kanban className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">كانبان</span>
          </button>

          <button
            type="button"
            onClick={() => onViewModeChange('table')}
            title="عرض الجدول"
            className={`h-7 px-2.5 rounded-[8px] text-xs font-medium flex items-center gap-1 transition-all cursor-pointer ${
              viewMode === 'table'
                ? 'bg-[#154230] text-white font-semibold shadow-xs'
                : 'text-[#6A7470] hover:text-[#101111]'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">جدول</span>
          </button>

          <button
            type="button"
            onClick={() => onViewModeChange('cards')}
            title="عرض البطاقات"
            className={`h-7 px-2.5 rounded-[8px] text-xs font-medium flex items-center gap-1 transition-all cursor-pointer ${
              viewMode === 'cards'
                ? 'bg-[#154230] text-white font-semibold shadow-xs'
                : 'text-[#6A7470] hover:text-[#101111]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">بطاقات</span>
          </button>

          <button
            type="button"
            onClick={() => onViewModeChange('tape_chart')}
            title="مخطط زمني"
            className={`h-7 px-2.5 rounded-[8px] text-xs font-medium flex items-center gap-1 transition-all cursor-pointer ${
              viewMode === 'tape_chart'
                ? 'bg-[#154230] text-white font-semibold shadow-xs'
                : 'text-[#6A7470] hover:text-[#101111]'
            }`}
          >
            <CalendarRange className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">مخطط زمني</span>
          </button>
        </div>

        {/* Primary Action: Split Create Reservation Button */}
        <div className="flex items-center">
          <button
            type="button"
            onClick={onOpenCreateReservation}
            className="h-[34px] px-3.5 rounded-s-[10px] text-[13px] font-semibold bg-[#154230] hover:bg-[#1B5640] text-white flex items-center gap-1.5 transition-colors cursor-pointer active:scale-95 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>حجز جديد / وصول فوري</span>
          </button>
          <button
            type="button"
            onClick={onOpenCreateReservation}
            className="h-[34px] px-2 rounded-e-[10px] bg-[#0D2D20] hover:bg-[#1B5640] text-white border-s border-[rgba(255,255,255,0.2)] flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Freeze Screen Utility */}
        <button
          type="button"
          onClick={onToggleFreeze}
          title={isScreenFrozen ? 'إلغاء تجميد الشاشة' : 'تجميد الشاشة'}
          className={`h-[34px] px-2.5 rounded-[10px] text-[12.5px] border flex items-center gap-1.5 transition-colors cursor-pointer ${
            isScreenFrozen
              ? 'bg-[#F5ECEC] border-[#E3D2D3] text-[#5D1E21] font-semibold'
              : 'bg-white border-[#CDD3D0] text-[#6A7470] hover:bg-[#F2F4F3]'
          }`}
        >
          <Snowflake className="w-3.5 h-3.5" />
          <span className="hidden md:inline">{isScreenFrozen ? 'مجمّد' : 'تجميد'}</span>
        </button>

        {/* Privacy Hide Amounts Utility */}
        <button
          type="button"
          onClick={onToggleHideAmounts}
          title={areAmountsHidden ? 'إظهار المبالغ' : 'إخفاء المبالغ المالية'}
          className={`h-[34px] px-2.5 rounded-[10px] text-[12.5px] border flex items-center gap-1.5 transition-colors cursor-pointer ${
            areAmountsHidden
              ? 'bg-[#101111] border-[#101111] text-white font-semibold'
              : 'bg-white border-[#CDD3D0] text-[#6A7470] hover:bg-[#F2F4F3]'
          }`}
        >
          {areAmountsHidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          <span className="hidden md:inline">{areAmountsHidden ? 'كشف' : 'إخفاء المبالغ'}</span>
        </button>
      </div>
    </div>
  );
};
