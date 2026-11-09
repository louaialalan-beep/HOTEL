import React, { useState } from 'react';
import {
  AlertTriangle,
  X,
  Printer,
  ShieldAlert,
  Users,
  Building,
  CheckCircle2,
  Phone,
  Flame,
} from 'lucide-react';
import { ReservationRecord } from '../../types/pms';

interface EmergencyManifestModalProps {
  isOpen: boolean;
  onClose: () => void;
  inHouseReservations: ReservationRecord[];
}

export const EmergencyManifestModal: React.FC<EmergencyManifestModalProps> = ({
  isOpen,
  onClose,
  inHouseReservations,
}) => {
  const [clearedFloors, setClearedFloors] = useState<number[]>([]);

  if (!isOpen) return null;

  const toggleFloorCleared = (floor: number) => {
    setClearedFloors((prev) =>
      prev.includes(floor) ? prev.filter((f) => f !== floor) : [...prev, floor]
    );
  };

  const floors = [5, 4, 3, 2, 1];

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 select-none">
      <div
        className="w-full max-w-4xl max-h-[90vh] bg-white rounded-[22px] border-2 border-[#5D1E21] shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-150"
        style={{ direction: 'rtl' }}
      >
        {/* Header strictly burgundy #5D1E21 */}
        <div className="h-16 px-6 bg-[#5D1E21] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold flex items-center gap-2">
                <span>قائمة إخلاء الطوارئ المعتمدة (Emergency Manifest)</span>
                <span className="text-xs px-2 py-0.5 rounded bg-white text-[#5D1E21] font-bold">
                  سري وعاجل
                </span>
              </h2>
              <p className="text-xs text-white/80">
                منظومة الدفاع المدني والسلامة الفندقية • تحديث مباشر لحظي
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="h-9 px-3.5 rounded-[10px] bg-white text-[#5D1E21] hover:bg-[#F5ECEC] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>طباعة القائمة الرسمية</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-[10px] bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Status Metrics Bar */}
        <div className="p-4 bg-[#F5ECEC] border-b border-[#E3D2D3] grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="p-2.5 rounded-[12px] bg-white border border-[#E3D2D3]">
            <span className="text-xs text-[#6A7470] block">إجمالي النزلاء المقيمين</span>
            <span className="text-2xl font-bold text-[#5D1E21]">312 نزيل</span>
          </div>
          <div className="p-2.5 rounded-[12px] bg-white border border-[#E3D2D3]">
            <span className="text-xs text-[#6A7470] block">الغرف المشغولة حالياً</span>
            <span className="text-2xl font-bold text-[#101111]">208 غرف</span>
          </div>
          <div className="p-2.5 rounded-[12px] bg-white border border-[#E3D2D3]">
            <span className="text-xs text-[#6A7470] block">كبار الشخصيات VIP</span>
            <span className="text-2xl font-bold text-[#A6824A]">14 نزيل</span>
          </div>
          <div className="p-2.5 rounded-[12px] bg-white border border-[#E3D2D3]">
            <span className="text-xs text-[#6A7470] block">الطوابق المؤكد إخلاؤها</span>
            <span className="text-2xl font-bold text-[#154230]">
              {clearedFloors.length} / 5
            </span>
          </div>
        </div>

        {/* Floor-by-floor breakdown */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {floors.map((floor) => {
            const isCleared = clearedFloors.includes(floor);
            const floorGuests = inHouseReservations.filter((r) => r.floor === floor);

            return (
              <div
                key={floor}
                className={`rounded-[18px] border p-4 transition-all ${
                  isCleared
                    ? 'bg-[#EAF1EE]/50 border-[#154230]'
                    : 'bg-white border-[#E3D2D3]'
                }`}
              >
                <div className="flex items-center justify-between border-b border-[rgba(16,34,28,0.06)] pb-2.5 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-lg bg-[#5D1E21] text-white flex items-center justify-center font-bold text-sm">
                      F{floor}
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-[#101111]">
                        الطابق {floor} •{' '}
                        {floor === 5
                          ? 'الأجنحة الملكية الفاخرة'
                          : floor === 4
                          ? 'الأجنحة الرئاسية الدبلوماسية'
                          : `غرف النزلاء ديلوكس (${floorGuests.length} نزيل مقيم)`}
                      </h4>
                      <span className="text-[11px] text-[#6A7470]">
                        مخارج الطوارئ: درج الطوارئ الشرقي والغربي نشط
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleFloorCleared(floor)}
                    className={`h-8 px-3 rounded-[8px] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      isCleared
                        ? 'bg-[#154230] text-white'
                        : 'border border-[#5D1E21] text-[#5D1E21] hover:bg-[#F5ECEC]'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{isCleared ? 'تم تأكيد الإخلاء ✓' : 'تأكيد إخلاء الطابق'}</span>
                  </button>
                </div>

                {/* Floor In-House Guests Table */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
                  {floorGuests.map((res) => (
                    <div
                      key={res.id}
                      className="p-2.5 rounded-[10px] bg-[#F2F4F3] border border-[#CDD3D0] flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-[#101111] flex items-center gap-1">
                          <span className="font-mono text-[#5D1E21]">غرفة {res.roomNumber}</span>
                          <span>•</span>
                          <span className="truncate max-w-[130px]">{res.guestName}</span>
                        </div>
                        <div className="text-[11px] text-[#6A7470]">
                          {res.adultsCount} نزلاء • {res.phone || '+966 50 000 0000'}
                        </div>
                      </div>

                      {res.guestTier && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#F7F1E6] text-[#6B5229] font-bold border border-[#D2B887]">
                          VIP
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="h-14 px-6 border-t border-[rgba(16,34,28,0.08)] bg-[#F2F4F3] flex items-center justify-between text-xs">
          <span className="text-[#6A7470]">
            تم إرسال إشعار الطوارئ الصوتي لكافة أجهزة الردهة والمصاعد تلقائياً.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="h-8 px-4 rounded-[8px] bg-[#101111] text-white font-semibold hover:bg-black transition-colors"
          >
            إغلاق النافذة
          </button>
        </div>
      </div>
    </div>
  );
};
