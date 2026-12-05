import {
  DirectBookingQuote,
  DirectBookingRatePlan,
  DirectBookingRatePlanId,
  PlanTier,
  ReservationRecord,
  RoomRecord,
  SubscriptionStatus,
  TenantContext,
} from '../types/pms';

export const DIRECT_BOOKING_RATE_PLANS: DirectBookingRatePlan[] = [
  {
    id: 'breakfast_included',
    nameAr: 'شامل الإفطار الملكي (Flexible BB)',
    nameEn: 'Royal Breakfast Included',
    boardBasis: 'Breakfast (BB)',
    priceMultiplier: 1.0,
    cancellationPolicy: 'إلغاء مجاني حتى 24 ساعة قبل موعد الوصول',
    highlights: ['بوفيه إفطار فاخر لشخصين', 'تعديل مرن للتواريخ', 'ترحيب فندقي خاص'],
    badgeLabel: 'الأكثر اختياراً',
  },
  {
    id: 'non_refundable',
    nameAr: 'سعر مباشر غير مسترد (Non-Refundable)',
    nameEn: 'Direct Advance Saver',
    boardBasis: 'Room Only (RO)',
    priceMultiplier: 0.88,
    cancellationPolicy: 'غير قابل للاسترداد أو التعديل بعد التأكيد',
    highlights: ['وفر 12% فوراً عند الحجز المباشر', 'تأكيد فوري ومضمون', 'أولوية تسجيل الوصول السريع'],
    badgeLabel: 'وفر 12%',
  },
  {
    id: 'full_board',
    nameAr: 'إقامة كاملة فاخرة (Heritage Full Board)',
    nameEn: 'Full Board Luxury Experience',
    boardBasis: 'Full Board (FB)',
    priceMultiplier: 1.24,
    cancellationPolicy: 'إلغاء مجاني حتى 48 ساعة قبل موعد الوصول',
    highlights: ['الإفطار والغداء والعشاء في مطاعم المنتجع', 'دخول مجاني للنادي الصحي والسبا', 'خروج متأخر حتى 15:00'],
    badgeLabel: 'تجربة VIP',
  },
];

export const PROMO_CODES_CATALOG: Record<
  string,
  { discountPercent: number; labelAr: string }
> = {
  NEXA10: { discountPercent: 10, labelAr: 'خصم الحجز المباشر 10%' },
  HERITAGE15: { discountPercent: 15, labelAr: 'خصم عضوية التراث 15%' },
  ROYAL20: { discountPercent: 20, labelAr: 'خصم كبار الشخصيات الملكي 20%' },
};

export const PLAN_MONTHLY_PRICE_USD: Record<PlanTier, number> = {
  starter: 390,
  professional: 790,
  enterprise: 1490,
};

export function validatePromoCode(code: string): {
  valid: boolean;
  normalizedCode: string;
  discountPercent: number;
  labelAr: string;
} {
  const normalized = code.trim().toUpperCase();
  if (!normalized) {
    return { valid: false, normalizedCode: '', discountPercent: 0, labelAr: '' };
  }
  const match = PROMO_CODES_CATALOG[normalized];
  if (!match) {
    return { valid: false, normalizedCode: normalized, discountPercent: 0, labelAr: '' };
  }
  return {
    valid: true,
    normalizedCode: normalized,
    discountPercent: match.discountPercent,
    labelAr: match.labelAr,
  };
}

