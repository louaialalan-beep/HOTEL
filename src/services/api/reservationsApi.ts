import { ReservationRecord, ReservationStatus } from '../../types/pms';
import { INITIAL_BRANCH_RESERVATIONS } from '../../data/mockData';
import { apiRequest, ApiResponse, getApiContextHeaders } from './client';

let localReservationsStore: ReservationRecord[] = INITIAL_BRANCH_RESERVATIONS.map((item) => ({
  ...item,
}));

export interface ListReservationsParams {
  tenantId?: string;
  propertyId?: string;
  status?: ReservationStatus;
  search?: string;
  baseUrlOverride?: string;
  fetchImpl?: typeof fetch;
}

export const reservationsApi = {
  async list(params: ListReservationsParams = {}): Promise<ApiResponse<ReservationRecord[]>> {
    const ctx = getApiContextHeaders();
    const tenantId = params.tenantId || ctx.tenantId;
    const propertyId = params.propertyId || ctx.propertyId;

    return apiRequest<ReservationRecord[]>('/api/v1/reservations', {
      method: 'GET',
      tenantId,
      propertyId,
      baseUrlOverride: params.baseUrlOverride,
      fetchImpl: params.fetchImpl,
      query: {
        property_id: propertyId,
        status: params.status,
        search: params.search,
      },
      fallback: () => {
        let items = localReservationsStore.filter(
          (r) => r.tenantId === tenantId && r.propertyId === propertyId
        );
        if (params.status) {
          items = items.filter((r) => r.status === params.status);
        }
        if (params.search && params.search.trim()) {
          const q = params.search.trim().toLowerCase();
          items = items.filter(
            (r) =>
              r.guestName.toLowerCase().includes(q) ||
              r.code.toLowerCase().includes(q) ||
              r.roomNumber.toLowerCase().includes(q)
          );
        }
        return items.map((item) => ({ ...item }));
      },
    });
  },

  async getById(
    reservationId: string,
    options: { tenantId?: string; propertyId?: string } = {}
  ): Promise<ApiResponse<ReservationRecord | null>> {
    return apiRequest<ReservationRecord | null>(`/api/v1/reservations/${reservationId}`, {
      method: 'GET',
      tenantId: options.tenantId,
      propertyId: options.propertyId,
      fallback: () => {
        const found = localReservationsStore.find((r) => r.id === reservationId);
        return found ? { ...found } : null;
      },
    });
  },

  async create(
    payload: ReservationRecord,
    options: { baseUrlOverride?: string; fetchImpl?: typeof fetch } = {}
  ): Promise<ApiResponse<ReservationRecord>> {
    return apiRequest<ReservationRecord>('/api/v1/reservations', {
      method: 'POST',
      tenantId: payload.tenantId,
      propertyId: payload.propertyId,
      body: payload,
      baseUrlOverride: options.baseUrlOverride,
      fetchImpl: options.fetchImpl,
      fallback: () => {
        const record: ReservationRecord = { ...payload };
        localReservationsStore = [record, ...localReservationsStore];
        return record;
      },
    });
  },

  async updateStatus(
    reservationId: string,
    status: ReservationStatus,
    options: { tenantId?: string; propertyId?: string } = {}
  ): Promise<ApiResponse<ReservationRecord | null>> {
    return apiRequest<ReservationRecord | null>(`/api/v1/reservations/${reservationId}/status`, {
      method: 'PATCH',
      tenantId: options.tenantId,
      propertyId: options.propertyId,
      body: { status },
      fallback: () => {
        let updated: ReservationRecord | null = null;
        localReservationsStore = localReservationsStore.map((item) => {
          if (item.id === reservationId) {
            updated = { ...item, status };
            return updated;
          }
          return item;
        });
        return updated;
      },
    });
  },

  resetLocalStore(): void {
    localReservationsStore = INITIAL_BRANCH_RESERVATIONS.map((item) => ({ ...item }));
  },
};
