import React, { useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  Crown,
  CheckCircle2,
  DollarSign,
  TrendingUp,
  Percent,
  BedDouble,
  Utensils,
  Car,
  Clock,
  Zap,
  ShieldCheck,
  QrCode,
  UserCheck,
} from 'lucide-react';
import { formatSAR } from '../../utils/pmsCalculations';

interface UpsellUpgradeViewProps {
  onBackToCommand: () => void;
  onApplyUpgrade: (upgradeData: any) => void;
}

export const UpsellUpgradeView: React.FC<UpsellUpgradeViewProps> = ({
  onBackToCommand,
  onApplyUpgrade,
}) => {
  const [selectedSuite, setSelectedSuite] = useState<'401' | '402'>('401');
  const [selectedAddOns, setSelectedAddOns] = useState<{ [key: string]: boolean }>({
    terraceDinner: true,
    lateCheckout: true,
    guerlainSpa: false,
    helipadTransfer: false,
  });
  const [isApplying, setIsApplying] = useState(false);
  const [isDone, setIsDone] = useState(false);

  // Calculations
  const suiteDiffSAR = selectedSuite === '401' ? 3250.0 : 7000.0;
  let addOnsTotalSAR = 0;
  if (selectedAddOns.terraceDinner) addOnsTotalSAR += 850.0;
  if (selectedAddOns.lateCheckout) addOnsTotalSAR += 400.0;
  if (selectedAddOns.guerlainSpa) addOnsTotalSAR += 1200.0;
  if (selectedAddOns.helipadTransfer) addOnsTotalSAR += 1500.0;

  const totalExpansionSAR = suiteDiffSAR + addOnsTotalSAR;
  const staffCommissionSAR = totalExpansionSAR * 0.05; // 5% incentive
  const vatAmountSAR = (totalExpansionSAR * 0.15) / 1.15;

  const handleApply = () => {
    setIsApplying(true);
    setTimeout(() => {
      setIsApplying(false);
      setIsDone(true);
      setTimeout(() => {
        onApplyUpgrade({
          suite: selectedSuite,
          totalSAR: totalExpansionSAR,
          commissionSAR: staffCommissionSAR,
        });
      }, 1000);
    }, 900);
  };

  return (
    <div className="flex-1 overflow-y-auto p-5 space-y-4 select-none bg-[#F2F4F3]" style={{ direction: 'rtl' }}>
      {/* Top Banner matching screen_ece91f9f.png */}
      <div className="bg-white rounded-[18px] p-4 border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToCommand}
              className="w-8 h-8 rounded-[10px] border border-[#CDD3D0] hover:bg-[#F2F4F3] flex items-center justify-center text-[#3A4440] transition-colors"
              title="الرجوع لمركز العمليات"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#101111] text-white">
                UI-007
              </span>
              <span className="text-xs text-[#6A7470]">
                مكتب الاستقبال التنفيذي &gt; محرك البيع الإضافي وترقية الأجنحة &gt; Upsell &amp; Upgrade Terminal
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-full bg-[#EAF1EE] text-[#154230] font-semibold border border-[#154230]/20 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#154230] animate-pulse"></span>
              <span>خوارزمية الذكاء الاصطناعي متصلة ومحدثة فورياً (v4.9)</span>
            </span>
          </div>
        </div>

        {/* Guest Profile Bar */}
        <div className="p-4 rounded-[14px] bg-[#10221C] text-white flex flex-wrap items-center justify-between gap-4 border border-[rgba(166,130,74,0.3)]">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-[12px] bg-[#163027] border border-[#A6824A]/40 flex items-center justify-center font-bold text-xl text-[#A6824A]">
              ف
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">البارون فريدريك فون شتاين</h3>
                <span className="text-[10px] px-2 py-0.5 rounded bg-[#A6824A] text-white font-semibold">
                  عضوية نادي الفخامة Grand Royal #9842
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-[rgba(255,255,255,0.1)] text-[#CDD3D0]">
                  VIP-Tier 1
                </span>
              </div>
              <div className="text-xs text-[#CDD3D0] flex items-center gap-3 mt-1">
                <span>رقم الحجز: RES-9930</span>
                <span>•</span>
                <span>الزيارة الثامنة للمنتجع</span>
                <span>•</span>
                <span className="text-[#A6824A] font-semibold">معدل إنفاق استثنائي RevPAG: +320%</span>
              </div>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="flex items-center gap-3 text-xs">
            <div className="p-2 rounded-[10px] bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.1)] text-center">
              <span className="text-[10px] text-[#98A19D] block">الغرفة الحالية</span>
              <span className="font-bold text-white">غرفة 201</span>
              <span className="text-[9.5px] text-[#CDD3D0] block">Heritage King Courtyard</span>
            </div>
            <div className="p-2 rounded-[10px] bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.1)] text-center">
              <span className="text-[10px] text-[#98A19D] block">مدة الإقامة المتبقية</span>
              <span className="font-bold text-white">5 ليالٍ</span>
              <span className="text-[9.5px] text-[#CDD3D0] block">مؤكد حتى 29 أكتوبر</span>
            </div>
            <div className="p-2 rounded-[10px] bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.1)] text-center">
              <span className="text-[10px] text-[#98A19D] block">حالة التسجيل</span>
              <span className="font-bold text-[#EAF1EE]">Checked-In</span>
              <span className="text-[9.5px] text-[#CDD3D0] block">تم الاستلام 13:10</span>
            </div>
            <div className="p-2.5 rounded-[10px] bg-[#154230] border border-[#154230]/40 text-center text-white">
              <span className="text-[10px] text-[#EAF1EE] block">احتمالية قبول الترقية (AI Propensity)</span>
              <span className="font-bold font-mono text-sm text-[#A6824A]">94% High</span>
              <span className="text-[9.5px] text-[#EAF1EE] block">توصية فورية</span>
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Suite Upgrade Matrix matching screenshot */}
      <div className="bg-white rounded-[18px] p-5 border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] space-y-4">
        <div className="flex items-center justify-between border-b border-[rgba(16,34,28,0.06)] pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#A6824A]" />
            <h3 className="text-sm font-bold text-[#101111]">
              لوحة توصيات ترقية الأجنحة المتاحة لحظياً (Dynamic Suite Upgrade Matrix)
            </h3>
          </div>
          <span className="text-xs text-[#154230] font-semibold bg-[#EAF1EE] px-2.5 py-0.5 rounded-full border border-[#154230]/20">
            2 أجنحة متاحة شاغرة فوراً ومجهزة للضيافة
          </span>
        </div>

        {/* 2 Upgrade Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Card 1: Diplomatic Suite 401 */}
          <div
            onClick={() => setSelectedSuite('401')}
            className={`p-4 rounded-[14px] border-2 transition-all cursor-pointer relative space-y-3 ${
              selectedSuite === '401'
                ? 'border-[#154230] bg-[#FAFCFB] shadow-md'
                : 'border-[#CDD3D0] bg-white hover:border-[#98A19D]'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#EAF1EE] text-[#154230] border border-[#154230]/20">
                  جاهز للتسليم (Clean &amp; Inspected)
                </span>
                <h4 className="text-base font-bold text-[#101111] mt-1">
                  الجناح الرئاسي الدبلوماسي (401 Diplomatic Suite)
                </h4>
                <p className="text-xs text-[#6A7470]">
                  الدور الرابع • مساحة 110 م² • صالون استقبال رسمي
                </p>
              </div>
              <span className="text-xs font-bold text-[#154230] bg-[#EAF1EE] px-2 py-1 rounded">
                خصم الذكاء الاصطناعي الحصري -20%
              </span>
            </div>

            {/* Pricing */}
            <div className="p-3 rounded-[10px] bg-[#F2F4F3] flex justify-between items-center">
              <div>
                <span className="text-[10.5px] text-[#6A7470] block">فرق السعر لليلة الواحدة</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-lg font-bold font-mono text-[#154230]">+650 ر.س / ليلة</span>
                  <span className="text-xs text-[#98A19D] line-through font-mono">812.50 ر.س</span>
                </div>
              </div>
              <div className="text-left">
                <span className="text-[10.5px] text-[#6A7470] block">إجمالي الفارق لـ 5 ليالٍ</span>
                <span className="text-base font-bold font-mono text-[#101111]">+3,250 ر.س</span>
              </div>
            </div>

            {/* Features */}
            <div className="space-y-1.5 text-xs text-[#3A4440]">
              <span className="text-[10.5px] font-semibold text-[#6A7470] block">المزايا الاستثنائية المشمولة:</span>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#154230]" />
                <span>دخول مجاني لصالة كبار الشخصيات (Executive Lounge Access)</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#154230]" />
                <span>خدمة الخادم الشخصي المخصص 24/7 (Butler Service)</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#154230]" />
                <span>إفطار ملكي كامل يُقدم داخل الجناح يومياً</span>
              </div>
            </div>

            <button
              type="button"
              className={`w-full h-9 rounded-[8px] font-bold text-xs transition-colors flex items-center justify-center gap-1.5 ${
                selectedSuite === '401'
                  ? 'bg-[#154230] text-white'
                  : 'border border-[#CDD3D0] text-[#3A4440]'
              }`}
            >
              <span>{selectedSuite === '401' ? '✓ تم اختيار هذه الترقية' : 'اختيار هذه الترقية'}</span>
            </button>
          </div>

          {/* Card 2: Royal Horizon Suite 402 */}
          <div
            onClick={() => setSelectedSuite('402')}
            className={`p-4 rounded-[14px] border-2 transition-all cursor-pointer relative space-y-3 ${
              selectedSuite === '402'
                ? 'border-[#154230] bg-[#FAFCFB] shadow-md'
                : 'border-[#CDD3D0] bg-white hover:border-[#98A19D]'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#F7F1E6] text-[#6B5229] border border-[#D2B887]">
                  قمة الفخامة الملكية (Ultra Luxury Tier)
                </span>
                <h4 className="text-base font-bold text-[#101111] mt-1">
                  جناح الأفق الملكي البانورامي (Royal Horizon Suite 402)
                </h4>
                <p className="text-xs text-[#6A7470]">
                  الدور الرابع • مساحة 165 م² • تراس خاص مفتوح
                </p>
              </div>
              <span className="text-xs font-bold text-[#6B5229] bg-[#F7F1E6] px-2 py-1 rounded border border-[#D2B887]">
                جاهز مع باقة ترحيب مجهزة
              </span>
            </div>

            {/* Pricing */}
            <div className="p-3 rounded-[10px] bg-[#F2F4F3] flex justify-between items-center">
              <div>
                <span className="text-[10.5px] text-[#6A7470] block">فرق السعر لليلة الواحدة</span>
                <span className="text-lg font-bold font-mono text-[#154230]">+1,400 ر.س / ليلة</span>
              </div>
              <div className="text-left">
                <span className="text-[10.5px] text-[#6A7470] block">إجمالي الفارق لـ 5 ليالٍ</span>
                <span className="text-base font-bold font-mono text-[#101111]">+7,000 ر.س</span>
              </div>
            </div>

            {/* Features */}
            <div className="space-y-1.5 text-xs text-[#3A4440]">
              <span className="text-[10.5px] font-semibold text-[#6A7470] block">المزايا الاستثنائية المشمولة:</span>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#154230]" />
                <span>إطلالة بحرية بانورامية كاملة 360° على الساحل والحدائق</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#154230]" />
                <span>جاكوزي خاص رخامي ومسبح مائي مدفأ بالتراس</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#154230]" />
                <span>نقل فاخر ليموزين رولز رويس (Rolls-Royce Phantom Chauffeur)</span>
              </div>
            </div>

            <button
              type="button"
              className={`w-full h-9 rounded-[8px] font-bold text-xs transition-colors flex items-center justify-center gap-1.5 ${
                selectedSuite === '402'
                  ? 'bg-[#154230] text-white'
                  : 'border border-[#CDD3D0] text-[#3A4440]'
              }`}
            >
              <span>{selectedSuite === '402' ? '✓ تم اختيار هذه الترقية' : 'اختيار هذه الترقية'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Luxury Add-on Experience Marketplace */}
      <div className="bg-white rounded-[18px] p-5 border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] space-y-3">
        <div className="flex items-center justify-between border-b border-[rgba(16,34,28,0.06)] pb-3">
          <div className="flex items-center gap-2">
            <Crown className="w-4 h-4 text-[#A6824A]" />
            <h3 className="text-sm font-bold text-[#101111]">
              سوق التجارب والخدمات الفاخرة الإضافية (Luxury Add-on Experience Marketplace)
            </h3>
          </div>
          <span className="text-xs text-[#6A7470]">خدمات مخصصة تُضاف وتُتزامن مع فاتورة النزيل فوراً</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {/* Add-on 1: Terrace Dinner */}
          <label className="p-3.5 rounded-[12px] border border-[#CDD3D0] bg-[#F2F4F3] flex flex-col justify-between space-y-2 cursor-pointer hover:border-[#154230] transition-colors">
            <div className="flex items-start justify-between">
              <span className="font-bold text-[#101111]">باقة العشاء الخاص الملكي في التراس</span>
              <input
                type="checkbox"
                checked={selectedAddOns.terraceDinner}
                onChange={(e) => setSelectedAddOns({ ...selectedAddOns, terraceDinner: e.target.checked })}
                className="w-4 h-4 accent-[#154230]"
              />
            </div>
            <p className="text-[10.5px] text-[#6A7470]">Private Terrace Dining (شامل الشموع والخدمة الخاصة)</p>
            <span className="text-sm font-bold font-mono text-[#154230]">850 ر.س</span>
          </label>

          {/* Add-on 2: Guerlain Spa */}
          <label className="p-3.5 rounded-[12px] border border-[#CDD3D0] bg-[#F2F4F3] flex flex-col justify-between space-y-2 cursor-pointer hover:border-[#154230] transition-colors">
            <div className="flex items-start justify-between">
              <span className="font-bold text-[#101111]">باقة سبا الاسترخاء الشامل للنزيل</span>
              <input
                type="checkbox"
                checked={selectedAddOns.guerlainSpa}
                onChange={(e) => setSelectedAddOns({ ...selectedAddOns, guerlainSpa: e.target.checked })}
                className="w-4 h-4 accent-[#154230]"
              />
            </div>
            <p className="text-[10.5px] text-[#6A7470]">Guerlain Imperial Spa Journey (جلسة 90 دقيقة)</p>
            <span className="text-sm font-bold font-mono text-[#154230]">1,200 ر.س</span>
          </label>

          {/* Add-on 3: Guaranteed Late Check-Out */}
          <label className="p-3.5 rounded-[12px] border border-[#CDD3D0] bg-[#F2F4F3] flex flex-col justify-between space-y-2 cursor-pointer hover:border-[#154230] transition-colors">
            <div className="flex items-start justify-between">
              <span className="font-bold text-[#101111]">الخروج المتأخر المضمون حتى 18:00</span>
              <input
                type="checkbox"
                checked={selectedAddOns.lateCheckout}
                onChange={(e) => setSelectedAddOns({ ...selectedAddOns, lateCheckout: e.target.checked })}
                className="w-4 h-4 accent-[#154230]"
              />
            </div>
            <p className="text-[10.5px] text-[#6A7470]">Guaranteed Late Check-Out (تأكيد تلقائي بنظام المفاتيح)</p>
            <span className="text-sm font-bold font-mono text-[#154230]">400 ر.س</span>
          </label>

          {/* Add-on 4: Helipad Transfer */}
          <label className="p-3.5 rounded-[12px] border border-[#CDD3D0] bg-[#F2F4F3] flex flex-col justify-between space-y-2 cursor-pointer hover:border-[#154230] transition-colors">
            <div className="flex items-start justify-between">
              <span className="font-bold text-[#101111]">حزمة الاستقبال من مهبط الطائرات والمطار</span>
              <input
                type="checkbox"
                checked={selectedAddOns.helipadTransfer}
                onChange={(e) => setSelectedAddOns({ ...selectedAddOns, helipadTransfer: e.target.checked })}
                className="w-4 h-4 accent-[#154230]"
              />
            </div>
            <p className="text-[10.5px] text-[#6A7470]">Helipad / VIP Airport Fast-track Transfer</p>
            <span className="text-sm font-bold font-mono text-[#154230]">1,500 ر.س</span>
          </label>
        </div>
      </div>

      {/* RevPAG Engine: Revenue Calculator & Staff Incentive matching screenshot */}
      <div className="bg-white rounded-[18px] p-5 border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] space-y-4">
        <div className="flex items-center justify-between border-b border-[rgba(16,34,28,0.06)] pb-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#154230]" />
            <h3 className="text-sm font-bold text-[#101111]">
              حاسبة الأرباح وعمولة الموظف (RevPAG Engine)
            </h3>
          </div>
          <span className="text-xs text-[#6A7470]">تحديث فوري للرصيد والمكافأة</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Summary: Detail rows */}
          <div className="lg:col-span-6 space-y-2 text-xs">
            <span className="text-[10.5px] font-semibold text-[#6A7470] block">
              تفصيل الترقية التراكمي المباشر:
            </span>
            <div className="space-y-1.5 p-3 rounded-[12px] bg-[#F2F4F3]">
              <div className="flex justify-between font-mono">
                <span>ترقية الجناح {selectedSuite === '401' ? 'الدبلوماسي 401 (5 ليالٍ × 650)' : 'الأفق 402 (5 ليالٍ × 1,400)'}</span>
                <span className="font-bold text-[#101111]">+{suiteDiffSAR.toFixed(2)} ر.س</span>
              </div>
              {selectedAddOns.terraceDinner && (
                <div className="flex justify-between font-mono">
                  <span>العشاء الخاص في التراس (Chef Terrace)</span>
                  <span className="font-bold text-[#101111]">+850.00 ر.س</span>
                </div>
              )}
              {selectedAddOns.lateCheckout && (
                <div className="flex justify-between font-mono">
                  <span>الخروج المتأخر المضمون (حتى 18:00)</span>
                  <span className="font-bold text-[#101111]">+400.00 ر.س</span>
                </div>
              )}
              {selectedAddOns.guerlainSpa && (
                <div className="flex justify-between font-mono">
                  <span>جلسة سبا Guerlain الإمبراطورية</span>
                  <span className="font-bold text-[#101111]">+1,200.00 ر.س</span>
                </div>
              )}
              {selectedAddOns.helipadTransfer && (
                <div className="flex justify-between font-mono">
                  <span>حزمة مهبط الطائرات والمطار</span>
                  <span className="font-bold text-[#101111]">+1,500.00 ر.س</span>
                </div>
              )}
              <div className="flex justify-between font-mono text-[#6A7470] pt-1 border-t border-[rgba(16,34,28,0.06)]">
                <span>ضريبة القيمة المضافة ZATCA (مشمولة 15%)</span>
                <span>+{vatAmountSAR.toFixed(2)} ر.س</span>
              </div>
            </div>
          </div>

          {/* Right Summary: Big Cards for Total & Commission */}
          <div className="lg:col-span-6 grid grid-cols-2 gap-3 text-xs">
            {/* Total RevPAG Card */}
            <div className="p-4 rounded-[14px] bg-[#EAF1EE] border border-[#154230]/30 flex flex-col justify-between">
              <span className="text-[11px] text-[#154230] font-semibold">
                الزيادة الصافية في إيراد النزيل الكلي (RevPAG Expansion):
              </span>
              <div className="my-2">
                <span className="text-2xl font-bold font-mono text-[#154230]">
                  +{totalExpansionSAR.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
                <span className="text-xs text-[#154230] mr-1 block">ريال سعودي (SAR)</span>
              </div>
              <span className="text-[10px] text-[#3A4440]">تضاف مباشرة لكشف حساب الحجز</span>
            </div>

            {/* Staff Incentive Card */}
            <div className="p-4 rounded-[14px] bg-[#F7F1E6] border border-[#D2B887] flex flex-col justify-between">
              <div className="flex items-center gap-1.5 text-[#6B5229] font-semibold">
                <DollarSign className="w-4 h-4 text-[#A6824A]" />
                <span className="text-[11px]">عمولة موظف الاستقبال المباشرة (5% Incentive):</span>
              </div>
              <div className="my-2">
                <span className="text-2xl font-bold font-mono text-[#6B5229]">
                  +{staffCommissionSAR.toFixed(2)}
                </span>
                <span className="text-xs text-[#6B5229] mr-1 block">ر.س (فوري)</span>
              </div>
              <div className="flex items-center justify-between text-[10px] text-[#6B5229]">
                <span>معتمد بروتوكولياً</span>
                <span className="font-mono">كود المشغل: OP-6819 (أنت)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Big Apply CTA Button */}
        <button
          type="button"
          onClick={handleApply}
          disabled={isApplying || isDone}
          className="w-full h-12 rounded-[10px] bg-[#154230] hover:bg-[#1B5640] text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-98"
        >
          <Sparkles className="w-5 h-5 text-[#A6824A]" />
          <span>
            {isApplying
              ? 'جاري تطبيق الترقية ومزامنة الفاتورة...'
              : isDone
              ? '✓ تم تطبيق الترقية بنجاح ومزامنة الفاتورة'
              : 'تطبيق الترقية وتحديث الفاتورة فوراً بنقرة واحدة (Apply Instant Upgrade & Sync Folio)'}
          </span>
        </button>

        {/* Peripherals Status Bar */}
        <div className="flex items-center justify-between pt-2 border-t border-[rgba(16,34,28,0.06)] text-xs text-[#6A7470]">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-[#154230] font-medium">
              <span className="w-2 h-2 rounded-full bg-[#154230]"></span> ترميز المفتاح (Encoder Ready)
            </span>
            <span className="flex items-center gap-1.5 text-[#154230] font-medium">
              <span className="w-2 h-2 rounded-full bg-[#154230]"></span> فاتورة ZATCA QR In-Sync
            </span>
            <span className="flex items-center gap-1.5 text-[#154230] font-medium">
              <span className="w-2 h-2 rounded-full bg-[#154230]"></span> إشعار الخادم (Butler Pinged)
            </span>
          </div>
          <span className="text-[10.5px]">جاهز للإصدار الفوري</span>
        </div>
      </div>
    </div>
  );
};
