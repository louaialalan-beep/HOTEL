import React, { useState } from 'react';
import {
  Zap,
  X,
  Radio,
  Car,
  Bell,
  UtensilsCrossed,
  Wrench,
  Sparkles,
  ShieldCheck,
  Check,
} from 'lucide-react';
import { RoomRecord } from '../../types/pms';

interface QuickDispatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  rooms: RoomRecord[];
  onDispatchTask: (taskType: string, roomNumber: string, notes: string) => void;
}

export const QuickDispatchModal: React.FC<QuickDispatchModalProps> = ({
  isOpen,
  onClose,
  rooms,
  onDispatchTask,
}) => {
  const [selectedTask, setSelectedTask] = useState('luggage');
  const [selectedRoomNumber, setSelectedRoomNumber] = useState('502');
  const [notes, setNotes] = useState('استقبال فوري عند بوابة البهو ونقل الأمتعة للجناح الملكي');
  const [dispatched, setDispatched] = useState(false);

  if (!isOpen) return null;

  const tasks = [
    { id: 'luggage', label: 'استقبال وحقائب (Bellboy)', icon: Bell },
    { id: 'car', label: 'طلب سيارة وتوديع (Valet/VIP Car)', icon: Car },
    { id: 'butler', label: 'خدمة خادم شخصي (Butler Request)', icon: Sparkles },
    { id: 'housekeeping', label: 'تنظيف وتجهيز عاجل (Housekeeping)', icon: Sparkles },
    { id: 'dining', label: 'طلبات وجبات الغرف (Room Service)', icon: UtensilsCrossed },
    { id: 'maintenance', label: 'صيانة طارئة (Engineering)', icon: Wrench },
  ];

  const handleSend = () => {
    onDispatchTask(selectedTask, selectedRoomNumber, notes);
    setDispatched(true);
    setTimeout(() => {
      setDispatched(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 select-none">
      <div
        className="w-full max-w-lg bg-white rounded-[22px] border border-[rgba(16,34,28,0.12)] shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-150"
        style={{ direction: 'rtl' }}
      >
        {/* Header */}
        <div className="h-14 px-5 border-b border-[rgba(16,34,28,0.06)] bg-[#10221C] text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-[#A6824A] fill-[#A6824A]" />
            <h3 className="text-sm font-bold">لوحة التوجيه السريع (Quick Dispatch ⚡)</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-[8px] bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#3A4440] mb-2">نوع المهمة العاجلة:</label>
            <div className="grid grid-cols-2 gap-2">
              {tasks.map((t) => {
                const Icon = t.icon;
                const isSelected = selectedTask === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedTask(t.id)}
                    className={`h-10 px-3 rounded-[10px] text-xs font-medium border flex items-center gap-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#154230] text-white border-[#154230] font-semibold shadow-xs'
                        : 'bg-white border-[#CDD3D0] text-[#3A4440] hover:bg-[#F2F4F3]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="truncate">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#3A4440] mb-1">الغرفة / الموقع المستهدف:</label>
            <select
              value={selectedRoomNumber}
              onChange={(e) => setSelectedRoomNumber(e.target.value)}
              className="w-full h-9 px-3 rounded-[10px] text-xs font-semibold border border-[#CDD3D0] bg-[#F2F4F3]"
            >
              <option value="502">جناح 502 (Royal Imperial Bay - سمو الشيخ حمدان)</option>
              <option value="501">جناح 501 (Royal Palace Suite - الأمير تركي)</option>
              <option value="410">جناح 410 (جناح السفير ويليامسون)</option>
              <option value="308">غرفة 308 (د. خالد الفالح)</option>
              <option value="LOBBY">البهو الرئيسي (Main Lobby Entrance)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#3A4440] mb-1">تعليمات الطاقم المباشرة:</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-2.5 rounded-[10px] text-xs border border-[#CDD3D0] focus:border-[#154230] focus:outline-none"
              placeholder="اكتب التوجيهات لطاقم الخدمة..."
            />
          </div>

          <div className="p-2.5 rounded-[10px] bg-[#EAF1EE] border border-[#154230]/20 flex items-center justify-between text-xs text-[#154230]">
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 animate-pulse" />
              <span>بث لاسلكي مباشر إلى أجهزة الطاقم الميداني</span>
            </div>
            <span className="font-bold">القناة #03 نشطة</span>
          </div>
        </div>

        {/* Footer */}
        <div className="h-14 px-5 border-t border-[rgba(16,34,28,0.06)] bg-[#F2F4F3] flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="h-8 px-3.5 rounded-[8px] border border-[#CDD3D0] text-xs text-[#3A4440] hover:bg-white"
          >
            إلغاء
          </button>

          <button
            type="button"
            onClick={handleSend}
            disabled={dispatched}
            className="h-9 px-5 rounded-[10px] bg-[#154230] hover:bg-[#1B5640] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
          >
            {dispatched ? (
              <>
                <Check className="w-4 h-4" />
                <span>تم إرسال التوجيه بنجاح ✓</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4" />
                <span>إرسال التوجيه اللحظي</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
