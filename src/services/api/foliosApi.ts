import { FolioTransaction, NightAuditBlocker, NightAuditSummary } from '../../types/pms';
import {
  INITIAL_FOLIO_TRANSACTIONS,
  INITIAL_NIGHT_AUDIT_SUMMARIES,
} from '../../data/mockData';
import { apiRequest, ApiResponse, getApiContextHeaders } from './client';

let localFolioStore: FolioTransaction[] = INITIAL_FOLIO_TRANSACTIONS.map((tx) => ({ ...tx }));
let localNightAuditStore: NightAuditSummary[] = INITIAL_NIGHT_AUDIT_SUMMARIES.map((na) => ({
  ...na,
}));

function createInitialBlockersForProperty(propertyId: string): NightAuditBlocker[] {
  if (propertyId === 'prop-damascus-02') {
    return [
      {
        id: `blk-${propertyId}-1`,
        step: 1,
        type: 'no_show',
        title: 'حجز وصول لم يتم تسجيله (No-Show)',
        description: 'وفد غرفة صناعة دمشق (SY-88239) لم يتم تأكيد وصوله قبل منتصف الليل.',
        roomOrRef: 'SY-88239 · RM 605',
        amountSAR: 3900,
        severity: 'critical',
        resolved: false,
        resolutionLabel: 'ترحيل كـ No-Show وحفظ الغرامة',
      },
      {
        id: `blk-${propertyId}-2`,
        step: 2,
        type: 'open_shift',
        title: 'مطابقة وردية الصندوق المسائية',
        description: 'اعتماد جرد الصندوق النهائي وربط إيصالات ZATCA قبل الترحيل.',
        roomOrRef: 'SHIFT-DAM-02',
        amountSAR: 14200,
        severity: 'warning',
        resolved: false,
        resolutionLabel: 'اعتماد مطابقة الصندوق',
      },
    ];
  }

  return [
    {
      id: `blk-${propertyId}-1`,
      step: 1,
      type: 'no_show',
      title: 'حجز مؤكد لم يحضر (No-Show)',
      description: 'حجز سفارة دولة الإمارات (RES-99042) بانتظار قرار الترحيل أو التمديد.',
      roomOrRef: 'RES-99042 · طابق 4',
      amountSAR: 12600,
      severity: 'critical',
      resolved: false,
      resolutionLabel: 'ترحيل No-Show وإشعار الحساب',
    },
    {
      id: `blk-${propertyId}-2`,
      step: 1,
      type: 'pending_departure',
      title: 'مغادرة متأخرة لم تُغلق (Overdue Departure)',
      description: 'النزيل Alexandre Dubois (غرفة 518) تجاوز موعد المغادرة برصيد غير مسوى.',
      roomOrRef: 'RES-88518 · RM 518',
      amountSAR: 1120,
      severity: 'critical',
      resolved: false,
      resolutionLabel: 'تسوية تلقائية وإغلاق الغرفة',
    },
    {
      id: `blk-${propertyId}-3`,
      step: 2,
      type: 'unbalanced_folio',
      title: 'فاتورة خدمة غرف غير مطابقة',
      description: 'رصيد معلق بقيمة 840 ر.س على حساب الغرفة 214 (م. طارق عبد المحسن).',
      roomOrRef: 'FOLIO-214 · RM 214',
      amountSAR: 840,
      severity: 'critical',
      resolved: false,
      resolutionLabel: 'ترحيل على City Ledger',
    },
    {
      id: `blk-${propertyId}-4`,
      step: 3,
      type: 'tax_sync',
      title: 'التحقق من شهادة ضريبة القيمة المضافة ZATCA Phase 2',
      description: 'تأكيد توقيع حزمة فواتير الليلة (15% VAT + 5% رسوم بلدية) قبل الإغلاق.',
      roomOrRef: 'ZATCA-BATCH-20261029',
      severity: 'warning',
      resolved: false,
      resolutionLabel: 'توثيق حزمة ZATCA',
    },
  ];
}

let localBlockersByProperty: Record<string, NightAuditBlocker[]> = {};

function getOrInitBlockers(propertyId: string): NightAuditBlocker[] {
  if (!localBlockersByProperty[propertyId]) {
    localBlockersByProperty[propertyId] = createInitialBlockersForProperty(propertyId);
  }
  return localBlockersByProperty[propertyId];
}

