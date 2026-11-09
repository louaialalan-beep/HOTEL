import React, { useState } from 'react';
import {
  Users,
  Building,
  Key,
  ShieldCheck,
  ArrowRight,
  Download,
  Mail,
  CheckCircle2,
  AlertTriangle,
  Upload,
  Calendar,
  Lock,
  Receipt,
  Printer,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { formatSAR } from '../../utils/pmsCalculations';

interface GroupMasterBlockViewProps {
  onBackToCommand: () => void;
  onOpenReservation?: (resId: string) => void;
}

interface Participant {
  id: string;
  name: string;
  title: string;
  vipTier: string;
  roomNum: string;
  suiteType: string;
  category: 'royal' | 'executive' | 'deluxe';
  docStatus: string;
  docNumber: string;
  phone: string;
  folioRoute: string;
  dates: string;
  keyStatus: 'encoded' | 'pending';
}

const INITIAL_ROSTER: Participant[] = [
  {
    id: 'p-1',
    name: 'معالي د. عبد الرحمن بن فهد السليمان',
    title: 'رئيس وفد الاستثمار السيادي • VIP Tier 1',
    vipTier: 'VIP Tier 1',
    roomNum: '1801',
    suiteType: 'جناح ملكي (Royal)',
    category: 'royal',
    docStatus: 'موثق (SA-9940120)',
    docNumber: 'SA-9940120',
    phone: '+966 50 112 8844',
    folioRoute: 'Master Folio [PIF]',
    dates: '18 مايو ← 25 مايو 2025',
    keyStatus: 'encoded',
  },
  {
    id: 'p-2',
    name: 'سعادة أ. نورة بنت منصور العساف',
    title: 'مدير قطاع الاستدامة والطاقة • VIP Tier 2',
    vipTier: 'VIP Tier 2',
    roomNum: '1802',
    suiteType: 'جناح ملكي (Royal)',
    category: 'royal',
    docStatus: 'موثق (SA-4412091)',
    docNumber: 'SA-4412091',
    phone: '+966 55 901 3321',
    folioRoute: 'Master Folio [PIF]',
    dates: '18 مايو ← 25 مايو 2025',
    keyStatus: 'encoded',
  },
  {
    id: 'p-3',
    name: 'م. طارق بن خالد المهيدب',
    title: 'خبير مستشاري الصناديق الدولية',
    vipTier: 'VIP Gold',
    roomNum: '1504',
    suiteType: 'جناح تنفيذي (Executive)',
    category: 'executive',
    docStatus: 'موثق (SA-1029384)',
    docNumber: 'SA-1029384',
    phone: '+966 54 883 1109',
    folioRoute: 'Master Folio [PIF]',
    dates: '18 مايو ← 25 مايو 2025',
    keyStatus: 'encoded',
  },
  {
    id: 'p-4',
    name: 'السيد / ألكسندر فون شتاين (Alexander Von Stein)',
    title: 'خبير أسواق رأس المال الأجنبية',
    vipTier: 'Standard',
    roomNum: '1506',
    suiteType: 'جناح تنفيذي (Executive)',
    category: 'executive',
    docStatus: 'بانتظار مسح الجواز الأصلي',
    docNumber: 'Pending OCR',
    phone: '+49 171 883 9920',
    folioRoute: 'Master Folio [PIF]',
    dates: '19 مايو ← 24 مايو 2025',
    keyStatus: 'pending',
  },
  {
    id: 'p-5',
    name: 'أ. فيصل بن سعد الجبرين',
    title: 'إدارة الاتصال المؤسسي والإعلام',
    vipTier: 'Standard',
    roomNum: '1112',
    suiteType: 'غرفة ديلوكس (Deluxe)',
    category: 'deluxe',
    docStatus: 'موثق (SA-1928374)',
    docNumber: 'SA-1928374',
    phone: '+966 50 443 2211',
    folioRoute: 'Master Folio [PIF]',
    dates: '18 مايو ← 25 مايو 2025',
    keyStatus: 'encoded',
  },
  {
    id: 'p-6',
    name: 'أ. ريم بنت عبد العزيز الدوسري',
    title: 'مستشار الالتزام والحوكمة القانونية',
    vipTier: 'Standard',
    roomNum: '1114',
    suiteType: 'غرفة ديلوكس (Deluxe)',
    category: 'deluxe',
    docStatus: 'موثق (SA-7761029)',
    docNumber: 'SA-7761029',
    phone: '+966 56 331 8840',
    folioRoute: 'Master Folio [PIF]',
    dates: '18 مايو ← 25 مايو 2025',
    keyStatus: 'encoded',
  },
];

export const GroupMasterBlockView: React.FC<GroupMasterBlockViewProps> = ({
  onBackToCommand,
  onOpenReservation,
}) => {
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<'all' | 'royal' | 'executive' | 'deluxe' | 'pending_ocr'>('all');
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const filteredRoster = INITIAL_ROSTER.filter((p) => {
    if (activeCategoryFilter === 'all') return true;
    if (activeCategoryFilter === 'pending_ocr') return p.keyStatus === 'pending';
    return p.category === activeCategoryFilter;
  });

  return (
    <div className="flex-1 overflow-y-auto p-5 space-y-4 select-none bg-[#F2F4F3]" style={{ direction: 'rtl' }}>
      {/* Top Banner matching screen_0e79795b.png */}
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
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#101111] text-white">
                  UI-015
                </span>
                <h2 className="text-base font-bold text-[#101111] flex items-center gap-2">
                  <span>وفد صندوق الاستثمارات العامة (PIF Global Investment Delegation)</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#EAF1EE] text-[#154230] font-semibold border border-[#154230]/20">
                    عقد مضمون وموثق (Confirmed Contract)
                  </span>
                </h2>
              </div>
              <p className="text-xs text-[#6A7470] mt-0.5">
                الجهة الراعية: Public Investment Fund (صندوق الاستثمارات العامة) • مدير الحساب الفندقي: م. سارة القحطاني • تواريخ الفعالية: 18 مايو 2025 - 25 مايو 2025 (7 ليالٍ)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => showToast('تم تصدير ملف منافيست الوفد بصيغة PDF.')}
              className="h-[34px] px-3 rounded-[10px] bg-white border border-[#CDD3D0] text-[#101111] hover:bg-[#F2F4F3] font-medium flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#154230]" />
              <span>تصدير ملف المنافيست (PDF)</span>
            </button>
            <button
              type="button"
              onClick={() => showToast('تم فتح نافذة المراسلة مع منسق الوفد.')}
              className="h-[34px] px-3 rounded-[10px] bg-white border border-[#CDD3D0] text-[#101111] hover:bg-[#F2F4F3] font-medium flex items-center gap-1.5 transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-[#154230]" />
              <span>مراسلة منسق الوفد</span>
            </button>
            <button
              type="button"
              onClick={() => showToast('تم إقفال وتأكيد الحجز النهائي للوفد.')}
              className="h-[34px] px-3 rounded-[10px] bg-[#154230] text-white hover:bg-[#1B5640] font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>إقفال وتأكيد الحجز النهائي</span>
            </button>
          </div>
        </div>
      </div>

      {/* Top 2 Cards: Master Billing (Left 4 cols) & Block Allocation & Pickup (Right 8 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Master Billing (City Ledger) */}
        <div className="lg:col-span-4 bg-white rounded-[18px] p-5 border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] space-y-4">
          <div className="flex items-center justify-between border-b border-[rgba(16,34,28,0.06)] pb-3">
            <div className="flex items-center gap-2">
              <Building className="w-4 h-4 text-[#154230]" />
              <h3 className="text-sm font-bold text-[#101111]">
                توجيه الفواتير والضمان المالي (Master Billing)
              </h3>
            </div>
            <span className="text-[10.5px] px-2 py-0.5 rounded bg-[#EAF1EE] text-[#154230] font-semibold">
              City Ledger
            </span>
          </div>

          <div className="p-3.5 rounded-[12px] bg-[#F2F4F3] border border-[#CDD3D0] space-y-2 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-[#6A7470]">السقف الائتماني المعتمد (Credit Limit):</span>
              <span className="font-bold font-mono text-[#101111]">500,000 ر.س</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[#6A7470]">المبلغ المستهلك حتى الآن:</span>
              <span className="font-bold font-mono text-[#154230]">161,700 ر.س (32.3%)</span>
            </div>
            {/* Progress bar */}
            <div className="w-full bg-[#CDD3D0] h-2 rounded-full overflow-hidden">
              <div className="bg-[#154230] h-full rounded-full" style={{ width: '32.3%' }}></div>
            </div>
            <div className="flex justify-between text-[10.5px] text-[#6A7470] pt-1">
              <span>أمر الشراء: PO-2025-09841</span>
              <span className="text-[#154230] font-semibold">معتمد وموثق</span>
            </div>
          </div>

          {/* Routing Matrix Rules */}
          <div className="space-y-2 text-xs">
            <span className="text-[11px] font-semibold text-[#6A7470] block">
              قواعد توجيه القيود (Routing Matrix):
            </span>
            <div className="p-3 rounded-[12px] bg-[#EAF1EE] border border-[#154230]/20 space-y-1">
              <div className="flex items-center justify-between font-semibold text-[#154230]">
                <span>الإقامة الكاملة + بوفيه الإفطار ومأدبة الوفد</span>
                <span className="font-mono text-[11px] bg-white px-2 py-0.5 rounded border border-[#154230]/20">
                  Master Folio
                </span>
              </div>
              <p className="text-[10.5px] text-[#3A4440]">
                Room Charges, Taxes &amp; Group Banquet Dining
              </p>
            </div>

            <div className="p-3 rounded-[12px] bg-[#F7F1E6] border border-[#D2B887] space-y-1">
              <div className="flex items-center justify-between font-semibold text-[#6B5229]">
                <span>المصاريف الشخصية الإضافية (Incidentals)</span>
                <span className="font-mono text-[11px] bg-white px-2 py-0.5 rounded border border-[#D2B887]">
                  Individual Folio
                </span>
              </div>
              <p className="text-[10.5px] text-[#6B5229]">
                الميني بار، الاتصالات الدولية، الغسيل، والسبا على حساب النزيل
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-2 border-t border-[rgba(16,34,28,0.06)]">
            <span className="text-[#6A7470]">حساب الشركة: PIF-AR-9012</span>
            <button type="button" className="text-[#154230] font-semibold hover:underline">
              تعديل بروتوكول الفوترة
            </button>
          </div>
        </div>

        {/* Right: Block Allocation & Pickup Tracker */}
        <div className="lg:col-span-8 bg-white rounded-[18px] p-5 border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] space-y-4">
          <div className="flex items-center justify-between border-b border-[rgba(16,34,28,0.06)] pb-3">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#154230]" />
              <h3 className="text-sm font-bold text-[#101111]">
                لوحة تخصيص ومتابعة حزم الغرف (Block Allocation &amp; Pickup Tracker)
              </h3>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#6A7470]">السعر التفضيلي:</span>
              <span className="font-bold font-mono text-[#154230]">1,650 ر.س / ليلة شامل الضريبة</span>
            </div>
          </div>

          {/* 4 Summary Stats matching screenshot */}
          <div className="grid grid-cols-4 gap-3 text-center text-xs">
            <div className="p-3 rounded-[12px] bg-[#F2F4F3]">
              <span className="text-[10.5px] text-[#6A7470] block">إجمالي الحزمة (Total Block)</span>
              <span className="text-xl font-bold font-mono text-[#101111]">35</span>
              <span className="text-[10px] text-[#6A7470] block">غرفة وجناح</span>
            </div>
            <div className="p-3 rounded-[12px] bg-[#EAF1EE] border border-[#154230]/20">
              <span className="text-[10.5px] text-[#154230] block">تم الالتقاط والتأكيد (Pickup)</span>
              <span className="text-xl font-bold font-mono text-[#154230]">28</span>
              <span className="text-[10px] text-[#154230] block">غرفة مسندة</span>
            </div>
            <div className="p-3 rounded-[12px] bg-[#F7F1E6] border border-[#D2B887]">
              <span className="text-[10.5px] text-[#6B5229] block">شواغر في الحزمة (Remaining)</span>
              <span className="text-xl font-bold font-mono text-[#6B5229]">07</span>
              <span className="text-[10px] text-[#6B5229] block">تُفرَج تلقائياً</span>
            </div>
            <div className="p-3 rounded-[12px] bg-[#10221C] text-white">
              <span className="text-[10.5px] text-[#A6824A] block">نسبة الإنجاز (Rate)</span>
              <span className="text-xl font-bold font-mono text-white">80%</span>
              <span className="text-[10px] text-[#CDD3D0] block">Pickup Rate</span>
            </div>
          </div>

          {/* Allocation Categories Distribution */}
          <div className="grid grid-cols-3 gap-3 text-xs pt-1">
            {/* Royal Suites */}
            <div className="p-3 rounded-[12px] bg-[#F2F4F3] border border-[#CDD3D0] space-y-1">
              <div className="flex justify-between font-bold text-[#101111]">
                <span>أجنحة ملكية (Royal Suites)</span>
                <span className="font-mono text-[#154230]">5 / 5 محجوزة</span>
              </div>
              <span className="text-[10.5px] text-[#6A7470] block">Floor 18 VIP Wing</span>
              <div className="flex items-center justify-between text-[11px] pt-1 text-[#154230] font-semibold">
                <span>الالتقاط: 100%</span>
                <span className="px-1.5 py-0.2 rounded bg-[#EAF1EE]">مكتمل بالكامل</span>
              </div>
            </div>

            {/* Executive Suites */}
            <div className="p-3 rounded-[12px] bg-[#F2F4F3] border border-[#CDD3D0] space-y-1">
              <div className="flex justify-between font-bold text-[#101111]">
                <span>أجنحة تنفيذية (Executive Suites)</span>
                <span className="font-mono text-[#101111]">12 / 15 محجوزة</span>
              </div>
              <span className="text-[10.5px] text-[#6A7470] block">Floors 14-16 Club Access</span>
              <div className="flex items-center justify-between text-[11px] pt-1 text-[#154230] font-semibold">
                <span>الالتقاط: 80%</span>
                <span className="text-[#6A7470]">3 غرف متبقية</span>
              </div>
            </div>

            {/* Deluxe Rooms */}
            <div className="p-3 rounded-[12px] bg-[#F2F4F3] border border-[#CDD3D0] space-y-1">
              <div className="flex justify-between font-bold text-[#101111]">
                <span>غرف ديلوكس فاخرة (Deluxe)</span>
                <span className="font-mono text-[#101111]">11 / 15 محجوزة</span>
              </div>
              <span className="text-[10.5px] text-[#6A7470] block">Floors 10-12 City View</span>
              <div className="flex items-center justify-between text-[11px] pt-1 text-[#154230] font-semibold">
                <span>الالتقاط: 73.3%</span>
                <span className="text-[#6A7470]">4 غرف متبقية</span>
              </div>
            </div>
          </div>

          <div className="p-2.5 rounded-[10px] bg-[#EAF1EE] border border-[#154230]/20 flex items-center justify-between text-xs text-[#154230]">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>سيتم إعادة الغرف الـ 7 غير المخصصة لمخزون الحجوزات العامة تلقائياً بعد 48 ساعة</span>
            </span>
            <button type="button" className="font-semibold underline">
              تمديد مهلة الإفراج (Release Waiver)
            </button>
          </div>
        </div>
      </div>

      {/* Rooming List & Roster Management */}
      <div className="bg-white rounded-[18px] p-5 border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(16,34,28,0.06)] pb-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#154230]" />
            <div>
              <h3 className="text-sm font-bold text-[#101111]">
                جدول قائمة النزلاء والمشاركين (Rooming List &amp; Roster Management)
              </h3>
              <p className="text-[11px] text-[#6A7470]">
                قائمة النزلاء الرسمية المستوردة لوفد صندوق الاستثمارات العامة مع التحقق اللحظي
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => showToast('تم تعيين الغرف تلقائياً للمشاركين.')}
              className="h-[32px] px-3 rounded-[10px] border border-[#CDD3D0] bg-white text-[#3A4440] hover:bg-[#F2F4F3] font-medium flex items-center gap-1.5 transition-colors"
            >
              <span>تعيين الغرف التلقائي (Auto-Assign)</span>
            </button>
            <button
              type="button"
              onClick={() => showToast('تم استيراد قائمة جديدة عبر CSV.')}
              className="h-[32px] px-3 rounded-[10px] border border-[#CDD3D0] bg-white text-[#3A4440] hover:bg-[#F2F4F3] font-medium flex items-center gap-1.5 transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>استيراد وتحديث القائمة (Import CSV)</span>
            </button>
            <button
              type="button"
              onClick={() => showToast('تمت برمجة جميع بطاقات المفاتيح الذكية للوفد بنجاح.')}
              className="h-[32px] px-3 rounded-[10px] bg-[#154230] text-white hover:bg-[#1B5640] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
            >
              <Key className="w-3.5 h-3.5" />
              <span>إصدار كافة بطاقات الدخول (Bulk Keycard Batch)</span>
            </button>
          </div>
        </div>

        {/* Filter Chips */}
        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setActiveCategoryFilter('all')}
            className={`px-3 py-1 rounded-[10px] transition-colors ${
              activeCategoryFilter === 'all'
                ? 'bg-[#154230] text-white font-bold'
                : 'bg-[#F2F4F3] text-[#3A4440] hover:bg-[#CDD3D0]'
            }`}
          >
            الكل (28)
          </button>
          <button
            type="button"
            onClick={() => setActiveCategoryFilter('royal')}
            className={`px-3 py-1 rounded-[10px] transition-colors ${
              activeCategoryFilter === 'royal'
                ? 'bg-[#154230] text-white font-bold'
                : 'bg-[#F2F4F3] text-[#3A4440] hover:bg-[#CDD3D0]'
            }`}
          >
            أجنحة ملكية (5)
          </button>
          <button
            type="button"
            onClick={() => setActiveCategoryFilter('executive')}
            className={`px-3 py-1 rounded-[10px] transition-colors ${
              activeCategoryFilter === 'executive'
                ? 'bg-[#154230] text-white font-bold'
                : 'bg-[#F2F4F3] text-[#3A4440] hover:bg-[#CDD3D0]'
            }`}
          >
            تنفيذي (12)
          </button>
          <button
            type="button"
            onClick={() => setActiveCategoryFilter('deluxe')}
            className={`px-3 py-1 rounded-[10px] transition-colors ${
              activeCategoryFilter === 'deluxe'
                ? 'bg-[#154230] text-white font-bold'
                : 'bg-[#F2F4F3] text-[#3A4440] hover:bg-[#CDD3D0]'
            }`}
          >
            ديلوكس (11)
          </button>
          <button
            type="button"
            onClick={() => setActiveCategoryFilter('pending_ocr')}
            className={`px-3 py-1 rounded-[10px] transition-colors ${
              activeCategoryFilter === 'pending_ocr'
                ? 'bg-[#5D1E21] text-white font-bold'
                : 'bg-[#F5ECEC] text-[#5D1E21] hover:bg-[#E3D2D3]'
            }`}
          >
            بانتظار الجواز (1)
          </button>
        </div>

        {/* Participants Table matching screenshot */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right border-collapse">
            <thead>
              <tr className="h-10 bg-[#F2F4F3] text-[#6A7470] border-b border-[#CDD3D0] font-medium">
                <th className="px-3">اسم النزيل / العضو الكامل</th>
                <th className="px-3">فئة الإقامة ورقم الغرفة</th>
                <th className="px-3">حالة الهوية / الجواز</th>
                <th className="px-3">رقم الهاتف</th>
                <th className="px-3">الفاتورة الفرعية</th>
                <th className="px-3">تاريخ الوصول والمغادرة</th>
                <th className="px-3">المفتاح الرقمي</th>
                <th className="px-3 text-center">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(16,34,28,0.05)]">
              {filteredRoster.map((p) => (
                <tr key={p.id} className="h-[54px] hover:bg-[#F9FAF9] transition-colors">
                  <td className="px-3">
                    <div className="font-bold text-[#101111]">{p.name}</div>
                    <div className="text-[10.5px] text-[#6A7470]">{p.title}</div>
                  </td>
                  <td className="px-3">
                    <span className="font-bold text-[#101111]">{p.suiteType}</span>
                    <span className="text-[10.5px] text-[#6A7470] block font-mono">
                      Room {p.roomNum}
                    </span>
                  </td>
                  <td className="px-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10.5px] font-semibold ${
                        p.docStatus.includes('موثق')
                          ? 'bg-[#EAF1EE] text-[#154230]'
                          : 'bg-[#F5ECEC] text-[#5D1E21]'
                      }`}
                    >
                      {p.docStatus}
                    </span>
                  </td>
                  <td className="px-3 font-mono text-[#6A7470] text-left">{p.phone}</td>
                  <td className="px-3 font-mono font-semibold text-[#154230]">{p.folioRoute}</td>
                  <td className="px-3 font-mono text-[#6A7470]">{p.dates}</td>
                  <td className="px-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10.5px] font-semibold flex items-center gap-1 ${
                        p.keyStatus === 'encoded'
                          ? 'text-[#154230]'
                          : 'text-[#5D1E21]'
                      }`}
                    >
                      <Key className="w-3 h-3" />
                      <span>{p.keyStatus === 'encoded' ? 'تم قفل المفتاح' : 'معلق لحين التحقق'}</span>
                    </span>
                  </td>
                  <td className="px-3 text-center">
                    <button
                      type="button"
                      onClick={() => showToast(`تم فتح تفاصيل النزيل ${p.name}.`)}
                      className="px-2 py-1 rounded bg-white border border-[#CDD3D0] text-[#3A4440] hover:bg-[#F2F4F3] text-[11px] transition-colors"
                    >
                      تفاصيل
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
