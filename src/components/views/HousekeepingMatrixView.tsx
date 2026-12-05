import React, { useEffect, useMemo, useState } from 'react';
import {
  BedDouble,
  LayoutGrid,
  Columns3,
  Search,
  Sparkles,
  Wrench,
  CheckCircle2,
  Clock,
  Crown,
  ClipboardCheck,
  UserPlus,
  X,
  ArrowRight,
  RotateCcw,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import {
  HousekeepingTask,
  HousekeepingTaskPriority,
  HousekeepingTaskType,
  RoomCleaningStatus,
  RoomRecord,
} from '../../types/pms';
import { roomsApi } from '../../services/api';
import { useTenantAndFlags } from '../../context/TenantAndFlagsContext';
import {
  computeHousekeepingMetrics,
  filterHousekeepingRooms,
} from '../../utils/phase1Operations';
import { AccessDeniedGuard } from '../common/AccessDeniedGuard';

interface HousekeepingMatrixViewProps {
  rooms: RoomRecord[];
  onRoomStatusUpdated: (roomId: string, status: RoomCleaningStatus) => void;
  onBackToCommand: () => void;
  onNotify: (message: string) => void;
}

const HOUSEKEEPING_STAFF = [
  'كومار راجيش (طابق 5)',
  'أنيل شارما (طابق 4)',
  'سلمى الدوسري (مشرفة VIP)',
  'محمد العلي (طابق 3)',
  'مشرفة الطابق — ليلى',
];

const STATUS_META: Record<
  RoomCleaningStatus,
  { label: string; badgeClass: string; dotClass: string; cardBorder: string }
> = {
  clean: {
    label: 'نظيفة جاهزة',
    badgeClass: 'bg-[#EAF1EE] text-[#154230]',
    dotClass: 'bg-[#154230]',
    cardBorder: 'border-[rgba(21,66,48,0.2)]',
  },
  dirty: {
    label: 'متسخة',
    badgeClass: 'bg-[#F5ECEC] text-[#5D1E21] border border-[#E3D2D3]',
    dotClass: 'bg-[#5D1E21]',
    cardBorder: 'border-[#E3D2D3] bg-[#FBF6F6]',
  },
  cleaning: {
    label: 'قيد التنظيف',
    badgeClass: 'bg-[#E6E2DA] text-[#3A4440] border border-[#CDD3D0]',
    dotClass: 'bg-[#154230]',
    cardBorder: 'border-[#154230]/40 bg-[#EAF1EE]/30',
  },
  inspected: {
    label: 'قيد التفتيش',
    badgeClass: 'bg-[#F7F1E6] text-[#6B5229] border border-[#D2B887]',
    dotClass: 'bg-[#A6824A]',
    cardBorder: 'border-[#D2B887] bg-[#F7F1E6]/40',
  },
  out_of_service: {
    label: 'صيانة (OOO)',
    badgeClass: 'bg-[#F7F1E6] text-[#6B5229] border border-dashed border-[#D2B887]',
    dotClass: 'bg-[#5D1E21]',
    cardBorder: 'border-dashed border-[#D2B887] bg-[#F7F1E6]/50',
  },
};

const TASK_TYPE_LABELS: Record<HousekeepingTaskType, string> = {
  checkout_clean: 'تنظيف بعد المغادرة',
  stayover_refresh: 'ترتيب إقامة حالية',
  deep_clean: 'تنظيف وتعقيم عميق',
  turndown: 'تجهيز مسائي (Turndown)',
  vip_inspection: 'تفتيش بروتوكول VIP',
};

const KANBAN_COLUMNS: {
  id: HousekeepingTask['status'];
  title: string;
  bgClass: string;
  dotClass: string;
}[] = [
  { id: 'pending', title: 'مهام بانتظار البدء', bgClass: 'bg-[#F6EEEE] border-[#E3D2D3]', dotClass: 'bg-[#5D1E21]' },
  { id: 'in_progress', title: 'قيد التنظيف الآن', bgClass: 'bg-[#EFF2F0] border-[#E1E6E3]', dotClass: 'bg-[#154230]' },
  { id: 'inspected', title: 'بانتظار اعتماد المشرف', bgClass: 'bg-[#F7F1E6]/70 border-[#D2B887]', dotClass: 'bg-[#A6824A]' },
  { id: 'completed', title: 'مكتملة ومعتمدة', bgClass: 'bg-[#EAF1EE]/70 border-[#154230]/20', dotClass: 'bg-[#154230]' },
];

const INSPECTION_CHECKLIST_ITEMS = [
  'تعقيم الأسطح والحمامات وتجديد مستلزمات العناية',
  'تبديل المفروشات والوسائد حسب تفضيل النزيل',
  'مطابقة الميني بار الذكي وإعادة تعبئة الضيافة',
  'فحص القفل الذكي Salto وضبط التكييف IoT على 21°C',
];

export const HousekeepingMatrixView: React.FC<HousekeepingMatrixViewProps> = ({
  rooms,
  onRoomStatusUpdated,
  onBackToCommand,
  onNotify,
}) => {
  const {
    activeTenant,
    currentRoleMeta,
    canAccessModule,
    canEditModule,
    recordAuditEvent,
  } = useTenantAndFlags();

  const [displayMode, setDisplayMode] = useState<'grid' | 'kanban'>('grid');
  const [tasks, setTasks] = useState<HousekeepingTask[]>([]);

  // Advanced Filter Bar state
  const [floorFilter, setFloorFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | RoomCleaningStatus>('all');
  const [vipOnly, setVipOnly] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Task assignment modal state
  const [assignModalRoom, setAssignModalRoom] = useState<RoomRecord | null>(null);
  const [assignStaff, setAssignStaff] = useState<string>(HOUSEKEEPING_STAFF[0]);
  const [assignTaskType, setAssignTaskType] = useState<HousekeepingTaskType>('checkout_clean');
  const [assignPriority, setAssignPriority] = useState<HousekeepingTaskPriority>('high');
  const [assignNotes, setAssignNotes] = useState<string>('');

  // Supervisor inspection approval modal state
  const [inspectTarget, setInspectTarget] = useState<{
    room: RoomRecord;
    task?: HousekeepingTask;
  } | null>(null);
  const [checkedItems, setCheckedItems] = useState<boolean[]>([true, true, true, true]);
  const [supervisorNote, setSupervisorNote] = useState<string>('');

  const hasAccess = canAccessModule('housekeeping_matrix');
  const canEdit = canEditModule('housekeeping_matrix');

  useEffect(() => {
    let active = true;
    roomsApi
      .listHousekeepingTasks({
        tenantId: activeTenant.tenantId,
        propertyId: activeTenant.propertyId,
      })
      .then((res) => {
        if (active) setTasks(res.data);
      });
    return () => {
      active = false;
    };
  }, [activeTenant.tenantId, activeTenant.propertyId]);

  const metrics = useMemo(() => computeHousekeepingMetrics(rooms, tasks), [rooms, tasks]);

  const filteredRooms = useMemo(
    () =>
      filterHousekeepingRooms(rooms, {
        floor: floorFilter,
        status: statusFilter,
        vipOnly,
        searchQuery,
      }),
    [rooms, floorFilter, statusFilter, vipOnly, searchQuery]
  );

  const floors = useMemo(() => {
    const unique = Array.from(new Set(rooms.map((r) => r.floor))).sort((a, b) => b - a);
    return unique;
  }, [rooms]);

  const roomsByFloor = useMemo(() => {
    const groups = new Map<number, RoomRecord[]>();
    filteredRooms.forEach((r) => {
      const list = groups.get(r.floor) || [];
      list.push(r);
      groups.set(r.floor, list);
    });
    return Array.from(groups.entries()).sort((a, b) => b[0] - a[0]);
  }, [filteredRooms]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      if (floorFilter !== 'all' && String(task.floor) !== floorFilter) return false;
      if (vipOnly && !task.vipProtocol) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hay = `${task.roomNumber} ${task.assignedTo} ${task.notes || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tasks, floorFilter, vipOnly, searchQuery]);

  if (!hasAccess) {
    return (
      <AccessDeniedGuard
        screenCode="UI-021"
        screenTitle="مصفوفة التدبير الفندقي الحية"
        requiredRolesHint="مدير المنصة، مدير الفندق، مشرف التدبير المنزلي، أو المكتب الأمامي"
        onBackToCommand={onBackToCommand}
      />
    );
  }

  const handleInstantStatusChange = async (room: RoomRecord, nextStatus: RoomCleaningStatus) => {
    if (!canEdit) {
      onNotify(`صلاحية "${currentRoleMeta.labelAr}" للعرض فقط في مصفوفة التدبير.`);
      return;
    }
    await roomsApi.updateCleaningStatus(room.id, nextStatus, {
      tenantId: activeTenant.tenantId,
      propertyId: activeTenant.propertyId,
    });
    onRoomStatusUpdated(room.id, nextStatus);
    await recordAuditEvent({
      action: 'ROOM_CLEANING_STATUS_CHANGED',
      entityType: 'room',
      entityId: `RM-${room.roomNumber}`,
      summary: `تحديث حالة الغرفة ${room.roomNumber} إلى "${STATUS_META[nextStatus].label}"`,
      severity: nextStatus === 'out_of_service' ? 'warning' : 'info',
    });
    onNotify(`تم تحديث حالة الغرفة ${room.roomNumber} إلى "${STATUS_META[nextStatus].label}" لحظياً.`);
  };

  const handleCreateTaskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignModalRoom || !canEdit) return;

    const createdRes = await roomsApi.createHousekeepingTask({
      tenantId: activeTenant.tenantId,
      propertyId: activeTenant.propertyId,
      roomId: assignModalRoom.id,
      roomNumber: assignModalRoom.roomNumber,
      floor: assignModalRoom.floor,
      taskType: assignTaskType,
      priority: assignPriority,
      status: 'pending',
      assignedTo: assignStaff,
      scheduledAt: new Date().toISOString(),
      notes: assignNotes.trim() || `مهمة ${TASK_TYPE_LABELS[assignTaskType]} للجناح ${assignModalRoom.roomNumber}`,
      vipProtocol: Boolean(assignModalRoom.vipTier && assignModalRoom.vipTier !== 'Standard'),
    });

    setTasks((prev) => [createdRes.data, ...prev]);
    await roomsApi.updateCleaningStatus(assignModalRoom.id, 'cleaning', {
      tenantId: activeTenant.tenantId,
      propertyId: activeTenant.propertyId,
    });
    onRoomStatusUpdated(assignModalRoom.id, 'cleaning');

    await recordAuditEvent({
      action: 'HOUSEKEEPING_TASK_ASSIGNED',
      entityType: 'room',
      entityId: `RM-${assignModalRoom.roomNumber}`,
      summary: `توزيع مهمة "${TASK_TYPE_LABELS[assignTaskType]}" للغرفة ${assignModalRoom.roomNumber} على ${assignStaff}`,
      severity: 'info',
    });

    onNotify(`تم تعيين المهمة للموظف ${assignStaff} على الغرفة ${assignModalRoom.roomNumber}.`);
    setAssignModalRoom(null);
    setAssignNotes('');
  };

  const handleMoveTaskStatus = async (
    task: HousekeepingTask,
    nextStatus: HousekeepingTask['status']
  ) => {
    if (!canEdit) {
      onNotify(`صلاحية "${currentRoleMeta.labelAr}" للعرض فقط.`);
      return;
    }
    const res = await roomsApi.updateHousekeepingTaskStatus(task.id, nextStatus, {
      tenantId: activeTenant.tenantId,
      propertyId: activeTenant.propertyId,
    });
    if (res.data) {
      setTasks((prev) => prev.map((t) => (t.id === task.id ? res.data! : t)));
    }
    const mappedRoomStatus: RoomCleaningStatus =
      nextStatus === 'in_progress'
        ? 'cleaning'
        : nextStatus === 'inspected'
        ? 'inspected'
        : nextStatus === 'completed'
        ? 'clean'
        : 'dirty';
    await roomsApi.updateCleaningStatus(task.roomId, mappedRoomStatus, {
      tenantId: activeTenant.tenantId,
      propertyId: activeTenant.propertyId,
    });
    onRoomStatusUpdated(task.roomId, mappedRoomStatus);
    onNotify(`تم تحديث مهمة الغرفة ${task.roomNumber} وحالتها تلقائياً.`);
  };

  const handleApproveInspection = async () => {
    if (!inspectTarget || !canEdit) return;
    const { room, task } = inspectTarget;

    await roomsApi.updateCleaningStatus(room.id, 'clean', {
      tenantId: activeTenant.tenantId,
      propertyId: activeTenant.propertyId,
    });
    onRoomStatusUpdated(room.id, 'clean');

    if (task) {
      const updatedTask = await roomsApi.updateHousekeepingTaskStatus(task.id, 'completed', {
        tenantId: activeTenant.tenantId,
        propertyId: activeTenant.propertyId,
        notes: supervisorNote.trim() || 'تم اعتماد التفتيش من المشرف والغرفة جاهزة للتسكين',
      });
      if (updatedTask.data) {
        setTasks((prev) => prev.map((t) => (t.id === task.id ? updatedTask.data! : t)));
      }
    }

    await recordAuditEvent({
      action: 'SUPERVISOR_INSPECTION_APPROVED',
      entityType: 'room',
      entityId: `RM-${room.roomNumber}`,
      summary: `اعتماد التفتيش النهائي للغرفة ${room.roomNumber} وتحويلها إلى "نظيفة جاهزة للتسكين"`,
      severity: 'info',
    });

    onNotify(`تم اعتماد تفتيش الغرفة ${room.roomNumber} بنجاح وأصبحت جاهزة للتسكين الفوري.`);
    setInspectTarget(null);
    setSupervisorNote('');
  };

  const allChecklistChecked = checkedItems.every(Boolean);

  return (
    <div
      className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#F8F9FA] select-none"
      style={{ direction: 'rtl' }}
      data-testid="housekeeping-matrix-view"
    >
      {/* Header Banner */}
      <div className="bg-white p-4 rounded-[18px] border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#154230] text-white flex items-center justify-center shrink-0">
            <BedDouble className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-bold font-mono px-2 py-0.5 rounded-[8px] bg-[#101111] text-white">
                UI-021
              </span>
              <h1 className="text-lg font-bold text-[#101111]">
                مصفوفة التدبير الفندقي الحية
              </h1>
              <span className="text-xs text-[#6A7470]">
                {activeTenant.propertyName} · {metrics.totalRooms} غرفة مراقبة
              </span>
            </div>
            <p className="text-xs text-[#6A7470] mt-0.5">
              إدارة حالات النظافة والتفتيش حسب الطوابق، توزيع المهام على الطاقم، واعتماد جاهزية الأجنحة لحظياً.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Dual View Mode Switcher */}
          <div className="h-[34px] p-[3px] rounded-[10px] border border-[#CDD3D0] bg-white flex items-center gap-1">
            <button
              type="button"
              data-testid="hk-view-grid-btn"
              onClick={() => setDisplayMode('grid')}
              className={`h-[26px] px-3 rounded-[7px] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                displayMode === 'grid'
                  ? 'bg-[#154230] text-white'
                  : 'text-[#3A4440] hover:bg-[#F2F4F3]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>شبكة الغرف</span>
            </button>
            <button
              type="button"
              data-testid="hk-view-kanban-btn"
              onClick={() => setDisplayMode('kanban')}
              className={`h-[26px] px-3 rounded-[7px] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                displayMode === 'kanban'
                  ? 'bg-[#154230] text-white'
                  : 'text-[#3A4440] hover:bg-[#F2F4F3]'
              }`}
            >
              <Columns3 className="w-3.5 h-3.5" />
              <span>كانبان المهام ({tasks.length})</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onBackToCommand}
            className="h-[34px] px-3.5 rounded-[10px] text-[13px] font-medium border border-[#CDD3D0] bg-white text-[#3A4440] hover:bg-[#F2F4F3] flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ArrowRight className="w-4 h-4 text-[#154230]" />
            <span>العودة</span>
          </button>
        </div>
      </div>

      {/* Mandatory 5-Card KPI Strip (h-[84px], 1 emerald dark card + 4 white cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="h-[84px] rounded-[18px] px-4 py-3 bg-[#154230] text-white border border-[#0D2D20] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-[#DCE8E2] truncate">نظيفة وجاهزة للتسكين</div>
            <div className="text-2xl font-bold font-mono tabular-nums leading-tight">
              {metrics.cleanCount}
              <span className="text-xs font-normal text-[#DCE8E2] mr-1.5">
                ({metrics.completionRate}%)
              </span>
            </div>
          </div>
        </div>

        <div className="h-[84px] rounded-[18px] px-4 py-3 bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F5ECEC] text-[#5D1E21] flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-[#6A7470]">غرف متسخة (تحتاج تنظيف)</div>
            <div className="text-2xl font-bold text-[#5D1E21] font-mono tabular-nums">
              {metrics.dirtyCount}
            </div>
          </div>
        </div>

        <div className="h-[84px] rounded-[18px] px-4 py-3 bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#EAF1EE] text-[#154230] flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-[#6A7470]">قيد التنظيف حالياً</div>
            <div className="text-2xl font-bold text-[#101111] font-mono tabular-nums">
              {metrics.cleaningCount}
            </div>
          </div>
        </div>

        <div className="h-[84px] rounded-[18px] px-4 py-3 bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F7F1E6] text-[#A6824A] flex items-center justify-center shrink-0">
            <ClipboardCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-[#6A7470]">بانتظار تفتيش المشرف</div>
            <div className="text-2xl font-bold text-[#6B5229] font-mono tabular-nums">
              {metrics.inspectedCount}
            </div>
          </div>
        </div>

        <div className="h-[84px] rounded-[18px] px-4 py-3 bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F2F4F3] text-[#3A4440] flex items-center justify-center shrink-0">
            <Wrench className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-[#6A7470]">صيانة خارج الخدمة (OOO)</div>
            <div className="text-2xl font-bold text-[#101111] font-mono tabular-nums">
              {metrics.outOfServiceCount}
            </div>
          </div>
        </div>
      </div>

      {/* Read-only RBAC notice if role only has read permission */}
      {!canEdit && (
        <div
          className="rounded-[18px] bg-[#F5ECEC] border border-[#E3D2D3] px-4 py-2.5 text-[13px] text-[#5D1E21] flex items-center gap-2"
          role="alert"
        >
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>
            وضع العرض فقط لدور <strong>{currentRoleMeta.labelAr}</strong> — لا يمكن تعديل حالة الغرف أو اعتماد التفتيش.
          </span>
        </div>
      )}

      {/* Advanced Filter Bar */}
      <div className="bg-white p-3.5 rounded-[18px] border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-[220px]">
            <Search className="w-4 h-4 text-[#6A7470] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              aria-label="بحث برقم الغرفة أو اسم الموظف"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="بحث غرفة، جناح، أو موظف..."
              className="w-full h-9 pr-9 pl-3 rounded-[10px] text-[13px] bg-[#F2F4F3] border border-[#CDD3D0] focus:border-[#154230] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            aria-label="تصفية حسب الطابق"
            value={floorFilter}
            onChange={(e) => setFloorFilter(e.target.value)}
            className="h-9 px-3 rounded-[10px] text-[13px] border border-[#CDD3D0] bg-white text-[#101111] focus:border-[#154230] focus:outline-none"
          >
            <option value="all">جميع الطوابق ({floors.length})</option>
            {floors.map((f) => (
              <option key={f} value={String(f)}>
                الطابق {f}
              </option>
            ))}
          </select>

          <select
            aria-label="تصفية حسب حالة النظافة"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | RoomCleaningStatus)}
            className="h-9 px-3 rounded-[10px] text-[13px] border border-[#CDD3D0] bg-white text-[#101111] focus:border-[#154230] focus:outline-none"
          >
            <option value="all">جميع الحالات</option>
            <option value="clean">نظيفة جاهزة</option>
            <option value="dirty">متسخة</option>
            <option value="cleaning">قيد التنظيف</option>
            <option value="inspected">قيد التفتيش</option>
            <option value="out_of_service">صيانة (OOO)</option>
          </select>

          <button
            type="button"
            onClick={() => setVipOnly((prev) => !prev)}
            className={`h-9 px-3 rounded-[10px] text-[12.5px] font-semibold border flex items-center gap-1.5 transition-colors cursor-pointer ${
              vipOnly
                ? 'bg-[#A6824A] text-white border-[#A6824A]'
                : 'bg-[#F7F1E6] text-[#6B5229] border-[#D2B887] hover:bg-[#E6E2DA]'
            }`}
          >
            <Crown className="w-3.5 h-3.5" />
            <span>أجنحة VIP فقط</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setFloorFilter('all');
            setStatusFilter('all');
            setVipOnly(false);
            setSearchQuery('');
          }}
          className="h-9 px-3 rounded-[10px] text-xs font-medium border border-[#CDD3D0] bg-white text-[#3A4440] hover:bg-[#F2F4F3] flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>مسح الفلاتر</span>
        </button>
      </div>

      {/* MODE 1: Live Floor-Segmented Room Grid */}
      {displayMode === 'grid' && (
        <div className="space-y-4">
          {roomsByFloor.length === 0 ? (
            <div className="rounded-[18px] bg-white border border-[rgba(16,34,28,0.07)] p-10 text-center space-y-2">
              <div className="text-[14px] font-bold text-[#101111]">
                لا توجد غرف مطابقة لمعايير التصفية الحالية
              </div>
              <p className="text-xs text-[#6A7470]">
                جرّب تعديل الطابق أو حالة النظافة أو مسح البحث لعرض كامل المصفوفة.
              </p>
            </div>
          ) : (
            roomsByFloor.map(([floorNumber, floorRooms]) => {
              const readyCount = floorRooms.filter(
                (r) => r.cleaningStatus === 'clean' || r.cleaningStatus === 'inspected'
              ).length;
              return (
                <section
                  key={floorNumber}
                  className="rounded-[18px] bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] p-4 space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-[rgba(16,34,28,0.06)] pb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="h-6 px-2.5 rounded-full bg-[#154230] text-white text-xs font-bold font-mono inline-flex items-center">
                        F{floorNumber}
                      </span>
                      <h2 className="text-[15px] font-bold text-[#101111]">
                        الطابق {floorNumber} — {floorRooms[0]?.categoryLabel}
                      </h2>
                    </div>
                    <div className="text-xs text-[#6A7470] font-mono tabular-nums">
                      جاهز: {readyCount} / {floorRooms.length} غرفة
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
                    {floorRooms.map((room) => {
                      const st = STATUS_META[room.cleaningStatus];
                      const activeTask = tasks.find(
                        (t) => t.roomId === room.id && t.status !== 'completed'
                      );
                      return (
                        <div
                          key={room.id}
                          data-testid={`hk-room-card-${room.roomNumber}`}
                          className={`rounded-[12px] p-3.5 border transition-colors flex flex-col justify-between gap-3 ${st.cardBorder}`}
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5">
                                <span
                                  dir="ltr"
                                  className="text-[15px] font-bold font-mono text-[#101111]"
                                >
                                  {room.roomNumber}
                                </span>
                                {room.vipTier && room.vipTier !== 'Standard' && (
                                  <Crown className="w-3.5 h-3.5 text-[#A6824A]" />
                                )}
                              </div>

                              <span
                                data-testid={`hk-room-status-${room.roomNumber}`}
                                className={`h-6 px-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 ${st.badgeClass}`}
                              >
                                <span className={`w-[7px] h-[7px] rounded-full ${st.dotClass}`} />
                                <span>{st.label}</span>
                              </span>
                            </div>

                            <div>
                              <div className="text-[13px] font-bold text-[#101111] truncate">
                                {room.name}
                              </div>
                              <div className="text-xs text-[#6A7470] truncate mt-0.5">
                                {room.occupantName || room.occupantStatusLabel || 'غرفة شاغرة'}
                              </div>
                            </div>

                            {activeTask && (
                              <div className="text-[11.5px] text-[#3A4440] bg-white/80 border border-[rgba(16,34,28,0.08)] rounded-[8px] px-2.5 py-1.5 flex items-center justify-between gap-2">
                                <span className="truncate">{activeTask.assignedTo}</span>
                                <span className="text-[#154230] font-semibold shrink-0">
                                  {TASK_TYPE_LABELS[activeTask.taskType]}
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Instant status selector & quick operations */}
                          <div className="pt-2 border-t border-[rgba(16,34,28,0.06)] space-y-2">
                            <select
                              aria-label={`تغيير حالة الغرفة ${room.roomNumber}`}
                              data-testid={`hk-status-select-${room.roomNumber}`}
                              value={room.cleaningStatus}
                              disabled={!canEdit}
                              onChange={(e) =>
                                handleInstantStatusChange(
                                  room,
                                  e.target.value as RoomCleaningStatus
                                )
                              }
                              className="w-full h-8 px-2.5 rounded-[8px] text-xs font-semibold border border-[#CDD3D0] bg-white text-[#101111] disabled:opacity-60 focus:border-[#154230] focus:outline-none cursor-pointer"
                            >
                              <option value="clean">نظيفة جاهزة</option>
                              <option value="dirty">متسخة</option>
                              <option value="cleaning">قيد التنظيف</option>
                              <option value="inspected">قيد التفتيش</option>
                              <option value="out_of_service">صيانة (OOO)</option>
                            </select>

                            <div className="grid grid-cols-2 gap-1.5">
                              <button
                                type="button"
                                disabled={!canEdit}
                                data-testid={`hk-assign-btn-${room.roomNumber}`}
                                onClick={() => setAssignModalRoom(room)}
                                className="h-[30px] px-2 rounded-[8px] text-xs font-medium border border-[#CDD3D0] bg-white text-[#3A4440] hover:bg-[#F2F4F3] disabled:opacity-50 flex items-center justify-center gap-1 cursor-pointer"
                              >
                                <UserPlus className="w-3.5 h-3.5 text-[#154230]" />
                                <span>توزيع مهمة</span>
                              </button>

                              <button
                                type="button"
                                disabled={!canEdit}
                                data-testid={`hk-inspect-btn-${room.roomNumber}`}
                                onClick={() => {
                                  setCheckedItems([true, true, true, true]);
                                  setSupervisorNote('');
                                  setInspectTarget({ room, task: activeTask });
                                }}
                                className="h-[30px] px-2 rounded-[8px] text-xs font-semibold bg-[#154230] text-white hover:bg-[#1B5640] disabled:opacity-50 flex items-center justify-center gap-1 cursor-pointer"
                              >
                                <ClipboardCheck className="w-3.5 h-3.5" />
                                <span>اعتماد تفتيش</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })
          )}
        </div>
      )}

      {/* MODE 2: Housekeeping Tasks Kanban */}
      {displayMode === 'kanban' && (
        <div
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5"
          data-testid="hk-kanban-board"
        >
          {KANBAN_COLUMNS.map((col) => {
            const colTasks = filteredTasks.filter((t) => t.status === col.id);
            return (
              <div
                key={col.id}
                className={`rounded-[18px] p-2.5 border flex flex-col gap-2.5 min-h-[420px] ${col.bgClass}`}
              >
                <div className="px-1.5 py-1 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${col.dotClass}`} />
                    <h3 className="text-[14px] font-bold text-[#101111]">{col.title}</h3>
                  </div>
                  <span className="min-w-6 h-6 px-2 rounded-full bg-white text-[#101111] text-xs font-bold font-mono flex items-center justify-center border border-[rgba(16,34,28,0.08)]">
                    {colTasks.length}
                  </span>
                </div>

                <div className="space-y-2.5 flex-1">
                  {colTasks.length === 0 ? (
                    <div className="rounded-xl bg-white/70 border border-dashed border-[#CDD3D0] p-5 text-center text-xs text-[#6A7470]">
                      لا توجد مهام في هذه المرحلة
                    </div>
                  ) : (
                    colTasks.map((task) => {
                      const matchedRoom = rooms.find((r) => r.id === task.roomId);
                      return (
                        <div
                          key={task.id}
                          data-testid={`hk-task-card-${task.id}`}
                          className="rounded-xl p-3.5 bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-[#F2F4F3] text-[#101111]">
                              غرفة {task.roomNumber} · F{task.floor}
                            </span>
                            <span
                              className={`h-5 px-2 rounded-full text-[11px] font-semibold inline-flex items-center ${
                                task.priority === 'urgent'
                                  ? 'bg-[#F5ECEC] text-[#5D1E21]'
                                  : task.vipProtocol
                                  ? 'bg-[#F7F1E6] text-[#6B5229]'
                                  : 'bg-[#EAF1EE] text-[#154230]'
                              }`}
                            >
                              {task.priority === 'urgent'
                                ? 'عاجل'
                                : task.vipProtocol
                                ? 'بروتوكول VIP'
                                : 'اعتيادي'}
                            </span>
                          </div>

                          <div>
                            <div className="text-[13.5px] font-bold text-[#101111]">
                              {TASK_TYPE_LABELS[task.taskType]}
                            </div>
                            <div className="text-xs text-[#6A7470] mt-0.5 flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 shrink-0" />
                              <span>المسؤول: {task.assignedTo}</span>
                            </div>
                          </div>

                          {task.notes && (
                            <p className="text-xs text-[#3A4440] bg-[#F8F9FA] p-2 rounded-[8px] border border-[rgba(16,34,28,0.06)]">
                              {task.notes}
                            </p>
                          )}

                          <div className="pt-1 flex items-center gap-1.5">
                            {col.id === 'pending' && (
                              <button
                                type="button"
                                disabled={!canEdit}
                                onClick={() => handleMoveTaskStatus(task, 'in_progress')}
                                className="flex-1 h-[30px] px-2.5 rounded-[8px] bg-[#154230] text-white text-xs font-semibold hover:bg-[#1B5640] disabled:opacity-50 cursor-pointer"
                              >
                                بدء التنظيف
                              </button>
                            )}
                            {col.id === 'in_progress' && (
                              <button
                                type="button"
                                disabled={!canEdit}
                                onClick={() => handleMoveTaskStatus(task, 'inspected')}
                                className="flex-1 h-[30px] px-2.5 rounded-[8px] bg-[#A6824A] text-white text-xs font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer"
                              >
                                إرسال للتفتيش
                              </button>
                            )}
                            {col.id === 'inspected' && matchedRoom && (
                              <button
                                type="button"
                                disabled={!canEdit}
                                onClick={() => {
                                  setCheckedItems([true, true, true, true]);
                                  setSupervisorNote('');
                                  setInspectTarget({ room: matchedRoom, task });
                                }}
                                className="flex-1 h-[30px] px-2.5 rounded-[8px] bg-[#154230] text-white text-xs font-semibold hover:bg-[#1B5640] disabled:opacity-50 cursor-pointer"
                              >
                                اعتماد المشرف
                              </button>
                            )}
                            {col.id === 'completed' && (
                              <span className="text-xs font-semibold text-[#154230] flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>تم الاعتماد والغرفة جاهزة</span>
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal 1: Assign Housekeeping Task to Staff */}
      {assignModalRoom && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="توزيع مهمة نظافة جديدة"
          data-testid="hk-assign-modal"
        >
          <form
            onSubmit={handleCreateTaskSubmit}
            className="w-full max-w-md rounded-[18px] bg-white border border-[rgba(16,34,28,0.1)] shadow-xl p-5 space-y-4 text-right"
          >
            <div className="flex items-center justify-between border-b border-[rgba(16,34,28,0.07)] pb-3">
              <div>
                <h2 className="text-[16px] font-bold text-[#101111]">
                  توزيع مهمة تدبير — غرفة {assignModalRoom.roomNumber}
                </h2>
                <p className="text-xs text-[#6A7470]">
                  {assignModalRoom.name} · الطابق {assignModalRoom.floor}
                </p>
              </div>
              <button
                type="button"
                aria-label="إغلاق النافذة"
                onClick={() => setAssignModalRoom(null)}
                className="w-8 h-8 rounded-[10px] border border-[#CDD3D0] flex items-center justify-center text-[#3A4440] hover:bg-[#F2F4F3] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-[13px]">
              <div>
                <label className="block text-xs font-semibold text-[#3A4440] mb-1">
                  موظف التدبير المنزلي
                </label>
                <select
                  value={assignStaff}
                  onChange={(e) => setAssignStaff(e.target.value)}
                  className="w-full h-9 px-3 rounded-[10px] border border-[#CDD3D0] bg-white"
                >
                  {HOUSEKEEPING_STAFF.map((member) => (
                    <option key={member} value={member}>
                      {member}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#3A4440] mb-1">
                    نوع المهمة
                  </label>
                  <select
                    value={assignTaskType}
                    onChange={(e) => setAssignTaskType(e.target.value as HousekeepingTaskType)}
                    className="w-full h-9 px-3 rounded-[10px] border border-[#CDD3D0] bg-white"
                  >
                    <option value="checkout_clean">تنظيف بعد المغادرة</option>
                    <option value="stayover_refresh">ترتيب إقامة حالية</option>
                    <option value="deep_clean">تنظيف وتعقيم عميق</option>
                    <option value="turndown">تجهيز مسائي</option>
                    <option value="vip_inspection">تفتيش VIP</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3A4440] mb-1">
                    الأولوية
                  </label>
                  <select
                    value={assignPriority}
                    onChange={(e) => setAssignPriority(e.target.value as HousekeepingTaskPriority)}
                    className="w-full h-9 px-3 rounded-[10px] border border-[#CDD3D0] bg-white"
                  >
                    <option value="urgent">عاجل (Urgent)</option>
                    <option value="high">مرتفعة (High)</option>
                    <option value="normal">اعتيادية (Normal)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3A4440] mb-1">
                  ملاحظات التوجيه الميداني
                </label>
                <textarea
                  rows={2}
                  value={assignNotes}
                  onChange={(e) => setAssignNotes(e.target.value)}
                  placeholder="مثال: تجهيز وسائد طبية وضبط التكييف قبل وصول النزيل..."
                  className="w-full p-2.5 rounded-[10px] border border-[#CDD3D0] bg-[#F8F9FA] text-xs focus:border-[#154230] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setAssignModalRoom(null)}
                className="h-[34px] px-3.5 rounded-[10px] border border-[#CDD3D0] bg-white text-[13px] font-medium text-[#3A4440] cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                data-testid="hk-assign-submit-btn"
                className="h-[34px] px-4 rounded-[10px] bg-[#154230] hover:bg-[#1B5640] text-white text-[13px] font-semibold cursor-pointer"
              >
                إرسال المهمة للطاقم
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal 2: Supervisor Inspection Approval */}
      {inspectTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="نافذة اعتماد التفتيش للمشرف"
          data-testid="hk-inspection-modal"
        >
          <div className="w-full max-w-md rounded-[18px] bg-white border border-[rgba(16,34,28,0.1)] shadow-xl p-5 space-y-4 text-right">
            <div className="flex items-center justify-between border-b border-[rgba(16,34,28,0.07)] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#EAF1EE] text-[#154230] flex items-center justify-center">
                  <ClipboardCheck className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-[16px] font-bold text-[#101111]">
                    اعتماد التفتيش للمشرف — غرفة {inspectTarget.room.roomNumber}
                  </h2>
                  <p className="text-xs text-[#6A7470]">{inspectTarget.room.name}</p>
                </div>
              </div>
              <button
                type="button"
                aria-label="إغلاق نافذة التفتيش"
                onClick={() => setInspectTarget(null)}
                className="w-8 h-8 rounded-[10px] border border-[#CDD3D0] flex items-center justify-center text-[#3A4440] hover:bg-[#F2F4F3] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold text-[#3A4440]">قائمة التحقق المعيارية للجودة:</div>
              {INSPECTION_CHECKLIST_ITEMS.map((label, idx) => (
                <label
                  key={label}
                  className="flex items-center gap-2.5 p-2.5 rounded-[10px] bg-[#F8F9FA] border border-[rgba(16,34,28,0.07)] text-[13px] text-[#101111] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={checkedItems[idx]}
                    onChange={() =>
                      setCheckedItems((prev) =>
                        prev.map((val, i) => (i === idx ? !val : val))
                      )
                    }
                    className="w-[18px] h-[18px] rounded-[5px] accent-[#154230]"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3A4440] mb-1">
                توقيع وملاحظة المشرف
              </label>
              <input
                type="text"
                value={supervisorNote}
                onChange={(e) => setSupervisorNote(e.target.value)}
                placeholder="مثال: الغرفة مطابقة لمعايير 5 نجوم وجاهزة للتسكين..."
                className="w-full h-9 px-3 rounded-[10px] text-xs border border-[#CDD3D0] bg-white focus:border-[#154230] focus:outline-none"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setInspectTarget(null)}
                className="h-[34px] px-3.5 rounded-[10px] border border-[#CDD3D0] bg-white text-[13px] font-medium text-[#3A4440] cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                disabled={!allChecklistChecked}
                data-testid="hk-inspect-approve-btn"
                onClick={handleApproveInspection}
                className="h-[34px] px-4 rounded-[10px] bg-[#154230] hover:bg-[#1B5640] text-white text-[13px] font-semibold disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                اعتماد الجاهزية للتسكين
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
