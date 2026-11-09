import React, { useState } from 'react';
import {
  LogOut,
  ShieldCheck,
  CreditCard,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Printer,
  Smartphone,
  DoorOpen,
  ArrowRight,
  Receipt,
  Download,
  Share2,
  Lock,
  Sparkles,
  Wifi,
  Building,
} from 'lucide-react';

import { formatSAR } from '../../utils/pmsCalculations';

interface ExpressDepartureViewProps {
  onBackToCommand: () => void;
  onDepartureComplete: (resId?: string) => void;
}

export const ExpressDepartureView: React.FC<ExpressDepartureViewProps> = ({
  onBackToCommand,
  onDepartureComplete,
}) => {
  const [settlementMethod, setSettlementMethod] = useState<'pre_auth' | 'pos_terminal' | 'city_ledger'>('pre_auth');
  const [sendWhatsApp, setSendWhatsApp] = useState(true);
  const [sendEmail, setSendEmail] = useState(true);
  const [printThermal, setPrintThermal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const totalChargesSAR = 14850.0;
  const preAuthSAR = 18000.0;
  const refundSAR = 3150.0;

  const handleFinalDeparture = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setIsDone(true);
      setTimeout(() => {
        onDepartureComplete('RES-9801');
      }, 1200);
    }, 1000);
  };

  return (
    <div className="flex-1 overflow-y-auto p-5 space-y-4 select-none bg-[#F2F4F3]" style={{ direction: 'rtl' }}>
      {/* Top Banner matching screen_f174aa83.png */}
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
                UI-006 : EXPRESS DEPARTURE
              </span>
              <h2 className="text-base font-bold text-[#101111]">
                إدارة إجراءات المغادرة وتسوية الحسابات الشاملة (Settlement Terminal)
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="px-2.5 py-1 rounded-full bg-[#EAF1EE] text-[#154230] font-semibold border border-[#154230]/20 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#154230] animate-pulse"></span>
              <span>قناة اتصال حية مشفرة 256-bit</span>
            </span>
          </div>
        </div>

        {/* Guest Profile Strip */}
        <div className="p-4 rounded-[14px] bg-[#10221C] text-white flex flex-wrap items-center justify-between gap-4 border border-[rgba(166,130,74,0.3)]">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-[12px] bg-[#163027] border border-[#A6824A]/40 flex items-center justify-center font-bold text-xl text-[#A6824A]">
              ط
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">
                  سعادة الدكتور طارق عبد المحسن الراجحي
                </h3>
                <span className="text-[10px] px-2 py-0.5 rounded bg-[#A6824A] text-white font-semibold">
                  عضوية ديوان النخبة الملكية DX-9902#
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-[rgba(255,255,255,0.1)] text-[#CDD3D0]">
                  VIP TIER 1
                </span>
              </div>
              <div className="text-xs text-[#CDD3D0] flex items-center gap-3 mt-1">
                <span>الجناح الدبلوماسي 301 (The Royal Diplomatic Suite)</span>
                <span>•</span>
                <span>الوصول: 14 أكتوبر (4 ليالي)</span>
                <span>•</span>
                <span className="font-mono text-[#A6824A]">RES-9801</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <div className="p-2 rounded-[10px] bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.1)] text-center">
              <span className="text-[10px] text-[#98A19D] block">وقت المغادرة القياسي</span>
              <span className="font-bold text-white font-mono">12:00 م</span>
              <span className="text-[9.5px] text-[#CDD3D0] block">توقيت مكة المكرمة</span>
            </div>
            <div className="p-2 rounded-[10px] bg-[#154230] border border-[#154230]/40 text-center text-white">
              <span className="text-[10px] text-[#EAF1EE] block">تأكيد الخروج المتأخر المعتمد</span>
              <span className="font-bold font-mono text-sm">14:00 (Late C/O)</span>
              <span className="text-[9.5px] text-[#A6824A] font-semibold block">Complimentary Approved</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main 2-Column Split: Clearances & Fiscal Reconciliation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Right 7 Cols: Real-Time Department Clearances & IoT Audit */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-[18px] p-5 border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] space-y-4">
            <div className="flex items-center justify-between border-b border-[rgba(16,34,28,0.06)] pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#154230]" />
                <h3 className="text-sm font-bold text-[#101111]">
                  فحص السلامة وإخلاء الطرف الشامل اللحظي (Automated Department Clearances)
                </h3>
              </div>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#EAF1EE] text-[#154230] font-bold border border-[#154230]/20 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#154230]"></span>
                <span>مكتمل بنسبة 100%</span>
              </span>
            </div>

            {/* 4 Automated IoT Audit Boxes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {/* Box 1: BarTech Smart Minibar */}
              <div className="p-3.5 rounded-[14px] bg-[#F2F4F3] border border-[#CDD3D0] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#101111] flex items-center gap-1.5">
                    <span>الميني بار الذكي الموزون</span>
                  </span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#EAF1EE] text-[#154230] font-semibold">
                    Auto-Sensors Active
                  </span>
                </div>
                <p className="text-[11px] text-[#6A7470]">
                  حساسات الوزن في BarTech IoT رصدت سحب استهلاك مؤكد:
                </p>
                <div className="space-y-1 bg-white p-2 rounded-[8px] border border-[rgba(16,34,28,0.06)]">
                  <div className="flex justify-between font-mono text-[11.5px]">
                    <span>2x مياه إيفيان زجاجية 750 مل</span>
                    <span className="font-bold text-[#101111]">70.00 ر.س</span>
                  </div>
                  <div className="flex justify-between font-mono text-[11.5px]">
                    <span>1x علبة شوكولاتة باتشي ديلوكس</span>
                    <span className="font-bold text-[#101111]">145.00 ر.س</span>
                  </div>
                </div>
                <div className="flex items-center justify-between text-[10.5px] text-[#154230] pt-1">
                  <span>تم ترحيل 215.00 ر.س آلياً لكشف الحساب</span>
                  <span className="font-mono text-[#6A7470]">11:42:09</span>
                </div>
              </div>

              {/* Box 2: Salto Key Disabling */}
              <div className="p-3.5 rounded-[14px] bg-[#F2F4F3] border border-[#CDD3D0] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#101111]">تسليم المفاتيح الذكية</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#EAF1EE] text-[#154230] font-semibold">
                    Salto IoT Sync
                  </span>
                </div>
                <p className="text-[11px] text-[#6A7470]">
                  تأكيد إبطال التشفير الرقمي والفيزيائي للبطاقات:
                </p>
                <div className="space-y-1 bg-white p-2 rounded-[8px] border border-[rgba(16,34,28,0.06)] text-[11px]">
                  <div className="flex justify-between text-[#154230]">
                    <span>RFID Master Keycard #01</span>
                    <span className="font-semibold">تم التعطيل آلياً</span>
                  </div>
                  <div className="flex justify-between text-[#154230]">
                    <span>Apple Wallet Digital Key #02</span>
                    <span className="font-semibold">تم إلغاء التفعيل</span>
                  </div>
                </div>
                <div className="flex items-center justify-between text-[10.5px] text-[#154230] pt-1 font-semibold">
                  <span>البطاقات الفيزيائية مسترجعة بالكامل</span>
                  <span className="font-mono">2 / 2 مفتاح</span>
                </div>
              </div>

              {/* Box 3: Housekeeping Safe Clearance */}
              <div className="p-3.5 rounded-[14px] bg-[#F2F4F3] border border-[#CDD3D0] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#101111]">تفتيش الغرف السريع</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#F7F1E6] text-[#6B5229] font-semibold border border-[#D2B887]">
                    Ready for Inspection
                  </span>
                </div>
                <p className="text-[11px] text-[#6A7470]">
                  ربط نظام الإشراف الداخلي (Housekeeping Express):
                </p>
                <div className="p-2 rounded-[8px] bg-white border border-[rgba(16,34,28,0.06)] text-[11px] space-y-1">
                  <div className="flex items-center justify-between">
                    <span>إرسال إشعار فوري لمشرف الطابق:</span>
                    <span className="font-bold text-[#101111]">الطابق 3 - مريم خان</span>
                  </div>
                  <div className="flex items-center justify-between text-[#154230]">
                    <span>مقتنيات النزيل في الخزنة الإلكترونية:</span>
                    <span className="font-semibold">تم تفريغها وإغلاقها</span>
                  </div>
                </div>
              </div>

              {/* Box 4: Open POS Checks */}
              <div className="p-3.5 rounded-[14px] bg-[#F2F4F3] border border-[#CDD3D0] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#101111]">فحص منافذ البيع العالقة</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#EAF1EE] text-[#154230] font-semibold">
                    Open POS Checks (0)
                  </span>
                </div>
                <p className="text-[11px] text-[#6A7470]">
                  فحص الربط الحي مع Micros Symphony و SpaSoft:
                </p>
                <div className="p-2 rounded-[8px] bg-white border border-[rgba(16,34,28,0.06)] text-[11px] space-y-1">
                  <div className="text-[#154230] flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>لا توجد طلبات معلقة أو فواتير مفتوحة</span>
                  </div>
                  <span className="text-[10px] text-[#6A7470] block">
                    مطعم قصر النخيل، النادي الصحي، وخدمة الغرف مغلقة بنجاح
                  </span>
                </div>
                <div className="flex items-center justify-between text-[10.5px] text-[#154230] pt-1 font-semibold">
                  <span>المصادقة المحاسبية للمنافذ</span>
                  <span>معتمد بنجاح 100%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Folio Ledger #1 Transactions Table */}
          <div className="bg-white rounded-[18px] p-5 border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] space-y-3">
            <div className="flex items-center justify-between border-b border-[rgba(16,34,28,0.06)] pb-3">
              <div className="flex items-center gap-2">
                <Receipt className="w-4 h-4 text-[#154230]" />
                <h3 className="text-sm font-bold text-[#101111]">
                  ملخص البنود المعتمدة في كشف الحساب النهائي (Folio Ledger #1)
                </h3>
              </div>
              <span className="text-xs text-[#154230] font-semibold">عرض التفاصيل الكاملة</span>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="p-2.5 rounded-[10px] bg-[#F2F4F3] flex justify-between items-center">
                <div>
                  <span className="font-bold text-[#101111] block">إقامة الجناح الدبلوماسي 301 (4 ليالٍ)</span>
                  <span className="text-[10px] text-[#6A7470] font-mono">14-18 أكتوبر 2024 • Room Charge</span>
                </div>
                <span className="font-bold font-mono text-[#101111]">12,800.00 ر.س</span>
              </div>
              <div className="p-2.5 rounded-[10px] bg-[#F2F4F3] flex justify-between items-center">
                <div>
                  <span className="font-bold text-[#101111] block">خدمة الغرف وعشاء قصر النخيل الملكي</span>
                  <span className="text-[10px] text-[#6A7470] font-mono">16 أكتوبر • In-Room Dining</span>
                </div>
                <span className="font-bold font-mono text-[#101111]">1,835.00 ر.س</span>
              </div>
              <div className="p-2.5 rounded-[10px] bg-[#F2F4F3] flex justify-between items-center">
                <div>
                  <span className="font-bold text-[#101111] block">استهلاك الميني بار الذكي الموزون (BarTech)</span>
                  <span className="text-[10px] text-[#6A7470] font-mono">اليوم • Auto-Sensor Verified</span>
                </div>
                <span className="font-bold font-mono text-[#101111]">215.00 ر.س</span>
              </div>
            </div>
          </div>
        </div>

        {/* Left 5 Cols: Fiscal Reconciliation & Final Action */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-[18px] p-5 border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] space-y-4">
            <div className="flex items-center justify-between border-b border-[rgba(16,34,28,0.06)] pb-3">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-[#154230]" />
                <h3 className="text-sm font-bold text-[#101111]">
                  المحطة المالية لتسوية الحساب النهائي (Fiscal Reconciliation)
                </h3>
              </div>
            </div>

            {/* Reconciliation KPI Figures */}
            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-[12px] bg-[#F2F4F3] flex justify-between items-center">
                <div>
                  <span className="text-[#6A7470] block">إجمالي الرسوم المستحقة:</span>
                  <span className="text-[10px] text-[#98A19D]">شامل 15% ضريبة القيمة المضافة ورسوم البلدية</span>
                </div>
                <span className="text-base font-bold font-mono text-[#101111]">
                  14,850.00 ر.س
                </span>
              </div>

              <div className="p-3 rounded-[12px] bg-[#F2F4F3] flex justify-between items-center">
                <div>
                  <span className="text-[#6A7470] block">التفويض المسبق المعتمد:</span>
                  <span className="text-[10px] text-[#98A19D]">Pre-Auth Hold on Visa #8841</span>
                </div>
                <span className="text-base font-bold font-mono text-[#101111]">
                  18,000.00 ر.س
                </span>
              </div>

              {/* Net Refund Green Card matching screenshot */}
              <div className="p-3.5 rounded-[14px] bg-[#EAF1EE] border border-[#154230]/30 space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="font-bold text-[#154230] text-sm block">
                      الصافي المحصل والاسترداد التلقائي
                    </span>
                    <p className="text-[11px] text-[#3A4440] mt-0.5">
                      سيتم تحصيل 14,850.00 ر.س والإفراج الفوري عن المتبقي:
                    </p>
                  </div>
                  <div className="text-left">
                    <span className="text-[10px] text-[#154230] font-semibold block">المبلغ المحرر للنزيل</span>
                    <span className="text-xl font-bold font-mono text-[#154230]">
                      +3,150.00 ر.س
                    </span>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-2 border-t border-[#154230]/20 text-[10.5px]">
                  <span className="text-[#154230] font-semibold">Release Trigger Armed</span>
                  <span className="font-mono text-[#6A7470]">كود التفويض البنكي: AUTH-994102</span>
                </div>
              </div>
            </div>

            {/* Settlement Routing */}
            <div className="space-y-1.5 pt-1">
              <span className="text-[11px] font-semibold text-[#6A7470] block">
                طريقة إقفال وتوجيه التسوية المالية (Settlement Routing):
              </span>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <button
                  type="button"
                  onClick={() => setSettlementMethod('pre_auth')}
                  className={`p-2.5 rounded-[10px] border transition-all cursor-pointer ${
                    settlementMethod === 'pre_auth'
                      ? 'border-[#154230] bg-[#154230] text-white font-bold shadow-sm'
                      : 'border-[#CDD3D0] bg-[#F2F4F3] text-[#3A4440] hover:bg-white'
                  }`}
                >
                  <Lock className="w-4 h-4 mx-auto mb-1" />
                  <span className="block text-[11px]">الخصم من التفويض</span>
                  <span className="text-[9.5px] opacity-80 block">Visa #8841</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSettlementMethod('pos_terminal')}
                  className={`p-2.5 rounded-[10px] border transition-all cursor-pointer ${
                    settlementMethod === 'pos_terminal'
                      ? 'border-[#154230] bg-[#154230] text-white font-bold shadow-sm'
                      : 'border-[#CDD3D0] bg-[#F2F4F3] text-[#3A4440] hover:bg-white'
                  }`}
                >
                  <CreditCard className="w-4 h-4 mx-auto mb-1" />
                  <span className="block text-[11px]">جهاز جديد (مدى)</span>
                  <span className="text-[9.5px] opacity-80 block">POS Terminal #2</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSettlementMethod('city_ledger')}
                  className={`p-2.5 rounded-[10px] border transition-all cursor-pointer ${
                    settlementMethod === 'city_ledger'
                      ? 'border-[#154230] bg-[#154230] text-white font-bold shadow-sm'
                      : 'border-[#CDD3D0] bg-[#F2F4F3] text-[#3A4440] hover:bg-white'
                  }`}
                >
                  <Building className="w-4 h-4 mx-auto mb-1" />
                  <span className="block text-[11px]">حساب آجل (شركة)</span>
                  <span className="text-[9.5px] opacity-80 block">City Ledger</span>
                </button>
              </div>
            </div>

            {/* ZATCA Phase-2 Invoice Dispatch Options */}
            <div className="space-y-2 pt-2 border-t border-[rgba(16,34,28,0.06)] text-xs text-[#3A4440]">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#101111]">إصدار الفاتورة الضريبية ZATCA الفورية:</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#EAF1EE] text-[#154230] font-semibold font-mono">
                  Phase-2 XML Ready
                </span>
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sendWhatsApp}
                  onChange={(e) => setSendWhatsApp(e.target.checked)}
                  className="accent-[#154230]"
                />
                <span>إرسال الفاتورة عبر WhatsApp للرقم المعتمد (+966 54 150 ****)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sendEmail}
                  onChange={(e) => setSendEmail(e.target.checked)}
                  className="accent-[#154230]"
                />
                <span>إرسال نسخة PDF المعتمدة مشفرة إلى البريد الإلكتروني (t.alrajhi@***.com)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={printThermal}
                  onChange={(e) => setPrintThermal(e.target.checked)}
                  className="accent-[#154230]"
                />
                <span>طباعة نسخة حرارية مادية فورية في طابعة الاستقبال المركزية</span>
              </label>
            </div>

            {/* Final Action Button */}
            <button
              type="button"
              onClick={handleFinalDeparture}
              disabled={isProcessing || isDone}
              className={`w-full h-12 rounded-[10px] font-bold text-sm shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer ${
                isDone
                  ? 'bg-[#154230] text-white'
                  : 'bg-[#5D1E21] hover:bg-[#72272B] text-white'
              }`}
            >
              <LogOut className="w-5 h-5" />
              <span>
                {isProcessing
                  ? 'جاري إقفال الحساب وإلغاء القفل...'
                  : isDone
                  ? '✓ تم تأكيد المغادرة بنجاح'
                  : 'تأكيد مغادرة النزيل وإقفال الغرفة نهائياً'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
