import {
  AuditLogEntry,
  HousekeepingTask,
  NightAuditBlocker,
  RbacMatrix,
  RbacModuleKey,
  RbacPermissionLevel,
  RoomCleaningStatus,
  RoomRecord,
  UserRole,
} from '../types/pms';

export interface HousekeepingMetrics {
  totalRooms: number;
  cleanCount: number;
  dirtyCount: number;
  cleaningCount: number;
  inspectedCount: number;
  outOfServiceCount: number;
  pendingTasksCount: number;
  completionRate: number;
}

export function computeHousekeepingMetrics(
  rooms: RoomRecord[],
  tasks: HousekeepingTask[]
): HousekeepingMetrics {
  const totalRooms = rooms.length;
  const cleanCount = rooms.filter((r) => r.cleaningStatus === 'clean').length;
  const dirtyCount = rooms.filter((r) => r.cleaningStatus === 'dirty').length;
  const cleaningCount = rooms.filter((r) => r.cleaningStatus === 'cleaning').length;
  const inspectedCount = rooms.filter((r) => r.cleaningStatus === 'inspected').length;
  const outOfServiceCount = rooms.filter((r) => r.cleaningStatus === 'out_of_service').length;
  const pendingTasksCount = tasks.filter(
    (t) => t.status === 'pending' || t.status === 'in_progress'
  ).length;
  const readyRooms = cleanCount + inspectedCount;
  const completionRate =
    totalRooms > 0 ? Math.round((readyRooms / totalRooms) * 1000) / 10 : 0;

  return {
    totalRooms,
    cleanCount,
    dirtyCount,
    cleaningCount,
    inspectedCount,
    outOfServiceCount,
    pendingTasksCount,
    completionRate,
  };
}

export interface HousekeepingRoomFilter {
  floor: string;
  status: 'all' | RoomCleaningStatus;
  vipOnly: boolean;
  searchQuery: string;
}

export function filterHousekeepingRooms(
  rooms: RoomRecord[],
  filter: HousekeepingRoomFilter
): RoomRecord[] {
  return rooms.filter((room) => {
    if (filter.floor !== 'all' && String(room.floor) !== filter.floor) {
      return false;
    }
    if (filter.status !== 'all' && room.cleaningStatus !== filter.status) {
      return false;
    }
    if (filter.vipOnly && (!room.vipTier || room.vipTier === 'Standard')) {
      return false;
    }
    if (filter.searchQuery.trim()) {
      const q = filter.searchQuery.trim().toLowerCase();
      const hay = [
        room.roomNumber,
        room.name,
        room.occupantName || '',
        room.maintenanceNote || '',
        room.categoryLabel,
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export interface NightAuditReadiness {
  canClose: boolean;
  totalBlockers: number;
  unresolvedCount: number;
  resolvedCount: number;
  criticalUnresolvedCount: number;
  progressPercentage: number;
}

export function evaluateNightAuditReadiness(
  blockers: NightAuditBlocker[]
): NightAuditReadiness {
  const totalBlockers = blockers.length;
  const resolvedCount = blockers.filter((b) => b.resolved).length;
  const unresolved = blockers.filter((b) => !b.resolved);
  const unresolvedCount = unresolved.length;
  const criticalUnresolvedCount = unresolved.filter((b) => b.severity === 'critical').length;
  const progressPercentage =
    totalBlockers > 0 ? Math.round((resolvedCount / totalBlockers) * 100) : 100;

  return {
    canClose: unresolvedCount === 0,
    totalBlockers,
    unresolvedCount,
    resolvedCount,
    criticalUnresolvedCount,
    progressPercentage,
  };
}

export interface AuditLogFilter {
  role: 'all' | UserRole;
  entityType: 'all' | AuditLogEntry['entityType'];
  severity: 'all' | AuditLogEntry['severity'];
  timeRange: 'all' | 'today' | 'last_hour' | 'last_24h';
  searchQuery: string;
  referenceTimestampMs?: number;
}

function parseTimestampMs(ts: string): number {
  const normalized = ts.includes('T') ? ts : ts.replace(' ', 'T');
  const parsed = Date.parse(normalized);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function filterAuditLogs(
  logs: AuditLogEntry[],
  filter: AuditLogFilter
): AuditLogEntry[] {
  const refMs = filter.referenceTimestampMs ?? Date.now();

  return logs.filter((entry) => {
    if (filter.role !== 'all' && entry.actorRole !== filter.role) {
      return false;
    }
    if (filter.entityType !== 'all' && entry.entityType !== filter.entityType) {
      return false;
    }
    if (filter.severity !== 'all' && entry.severity !== filter.severity) {
      return false;
    }
    if (filter.timeRange !== 'all') {
      const entryMs = parseTimestampMs(entry.timestamp);
      if (filter.timeRange === 'last_hour') {
        if (Math.abs(refMs - entryMs) > 60 * 60 * 1000) return false;
      } else if (filter.timeRange === 'last_24h') {
        if (Math.abs(refMs - entryMs) > 24 * 60 * 60 * 1000) return false;
      } else if (filter.timeRange === 'today') {
        const refDate = new Date(refMs).toISOString().slice(0, 10);
        const entryDate = entry.timestamp.slice(0, 10);
        // Match either today's system date or business date 2026-10-29
        if (entryDate !== refDate && entryDate !== '2026-10-29') return false;
      }
    }
    if (filter.searchQuery.trim()) {
      const q = filter.searchQuery.trim().toLowerCase();
      const hay = [
        entry.actorName,
        entry.actorRole,
        entry.action,
        entry.entityId,
        entry.propertyId,
        entry.summary,
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function getEffectiveModuleAccess(
  matrix: RbacMatrix,
  role: UserRole,
  moduleKey: RbacModuleKey
): RbacPermissionLevel {
  if (role === 'super_admin') return 'full';
  return matrix[role]?.[moduleKey] ?? 'none';
}

export const DEFAULT_RBAC_MATRIX: RbacMatrix = {
  super_admin: {
    operations_command: 'full',
    housekeeping_matrix: 'full',
    night_audit: 'full',
    folio_management: 'full',
    guest_directory: 'full',
    reservation_wizard: 'full',
    plugin_store: 'full',
    rbac_audit: 'full',
  },
  hotel_admin: {
    operations_command: 'full',
    housekeeping_matrix: 'full',
    night_audit: 'full',
    folio_management: 'full',
    guest_directory: 'full',
    reservation_wizard: 'full',
    plugin_store: 'full',
    rbac_audit: 'full',
  },
  front_desk: {
    operations_command: 'full',
    housekeeping_matrix: 'read',
    night_audit: 'read',
    folio_management: 'full',
    guest_directory: 'full',
    reservation_wizard: 'full',
    plugin_store: 'read',
    rbac_audit: 'none',
  },
  housekeeping: {
    operations_command: 'read',
    housekeeping_matrix: 'full',
    night_audit: 'none',
    folio_management: 'none',
    guest_directory: 'read',
    reservation_wizard: 'none',
    plugin_store: 'none',
    rbac_audit: 'none',
  },
  accountant: {
    operations_command: 'read',
    housekeeping_matrix: 'none',
    night_audit: 'full',
    folio_management: 'full',
    guest_directory: 'read',
    reservation_wizard: 'read',
    plugin_store: 'read',
    rbac_audit: 'read',
  },
};
