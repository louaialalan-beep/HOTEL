import React, { useState } from 'react';
import {
  Calendar,
  User,
  Crown,
  Sparkles,
  BedDouble,
  Car,
  UtensilsCrossed,
  HeartHandshake,
  ShieldCheck,
  CheckCircle2,
  FileText,
  Printer,
  Share2,
  Lock,
  Thermometer,
  KeyRound,
  Check,
  Zap,
  ArrowRight,
  ChevronLeft,
} from 'lucide-react';
import {
  SuiteOption,
  AddOnItem,
  ReservationRecord,
} from '../../types/pms';
import {
  INITIAL_SUITE_OPTIONS,
  INITIAL_ADDONS,
} from '../../data/mockData';
import {
  calculateBookingBreakdown,
  formatSAR,
  formatUSD,
} from '../../utils/pmsCalculations';

interface ReservationWizardViewProps {
  onReservationCreated: (res: ReservationRecord) => void;
  onCancel: () => void;
  tenantId?: string;
  propertyId?: string;
}

export const ReservationWizardView: React.FC<ReservationWizardViewProps> = ({
  onReservationCreated,
  onCancel,
  tenantId = 'tenant-nexa-group',
  propertyId = 'prop-ghr-01',
}) => {
  const [currentStep, setCurrentStep] = useState<number>(2);
  const [selectedSuiteId, setSelectedSuiteId] = useState<string>('suite-royal-heritage');
  const [nights, setNights] = useState<number>(4);
  const [checkInDate, setCheckInDate] = useState<string>('2025-05-14');
  const [checkOutDate, setCheckOutDate] = useState<string>('2025-05-18');
  const [adults, setAdults] = useState<number>(2);
  const [children, setChildren] = useState<number>(1);
  const [addons, setAddons] = useState<AddOnItem[]>(INITIAL_ADDONS);
  const [paymentProtocol, setPaymentProtocol] = useState<'city_ledger' | 'pre_auth' | 'deposit'>('city_ledger');
  const [aiYieldApplied, setAiYieldApplied] = useState<boolean>(true);
  const [bookingConfirmed, setBookingConfirmed] = useState<boolean>(false);

  const selectedSuite =
    INITIAL_SUITE_OPTIONS.find((s) => s.id === selectedSuiteId) ||
    INITIAL_SUITE_OPTIONS[0];

  const selectedAddonsSum = addons
    .filter((a) => a.selected)
    .reduce((acc, curr) => acc + curr.priceSAR, 0);

  // Apply calculations
  const breakdown = calculateBookingBreakdown({
    nights,
    ratePerNightSAR: selectedSuite.pricePerNightSAR,
    addOnsSumSAR: selectedAddonsSum,
    discountPercentage: aiYieldApplied ? 15 : 0,
    vatRate: 0.15,
    municipalTaxRate: 0.05,
  });

  const toggleAddon = (addonId: string) => {
    setAddons((prev) =>
      prev.map((item) =>
        item.id === addonId ? { ...item, selected: !item.selected } : item
      )
    );
  };

  const handleConfirmReservation = () => {
    const newReservation: ReservationRecord = {
      id: `res-${Date.now()}`,
      tenantId,
      propertyId,
      code: 'RES-884920',
      guestName: 'سمو الأمير / سعد بن عبد العزيز',
      guestTitle: 'VIP Royal Member',
      guestTier: 'Black Diamond',
      roomNumber: selectedSuite.floor === 5 ? '502' : '410',
      suiteType: selectedSuite.name,
      category: selectedSuite.floor === 5 ? 'royal_suite' : 'presidential_suite',
      floor: selectedSuite.floor,
      status: 'arriving_today',
      checkInDate,
      checkInTime: '14:30',
      checkOutDate,
      checkOutTime: '12:00',
      nightsCount: nights,
      adultsCount: adults,
      childrenCount: children,
      ratePerNightSAR: selectedSuite.pricePerNightSAR,
      folioBalanceSAR: 0,
      totalAmountSAR: Math.round(breakdown.grandTotalSAR),
      boardBasis: 'Full Board (FB)',
      channel: 'Direct VIP',
      specialRequests: [
        'جناح ملكي هادئ',
        'تكييف الجناح مسبقاً 20C',
        'باقة ورود ملكية',
      ],
      phone: '+966 50 109 2837',
      passportNumber: 'KSA-883921',
    };

    setBookingConfirmed(true);
    setTimeout(() => {
      onReservationCreated(newReservation);
    }, 1200);
  };

  return (
    <div className="flex-1 overflow-y-auto p-5 select-none" style={{ direction: 'rtl' }}>
      {/* Top Banner matching screen_2fce0095.png */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-[18px] border border-[rgba(16,34,28,0.07)] mb-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#101111] text-white">
              UI-003
            </span>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#EAF1EE] text-[#154230] border border-[#154230]/20">
              Enterprise Desk
            </span>
            <h2 className="text-lg font-bold text-[#101111]">
              محرك إنشاء الحجوزات التفاعلي
            </h2>
          </div>
          <span className="text-xs text-[#6A7470] hidden md:inline">
            معالجة الحجوزات الفردية، وفود الأعمال، وتطبيق خوارزميات التسعير الديناميكي لحظياً.
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-[#154230] font-semibold bg-[#EAF1EE] px-2.5 py-1 rounded-full border border-[#154230]/20">
            Zero-Latency Engine
          </span>
          <button
            type="button"
            onClick={onCancel}
            className="h-8 px-3 rounded-[8px] border border-[#CDD3D0] text-xs font-medium hover:bg-[#F2F4F3]"
          >
            إلغاء والعودة
          </button>
        </div>
      </div>

      {/* 4-Step Stepper Header */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 mb-5">
        {[
          { step: 1, title: 'الخطوة 1', desc: 'ملف النزيل', done: true },
          { step: 2, title: 'الخطوة 2', desc: 'التواريخ واختيار الجناح', current: true },
          { step: 3, title: 'الخطوة 3', desc: 'باقات الخدمات والترقية' },
          { step: 4, title: 'الخطوة 4', desc: 'الفوترة والضمان المالي' },
        ].map((s) => (
          <div
            key={s.step}
            onClick={() => setCurrentStep(s.step)}
            className={`p-3 rounded-[12px] border transition-all cursor-pointer flex items-center justify-between ${
              s.current
                ? 'bg-[#154230] text-white border-[#154230] shadow-xs'
                : s.done
                ? 'bg-[#EAF1EE] text-[#154230] border-[#154230]/30'
                : 'bg-white text-[#6A7470] border-[#CDD3D0]'
            }`}
          >
            <div>
              <div className="text-[11px] opacity-80">{s.title}</div>
              <div className="text-[13px] font-bold">{s.desc}</div>
            </div>
            {s.done ? (
              <CheckCircle2 className="w-5 h-5 text-[#154230]" />
            ) : (
              <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold font-mono">
                {s.step}
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Main Body: Right (Content Forms) & Left (Live Summary Drawer) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* RIGHT COLUMN (8 Cols): Forms & Selections */}
        <div className="xl:col-span-8 space-y-4">
          {/* Card 1: Guest Profiling (سجل النزيل المعتمد) */}
          <div className="rounded-[18px] bg-white border border-[rgba(16,34,28,0.07)] p-4 space-y-3 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
            <div className="flex items-center justify-between border-b border-[rgba(16,34,28,0.06)] pb-2.5">
              <div className="flex items-center gap-2">
                <Crown className="w-4 h-4 text-[#A6824A]" />
                <h3 className="text-[14px] font-bold text-[#101111]">
                  سجل النزيل المعتمد (Guest Profiling)
                </h3>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#EAF1EE] text-[#154230] font-semibold">
                  تم التحقق بنجاح
                </span>
              </div>
              <button
                type="button"
                className="text-xs text-[#154230] font-semibold hover:underline"
              >
                تعديل البحث
              </button>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-3 rounded-[12px] bg-[#F2F4F3] border border-[#CDD3D0]">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-[#154230] text-white flex items-center justify-center font-bold text-base">
                  س.ع
                </div>
                <div>
                  <h4 className="text-[15px] font-bold text-[#101111]">
                    سمو الأمير / سعد بن عبد العزيز
                  </h4>
                  <div className="text-xs text-[#6A7470] flex items-center gap-2 pt-0.5">
                    <span>هوية وطنية: 1092837461</span>
                    <span>•</span>
                    <span>جواز: KSA-883921</span>
                  </div>
                </div>
              </div>

              {/* VIP Membership Tag */}
              <div className="flex flex-col items-end text-left">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#A6824A]">
                  <Crown className="w-4 h-4" />
                  <span>Black / Diamond Royal Member</span>
                </div>
                <div className="text-[11px] text-[#6A7470]">
                  إجمالي الإقامات: <span className="font-bold text-[#101111]">42 إقامة</span> • نقاط الولاء:{' '}
                  <span className="font-bold text-[#154230]">184,200 نقطة</span>
                </div>
                <span className="text-[10.5px] px-2 py-0.5 rounded bg-[#EAF1EE] text-[#154230] font-semibold mt-1">
                  ائتمان مفتوح معتمد (Zero-Deposit VIP)
                </span>
              </div>
            </div>

            {/* Saved Preferences */}
            <div className="text-xs text-[#3A4440] bg-white p-2.5 rounded-[10px] border border-[#CDD3D0] space-y-1">
              <span className="font-bold text-[#101111] block">التفضيلات المسجلة:</span>
              <ul className="list-disc list-inside space-y-0.5 text-[#6A7470]">
                <li>جناح ملكي - طابق علوي هادئ</li>
                <li>درجة حرارة الجناح C°20 مسبقاً</li>
                <li>قهوة عربية فاخرة وباقة ورود ملكية عند الوصول</li>
              </ul>
            </div>
          </div>

          {/* Card 2: Stay Duration & AI Yield Recommendation */}
          <div className="rounded-[18px] bg-white border border-[rgba(16,34,28,0.07)] p-4 space-y-3 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
            <div className="flex items-center justify-between border-b border-[rgba(16,34,28,0.06)] pb-2.5">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#154230]" />
                <h3 className="text-[14px] font-bold text-[#101111]">
                  اختيار التواريخ والمدة الزمنية (Stay Duration)
                </h3>
              </div>
              <span className="text-xs text-[#154230] font-medium flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>محرك AI Yield نشط لموسم الذروة</span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs text-[#6A7470] mb-1">تاريخ الوصول (Check-in)</label>
                <input
                  type="date"
                  value={checkInDate}
                  onChange={(e) => setCheckInDate(e.target.value)}
                  className="w-full h-9 px-3 rounded-[10px] text-xs font-semibold border border-[#CDD3D0] bg-[#F2F4F3]"
                />
              </div>

              <div>
                <label className="block text-xs text-[#6A7470] mb-1">تاريخ المغادرة (Check-out)</label>
                <input
                  type="date"
                  value={checkOutDate}
                  onChange={(e) => setCheckOutDate(e.target.value)}
                  className="w-full h-9 px-3 rounded-[10px] text-xs font-semibold border border-[#CDD3D0] bg-[#F2F4F3]"
                />
              </div>

              <div>
                <label className="block text-xs text-[#6A7470] mb-1">مدة الإقامة (Nights)</label>
                <div className="h-9 px-3 rounded-[10px] border border-[#CDD3D0] bg-[#F2F4F3] flex items-center justify-between text-xs font-bold">
                  <span>{nights} ليالٍ</span>
                  <span className="text-[11px] text-[#6A7470] font-normal">عطلة نهاية الأسبوع</span>
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#6A7470] mb-1">الضيوف والمرافقون</label>
                <div className="h-9 px-3 rounded-[10px] border border-[#CDD3D0] bg-[#F2F4F3] flex items-center justify-between text-xs font-bold">
                  <span>{adults} بالغين + {children} طفل</span>
                </div>
              </div>
            </div>

            {/* AI Yield Recommendation Box */}
            <div className="p-3.5 rounded-[12px] bg-[#EAF1EE] border border-[#154230]/20 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#154230] flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>توصية تسعير العوائد بالذكاء الاصطناعي (AI Yield Engine)</span>
                  </span>
                  <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-[#154230] text-white font-bold">
                    RevPAR 18.4%+ Index
                  </span>
                </div>
                <p className="text-xs text-[#3A4440] leading-relaxed">
                  نسبة إشغال الفندق الحالية في هذه التواريخ 88%... نوصي بتقديم ترقية فورية إلى{' '}
                  <strong className="text-[#154230]">Royal Heritage Suite</strong> بمعدل تفضيلي للنزيل
                  الماسي Black Member بنسبة خصم 15% بدلاً من السعر المعلن.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setAiYieldApplied(!aiYieldApplied)}
                className={`h-9 px-4 rounded-[10px] text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shadow-xs ${
                  aiYieldApplied
                    ? 'bg-[#154230] text-white'
                    : 'bg-white border border-[#154230] text-[#154230] hover:bg-[#EAF1EE]'
                }`}
              >
                <Check className="w-4 h-4" />
                <span>{aiYieldApplied ? 'تم تطبيق تسعير AI' : 'تطبيق تسعير AI الفوري'}</span>
              </button>
            </div>
          </div>

          {/* Card 3: Suite Inventory & Selection */}
          <div className="rounded-[18px] bg-white border border-[rgba(16,34,28,0.07)] p-4 space-y-3 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
            <div className="flex items-center justify-between border-b border-[rgba(16,34,28,0.06)] pb-2.5">
              <div className="flex items-center gap-2">
                <BedDouble className="w-4 h-4 text-[#154230]" />
                <h3 className="text-[14px] font-bold text-[#101111]">
                  الأجنحة المتاحة ومقارنة الباقات (Suite Inventory)
                </h3>
              </div>
              <span className="text-xs text-[#6A7470]">متوفر 6 أجنحة فاخرة جاهزة للتسكين</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {INITIAL_SUITE_OPTIONS.map((suite) => {
                const isSelected = selectedSuiteId === suite.id;
                return (
                  <div
                    key={suite.id}
                    onClick={() => setSelectedSuiteId(suite.id)}
                    className={`rounded-[12px] p-3.5 border transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                      isSelected
                        ? 'ring-2 ring-[#154230] bg-[#EAF1EE]/30 border-[#154230]'
                        : 'bg-white border-[#CDD3D0] hover:border-[#154230]'
                    }`}
                  >
                    <div>
                      {/* Top status */}
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#EAF1EE] text-[#154230] font-bold">
                          {suite.statusLabel}
                        </span>
                        {suite.recommended && (
                          <span className="text-[10.5px] px-1.5 py-0.5 rounded bg-[#F7F1E6] text-[#6B5229] font-bold border border-[#D2B887]">
                            اختيارك الحالي الموصى به
                          </span>
                        )}
                      </div>

                      <h4 className="text-[14px] font-bold text-[#101111]">{suite.name}</h4>
                      <div className="text-[11px] text-[#6A7470] mb-2">{suite.subtitle}</div>

                      <div className="space-y-1 text-xs text-[#3A4440] border-t border-[rgba(16,34,28,0.06)] pt-2">
                        <div className="flex items-center gap-1.5">
                          <span>📐 {suite.areaSqm} م²</span>
                          <span>•</span>
                          <span>{suite.bedType}</span>
                        </div>
                        <div className="text-[11px] text-[#6A7470]">🌊 {suite.view}</div>
                      </div>

                      <div className="pt-2 space-y-1">
                        {suite.features.map((f, i) => (
                          <div key={i} className="text-[11px] text-[#3A4440] flex items-center gap-1">
                            <span className="w-1 h-1 rounded-full bg-[#154230]"></span>
                            <span>{f}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-[rgba(16,34,28,0.06)] pt-2.5 flex items-center justify-between">
                      <div>
                        {suite.originalPricePerNightSAR && (
                          <span className="text-xs text-[#6A7470] line-through block">
                            SAR {suite.originalPricePerNightSAR.toLocaleString()}
                          </span>
                        )}
                        <span className="text-base font-bold text-[#101111]">
                          SAR {suite.pricePerNightSAR.toLocaleString()}
                        </span>
                        <span className="text-[11px] text-[#6A7470]"> / ليلة</span>
                      </div>

                      <button
                        type="button"
                        className={`h-8 px-3 rounded-[8px] text-xs font-bold transition-colors ${
                          isSelected
                            ? 'bg-[#154230] text-white'
                            : 'border border-[#CDD3D0] bg-white text-[#3A4440] hover:bg-[#F2F4F3]'
                        }`}
                      >
                        {isSelected ? 'تم التحديد' : 'اختيار'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Card 4: Add-ons & VIP Amenities */}
          <div className="rounded-[18px] bg-white border border-[rgba(16,34,28,0.07)] p-4 space-y-3 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
            <div className="flex items-center justify-between border-b border-[rgba(16,34,28,0.06)] pb-2.5">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#A6824A]" />
                <h3 className="text-[14px] font-bold text-[#101111]">
                  باقات الخدمات المضافة وترقية الرفاهية (Add-ons & VIP Amenities)
                </h3>
              </div>
              <span className="text-xs text-[#A6824A] font-semibold">باقات مخصصة لفئة النزلاء VIP</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {addons.map((addon) => (
                <div
                  key={addon.id}
                  onClick={() => toggleAddon(addon.id)}
                  className={`p-3 rounded-[12px] border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                    addon.selected
                      ? 'bg-[#EAF1EE]/40 border-[#154230] ring-1 ring-[#154230]'
                      : 'bg-white border-[#CDD3D0] hover:bg-[#F2F4F3]'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <input
                      type="checkbox"
                      checked={addon.selected}
                      onChange={() => toggleAddon(addon.id)}
                      className="w-4 h-4 mt-0.5 rounded text-[#154230] accent-[#154230]"
                    />
                    <div>
                      <h4 className="text-[13px] font-bold text-[#101111]">{addon.name}</h4>
                      <p className="text-[11px] text-[#6A7470] leading-tight mt-0.5">
                        {addon.description}
                      </p>
                    </div>
                  </div>

                  <span className="text-xs font-bold text-[#154230] whitespace-nowrap">
                    {formatSAR(addon.priceSAR)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Card 5: Pre-Arrival Operations & Smart Locks */}
          <div className="rounded-[18px] bg-white border border-[rgba(16,34,28,0.07)] p-4 space-y-3 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
            <div className="flex items-center justify-between border-b border-[rgba(16,34,28,0.06)] pb-2.5">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#154230]" />
                <h3 className="text-[14px] font-bold text-[#101111]">
                  تجهيزات الجناح المباشرة (Pre-Arrival Ops)
                </h3>
              </div>
              <span className="text-xs text-[#154230] font-semibold">جاهزية فورية</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-2.5 rounded-[10px] bg-[#F2F4F3] border border-[#CDD3D0] flex items-center justify-between">
                <span className="text-[#6A7470]">القفل الذكي (VingCard RFID):</span>
                <span className="text-[#154230] font-bold">جاهز للتشفير</span>
              </div>
              <div className="p-2.5 rounded-[10px] bg-[#F2F4F3] border border-[#CDD3D0] flex items-center justify-between">
                <span className="text-[#6A7470]">تكييف الجناح التلقائي (IoT):</span>
                <span className="text-[#154230] font-bold">مضبوط على 20°C</span>
              </div>
              <div className="p-2.5 rounded-[10px] bg-[#F2F4F3] border border-[#CDD3D0] flex items-center justify-between">
                <span className="text-[#6A7470]">إشعار الخدمة الفورية (Butler):</span>
                <span className="text-[#154230] font-bold">تم التوجيه للطاقم</span>
              </div>
            </div>
          </div>

          {/* Card 6: Billing & Guarantee Protocol */}
          <div className="rounded-[18px] bg-white border border-[rgba(16,34,28,0.07)] p-4 space-y-3 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
            <div className="flex items-center justify-between border-b border-[rgba(16,34,28,0.06)] pb-2.5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#154230]" />
                <h3 className="text-[14px] font-bold text-[#101111]">
                  الضمان المالي وسياسة الفوترة (Billing & Guarantee Protocol)
                </h3>
              </div>
              <span className="text-xs text-[#154230] font-semibold">بوابة 1 PCI-DSS Level مشفرة</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                {
                  id: 'city_ledger',
                  title: 'حساب آجل معتمد (City Ledger)',
                  desc: 'توجيه الفاتورة لحساب الديوان الملكي المعتمد برقم تعميد رسمي.',
                },
                {
                  id: 'pre_auth',
                  title: 'تفويض بطاقة (Pre-Auth)',
                  desc: 'حجز مالي فوري عبر قارئ البطاقات الذكي أو إدخال يدوي آمن.',
                },
                {
                  id: 'deposit',
                  title: 'سداد مسبق نقدي (Deposit)',
                  desc: 'إيداع مباشر في صندوق الكاشير وإصدار سند قبض فوري.',
                },
              ].map((m) => (
                <div
                  key={m.id}
                  onClick={() => setPaymentProtocol(m.id as any)}
                  className={`p-3 rounded-[12px] border transition-all cursor-pointer ${
                    paymentProtocol === m.id
                      ? 'bg-[#EAF1EE] border-[#154230] ring-1 ring-[#154230]'
                      : 'bg-white border-[#CDD3D0] hover:bg-[#F2F4F3]'
                  }`}
                >
                  <h4 className="text-[13px] font-bold text-[#101111] mb-1">{m.title}</h4>
                  <p className="text-[11px] text-[#6A7470] leading-tight">{m.desc}</p>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-[10px] bg-[#F2F4F3] border border-[#CDD3D0] text-xs">
              <div>
                <span className="text-[#6A7470]">رقم أمر التعميد / الحساب الرئيسي: </span>
                <span className="font-mono font-bold text-[#101111]">CL-ROYAL-2025-098</span>
              </div>
              <div>
                <span className="text-[#6A7470]">سقف الائتمان المصرح للجناح: </span>
                <span className="font-bold text-[#154230]">SAR 100,000</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[#6A7470]">رمز التحقق الضريبي ZATCA: </span>
                <span className="text-[11px] px-2 py-0.5 rounded bg-[#154230] text-white font-bold">
                  ZATCA-QR-VALIDATED
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* LEFT COLUMN (4 Cols): Live Summary Drawer (ملخص الحجز المباشر) */}
        <div className="xl:col-span-4">
          <div className="rounded-[18px] bg-white border border-[rgba(16,34,28,0.07)] p-5 space-y-4 shadow-[0_2px_8px_rgba(0,0,0,0.04)] sticky top-4">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[rgba(16,34,28,0.06)] pb-3">
              <div>
                <h3 className="text-[15px] font-bold text-[#101111]">
                  ملخص الحجز المباشر (Live Summary)
                </h3>
                <span className="text-xs text-[#6A7470]">مستند رسمي معتمد للنظام</span>
              </div>
              <span className="font-mono text-xs font-bold px-2 py-1 rounded bg-[#F2F4F3] border border-[#CDD3D0] text-[#101111]">
                RES-884920
              </span>
            </div>

            {/* Quick Guest info */}
            <div className="text-xs space-y-1.5 border-b border-[rgba(16,34,28,0.06)] pb-3">
              <div className="flex justify-between">
                <span className="text-[#6A7470]">النزيل:</span>
                <span className="font-bold text-[#101111]">سمو الأمير / سعد بن عبد العزيز</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6A7470]">الفئة المختارة:</span>
                <span className="font-semibold text-[#154230]">{selectedSuite.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6A7470]">الفترة الزمنية:</span>
                <span className="font-semibold text-[#101111]">
                  {checkInDate} - {checkOutDate} ({nights} ليالٍ)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6A7470]">الأفراد:</span>
                <span className="font-semibold text-[#101111]">
                  {adults} بالغين، {children} طفل
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6A7470]">برنامج الولاء:</span>
                <span className="font-bold text-[#A6824A]">Black Royal (خصم 15% مطبق)</span>
              </div>
            </div>

            {/* Financial Line items */}
            <div className="space-y-2 text-xs border-b border-[rgba(16,34,28,0.06)] pb-3">
              <div className="text-[#6A7470] font-bold">تفاصيل البنود والخدمات:</div>

              <div className="flex justify-between">
                <span>إقامة الجناح ({nights} ليالٍ × {selectedSuite.pricePerNightSAR.toLocaleString()})</span>
                <span className="font-semibold text-[#101111]">
                  {formatSAR(breakdown.roomSubtotalSAR)}
                </span>
              </div>

              {addons
                .filter((a) => a.selected)
                .map((a) => (
                  <div key={a.id} className="flex justify-between text-[#3A4440]">
                    <span className="truncate max-w-[200px]">{a.name}</span>
                    <span className="font-semibold text-[#101111]">{formatSAR(a.priceSAR)}</span>
                  </div>
                ))}

              <div className="pt-2 border-t border-[rgba(16,34,28,0.04)] flex justify-between">
                <span className="text-[#6A7470]">المجموع قبل الضرائب:</span>
                <span className="font-bold text-[#101111]">
                  {formatSAR(breakdown.taxableBaseSAR)}
                </span>
              </div>

              <div className="flex justify-between text-[#6A7470]">
                <span>ضريبة القيمة المضافة (15% VAT):</span>
                <span>{formatSAR(breakdown.vatAmountSAR)}</span>
              </div>

              <div className="flex justify-between text-[#6A7470]">
                <span>رسوم البلدية والإشغال السياحي (5%):</span>
                <span>{formatSAR(breakdown.municipalTaxAmountSAR)}</span>
              </div>

              {breakdown.discountAmountSAR > 0 && (
                <div className="flex justify-between text-[#154230] font-bold">
                  <span>خصم عضوية Black Diamond:</span>
                  <span>-{formatSAR(breakdown.discountAmountSAR)}</span>
                </div>
              )}
            </div>

            {/* Grand Total Box */}
            <div className="p-3.5 rounded-[12px] bg-[#F2F4F3] border border-[#CDD3D0] space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#101111]">المبلغ الإجمالي المستحق:</span>
                <span className="text-[10.5px] px-2 py-0.5 rounded bg-[#EAF1EE] text-[#154230] font-semibold">
                  شامل كافة الضرائب
                </span>
              </div>

              <div className="text-2xl font-bold text-[#154230] font-mono">
                {formatSAR(Math.round(breakdown.grandTotalSAR))}
              </div>

              <div className="text-xs text-[#6A7470] flex items-center justify-between">
                <span>ما يعادل بالدولار:</span>
                <span className="font-semibold text-[#101111]">
                  {formatUSD(breakdown.grandTotalUSD)}
                </span>
              </div>
              <div className="text-[10.5px] text-[#A6824A] font-medium pt-1">
                تسوية فورية عبر City Ledger المعتمد
              </div>
            </div>

            {/* Confirmation Button */}
            <button
              type="button"
              onClick={handleConfirmReservation}
              disabled={bookingConfirmed}
              className="w-full h-11 px-4 rounded-[10px] bg-[#154230] hover:bg-[#1B5640] text-white text-[13.5px] font-bold flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer active:scale-95 disabled:opacity-80"
            >
              {bookingConfirmed ? (
                <>
                  <Check className="w-5 h-5 text-white" />
                  <span>تم تأكيد الحجز وإصدار السند بنجاح!</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-5 h-5 text-white" />
                  <span>تأكيد الحجز وإصدار السند الذهبي</span>
                </>
              )}
            </button>

            {/* Print & Share actions */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                className="h-8 rounded-[8px] border border-[#CDD3D0] bg-white text-[#3A4440] hover:bg-[#F2F4F3] flex items-center justify-center gap-1.5 transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>طباعة قسيمة التسجيل</span>
              </button>
              <button
                type="button"
                className="h-8 rounded-[8px] border border-[#CDD3D0] bg-white text-[#3A4440] hover:bg-[#F2F4F3] flex items-center justify-center gap-1.5 transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>إرسال عبر الواتساب</span>
              </button>
            </div>

            <div className="pt-2 text-center text-[10.5px] text-[#6A7470] border-t border-[rgba(16,34,28,0.06)]">
              KSA Tax Gateway • WebSocket Sync: 12ms (Zero-Latency 2.0)
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
