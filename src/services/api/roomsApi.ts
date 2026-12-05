import {
  HousekeepingTask,
  RoomCleaningStatus,
  RoomRecord,
} from '../../types/pms';
import {
  INITIAL_BRANCH_ROOMS,
  INITIAL_HOUSEKEEPING_TASKS,
} from '../../data/mockData';
import { apiRequest, ApiResponse, getApiContextHeaders } from './client';

let localRoomsStore: RoomRecord[] = INITIAL_BRANCH_ROOMS.map((room) => ({ ...room }));
let localHousekeepingStore: HousekeepingTask[] = INITIAL_HOUSEKEEPING_TASKS.map((t) => ({
  ...t,
}));

export interface ListRoomsParams {
  tenantId?: string;
  propertyId?: string;
  floor?: number;
  cleaningStatus?: RoomCleaningStatus;
  baseUrlOverride?: string;
  fetchImpl?: typeof fetch;
}

export const roomsApi = {
  async list(params: ListRoomsParams = {}): Promise<ApiResponse<RoomRecord[]>> {
    const ctx = getApiContextHeaders();
    const tenantId = params.tenantId || ctx.tenantId;
    const propertyId = params.propertyId || ctx.propertyId;

    return apiRequest<RoomRecord[]>('/api/v1/rooms', {
      method: 'GET',
      tenantId,
      propertyId,
      baseUrlOverride: params.baseUrlOverride,
      fetchImpl: params.fetchImpl,
      query: {
        property_id: propertyId,
        floor: params.floor,
        cleaning_status: params.cleaningStatus,
      },
      fallback: () => {
        let items = localRoomsStore.filter(
          (room) => room.tenantId === tenantId && room.propertyId === propertyId
        );
        if (items.length === 0 && propertyId) {
          const seeded: RoomRecord[] = [
            {
              id: `${propertyId}-r501`,
              tenantId,
              propertyId,
              roomNumber: '501',
              floor: 5,
              name: 'Royal Heritage Suite',
              category: 'royal_suite',
              categoryLabel: 'الأجنحة الملكية',
              cleaningStatus: 'clean',
              isOccupied: false,
              occupantStatusLabel: 'شاغرة ومتاحة للبيع الفوري',
              ratePerNightSAR: 2900,
              smartLockStatus: 'online',
              vipTier: 'Royal',
            },
            {
              id: `${propertyId}-r401`,
              tenantId,
              propertyId,
              roomNumber: '401',
              floor: 4,
              name: 'Presidential Terrace Suite',
              category: 'presidential_suite',
              categoryLabel: 'الأجنحة الرئاسية',
              cleaningStatus: 'clean',
              isOccupied: false,
              occupantStatusLabel: 'شاغرة ومتاحة للبيع الفوري',
              ratePerNightSAR: 2150,
              smartLockStatus: 'online',
              vipTier: 'VIP Tier 1',
            },
            {
              id: `${propertyId}-r301`,
              tenantId,
              propertyId,
              roomNumber: '301',
              floor: 3,
              name: 'Executive Deluxe King',
              category: 'executive_deluxe',
              categoryLabel: 'ديلوكس تنفيذي',
              cleaningStatus: 'clean',
              isOccupied: false,
              occupantStatusLabel: 'شاغرة ومتاحة للبيع الفوري',
              ratePerNightSAR: 1450,
              smartLockStatus: 'online',
            },
            {
              id: `${propertyId}-r201`,
              tenantId,
              propertyId,
              roomNumber: '201',
              floor: 2,
              name: 'Heritage King Room',
              category: 'heritage_king',
              categoryLabel: 'غرف التراث الفاخرة',
              cleaningStatus: 'clean',
              isOccupied: false,
              occupantStatusLabel: 'شاغرة ومتاحة للبيع الفوري',
              ratePerNightSAR: 1050,
              smartLockStatus: 'online',
            },
          ];
          localRoomsStore = [...localRoomsStore, ...seeded];
          items = seeded;
        }
        if (params.floor !== undefined) {
          items = items.filter((room) => room.floor === params.floor);
        }
        if (params.cleaningStatus) {
          items = items.filter((room) => room.cleaningStatus === params.cleaningStatus);
        }
        return items.map((room) => ({ ...room }));
      },
    });
  },

  async updateCleaningStatus(
    roomId: string,
    cleaningStatus: RoomCleaningStatus,
    options: { tenantId?: string; propertyId?: string } = {}
  ): Promise<ApiResponse<RoomRecord | null>> {
    return apiRequest<RoomRecord | null>(`/api/v1/rooms/${roomId}/cleaning-status`, {
      method: 'PATCH',
      tenantId: options.tenantId,
      propertyId: options.propertyId,
      body: { cleaning_status: cleaningStatus },
      fallback: () => {
        let updated: RoomRecord | null = null;
        localRoomsStore = localRoomsStore.map((room) => {
          if (room.id === roomId) {
            updated = { ...room, cleaningStatus };
            return updated;
          }
          return room;
        });
        return updated;
      },
    });
  },

  async listHousekeepingTasks(
    options: { tenantId?: string; propertyId?: string } = {}
  ): Promise<ApiResponse<HousekeepingTask[]>> {
    const ctx = getApiContextHeaders();
    const tenantId = options.tenantId || ctx.tenantId;
    const propertyId = options.propertyId || ctx.propertyId;

    return apiRequest<HousekeepingTask[]>('/api/v1/rooms/housekeeping-tasks', {
      method: 'GET',
      tenantId,
      propertyId,
      query: { property_id: propertyId },
      fallback: () => {
        const matched = localHousekeepingStore.filter(
          (t) => t.tenantId === tenantId && t.propertyId === propertyId
        );
        if (matched.length > 0) {
          return matched.map((t) => ({ ...t }));
        }
        // Generate deterministic initial tasks for secondary branches on first visit
        const branchRooms = localRoomsStore
          .filter((r) => r.tenantId === tenantId && r.propertyId === propertyId)
          .slice(0, 3);
        const generated: HousekeepingTask[] = branchRooms.map((r, idx) => ({
          id: `hk-${propertyId}-${idx + 1}`,
          tenantId,
          propertyId,
          roomId: r.id,
          roomNumber: r.roomNumber,
          floor: r.floor,
          taskType: idx === 0 ? 'checkout_clean' : idx === 1 ? 'vip_inspection' : 'stayover_refresh',
          priority: idx === 0 ? 'urgent' : idx === 1 ? 'high' : 'normal',
          status: idx === 0 ? 'in_progress' : idx === 1 ? 'inspected' : 'pending',
          assignedTo: idx === 0 ? 'كومار راجيش' : idx === 1 ? 'مشرفة الطابق — ليلى' : 'أنيل شارما',
          scheduledAt: '2026-10-29T13:30:00Z',
          notes: idx === 0 ? 'تجهيز شامل بعد المغادرة' : 'فحص جودة الجناح',
          vipProtocol: idx < 2,
        }));
        localHousekeepingStore = [...generated, ...localHousekeepingStore];
        return generated.map((t) => ({ ...t }));
      },
    });
  },

  async createHousekeepingTask(
    task: Omit<HousekeepingTask, 'id'>
  ): Promise<ApiResponse<HousekeepingTask>> {
    return apiRequest<HousekeepingTask>('/api/v1/rooms/housekeeping-tasks', {
      method: 'POST',
      tenantId: task.tenantId,
      propertyId: task.propertyId,
      body: task,
      fallback: () => {
        const created: HousekeepingTask = {
          ...task,
          id: `hk-${Date.now()}`,
        };
        localHousekeepingStore = [created, ...localHousekeepingStore];
        return created;
      },
    });
  },

  async updateHousekeepingTaskStatus(
    taskId: string,
    status: HousekeepingTask['status'],
    options: { tenantId?: string; propertyId?: string; notes?: string } = {}
  ): Promise<ApiResponse<HousekeepingTask | null>> {
    return apiRequest<HousekeepingTask | null>(`/api/v1/rooms/housekeeping-tasks/${taskId}`, {
      method: 'PATCH',
      tenantId: options.tenantId,
      propertyId: options.propertyId,
      body: { status, notes: options.notes },
      fallback: () => {
        let updated: HousekeepingTask | null = null;
        localHousekeepingStore = localHousekeepingStore.map((item) => {
          if (item.id === taskId) {
            updated = {
              ...item,
              status,
              notes: options.notes !== undefined ? options.notes : item.notes,
              completedAt:
                status === 'completed' ? new Date().toISOString() : item.completedAt,
            };
            return updated;
          }
          return item;
        });
        return updated;
      },
    });
  },

  resetLocalStore(): void {
    localRoomsStore = INITIAL_BRANCH_ROOMS.map((room) => ({ ...room }));
    localHousekeepingStore = INITIAL_HOUSEKEEPING_TASKS.map((t) => ({ ...t }));
  },
};
