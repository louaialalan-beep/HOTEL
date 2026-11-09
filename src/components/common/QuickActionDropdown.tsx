import React, { useState, useRef, useEffect } from 'react';
import {
  Zap,
  ChevronDown,
  Key,
  DoorOpen,
  Sparkles,
  Bell,
  Car,
  Radio,
  MessageSquare,
  Eye,
  CheckCircle2,
  Phone,
  Clock,
  AlertTriangle,
  FileText,
  Edit3,
  XCircle,
  PlusCircle,
  CalendarPlus,
  Receipt,
  LogOut,
  CheckCheck,
  Printer,
} from 'lucide-react';
import { ReservationStatus, QuickActionItem } from '../../types/pms';
import { getQuickActionsForStatus } from '../../utils/pmsCalculations';

interface QuickActionDropdownProps {
  status: ReservationStatus;
  guestName?: string;
  size?: 'normal' | 'small';
  fullWidth?: boolean;
  onActionClick: (actionKey: string, guestName?: string) => void;
}

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Key,
  DoorOpen,
  Sparkles,
  Sparkle: Sparkles,
  Bell,
  Car,
  Radio,
  MessageSquare,
  Eye,
  CheckCircle2,
  Phone,
  Clock,
  AlertTriangle,
  FileText,
  Edit3,
  XCircle,
  PlusCircle,
  CalendarPlus,
  Receipt,
  LogOut,
  CheckCheck,
  Printer,
  Zap,
};

export const QuickActionDropdown: React.FC<QuickActionDropdownProps> = ({
  status,
  guestName,
  size = 'normal',
  fullWidth = false,
  onActionClick,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { title, items } = getQuickActionsForStatus(status);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleSelect = (item: QuickActionItem) => {
    setIsOpen(false);
    onActionClick(item.actionKey, guestName);
  };

  const isSmall = size === 'small';

  return (
    <div className={`relative inline-block ${fullWidth ? 'w-full' : ''}`} ref={dropdownRef}>
      {/* Quick Action Button - strictly filled emerald with bolt and chevron */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`${
          isSmall ? 'h-[30px] px-2.5 text-[12.5px]' : 'h-[34px] px-3 text-[13px]'
        } rounded-[10px] font-semibold bg-[#154230] hover:bg-[#1B5640] text-white flex items-center justify-center gap-1.5 transition-colors cursor-pointer active:scale-95 shadow-xs ${
          fullWidth ? 'w-full' : ''
        }`}
      >
        <Zap className="w-3.5 h-3.5 fill-white text-white" />
        <span>إجراء سريع</span>
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Dropdown Menu strictly matching Section 10 */}
      {isOpen && (
        <div
          className="absolute z-50 mt-1 min-w-[240px] p-1.5 rounded-xl bg-white border border-[rgba(16,34,28,0.08)] shadow-[0_4px_16px_rgba(16,34,28,0.10)] right-0 animate-in fade-in zoom-in-95 duration-100"
          style={{ direction: 'rtl' }}
        >
          {/* Header */}
          <div className="px-2.5 py-1 text-[11px] font-medium text-[#6A7470]">
            {title} {guestName ? `• ${guestName}` : ''}
          </div>

          <div className="space-y-0.5">
            {items.map((item, idx) => {
              const IconComp = ICON_MAP[item.icon] || Zap;
              const isLastItem = idx === items.length - 1;
              const hasDividerBefore = isLastItem;

              return (
                <React.Fragment key={item.id}>
                  {hasDividerBefore && (
                    <div className="h-[1px] bg-[rgba(16,34,28,0.07)] my-1" />
                  )}
                  <button
                    type="button"
                    onClick={() => handleSelect(item)}
                    className={`w-full h-9 px-2.5 rounded-[9px] text-[13px] flex items-center gap-2.5 transition-colors cursor-pointer text-right ${
                      item.isPrimaryHighlight
                        ? 'bg-[#E5EEE9] text-[#154230] font-semibold hover:bg-[#DCE8E2]'
                        : item.isDanger
                        ? 'text-[#5D1E21] hover:bg-[#F5ECEC] font-semibold'
                        : 'text-[#3A4440] hover:bg-[#F2F4F3]'
                    }`}
                  >
                    <IconComp
                      className={`w-4 h-4 ${
                        item.isPrimaryHighlight
                          ? 'text-[#154230]'
                          : item.isDanger
                          ? 'text-[#5D1E21]'
                          : 'text-[#6A7470]'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                </React.Fragment>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
