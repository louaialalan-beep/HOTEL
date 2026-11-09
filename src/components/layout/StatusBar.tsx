import React, { useState, useEffect } from 'react';
import { Clock, ShieldAlert, Radio, KeyRound, Wifi } from 'lucide-react';

interface StatusBarProps {
  onOpenVipAlert?: () => void;
}

export const StatusBar: React.FC<StatusBarProps> = ({ onOpenVipAlert }) => {
  const [timeStr, setTimeStr] = useState('05:38:44');

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString('en-US', {
          hour12: false,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <footer
      className="h-[30px] px-6 text-xs bg-white border-t border-[rgba(16,34,28,0.07)] flex items-center justify-between select-none z-10 text-[#3A4440]"
      style={{ direction: 'rtl' }}
    >
      {/* Right side: Clock, IoT door locks, latency */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 font-medium text-[#101111]">
          <Clock className="w-3.5 h-3.5 text-[#154230]" />
          <span className="font-mono">{timeStr}</span>
          <span className="text-[11px] text-[#6A7470]">UTC+03:00 RIYADH</span>
        </div>

        <div className="w-[1px] h-3.5 bg-[#CDD3D0]"></div>

        <div className="flex items-center gap-1 text-[11px] text-[#6A7470]">
          <span>LATENCY:</span>
          <span className="font-mono text-[#154230] font-semibold">12ms</span>
        </div>

        <div className="w-[1px] h-3.5 bg-[#CDD3D0]"></div>

        {/* Door Lock IoT status pill */}
        <div className="h-5 px-2 rounded-full bg-[#EAF1EE] border border-[#154230]/20 flex items-center gap-1 text-[11px] text-[#154230] font-medium">
          <KeyRound className="w-3 h-3" />
          <span>تم فتح قفل DOOR LOCK IoT</span>
        </div>
      </div>

      {/* Middle: Live event notification ticker */}
      <div className="hidden lg:flex items-center gap-2 text-[11.5px] text-[#3A4440]">
        <span className="w-1.5 h-1.5 rounded-full bg-[#A6824A] animate-ping"></span>
        <span>
          موعد وصول سيارة سمو الشيخ حمدان آل نهيان إلى البهو الرئيسي بعد 8 دقائق • تم إخطار العلاقات العامة
        </span>
      </div>

      {/* Left side: VIP Alert badge & Live Dispatch Stream */}
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenVipAlert}
          className="h-5 px-2 rounded-full bg-[#F7F1E6] border border-[#D2B887] text-[#6B5229] font-bold text-[10.5px] tracking-wider flex items-center gap-1 hover:bg-[#E6E2DA] transition-colors cursor-pointer"
        >
          <span>VIP ARRIVAL ALERT</span>
        </button>

        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#154230]">
          <span className="w-2 h-2 rounded-full bg-[#154230] animate-pulse"></span>
          <span>LIVE DISPATCH STREAM</span>
          <Radio className="w-3 h-3 text-[#154230]" />
        </div>
      </div>
    </footer>
  );
};
