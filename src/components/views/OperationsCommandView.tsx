import React, { useState } from 'react';
import {
  TrendingUp,
  UserCheck,
  LogOut,
  DollarSign,
  Crown,
  Users,
  Grid,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Sparkles,
  Phone,
  Eye,
  Zap,
  Key,
  ShieldCheck,
  DoorOpen,
  Building,
  Scan,
  Plus,
} from 'lucide-react';
import {
  KpiSummary,
  RoomRecord,
  ReservationRecord,
  ReservationStatus,
} from '../../types/pms';
import { formatSAR, formatUSD } from '../../utils/pmsCalculations';
import { QuickActionDropdown } from '../common/QuickActionDropdown';

interface OperationsCommandViewProps {
  kpis: KpiSummary;
  rooms: RoomRecord[];
  reservations: ReservationRecord[];
  selectedRoom: RoomRecord | null;
  onSelectRoom: (room: RoomRecord) => void;
  selectedReservation: ReservationRecord | null;
  onSelectReservation: (res: ReservationRecord) => void;
  onOpenCreateReservation: () => void;
  onActionClick: (actionKey: string, guestName?: string) => void;
  areAmountsHidden: boolean;
}

export const OperationsCommandView: React.FC<OperationsCommandViewProps> = ({
  kpis,
  rooms,
  reservations,
  selectedRoom,
  onSelectRoom,
  selectedReservation,
  onSelectReservation,
  onOpenCreateReservation,
  onActionClick,
  areAmountsHidden,
}) => {
  const [activeFloor, setActiveFloor] = useState<number>(5);
  const [kanbanFilter, setKanbanFilter] = useState<'all' | 'vip'>('all');

  const filteredRooms = rooms.filter((r) => r.floor === activeFloor);

  // Group reservations by Kanban columns
  const arrivingList = reservations.filter(
    (r) => r.status === 'arriving_today' && (kanbanFilter === 'all' || r.guestTier === 'VIP Royal' || r.guestTier === 'VIP Tier 1')
  );
  const inHouseList = reservations.filter(
    (r) => r.status === 'in_house' && (kanbanFilter === 'all' || r.guestTier === 'VIP Royal' || r.guestTier === 'VIP Tier 1')
  );
  const departingList = reservations.filter(
    (r) => r.status === 'departing_today' && (kanbanFilter === 'all' || r.guestTier === 'VIP Royal' || r.guestTier === 'VIP Tier 1')
  );
  const pendingList = reservations.filter(
    (r) => r.status === 'pending_checkin' && (kanbanFilter === 'all' || r.guestTier === 'VIP Royal' || r.guestTier === 'VIP Tier 1')
  );

  return (
    <div className="flex-1 overflow-y-auto p-5 space-y-4 select-none">
      {/* Sub-Header Banner matching screen_0947e790.png */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-[18px] border border-[rgba(16,34,28,0.07)]">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#101111] text-white">
              UI-001
            </span>
            <h2 className="text-lg font-bold text-[#101111]">
              مركز قيادة عمليات المكتب الأمامي
            </h2>
          </div>
          <span className="text-xs text-[#6A7470]">
            مراقبة الأحداث الحية والتحكم التفاعلي بالنزلاء والغرف • Zero-Latency Stream
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Passport OCR Scanner button */}
          <button
            type="button"
            onClick={() => onActionClick('passport_ocr', 'القارئ الذكي')}
            className="h-[34px] px-3.5 rounded-[10px] text-[13px] font-medium border border-[#CDD3D0] bg-white text-[#3A4440] hover:bg-[#F2F4F3] flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Scan className="w-4 h-4 text-[#154230]" />
            <span>ماسح الجوازات (OCR)</span>
          </button>

          {/* Quick Create button */}
          <button
            type="button"
            onClick={onOpenCreateReservation}
            className="h-[34px] px-3.5 rounded-[10px] text-[13px] font-semibold bg-[#154230] text-white hover:bg-[#1B5640] flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>حجز جديد / وصول فوري</span>
          </button>
        </div>
      </div>

      {/* Row of 5 Equal KPI Cards (Height 84px, rounded 18px, single dark card) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        {/* Card 1: Occupancy (Dark Emerald #154230) */}
        <div className="h-[84px] rounded-[18px] px-4 py-3 bg-[#154230] text-white border border-[#154230] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center justify-between">
          <div>
            <div className="text-xs text-[#EAF1EE]/80 font-medium">نسبة الإشغال Occupancy</div>
            <div className="text-2xl font-bold flex items-baseline gap-2">
              <span>{kpis.occupancyPercentage}%</span>
              <span className="text-xs text-[#DCE8E2] font-semibold">{kpis.occupancyChange}</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[rgba(255,255,255,0.12)] flex items-center justify-center text-white">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        {/* Card 2: Arrivals */}
        <div className="h-[84px] rounded-[18px] px-4 py-3 bg-white text-[#101111] border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center justify-between">
          <div>
            <div className="text-xs text-[#6A7470]">القادمون Arrivals</div>
            <div className="text-2xl font-bold flex items-baseline gap-1.5">
              <span>{kpis.arrivalsTotal}</span>
              <span className="text-xs font-normal text-[#6A7470]">/ {kpis.arrivalsArrived} وصلوا</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#EAF1EE] flex items-center justify-center text-[#154230]">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>

        {/* Card 3: Departures */}
        <div className="h-[84px] rounded-[18px] px-4 py-3 bg-white text-[#101111] border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center justify-between">
          <div>
            <div className="text-xs text-[#6A7470]">المغادرون Departures</div>
            <div className="text-2xl font-bold flex items-baseline gap-1.5">
              <span>{kpis.departuresTotal}</span>
              <span className="text-xs font-normal text-[#6A7470]">/ {kpis.departuresDeparted} غادروا</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#F5ECEC] flex items-center justify-center text-[#5D1E21]">
            <LogOut className="w-5 h-5" />
          </div>
        </div>

        {/* Card 4: ADR */}
        <div className="h-[84px] rounded-[18px] px-4 py-3 bg-white text-[#101111] border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center justify-between">
          <div>
            <div className="text-xs text-[#6A7470]">متوسط السعر ADR</div>
            <div className="text-2xl font-bold text-[#101111]">
              {areAmountsHidden ? '••••' : formatSAR(kpis.adrSAR)}
            </div>
            <div className="text-[10.5px] text-[#154230] font-semibold">
              توقع الذكاء الاصطناعي: {kpis.adrAiPrediction}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#EAF1EE] flex items-center justify-center text-[#154230]">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        {/* Card 5: RevPAR */}
        <div className="h-[84px] rounded-[18px] px-4 py-3 bg-white text-[#101111] border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center justify-between">
          <div>
            <div className="text-xs text-[#6A7470]">إيراد الغرفة RevPAR</div>
            <div className="text-2xl font-bold text-[#101111]">
              {areAmountsHidden ? '••••' : formatSAR(kpis.revParSAR)}
            </div>
            <div className="text-[10.5px] text-[#154230] font-semibold">
              فوق الهدف بـ {kpis.revParTargetDiffSAR} ر.س
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#F7F1E6] flex items-center justify-center text-[#A6824A]">
            <Crown className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main Split: Front Desk Kanban Flow (Right) & Interactive Room Matrix (Left) matching screen_0947e790.png */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* RIGHT COLUMN (7 Cols): Front Desk Kanban Flow (مسار تدفق الحجوزات) */}
        <div className="xl:col-span-7 space-y-3">
          <div className="rounded-[18px] bg-white border border-[rgba(16,34,28,0.07)] p-4 space-y-3 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
            {/* Header with quick filters */}
            <div className="flex items-center justify-between border-b border-[rgba(16,34,28,0.06)] pb-3">
              <div className="flex items-center gap-2">
                <Building className="w-4 h-4 text-[#154230]" />
                <h3 className="text-[14px] font-bold text-[#101111]">
                  مسار تدفق الحجوزات (Front Desk Kanban Flow)
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <div className="h-7 p-0.5 rounded-[8px] bg-[#F2F4F3] border border-[#CDD3D0] flex items-center text-xs">
                  <button
                    type="button"
                    onClick={() => setKanbanFilter('all')}
                    className={`px-2 py-0.5 rounded-[6px] transition-all ${
                      kanbanFilter === 'all'
                        ? 'bg-[#154230] text-white font-semibold'
                        : 'text-[#6A7470]'
                    }`}
                  >
                    الكل ({reservations.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setKanbanFilter('vip')}
                    className={`px-2 py-0.5 rounded-[6px] transition-all ${
                      kanbanFilter === 'vip'
                        ? 'bg-[#A6824A] text-white font-semibold'
                        : 'text-[#6A7470]'
                    }`}
                  >
                    VIP فقط
                  </button>
                </div>
              </div>
            </div>

            {/* 4 Kanban Columns matching screen_0947e790.png */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Column 1: وصول اليوم (16 متبقي) */}
              <div className="rounded-[18px] p-2.5 gap-2.5 bg-[#EFF2F0] border border-[#E1E6E3] flex flex-col">
                <div className="flex items-center justify-between px-1 py-1 mb-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#101111]">
                    <span className="w-2 h-2 rounded-full bg-[#154230]"></span>
                    <span>وصول اليوم</span>
                  </div>
                  <span className="min-w-5 h-5 px-1.5 rounded-full bg-white text-[#154230] text-[11px] font-bold border border-[#CDD3D0] flex items-center justify-center">
                    {arrivingList.length}
                  </span>
                </div>

                <div className="space-y-2 overflow-y-auto max-h-[500px]">
                  {arrivingList.map((res) => (
                    <div
                      key={res.id}
                      onClick={() => onSelectReservation(res)}
                      className={`rounded-xl p-3 bg-white border border-[rgba(16,34,28,0.07)] space-y-2 cursor-pointer hover:shadow-sm transition-all ${
                        selectedReservation?.id === res.id ? 'ring-2 ring-[#154230]' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-[#F7F1E6] text-[#6B5229] font-semibold border border-[#D2B887]">
                          غرفة {res.roomNumber}
                        </span>
                        {res.guestTier && (
                          <span className="text-[10.5px] font-bold text-[#A6824A] flex items-center gap-1">
                            <Crown className="w-3 h-3" />
                            <span>{res.guestTier}</span>
                          </span>
                        )}
                      </div>

                      <div>
                        <h4 className="text-[13.5px] font-bold text-[#101111] leading-tight">
                          {res.guestName}
                        </h4>
                        <p className="text-xs text-[#6A7470]">{res.suiteType}</p>
                      </div>

                      <div className="flex items-center justify-between text-xs text-[#6A7470] pt-1 border-t border-[rgba(16,34,28,0.05)]">
                        <span>{res.boardBasis}</span>
                        <span className="font-semibold flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{res.checkInTime || '14:30'}</span>
                        </span>
                      </div>

                      {/* Card Action bar matching section 10 & 11 */}
                      <div className="flex items-center gap-1.5 pt-1">
                        <QuickActionDropdown
                          status={res.status}
                          guestName={res.guestName}
                          size="small"
                          fullWidth={true}
                          onActionClick={onActionClick}
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onActionClick('call_guest', res.guestName);
                          }}
                          className="w-[30px] h-[30px] rounded-[10px] border border-[#D5DAD8] bg-white flex items-center justify-center text-[#3A4440] hover:bg-[#F2F4F3]"
                        >
                          <Phone className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectReservation(res);
                          }}
                          className="w-[30px] h-[30px] rounded-[10px] border border-[#D5DAD8] bg-white flex items-center justify-center text-[#3A4440] hover:bg-[#F2F4F3]"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Column 2: مقيمون حالياً (208) */}
              <div className="rounded-[18px] p-2.5 gap-2.5 bg-[#EFF2F0] border border-[#E1E6E3] flex flex-col">
                <div className="flex items-center justify-between px-1 py-1 mb-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#101111]">
                    <span className="w-2 h-2 rounded-full bg-[#1B5640]"></span>
                    <span>مقيمون حالياً</span>
                  </div>
                  <span className="min-w-5 h-5 px-1.5 rounded-full bg-white text-[#154230] text-[11px] font-bold border border-[#CDD3D0] flex items-center justify-center">
                    {inHouseList.length}
                  </span>
                </div>

                <div className="space-y-2 overflow-y-auto max-h-[500px]">
                  {inHouseList.map((res) => (
                    <div
                      key={res.id}
                      onClick={() => onSelectReservation(res)}
                      className={`rounded-xl p-3 bg-white border border-[rgba(16,34,28,0.07)] space-y-2 cursor-pointer hover:shadow-sm transition-all ${
                        selectedReservation?.id === res.id ? 'ring-2 ring-[#154230]' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-[#EAF1EE] text-[#154230] font-semibold">
                          RM {res.roomNumber}
                        </span>
                        <span className="text-xs text-[#6A7470]">
                          {res.folioBalanceSAR > 0 ? (
                            <span className="text-[#5D1E21] font-semibold">
                              متبقي: {areAmountsHidden ? '••' : formatSAR(res.folioBalanceSAR)}
                            </span>
                          ) : (
                            <span className="text-[#154230]">Folio 0.00</span>
                          )}
                        </span>
                      </div>

                      <div>
                        <h4 className="text-[13.5px] font-bold text-[#101111] leading-tight">
                          {res.guestName}
                        </h4>
                        <p className="text-xs text-[#6A7470]">{res.suiteType}</p>
                      </div>

                      <div className="flex items-center justify-between text-xs text-[#6A7470] pt-1 border-t border-[rgba(16,34,28,0.05)]">
                        <span>المغادرة: {res.checkOutDate}</span>
                        <span className="font-semibold text-[#154230]">مقيم</span>
                      </div>

                      {/* Card Action bar */}
                      <div className="flex items-center gap-1.5 pt-1">
                        <QuickActionDropdown
                          status={res.status}
                          guestName={res.guestName}
                          size="small"
                          fullWidth={true}
                          onActionClick={onActionClick}
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onActionClick('call_guest', res.guestName);
                          }}
                          className="w-[30px] h-[30px] rounded-[10px] border border-[#D5DAD8] bg-white flex items-center justify-center text-[#3A4440] hover:bg-[#F2F4F3]"
                        >
                          <Phone className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectReservation(res);
                          }}
                          className="w-[30px] h-[30px] rounded-[10px] border border-[#D5DAD8] bg-white flex items-center justify-center text-[#3A4440] hover:bg-[#F2F4F3]"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Column 3: مغادرة اليوم (4 متبقي) */}
              <div className="rounded-[18px] p-2.5 gap-2.5 bg-[#EFF2F0] border border-[#E1E6E3] flex flex-col">
                <div className="flex items-center justify-between px-1 py-1 mb-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#101111]">
                    <span className="w-2 h-2 rounded-full bg-[#5D1E21]"></span>
                    <span>مغادرة اليوم</span>
                  </div>
                  <span className="min-w-5 h-5 px-1.5 rounded-full bg-white text-[#5D1E21] text-[11px] font-bold border border-[#CDD3D0] flex items-center justify-center">
                    {departingList.length}
                  </span>
                </div>

                <div className="space-y-2 overflow-y-auto max-h-[500px]">
                  {departingList.map((res) => (
                    <div
                      key={res.id}
                      onClick={() => onSelectReservation(res)}
                      className={`rounded-xl p-3 bg-white border border-[rgba(16,34,28,0.07)] space-y-2 cursor-pointer hover:shadow-sm transition-all ${
                        selectedReservation?.id === res.id ? 'ring-2 ring-[#154230]' : ''
                      } ${res.isOverdue ? 'border-e-4 border-e-[#5D1E21] bg-[#FBF6F6]' : ''}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-[#F5ECEC] text-[#5D1E21] font-semibold border border-[#E3D2D3]">
                          RM {res.roomNumber}
                        </span>
                        {res.isOverdue && (
                          <span className="text-[10.5px] px-1.5 py-0.5 rounded-full bg-[#5D1E21] text-white font-bold">
                            تجاوز 12:00
                          </span>
                        )}
                      </div>

                      <div>
                        <h4 className="text-[13.5px] font-bold text-[#101111] leading-tight">
                          {res.guestName}
                        </h4>
                        <p className="text-xs text-[#6A7470]">{res.notes || res.suiteType}</p>
                      </div>

                      <div className="flex items-center justify-between text-xs text-[#6A7470] pt-1 border-t border-[rgba(16,34,28,0.05)]">
                        <span>خروج: {res.checkOutTime || '14:00'}</span>
                        <span className="font-semibold text-[#5D1E21]">
                          {res.folioBalanceSAR > 0
                            ? `مستحق: ${areAmountsHidden ? '••' : formatSAR(res.folioBalanceSAR)}`
                            : 'خالص'}
                        </span>
                      </div>

                      {/* Card Action bar */}
                      <div className="flex items-center gap-1.5 pt-1">
                        <QuickActionDropdown
                          status={res.status}
                          guestName={res.guestName}
                          size="small"
                          fullWidth={true}
                          onActionClick={onActionClick}
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onActionClick('call_guest', res.guestName);
                          }}
                          className="w-[30px] h-[30px] rounded-[10px] border border-[#D5DAD8] bg-white flex items-center justify-center text-[#3A4440] hover:bg-[#F2F4F3]"
                        >
                          <Phone className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectReservation(res);
                          }}
                          className="w-[30px] h-[30px] rounded-[10px] border border-[#D5DAD8] bg-white flex items-center justify-center text-[#3A4440] hover:bg-[#F2F4F3]"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Column 4: قيد المراجعة / الانتظار (8) */}
              <div className="rounded-[18px] p-2.5 gap-2.5 bg-[#EFF2F0] border border-[#E1E6E3] flex flex-col">
                <div className="flex items-center justify-between px-1 py-1 mb-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#101111]">
                    <span className="w-2 h-2 rounded-full bg-[#A6824A]"></span>
                    <span>قيد المراجعة / الانتظار</span>
                  </div>
                  <span className="min-w-5 h-5 px-1.5 rounded-full bg-white text-[#A6824A] text-[11px] font-bold border border-[#CDD3D0] flex items-center justify-center">
                    {pendingList.length}
                  </span>
                </div>

                <div className="space-y-2 overflow-y-auto max-h-[500px]">
                  {pendingList.map((res) => (
                    <div
                      key={res.id}
                      onClick={() => onSelectReservation(res)}
                      className={`rounded-xl p-3 bg-white border border-[rgba(16,34,28,0.07)] space-y-2 cursor-pointer hover:shadow-sm transition-all ${
                        selectedReservation?.id === res.id ? 'ring-2 ring-[#154230]' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-[#F7F1E6] text-[#6B5229] font-semibold border border-[#D2B887]">
                          {res.code}
                        </span>
                        <span className="text-[10.5px] text-[#A6824A] font-semibold">
                          بانتظار الضمان
                        </span>
                      </div>

                      <div>
                        <h4 className="text-[13.5px] font-bold text-[#101111] leading-tight">
                          {res.guestName}
                        </h4>
                        <p className="text-xs text-[#6A7470]">{res.suiteType}</p>
                      </div>

                      <div className="flex items-center justify-between text-xs text-[#6A7470] pt-1 border-t border-[rgba(16,34,28,0.05)]">
                        <span>القيمة الإجمالية</span>
                        <span className="font-semibold text-[#101111]">
                          {areAmountsHidden ? '••••' : formatSAR(res.totalAmountSAR)}
                        </span>
                      </div>

                      {/* Card Action bar */}
                      <div className="flex items-center gap-1.5 pt-1">
                        <QuickActionDropdown
                          status={res.status}
                          guestName={res.guestName}
                          size="small"
                          fullWidth={true}
                          onActionClick={onActionClick}
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onActionClick('group_master', res.guestName);
                          }}
                          className="h-[30px] px-2 rounded-[10px] bg-[#EAF1EE] border border-[#154230]/30 text-xs text-[#154230] font-bold hover:bg-[#154230] hover:text-white transition-colors"
                        >
                          إدارة الوفد (UI-015)
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onActionClick('send_payment_link', res.guestName);
                          }}
                          className="h-[30px] px-2 rounded-[10px] border border-[#D5DAD8] bg-white text-xs text-[#3A4440] hover:bg-[#F2F4F3]"
                        >
                          رابط الدفع
                        </button>
                      </div>
                    </div>

                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* LEFT COLUMN (5 Cols): Room Matrix خريطة الغرف التفاعلية */}
        <div className="xl:col-span-5 space-y-3">
          <div className="rounded-[18px] bg-white border border-[rgba(16,34,28,0.07)] p-4 space-y-3 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
            {/* Header with floor tabs */}
            <div className="flex items-center justify-between border-b border-[rgba(16,34,28,0.06)] pb-3">
              <div className="flex items-center gap-2">
                <Grid className="w-4 h-4 text-[#154230]" />
                <h3 className="text-[14px] font-bold text-[#101111]">
                  خريطة الغرف التفاعلية (Room Matrix)
                </h3>
              </div>
              <span className="text-xs text-[#6A7470] font-medium">إجمالي: 240 غرفة</span>
            </div>

            {/* Room Status Counters */}
            <div className="flex items-center gap-2 text-[11.5px] text-[#3A4440] flex-wrap">
              <span className="flex items-center gap-1 font-semibold text-[#154230]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#154230]"></span>
                جاهزة / مفتشة (182)
              </span>
              <span className="flex items-center gap-1 font-semibold text-[#6B5229]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#A6824A]"></span>
                متسخة (26)
              </span>
              <span className="flex items-center gap-1 font-semibold text-[#101111]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#101111]"></span>
                مشغولة Occupied (208)
              </span>
              <span className="flex items-center gap-1 font-semibold text-[#5D1E21]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#5D1E21]"></span>
                خارج الخدمة (4)
              </span>
            </div>

            {/* Floor Selector Buttons */}
            <div className="grid grid-cols-5 gap-1.5 p-1 rounded-[10px] bg-[#F2F4F3]">
              {[
                { floor: 5, label: 'الطابق 5 (الملكية)' },
                { floor: 4, label: 'الطابق 4' },
                { floor: 3, label: 'الطابق 3' },
                { floor: 2, label: 'الطابق 2' },
                { floor: 1, label: 'الطابق 1' },
              ].map((f) => (
                <button
                  key={f.floor}
                  type="button"
                  onClick={() => setActiveFloor(f.floor)}
                  className={`h-8 px-1 rounded-[8px] text-[11.5px] font-medium transition-all cursor-pointer text-center truncate ${
                    activeFloor === f.floor
                      ? 'bg-[#154230] text-white font-semibold shadow-xs'
                      : 'text-[#6A7470] hover:text-[#101111]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between text-xs text-[#6A7470] px-1">
              <span>الطابق الخامس • 16 جناح فاخر VIP Floor</span>
              <span className="font-semibold text-[#154230]">100% نسبة إشغال الطابق</span>
            </div>

            {/* Room Matrix Grid (Matching reference visual) */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[480px] overflow-y-auto p-1">
              {filteredRooms.map((room) => {
                const isSelected = selectedRoom?.id === room.id;
                const isOutOfService = room.cleaningStatus === 'out_of_service';
                const isDirty = room.cleaningStatus === 'dirty';
                const isCleaning = room.cleaningStatus === 'cleaning';
                const isInspected = room.cleaningStatus === 'inspected';
                const isOccupied = room.isOccupied;

                return (
                  <div
                    key={room.id}
                    onClick={() => onSelectRoom(room)}
                    className={`p-2.5 rounded-[12px] border transition-all cursor-pointer relative flex flex-col justify-between min-h-[96px] ${
                      isSelected
                        ? 'ring-2 ring-[#154230] bg-[#EDF3F0] border-[#154230]'
                        : isOutOfService
                        ? 'bg-[#F7F1E6] border-dashed border-[#D2B887] text-[#6B5229]'
                        : isDirty
                        ? 'bg-[#F6EEEE] border-[#E3D2D3] text-[#5D1E21]'
                        : isCleaning
                        ? 'bg-[#F2F4F3] border-[#CDD3D0] text-[#3A4440]'
                        : isInspected
                        ? 'bg-[#FBF8F1] border-[#D2B887] text-[#6B5229]'
                        : isOccupied
                        ? 'bg-white border-[rgba(16,34,28,0.12)] text-[#101111] hover:border-[#154230]'
                        : 'bg-[#EAF1EE] border-[#154230]/30 text-[#154230]'
                    }`}
                  >
                    {/* Room Header */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold font-mono">{room.roomNumber}</span>
                        {room.vipTier && (
                          <Crown className="w-3.5 h-3.5 text-[#A6824A]" />
                        )}
                      </div>
                      <span className="w-2 h-2 rounded-full bg-current"></span>
                    </div>

                    {/* Occupant / Status */}
                    <div className="py-1">
                      <div className="text-[12.5px] font-bold truncate">
                        {room.occupantName || room.occupantStatusLabel || 'شاغرة ومتاحة'}
                      </div>
                      <div className="text-[11px] text-[#6A7470] truncate">
                        {room.maintenanceNote || room.timeLabel || room.name}
                      </div>
                    </div>

                    {/* Bottom Indicator */}
                    <div className="flex items-center justify-between text-[10.5px] border-t border-[rgba(16,34,28,0.06)] pt-1">
                      <span className="truncate">
                        {isOutOfService
                          ? 'خارج الخدمة'
                          : isDirty
                          ? 'متسخة'
                          : isCleaning
                          ? 'قيد التنظيف'
                          : isInspected
                          ? 'قيد التفتيش'
                          : isOccupied
                          ? 'مشغولة'
                          : 'متاحة للبيع'}
                      </span>
                      <span className="font-semibold">
                        {areAmountsHidden ? '••••' : `${room.ratePerNightSAR} SAR`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom Smart Key Encoder Bar */}
            <div className="p-3 rounded-[12px] bg-[#F2F4F3] border border-[#CDD3D0] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Key className="w-4 h-4 text-[#A6824A]" />
                <div>
                  <div className="text-xs font-bold text-[#101111]">
                    إصدار بطاقة مفتاح ذكية فورية (Smart Key Encoder)
                  </div>
                  <div className="text-[10.5px] text-[#6A7470]">
                    متصل مع Salto / VingCard Encoder Station #01
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onActionClick('encode_card', 'Salto Station')}
                  className="h-7 px-2.5 rounded-[8px] bg-[#154230] text-white text-[11.5px] font-semibold hover:bg-[#1B5640] transition-colors"
                >
                  برمجة كرت نزيل
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
