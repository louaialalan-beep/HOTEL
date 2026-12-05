import React, { useState } from 'react';
import {
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  Plus,
  ShieldCheck,
  Lock,
  Flame,
  Star,
  Users,
  Briefcase,
  AlertTriangle,
  Wrench,
  Sparkles,
  Crown,
} from 'lucide-react';
import { ReservationRecord } from '../../types/pms';
import { formatSAR, formatUSD } from '../../utils/pmsCalculations';
import { useTenantAndFlags } from '../../context/TenantAndFlagsContext';

interface TapeChartTimelineViewProps {
  reservations: ReservationRecord[];
  onSelectReservation: (res: ReservationRecord) => void;
  onOpenCreateReservation: () => void;
  areAmountsHidden: boolean;
  onOpenGroupMaster?: () => void;
}

export const TapeChartTimelineView: React.FC<TapeChartTimelineViewProps> = ({
  reservations,
  onSelectReservation,
  onOpenCreateReservation,
  areAmountsHidden,
  onOpenGroupMaster,
}) => {
  const { activeTenant } = useTenantAndFlags();
  const [selectedRange, setSelectedRange] = useState<'day' | '2weeks' | 'month'>('2weeks');
  const [selectedFloor, setSelectedFloor] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const daysHeader = [
    { date: '14 مايو', dayName: 'الأربعاء', price: 1450, isPeak: false, isToday: false },
    { date: '15 مايو', dayName: 'الخميس', price: 1850, isPeak: false, isToday: false },
    { date: '16 مايو', dayName: 'الجمعة (ذروة)', price: 2100, isPeak: true, isToday: false },
    { date: '17 مايو', dayName: 'السبت (ذروة)', price: 2100, isPeak: true, isToday: false },
    { date: '18 مايو', dayName: 'الأحد', price: 1500, isPeak: false, isToday: true },
    { date: '19 مايو', dayName: 'الاثنين', price: 1400, isPeak: false, isToday: false },
    { date: '20 مايو', dayName: 'الثلاثاء', price: 1400, isPeak: false, isToday: false },
  ];

  const liveDirectBookings = reservations.filter(
    (r) => r.code.startsWith('DIR-') || r.id.startsWith('res-dir-')
  );

  return (
    <div className="flex-1 overflow-y-auto p-5 space-y-4 select-none">
      {/* Top Filter & Navigator Bar matching screen_fd57a0bc.png */}
      <div className="bg-white p-3.5 rounded-[18px] border border-[rgba(16,34,28,0.07)] space-y-3 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
        {/* Row 1: Filters & IoT status */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(16,34,28,0.06)] pb-3">
          <div className="flex items-center gap-3">
            {/* Category Dropdown */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-[#6A7470]">الفئة:</span>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="h-8 px-2.5 rounded-[10px] text-xs border border-[#CDD3D0] bg-[#F2F4F3] text-[#101111] font-semibold"
              >
                <option value="all">كافة الأجنحة والغرف (142)</option>
                <option value="royal">أجنحة البنتهاوس الملكية</option>
                <option value="presidential">الأجنحة الرئاسية الفاخرة</option>
                <option value="executive">أجنحة ديلوكس تنفيذية</option>
                <option value="heritage">غرف التراث التذكارية</option>
              </select>
            </div>

            {/* Floor Dropdown */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-[#6A7470]">الطابق:</span>
              <select
                value={selectedFloor}
                onChange={(e) => setSelectedFloor(e.target.value)}
                className="h-8 px-2.5 rounded-[10px] text-xs border border-[#CDD3D0] bg-[#F2F4F3] text-[#101111] font-semibold"
              >
                <option value="all">جميع الطوابق (1 - 5)</option>
                <option value="5">الطابق 5</option>
                <option value="4">الطابق 4</option>
                <option value="3">الطابق 3</option>
                <option value="2">الطابق 2</option>
                <option value="1">الطابق 1</option>
              </select>
            </div>

            {/* Room Cleaning Pills */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-[#6A7470]">الحالة:</span>
              <span className="h-6 px-2 rounded-full bg-[#EAF1EE] text-[#154230] font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#154230]"></span>
                Clean (118)
              </span>
              <span className="h-6 px-2 rounded-full bg-[#F7F1E6] text-[#6B5229] font-semibold flex items-center gap-1 border border-[#D2B887]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#A6824A]"></span>
                Inspected (14)
              </span>
              <span className="h-6 px-2 rounded-full bg-[#F5ECEC] text-[#5D1E21] font-semibold flex items-center gap-1 border border-[#E3D2D3]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#5D1E21]"></span>
                Dirty (10)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* IoT Gateway status */}
            <div className="h-7 px-2.5 rounded-full bg-[#EAF1EE] text-[#154230] text-[11.5px] font-semibold flex items-center gap-1.5 border border-[#154230]/20">
              <Lock className="w-3 h-3" />
              <span>IoT Gateway: 100% Online</span>
            </div>
          </div>
        </div>

        {/* Row 2: Date Selector & Jump to Today */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {/* Quick Reservation Button */}
            <button
              type="button"
              onClick={onOpenCreateReservation}
              className="h-[34px] px-3.5 rounded-[10px] text-[13px] font-semibold bg-[#154230] text-white hover:bg-[#1B5640] flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>حجز سريع فوري</span>
            </button>

            {/* Today Jump button */}
            <button
              type="button"
              className="h-[34px] px-3 rounded-[10px] text-xs font-semibold bg-[#EAF1EE] text-[#154230] border border-[#154230]/30 hover:bg-[#DCE8E2] transition-colors"
            >
              اليوم (Today)
            </button>

            {/* Date Navigator */}
            <div className="h-[34px] px-2.5 rounded-[10px] border border-[#CDD3D0] bg-[#F2F4F3] flex items-center gap-2 text-xs font-semibold text-[#101111]">
              <button type="button" className="p-1 hover:text-[#154230]">
                <ChevronRight className="w-4 h-4" />
              </button>
              <span>14 مايو - 27 مايو 2025</span>
              <button type="button" className="p-1 hover:text-[#154230]">
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Range View Tabs */}
          <div className="h-[34px] p-[3px] rounded-[10px] border border-[#CDD3D0] bg-[#F2F4F3] flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSelectedRange('day')}
              className={`h-7 px-3 rounded-[8px] text-xs font-medium transition-all ${
                selectedRange === 'day'
                  ? 'bg-[#154230] text-white font-semibold'
                  : 'text-[#6A7470]'
              }`}
            >
              يوم
            </button>
            <button
              type="button"
              onClick={() => setSelectedRange('2weeks')}
              className={`h-7 px-3 rounded-[8px] text-xs font-medium transition-all ${
                selectedRange === '2weeks'
                  ? 'bg-[#154230] text-white font-semibold'
                  : 'text-[#6A7470]'
              }`}
            >
              أسبوعين (14D)
            </button>
            <button
              type="button"
              onClick={() => setSelectedRange('month')}
              className={`h-7 px-3 rounded-[8px] text-xs font-medium transition-all ${
                selectedRange === 'month'
                  ? 'bg-[#154230] text-white font-semibold'
                  : 'text-[#6A7470]'
              }`}
            >
              شهر
            </button>
          </div>
        </div>
      </div>

      {/* Tape Chart Grid Table */}
      <div className="rounded-[18px] bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden">
        {/* Table Dates Header */}
        <div className="grid grid-cols-12 border-b border-[rgba(16,34,28,0.08)] bg-[#F2F4F3]">
          {/* Room info header (col 1-3) */}
          <div className="col-span-3 p-3 flex items-center justify-between border-s border-[rgba(16,34,28,0.08)] bg-white">
            <div className="flex items-center gap-2">
              <CalendarRange className="w-4 h-4 text-[#154230]" />
              <span className="text-xs font-bold text-[#101111]">فئات وغرف الفندق</span>
            </div>
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#EAF1EE] text-[#154230] font-semibold">
              {24 + liveDirectBookings.length} نشطة
            </span>
          </div>

          {/* Days Columns (col 4-12) */}
          <div className="col-span-9 grid grid-cols-6 divide-x divide-x-reverse divide-[rgba(16,34,28,0.08)] text-center text-xs">
            {daysHeader.slice(0, 6).map((day, idx) => (
              <div
                key={idx}
                className={`p-2 flex flex-col justify-between ${
                  day.isToday ? 'bg-[#EAF1EE] border-b-2 border-b-[#154230]' : 'bg-white'
                }`}
              >
                <div>
                  <div className="text-[11px] text-[#6A7470] font-medium flex items-center justify-center gap-1">
                    {day.isPeak && <Flame className="w-3 h-3 text-[#5D1E21]" />}
                    {day.dayName}
                  </div>
                  <div className="text-[13px] font-bold text-[#101111]">{day.date}</div>
                </div>
                <div className="text-[11px] font-semibold text-[#154230] pt-1">
                  SAR {day.price.toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Direct Bookings Synced Immediately from UI-061 */}
        {liveDirectBookings.length > 0 && (
          <div data-testid="tape-chart-direct-bookings">
            <div className="px-4 py-2 bg-[#EAF1EE] border-y border-[#154230]/20 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 font-bold text-[#154230]">
                <Sparkles className="w-4 h-4 text-[#A6824A]" />
                <span>الحجوزات المباشرة الواردة لحظياً (Direct Booking Engine UI-061)</span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-[#154230] text-white font-bold font-mono">
                {liveDirectBookings.length} حجز مباشر
              </span>
            </div>

            {liveDirectBookings.map((booking) => {
              const spanCols = Math.min(6, Math.max(1, booking.nightsCount));
              return (
                <div
                  key={booking.id}
                  data-testid={`tape-direct-row-${booking.code}`}
                  className="grid grid-cols-12 border-b border-[rgba(16,34,28,0.06)] hover:bg-[#F2F4F3]/40 min-h-[56px] items-center"
                >
                  <div className="col-span-3 px-3 py-2 border-s border-[rgba(16,34,28,0.06)] flex items-center justify-between">
                    <div>
                      <div className="text-[13.5px] font-bold text-[#101111]">
                        {booking.suiteType}
                      </div>
                      <div className="text-[11px] text-[#6A7470] flex items-center gap-1.5">
                        <span className="font-mono font-semibold text-[#154230]">
                          RM {booking.roomNumber}
                        </span>
                        <span>·</span>
                        <span>طابق {booking.floor}</span>
                      </div>
                    </div>
                    <span className="text-[10.5px] font-mono px-1.5 py-0.5 rounded bg-[#F7F1E6] text-[#6B5229] border border-[#D2B887]">
                      UI-061
                    </span>
                  </div>

                  <div className="col-span-9 grid grid-cols-6 p-1.5 relative">
                    <button
                      type="button"
                      onClick={() => onSelectReservation(booking)}
                      style={{ gridColumn: `span ${spanCols} / span ${spanCols}` }}
                      className="h-10 px-3 rounded-[10px] bg-[#154230] hover:bg-[#1B5640] text-white flex items-center justify-between gap-2 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="px-1.5 py-0.5 rounded bg-[#A6824A] text-white font-mono text-[10px] shrink-0">
                          {booking.code}
                        </span>
                        <span className="truncate font-bold">{booking.guestName}</span>
                        <span className="text-[11px] text-[#DCE8E2] hidden sm:inline shrink-0">
                          ({booking.boardBasis})
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-[#F7F1E6] shrink-0">
                        {areAmountsHidden ? '••••' : formatSAR(booking.totalAmountSAR)}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Section 1: ROYAL SUITES — أجنحة البنتهاوس الملكية */}
        <div>
          <div className="px-4 py-2 bg-[#E6E2DA]/40 border-y border-[rgba(16,34,28,0.06)] flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 font-bold text-[#101111]">
              <Crown className="w-4 h-4 text-[#A6824A]" />
              <span>ROYAL SUITES — أجنحة البنتهاوس الملكية</span>
              <span className="text-[11px] text-[#6A7470] font-normal">
                (الطابق الخامس • التراس الخاص • خدمة كبير الخدم 24/7)
              </span>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-[#EAF1EE] text-[#154230] font-bold">
              نسبة إشغال الفئة: 92%
            </span>
          </div>

          {/* Row: 501 Royal Palace Suite */}
          <div className="grid grid-cols-12 border-b border-[rgba(16,34,28,0.06)] hover:bg-[#F2F4F3]/40 min-h-[54px] items-center">
            <div className="col-span-3 px-3 py-2 border-s border-[rgba(16,34,28,0.06)] flex items-center justify-between">
              <div>
                <div className="text-[13.5px] font-bold text-[#101111]">Royal Palace Suite</div>
                <div className="text-[11px] text-[#6A7470] flex items-center gap-1.5">
                  <span>IoT Salto</span>
                  <span>•</span>
                  <span className="text-[#154230] font-semibold">Clean ●</span>
                </div>
              </div>
              <span className="text-xs font-mono font-bold px-2 py-1 bg-[#F2F4F3] rounded-[8px] text-[#101111]">
                501 F5
              </span>
            </div>

            {/* Booking block: ص.س الأمير فيصل آل سعود (Gold #A6824A token) */}
            <div className="col-span-9 p-1">
              <div
                onClick={() =>
                  onSelectReservation({
                    id: 'res-9841',
                    tenantId: activeTenant.tenantId,
                    propertyId: activeTenant.propertyId,
                    code: 'RES-9841#',
                    guestName: 'ص.س الأمير فيصل آل سعود',
                    guestTier: 'VIP Tier 1',
                    roomNumber: '501',
                    suiteType: 'Royal Palace Suite',
                    category: 'royal_suite',
                    floor: 5,
                    status: 'in_house',
                    checkInDate: '2025-05-14',
                    checkOutDate: '2025-05-19',
                    checkOutTime: '12:00',
                    nightsCount: 5,
                    adultsCount: 2,
                    childrenCount: 1,
                    ratePerNightSAR: 9700,
                    folioBalanceSAR: 0,
                    totalAmountSAR: 48500,
                    boardBasis: 'Full Board (FB)',
                    channel: 'Direct VIP',
                  })
                }
                className="h-10 px-3 rounded-[10px] bg-[#A6824A] text-white shadow-xs flex items-center justify-between text-xs cursor-pointer hover:opacity-95 transition-all"
              >
                <div className="flex items-center gap-2">
                  <Crown className="w-3.5 h-3.5 fill-white text-white" />
                  <span className="font-bold">ص.س الأمير فيصل آل سعود</span>
                  <span className="text-[10.5px] px-1.5 py-0.5 rounded bg-black/20">
                    VIP Tier 1
                  </span>
                  <span className="text-[11px] opacity-90 hidden sm:inline">
                    #RES-9841# • باقة الإقامة الملكية الخاصة
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold">
                    {areAmountsHidden ? '••••' : 'SAR 48,500'}
                  </span>
                  <span className="text-[11px] opacity-80">خروج: 19 مايو 12:00</span>
                </div>
              </div>
            </div>
          </div>

          {/* Row: 502 Royal Imperial Bay */}
          <div className="grid grid-cols-12 border-b border-[rgba(16,34,28,0.06)] hover:bg-[#F2F4F3]/40 min-h-[54px] items-center">
            <div className="col-span-3 px-3 py-2 border-s border-[rgba(16,34,28,0.06)] flex items-center justify-between">
              <div>
                <div className="text-[13.5px] font-bold text-[#101111]">Royal Imperial Bay</div>
                <div className="text-[11px] text-[#6A7470] flex items-center gap-1.5">
                  <span>Online</span>
                  <span>•</span>
                  <span className="text-[#A6824A] font-semibold">Inspected ●</span>
                </div>
              </div>
              <span className="text-xs font-mono font-bold px-2 py-1 bg-[#F2F4F3] rounded-[8px] text-[#101111]">
                502 F5
              </span>
            </div>

            {/* Booking block: وفد PIF للاستثمار السنوي (White with Emerald border Corporate) */}
            <div className="col-span-9 p-1">
              <div
                onClick={() =>
                  onSelectReservation({
                    id: 'grp-4029',
                    tenantId: activeTenant.tenantId,
                    propertyId: activeTenant.propertyId,
                    code: 'GRP-4029#',
                    guestName: 'وفد PIF للاستثمار السنوي',
                    guestTier: 'Corporate Master',
                    roomNumber: '502',
                    suiteType: 'Royal Imperial Bay',
                    category: 'royal_suite',
                    floor: 5,
                    status: 'in_house',
                    checkInDate: '2025-05-14',
                    checkOutDate: '2025-05-18',
                    nightsCount: 4,
                    adultsCount: 4,
                    childrenCount: 0,
                    ratePerNightSAR: 8500,
                    folioBalanceSAR: 0,
                    totalAmountSAR: 34000,
                    boardBasis: 'Full Board (FB)',
                    channel: 'Corporate',
                  })
                }
                className="h-10 px-3 rounded-[10px] bg-white border border-[#154230] text-[#101111] shadow-xs flex items-center justify-between text-xs cursor-pointer hover:bg-[#EAF1EE]/40 transition-all"
              >
                <div className="flex items-center gap-2">
                  <Briefcase className="w-3.5 h-3.5 text-[#154230]" />
                  <span className="font-bold">وفد PIF للاستثمار السنوي</span>
                  <span className="text-[11px] text-[#6A7470]">
                    #GRP-4029# • حساب موحد رئيسي (Folio Master)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onOpenGroupMaster) onOpenGroupMaster();
                    }}
                    className="px-2 py-0.5 rounded bg-[#EAF1EE] border border-[#154230]/30 text-[10.5px] font-bold text-[#154230] hover:bg-[#154230] hover:text-white transition-colors"
                  >
                    إدارة الوفد وحزمة الغرف (UI-015) &larr;
                  </button>
                  <span className="text-xs font-bold text-[#154230]">مؤكد ومقيم</span>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Section 2: PRESIDENTIAL SUITES — الأجنحة الرئاسية الفاخرة */}
        <div>
          <div className="px-4 py-2 bg-[#E6E2DA]/40 border-y border-[rgba(16,34,28,0.06)] flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 font-bold text-[#101111]">
              <Crown className="w-4 h-4 text-[#154230]" />
              <span>PRESIDENTIAL SUITES — الأجنحة الرئاسية الفاخرة</span>
              <span className="text-[11px] text-[#6A7470] font-normal">
                (الطابق الرابع • صالون استقبال تنفيذي • شرفة بانورامية)
              </span>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-[#EAF1EE] text-[#154230] font-bold">
              نسبة إشغال الفئة: 85%
            </span>
          </div>

          {/* Row: 401 Pres. Diplomatic Ste */}
          <div className="grid grid-cols-12 border-b border-[rgba(16,34,28,0.06)] hover:bg-[#F2F4F3]/40 min-h-[54px] items-center">
            <div className="col-span-3 px-3 py-2 border-s border-[rgba(16,34,28,0.06)] flex items-center justify-between">
              <div>
                <div className="text-[13.5px] font-bold text-[#101111]">Pres. Diplomatic Ste</div>
                <div className="text-[11px] text-[#6A7470] flex items-center gap-1.5">
                  <span>Online</span>
                  <span>•</span>
                  <span className="text-[#154230] font-semibold">Clean ●</span>
                </div>
              </div>
              <span className="text-xs font-mono font-bold px-2 py-1 bg-[#F2F4F3] rounded-[8px] text-[#101111]">
                401 F4
              </span>
            </div>

            {/* Booking block: ماركوس فاندربيلت (Burgundy #5D1E21 token - Due Check-Out) */}
            <div className="col-span-9 p-1">
              <div
                onClick={() =>
                  onSelectReservation({
                    id: 'res-9820',
                    tenantId: activeTenant.tenantId,
                    propertyId: activeTenant.propertyId,
                    code: 'RES-9820#',
                    guestName: 'ماركوس فاندربيلت (مغادرة اليوم)',
                    roomNumber: '401',
                    suiteType: 'Pres. Diplomatic Ste',
                    category: 'presidential_suite',
                    floor: 4,
                    status: 'departing_today',
                    checkInDate: '2025-05-10',
                    checkOutDate: '2025-05-14',
                    checkOutTime: '14:00',
                    nightsCount: 4,
                    adultsCount: 2,
                    childrenCount: 0,
                    ratePerNightSAR: 7100,
                    folioBalanceSAR: 0,
                    totalAmountSAR: 28400,
                    boardBasis: 'Full Board (FB)',
                    channel: 'Direct VIP',
                  })
                }
                className="h-10 px-3 rounded-[10px] bg-[#5D1E21] text-white shadow-xs flex items-center justify-between text-xs cursor-pointer hover:opacity-95 transition-all"
              >
                <div className="flex items-center gap-2">
                  <span className="font-bold">ماركوس فاندربيلت (مغادرة اليوم)</span>
                  <span className="text-[11px] opacity-80 hidden sm:inline">
                    #RES-9820# • إنهاء إجراءات الخروج 14:00
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold">
                    {areAmountsHidden ? '••••' : 'SAR 28,400'}
                  </span>
                  <span className="text-[10.5px] px-1.5 py-0.5 rounded bg-black/25">
                    Due Check-Out
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Row: 402 Pres. Amber Panorama */}
          <div className="grid grid-cols-12 border-b border-[rgba(16,34,28,0.06)] hover:bg-[#F2F4F3]/40 min-h-[54px] items-center">
            <div className="col-span-3 px-3 py-2 border-s border-[rgba(16,34,28,0.06)] flex items-center justify-between">
              <div>
                <div className="text-[13.5px] font-bold text-[#101111]">Pres. Amber Panorama</div>
                <div className="text-[11px] text-[#5D1E21] font-semibold flex items-center gap-1.5">
                  <span>Dirty (جاري النظافة) ●</span>
                </div>
              </div>
              <span className="text-xs font-mono font-bold px-2 py-1 bg-[#F2F4F3] rounded-[8px] text-[#101111]">
                402 F4
              </span>
            </div>

            {/* Booking block: الشيخ منصور القحطاني (Emerald #154230 token) */}
            <div className="col-span-9 p-1">
              <div
                onClick={() =>
                  onSelectReservation({
                    id: 'res-9877',
                    tenantId: activeTenant.tenantId,
                    propertyId: activeTenant.propertyId,
                    code: 'RES-9877#',
                    guestName: 'الشيخ منصور القحطاني (قادم)',
                    guestTier: 'VIP Tier 1',
                    roomNumber: '402',
                    suiteType: 'Pres. Amber Panorama',
                    category: 'presidential_suite',
                    floor: 4,
                    status: 'arriving_today',
                    checkInDate: '2025-05-14',
                    checkInTime: '16:30',
                    checkOutDate: '2025-05-17',
                    nightsCount: 3,
                    adultsCount: 2,
                    childrenCount: 1,
                    ratePerNightSAR: 6500,
                    folioBalanceSAR: 0,
                    totalAmountSAR: 19500,
                    boardBasis: 'Full Board (FB)',
                    channel: 'Direct VIP',
                  })
                }
                className="h-10 px-3 rounded-[10px] bg-[#154230] text-white shadow-xs flex items-center justify-between text-xs cursor-pointer hover:bg-[#1B5640] transition-all"
              >
                <div className="flex items-center gap-2">
                  <Crown className="w-3.5 h-3.5 text-[#A6824A]" />
                  <span className="font-bold">الشيخ منصور القحطاني (قادم)</span>
                  <span className="text-[11px] opacity-80">
                    #RES-9877# • وصول متوقع 16:30
                  </span>
                </div>
                <span className="text-xs font-bold text-[#DCE8E2]">مؤكد ومقيم</span>
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: EXECUTIVE DELUXE — غرف وأجنحة تنفيذية ديلوكس */}
        <div>
          <div className="px-4 py-2 bg-[#E6E2DA]/40 border-y border-[rgba(16,34,28,0.06)] flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 font-bold text-[#101111]">
              <Briefcase className="w-4 h-4 text-[#154230]" />
              <span>EXECUTIVE DELUXE — غرف وأجنحة تنفيذية ديلوكس</span>
              <span className="text-[11px] text-[#6A7470] font-normal">
                (الطوابق 2 و 3 • إطلالة على الحديقة الملكية والواجهة البحرية)
              </span>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-[#EAF1EE] text-[#154230] font-bold">
              نسبة إشغال الفئة: 96%
            </span>
          </div>

          {/* Row: 301 Exec Deluxe Garden */}
          <div className="grid grid-cols-12 border-b border-[rgba(16,34,28,0.06)] hover:bg-[#F2F4F3]/40 min-h-[54px] items-center">
            <div className="col-span-3 px-3 py-2 border-s border-[rgba(16,34,28,0.06)] flex items-center justify-between">
              <div>
                <div className="text-[13.5px] font-bold text-[#101111]">Exec Deluxe Garden</div>
                <div className="text-[11px] text-[#154230] font-semibold">Clean ●</div>
              </div>
              <span className="text-xs font-mono font-bold px-2 py-1 bg-[#F2F4F3] rounded-[8px] text-[#101111]">
                301 F3
              </span>
            </div>

            <div className="col-span-9 p-1">
              <div
                onClick={() =>
                  onSelectReservation({
                    id: 'res-9801',
                    tenantId: activeTenant.tenantId,
                    propertyId: activeTenant.propertyId,
                    code: 'RES-9801#',
                    guestName: 'م. طارق بن زياد',
                    guestTier: 'Standard',
                    roomNumber: '301',
                    suiteType: 'Exec Deluxe Garden',
                    category: 'executive_deluxe',
                    floor: 3,
                    status: 'in_house',
                    checkInDate: '2025-05-12',
                    checkOutDate: '2025-05-20',
                    nightsCount: 8,
                    adultsCount: 1,
                    childrenCount: 0,
                    ratePerNightSAR: 1450,
                    folioBalanceSAR: 0,
                    totalAmountSAR: 11600,
                    boardBasis: 'Breakfast (BB)',
                    channel: 'Direct VIP',
                  })
                }
                className="h-10 px-3 rounded-[10px] bg-[#154230] text-white shadow-xs flex items-center justify-between text-xs cursor-pointer hover:bg-[#1B5640] transition-all"
              >
                <div className="flex items-center gap-2">
                  <span className="font-bold">م. طارق بن زياد</span>
                  <span className="text-[11px] opacity-80">
                    #RES-9801# • عضوية النادي الفضي
                  </span>
                </div>
                <span className="font-bold">
                  {areAmountsHidden ? '••••' : 'SAR 11,600'}
                </span>
              </div>
            </div>
          </div>

          {/* Row: 302 Exec Ocean View (OOO Maintenance) */}
          <div className="grid grid-cols-12 border-b border-[rgba(16,34,28,0.06)] hover:bg-[#F2F4F3]/40 min-h-[54px] items-center">
            <div className="col-span-3 px-3 py-2 border-s border-[rgba(16,34,28,0.06)] flex items-center justify-between">
              <div>
                <div className="text-[13.5px] font-bold text-[#101111]">Exec Ocean View</div>
                <div className="text-[11px] text-[#A6824A] font-semibold">Maintenance ●</div>
              </div>
              <span className="text-xs font-mono font-bold px-2 py-1 bg-[#F2F4F3] rounded-[8px] text-[#101111]">
                302 F3
              </span>
            </div>

            {/* Dashed Maintenance Block matching Section 13 */}
            <div className="col-span-9 p-1">
              <div className="h-10 px-3 rounded-[10px] bg-[#F7F1E6] border border-dashed border-[#D2B887] text-[#6B5229] flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <Wrench className="w-3.5 h-3.5 text-[#A6824A]" />
                  <span className="font-bold">صيانة وقائية دورية (OOO)</span>
                  <span className="text-[11px] text-[#6A7470]">
                    فحص وتغيير مرشحات التكييف الذكية
                  </span>
                </div>
                <span className="text-[11px] px-2 py-0.5 rounded bg-white/70 font-semibold">
                  غير متاح للبيع
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Section 4: HERITAGE KING — غرف التراث التذكارية */}
        <div>
          <div className="px-4 py-2 bg-[#E6E2DA]/40 border-y border-[rgba(16,34,28,0.06)] flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 font-bold text-[#101111]">
              <Crown className="w-4 h-4 text-[#A6824A]" />
              <span>HERITAGE KING — غرف التراث التذكارية</span>
              <span className="text-[11px] text-[#6A7470] font-normal">
                (الطوابق 1 و 2 • طابع معماري أندلسي عريق • سرير كينغ حجم ملكي)
              </span>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-[#EAF1EE] text-[#154230] font-bold">
              نسبة إشغال الفئة: 88%
            </span>
          </div>

          {/* Row: 201 Heritage King Courtyard */}
          <div className="grid grid-cols-12 border-b border-[rgba(16,34,28,0.06)] hover:bg-[#F2F4F3]/40 min-h-[54px] items-center">
            <div className="col-span-3 px-3 py-2 border-s border-[rgba(16,34,28,0.06)] flex items-center justify-between">
              <div>
                <div className="text-[13.5px] font-bold text-[#101111]">Heritage King Courtyard</div>
                <div className="text-[11px] text-[#154230] font-semibold">Clean ●</div>
              </div>
              <span className="text-xs font-mono font-bold px-2 py-1 bg-[#F2F4F3] rounded-[8px] text-[#101111]">
                201 F2
              </span>
            </div>

            <div className="col-span-9 p-1">
              <div
                onClick={() =>
                  onSelectReservation({
                    id: 'res-9930',
                    tenantId: activeTenant.tenantId,
                    propertyId: activeTenant.propertyId,
                    code: 'RES-9930#',
                    guestName: 'البارون فريدريك فون شتاين',
                    guestTier: 'VIP Gold',
                    roomNumber: '201',
                    suiteType: 'Heritage King Courtyard',
                    category: 'heritage_king',
                    floor: 2,
                    status: 'in_house',
                    checkInDate: '2025-05-13',
                    checkOutDate: '2025-05-18',
                    nightsCount: 5,
                    adultsCount: 2,
                    childrenCount: 0,
                    ratePerNightSAR: 4300,
                    folioBalanceSAR: 0,
                    totalAmountSAR: 21500,
                    boardBasis: 'Full Board (FB)',
                    channel: 'Direct VIP',
                  })
                }
                className="h-10 px-3 rounded-[10px] bg-[#A6824A] text-white shadow-xs flex items-center justify-between text-xs cursor-pointer hover:opacity-95 transition-all"
              >
                <div className="flex items-center gap-2">
                  <Star className="w-3.5 h-3.5 fill-white text-white" />
                  <span className="font-bold">البارون فريدريك فون شتاين</span>
                  <span className="text-[11px] opacity-80">
                    #RES-9930# • باقة الجولات التراثية الخاصة
                  </span>
                </div>
                <span className="font-bold">
                  {areAmountsHidden ? '••••' : 'SAR 21,500'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Legend Bar matching Section 13 */}
        <div className="p-3 bg-[#F2F4F3] border-t border-[rgba(16,34,28,0.08)] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-4 flex-wrap">
            <span className="text-[#6A7470] font-semibold">دليل الألوان التشغيلي:</span>
            <span className="flex items-center gap-1.5 font-medium">
              <span className="w-3 h-3 rounded-[4px] bg-[#A6824A]"></span>
              <span>كبار الشخصيات (VIP)</span>
            </span>
            <span className="flex items-center gap-1.5 font-medium">
              <span className="w-3 h-3 rounded-[4px] bg-[#154230]"></span>
              <span>مؤكد ومقيم (Confirmed)</span>
            </span>
            <span className="flex items-center gap-1.5 font-medium">
              <span className="w-3 h-3 rounded-[4px] bg-[#5D1E21]"></span>
              <span>مغادرة مستحقة (Departing Due)</span>
            </span>
            <span className="flex items-center gap-1.5 font-medium">
              <span className="w-3 h-3 rounded-[4px] bg-white border border-[#154230]"></span>
              <span>مجموعات وشركات (Corporate Master)</span>
            </span>
            <span className="flex items-center gap-1.5 font-medium">
              <span className="w-3 h-3 rounded-[4px] bg-[#F7F1E6] border border-dashed border-[#D2B887]"></span>
              <span>خارج الخدمة / صيانة (OOO)</span>
            </span>
          </div>

          <div className="flex items-center gap-3 text-[#101111] font-semibold">
            <span>إجمالي الغرف: 142</span>
            <span>•</span>
            <span>نسبة الإشغال اللحظية: 94.3%</span>
            <span>•</span>
            <span>متوسط السعر اليومي (ADR): SAR 1,820</span>
          </div>
        </div>
      </div>
    </div>
  );
};
