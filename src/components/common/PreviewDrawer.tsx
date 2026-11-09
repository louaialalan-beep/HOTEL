import React, { useState } from 'react';
import {
  X,
  User,
  Crown,
  Key,
  DoorOpen,
  Receipt,
  Phone,
  Calendar,
  Sparkles,
  Clock,
  Printer,
  Share2,
  CheckCircle2,
  AlertTriangle,
  CreditCard,
  Wifi,
} from 'lucide-react';
import { ReservationRecord, RoomRecord } from '../../types/pms';
import { formatSAR, formatUSD } from '../../utils/pmsCalculations';
import { QuickActionDropdown } from './QuickActionDropdown';

interface PreviewDrawerProps {
  reservation?: ReservationRecord | null;
  room?: RoomRecord | null;
  onClose: () => void;
  onCheckIn?: (resId: string) => void;
  onCheckOut?: (resId: string) => void;
  onEncodeKey?: (roomNumber: string) => void;
  onActionClick: (actionKey: string, guestName?: string) => void;
}

export const PreviewDrawer: React.FC<PreviewDrawerProps> = ({
  reservation,
  room,
  onClose,
  onCheckIn,
  onCheckOut,
  onEncodeKey,
  onActionClick,
}) => {
  const [keyEncodingSuccess, setKeyEncodingSuccess] = useState(false);

  if (!reservation && !room) return null;

  const handleProgramKey = () => {
    if (reservation?.roomNumber || room?.roomNumber) {
      setKeyEncodingSuccess(true);
      if (onEncodeKey) {
        onEncodeKey(reservation?.roomNumber || room!.roomNumber);
      }
      setTimeout(() => setKeyEncodingSuccess(false), 3000);
    }
  };

  const guestName = reservation?.guestName || room?.occupantName || 'غرفة شاغرة ومتاحة';
  const roomNumber = reservation?.roomNumber || room?.roomNumber || '---';
  const categoryLabel =
    reservation?.suiteType || room?.categoryLabel || 'جناح ملكي فاخر';
  const folioSAR = reservation?.folioBalanceSAR ?? 0;

  return (
    <aside
      className="w-[432px] min-w-[432px] h-full bg-white border-s border-[rgba(16,34,28,0.08)] flex flex-col justify-between select-none z-10 animate-in slide-in-from-left-4 duration-150"
      style={{ direction: 'rtl' }}
    >
      {/* Drawer Header */}
      <div className="h-14 px-5 border-b border-[rgba(16,34,28,0.06)] flex items-center justify-between bg-white">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-[10px] bg-[#EAF1EE] text-[#154230] flex items-center justify-center font-bold">
            <DoorOpen className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-[14px] font-bold text-[#101111] flex items-center gap-1.5">
              <span>تفاصيل الغرفة {roomNumber}</span>
              {reservation?.guestTier && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#F7F1E6] text-[#6B5229] font-semibold border border-[#D2B887]">
                  {reservation.guestTier}
                </span>
              )}
            </h3>
            <p className="text-[11px] text-[#6A7470]">{categoryLabel}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-8 h-8 rounded-[10px] hover:bg-[#F2F4F3] flex items-center justify-center text-[#6A7470] hover:text-[#101111] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Drawer Content */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {/* Guest Profile Card */}
        <div className="rounded-[18px] p-4 bg-[#F2F4F3] border border-[#CDD3D0] space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full bg-[#154230] text-white flex items-center justify-center font-bold text-sm">
                {guestName.charAt(0)}
              </div>
              <div>
                <h4 className="text-[14px] font-bold text-[#101111]">{guestName}</h4>
                <div className="text-xs text-[#6A7470] flex items-center gap-2">
                  <span>{reservation?.code || 'RES-LIVE'}</span>
                  <span>•</span>
                  <span>{reservation?.channel || 'Direct VIP'}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onActionClick('guest_crm', guestName)}
                  className="text-[11px] text-[#154230] font-semibold hover:underline block mt-0.5"
                >
                  عرض ملف النزيل الكامل (Guest 360°) &larr;
                </button>
              </div>
            </div>


            {reservation?.status && (
              <span
                className={`h-6 px-2.5 rounded-full text-xs font-semibold flex items-center gap-1.5 ${
                  reservation.status === 'in_house'
                    ? 'bg-[#EAF1EE] text-[#154230]'
                    : reservation.status === 'arriving_today'
                    ? 'bg-[#F7F1E6] text-[#6B5229] border border-[#D2B887]'
                    : reservation.status === 'departing_today'
                    ? 'bg-[#F5ECEC] text-[#5D1E21] border border-[#E3D2D3]'
                    : 'bg-white text-[#3A4440] border border-[#CDD3D0]'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                <span>
                  {reservation.status === 'in_house'
                    ? 'مقيم حالياً'
                    : reservation.status === 'arriving_today'
                    ? 'وصول اليوم'
                    : reservation.status === 'departing_today'
                    ? 'مغادرة اليوم'
                    : 'قيد الانتظار'}
                </span>
              </span>
            )}
          </div>

          {/* Quick Contact & Details Grid */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[rgba(16,34,28,0.06)] text-xs">
            <div>
              <span className="text-[#6A7470] block">تاريخ الوصول</span>
              <span className="font-semibold text-[#101111]">
                {reservation?.checkInDate || '2026-10-29'}{' '}
                {reservation?.checkInTime ? `(${reservation.checkInTime})` : ''}
              </span>
            </div>
            <div>
              <span className="text-[#6A7470] block">تاريخ المغادرة</span>
              <span className="font-semibold text-[#101111]">
                {reservation?.checkOutDate || '2026-11-04'}{' '}
                {reservation?.checkOutTime ? `(${reservation.checkOutTime})` : ''}
              </span>
            </div>
            <div>
              <span className="text-[#6A7470] block">فئة الإقامة والوجبات</span>
              <span className="font-semibold text-[#101111]">
                {reservation?.boardBasis || 'Full Board (FB)'}
              </span>
            </div>
            <div>
              <span className="text-[#6A7470] block">عدد النزلاء</span>
              <span className="font-semibold text-[#101111]">
                {reservation?.adultsCount ?? 2} بالغين • {reservation?.childrenCount ?? 1} أطفال
              </span>
            </div>
          </div>

          {reservation?.notes && (
            <div className="p-2.5 rounded-[10px] bg-white border border-[#CDD3D0] text-xs text-[#3A4440]">
              <span className="font-bold text-[#101111] block mb-0.5">ملاحظات الحجز:</span>
              <span>{reservation.notes}</span>
            </div>
          )}
        </div>

        {/* Financial Folio Balance Card */}
        <div className="rounded-[18px] p-4 bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Receipt className="w-4 h-4 text-[#154230]" />
              <h4 className="text-[13.5px] font-bold text-[#101111]">
                كشف الحساب والفوترة (Folio Balance)
              </h4>
            </div>
            <span
              className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                folioSAR > 0
                  ? 'bg-[#F5ECEC] text-[#5D1E21] border border-[#E3D2D3]'
                  : 'bg-[#EAF1EE] text-[#154230]'
              }`}
            >
              {folioSAR > 0 ? 'مستحق السداد' : 'حساب مصفى'}
            </span>
          </div>

          <div className="flex items-baseline justify-between py-1">
            <span className="text-xs text-[#6A7470]">الرصيد المستحق:</span>
            <div className="text-left">
              <span className="text-xl font-bold text-[#101111]">
                {formatSAR(folioSAR)}
              </span>
              <span className="text-xs text-[#6A7470] mr-2">
                ({formatUSD(folioSAR / 3.75)})
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2 border-t border-[rgba(16,34,28,0.06)]">
            <button
              type="button"
              onClick={() => onActionClick('view_folio', guestName)}
              className="flex-1 h-[34px] px-3 rounded-[10px] text-xs font-semibold bg-[#154230] text-white hover:bg-[#1B5640] transition-colors flex items-center justify-center gap-1.5"
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>تسوية الفاتورة والمدفوعات</span>
            </button>
            <button
              type="button"
              onClick={() => onActionClick('print_invoice', guestName)}
              className="h-[34px] px-3 rounded-[10px] text-xs font-medium border border-[#CDD3D0] bg-white text-[#3A4440] hover:bg-[#F2F4F3] transition-colors flex items-center gap-1"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>طباعة</span>
            </button>
          </div>
        </div>

        {/* Smart Key Encoder (VingCard / Salto RFID) */}
        <div className="rounded-[18px] p-4 bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Key className="w-4 h-4 text-[#A6824A]" />
              <h4 className="text-[13.5px] font-bold text-[#101111]">
                جهاز تشفير المفاتيح الذكية (Smart Key)
              </h4>
            </div>
            <div className="flex items-center gap-1 text-[11px] text-[#154230]">
              <span className="w-2 h-2 rounded-full bg-[#154230] animate-pulse"></span>
              <span>Salto Station #01 متصل</span>
            </div>
          </div>

          <p className="text-xs text-[#6A7470]">
            برمجة كرت RFID الذكي لفتح قفل الجناح {roomNumber} والمصعد الملكي وصالة رجال الأعمال.
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleProgramKey}
              className={`flex-1 h-[34px] px-3 rounded-[10px] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                keyEncodingSuccess
                  ? 'bg-[#154230] text-white'
                  : 'bg-[#F7F1E6] border border-[#D2B887] text-[#6B5229] hover:bg-[#E6E2DA]'
              }`}
            >
              <Key className="w-3.5 h-3.5" />
              <span>
                {keyEncodingSuccess ? 'تمت برمجة المفتاح بنجاح ✓' : 'برمجة كرت نزيل فوري'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onActionClick('send_mobile_key', guestName)}
              className="h-[34px] px-3 rounded-[10px] text-xs font-medium border border-[#CDD3D0] bg-white text-[#3A4440] hover:bg-[#F2F4F3] transition-colors flex items-center gap-1"
            >
              <Wifi className="w-3.5 h-3.5" />
              <span>مفتاح إلكتروني للجوال</span>
            </button>
          </div>
        </div>

        {/* Action Menu Buttons */}
        {reservation && (
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#3A4440] block">
              الإجراءات الفورية للسجل:
            </label>
            <QuickActionDropdown
              status={reservation.status}
              guestName={reservation.guestName}
              fullWidth={true}
              onActionClick={onActionClick}
            />
          </div>
        )}
      </div>

      {/* Drawer Footer */}
      <div className="h-14 px-5 border-t border-[rgba(16,34,28,0.06)] bg-[#F2F4F3] flex items-center justify-between">
        <span className="text-xs text-[#6A7470]">NexaPMS Zero-Latency Engine</span>
        <button
          type="button"
          onClick={onClose}
          className="h-[30px] px-3 rounded-[10px] text-xs font-medium border border-[#CDD3D0] bg-white text-[#3A4440] hover:bg-[#F2F4F3]"
        >
          إغلاق المعاينة
        </button>
      </div>
    </aside>
  );
};
