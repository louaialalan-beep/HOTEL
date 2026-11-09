import React, { useState } from 'react';
import {
  Calculator,
  Lock,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Receipt,
  Download,
  Printer,
  RotateCcw,
  Plus,
  Minus,
  CreditCard,
  QrCode,
  DollarSign,
  FileCheck,
} from 'lucide-react';
import { formatSAR } from '../../utils/pmsCalculations';

interface CashieringShiftViewProps {
  onBackToCommand: () => void;
  onCloseShift?: () => void;
}

export const CashieringShiftView: React.FC<CashieringShiftViewProps> = ({
  onBackToCommand,
  onCloseShift,
}) => {
  // Cash denomination counters
  const [denominations, setDenominations] = useState<{ [key: number]: number }>({
    500: 54,
    200: 18,
    100: 22,
    50: 8,
  });
  const [coins, setCoins] = useState<number>(50);
  const [isClosingShift, setIsClosingShift] = useState(false);
  const [isClosed, setIsClosed] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const billsTotal =
    500 * (denominations[500] || 0) +
    200 * (denominations[200] || 0) +
    100 * (denominations[100] || 0) +
    50 * (denominations[50] || 0);

  const totalCounted = billsTotal + coins;
  const expectedDrawer = 33250.0;
  const variance = totalCounted - expectedDrawer;

  const handleCloseShift = () => {
    setIsClosingShift(true);
    setTimeout(() => {
      setIsClosingShift(false);
      setIsClosed(true);
      showToast('تم اعتماد وإغلاق الوردية وطباعة Z-Report بنجاح.');
      if (onCloseShift) onCloseShift();
    }, 1200);
  };

  return (
    <div className="flex-1 overflow-y-auto p-5 space-y-4 select-none bg-[#F2F4F3]" style={{ direction: 'rtl' }}>
      {/* Top Banner matching screen_adc04919.png */}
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
                UI-010
              </span>
              <div>
                <h2 className="text-base font-bold text-[#101111] flex items-center gap-2">
                  <span>إدارة حركات الصندوق والودائع النقدية (Cashiering &amp; Shift Closure)</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#EAF1EE] text-[#154230] font-semibold border border-[#154230]/20">
                    الوردية الصباحية - نقطة مطابقة
                  </span>
                </h2>
                <span className="text-xs text-[#6A7470]">
                  المكاتب الأمامية (Front Office) &gt; المحاسبة والاستقبال (Cashiering)
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={handleCloseShift}
              disabled={isClosingShift || isClosed}
              className="h-[34px] px-3.5 rounded-[10px] bg-[#154230] text-white hover:bg-[#1B5640] font-semibold flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>{isClosed ? '✓ تم إغلاق الوردية' : 'إغلاق الوردية والترحيل (Z-Report)'}</span>
            </button>
            <button
              type="button"
              onClick={() => showToast('تم تجهيز إيداع الخزينة الآمنة (Safe Drop).')}
              className="h-[34px] px-3 rounded-[10px] bg-white border border-[#CDD3D0] text-[#101111] hover:bg-[#F2F4F3] font-medium flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#154230]" />
              <span>ترحيل للخزينة (Safe Drop)</span>
            </button>
            <button
              type="button"
              onClick={() => showToast('تم فتح نافذة استلام تأمين نقدي.')}
              className="h-[34px] px-3 rounded-[10px] bg-white border border-[#CDD3D0] text-[#101111] hover:bg-[#F2F4F3] font-medium flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5 text-[#154230]" />
              <span>استلام تأمين نقدي (Deposit)</span>
            </button>
            <button
              type="button"
              onClick={() => showToast('تم فتح سند صرف نثريات.')}
              className="h-[34px] px-3 rounded-[10px] bg-white border border-[#CDD3D0] text-[#5D1E21] hover:bg-[#F5ECEC] font-medium flex items-center gap-1.5 transition-colors"
            >
              <Minus className="w-3.5 h-3.5" />
              <span>سداد نثريات (Paid-Out)</span>
            </button>
          </div>
        </div>

        {/* 4 Status Header Boxes matching screenshot */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-[rgba(16,34,28,0.06)] text-xs">
          <div className="p-3 rounded-[12px] bg-[#F2F4F3] border border-[#CDD3D0]">
            <span className="text-[10px] text-[#6A7470] block">الكاشير / أمين الصندوق:</span>
            <span className="font-bold text-[#101111] block text-[13px]">فيصل بن سعد الجبرين</span>
            <span className="text-[10.5px] text-[#6A7470] font-mono">المعرف المالي: OP-6819</span>
          </div>

          <div className="p-3 rounded-[12px] bg-[#F2F4F3] border border-[#CDD3D0]">
            <span className="text-[10px] text-[#6A7470] block">صندوق النقد والعهدة:</span>
            <span className="font-bold text-[#101111] block text-[13px]">Drawer #04 - محطة الغربية</span>
            <span className="text-[10.5px] text-[#154230] font-semibold">مشفر ومحمي (Secured Active)</span>
          </div>

          <div className="p-3 rounded-[12px] bg-[#F2F4F3] border border-[#CDD3D0]">
            <span className="text-[10px] text-[#6A7470] block">توقيت فتح الوردية:</span>
            <span className="font-bold text-[#101111] block font-mono text-[13px]">اليوم 07:00:00 ص</span>
            <span className="text-[10.5px] text-[#6A7470]">المدة التشغيلية: 06:45:22 ساعة</span>
          </div>

          <div className="p-3 rounded-[12px] bg-[#EAF1EE] border border-[#154230]/20">
            <span className="text-[10px] text-[#154230] block">حالة المطابقة المحاسبية:</span>
            <span className="font-bold text-[#154230] block text-[13px]">مطابق تماماً (Zero Variance)</span>
            <span className="text-[10.5px] text-[#6A7470]">آخر فحص: منذ 4 دقائق عبر ZATCA</span>
          </div>
        </div>
      </div>

      {/* Financial KPIs Banner */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 text-xs">
        <div className="p-3.5 rounded-[14px] bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
          <span className="text-[10.5px] text-[#6A7470] block">الرصيد الافتتاحي (عهدة)</span>
          <span className="text-lg font-bold font-mono text-[#101111] block my-1">5,000.00</span>
          <span className="text-[10px] text-[#6A7470]">Opening Float عهدة ثابتة</span>
        </div>

        <div className="p-3.5 rounded-[14px] bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
          <span className="text-[10.5px] text-[#154230] block">إجمالي المقبوضات النقدية</span>
          <span className="text-lg font-bold font-mono text-[#154230] block my-1">+32,450.00</span>
          <span className="text-[10px] text-[#154230]">18 معاملة نقدية +24.5%</span>
        </div>

        <div className="p-3.5 rounded-[14px] bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
          <span className="text-[10.5px] text-[#5D1E21] block">المردودات والتأمينات المعادة</span>
          <span className="text-lg font-bold font-mono text-[#5D1E21] block my-1">-4,200.00</span>
          <span className="text-[10px] text-[#5D1E21]">5 سندات صرف نقدية</span>
        </div>

        <div className="p-3.5 rounded-[14px] bg-[#EAF1EE] border border-[#154230]/30 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
          <span className="text-[10.5px] text-[#154230] font-semibold block">الرصيد الدفتري المتوقع</span>
          <span className="text-xl font-bold font-mono text-[#154230] block my-1">33,250.00</span>
          <span className="text-[10px] text-[#154230] font-semibold">SAR المبلغ المطلوب بالدرج</span>
        </div>

        <div className="p-3.5 rounded-[14px] bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
          <span className="text-[10.5px] text-[#6A7470] block">نقاط البيع الإلكترونية (مدى)</span>
          <span className="text-lg font-bold font-mono text-[#101111] block my-1">148,920.00</span>
          <span className="text-[10px] text-[#6A7470]">64 حركة بطاقة مصرفية</span>
        </div>
      </div>

      {/* Main 2-Column: Shift Journal (7 cols) & Cash Denominations Counter (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Shift Journal Table (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-[18px] p-5 border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] space-y-4">
          <div className="flex items-center justify-between border-b border-[rgba(16,34,28,0.06)] pb-3">
            <div className="flex items-center gap-2">
              <Receipt className="w-4 h-4 text-[#154230]" />
              <h3 className="text-sm font-bold text-[#101111]">
                سجل المعاملات النقدية والتأمينات (Shift Journal)
              </h3>
            </div>
            <span className="text-[11px] text-[#6A7470]">العمليات المنفذة على Drawer #04</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right border-collapse">
              <thead>
                <tr className="h-10 bg-[#F2F4F3] text-[#6A7470] border-b border-[#CDD3D0] font-medium">
                  <th className="px-3">رقم السند</th>
                  <th className="px-3">الوقت</th>
                  <th className="px-3">الغرفة / الحجز</th>
                  <th className="px-3">النزيل / المستفيد</th>
                  <th className="px-3">نوع العملية</th>
                  <th className="px-3">المبلغ (SAR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(16,34,28,0.05)]">
                <tr className="h-[52px] hover:bg-[#F9FAF9]">
                  <td className="px-3 font-mono font-bold text-[#101111]">CSH-2409-081</td>
                  <td className="px-3 font-mono text-[#6A7470]">13:38:12</td>
                  <td className="px-3 font-mono text-[#6A7470]">Suite 1204</td>
                  <td className="px-3 font-semibold text-[#101111]">صاحب السمو الأمير فهد آل سعود</td>
                  <td className="px-3">
                    <span className="px-2 py-0.5 rounded text-[10.5px] bg-[#EAF1EE] text-[#154230] font-semibold">
                      تأمين نقدي (Deposit)
                    </span>
                  </td>
                  <td className="px-3 font-mono font-bold text-[#154230]">+15,000.00</td>
                </tr>

                <tr className="h-[52px] hover:bg-[#F9FAF9]">
                  <td className="px-3 font-mono font-bold text-[#101111]">CSH-2409-080</td>
                  <td className="px-3 font-mono text-[#6A7470]">12:54:02</td>
                  <td className="px-3 font-mono text-[#6A7470]">Room 0518</td>
                  <td className="px-3 font-semibold text-[#101111]">د. خالد بن عبد الله الشمري</td>
                  <td className="px-3">
                    <span className="px-2 py-0.5 rounded text-[10.5px] bg-[#EAF1EE] text-[#154230] font-semibold">
                      سداد فاتورة مغادرة
                    </span>
                  </td>
                  <td className="px-3 font-mono font-bold text-[#154230]">+8,450.00</td>
                </tr>

                <tr className="h-[52px] hover:bg-[#F9FAF9]">
                  <td className="px-3 font-mono font-bold text-[#101111]">RFD-2409-012</td>
                  <td className="px-3 font-mono text-[#6A7470]">12:15:40</td>
                  <td className="px-3 font-mono text-[#6A7470]">Villa 03</td>
                  <td className="px-3 font-semibold text-[#101111]">السيد ماركوس فانس</td>
                  <td className="px-3">
                    <span className="px-2 py-0.5 rounded text-[10.5px] bg-[#F5ECEC] text-[#5D1E21] font-semibold">
                      رد متبقي تأمين نقدي
                    </span>
                  </td>
                  <td className="px-3 font-mono font-bold text-[#5D1E21]">-2,500.00</td>
                </tr>

                <tr className="h-[52px] hover:bg-[#F9FAF9]">
                  <td className="px-3 font-mono font-bold text-[#101111]">POT-2409-009</td>
                  <td className="px-3 font-mono text-[#6A7470]">11:05:19</td>
                  <td className="px-3 font-mono text-[#6A7470]">Concierge F0</td>
                  <td className="px-3 font-semibold text-[#101111]">سداد نثريات ضيافة VIP عاجلة</td>
                  <td className="px-3">
                    <span className="px-2 py-0.5 rounded text-[10.5px] bg-[#F5ECEC] text-[#5D1E21] font-semibold">
                      سند نثريات (Paid-Out)
                    </span>
                  </td>
                  <td className="px-3 font-mono font-bold text-[#5D1E21]">-1,700.00</td>
                </tr>

                <tr className="h-[52px] hover:bg-[#F9FAF9]">
                  <td className="px-3 font-mono font-bold text-[#101111]">CSH-2409-079</td>
                  <td className="px-3 font-mono text-[#6A7470]">09:40:11</td>
                  <td className="px-3 font-mono text-[#6A7470]">Room 0820</td>
                  <td className="px-3 font-semibold text-[#101111]">المهندس طارق منصور البواردي</td>
                  <td className="px-3">
                    <span className="px-2 py-0.5 rounded text-[10.5px] bg-[#EAF1EE] text-[#154230] font-semibold">
                      تأمين نقدي إضافي
                    </span>
                  </td>
                  <td className="px-3 font-mono font-bold text-[#154230]">+9,000.00</td>
                </tr>

                <tr className="h-[52px] hover:bg-[#F9FAF9]">
                  <td className="px-3 font-mono font-bold text-[#101111]">FLT-2409-001</td>
                  <td className="px-3 font-mono text-[#6A7470]">07:00:00</td>
                  <td className="px-3 font-mono text-[#6A7470]">Main Safe #01</td>
                  <td className="px-3 font-semibold text-[#101111]">استلام عهدة الوردية الافتتاحية</td>
                  <td className="px-3">
                    <span className="px-2 py-0.5 rounded text-[10.5px] bg-[#F2F4F3] text-[#3A4440] font-semibold">
                      رصيد افتتاحي (Float)
                    </span>
                  </td>
                  <td className="px-3 font-mono font-bold text-[#101111]">5,000.00</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Cash Denominations Counter (5 cols) matching screenshot */}
        <div className="lg:col-span-5 bg-white rounded-[18px] p-5 border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] space-y-4">
          <div className="flex items-center justify-between border-b border-[rgba(16,34,28,0.06)] pb-3">
            <div className="flex items-center gap-2">
              <Calculator className="w-4 h-4 text-[#154230]" />
              <h3 className="text-sm font-bold text-[#101111]">
                جرد الفئات النقدية الفعلية (Cash Counter)
              </h3>
            </div>
            <span className="text-[10px] text-[#6A7470]">Saudi Riyal (SAR)</span>
          </div>

          {/* Denominations rows */}
          <div className="space-y-2 text-xs">
            {/* 500 SAR */}
            <div className="p-2.5 rounded-[10px] bg-[#F2F4F3] flex items-center justify-between">
              <span className="font-bold text-[#101111] w-28">500 ورقة 500 ر.س</span>
              <div className="flex items-center gap-2">
                <span className="text-[#6A7470]">×</span>
                <input
                  type="number"
                  value={denominations[500]}
                  onChange={(e) =>
                    setDenominations({ ...denominations, 500: Number(e.target.value) || 0 })
                  }
                  className="w-16 h-7 px-2 rounded bg-white border border-[#CDD3D0] text-center font-mono font-bold"
                />
              </div>
              <span className="font-bold font-mono text-[#101111] w-24 text-left">
                {formatSAR(500 * (denominations[500] || 0))}
              </span>
            </div>

            {/* 200 SAR */}
            <div className="p-2.5 rounded-[10px] bg-[#F2F4F3] flex items-center justify-between">
              <span className="font-bold text-[#101111] w-28">200 ورقة 200 ر.س</span>
              <div className="flex items-center gap-2">
                <span className="text-[#6A7470]">×</span>
                <input
                  type="number"
                  value={denominations[200]}
                  onChange={(e) =>
                    setDenominations({ ...denominations, 200: Number(e.target.value) || 0 })
                  }
                  className="w-16 h-7 px-2 rounded bg-white border border-[#CDD3D0] text-center font-mono font-bold"
                />
              </div>
              <span className="font-bold font-mono text-[#101111] w-24 text-left">
                {formatSAR(200 * (denominations[200] || 0))}
              </span>
            </div>

            {/* 100 SAR */}
            <div className="p-2.5 rounded-[10px] bg-[#F2F4F3] flex items-center justify-between">
              <span className="font-bold text-[#101111] w-28">100 ورقة 100 ر.س</span>
              <div className="flex items-center gap-2">
                <span className="text-[#6A7470]">×</span>
                <input
                  type="number"
                  value={denominations[100]}
                  onChange={(e) =>
                    setDenominations({ ...denominations, 100: Number(e.target.value) || 0 })
                  }
                  className="w-16 h-7 px-2 rounded bg-white border border-[#CDD3D0] text-center font-mono font-bold"
                />
              </div>
              <span className="font-bold font-mono text-[#101111] w-24 text-left">
                {formatSAR(100 * (denominations[100] || 0))}
              </span>
            </div>

            {/* 50 SAR */}
            <div className="p-2.5 rounded-[10px] bg-[#F2F4F3] flex items-center justify-between">
              <span className="font-bold text-[#101111] w-28">50 ورقة 50 ر.س</span>
              <div className="flex items-center gap-2">
                <span className="text-[#6A7470]">×</span>
                <input
                  type="number"
                  value={denominations[50]}
                  onChange={(e) =>
                    setDenominations({ ...denominations, 50: Number(e.target.value) || 0 })
                  }
                  className="w-16 h-7 px-2 rounded bg-white border border-[#CDD3D0] text-center font-mono font-bold"
                />
              </div>
              <span className="font-bold font-mono text-[#101111] w-24 text-left">
                {formatSAR(50 * (denominations[50] || 0))}
              </span>
            </div>

            {/* Coins */}
            <div className="p-2.5 rounded-[10px] bg-[#F2F4F3] flex items-center justify-between">
              <span className="font-bold text-[#101111] w-28">فكة وعملات معدنية</span>
              <div className="flex items-center gap-2">
                <span className="text-[#6A7470]">مباشر:</span>
                <input
                  type="number"
                  value={coins}
                  onChange={(e) => setCoins(Number(e.target.value) || 0)}
                  className="w-16 h-7 px-2 rounded bg-white border border-[#CDD3D0] text-center font-mono font-bold"
                />
              </div>
              <span className="font-bold font-mono text-[#101111] w-24 text-left">
                {formatSAR(coins)}
              </span>
            </div>
          </div>

          {/* Cash Totals & Balance Status matching screenshot */}
          <div className="p-4 rounded-[14px] bg-[#EAF1EE] border border-[#154230]/30 space-y-3 text-xs">
            <div className="flex justify-between items-baseline">
              <span className="text-[#154230] font-semibold">إجمالي النقد المعدود فعلياً:</span>
              <span className="text-2xl font-bold font-mono text-[#154230]">
                {formatSAR(totalCounted)}
              </span>
            </div>

            <div className="flex justify-between items-center text-[#6A7470] pt-1 border-t border-[#154230]/20">
              <span>الرصيد الدفتري المطلوب:</span>
              <span className="font-mono font-semibold text-[#101111]">{formatSAR(expectedDrawer)}</span>
            </div>

            <div className="flex justify-between items-center pt-1 border-t border-[#154230]/20">
              <span className="text-[#154230] font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>حالة التسوية: مطابقة 100% (Balanced)</span>
              </span>
              <span className="font-mono font-bold text-[#154230]">الفارق: {formatSAR(variance)}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => showToast('تم حفظ مسودة جرد الصندوق بنجاح.')}
              className="w-full h-10 rounded-[10px] border border-[#CDD3D0] bg-white text-[#101111] hover:bg-[#F2F4F3] font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <FileCheck className="w-3.5 h-3.5 text-[#154230]" />
              <span>تأكيد جرد الدرج وحفظ المسودة</span>
            </button>
            <button
              type="button"
              onClick={handleCloseShift}
              disabled={isClosingShift || isClosed}
              className="w-full h-11 rounded-[10px] bg-[#154230] hover:bg-[#1B5640] text-white font-bold text-xs shadow-md transition-colors flex items-center justify-center gap-1.5 cursor-pointer active:scale-98"
            >
              <Lock className="w-4 h-4" />
              <span>
                {isClosingShift
                  ? 'جاري ترحيل الأرصدة وإصدار Z-Report...'
                  : isClosed
                  ? '✓ تم إغلاق الصندوق نهائياً'
                  : 'اعتماد وإغلاق الصندوق نهائياً (Z-Reading Protocol)'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Compliance & Digital Signatures Bar */}
      <div className="h-12 px-5 bg-white rounded-[14px] border border-[rgba(16,34,28,0.07)] flex items-center justify-between text-xs text-[#6A7470]">
        <div className="flex items-center gap-4">
          <span className="font-semibold text-[#101111]">توقيع الكاشير الرقمي:</span>
          <span className="text-[#154230] font-semibold">فيصل الجبرين (OP-6819) - مؤكد</span>
          <span>•</span>
          <span className="font-mono text-[#6A7470]">UUID: b28f-7c19-98aa (ZATCA Phase 2)</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[#6A7470]">اعتماد المشرف المالي: سلطان العتيبي (SUP-1102)</span>
          <span className="w-2 h-2 rounded-full bg-[#154230]"></span>
        </div>
      </div>
    </div>
  );
};
