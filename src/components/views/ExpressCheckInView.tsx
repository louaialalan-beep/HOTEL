import React, { useState } from 'react';
import {
  Scan,
  ShieldCheck,
  CreditCard,
  Key,
  Printer,
  Share2,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Smartphone,
  Sparkles,
  UserCheck,
  Building,
  DoorOpen,
  Wifi,
  FileCheck,
  ArrowRight,
} from 'lucide-react';
import { ReservationRecord } from '../../types/pms';
import { formatSAR } from '../../utils/pmsCalculations';

interface ExpressCheckInViewProps {
  onBackToCommand: () => void;
  onCompleteCheckIn: (resId?: string) => void;
}

export const ExpressCheckInView: React.FC<ExpressCheckInViewProps> = ({
  onBackToCommand,
  onCompleteCheckIn,
}) => {
  const [keysCount, setKeysCount] = useState<number>(2);
  const [accessScopes, setAccessScopes] = useState({
    mainSuite: true,
    vipLounge: true,
    royalElevator: true,
    spaWellness: true,
    privateBeach: true,
    valetParking: true,
  });
  const [sendWhatsApp, setSendWhatsApp] = useState(true);
  const [isEncoding, setIsEncoding] = useState(false);
  const [encodedSuccess, setEncodedSuccess] = useState(false);
  const [walletSent, setWalletSent] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);

  const handleEncodeKeys = () => {
    setIsEncoding(true);
    setTimeout(() => {
      setIsEncoding(false);
      setEncodedSuccess(true);
    }, 1200);
  };

  const handleSendWallet = () => {
    setWalletSent(true);
    setTimeout(() => setWalletSent(false), 3000);
  };

  const handleFinalSubmit = () => {
    setIsCompleting(true);
    setTimeout(() => {
      setIsCompleting(false);
      onCompleteCheckIn('RES-88421');
    }, 900);
  };

  return (
    <div className="flex-1 overflow-y-auto p-5 space-y-4 select-none bg-[#F2F4F3]" style={{ direction: 'rtl' }}>
      {/* Top Breadcrumb & Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-[18px] border border-[rgba(16,34,28,0.07)]">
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
              UI-004
            </span>
            <span className="text-xs text-[#6A7470]">
              العمليات اليومية &gt; المكتب الأمامي &gt; تسجيل الوصول السريع (Express Check-In)
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* SLA Timer */}
          <div className="flex items-center gap-2 px-3 py-1 rounded-[10px] bg-[#EAF1EE] border border-[#154230]/20 text-xs text-[#154230] font-semibold">
            <span className="text-[10.5px] text-[#6A7470]">مؤقت كفاءة الخدمة (SLA Target &lt; 30s):</span>
            <span className="font-mono text-sm font-bold text-[#154230]">00:22.5</span>
          </div>

          <div className="px-2.5 py-1 rounded-[10px] bg-[#F2F4F3] border border-[#CDD3D0] text-xs font-mono text-[#3A4440]">
            جلسة رقم: #EXP-2025-0894
          </div>

          <button
            type="button"
            onClick={() => {
              setEncodedSuccess(false);
              setWalletSent(false);
            }}
            className="h-[34px] px-3 rounded-[10px] text-xs font-medium border border-[#CDD3D0] bg-white text-[#3A4440] hover:bg-[#F2F4F3] flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>إعادة ضبط الحقول</span>
          </button>
        </div>
      </div>

      {/* OCR Detection Alert Banner */}
      <div className="p-3.5 rounded-[18px] bg-[#EAF1EE] border border-[#154230]/30 flex flex-wrap items-center justify-between gap-3 text-xs text-[#154230]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-[12px] bg-[#154230] text-white flex items-center justify-center font-bold">
            <Scan className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-[13.5px] flex items-center gap-2">
              <span>تم اكتشاف وثيقة جواز سفر على القارئ الضوئي 3M QS1000</span>
              <span className="px-2 py-0.5 rounded-full bg-[#154230] text-white text-[10.5px]">
                OCR Validated 100%
              </span>
            </div>
            <p className="text-[#3A4440] text-[11.5px] mt-0.5">
              تم الربط بالحجز المؤكد رقم <strong className="font-mono text-[#101111]">#RES-88421</strong> باسم صاحب السمو الملكي الأمير فيصل بن عبدالعزيز بن محمد آل سعود.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-[11px] font-medium text-[#154230]">
          <span className="w-2 h-2 rounded-full bg-[#154230] animate-pulse"></span>
          <span>مزامنة تلقائية مع المنصة الوطنية (شموس / مقيم)</span>
        </div>
      </div>

      {/* Main 2-Column Terminal Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Right Column (7 cols): Passport OCR Terminal & Digital Signature */}
        <div className="lg:col-span-7 space-y-4">
          {/* OCR Scanner Card */}
          <div className="bg-white rounded-[18px] p-5 border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] space-y-4">
            <div className="flex items-center justify-between border-b border-[rgba(16,34,28,0.06)] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-[10px] bg-[#F7F1E6] text-[#A6824A] flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#101111]">
                    منطقة الماسح الضوئي للهويات (Passport & ID OCR Terminal)
                  </h3>
                  <span className="text-[11px] text-[#6A7470]">
                    التقاط بصري متعدد الأطياف بالذكاء الاصطناعي (AI Field Parser)
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-[#EAF1EE] text-[#154230] font-semibold border border-[#154230]/20">
                  Scanner Live (IR + UV + Pass)
                </span>
              </div>
            </div>

            {/* Passport Inspection Box */}
            <div className="p-4 rounded-[14px] bg-[#10221C] text-white flex flex-col md:flex-row items-center gap-4 border border-[rgba(166,130,74,0.3)]">
              {/* Photo & Emblem */}
              <div className="w-28 h-36 bg-[#163027] rounded-lg border border-[rgba(255,255,255,0.15)] flex flex-col items-center justify-center p-2 relative overflow-hidden">
                <div className="w-16 h-20 rounded-full bg-[#EAF1EE] text-[#154230] flex items-center justify-center font-bold text-2xl shadow-inner">
                  ف
                </div>
                <div className="mt-2 text-center">
                  <span className="text-[9.5px] text-[#A6824A] block font-mono">MATCH 99.8%</span>
                  <span className="text-[8.5px] text-[#CDD3D0] block">SAU BIOMETRIC</span>
                </div>
                <div className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#154230]"></div>
              </div>

              {/* Passport Data Text */}
              <div className="flex-1 text-xs space-y-1.5 w-full">
                <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.08)] pb-1">
                  <span className="text-[#A6824A] font-semibold text-[11px]">KINGDOM OF SAUDI ARABIA • PASSPORT</span>
                  <span className="text-[10px] text-[#CDD3D0]">ICAO 9303 Compliant</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                  <div>
                    <span className="text-[#98A19D] block text-[9.5px]">الاسم الكامل (MRZ String Full Name):</span>
                    <span className="font-semibold text-white">فيصل بن عبدالعزيز آل سعود</span>
                    <span className="text-[10px] text-[#CDD3D0] block font-mono">FAISAL ABDULAZIZ AL SAUD</span>
                  </div>
                  <div>
                    <span className="text-[#98A19D] block text-[9.5px]">الجنسية:</span>
                    <span className="font-semibold text-white">المملكة العربية السعودية (SAU)</span>
                  </div>
                  <div>
                    <span className="text-[#98A19D] block text-[9.5px]">تاريخ الميلاد:</span>
                    <span className="font-mono text-white">14/05/1984</span>
                  </div>
                  <div>
                    <span className="text-[#98A19D] block text-[9.5px]">حالة الشريحة الإلكترونية:</span>
                    <span className="text-[#154230] bg-[#EAF1EE] px-1.5 py-0.2 rounded text-[10px] font-bold">NFC Chip Read: OK</span>
                  </div>
                </div>
                <div className="p-1.5 rounded bg-[rgba(0,0,0,0.3)] font-mono text-[9.5px] text-[#A6824A] tracking-wider mt-1 overflow-x-auto">
                  &gt;&gt;&gt;&gt;&gt;&gt;&gt;&gt;&gt;&gt;P&lt;SAUAL&lt;SAUD&lt;&lt;FAISAL&lt;BEN&lt;ABDULAZIZ
                </div>
              </div>
            </div>

            {/* Extracted Form Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-1">
              <div>
                <label className="block text-[#6A7470] text-[11px] mb-1 font-medium">الاسم الرباعي (عربي)</label>
                <input
                  type="text"
                  readOnly
                  value="فيصل بن عبدالعزيز بن محمد آل سعود"
                  className="w-full h-9 px-3 rounded-[10px] bg-[#F2F4F3] border border-[#CDD3D0] text-[#101111] font-semibold text-[12.5px] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[#6A7470] text-[11px] mb-1 font-medium">Full Name (English)</label>
                <input
                  type="text"
                  readOnly
                  value="Faisal Abdulaziz M. Al Saud"
                  className="w-full h-9 px-3 rounded-[10px] bg-[#F2F4F3] border border-[#CDD3D0] text-[#101111] font-semibold text-[12.5px] font-mono focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[#6A7470] text-[11px] mb-1 font-medium">رقم الهوية الوطنية (NID)</label>
                <div className="relative">
                  <input
                    type="text"
                    readOnly
                    value="1089332145"
                    className="w-full h-9 px-3 rounded-[10px] bg-[#F2F4F3] border border-[#CDD3D0] text-[#101111] font-bold font-mono text-[12.5px] focus:outline-none"
                  />
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] text-[#154230] font-bold">موثق</span>
                </div>
              </div>

              <div>
                <label className="block text-[#6A7470] text-[11px] mb-1 font-medium">رقم الوثيقة / الجواز</label>
                <div className="relative">
                  <input
                    type="text"
                    readOnly
                    value="K8994321"
                    className="w-full h-9 px-3 rounded-[10px] bg-[#F2F4F3] border border-[#CDD3D0] text-[#101111] font-bold font-mono text-[12.5px] focus:outline-none"
                  />
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] text-[#154230] font-bold">Checksum: Valid</span>
                </div>
              </div>

              <div>
                <label className="block text-[#6A7470] text-[11px] mb-1 font-medium">الجنسية</label>
                <input
                  type="text"
                  readOnly
                  value="سعودي - Saudi Arabia (SAU)"
                  className="w-full h-9 px-3 rounded-[10px] bg-[#F2F4F3] border border-[#CDD3D0] text-[#101111] font-medium text-[12.5px] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[#6A7470] text-[11px] mb-1 font-medium">تاريخ الميلاد</label>
                <input
                  type="text"
                  readOnly
                  value="1984-05-14 (العمر: 40 سنة)"
                  className="w-full h-9 px-3 rounded-[10px] bg-[#F2F4F3] border border-[#CDD3D0] text-[#101111] font-medium text-[12.5px] font-mono focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[#6A7470] text-[11px] mb-1 font-medium">الهاتف المحمول المعتمد</label>
                <input
                  type="text"
                  readOnly
                  value="+966 50 542 50 988"
                  className="w-full h-9 px-3 rounded-[10px] bg-[#F2F4F3] border border-[#CDD3D0] text-[#101111] font-bold text-[12.5px] font-mono focus:outline-none text-left"
                />
              </div>

              <div>
                <label className="block text-[#6A7470] text-[11px] mb-1 font-medium">تاريخ انتهاء الوثيقة</label>
                <div className="relative">
                  <input
                    type="text"
                    readOnly
                    value="2030-09-21"
                    className="w-full h-9 px-3 rounded-[10px] bg-[#F2F4F3] border border-[#CDD3D0] text-[#101111] font-medium text-[12.5px] font-mono focus:outline-none"
                  />
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] text-[#154230] font-bold">صالح لمدة 5 سنوات</span>
                </div>
              </div>
            </div>

            {/* Validation Banner & Rescan */}
            <div className="flex items-center justify-between pt-2 border-t border-[rgba(16,34,28,0.06)]">
              <div className="flex items-center gap-2 text-xs text-[#154230]">
                <CheckCircle2 className="w-4 h-4 text-[#154230]" />
                <span className="font-semibold">OCR Validated 100% • تم التحقق من العلامات المائية والأشعة فوق البنفسجية UV</span>
              </div>
              <button
                type="button"
                className="h-[32px] px-3 rounded-[10px] text-xs font-medium border border-[#CDD3D0] bg-white text-[#3A4440] hover:bg-[#F2F4F3] transition-colors"
              >
                إعادة المسح (Rescan)
              </button>
            </div>
          </div>

          {/* Digital Signature Canvas matching UI-004 screenshot */}
          <div className="bg-white rounded-[18px] p-5 border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-[#154230]" />
                <h3 className="text-sm font-bold text-[#101111]">
                  لوحة التوقيع الرقمي للنزيل (Digital Signature Canvas)
                </h3>
              </div>
              <span className="text-[11px] text-[#6A7470]">قلم الشاشة التفاعلية متصل</span>
            </div>

            <p className="text-[11.5px] text-[#3A4440] leading-relaxed bg-[#F2F4F3] p-3 rounded-[10px] border border-[#CDD3D0]">
              <strong>إقرار الإقامة:</strong> أقر أنا النزيل بصحة البيانات الموضحة أعلاه، وأوافق على شروط وسياسات منتجع جراند هيريتدج (موعد المغادرة 14:00، سياسة التدخين في الأجنحة المخصصة، والتفويض المالي بالبطاقة الائتمان للخدمات الإضافية).
            </p>

            {/* Simulated Signature Pad */}
            <div className="h-28 rounded-[12px] border-2 border-dashed border-[#CDD3D0] bg-[#FAFAF8] relative flex flex-col items-center justify-center p-3">
              <div className="text-[10px] text-[#98A19D] absolute top-2 right-3 font-mono">
                Timestamp: 2025-05-18 15:42:10 UTC
              </div>
              {/* Stroke */}
              <svg className="w-64 h-16 text-[#10221C]" viewBox="0 0 200 50" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M 10 35 Q 40 5 70 25 T 120 20 T 160 30 T 190 15" strokeLinecap="round" />
              </svg>
              <div className="flex items-center justify-between w-full pt-1 border-t border-[rgba(16,34,28,0.06)] mt-auto text-[10.5px]">
                <span className="text-[#154230] font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>التوقيع الرقمي موثق ومطابق لبطاقة الهوية</span>
                </span>
                <button type="button" className="text-[#5D1E21] hover:underline">
                  مسح وإعادة التوقيع
                </button>
              </div>
            </div>

            {/* WhatsApp checkbox */}
            <label className="flex items-center gap-2 cursor-pointer text-xs text-[#3A4440] pt-1">
              <input
                type="checkbox"
                checked={sendWhatsApp}
                onChange={(e) => setSendWhatsApp(e.target.checked)}
                className="w-4 h-4 rounded text-[#154230] accent-[#154230]"
              />
              <span>إرسال نسخة من عقد الإقامة وبطاقة التسجيل للواتساب ZATCA e-Invoice Ready (+966 50 542 50 988)</span>
            </label>
          </div>
        </div>

        {/* Left Column (5 cols): Suite Specs, Smart Key Encoder & Folio Pre-Auth */}
        <div className="lg:col-span-5 space-y-4">
          {/* Suite Assignment Box */}
          <div className="bg-white rounded-[18px] p-5 border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#F7F1E6] text-[#6B5229] border border-[#D2B887]">
                  ROYAL HORIZON SUITE ★
                </span>
                <h3 className="text-base font-bold text-[#101111] mt-1">
                  Suite 402 • جناح الأفق الملكي
                </h3>
                <p className="text-xs text-[#6A7470]">
                  الدور الرابع • إطلالة بانورامية بحرية كاملة • سعة 2 بالغين + 2 أطفال
                </p>
              </div>
              <div className="w-10 h-10 rounded-[10px] bg-[#EAF1EE] text-[#154230] flex items-center justify-center font-bold">
                <DoorOpen className="w-5 h-5" />
              </div>
            </div>

            <div className="p-2.5 rounded-[10px] bg-[#EAF1EE] border border-[#154230]/20 flex items-center justify-between text-xs text-[#154230]">
              <span className="font-semibold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#154230]"></span>
                <span>غرفة مفحوصة ومعقمة (Inspected & Clean)</span>
              </span>
              <span className="text-[10.5px] text-[#6A7470]">فحص المشرف: م. سامر الحربي</span>
            </div>

            {/* Quick Timing Grid */}
            <div className="grid grid-cols-2 gap-2 text-xs pt-1">
              <div className="p-2.5 rounded-[10px] bg-[#F2F4F3] border border-[#CDD3D0]">
                <span className="text-[10.5px] text-[#6A7470] block">موعد الوصول (Check-In)</span>
                <span className="font-bold text-[#101111]">اليوم • 15:45</span>
                <span className="text-[10px] text-[#154230] block">تسجيل وصول مبكر مجاني</span>
              </div>
              <div className="p-2.5 rounded-[10px] bg-[#F2F4F3] border border-[#CDD3D0]">
                <span className="text-[10.5px] text-[#6A7470] block">المغادرة المعتمدة (Check-Out)</span>
                <span className="font-bold text-[#101111]">22 مايو • 16:00</span>
                <span className="text-[10px] text-[#A6824A] font-semibold block">VIP Late Check-Out (4 PM)</span>
              </div>
              <div className="p-2.5 rounded-[10px] bg-[#F2F4F3] border border-[#CDD3D0]">
                <span className="text-[10.5px] text-[#6A7470] block">مدة الإقامة المخططة</span>
                <span className="font-bold text-[#101111]">4 ليالٍ (Nights)</span>
                <span className="text-[10px] text-[#6A7470] block">شامل الإفطار والخدمات</span>
              </div>
              <div className="p-2.5 rounded-[10px] bg-[#F2F4F3] border border-[#CDD3D0]">
                <span className="text-[10.5px] text-[#6A7470] block">باقة الإقامة المعتمدة</span>
                <span className="font-bold text-[#101111]">Full Board + VIP Lounge</span>
                <span className="text-[10px] text-[#6A7470] block">شامل الإفطار والميني بار</span>
              </div>
            </div>

            {/* VIP Hospitality Note */}
            <div className="p-3 rounded-[12px] bg-[#F7F1E6] border border-[#D2B887] text-xs text-[#6B5229] space-y-1">
              <div className="flex items-center gap-1.5 font-bold">
                <Sparkles className="w-3.5 h-3.5 text-[#A6824A]" />
                <span>تفضيلات الضيافة الخاصة لكبار الشخصيات VIP Tier: Royal (Ambassador)</span>
              </div>
              <p className="text-[11px] leading-relaxed">
                تم وضع سلة فواكه ملكية، تمور فاخرة، وتجهيز درجة حرارة الجناح عند 21.5° مئوية قبل الوصول.
              </p>
            </div>
          </div>

          {/* Smart Key Encoder Unit (Salto XS4 RFID Online) */}
          <div className="bg-white rounded-[18px] p-5 border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] space-y-3">
            <div className="flex items-center justify-between border-b border-[rgba(16,34,28,0.06)] pb-2.5">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-[10px] bg-[#10221C] text-[#A6824A] flex items-center justify-center">
                  <Key className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#101111]">
                    وحدة برمجة المفاتيح الذكية (Encoder &amp; RFID Dispatcher)
                  </h3>
                  <span className="text-[10.5px] text-[#154230] font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#154230] animate-pulse"></span>
                    <span>Encoder #01: Salto XS4 RFID Online متصل</span>
                  </span>
                </div>
              </div>

              {/* Keycards Count Counter */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setKeysCount(Math.max(1, keysCount - 1))}
                  className="w-7 h-7 rounded-[8px] border border-[#CDD3D0] hover:bg-[#F2F4F3] flex items-center justify-center font-bold text-sm text-[#3A4440]"
                >
                  -
                </button>
                <span className="text-xs font-bold font-mono px-2">{keysCount} بطاقات (Cards)</span>
                <button
                  type="button"
                  onClick={() => setKeysCount(keysCount + 1)}
                  className="w-7 h-7 rounded-[8px] border border-[#CDD3D0] hover:bg-[#F2F4F3] flex items-center justify-center font-bold text-sm text-[#3A4440]"
                >
                  +
                </button>
              </div>
            </div>

            {/* Access Scope Toggles */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-[#6A7470] block">صلاحيات العبور المبرمجة بالبطاقة:</span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <label className="flex items-center gap-2 p-2 rounded-[8px] border border-[#CDD3D0] bg-[#F2F4F3] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={accessScopes.mainSuite}
                    onChange={(e) => setAccessScopes({ ...accessScopes, mainSuite: e.target.checked })}
                    className="accent-[#154230]"
                  />
                  <span>جناح 402 الرئيسي</span>
                </label>
                <label className="flex items-center gap-2 p-2 rounded-[8px] border border-[#CDD3D0] bg-[#F2F4F3] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={accessScopes.vipLounge}
                    onChange={(e) => setAccessScopes({ ...accessScopes, vipLounge: e.target.checked })}
                    className="accent-[#154230]"
                  />
                  <span>صالة كبار الشخصيات VIP</span>
                </label>
                <label className="flex items-center gap-2 p-2 rounded-[8px] border border-[#CDD3D0] bg-[#F2F4F3] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={accessScopes.royalElevator}
                    onChange={(e) => setAccessScopes({ ...accessScopes, royalElevator: e.target.checked })}
                    className="accent-[#154230]"
                  />
                  <span>المصعد الملكي (Floor 4)</span>
                </label>
                <label className="flex items-center gap-2 p-2 rounded-[8px] border border-[#CDD3D0] bg-[#F2F4F3] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={accessScopes.spaWellness}
                    onChange={(e) => setAccessScopes({ ...accessScopes, spaWellness: e.target.checked })}
                    className="accent-[#154230]"
                  />
                  <span>النادي الصحي والسبا</span>
                </label>
                <label className="flex items-center gap-2 p-2 rounded-[8px] border border-[#CDD3D0] bg-[#F2F4F3] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={accessScopes.privateBeach}
                    onChange={(e) => setAccessScopes({ ...accessScopes, privateBeach: e.target.checked })}
                    className="accent-[#154230]"
                  />
                  <span>المسبح والشاطئ الخاص</span>
                </label>
                <label className="flex items-center gap-2 p-2 rounded-[8px] border border-[#CDD3D0] bg-[#F2F4F3] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={accessScopes.valetParking}
                    onChange={(e) => setAccessScopes({ ...accessScopes, valetParking: e.target.checked })}
                    className="accent-[#154230]"
                  />
                  <span>موقف السيارات المحجوز</span>
                </label>
              </div>
            </div>

            {/* Ready Status & Action Buttons */}
            <div className="p-2.5 rounded-[10px] bg-[#EAF1EE] border border-[#154230]/20 text-center text-xs text-[#154230]">
              <span className="font-bold block">
                {encodedSuccess ? '✓ تمت برمجة 2 بطاقات RFID بنجاح!' : 'جاهز لبرمجة المفتاح الفوري (RFID Ready)'}
              </span>
              <span className="text-[10.5px] text-[#3A4440]">
                ضع بطاقة Salto أو Vingcard الفارغة على جهاز الترميز المكتبي
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={handleEncodeKeys}
                disabled={isEncoding}
                className="h-[38px] px-3 rounded-[10px] text-xs font-bold bg-[#154230] text-white hover:bg-[#1B5640] transition-all flex items-center justify-center gap-1.5 shadow-sm active:scale-95 cursor-pointer"
              >
                <Key className="w-3.5 h-3.5" />
                <span>{isEncoding ? 'جاري الترميز...' : 'برمجة المفاتيح الآن (Encode)'}</span>
              </button>

              <button
                type="button"
                onClick={handleSendWallet}
                className="h-[38px] px-3 rounded-[10px] text-xs font-semibold border border-[#CDD3D0] bg-white text-[#101111] hover:bg-[#F2F4F3] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Smartphone className="w-3.5 h-3.5 text-[#154230]" />
                <span>{walletSent ? 'تم الإرسال ✓' : 'إرسال مفتاح رقمي (Wallet)'}</span>
              </button>
            </div>
          </div>

          {/* Folio Balance & Check-In Complete CTA */}
          <div className="bg-white rounded-[18px] p-5 border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] space-y-3">
            <div className="flex items-center justify-between border-b border-[rgba(16,34,28,0.06)] pb-2">
              <h3 className="text-sm font-bold text-[#101111]">
                الملخص المالي والضمان (Folio Balance &amp; Pre-Auth)
              </h3>
              <span className="text-[10px] text-[#154230] font-semibold">ضريبة 15% مشمولة • ZATCA Compliant</span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="p-2 rounded-[10px] bg-[#F2F4F3]">
                <span className="text-[10px] text-[#6A7470] block">إجمالي الإقامة (4 ليالٍ)</span>
                <span className="font-bold text-[#101111]">14,800.00 SAR</span>
              </div>
              <div className="p-2 rounded-[10px] bg-[#EAF1EE]">
                <span className="text-[10px] text-[#154230] block">المدفوع مسبقاً</span>
                <span className="font-bold text-[#154230]">14,800.00 SAR</span>
              </div>
              <div className="p-2 rounded-[10px] bg-[#F7F1E6]">
                <span className="text-[10px] text-[#6B5229] block">تفويض التأمين (Pre-Auth)</span>
                <span className="font-bold text-[#6B5229]">5,000.00 SAR</span>
              </div>
            </div>

            <div className="flex items-center justify-between p-2 rounded-[10px] bg-[#EAF1EE] text-xs text-[#154230]">
              <span>الرصيد الصافي المستحق الآن:</span>
              <span className="font-bold text-sm font-mono">0.00 SAR (مغطى بالضمان تماماً)</span>
            </div>

            {/* Check-In Complete and Print Button */}
            <button
              type="button"
              onClick={handleFinalSubmit}
              disabled={isCompleting}
              className="w-full h-12 rounded-[10px] bg-[#154230] hover:bg-[#1B5640] text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-98"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>
                {isCompleting
                  ? 'جاري إتمام التسجيل وتوليد الفاتورة...'
                  : 'إتمام تسجيل الوصول وطباعة بطاقة التسجيل (Check-In Complete & Print)'}
              </span>
            </button>
            <p className="text-[10.5px] text-[#6A7470] text-center">
              سيتم إرسال بطاقة التسجيل لطابعة الاستقبال الحرارية وإصدار فاتورة إلكترونية معتمدة
            </p>
          </div>
        </div>
      </div>

      {/* Peripherals Hardware Dock at Bottom */}
      <div className="h-10 px-4 bg-white rounded-[12px] border border-[rgba(16,34,28,0.07)] flex items-center justify-between text-xs text-[#6A7470]">
        <div className="flex items-center gap-4">
          <span className="font-semibold text-[#101111]">الأجهزة المتصلة (Hardware Dock):</span>
          <span className="flex items-center gap-1.5 text-[#154230] font-medium">
            <span className="w-2 h-2 rounded-full bg-[#154230]"></span> EPSON ZATCA
          </span>
          <span className="flex items-center gap-1.5 text-[#154230] font-medium">
            <span className="w-2 h-2 rounded-full bg-[#154230]"></span> Salto RFID
          </span>
          <span className="flex items-center gap-1.5 text-[#154230] font-medium">
            <span className="w-2 h-2 rounded-full bg-[#154230]"></span> 3M QS1000 OCR
          </span>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-[#6A7470]">
          <span>ZATCA Phase 2: Live</span>
          <span>•</span>
          <span>Shomookh / National Gate: Synced</span>
          <span>•</span>
          <span>Opera PMS Bridge: Active</span>
        </div>
      </div>
    </div>
  );
};
