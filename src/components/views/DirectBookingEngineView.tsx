import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Users,
  Crown,
  Tag,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  BedDouble,
  Receipt,
  CalendarRange,
  LayoutGrid,
  AlertTriangle,
  Coffee,
  Wifi,
  KeyRound,
  Building2,
} from 'lucide-react';
import {
  DirectBookingRatePlanId,
  ReservationRecord,
  RoomCategory,
  RoomRecord,
} from '../../types/pms';
import { useTenantAndFlags } from '../../context/TenantAndFlagsContext';
import {
  buildDirectBookingReservation,
  calculateDirectBookingQuote,
  calculateNightsBetween,
  DIRECT_BOOKING_RATE_PLANS,
  validatePromoCode,
} from '../../utils/saasBookingLogic';
import { formatSAR } from '../../utils/pmsCalculations';

interface DirectBookingEngineViewProps {
  rooms: RoomRecord[];
  onDirectBookingSubmit: (reservation: ReservationRecord) => Promise<ReservationRecord>;
  onOpenOperationsCommand: () => void;
  onOpenTapeChart: () => void;
  onNotify: (message: string) => void;
}

const CATEGORY_LABELS: Record<RoomCategory, string> = {
  royal_suite: 'أجنحة البنتهاوس الملكية',
  presidential_suite: 'الأجنحة الرئاسية',
  executive_deluxe: 'أجنحة ديلوكس التنفيذية',
  heritage_king: 'غرف التراث الفاخرة',
};

const SUITE_SPECS: Record<
  RoomCategory,
  { areaSqm: number; maxGuests: number; viewAr: string; bedAr: string }
> = {
  royal_suite: {
    areaSqm: 185,
    maxGuests: 4,
    viewAr: 'إطلالة بانورامية على الحدائق الملكية',
    bedAr: 'سرير ملكي فاخر + صالة استقبال',
  },
  presidential_suite: {
    areaSqm: 135,
    maxGuests: 4,
    viewAr: 'شرفة خاصة بإطلالة مرتفعة',
    bedAr: 'سرير كينج + غرفة طعام مستقلة',
  },
  executive_deluxe: {
    areaSqm: 78,
    maxGuests: 3,
    viewAr: 'إطلالة على الفناء التراثي والمسبح',
    bedAr: 'سرير كينج تنفيذي',
  },
  heritage_king: {
    areaSqm: 54,
    maxGuests: 2,
    viewAr: 'إطلالة هادئة على الواجهة التراثية',
    bedAr: 'سرير كينج مريح',
  },
};

