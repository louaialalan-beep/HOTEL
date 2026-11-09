import React, { useState } from 'react';
import {
  CreditCard,
  Building,
  Receipt,
  ArrowRight,
  ArrowLeftRight,
  CheckCircle2,
  Printer,
  QrCode,
  Lock,
  Plus,
  ShieldCheck,
  FileText,
  Trash2,
  Percent,
  Download,
  Share2,
} from 'lucide-react';
import { formatSAR } from '../../utils/pmsCalculations';

interface FolioManagementViewProps {
  onBackToCommand: () => void;
  guestName?: string;
}

interface FolioItem {
  id: string;
  time: string;
  posSource: string;
  description: string;
  grossAmountSAR: number;
  vatSAR: number;
  netSAR: number;
  folio: 'A' | 'B' | 'C';
  refId: string;
  cashier: string;
}

const INITIAL_ITEMS: FolioItem[] = [
  {
    id: 'tx-1',
    refId: 'TX-99042',
    time: '2025-05-18 11:15:22',
    posSource: 'Caviar Bar Lounge',
    description: 'Beluga Imperial Selection 50g • Signed by Royal Guest',
    grossAmountSAR: 2800.0,
    vatSAR: 365.22,
    netSAR: 2434.78,
    folio: 'A',
    cashier: 'F&B-Staff #82',
  },
  {
    id: 'tx-2',
    refId: 'TX-99015',
    time: '2025-05-18 09:40:10',
    posSource: 'Guerlain Imperial Spa',
    description: 'برنامج العناية بالعود الملكي والتدليك الخاص (90 دقيقة) • Jean-Paul',
    grossAmountSAR: 1950.0,
    vatSAR: 254.35,
    netSAR: 1695.65,
    folio: 'A',
    cashier: 'Spa-Desk #63',
  },
  {
    id: 'tx-3',
    refId: 'TX-98710',
    time: '2025-05-17 08:05:12',
    posSource: 'Mini-Bar Royal',
    description: 'عصائر طبيعية فاخرة ومكسرات بلاتينية • Restocked & Verified by HK #14',
    grossAmountSAR: 900.0,
    vatSAR: 117.39,
    netSAR: 782.61,
    folio: 'A',
    cashier: 'HK-Supervisor',
  },
  {
    id: 'tx-4',
    refId: 'TX-98920',
    time: '2025-05-18 02:00:00',
    posSource: 'Room Night Audit',
    description: 'إقامة الجناح الملكي الخاصة (ليلة 1 من 4) + المرافق • Suite 402',
    grossAmountSAR: 24000.0,
    vatSAR: 3130.43,
    netSAR: 20869.57,
    folio: 'B',
    cashier: 'SYSTEM_AUTO',
  },
  {
    id: 'tx-5',
    refId: 'TX-98845',
    time: '2025-05-17 18:30:15',
    posSource: 'Fleet Logistics',
    description: 'باقة السائق الخاص Rolls-Royce Phantom (مطار الملك خالد) • Chauffeur Unit #04',
    grossAmountSAR: 4800.0,
    vatSAR: 626.09,
    netSAR: 4173.91,
    folio: 'B',
    cashier: 'Concierge-Lead',
  },
  {
    id: 'tx-6',
    refId: 'TX-98780',
    time: '2025-05-17 15:10:44',
    posSource: 'Boardroom Services',
    description: 'حجز قاعة الاجتماعات التنفيذية VIP وصالون الضيافة (4 ساعات) • Conf-402',
    grossAmountSAR: 4000.0,
    vatSAR: 521.74,
    netSAR: 3478.26,
    folio: 'B',
    cashier: 'Events-Mgr #11',
  },
];

