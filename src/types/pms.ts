export type NavModuleId =
  | 'overview'
  | 'reservations'
  | 'checkin_queue'
  | 'housekeeping'
  | 'maintenance'
  | 'pos_dining'
  | 'sales_channels'
  | 'crm_guests'
  | 'finance_audit'
  | 'hr_staff'
  | 'inventory'
  | 'events_banquets'
  | 'reports_analytics'
  | 'system_config'
  | 'super_admin_tenants'
  | 'direct_booking';

export type TopViewId =
  | 'operations_command'
  | 'tape_chart'
  | 'night_audit'
  | 'analytics'
  | 'vip_protocol'
  | 'emergency_manifest'
  | 'reservation_wizard'
  | 'express_checkin'       // UI-004
  | 'folio_management'      // UI-005
  | 'express_departure'     // UI-006
  | 'upsell_upgrade'        // UI-007
  | 'group_master'          // UI-015
  | 'guest_directory'       // UI-009
  | 'cashiering_shift'      // UI-010
  | 'plugin_store'          // UI-PM0
  | 'housekeeping_matrix'   // UI-021
  | 'rbac_audit'            // UI-114 & UI-116
  | 'super_admin_tenants'   // UI-SA0
  | 'direct_booking';       // UI-061

export type PlanTier = 'starter' | 'professional' | 'enterprise';

export type SubscriptionStatus = 'active' | 'trial' | 'suspended';

export type CurrencyCode = 'SAR' | 'SYP' | 'USD' | 'AED';

export interface TenantContext {
  tenantId: string;
  propertyId: string;
  propertyName: string;
  propertyNameEn?: string;
  city?: string;
  roomsCount?: number;
  planTier: PlanTier;
  currency: CurrencyCode;
  subscriptionStatus?: SubscriptionStatus;
  renewalDate?: string;
  monthlyFeeUSD?: number;
  adminEmail?: string;
}

export type UserRole =
  | 'super_admin'
  | 'hotel_admin'
  | 'front_desk'
  | 'housekeeping'
  | 'accountant';

export type FeatureFlagKey =
  | 'ai_pricing'
  | 'channel_manager'
  | 'smart_key'
  | 'hr_payroll'
  | 'events_banquets';

export interface FeatureFlagRecord {
  key: FeatureFlagKey;
  nameAr: string;
  nameEn: string;
  description: string;
  category: 'revenue' | 'distribution' | 'iot' | 'operations' | 'events';
  enabled: boolean;
  requiredPlanTier: PlanTier;
  linkedModuleId?: NavModuleId;
  monthlyPriceUSD: number;
  version: string;
  isVipCapability?: boolean;
}

export type ViewMode = 'table' | 'cards' | 'kanban' | 'tape_chart';

export type ReservationStatus =
  | 'pending_checkin'
  | 'late_arrival'
  | 'arriving_today'
  | 'in_house'
  | 'departing_today';

export type RoomCleaningStatus =
  | 'clean'
  | 'inspected'
  | 'cleaning'
  | 'dirty'
  | 'out_of_service';

export type RoomCategory =
  | 'royal_suite'
  | 'presidential_suite'
  | 'executive_deluxe'
  | 'heritage_king';

export interface RoomRecord {
  id: string;
  tenantId: string;
  propertyId: string;
  roomNumber: string;
  floor: number;
  name: string;
  category: RoomCategory;
  categoryLabel: string;
  cleaningStatus: RoomCleaningStatus;
  isOccupied: boolean;
  occupantName?: string;
  occupantStatusLabel?: string;
  timeLabel?: string;
  ratePerNightSAR: number;
  smartLockStatus: 'online' | 'locked' | 'unlocked' | 'low_battery';
  maintenanceNote?: string;
  vipTier?: 'Royal' | 'VIP Tier 1' | 'VIP Gold' | 'Standard';
}

