import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDirectBookingReservation,
  calculateDirectBookingQuote,
  calculateNightsBetween,
  computeTenantPortfolioMetrics,
  filterTenants,
  validatePromoCode,
} from './saasBookingLogic';
import { INITIAL_ROOMS, INITIAL_TENANTS } from '../data/mockData';

test('validatePromoCode recognizes valid codes case-insensitively and rejects unknown codes', () => {
  const valid = validatePromoCode('  heritage15 ');
  assert.equal(valid.valid, true);
  assert.equal(valid.normalizedCode, 'HERITAGE15');
  assert.equal(valid.discountPercent, 15);

  const invalid = validatePromoCode('FAKE99');
  assert.equal(invalid.valid, false);
  assert.equal(invalid.discountPercent, 0);
});

test('calculateDirectBookingQuote calculates rate plan multiplier, promo discount, 5% lodging fee, and 15% VAT accurately', () => {
  // Base 2000 SAR * 2 nights = 4000 SAR (breakfast_included 1.0x)
  // HERITAGE15 => 15% off = 600 SAR => subtotal 3400 SAR
  // Lodging fee 5% of 3400 = 170 SAR
  // VAT 15% of (3400 + 170 = 3570) = 536 SAR (rounded)
  // Grand total = 3400 + 170 + 536 = 4106 SAR
  const quote = calculateDirectBookingQuote({
    nightlyBaseSAR: 2000,
    nights: 2,
    ratePlanId: 'breakfast_included',
    promoCode: 'HERITAGE15',
  });

  assert.equal(quote.roomSubtotalSAR, 4000);
  assert.equal(quote.discountAmountSAR, 600);
  assert.equal(quote.subtotalAfterDiscountSAR, 3400);
  assert.equal(quote.lodgingFeeSAR, 170);
  assert.equal(quote.vatSAR, 536);
  assert.equal(quote.grandTotalSAR, 4106);
  assert.equal(quote.promoCodeApplied, 'HERITAGE15');

  // Non-refundable plan applies 12% lower nightly rate (0.88x)
  const nonRef = calculateDirectBookingQuote({
    nightlyBaseSAR: 1000,
    nights: 3,
    ratePlanId: 'non_refundable',
  });
  assert.equal(nonRef.effectiveNightlySAR, 880);
  assert.equal(nonRef.roomSubtotalSAR, 2640);
  assert.equal(nonRef.lodgingFeeSAR, 132);
  assert.equal(nonRef.vatSAR, 416);
  assert.equal(nonRef.grandTotalSAR, 3188);
});

test('calculateNightsBetween computes positive night counts and clamps invalid ranges to 0', () => {
  assert.equal(calculateNightsBetween('2026-10-29', '2026-11-01'), 3);
  assert.equal(calculateNightsBetween('2026-11-01', '2026-10-29'), 0);
});

test('buildDirectBookingReservation creates a tenant-scoped ReservationRecord ready for Operations Command and Tape Chart', () => {
  const quote = calculateDirectBookingQuote({
    nightlyBaseSAR: 1850,
    nights: 2,
    ratePlanId: 'breakfast_included',
    promoCode: 'NEXA10',
  });
  const res = buildDirectBookingReservation({
    tenant: INITIAL_TENANTS[0],
    room: INITIAL_ROOMS[6], // room 507
    ratePlanId: 'breakfast_included',
    quote,
    checkInDate: '2026-10-29',
    checkOutDate: '2026-10-31',
    adultsCount: 2,
    childrenCount: 1,
    guestName: 'عبد الرحمن السديري',
    guestPhone: '+966 50 111 2233',
    guestEmail: 'guest@example.com',
    confirmationCode: 'DIR-554433',
  });

  assert.equal(res.code, 'DIR-554433');
  assert.equal(res.tenantId, INITIAL_TENANTS[0].tenantId);
  assert.equal(res.propertyId, INITIAL_TENANTS[0].propertyId);
  assert.equal(res.roomNumber, INITIAL_ROOMS[6].roomNumber);
  assert.equal(res.totalAmountSAR, quote.grandTotalSAR);
  assert.equal(res.status, 'arriving_today');
  assert.equal(res.boardBasis, 'Breakfast (BB)');
});

test('computeTenantPortfolioMetrics and filterTenants aggregate SaaS subscriptions accurately', () => {
  const metrics = computeTenantPortfolioMetrics([
    ...INITIAL_TENANTS,
    {
      tenantId: 'tenant-nexa-group',
      propertyId: 'prop-alula-04',
      propertyName: 'منتجع العلا',
      city: 'العلا',
      roomsCount: 80,
      planTier: 'starter',
      currency: 'SAR',
      subscriptionStatus: 'suspended',
      monthlyFeeUSD: 390,
    },
  ]);

  assert.equal(metrics.totalTenants, 4);
  assert.equal(metrics.activeCount, 2);
  assert.equal(metrics.trialCount, 1);
  assert.equal(metrics.suspendedCount, 1);
  // Suspended property rooms & MRR excluded from active totals
  assert.equal(metrics.totalActiveRooms, 240 + 142 + 185);
  assert.equal(metrics.monthlyMrrUSD, 1490 + 1190 + 790);

  const filtered = filterTenants(INITIAL_TENANTS, {
    searchQuery: 'جدة',
    planTier: 'professional',
    status: 'trial',
  });
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].propertyId, 'prop-redsea-03');
});
