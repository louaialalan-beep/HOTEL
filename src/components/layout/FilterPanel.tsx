import React, { useState } from 'react';
import {
  Filter,
  X,
  ChevronDown,
  ChevronUp,
  Bookmark,
  Plus,
  Trash2,
  Check,
} from 'lucide-react';
import { FilterState } from '../../types/pms';

interface FilterPanelProps {
  isOpen: boolean;
  onClose: () => void;
  filters: FilterState;
  onUpdateFilters: (newFilters: Partial<FilterState>) => void;
  onResetFilters: () => void;
  screenTitle?: string;
}

export const FilterPanel: React.FC<FilterPanelProps> = ({
  isOpen,
  onClose,
  filters,
  onUpdateFilters,
  onResetFilters,
  screenTitle = 'الحجوزات والعمليات',
}) => {
  const [openSections, setOpenSections] = useState({
    status: true,
    system: true,
    dropdowns: true,
    conditions: false,
  });

  const [conditionRows, setConditionRows] = useState<
    { field: string; operator: string; value: string }[]
  >([]);

  if (!isOpen) return null;

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const toggleStatus = (statusKey: string) => {
    const current = filters.status;
    const next = current.includes(statusKey)
      ? current.filter((s) => s !== statusKey)
      : [...current, statusKey];
    onUpdateFilters({ status: next });
  };

  const addCondition = () => {
    setConditionRows((prev) => [
      ...prev,
      { field: 'folioBalance', operator: 'greater_than', value: '0' },
    ]);
  };

  const removeCondition = (index: number) => {
    setConditionRows((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div
      className="w-[304px] min-w-[304px] h-full bg-white border-e border-[rgba(16,34,28,0.08)] rounded-none flex flex-col justify-between select-none z-10 animate-in slide-in-from-right-4 duration-150"
      style={{ direction: 'rtl' }}
    >
      {/* Panel Header */}
      <div className="h-12 px-4 border-b border-[rgba(16,34,28,0.06)] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-[#154230]" />
          <h3 className="text-[14px] font-bold text-[#101111]">
            تصفية {screenTitle}
          </h3>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-[#F2F4F3] text-[#6A7470] border border-[#CDD3D0]">
            Esc
          </span>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-[8px] hover:bg-[#F2F4F3] flex items-center justify-center text-[#6A7470] hover:text-[#101111] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Scrollable Filter Sections */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
        {/* Section 1: حالة الحجز (2x2 Grid) */}
        <div className="border-b border-[rgba(16,34,28,0.06)] pb-3">
          <button
            type="button"
            onClick={() => toggleSection('status')}
            className="w-full flex items-center justify-between text-[13px] font-bold text-[#3A4440] mb-2 cursor-pointer"
          >
            <span>حالة الحجز</span>
            {openSections.status ? (
              <ChevronUp className="w-3.5 h-3.5 text-[#6A7470]" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 text-[#6A7470]" />
            )}
          </button>

          {openSections.status && (
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'arriving_today', label: 'وصول اليوم', count: 16 },
                { id: 'in_house', label: 'مقيم حالياً', count: 208 },
                { id: 'departing_today', label: 'مغادرة اليوم', count: 4 },
                { id: 'pending_checkin', label: 'قيد الانتظار', count: 8 },
              ].map((s) => {
                const isSelected = filters.status.includes(s.id);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => toggleStatus(s.id)}
                    className={`h-9 px-2.5 rounded-[10px] text-[12px] font-medium border flex items-center justify-between transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#154230] text-white border-[#154230] font-semibold'
                        : 'bg-white border-[#CDD3D0] text-[#3A4440] hover:bg-[#F2F4F3]'
                    }`}
                  >
                    <span>{s.label}</span>
                    <span
                      className={`text-[10.5px] px-1 rounded-full ${
                        isSelected
                          ? 'bg-[rgba(255,255,255,0.2)] text-white'
                          : 'bg-[#F2F4F3] text-[#6A7470]'
                      }`}
                    >
                      {s.count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Section 2: فلاتر النظام (Checkboxes with count badge) */}
        <div className="border-b border-[rgba(16,34,28,0.06)] pb-3">
          <button
            type="button"
            onClick={() => toggleSection('system')}
            className="w-full flex items-center justify-between text-[13px] font-bold text-[#3A4440] mb-2 cursor-pointer"
          >
            <span>فلاتر النظام السريعة</span>
            {openSections.system ? (
              <ChevronUp className="w-3.5 h-3.5 text-[#6A7470]" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 text-[#6A7470]" />
            )}
          </button>

          {openSections.system && (
            <div className="space-y-2">
              <label className="flex items-center justify-between text-[13px] text-[#3A4440] cursor-pointer hover:bg-[#F2F4F3] p-1.5 rounded-[8px] transition-colors">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={filters.vipOnly}
                    onChange={(e) => onUpdateFilters({ vipOnly: e.target.checked })}
                    className="w-[18px] h-[18px] rounded-[5px] border-[#CDD3D0] text-[#154230] accent-[#154230]"
                  />
                  <span>نزلاء كبار الشخصيات (VIP)</span>
                </div>
                <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded-full bg-[#F7F1E6] text-[#6B5229] border border-[#D2B887]">
                  14
                </span>
              </label>

              <label className="flex items-center justify-between text-[13px] text-[#3A4440] cursor-pointer hover:bg-[#F2F4F3] p-1.5 rounded-[8px] transition-colors">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    className="w-[18px] h-[18px] rounded-[5px] border-[#CDD3D0] text-[#154230] accent-[#154230]"
                  />
                  <span>أرصدة غير مسواة (Folio &gt; 0)</span>
                </div>
                <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded-full bg-[#F5ECEC] text-[#5D1E21] border border-[#E3D2D3]">
                  5
                </span>
              </label>

              <label className="flex items-center justify-between text-[13px] text-[#3A4440] cursor-pointer hover:bg-[#F2F4F3] p-1.5 rounded-[8px] transition-colors">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    className="w-[18px] h-[18px] rounded-[5px] border-[#CDD3D0] text-[#154230] accent-[#154230]"
                  />
                  <span>طلبات خاصة معلقة</span>
                </div>
                <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded-full bg-[#EAF1EE] text-[#154230]">
                  11
                </span>
              </label>
            </div>
          )}
        </div>

        {/* Section 3: حقول التصفية (4 Dropdowns) */}
        <div className="border-b border-[rgba(16,34,28,0.06)] pb-3">
          <button
            type="button"
            onClick={() => toggleSection('dropdowns')}
            className="w-full flex items-center justify-between text-[13px] font-bold text-[#3A4440] mb-2 cursor-pointer"
          >
            <span>حقول التصفية المتقدمة</span>
            {openSections.dropdowns ? (
              <ChevronUp className="w-3.5 h-3.5 text-[#6A7470]" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 text-[#6A7470]" />
            )}
          </button>

          {openSections.dropdowns && (
            <div className="space-y-2.5">
              {/* Dropdown 1: Floor */}
              <div>
                <label className="block text-xs text-[#6A7470] mb-1">الطابق</label>
                <select
                  value={filters.floor}
                  onChange={(e) => onUpdateFilters({ floor: e.target.value })}
                  className="w-full h-9 px-3 rounded-[10px] text-[13px] border border-[#CDD3D0] bg-white text-[#101111] focus:border-[#154230] focus:outline-none"
                >
                  <option value="all">كافة الطوابق (1 - 5)</option>
                  <option value="5">الطابق 5 - الأجنحة الملكية</option>
                  <option value="4">الطابق 4 - الأجنحة الرئاسية</option>
                  <option value="3">الطابق 3 - ديلوكس تنفيذية</option>
                  <option value="2">الطابق 2 - التراث التذكاري</option>
                  <option value="1">الطابق 1 - كلاسيك هيريتدج</option>
                </select>
              </div>

              {/* Dropdown 2: Category */}
              <div>
                <label className="block text-xs text-[#6A7470] mb-1">فئة الغرفة / الجناح</label>
                <select
                  value={filters.category}
                  onChange={(e) => onUpdateFilters({ category: e.target.value })}
                  className="w-full h-9 px-3 rounded-[10px] text-[13px] border border-[#CDD3D0] bg-white text-[#101111] focus:border-[#154230] focus:outline-none"
                >
                  <option value="all">كافة الفئات</option>
                  <option value="royal_suite">أجنحة البنتهاوس الملكية</option>
                  <option value="presidential_suite">الأجنحة الرئاسية الفاخرة</option>
                  <option value="executive_deluxe">أجنحة وغرف ديلوكس</option>
                  <option value="heritage_king">غرف التراث التذكارية</option>
                </select>
              </div>

              {/* Dropdown 3: Channel */}
              <div>
                <label className="block text-xs text-[#6A7470] mb-1">قناة الحجز</label>
                <select
                  value={filters.channel}
                  onChange={(e) => onUpdateFilters({ channel: e.target.value })}
                  className="w-full h-9 px-3 rounded-[10px] text-[13px] border border-[#CDD3D0] bg-white text-[#101111] focus:border-[#154230] focus:outline-none"
                >
                  <option value="all">كافة القنوات</option>
                  <option value="Direct VIP">حجز مباشر VIP</option>
                  <option value="Corporate">شركات ومؤسسات</option>
                  <option value="Embassy">وفود وسفارات</option>
                  <option value="OTA Booking">قنوات إلكترونية OTA</option>
                </select>
              </div>

              {/* Dropdown 4: Payment method */}
              <div>
                <label className="block text-xs text-[#6A7470] mb-1">طريقة الضمان والفوترة</label>
                <select
                  value={filters.paymentMethod}
                  onChange={(e) => onUpdateFilters({ paymentMethod: e.target.value })}
                  className="w-full h-9 px-3 rounded-[10px] text-[13px] border border-[#CDD3D0] bg-white text-[#101111] focus:border-[#154230] focus:outline-none"
                >
                  <option value="all">كافة طرق السداد</option>
                  <option value="city_ledger">حساب آجل معتمد (City Ledger)</option>
                  <option value="pre_auth">تفويض بطاقة (Pre-Auth)</option>
                  <option value="deposit">سداد مسبق نقدي (Deposit)</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Section 4: باني الشروط (Rule Builder) */}
        <div>
          <button
            type="button"
            onClick={() => toggleSection('conditions')}
            className="w-full flex items-center justify-between text-[13px] font-bold text-[#3A4440] mb-2 cursor-pointer"
          >
            <span>باني الشروط المخصص</span>
            {openSections.conditions ? (
              <ChevronUp className="w-3.5 h-3.5 text-[#6A7470]" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 text-[#6A7470]" />
            )}
          </button>

          {openSections.conditions && (
            <div className="space-y-2">
              <button
                type="button"
                onClick={addCondition}
                className="w-full h-8 rounded-[8px] border border-dashed border-[#CDD3D0] hover:border-[#154230] text-[12px] text-[#154230] font-medium flex items-center justify-center gap-1 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ إضافة شرط تصفية</span>
              </button>

              {conditionRows.map((cond, idx) => (
                <div
                  key={idx}
                  className="p-2 rounded-[8px] bg-[#F2F4F3] border border-[#CDD3D0] space-y-1.5 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#101111]">شرط #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => removeCondition(idx)}
                      className="text-[#5D1E21] hover:opacity-80"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    <input
                      type="text"
                      defaultValue={cond.field}
                      className="h-7 px-1.5 rounded border border-[#CDD3D0] bg-white text-[11px]"
                    />
                    <select
                      defaultValue={cond.operator}
                      className="h-7 px-1 rounded border border-[#CDD3D0] bg-white text-[11px]"
                    >
                      <option value="greater_than">&gt;</option>
                      <option value="equals">=</option>
                      <option value="less_than">&lt;</option>
                    </select>
                    <input
                      type="text"
                      defaultValue={cond.value}
                      className="h-7 px-1.5 rounded border border-[#CDD3D0] bg-white text-[11px]"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Fixed Footer: Apply, Clear All, and Save Preset */}
      <div className="h-14 px-4 border-t border-[rgba(16,34,28,0.08)] bg-white flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onClose}
          className="h-[34px] flex-1 px-3.5 rounded-[10px] text-[13px] font-semibold bg-[#154230] hover:bg-[#1B5640] text-white flex items-center justify-center gap-1.5 cursor-pointer shadow-sm transition-all"
        >
          <Check className="w-4 h-4" />
          <span>تطبيق</span>
        </button>

        <button
          type="button"
          onClick={onResetFilters}
          className="h-[34px] px-3.5 rounded-[10px] text-[13px] font-medium border border-[#CDD3D0] bg-white text-[#3A4440] hover:bg-[#F2F4F3] transition-colors cursor-pointer"
        >
          <span>مسح الكل</span>
        </button>

        <button
          type="button"
          title="حفظ نمط التصفية كنموذج"
          className="w-[34px] h-[34px] rounded-[10px] border border-[#D5DAD8] bg-white text-[#6A7470] hover:text-[#154230] hover:border-[#154230] flex items-center justify-center transition-colors cursor-pointer"
        >
          <Bookmark className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