export interface ReservationRecord {
  id: string;
  tenantId: string;
  propertyId: string;
  code: string;
  guestName: string;
  guestTitle?: string;
  guestTier?: 'VIP Royal' | 'Black Diamond' | 'VIP Tier 1' | 'VIP Gold' | 'Corporate Master' | 'Standard';
  roomNumber: string;
  suiteType: string;
  category: RoomCategory;
  floor: number;
  status: ReservationStatus;
  checkInDate: string;
  checkInTime?: string;
  checkOutDate: string;
  checkOutTime?: string;
  nightsCount: number;
  adultsCount: number;
  childrenCount: number;
  ratePerNightSAR: number;
  folioBalanceSAR: number;
  totalAmountSAR: number;
  boardBasis: 'Full Board (FB)' | 'Half Board (HB)' | 'Breakfast (BB)' | 'Room Only (RO)';
  channel: 'Direct VIP' | 'Corporate' | 'Embassy' | 'OTA Booking' | 'Amex Centurion';
  notes?: string;
  specialRequests?: string[];
  phone?: string;
  passportNumber?: string;
  isOverdue?: boolean;
}

export interface KpiSummary {
  occupancyPercentage: number;
  occupancyChange: string;
  arrivalsTotal: number;
  arrivalsArrived: number;
  departuresTotal: number;
  departuresDeparted: number;
  adrSAR: number;
  adrAiPrediction: string;
  revParSAR: number;
  revParTargetDiffSAR: number;
  inHouseGuests: number;
  occupiedRooms: number;
  vipInHouseCount: number;
  vipArrivingToday: number;
}

export interface AddOnItem {
  id: string;
  name: string;
  priceSAR: number;
  selected: boolean;
  category: 'transport' | 'dining' | 'wellness' | 'butler';
  description?: string;
}

export interface SuiteOption {
  id: string;
  name: string;
  subtitle: string;
  floor: number;
  areaSqm: number;
  bedType: string;
  view: string;
  pricePerNightSAR: number;
  originalPricePerNightSAR?: number;
  status: 'ready' | 'inspected' | 'maintenance';
  statusLabel: string;
  features: string[];
  recommended?: boolean;
}

export interface QuickActionItem {
  id: string;
  label: string;
  icon: string;
  isPrimaryHighlight?: boolean;
  isDanger?: boolean;
  actionKey: string;
}

export interface FilterState {
  status: string[];
  floor: string;
  category: string;
  channel: string;
  paymentMethod: string;
  searchQuery: string;
  vipOnly: boolean;
  quickFilter: 'all' | 'arrivals' | 'in_house' | 'departures' | 'pending' | 'vip';
}

// UI-004: Passport OCR & Express Check-In
export interface PassportOcrRecord {
  guestNameAr: string;
  guestNameEn: string;
  nationalId: string;
  passportNumber: string;
  nationality: string;
  birthDate: string;
  expiryDate: string;
  phone: string;
  mrzString: string;
  matchScore: number;
  isNfcVerified: boolean;
  isIcaoCompliant: boolean;
  isUvValid: boolean;
}

// UI-005: Folio Split Management
export interface FolioTransaction {
  id: string;
  refId: string;
  time: string;
  outlet: string;
  description: string;
  grossAmountSAR: number;
  vatSAR: number;
  netAmountSAR: number;
  targetFolio: 'A' | 'B' | 'C';
  folioLabel: string;
  cashierKey: string;
  status: 'posted' | 'settled' | 'pending';
  zatcaUuid?: string;
}

// UI-006: Express Departure
export interface DepartureAuditItem {
  id: string;
  title: string;
  description: string;
  amountSAR?: number;
  status: 'verified' | 'pending' | 'cleared';
  badgeLabel: string;
}

// UI-007: Upsell & Upgrade
export interface UpsellOption {
  id: string;
  suiteName: string;
  roomNumber: string;
  floor: number;
  areaSqm: number;
  view: string;
  diffPerNightSAR: number;
  originalDiffPerNightSAR?: number;
  totalDiffSAR: number;
  features: string[];
  recommendedBadge?: string;
  isDiscounted?: boolean;
}

export interface UpsellAddOn {
  id: string;
  name: string;
  priceSAR: number;
  category: string;
  description: string;
  selected?: boolean;
}

// UI-015: Group Master Block
export interface GroupParticipant {
  id: string;
  fullName: string;
  title: string;
  vipTier: string;
  roomNumber: string;
  suiteType: string;
  nationalDocStatus: string;
  docNumber: string;
  phone: string;
  folioRoute: string;
  dates: string;
  keyCardStatus: 'encoded' | 'pending';
  selected?: boolean;
}