export const foliosApi = {
  async listTransactions(
    options: { tenantId?: string; propertyId?: string; folio?: 'A' | 'B' | 'C' } = {}
  ): Promise<ApiResponse<FolioTransaction[]>> {
    const ctx = getApiContextHeaders();
    const tenantId = options.tenantId || ctx.tenantId;
    const propertyId = options.propertyId || ctx.propertyId;

    return apiRequest<FolioTransaction[]>('/api/v1/folios/transactions', {
      method: 'GET',
      tenantId,
      propertyId,
      query: {
        property_id: propertyId,
        target_folio: options.folio,
      },
      fallback: () => {
        let list = localFolioStore.map((tx) => ({ ...tx }));
        if (options.folio) {
          list = list.filter((tx) => tx.targetFolio === options.folio);
        }
        return list;
      },
    });
  },

  async postTransaction(
    tx: Omit<FolioTransaction, 'id'>,
    options: { tenantId?: string; propertyId?: string } = {}
  ): Promise<ApiResponse<FolioTransaction>> {
    return apiRequest<FolioTransaction>('/api/v1/folios/transactions', {
      method: 'POST',
      tenantId: options.tenantId,
      propertyId: options.propertyId,
      body: tx,
      fallback: () => {
        const created: FolioTransaction = {
          ...tx,
          id: `ft-${Date.now()}`,
        };
        localFolioStore = [created, ...localFolioStore];
        return created;
      },
    });
  },

  async transferTransaction(
    transactionId: string,
    targetFolio: 'A' | 'B' | 'C',
    options: { tenantId?: string; propertyId?: string } = {}
  ): Promise<ApiResponse<FolioTransaction | null>> {
    return apiRequest<FolioTransaction | null>(
      `/api/v1/folios/transactions/${transactionId}/transfer`,
      {
        method: 'PATCH',
        tenantId: options.tenantId,
        propertyId: options.propertyId,
        body: { target_folio: targetFolio },
        fallback: () => {
          let updated: FolioTransaction | null = null;
          localFolioStore = localFolioStore.map((item) => {
            if (item.id === transactionId) {
              updated = { ...item, targetFolio };
              return updated;
            }
            return item;
          });
          return updated;
        },
      }
    );
  },

  async getNightAuditSummary(
    options: { tenantId?: string; propertyId?: string } = {}
  ): Promise<ApiResponse<NightAuditSummary | null>> {
    const ctx = getApiContextHeaders();
    const tenantId = options.tenantId || ctx.tenantId;
    const propertyId = options.propertyId || ctx.propertyId;

    return apiRequest<NightAuditSummary | null>('/api/v1/folios/night-audit/latest', {
      method: 'GET',
      tenantId,
      propertyId,
      query: { property_id: propertyId },
      fallback: () => {
        const found = localNightAuditStore.find(
          (na) => na.tenantId === tenantId && na.propertyId === propertyId
        );
        return found ? { ...found } : null;
      },
    });
  },

  async getNightAuditBlockers(
    options: { tenantId?: string; propertyId?: string } = {}
  ): Promise<ApiResponse<NightAuditBlocker[]>> {
    const ctx = getApiContextHeaders();
    const tenantId = options.tenantId || ctx.tenantId;
    const propertyId = options.propertyId || ctx.propertyId;

    return apiRequest<NightAuditBlocker[]>('/api/v1/folios/night-audit/blockers', {
      method: 'GET',
      tenantId,
      propertyId,
      query: { property_id: propertyId },
      fallback: () => getOrInitBlockers(propertyId).map((b) => ({ ...b })),
    });
  },

  async resolveNightAuditBlocker(
    blockerId: string,
    options: { tenantId?: string; propertyId?: string } = {}
  ): Promise<ApiResponse<NightAuditBlocker | null>> {
    const ctx = getApiContextHeaders();
    const tenantId = options.tenantId || ctx.tenantId;
    const propertyId = options.propertyId || ctx.propertyId;

    return apiRequest<NightAuditBlocker | null>(
      `/api/v1/folios/night-audit/blockers/${blockerId}/resolve`,
      {
        method: 'POST',
        tenantId,
        propertyId,
        fallback: () => {
          const list = getOrInitBlockers(propertyId);
          let updated: NightAuditBlocker | null = null;
          localBlockersByProperty[propertyId] = list.map((b) => {
            if (b.id === blockerId) {
              updated = { ...b, resolved: true, resolvedAt: new Date().toISOString() };
              return updated;
            }
            return b;
          });
          return updated;
        },
      }
    );
  },

  async closeNightAudit(
    auditId: string,
    closedBy: string,
    options: { tenantId?: string; propertyId?: string } = {}
  ): Promise<ApiResponse<NightAuditSummary | null>> {
    return apiRequest<NightAuditSummary | null>(`/api/v1/folios/night-audit/${auditId}/close`, {
      method: 'POST',
      tenantId: options.tenantId,
      propertyId: options.propertyId,
      body: { closed_by: closedBy },
      fallback: () => {
        let updated: NightAuditSummary | null = null;
        localNightAuditStore = localNightAuditStore.map((item) => {
          if (item.id === auditId) {
            updated = {
              ...item,
              status: 'closed',
              unbalancedFoliosCount: 0,
              noShowsCount: 0,
              closedBy,
              closedAt: new Date().toISOString(),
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
    localFolioStore = INITIAL_FOLIO_TRANSACTIONS.map((tx) => ({ ...tx }));
    localNightAuditStore = INITIAL_NIGHT_AUDIT_SUMMARIES.map((na) => ({ ...na }));
    localBlockersByProperty = {};
  },
};
