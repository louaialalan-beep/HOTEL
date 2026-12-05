import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBookingBreakdown,
  formatSAR,
  formatUSD,
  getQuickActionsForStatus,
  filterReservations,
  calculateCashDrawerTotal,
  calculateUpsellExpansion,
  calculateGroupPickup,
  calculateDepartureReconciliation,
  calculateFolioSplits,
} from './pmsCalculations';

import { ReservationRecord, FilterState } from '../types/pms';

test('calculateBookingBreakdown computes room total, discounts, taxes and USD equivalent correctly', () => {
  // Scenario matching UI-003 screenshot:
  // Suite rate: 3,200 SAR * 4 nights = 12,800 SAR
  // Add-ons: Rolls-Royce (1,200) + Full Board (1,800) + Royal Spa (950) = 3,950 SAR
  // Total raw = 16,750 SAR
  // Discount (15% Black Royal) = 2,512.50 SAR
  // Taxable base = 14,237.50 SAR
  // VAT 15% = 2,135.625 SAR, Municipal 5% = 711.875 SAR
  // Grand total = 17,085 SAR
  const result = calculateBookingBreakdown({
    nights: 4,
    ratePerNightSAR: 3200,
    addOnsSumSAR: 3950,
    discountPercentage: 15,
  });

  assert.equal(result.roomSubtotalSAR, 12800);
  assert.equal(result.rawTotalSAR, 16750);
  assert.equal(result.discountAmountSAR, 2512.5);
  assert.equal(result.taxableBaseSAR, 14237.5);
  assert.equal(result.vatAmountSAR, 2135.625);
  assert.equal(result.municipalTaxAmountSAR, 711.875);
  assert.equal(result.grandTotalSAR, 17085);
  assert.equal(result.grandTotalUSD, 17085 / 3.75);
});

test('currency formatting outputs clean Latin numbers with symbols', () => {
  assert.equal(formatSAR(1450), '1,450 SAR');
  assert.equal(formatUSD(100), '$100.00');
});

test('getQuickActionsForStatus produces the exact mandatory ordered lists from Section 10', () => {
  const pendingActions = getQuickActionsForStatus('pending_checkin');
  assert.equal(pendingActions.items[0].label, 'تسكين الآن');
  assert.equal(pendingActions.items[0].isPrimaryHighlight, true);
  assert.equal(pendingActions.items[pendingActions.items.length - 1].label, 'تفاصيل الحجز');

  const lateActions = getQuickActionsForStatus('late_arrival');
  assert.equal(lateActions.items[0].label, 'تسجيل وصول');
  assert.equal(lateActions.items[lateActions.items.length - 1].label, 'تحويل إلى «لم يحضر»');
  assert.equal(lateActions.items[lateActions.items.length - 1].isDanger, true);

  const inHouseActions = getQuickActionsForStatus('in_house');
  assert.equal(inHouseActions.items[0].label, 'إضافة خدمة / رسوم');
  assert.equal(inHouseActions.items[inHouseActions.items.length - 1].label, 'مغادرة');

  const departingActions = getQuickActionsForStatus('departing_today');
  assert.equal(departingActions.items[0].label, 'تسوية ومغادرة');
});

test('filterReservations correctly filters by search query and VIP tier', () => {
  const dummyList: ReservationRecord[] = [
    {
      id: '1',
      tenantId: 'tenant-nexa-group',
      propertyId: 'prop-ghr-01',
      code: 'RES-101',
      guestName: 'سعد بن عبد العزيز',
      guestTier: 'VIP Royal',
      roomNumber: '501',
      suiteType: 'Royal Suite',
      category: 'royal_suite',
      floor: 5,
      status: 'in_house',
      checkInDate: '2026-10-29',
      checkOutDate: '2026-11-02',
      nightsCount: 4,
      adultsCount: 2,
      childrenCount: 1,
      ratePerNightSAR: 3200,
      folioBalanceSAR: 0,
      totalAmountSAR: 17850,
      boardBasis: 'Full Board (FB)',
      channel: 'Direct VIP',
    },
    {
      id: '2',
      tenantId: 'tenant-nexa-group',
      propertyId: 'prop-ghr-01',
      code: 'RES-102',
      guestName: 'محمد الشهري',
      guestTier: 'Standard',
      roomNumber: '204',
      suiteType: 'Standard Deluxe',
      category: 'executive_deluxe',
      floor: 2,
      status: 'arriving_today',
      checkInDate: '2026-10-29',
      checkOutDate: '2026-10-31',
      nightsCount: 2,
      adultsCount: 1,
      childrenCount: 0,
      ratePerNightSAR: 950,
      folioBalanceSAR: 0,
      totalAmountSAR: 1900,
      boardBasis: 'Breakfast (BB)',
      channel: 'OTA Booking',
    },
  ];

  const filterVipOnly: FilterState = {
    status: [],
    floor: 'all',
    category: 'all',
    channel: 'all',
    paymentMethod: 'all',
    searchQuery: '',
    vipOnly: true,
    quickFilter: 'all',
  };

  const vipResults = filterReservations(dummyList, filterVipOnly);
  assert.equal(vipResults.length, 1);
  assert.equal(vipResults[0].guestName, 'سعد بن عبد العزيز');

  const searchFilter: FilterState = {
    ...filterVipOnly,
    vipOnly: false,
    searchQuery: 'RES-102',
  };
  const searchResults = filterReservations(dummyList, searchFilter);
  assert.equal(searchResults.length, 1);
  assert.equal(searchResults[0].roomNumber, '204');
});