// UI-009: Guest Profile 360
export interface GuestProfileRecord {
  id: string;
  guestId: string;
  name: string;
  officialTitle: string;
  vipTier: string;
  documentType: string;
  documentNumber: string;
  loyaltyTier: string;
  totalStays: number;
  ltvSAR: number;
  phone: string;
  email: string;
  inHouseNow: boolean;
  currentRoom?: string;
  staySpecs: {
    pillowType: string;
    preferredTemp: string;
    preferredFloor: string;
    welcomeDrink: string;
  };
  dietaryAlerts: string[];
  securityProtocol: string;
  lastStays: {
    dates: string;
    room: string;
    nights: number;
    amountSAR: number;
  }[];
}

// UI-010: Cashiering & Shift Closure
export interface CashierDenomination {
  value: number;
  count: number;
}

export interface CashJournalEntry {
  id: string;
  voucherNo: string;
  time: string;
  description: string;
  beneficiary: string;
  category: 'deposit' | 'settlement' | 'refund' | 'paid_out' | 'opening_float';
  amountSAR: number;
  roomCode?: string;
}

// Phase 1 Core Models: Housekeeping, Night Audit, and Enterprise Audit Log
export type HousekeepingTaskType =
  | 'checkout_clean'
  | 'stayover_refresh'
  | 'deep_clean'
  | 'turndown'
  | 'vip_inspection';

export type HousekeepingTaskPriority = 'urgent' | 'high' | 'normal' | 'low';

export type HousekeepingTaskStatus = 'pending' | 'in_progress' | 'inspected' | 'completed';

export interface HousekeepingTask {
  id: string;
  tenantId: string;
  propertyId: string;
  roomId: string;
  roomNumber: string;
  floor: number;
  taskType: HousekeepingTaskType;
  priority: HousekeepingTaskPriority;
  status: HousekeepingTaskStatus;
  assignedTo: string;
  scheduledAt: string;
  completedAt?: string;
  notes?: string;
  vipProtocol?: boolean;
}

export interface NightAuditSummary {
  id: string;
  tenantId: string;
  propertyId: string;
  businessDate: string;
  status: 'open' | 'in_progress' | 'balanced' | 'closed';
  totalRoomsSold: number;
  occupancyRate: number;
  adrAmount: number;
  revParAmount: number;
  roomRevenue: number;
  fbRevenue: number;
  otherRevenue: number;
  totalTax: number;
  unbalancedFoliosCount: number;
  noShowsCount: number;
  closedBy?: string;
  closedAt?: string;
}

export interface AuditLogEntry {
  id: string;
  tenantId: string;
  propertyId: string;
  timestamp: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  entityType: 'reservation' | 'room' | 'folio' | 'feature_flag' | 'night_audit' | 'tenant' | 'rbac' | 'system';
  entityId: string;
  summary: string;
  severity: 'info' | 'warning' | 'critical';
  ipAddress?: string;
}

export type RbacPermissionLevel = 'full' | 'read' | 'none';

export type RbacModuleKey =
  | 'operations_command'
  | 'housekeeping_matrix'
  | 'night_audit'
  | 'folio_management'
  | 'guest_directory'
  | 'reservation_wizard'
  | 'plugin_store'
  | 'rbac_audit';

export type RbacMatrix = Record<UserRole, Record<RbacModuleKey, RbacPermissionLevel>>;

export interface NightAuditBlocker {
  id: string;
  step: 1 | 2 | 3;
  type: 'unbalanced_folio' | 'no_show' | 'pending_departure' | 'open_shift' | 'tax_sync';
  title: string;
  description: string;
  roomOrRef: string;
  amountSAR?: number;
  severity: 'critical' | 'warning';
  resolved: boolean;
  resolutionLabel: string;
  resolvedAt?: string;
}

// UI-061: Direct Booking Engine
export type DirectBookingRatePlanId = 'breakfast_included' | 'non_refundable' | 'full_board';

export interface DirectBookingRatePlan {
  id: DirectBookingRatePlanId;
  nameAr: string;
  nameEn: string;
  boardBasis: ReservationRecord['boardBasis'];
  priceMultiplier: number;
  cancellationPolicy: string;
  highlights: string[];
  badgeLabel?: string;
}

export interface DirectBookingQuote {
  nights: number;
  nightlyBaseSAR: number;
  effectiveNightlySAR: number;
  roomSubtotalSAR: number;
  discountPercent: number;
  discountAmountSAR: number;
  subtotalAfterDiscountSAR: number;
  lodgingFeeRate: number;
  lodgingFeeSAR: number;
  vatRate: number;
  vatSAR: number;
  grandTotalSAR: number;
  promoCodeApplied: string | null;
}




