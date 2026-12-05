import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeHousekeepingMetrics,
  DEFAULT_RBAC_MATRIX,
  evaluateNightAuditReadiness,
  filterAuditLogs,
  filterHousekeepingRooms,
  getEffectiveModuleAccess,
} from './phase1Operations';
import { AuditLogEntry, HousekeepingTask, NightAuditBlocker, RoomRecord } from '../types/pms';

test('computeHousekeepingMetrics calculates status totals and completion percentage accurately', () => {
  const rooms: RoomRecord[] = [
    {
      id: 'r1',
      tenantId: 't1',
      propertyId: 'p1',
      roomNumber: '501',
      floor: 5,
      name: 'Royal 1',
      category: 'royal_suite',
      categoryLabel: 'ملكية',
      cleaningStatus: 'clean',
      isOccupied: true,
      ratePerNightSAR: 3000,
      smartLockStatus: 'locked',
      vipTier: 'Royal',
    },
    {
      id: 'r2',
      tenantId: 't1',
      propertyId: 'p1',
      roomNumber: '502',
      floor: 5,
      name: 'Royal 2',
      category: 'royal_suite',
      categoryLabel: 'ملكية',
      cleaningStatus: 'dirty',
      isOccupied: false,
      ratePerNightSAR: 3000,
      smartLockStatus: 'online',
    },
    {
      id: 'r3',
      tenantId: 't1',
      propertyId: 'p1',
      roomNumber: '401',
      floor: 4,
      name: 'Pres 1',
      category: 'presidential_suite',
      categoryLabel: 'رئاسية',
      cleaningStatus: 'cleaning',
      isOccupied: false,
      ratePerNightSAR: 2500,
      smartLockStatus: 'online',
    },
    {
      id: 'r4',
      tenantId: 't1',
      propertyId: 'p1',
      roomNumber: '402',
      floor: 4,
      name: 'Pres 2',
      category: 'presidential_suite',
      categoryLabel: 'رئاسية',
      cleaningStatus: 'inspected',
      isOccupied: false,
      ratePerNightSAR: 2500,
      smartLockStatus: 'online',
    },
  ];
  const tasks: HousekeepingTask[] = [
    {
      id: 'hk-1',
      tenantId: 't1',
      propertyId: 'p1',
      roomId: 'r2',
      roomNumber: '502',
      floor: 5,
      taskType: 'checkout_clean',
      priority: 'urgent',
      status: 'pending',
      assignedTo: 'كومار',
      scheduledAt: '2026-10-29T12:00:00Z',
    },
  ];

  const metrics = computeHousekeepingMetrics(rooms, tasks);
  assert.equal(metrics.totalRooms, 4);
  assert.equal(metrics.cleanCount, 1);
  assert.equal(metrics.dirtyCount, 1);
  assert.equal(metrics.cleaningCount, 1);
  assert.equal(metrics.inspectedCount, 1);
  assert.equal(metrics.pendingTasksCount, 1);
  assert.equal(metrics.completionRate, 50);

  const filtered = filterHousekeepingRooms(rooms, {
    floor: '5',
    status: 'all',
    vipOnly: true,
    searchQuery: '501',
  });
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].roomNumber, '501');
});

test('evaluateNightAuditReadiness blocks closing until every blocker is resolved', () => {
  const blockers: NightAuditBlocker[] = [
    {
      id: 'b1',
      step: 1,
      type: 'no_show',
      title: 'حجز No-Show',
      description: 'لم يصل النزيل',
      roomOrRef: 'RES-99042',
      severity: 'critical',
      resolved: false,
      resolutionLabel: 'ترحيل No-Show',
    },
    {
      id: 'b2',
      step: 2,
      type: 'unbalanced_folio',
      title: 'فاتورة غير مسواة',
      description: 'رصيد معلق',
      roomOrRef: 'RM 518',
      amountSAR: 1120,
      severity: 'critical',
      resolved: true,
      resolutionLabel: 'تسوية الفاتورة',
    },
  ];

  const before = evaluateNightAuditReadiness(blockers);
  assert.equal(before.canClose, false);
  assert.equal(before.unresolvedCount, 1);
  assert.equal(before.progressPercentage, 50);

  const allResolved = blockers.map((b) => ({ ...b, resolved: true }));
  const after = evaluateNightAuditReadiness(allResolved);
  assert.equal(after.canClose, true);
  assert.equal(after.unresolvedCount, 0);
  assert.equal(after.progressPercentage, 100);
});

test('filterAuditLogs filters accurately by role, severity, timeRange, and user search', () => {
  const logs: AuditLogEntry[] = [
    {
      id: 'a1',
      tenantId: 't1',
      propertyId: 'p1',
      timestamp: '2026-10-29 14:10:00',
      actorName: 'فيصل العتيبي',
      actorRole: 'super_admin',
      action: 'FEATURE_FLAG_DISABLED',
      entityType: 'feature_flag',
      entityId: 'channel_manager',
      summary: 'تعطيل مدير القنوات',
      severity: 'warning',
    },
    {
      id: 'a2',
      tenantId: 't1',
      propertyId: 'p1',
      timestamp: '2026-10-29 10:00:00',
      actorName: 'عمر الدوسري',
      actorRole: 'accountant',
      action: 'NIGHT_AUDIT_CLOSED',
      entityType: 'night_audit',
      entityId: 'na-1',
      summary: 'إغلاق اليوم المالي',
      severity: 'info',
    },
  ];

  const byRole = filterAuditLogs(logs, {
    role: 'super_admin',
    entityType: 'all',
    severity: 'all',
    timeRange: 'all',
    searchQuery: '',
  });
  assert.equal(byRole.length, 1);
  assert.equal(byRole[0].id, 'a1');

  const byLastHour = filterAuditLogs(logs, {
    role: 'all',
    entityType: 'all',
    severity: 'all',
    timeRange: 'last_hour',
    searchQuery: 'فيصل',
    referenceTimestampMs: Date.parse('2026-10-29T14:30:00'),
  });
  assert.equal(byLastHour.length, 1);
  assert.equal(byLastHour[0].action, 'FEATURE_FLAG_DISABLED');
});

test('getEffectiveModuleAccess enforces role permissions and protects super_admin', () => {
  assert.equal(getEffectiveModuleAccess(DEFAULT_RBAC_MATRIX, 'housekeeping', 'night_audit'), 'none');
  assert.equal(getEffectiveModuleAccess(DEFAULT_RBAC_MATRIX, 'housekeeping', 'housekeeping_matrix'), 'full');
  assert.equal(getEffectiveModuleAccess(DEFAULT_RBAC_MATRIX, 'accountant', 'night_audit'), 'full');
  assert.equal(getEffectiveModuleAccess(DEFAULT_RBAC_MATRIX, 'accountant', 'housekeeping_matrix'), 'none');
  assert.equal(getEffectiveModuleAccess(DEFAULT_RBAC_MATRIX, 'super_admin', 'rbac_audit'), 'full');
});