test('calculateCashDrawerTotal calculates bills, variance and balanced status matching UI-010', () => {
  // Scenario matching UI-010:
  // 54 x 500 = 27000
  // 18 x 200 = 3600
  // 22 x 100 = 2200
  // 8 x 50 = 400
  // coins = 50
  // Total counted = 33,250 SAR. Expected = 33,250 SAR. Variance = 0.
  const denominations = [
    { value: 500, count: 54 },
    { value: 200, count: 18 },
    { value: 100, count: 22 },
    { value: 50, count: 8 },
  ];
  const coins = 50;
  const expected = 33250;

  const result = calculateCashDrawerTotal(denominations, coins, expected);
  assert.equal(result.billsTotalSAR, 33200);
  assert.equal(result.countedTotalSAR, 33250);
  assert.equal(result.varianceSAR, 0);
  assert.equal(result.isBalanced, true);
});

test('calculateUpsellExpansion calculates expansion total and staff commission matching UI-007', () => {
  // Scenario matching UI-007:
  // Suite upgrade: 3,250 SAR
  // Add-ons: Private Terrace Dining (850) + Guaranteed Late C/O (400) = 1,250 SAR
  // Total Expansion = 4,500 + VAT or 4,650 gross
  const addOns = [{ priceSAR: 850 }, { priceSAR: 400 }];
  const result = calculateUpsellExpansion(3400, addOns, 0.05);
  assert.equal(result.totalExpansionSAR, 4650);
  assert.equal(result.staffCommissionSAR, 232.5);
});

test('calculateGroupPickup calculates pickup rate and remaining block matching UI-015', () => {
  // Scenario matching UI-015:
  // Total block = 35 rooms. Picked up = 28 rooms. Remaining = 7 rooms. Pickup rate = 80%.
  const result = calculateGroupPickup(35, 28);
  assert.equal(result.remainingBlock, 7);
  assert.equal(result.pickupRatePercentage, 80);
});

test('calculateDepartureReconciliation calculates net due and refund amounts matching UI-006', () => {
  // Scenario matching UI-006:
  // Pre-auth = 18,000 SAR. Total charges = 14,850 SAR.
  // Net refund to guest = +3,150 SAR.
  const result = calculateDepartureReconciliation(18000, 14850);
  assert.equal(result.netDueSAR, 0);
  assert.equal(result.refundAmountSAR, 3150);
  assert.equal(result.isFullyCovered, true);
});

test('calculateFolioSplits sums amounts by Folio A, B, and C matching UI-005', () => {
  const transactions = [
    { targetFolio: 'A' as const, grossAmountSAR: 2800, vatSAR: 365.22 },
    { targetFolio: 'A' as const, grossAmountSAR: 1950, vatSAR: 254.35 },
    { targetFolio: 'A' as const, grossAmountSAR: 900, vatSAR: 117.39 },
    { targetFolio: 'B' as const, grossAmountSAR: 24000, vatSAR: 3130.43 },
    { targetFolio: 'B' as const, grossAmountSAR: 4800, vatSAR: 626.09 },
    { targetFolio: 'B' as const, grossAmountSAR: 4000, vatSAR: 521.74 },
  ];

  const result = calculateFolioSplits(transactions);
  assert.equal(result.folioA.itemsCount, 3);
  assert.equal(result.folioA.grossSAR, 5650);
  assert.equal(result.folioB.itemsCount, 3);
  assert.equal(result.folioB.grossSAR, 32800);
  assert.equal(result.totalGrossSAR, 38450);
});