export const DirectBookingEngineView: React.FC<DirectBookingEngineViewProps> = ({
  rooms,
  onDirectBookingSubmit,
  onOpenOperationsCommand,
  onOpenTapeChart,
  onNotify,
}) => {
  const { activeTenant, recordAuditEvent } = useTenantAndFlags();

  // Stay search state
  const [checkInDate, setCheckInDate] = useState('2026-10-29');
  const [checkOutDate, setCheckOutDate] = useState('2026-11-01');
  const [adultsCount, setAdultsCount] = useState(2);
  const [childrenCount, setChildrenCount] = useState(0);
  const [categoryFilter, setCategoryFilter] = useState<'all' | RoomCategory>('all');

  // Promo code state
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromoCode, setAppliedPromoCode] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Selected room & rate plan
  const bookableRooms = useMemo(() => {
    const operational = rooms.filter((r) => r.cleaningStatus !== 'out_of_service');
    // Prioritize vacant clean/inspected rooms first, then other operational suites
    return [...operational].sort((a, b) => {
      const aReady = !a.isOccupied && (a.cleaningStatus === 'clean' || a.cleaningStatus === 'inspected') ? 0 : 1;
      const bReady = !b.isOccupied && (b.cleaningStatus === 'clean' || b.cleaningStatus === 'inspected') ? 0 : 1;
      if (aReady !== bReady) return aReady - bReady;
      return a.ratePerNightSAR - b.ratePerNightSAR;
    });
  }, [rooms]);

  const filteredRooms = useMemo(() => {
    if (categoryFilter === 'all') return bookableRooms.slice(0, 6);
    return bookableRooms.filter((r) => r.category === categoryFilter).slice(0, 6);
  }, [bookableRooms, categoryFilter]);

  const [selectedRoomId, setSelectedRoomId] = useState<string>('');
  const [selectedRatePlanId, setSelectedRatePlanId] =
    useState<DirectBookingRatePlanId>('breakfast_included');

  const selectedRoom: RoomRecord | null = useMemo(() => {
    if (selectedRoomId) {
      const found = bookableRooms.find((r) => r.id === selectedRoomId);
      if (found) return found;
    }
    return filteredRooms[0] || bookableRooms[0] || null;
  }, [selectedRoomId, bookableRooms, filteredRooms]);

  // Guest checkout details
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [specialRequest, setSpecialRequest] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Confirmation record after instant submission
  const [confirmedReservation, setConfirmedReservation] = useState<ReservationRecord | null>(null);
  const [confirmedQuote, setConfirmedQuote] = useState<ReturnType<
    typeof calculateDirectBookingQuote
  > | null>(null);

  const nights = useMemo(
    () => calculateNightsBetween(checkInDate, checkOutDate),
    [checkInDate, checkOutDate]
  );

  const activeQuote = useMemo(() => {
    if (!selectedRoom) return null;
    return calculateDirectBookingQuote({
      nightlyBaseSAR: selectedRoom.ratePerNightSAR,
      nights: Math.max(1, nights),
      ratePlanId: selectedRatePlanId,
      promoCode: appliedPromoCode,
    });
  }, [selectedRoom, nights, selectedRatePlanId, appliedPromoCode]);

  const handleApplyPromo = () => {
    const trimmed = promoInput.trim();
    if (!trimmed) {
      setAppliedPromoCode('');
      setPromoFeedback(null);
      return;
    }
    const result = validatePromoCode(trimmed);
    if (!result.valid) {
      setAppliedPromoCode('');
      setPromoFeedback({
        type: 'error',
        message: `كود الخصم "${result.normalizedCode}" غير صالح. الأكواد المتاحة: NEXA10، HERITAGE15، ROYAL20.`,
      });
      return;
    }
    setAppliedPromoCode(result.normalizedCode);
    setPromoFeedback({
      type: 'success',
      message: `تم تطبيق ${result.labelAr} (${result.normalizedCode}) بنجاح.`,
    });
  };

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (nights < 1) {
      setFormError('يجب أن يكون تاريخ المغادرة بعد تاريخ الوصول بليلة واحدة على الأقل.');
      return;
    }
    if (!selectedRoom || !activeQuote) {
      setFormError('يرجى اختيار غرفة أو جناح متاح للمتابعة.');
      return;
    }
    if (!guestName.trim()) {
      setFormError('يرجى إدخال الاسم الكامل للنزيل.');
      return;
    }
    if (!guestPhone.trim() || guestPhone.trim().length < 7) {
      setFormError('يرجى إدخال رقم هاتف صحيح للتواصل وتأكيد الحجز.');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = buildDirectBookingReservation({
        tenant: activeTenant,
        room: selectedRoom,
        ratePlanId: selectedRatePlanId,
        quote: activeQuote,
        checkInDate,
        checkOutDate,
        adultsCount,
        childrenCount,
        guestName,
        guestPhone,
        guestEmail,
        specialRequest,
      });

      const created = await onDirectBookingSubmit(payload);
      await recordAuditEvent({
        action: 'DIRECT_BOOKING_CREATED',
        entityType: 'reservation',
        entityId: created.code,
        summary: `حجز مباشر جديد عبر UI-061 للنزيل ${created.guestName} (غرفة ${created.roomNumber} · ${formatSAR(
          created.totalAmountSAR
        )})`,
        severity: 'info',
      });

      setConfirmedReservation(created);
      setConfirmedQuote(activeQuote);
      onNotify(
        `تم تأكيد الحجز المباشر #${created.code} وإدراجه فوراً في مركز العمليات والمخطط الزمني.`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStartAnotherBooking = () => {
    setConfirmedReservation(null);
    setConfirmedQuote(null);
    setGuestName('');
    setGuestPhone('');
    setGuestEmail('');
    setSpecialRequest('');
    setFormError(null);
  };

  return (
    <div
      className="flex-1 overflow-y-auto p-5 space-y-5 bg-[#F8F9FA] select-none"
      style={{ direction: 'rtl' }}
      data-testid="direct-booking-view"
    >
      {/* Editorial Resort Guest-Facing Hero Header */}
      <div className="rounded-[18px] bg-[#10221C] text-white border border-[rgba(166,130,74,0.3)] shadow-[0_6px_24px_rgba(16,34,28,0.14)] overflow-hidden">
        <div className="p-6 flex flex-wrap items-center justify-between gap-4 bg-gradient-to-l from-[#10221C] via-[#154230] to-[#10221C]">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-bold font-mono px-2 py-0.5 rounded-[8px] bg-[#A6824A] text-white">
                UI-061
              </span>
              <span className="text-xs text-[#E6E2DA] flex items-center gap-1">
                <Crown className="w-3.5 h-3.5 text-[#A6824A]" />
                <span>بوابة الحجز المباشر الرسمية · ضمان أفضل سعر مباشر</span>
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              {activeTenant.propertyName}
            </h1>
            <p className="text-xs text-[#DCE8E2] leading-relaxed">
              احجز إقامتك الفاخرة مباشرة مع تأكيد فوري، احتساب شفاف للضرائب ورسوم الإيواء، وربط لحظي مع مكتب الاستقبال ومخطط الغرف.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="px-3.5 py-2 rounded-[12px] bg-white/10 border border-white/15 text-right">
              <div className="text-[11px] text-[#DCE8E2] flex items-center gap-1">
                <Building2 className="w-3 h-3 text-[#A6824A]" />
                <span>{activeTenant.city || 'الرياض'}</span>
              </div>
              <div className="text-xs font-mono text-[#F7F1E6] font-semibold" dir="ltr">
                {activeTenant.propertyNameEn || activeTenant.propertyId} · {activeTenant.currency}
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenOperationsCommand}
              className="h-[36px] px-3.5 rounded-[10px] text-xs font-semibold bg-white/10 hover:bg-white/20 border border-white/20 text-white flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4 text-[#A6824A]" />
              <span>العودة لمكتب العمليات</span>
            </button>
          </div>
        </div>

        {/* Integrated Stay Search Bar */}
        {!confirmedReservation && (
          <div className="px-6 py-4 bg-white text-[#101111] border-t border-[rgba(16,34,28,0.08)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
            <div>
              <label className="block text-[11px] font-semibold text-[#6A7470] mb-1">
                تاريخ الوصول (Check-In)
              </label>
              <div className="relative">
                <Calendar className="w-3.5 h-3.5 text-[#154230] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="date"
                  data-testid="booking-checkin-input"
                  value={checkInDate}
                  onChange={(e) => setCheckInDate(e.target.value)}
                  className="w-full h-9 pr-8 pl-2 rounded-[10px] text-xs font-mono bg-[#F8F9FA] border border-[#CDD3D0] focus:border-[#154230] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#6A7470] mb-1">
                تاريخ المغادرة (Check-Out)
              </label>
              <div className="relative">
                <Calendar className="w-3.5 h-3.5 text-[#154230] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="date"
                  data-testid="booking-checkout-input"
                  value={checkOutDate}
                  onChange={(e) => setCheckOutDate(e.target.value)}
                  className="w-full h-9 pr-8 pl-2 rounded-[10px] text-xs font-mono bg-[#F8F9FA] border border-[#CDD3D0] focus:border-[#154230] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#6A7470] mb-1">
                النزلاء (بالغون / أطفال)
              </label>
              <div className="flex items-center gap-1.5">
                <select
                  aria-label="عدد البالغين"
                  data-testid="booking-adults-select"
                  value={adultsCount}
                  onChange={(e) => setAdultsCount(Number(e.target.value))}
                  className="flex-1 h-9 px-2 rounded-[10px] text-xs bg-[#F8F9FA] border border-[#CDD3D0]"
                >
                  {[1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>
                      {n} بالغ
                    </option>
                  ))}
                </select>
                <select
                  aria-label="عدد الأطفال"
                  data-testid="booking-children-select"
                  value={childrenCount}
                  onChange={(e) => setChildrenCount(Number(e.target.value))}
                  className="flex-1 h-9 px-2 rounded-[10px] text-xs bg-[#F8F9FA] border border-[#CDD3D0]"
                >
                  {[0, 1, 2, 3].map((n) => (
                    <option key={n} value={n}>
                      {n} أطفال
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#6A7470] mb-1">
                فئة الجناح
              </label>
              <select
                aria-label="تصفية حسب فئة الجناح"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as 'all' | RoomCategory)}
                className="w-full h-9 px-2.5 rounded-[10px] text-xs bg-[#F8F9FA] border border-[#CDD3D0]"
              >
                <option value="all">جميع الأجنحة المتاحة</option>
                <option value="royal_suite">الأجنحة الملكية</option>
                <option value="presidential_suite">الأجنحة الرئاسية</option>
                <option value="executive_deluxe">ديلوكس تنفيذي</option>
                <option value="heritage_king">غرف التراث الفاخرة</option>
              </select>
            </div>

            <div className="lg:col-span-2">
              <label className="block text-[11px] font-semibold text-[#6A7470] mb-1">
                كود الخصم الترويجي (مثال: NEXA10 أو HERITAGE15)
              </label>
              <div className="flex items-center gap-1.5">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-[#A6824A] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    dir="ltr"
                    data-testid="booking-promo-input"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="HERITAGE15"
                    className="w-full h-9 pr-8 pl-2.5 rounded-[10px] text-xs font-mono uppercase bg-[#F8F9FA] border border-[#CDD3D0] focus:border-[#154230] focus:bg-white focus:outline-none text-left"
                  />
                </div>
                <button
                  type="button"
                  data-testid="apply-promo-btn"
                  onClick={handleApplyPromo}
                  className="h-9 px-3.5 rounded-[10px] text-xs font-semibold bg-[#154230] hover:bg-[#1B5640] text-white transition-colors cursor-pointer shrink-0"
                >
                  تطبيق الكود
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Promo feedback or invalid date warning */}
      {!confirmedReservation && nights < 1 && (
        <div
          role="alert"
          className="rounded-[14px] bg-[#F5ECEC] border border-[#E3D2D3] px-4 py-3 text-xs font-semibold text-[#5D1E21] flex items-center gap-2"
        >
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>تاريخ المغادرة يجب أن يكون بعد تاريخ الوصول بليلة واحدة على الأقل.</span>
        </div>
      )}

      {!confirmedReservation && promoFeedback && (
        <div
          data-testid="promo-feedback-banner"
          className={`rounded-[14px] px-4 py-2.5 text-xs font-semibold flex items-center justify-between gap-2 ${
            promoFeedback.type === 'success'
              ? 'bg-[#EAF1EE] border border-[#154230]/25 text-[#154230]'
              : 'bg-[#F5ECEC] border border-[#E3D2D3] text-[#5D1E21]'
          }`}
        >
          <div className="flex items-center gap-2">
            {promoFeedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            )}
            <span>{promoFeedback.message}</span>
          </div>
          {appliedPromoCode && (
            <button
              type="button"
              onClick={() => {
                setPromoInput('');
                setAppliedPromoCode('');
                setPromoFeedback(null);
              }}
              className="underline text-xs cursor-pointer"
            >
              إزالة الكود
            </button>
          )}
        </div>
      )}

      {/* Confirmation State after Instant Direct Booking */}
      {confirmedReservation && confirmedQuote ? (
        <div
          data-testid="direct-booking-confirmation"
          className="max-w-3xl mx-auto rounded-[18px] bg-white border border-[rgba(21,66,48,0.25)] shadow-[0_4px_20px_rgba(16,34,28,0.08)] overflow-hidden"
        >
          <div className="p-6 bg-[#154230] text-white flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-7 h-7 text-[#F7F1E6]" />
              </div>
              <div>
                <div className="text-xs text-[#DCE8E2]">تم تأكيد الحجز المباشر ومزامنته مع PMS</div>
                <h2 className="text-xl font-bold mt-0.5">
                  مرحباً بك، {confirmedReservation.guestName}
                </h2>
              </div>
            </div>

            <div className="px-4 py-2.5 rounded-[12px] bg-[#10221C] border border-[#A6824A]/50 text-center">
              <div className="text-[11px] text-[#E6E2DA]">رقم التأكيد الفوري</div>
              <div
                data-testid="confirmation-code-badge"
                className="text-lg font-bold font-mono text-[#F7F1E6] tracking-wider"
                dir="ltr"
              >
                {confirmedReservation.code}
              </div>
            </div>
          </div>

          <div className="p-6 space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-[12px] bg-[#F8F9FA] border border-[rgba(16,34,28,0.06)]">
                <div className="text-[#6A7470]">الجناح والغرفة</div>
                <div className="font-bold text-[#101111] mt-1">
                  غرفة {confirmedReservation.roomNumber} · {confirmedReservation.suiteType}
                </div>
              </div>
              <div className="p-3 rounded-[12px] bg-[#F8F9FA] border border-[rgba(16,34,28,0.06)]">
                <div className="text-[#6A7470]">التواريخ والمدة</div>
                <div className="text-[11px] font-bold font-mono text-[#101111] mt-1 whitespace-nowrap" dir="ltr">
                  {confirmedReservation.checkInDate} → {confirmedReservation.checkOutDate}
                </div>
                <div className="text-[#154230] font-semibold mt-0.5">
                  {confirmedReservation.nightsCount} ليالٍ
                </div>
              </div>
              <div className="p-3 rounded-[12px] bg-[#F8F9FA] border border-[rgba(16,34,28,0.06)]">
                <div className="text-[#6A7470]">نظام الإقامة</div>
                <div className="font-bold text-[#101111] mt-1">{confirmedReservation.boardBasis}</div>
              </div>
              <div className="p-3 rounded-[12px] bg-[#EAF1EE] border border-[#154230]/20">
                <div className="text-[#154230]">الإجمالي شامل الضرائب</div>
                <div className="text-base font-bold font-mono text-[#154230] mt-1 tabular-nums">
                  {formatSAR(confirmedReservation.totalAmountSAR)}
                </div>
              </div>
            </div>

            {/* Itemized Tax Summary */}
            <div className="rounded-[14px] bg-[#F8F9FA] border border-[rgba(16,34,28,0.07)] p-4 space-y-2 text-xs">
              <div className="font-bold text-[#101111] mb-1">تفصيل الفاتورة والضرائب (ZATCA Phase 2)</div>
              <div className="flex justify-between text-[#3A4440]">
                <span>
                  إقامة {confirmedQuote.nights} ليالٍ × {formatSAR(confirmedQuote.effectiveNightlySAR)}
                </span>
                <span className="font-mono font-semibold">{formatSAR(confirmedQuote.roomSubtotalSAR)}</span>
              </div>
              {confirmedQuote.discountAmountSAR > 0 && (
                <div className="flex justify-between text-[#154230] font-semibold">
                  <span>خصم ترويجي ({confirmedQuote.promoCodeApplied})</span>
                  <span className="font-mono">-{formatSAR(confirmedQuote.discountAmountSAR)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#3A4440]">
                <span>رسوم الإيواء والبلدية (5%)</span>
                <span className="font-mono">{formatSAR(confirmedQuote.lodgingFeeSAR)}</span>
              </div>
              <div className="flex justify-between text-[#3A4440]">
                <span>ضريبة القيمة المضافة VAT (15%)</span>
                <span className="font-mono">{formatSAR(confirmedQuote.vatSAR)}</span>
              </div>
              <div className="pt-2 border-t border-[rgba(16,34,28,0.08)] flex justify-between text-sm font-bold text-[#101111]">
                <span>المجموع النهائي المعتمد</span>
                <span className="font-mono text-[#154230]">{formatSAR(confirmedQuote.grandTotalSAR)}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleStartAnotherBooking}
                className="h-10 px-4 rounded-[10px] text-xs font-semibold border border-[#CDD3D0] bg-white text-[#3A4440] hover:bg-[#F2F4F3] cursor-pointer"
              >
                إنشاء حجز مباشر آخر
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  data-testid="goto-tape-chart-after-booking-btn"
                  onClick={onOpenTapeChart}
                  className="h-10 px-4 rounded-[10px] text-xs font-semibold bg-[#F7F1E6] border border-[#D2B887] text-[#6B5229] hover:bg-[#E6E2DA] flex items-center gap-1.5 cursor-pointer"
                >
                  <CalendarRange className="w-4 h-4 text-[#A6824A]" />
                  <span>عرض في المخطط الزمني (Tape Chart)</span>
                </button>
                <button
                  type="button"
                  data-testid="goto-command-after-booking-btn"
                  onClick={onOpenOperationsCommand}
                  className="h-10 px-4 rounded-[10px] text-xs font-semibold bg-[#154230] hover:bg-[#1B5640] text-white flex items-center gap-1.5 cursor-pointer"
                >
                  <LayoutGrid className="w-4 h-4" />
                  <span>عرض الحجز في مركز العمليات</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Main Booking Grid: Suites + Rate Plans (Right 8 cols) + Live Tax & Checkout (Left 4 cols) */
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Suites & Rate Plans Column */}
          <div className="xl:col-span-8 space-y-4">
            {/* Step 1: Select Room/Suite */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-bold text-[#101111] flex items-center gap-2">
                  <BedDouble className="w-4 h-4 text-[#154230]" />
                  <span>1. اختر الجناح أو الغرفة المتاحة ({filteredRooms.length})</span>
                </h2>
                <span className="text-xs text-[#6A7470]">
                  إقامة {Math.max(1, nights)} ليالٍ · {adultsCount} بالغ
                  {childrenCount > 0 ? ` · ${childrenCount} أطفال` : ''}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {filteredRooms.map((room) => {
                  const isSelected = selectedRoom?.id === room.id;
                  const specs = SUITE_SPECS[room.category];
                  const isVacantReady = !room.isOccupied && room.cleaningStatus === 'clean';

                  return (
                    <button
                      key={room.id}
                      type="button"
                      data-testid={`booking-room-card-${room.roomNumber}`}
                      onClick={() => setSelectedRoomId(room.id)}
                      className={`text-right rounded-[18px] p-4 border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                        isSelected
                          ? 'bg-[#EDF3F0] border-[#154230] ring-2 ring-[#154230]/20 shadow-sm'
                          : 'bg-white border-[rgba(16,34,28,0.08)] hover:border-[#154230]/40 shadow-[0_2px_8px_rgba(0,0,0,0.03)]'
                      }`}
                    >
                      <div className="space-y-2 w-full">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-[11px] font-bold font-mono px-2 py-0.5 rounded bg-[#10221C] text-white">
                                غرفة {room.roomNumber}
                              </span>
                              {room.vipTier && (
                                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#F7F1E6] text-[#6B5229] border border-[#D2B887] inline-flex items-center gap-1">
                                  <Crown className="w-3 h-3 text-[#A6824A]" />
                                  <span>{room.vipTier}</span>
                                </span>
                              )}
                            </div>
                            <h3 className="text-[15px] font-bold text-[#101111] mt-1.5">
                              {room.name}
                            </h3>
                            <div className="text-xs text-[#6A7470]">
                              {CATEGORY_LABELS[room.category]} · الطابق {room.floor}
                            </div>
                          </div>

                          <div className="text-left shrink-0">
                            <div className="text-base font-bold font-mono text-[#154230] tabular-nums">
                              {formatSAR(room.ratePerNightSAR)}
                            </div>
                            <div className="text-[11px] text-[#6A7470]">/ الليلة قبل الضريبة</div>
                          </div>
                        </div>

                        <div className="text-xs text-[#3A4440] flex flex-wrap items-center gap-x-3 gap-y-1 pt-1">
                          <span>{specs.areaSqm} م²</span>
                          <span>·</span>
                          <span>{specs.bedAr}</span>
                          <span>·</span>
                          <span>حتى {specs.maxGuests} نزلاء</span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-[#6A7470]">
                          <span className="inline-flex items-center gap-1">
                            <Wifi className="w-3 h-3 text-[#154230]" /> ألياف فائقة السرعة
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <KeyRound className="w-3 h-3 text-[#154230]" /> مفتاح رقمي ذكي
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Coffee className="w-3 h-3 text-[#A6824A]" /> ضيافة ترحيبية
                          </span>
                        </div>
                      </div>

                      <div className="pt-2.5 border-t border-[rgba(16,34,28,0.07)] flex items-center justify-between w-full text-xs">
                        <span
                          className={`font-semibold ${
                            isVacantReady ? 'text-[#154230]' : 'text-[#6B5229]'
                          }`}
                        >
                          {isVacantReady ? 'جاهز للتسكين الفوري' : 'متاح لتاريخ وصولك'}
                        </span>
                        <span
                          className={`px-2.5 py-1 rounded-[8px] font-semibold ${
                            isSelected
                              ? 'bg-[#154230] text-white'
                              : 'bg-[#F2F4F3] text-[#3A4440]'
                          }`}
                        >
                          {isSelected ? 'الجناح المختار ✓' : 'اختيار الجناح'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Select Rate Plan */}
            <div className="rounded-[18px] bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-bold text-[#101111] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#A6824A]" />
                  <span>2. اختر خطة السعر وسياسة الإلغاء</span>
                </h2>
                <span className="text-xs text-[#6A7470]">شامل الإفطار / غير مسترد / إقامة كاملة</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {DIRECT_BOOKING_RATE_PLANS.map((plan) => {
                  const isPlanSelected = selectedRatePlanId === plan.id;
                  const planNightly = selectedRoom
                    ? Math.round(selectedRoom.ratePerNightSAR * plan.priceMultiplier)
                    : 0;

                  return (
                    <button
                      key={plan.id}
                      type="button"
                      data-testid={`rate-plan-${plan.id}`}
                      onClick={() => setSelectedRatePlanId(plan.id)}
                      className={`text-right rounded-[14px] p-3.5 border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                        isPlanSelected
                          ? 'bg-[#EDF3F0] border-[#154230] ring-2 ring-[#154230]/15'
                          : 'bg-[#F8F9FA] border-[rgba(16,34,28,0.08)] hover:bg-white'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-1.5">
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                              plan.id === 'non_refundable'
                                ? 'bg-[#F5ECEC] text-[#5D1E21]'
                                : plan.id === 'full_board'
                                ? 'bg-[#F7F1E6] text-[#6B5229] border border-[#D2B887]'
                                : 'bg-[#EAF1EE] text-[#154230]'
                            }`}
                          >
                            {plan.badgeLabel}
                          </span>
                          <span className="text-xs font-mono font-bold text-[#154230] tabular-nums">
                            {formatSAR(planNightly)}/ليلة
                          </span>
                        </div>
                        <div className="text-[13.5px] font-bold text-[#101111] leading-snug">
                          {plan.nameAr}
                        </div>
                        <p className="text-[11.5px] text-[#6A7470]">{plan.cancellationPolicy}</p>
                      </div>

                      <ul className="space-y-1 text-[11.5px] text-[#3A4440] pt-2 border-t border-[rgba(16,34,28,0.06)]">
                        {plan.highlights.map((h) => (
                          <li key={h} className="flex items-center gap-1.5">
                            <CheckCircle2 className="w-3 h-3 text-[#154230] shrink-0" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Side Checkout & Automatic Tax Calculator Column */}
          <form
            onSubmit={handleConfirmBooking}
            className="xl:col-span-4 rounded-[18px] bg-white border border-[rgba(16,34,28,0.08)] shadow-[0_4px_16px_rgba(16,34,28,0.06)] overflow-hidden sticky top-4"
          >
            <div className="px-5 py-4 bg-[#154230] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Receipt className="w-4 h-4 text-[#F7F1E6]" />
                <h2 className="text-[14.5px] font-bold">ملخص الحجز والضرائب الفوري</h2>
              </div>
              <span className="text-[11px] font-mono bg-white/15 px-2 py-0.5 rounded">
                ZATCA 15%
              </span>
            </div>

            <div className="p-5 space-y-4">
              {selectedRoom && activeQuote && (
                <>
                  <div className="p-3 rounded-[12px] bg-[#F8F9FA] border border-[rgba(16,34,28,0.06)] space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[13.5px] font-bold text-[#101111]">
                        {selectedRoom.name}
                      </span>
                      <span className="text-xs font-mono font-bold text-[#154230]">
                        غرفة {selectedRoom.roomNumber}
                      </span>
                    </div>
                    <div className="text-xs text-[#6A7470] flex items-center justify-between">
                      <span dir="ltr" className="font-mono">
                        {checkInDate} → {checkOutDate}
                      </span>
                      <span className="font-semibold text-[#101111]">{activeQuote.nights} ليالٍ</span>
                    </div>
                  </div>

                  {/* Live Tax Breakdown */}
                  <div className="space-y-2 text-xs" data-testid="booking-tax-summary">
                    <div className="flex items-center justify-between text-[#3A4440]">
                      <span>
                        أجر الإقامة ({activeQuote.nights} ليالٍ × {formatSAR(activeQuote.effectiveNightlySAR)})
                      </span>
                      <span className="font-mono font-semibold tabular-nums">
                        {formatSAR(activeQuote.roomSubtotalSAR)}
                      </span>
                    </div>

                    {activeQuote.discountAmountSAR > 0 && (
                      <div
                        className="flex items-center justify-between text-[#154230] font-semibold"
                        data-testid="booking-discount-row"
                      >
                        <span>
                          خصم الكود ({activeQuote.promoCodeApplied} · -{activeQuote.discountPercent}%)
                        </span>
                        <span className="font-mono tabular-nums">
                          -{formatSAR(activeQuote.discountAmountSAR)}
                        </span>
                      </div>
                    )}

                    <div className="flex items-center justify-between text-[#3A4440]">
                      <span>رسوم الإيواء والبلدية (5%)</span>
                      <span className="font-mono tabular-nums" data-testid="booking-lodging-fee">
                        {formatSAR(activeQuote.lodgingFeeSAR)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[#3A4440]">
                      <span>ضريبة القيمة المضافة VAT (15%)</span>
                      <span className="font-mono tabular-nums" data-testid="booking-vat-amount">
                        {formatSAR(activeQuote.vatSAR)}
                      </span>
                    </div>

                    <div className="pt-2.5 border-t border-[rgba(16,34,28,0.1)] flex items-center justify-between">
                      <span className="text-sm font-bold text-[#101111]">الإجمالي المستحق</span>
                      <span
                        data-testid="booking-grand-total"
                        className="text-lg font-bold font-mono text-[#154230] tabular-nums"
                      >
                        {formatSAR(activeQuote.grandTotalSAR)}
                      </span>
                    </div>
                  </div>
                </>
              )}

              {/* Guest Details Form */}
              <div className="pt-3 border-t border-[rgba(16,34,28,0.08)] space-y-3">
                <div className="text-xs font-bold text-[#101111] flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#154230]" />
                  <span>3. بيانات النزيل لإصدار التأكيد الفوري</span>
                </div>

                {formError && (
                  <div
                    role="alert"
                    data-testid="booking-form-error"
                    className="p-2.5 rounded-[10px] bg-[#F5ECEC] border border-[#E3D2D3] text-xs font-semibold text-[#5D1E21]"
                  >
                    {formError}
                  </div>
                )}

                <div>
                  <label className="block text-[11.5px] font-semibold text-[#3A4440] mb-1">
                    الاسم الكامل للنزيل *
                  </label>
                  <input
                    type="text"
                    data-testid="booking-guest-name-input"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="مثال: الأستاذ عبد الرحمن السديري"
                    className="w-full h-9 px-3 rounded-[10px] text-[13px] bg-[#F8F9FA] border border-[#CDD3D0] focus:border-[#154230] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11.5px] font-semibold text-[#3A4440] mb-1">
                    رقم الجوال للتواصل *
                  </label>
                  <input
                    type="tel"
                    dir="ltr"
                    data-testid="booking-guest-phone-input"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    placeholder="+966 50 123 4567"
                    className="w-full h-9 px-3 rounded-[10px] text-[13px] font-mono bg-[#F8F9FA] border border-[#CDD3D0] focus:border-[#154230] focus:bg-white focus:outline-none text-left"
                  />
                </div>

                <div>
                  <label className="block text-[11.5px] font-semibold text-[#3A4440] mb-1">
                    البريد الإلكتروني (اختياري)
                  </label>
                  <input
                    type="email"
                    dir="ltr"
                    data-testid="booking-guest-email-input"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="guest@domain.com"
                    className="w-full h-9 px-3 rounded-[10px] text-[13px] bg-[#F8F9FA] border border-[#CDD3D0] focus:border-[#154230] focus:bg-white focus:outline-none text-left"
                  />
                </div>

                <div>
                  <label className="block text-[11.5px] font-semibold text-[#3A4440] mb-1">
                    طلبات خاصة (اختياري)
                  </label>
                  <input
                    type="text"
                    value={specialRequest}
                    onChange={(e) => setSpecialRequest(e.target.value)}
                    placeholder="توصيل من المطار، طابق مرتفع، سرير إضافي..."
                    className="w-full h-9 px-3 rounded-[10px] text-[13px] bg-[#F8F9FA] border border-[#CDD3D0] focus:border-[#154230] focus:bg-white focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  data-testid="confirm-direct-booking-btn"
                  disabled={isSubmitting || nights < 1 || !selectedRoom}
                  className="w-full h-11 rounded-[12px] bg-[#154230] hover:bg-[#1B5640] disabled:bg-[#CDD3D0] disabled:text-[#6A7470] text-white font-bold text-[13.5px] flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
                >
                  <ShieldCheck className="w-4 h-4 text-[#F7F1E6]" />
                  <span>
                    {isSubmitting
                      ? 'جاري تأكيد الحجز وإرساله إلى PMS...'
                      : 'تأكيد الحجز المباشر وإصدار رقم التأكيد'}
                  </span>
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