export function calculateNightsBetween(checkInDate: string, checkOutDate: string): number {
  const start = new Date(`${checkInDate}T00:00:00Z`);
  const end = new Date(`${checkOutDate}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return 0;
  }
  const diffMs = end.getTime() - start.getTime();
  return Math.max(0, Math.round(diffMs / (1000 * 60 * 60 * 24)));
}

export function calculateDirectBookingQuote(params: {
  nightlyBaseSAR: number;
  nights: number;
  ratePlanId: DirectBookingRatePlanId;
  promoCode?: string;
  lodgingFeeRate?: number;
  vatRate?: number;
}): DirectBookingQuote {
  const safeNights = Math.max(1, params.nights);
  const plan =
    DIRECT_BOOKING_RATE_PLANS.find((p) => p.id === params.ratePlanId) ||
    DIRECT_BOOKING_RATE_PLANS[0];
  const effectiveNightlySAR = Math.round(params.nightlyBaseSAR * plan.priceMultiplier);
  const roomSubtotalSAR = effectiveNightlySAR * safeNights;

  const promo = params.promoCode ? validatePromoCode(params.promoCode) : null;
  const discountPercent = promo?.valid ? promo.discountPercent : 0;
  const discountAmountSAR = Math.round(roomSubtotalSAR * (discountPercent / 100));
  const subtotalAfterDiscountSAR = Math.max(0, roomSubtotalSAR - discountAmountSAR);

  const lodgingFeeRate = params.lodgingFeeRate ?? 0.05; // 5% Lodging / Municipality fee
  const vatRate = params.vatRate ?? 0.15; // 15% ZATCA VAT

  const lodgingFeeSAR = Math.round(subtotalAfterDiscountSAR * lodgingFeeRate);
  const vatSAR = Math.round((subtotalAfterDiscountSAR + lodgingFeeSAR) * vatRate);
  const grandTotalSAR = subtotalAfterDiscountSAR + lodgingFeeSAR + vatSAR;

  return {
    nights: safeNights,
    nightlyBaseSAR: params.nightlyBaseSAR,
    effectiveNightlySAR,
    roomSubtotalSAR,
    discountPercent,
    discountAmountSAR,
    subtotalAfterDiscountSAR,
    lodgingFeeRate,
    lodgingFeeSAR,
    vatRate,
    vatSAR,
    grandTotalSAR,
    promoCodeApplied: promo?.valid ? promo.normalizedCode : null,
  };
}

export function buildDirectBookingReservation(params: {
  tenant: TenantContext;
  room: RoomRecord;
  ratePlanId: DirectBookingRatePlanId;
  quote: DirectBookingQuote;
  checkInDate: string;
  checkOutDate: string;
  adultsCount: number;
  childrenCount: number;
  guestName: string;
  guestPhone: string;
  guestEmail: string;
  specialRequest?: string;
  confirmationCode?: string;
}): ReservationRecord {
  const plan =
    DIRECT_BOOKING_RATE_PLANS.find((p) => p.id === params.ratePlanId) ||
    DIRECT_BOOKING_RATE_PLANS[0];
  const code =
    params.confirmationCode ||
    `DIR-${String(Math.floor(100000 + Math.random() * 899999))}`;

  const specialRequests: string[] = [
    `خطة السعر: ${plan.nameAr}`,
    params.quote.promoCodeApplied
      ? `كود الخصم: ${params.quote.promoCodeApplied} (-${params.quote.discountPercent}%)`
      : 'حجز مباشر من بوابة الضيوف UI-061',
  ];
  if (params.specialRequest && params.specialRequest.trim()) {
    specialRequests.push(params.specialRequest.trim());
  }

  return {
    id: `res-dir-${Date.now()}`,
    tenantId: params.tenant.tenantId,
    propertyId: params.tenant.propertyId,
    code,
    guestName: params.guestName.trim(),
    guestTier: params.room.category === 'royal_suite' || params.room.category === 'presidential_suite'
      ? 'VIP Gold'
      : 'Standard',
    roomNumber: params.room.roomNumber,
    suiteType: params.room.name,
    category: params.room.category,
    floor: params.room.floor,
    status: 'arriving_today',
    checkInDate: params.checkInDate,
    checkInTime: '15:00',
    checkOutDate: params.checkOutDate,
    checkOutTime: '12:00',
    nightsCount: params.quote.nights,
    adultsCount: params.adultsCount,
    childrenCount: params.childrenCount,
    ratePerNightSAR: params.quote.effectiveNightlySAR,
    folioBalanceSAR: params.ratePlanId === 'non_refundable' ? 0 : params.quote.grandTotalSAR,
    totalAmountSAR: params.quote.grandTotalSAR,
    boardBasis: plan.boardBasis,
    channel: 'Direct VIP',
    phone: params.guestPhone.trim(),
    notes: `حجز مباشر عبر محرك الحجز UI-061${params.guestEmail ? ` · ${params.guestEmail.trim()}` : ''}`,
    specialRequests,
  };
}

export interface TenantPortfolioMetrics {
  totalTenants: number;
  activeCount: number;
  trialCount: number;
  suspendedCount: number;
  totalActiveRooms: number;
  monthlyMrrUSD: number;
}

export function computeTenantPortfolioMetrics(
  tenants: TenantContext[]
): TenantPortfolioMetrics {
  let activeCount = 0;
  let trialCount = 0;
  let suspendedCount = 0;
  let totalActiveRooms = 0;
  let monthlyMrrUSD = 0;

  for (const tenant of tenants) {
    const status: SubscriptionStatus = tenant.subscriptionStatus || 'active';
    if (status === 'active') activeCount += 1;
    else if (status === 'trial') trialCount += 1;
    else suspendedCount += 1;

    if (status !== 'suspended') {
      totalActiveRooms += tenant.roomsCount || 0;
      monthlyMrrUSD += tenant.monthlyFeeUSD ?? PLAN_MONTHLY_PRICE_USD[tenant.planTier];
    }
  }

  return {
    totalTenants: tenants.length,
    activeCount,
    trialCount,
    suspendedCount,
    totalActiveRooms,
    monthlyMrrUSD,
  };
}

export function filterTenants(
  tenants: TenantContext[],
  filters: {
    searchQuery: string;
    planTier: 'all' | PlanTier;
    status: 'all' | SubscriptionStatus;
  }
): TenantContext[] {
  const q = filters.searchQuery.trim().toLowerCase();
  return tenants.filter((tenant) => {
    const status: SubscriptionStatus = tenant.subscriptionStatus || 'active';
    if (filters.planTier !== 'all' && tenant.planTier !== filters.planTier) {
      return false;
    }
    if (filters.status !== 'all' && status !== filters.status) {
      return false;
    }
    if (q) {
      const match =
        tenant.propertyName.toLowerCase().includes(q) ||
        (tenant.propertyNameEn || '').toLowerCase().includes(q) ||
        (tenant.city || '').toLowerCase().includes(q) ||
        tenant.propertyId.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });
}