export const FolioManagementView: React.FC<FolioManagementViewProps> = ({
  onBackToCommand,
  guestName = 'صاحب السمو الملكي الأمير فيصل بن خالد بن عبد العزيز',
}) => {
  const [items, setItems] = useState<FolioItem[]>(INITIAL_ITEMS);
  const [activeTab, setActiveTab] = useState<'all' | 'journal'>('all');
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const folioAItems = items.filter((i) => i.folio === 'A');
  const folioBItems = items.filter((i) => i.folio === 'B');
  const folioCItems = items.filter((i) => i.folio === 'C');

  const folioATotal = folioAItems.reduce((acc, curr) => acc + curr.grossAmountSAR, 0);
  const folioBTotal = folioBItems.reduce((acc, curr) => acc + curr.grossAmountSAR, 0);
  const folioCTotal = folioCItems.reduce((acc, curr) => acc + curr.grossAmountSAR, 0);

  const moveAllAToB = () => {
    setItems((prev) => prev.map((item) => (item.folio === 'A' ? { ...item, folio: 'B' } : item)));
    showToast('تم نقل جميع بنود المحفظة الشخصية (A) إلى المحفظة المؤسسية (B) بنجاح.');
  };

  const handleMoveItem = (id: string, targetFolio: 'A' | 'B' | 'C') => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, folio: targetFolio } : item))
    );
    showToast(`تم تحويل البند إلى المحفظة (${targetFolio}).`);
  };

  return (
    <div className="flex-1 overflow-y-auto p-5 space-y-4 select-none bg-[#F2F4F3]" style={{ direction: 'rtl' }}>
      {/* Top Banner matching screen_a9f01006.png */}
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
                UI-005
              </span>
              <h2 className="text-base font-bold text-[#101111] flex items-center gap-2">
                <span>{guestName}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#F7F1E6] text-[#6B5229] border border-[#D2B887] font-semibold">
                  VIP Tier 1 - Royal Sovereign ☆
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#EAF1EE] text-[#154230] font-semibold">
                  مقيم حالياً In-House
                </span>
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-[10px] bg-[#F2F4F3] border border-[#CDD3D0] font-mono">
              الجناح: Suite 402 West
            </span>
            <span className="px-2.5 py-1 rounded-[10px] bg-[#F2F4F3] border border-[#CDD3D0] font-mono">
              رقم الحجز: RES-88421
            </span>
            <span className="px-2.5 py-1 rounded-[10px] bg-[#F7F1E6] text-[#6B5229] border border-[#D2B887] font-mono font-bold">
              الضمان المعتمد: Pre-Auth 50,000 SAR
            </span>
          </div>
        </div>

        {/* Financial KPI Summary Bar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-[rgba(16,34,28,0.06)] text-xs">
          <div className="p-3 rounded-[12px] bg-[#F2F4F3] flex items-center justify-between">
            <span className="text-[#6A7470]">إجمالي الحركات المفوترة (Billed):</span>
            <span className="text-base font-bold font-mono text-[#101111]">
              {formatSAR(folioATotal + folioBTotal + folioCTotal)}
            </span>
          </div>
          <div className="p-3 rounded-[12px] bg-[#EAF1EE] flex items-center justify-between">
            <span className="text-[#154230]">المدفوع والضمان المعتمد (Paid):</span>
            <span className="text-base font-bold font-mono text-[#154230]">
              {formatSAR(folioATotal + folioBTotal + folioCTotal)}
            </span>
          </div>
          <div className="p-3 rounded-[12px] bg-[#EAF1EE] flex items-center justify-between border border-[#154230]/20">
            <div className="flex items-center gap-1.5 text-[#154230]">
              <CheckCircle2 className="w-4 h-4" />
              <span className="font-semibold">الرصيد المستحق (Balance):</span>
            </div>
            <span className="text-base font-bold font-mono text-[#154230]">0.00 SAR (مغطى بالضمان)</span>
          </div>
        </div>

        {/* Action Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={moveAllAToB}
              className="h-[34px] px-3 rounded-[10px] bg-white border border-[#CDD3D0] text-[#101111] hover:bg-[#F2F4F3] font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-[#154230]" />
              <span>تحويل مالي بين المحافظ (Transfer Charges)</span>
            </button>
            <button
              type="button"
              className="h-[34px] px-3 rounded-[10px] bg-white border border-[#CDD3D0] text-[#3A4440] hover:bg-[#F2F4F3] font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>سحب ونقل البنود (Drag &amp; Drop Active)</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => showToast('تمت التسوية الفورية للبنود المحددة بنجاح.')}
              className="h-[34px] px-3 rounded-[10px] bg-[#154230] text-white hover:bg-[#1B5640] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
            >
              <Receipt className="w-3.5 h-3.5" />
              <span>تسوية فورية (Settle Selected)</span>
            </button>
            <div className="h-[34px] px-3 rounded-[10px] bg-[#EAF1EE] border border-[#154230]/30 text-[#154230] font-semibold flex items-center gap-1.5">
              <QrCode className="w-4 h-4" />
              <span>ZATCA Phase-2 Validated</span>
            </div>
          </div>
        </div>
      </div>

      {/* Split Folio Side-by-Side Containers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Folio A: Personal Folio (5 cols) */}
        <div className="lg:col-span-6 bg-white rounded-[18px] p-5 border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] space-y-4">
          <div className="flex items-center justify-between border-b border-[rgba(16,34,28,0.06)] pb-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#10221C] text-white flex items-center justify-center font-bold text-xs">
                  A
                </span>
                <h3 className="text-sm font-bold text-[#101111]">
                  محفظة النفقات الشخصية (Personal Folio)
                </h3>
              </div>
              <p className="text-[11px] text-[#6A7470] mt-0.5">
                السداد: بطاقة بنكية شخصية / نقدية معتمدة
              </p>
            </div>
            <div className="text-left">
              <span className="text-[10px] text-[#6A7470] block">رصيد Folio A:</span>
              <span className="text-base font-bold font-mono text-[#101111]">
                {formatSAR(folioATotal)}
              </span>
            </div>
          </div>

          {/* Folio A Items Table */}
          <div className="space-y-2">
            <span className="text-[10.5px] font-semibold text-[#6A7470] block">
              {folioAItems.length} بنود مدرجة في الحساب الشخصي:
            </span>
            <div className="space-y-1.5">
              {folioAItems.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-[12px] bg-[#F2F4F3] border border-[#CDD3D0] flex items-center justify-between text-xs hover:border-[#154230] transition-colors"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#101111]">{item.description}</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-white text-[#6A7470] border border-[#CDD3D0]">
                        {item.posSource}
                      </span>
                    </div>
                    <div className="text-[10.5px] text-[#6A7470] flex items-center gap-2 font-mono">
                      <span>{item.time}</span>
                      <span>•</span>
                      <span>Ref: {item.refId}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-bold font-mono text-[#101111] text-[13px]">
                      {formatSAR(item.grossAmountSAR)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleMoveItem(item.id, 'B')}
                      title="نقل إلى المحفظة B"
                      className="text-[10px] px-2 py-1 rounded bg-white border border-[#CDD3D0] text-[#154230] hover:bg-[#EAF1EE] transition-colors font-medium cursor-pointer"
                    >
                      نقل لـ B &rarr;
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Financial Breakdown Folio A */}
          <div className="p-3 rounded-[12px] bg-[#F9FAF9] border border-[rgba(16,34,28,0.06)] space-y-1 text-xs">
            <div className="flex justify-between text-[#6A7470]">
              <span>المجموع الفرعي الخاضع للضريبة (Subtotal Excl. Tax):</span>
              <span className="font-mono">
                {formatSAR(folioATotal - folioAItems.reduce((acc, c) => acc + c.vatSAR, 0))}
              </span>
            </div>
            <div className="flex justify-between text-[#6A7470]">
              <span>ضريبة القيمة المضافة (VAT 15% ZATCA):</span>
              <span className="font-mono">
                {formatSAR(folioAItems.reduce((acc, c) => acc + c.vatSAR, 0))}
              </span>
            </div>
            <div className="flex justify-between font-bold text-[#101111] pt-1 border-t border-[rgba(16,34,28,0.06)]">
              <span>الإجمالي النهائي للمحفظة A:</span>
              <span className="font-mono text-[#154230]">{formatSAR(folioATotal)}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => showToast('تم سداد الحساب الشخصي بالبطاقة الائتمانية بنجاح.')}
              className="flex-1 h-[36px] rounded-[10px] bg-[#154230] text-white hover:bg-[#1B5640] font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>سداد فوري للبطاقة الشخصية</span>
            </button>
            <button
              type="button"
              onClick={moveAllAToB}
              className="h-[36px] px-3 rounded-[10px] border border-[#CDD3D0] bg-white text-[#3A4440] hover:bg-[#F2F4F3] font-medium text-xs transition-colors cursor-pointer"
            >
              نقل الكل إلى B
            </button>
          </div>
        </div>

        {/* Folio B: Corporate Master Ledger (6 cols) */}
        <div className="lg:col-span-6 bg-white rounded-[18px] p-5 border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] space-y-4">
          <div className="flex items-center justify-between border-b border-[rgba(16,34,28,0.06)] pb-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#154230] text-white flex items-center justify-center font-bold text-xs">
                  B
                </span>
                <h3 className="text-sm font-bold text-[#101111]">
                  محفظة الاعتماد الدبلوماسي والمؤسسي (Corporate Master)
                </h3>
              </div>
              <p className="text-[11px] text-[#6A7470] mt-0.5">
                الجهة الضامنة: أرامكو السعودية / التمثيل الدبلوماسي (ARAMCO-CORP-902)
              </p>
            </div>
            <div className="text-left">
              <span className="text-[10px] text-[#6A7470] block">رصيد Folio B:</span>
              <span className="text-base font-bold font-mono text-[#154230]">
                {formatSAR(folioBTotal)}
              </span>
            </div>
          </div>

          {/* Folio B Items Table */}
          <div className="space-y-2">
            <span className="text-[10.5px] font-semibold text-[#6A7470] block">
              {folioBItems.length} بنود محولة للحساب المؤسسي المعتمد:
            </span>
            <div className="space-y-1.5">
              {folioBItems.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-[12px] bg-[#F2F4F3] border border-[#CDD3D0] flex items-center justify-between text-xs hover:border-[#154230] transition-colors"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#101111]">{item.description}</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-white text-[#154230] border border-[#154230]/20 font-semibold">
                        {item.posSource}
                      </span>
                    </div>
                    <div className="text-[10.5px] text-[#6A7470] flex items-center gap-2 font-mono">
                      <span>{item.time}</span>
                      <span>•</span>
                      <span>Ref: {item.refId}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-bold font-mono text-[#101111] text-[13px]">
                      {formatSAR(item.grossAmountSAR)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleMoveItem(item.id, 'A')}
                      title="إعادة للمحفظة الشخصية A"
                      className="text-[10px] px-2 py-1 rounded bg-white border border-[#CDD3D0] text-[#3A4440] hover:bg-[#EAF1EE] transition-colors font-medium cursor-pointer"
                    >
                      &larr; رجوع لـ A
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Financial Breakdown Folio B */}
          <div className="p-3 rounded-[12px] bg-[#F9FAF9] border border-[rgba(16,34,28,0.06)] space-y-1 text-xs">
            <div className="flex justify-between text-[#6A7470]">
              <span>المجموع الخاضع للضريبة المؤسسية:</span>
              <span className="font-mono">
                {formatSAR(folioBTotal - folioBItems.reduce((acc, c) => acc + c.vatSAR, 0))}
              </span>
            </div>
            <div className="flex justify-between text-[#6A7470]">
              <span>ضريبة القيمة المضافة (VAT 15% ZATCA B2B):</span>
              <span className="font-mono">
                {formatSAR(folioBItems.reduce((acc, c) => acc + c.vatSAR, 0))}
              </span>
            </div>
            <div className="flex justify-between font-bold text-[#101111] pt-1 border-t border-[rgba(16,34,28,0.06)]">
              <span>الإجمالي النهائي الموجه لحساب الشركة:</span>
              <span className="font-mono text-[#154230]">{formatSAR(folioBTotal)}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => showToast('تم الترحيل المباشر إلى دفتر حساب الشركات (City Ledger ARAMCO).')}
              className="flex-1 h-[36px] rounded-[10px] bg-[#154230] text-white hover:bg-[#1B5640] font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Building className="w-3.5 h-3.5" />
              <span>ترحيل مباشر إلى دفتر حساب الشركات (City Ledger)</span>
            </button>
            <button
              type="button"
              onClick={() => showToast('تم تصدير ملف ZATCA Phase-2 XML المعتمد.')}
              className="h-[36px] px-3 rounded-[10px] border border-[#CDD3D0] bg-white text-[#154230] hover:bg-[#F2F4F3] font-semibold text-xs transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>B2B ZATCA XML</span>
            </button>
          </div>
        </div>
      </div>

      {/* Folio C: Entourage & Incidentals Banner */}
      <div className="bg-white rounded-[18px] p-4 border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#A6824A] text-white flex items-center justify-center font-bold">
            C
          </div>
          <div>
            <h4 className="font-bold text-[#101111] text-[13px]">
              Folio C: محفظة مرافقين وحسابات فرعية (Entourage / Incidental)
            </h4>
            <p className="text-[#6A7470] text-[11px]">
              مخصصة لرسوم الغرف الملحقة بالمرافقين، الوفد الأمني، والخدمات التابعة (رصيد حالي: 0.00 SAR).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => showToast('تم تجميد وترحيل الأرصدة.')}
            className="h-[32px] px-3 rounded-[10px] border border-[#CDD3D0] bg-white text-[#3A4440] hover:bg-[#F2F4F3] font-medium flex items-center gap-1.5 transition-colors"
          >
            <Lock className="w-3 h-3" />
            <span>تجميد وترحيل الأرصدة</span>
          </button>
          <button
            type="button"
            onClick={() => showToast('تم فتح محفظة فرعية جديدة.')}
            className="h-[32px] px-3 rounded-[10px] bg-[#F2F4F3] border border-[#CDD3D0] text-[#101111] hover:bg-[#EAF1EE] font-medium flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-3 h-3" />
            <span>إضافة محفظة فرعية + Folio</span>
          </button>
        </div>
      </div>

      {/* Live Transaction Journal Table */}
      <div className="bg-white rounded-[18px] p-5 border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] space-y-3">
        <div className="flex items-center justify-between border-b border-[rgba(16,34,28,0.06)] pb-3">
          <div className="flex items-center gap-2">
            <Receipt className="w-4 h-4 text-[#154230]" />
            <h3 className="text-sm font-bold text-[#101111]">
              سجل الحركات المالية المباشرة والتدقيق اللحظي (Transaction Journal Live)
            </h3>
          </div>
          <span className="text-[11px] text-[#154230] font-semibold bg-[#EAF1EE] px-2 py-0.5 rounded border border-[#154230]/20">
            صلاحية المشرف: Supervisor Authorized
          </span>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right border-collapse">
            <thead>
              <tr className="h-10 bg-[#F2F4F3] text-[#6A7470] border-b border-[#CDD3D0] font-medium">
                <th className="px-3">رقم المرجع (Ref ID)</th>
                <th className="px-3">التاريخ والدقيقة</th>
                <th className="px-3">المحفظة</th>
                <th className="px-3">منفذ البيع (Outlet)</th>
                <th className="px-3">وصف العملية والتفاصيل الضريبية</th>
                <th className="px-3">منفذ العملية (Cashier)</th>
                <th className="px-3">المبلغ الصافي</th>
                <th className="px-3">ضريبة 15%</th>
                <th className="px-3">الإجمالي (SAR)</th>
                <th className="px-3 text-center">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(16,34,28,0.05)]">
              {items.map((row) => (
                <tr key={row.id} className="h-[54px] hover:bg-[#F9FAF9] transition-colors">
                  <td className="px-3 font-mono font-bold text-[#101111]">{row.refId}</td>
                  <td className="px-3 text-[#6A7470] font-mono">{row.time}</td>
                  <td className="px-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${
                        row.folio === 'A'
                          ? 'bg-[#10221C] text-white'
                          : row.folio === 'B'
                          ? 'bg-[#154230] text-white'
                          : 'bg-[#A6824A] text-white'
                      }`}
                    >
                      Folio {row.folio}
                    </span>
                  </td>
                  <td className="px-3 font-medium text-[#101111]">{row.posSource}</td>
                  <td className="px-3 text-[#3A4440] max-w-xs truncate">{row.description}</td>
                  <td className="px-3 font-mono text-[#6A7470]">{row.cashier}</td>
                  <td className="px-3 font-mono text-[#6A7470]">{formatSAR(row.netSAR)}</td>
                  <td className="px-3 font-mono text-[#6A7470]">{formatSAR(row.vatSAR)}</td>
                  <td className="px-3 font-mono font-bold text-[#154230]">{formatSAR(row.grossAmountSAR)}</td>
                  <td className="px-3 text-center">
                    <button
                      type="button"
                      onClick={() => showToast(`تمت مراجعة القيد ${row.refId}.`)}
                      className="px-2 py-1 rounded bg-white border border-[#CDD3D0] text-[#3A4440] hover:bg-[#F2F4F3] text-[11px] transition-colors"
                    >
                      تدقيق
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Peripherals & Security Footer */}
      <div className="h-10 px-4 bg-white rounded-[12px] border border-[rgba(16,34,28,0.07)] flex items-center justify-between text-xs text-[#6A7470]">
        <div className="flex items-center gap-4">
          <span className="font-semibold text-[#101111]">الأجهزة الطرفية:</span>
          <span className="flex items-center gap-1.5 text-[#154230] font-medium">
            <span className="w-2 h-2 rounded-full bg-[#154230]"></span> Epson ZATCA Printer (Paper OK)
          </span>
          <span className="flex items-center gap-1.5 text-[#154230] font-medium">
            <span className="w-2 h-2 rounded-full bg-[#154230]"></span> Desko Passport Reader (Ready)
          </span>
          <span className="flex items-center gap-1.5 text-[#154230] font-medium">
            <span className="w-2 h-2 rounded-full bg-[#154230]"></span> Assa Abloy / VingCard (Encrypted)
          </span>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-[#6A7470]">
          <span>Cryptographic Stamp: SHA-256 Validated</span>
          <span>•</span>
          <span>Invoice Clearance: ZATCA Portal Cleared</span>
        </div>
      </div>

      {/* Toast Alert */}
      {toast && (
        <div className="fixed bottom-10 left-10 z-50 px-4 py-2.5 rounded-[12px] bg-[#101111] text-white text-xs font-semibold shadow-lg border border-[rgba(255,255,255,0.15)] flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#154230] animate-pulse"></span>
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
};
