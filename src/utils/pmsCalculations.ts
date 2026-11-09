import { ReservationRecord, ReservationStatus, QuickActionItem, FilterState } from '../types/pms';

/**
 * Exchange rate: 1 USD = 3.75 SAR
 */
export const SAR_TO_USD_RATE = 3.75;

/**
 * Calculates full booking breakdown including room stay, add-ons, discounts, VAT (15%) and municipal tourist tax (5%).
 */
export function calculateBookingBreakdown(params: {
  nights: number;
  ratePerNightSAR: number;
  addOnsSumSAR: number;
  discountPercentage?: number;
  vatRate?: number; // default 0.15
  municipalTaxRate?: number; // default 0.05
}) {
  const {
    nights,
    ratePerNightSAR,
    addOnsSumSAR,
    discountPercentage = 0,
    vatRate = 0.15,
    municipalTaxRate = 0.05,
  } = params;

  const roomSubtotalSAR = nights * ratePerNightSAR;
  const rawTotalSAR = roomSubtotalSAR + addOnsSumSAR;
  const discountAmountSAR = (rawTotalSAR * discountPercentage) / 100;
  const taxableBaseSAR = Math.max(0, rawTotalSAR - discountAmountSAR);

  const vatAmountSAR = taxableBaseSAR * vatRate;
  const municipalTaxAmountSAR = taxableBaseSAR * municipalTaxRate;
  const grandTotalSAR = taxableBaseSAR + vatAmountSAR + municipalTaxAmountSAR;
  const grandTotalUSD = grandTotalSAR / SAR_TO_USD_RATE;

  return {
    nights,
    roomSubtotalSAR,
    addOnsSumSAR,
    rawTotalSAR,
    discountPercentage,
    discountAmountSAR,
    taxableBaseSAR,
    vatAmountSAR,
    municipalTaxAmountSAR,
    grandTotalSAR,
    grandTotalUSD,
  };
}

/**
 * Returns formatted SAR currency string with Latin digits
 */
export function formatSAR(amount: number): string {
  return `${amount.toLocaleString('en-US', {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })} SAR`;
}

/**
 * Returns formatted USD currency equivalent
 */
export function formatUSD(amount: number): string {
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Generates the strictly ordered quick actions menu based on Section 10 of DESIGN.md
 */
export function getQuickActionsForStatus(status: ReservationStatus): {
  title: string;
  items: QuickActionItem[];
} {
  switch (status) {
    case 'pending_checkin': // بانتظار التسكين
      return {
        title: 'إجراءات الحجز',
        items: [
          { id: '1', label: 'تسكين الآن', icon: 'Key', isPrimaryHighlight: true, actionKey: 'checkin_now' },
          { id: '2', label: 'تغيير الغرفة', icon: 'DoorOpen', actionKey: 'change_room' },
          { id: '3', label: 'ترقية الغرفة', icon: 'Sparkles', actionKey: 'upgrade_room' },
          { id: '4', label: 'طلب تنظيف عاجل', icon: 'Sparkle', actionKey: 'urgent_clean' },
          { id: '5', label: 'تنبيه صوتي للموظفين', icon: 'Bell', actionKey: 'staff_alert' },
          { id: '6', label: 'طلب سيارة / نقل', icon: 'Car', actionKey: 'request_car' },
          { id: '7', label: 'نداء عبر مكبرات الردهة', icon: 'Radio', actionKey: 'lobby_broadcast' },
          { id: '8', label: 'مراسلة النزيل', icon: 'MessageSquare', actionKey: 'message_guest' },
          { id: '9', label: 'تفاصيل الحجز', icon: 'Eye', actionKey: 'view_details' },
        ],
      };

    case 'late_arrival': // وصول متأخر
      return {
        title: 'إجراءات الحجز',
        items: [
          { id: '1', label: 'تسجيل وصول', icon: 'CheckCircle2', isPrimaryHighlight: true, actionKey: 'checkin_now' },
          { id: '2', label: 'اتصال بالنزيل', icon: 'Phone', actionKey: 'call_guest' },
          { id: '3', label: 'تمديد الاحتفاظ بالغرفة', icon: 'Clock', actionKey: 'extend_hold' },
          { id: '4', label: 'نداء عبر مكبرات الردهة', icon: 'Radio', actionKey: 'lobby_broadcast' },
          { id: '5', label: 'تنبيه صوتي للموظفين', icon: 'Bell', actionKey: 'staff_alert' },
          { id: '6', label: 'طلب سيارة / نقل', icon: 'Car', actionKey: 'request_car' },
          { id: '7', label: 'تحويل إلى «لم يحضر»', icon: 'AlertTriangle', isDanger: true, actionKey: 'mark_no_show' },
        ],
      };

    case 'arriving_today': // وصول اليوم
      return {
        title: 'إجراءات الحجز',
        items: [
          { id: '1', label: 'تسجيل وصول', icon: 'CheckCircle2', isPrimaryHighlight: true, actionKey: 'checkin_now' },
          { id: '2', label: 'تعديل الطلبات الخاصة', icon: 'FileText', actionKey: 'edit_requests' },
          { id: '3', label: 'إضافة طلب سيارة', icon: 'Car', actionKey: 'add_car' },
          { id: '4', label: 'تعديل الحجز', icon: 'Edit3', actionKey: 'edit_booking' },
          { id: '5', label: 'نداء عبر مكبرات الردهة', icon: 'Radio', actionKey: 'lobby_broadcast' },
          { id: '6', label: 'مراسلة النزيل', icon: 'MessageSquare', actionKey: 'message_guest' },
          { id: '7', label: 'إلغاء الحجز', icon: 'XCircle', isDanger: true, actionKey: 'cancel_booking' },
        ],
      };

    case 'in_house': // مقيم
      return {
        title: 'إجراءات الحجز',
        items: [
          { id: '1', label: 'إضافة خدمة / رسوم', icon: 'PlusCircle', isPrimaryHighlight: true, actionKey: 'add_charge' },
          { id: '2', label: 'تمديد الإقامة', icon: 'CalendarPlus', actionKey: 'extend_stay' },
          { id: '3', label: 'تغيير الغرفة', icon: 'DoorOpen', actionKey: 'change_room' },
          { id: '4', label: 'طلب سيارة / نقل', icon: 'Car', actionKey: 'request_car' },
          { id: '5', label: 'فتح الفاتورة', icon: 'Receipt', actionKey: 'view_folio' },
          { id: '6', label: 'مغادرة', icon: 'LogOut', actionKey: 'checkout_now' },
        ],
      };

    case 'departing_today': // مغادرة اليوم
      return {
        title: 'إجراءات الحجز',
        items: [
          { id: '1', label: 'تسوية ومغادرة', icon: 'CheckCheck', isPrimaryHighlight: true, actionKey: 'settle_checkout' },
          { id: '2', label: 'مغادرة متأخرة', icon: 'Clock', actionKey: 'late_checkout' },
          { id: '3', label: 'طلب سيارة / نقل', icon: 'Car', actionKey: 'request_car' },
          { id: '4', label: 'طباعة الفاتورة', icon: 'Printer', actionKey: 'print_invoice' },
          { id: '5', label: 'تنبيه صوتي للتدبير', icon: 'Bell', actionKey: 'housekeeping_alert' },
          { id: '6', label: 'تفاصيل الحجز', icon: 'Eye', actionKey: 'view_details' },
        ],
      };

    default:
      return {
        title: 'إجراءات السجل',
        items: [
          { id: '1', label: 'الإجراء الرئيسي', icon: 'Zap', isPrimaryHighlight: true, actionKey: 'primary' },
          { id: '2', label: 'مراسلة', icon: 'MessageSquare', actionKey: 'message' },
          { id: '3', label: 'طباعة', icon: 'Printer', actionKey: 'print' },
          { id: '4', label: 'تعديل', icon: 'Edit3', actionKey: 'edit' },
          { id: '5', label: 'عرض التفاصيل', icon: 'Eye', actionKey: 'details' },
        ],
      };
  }
}

/**
 * Filter reservations helper
 */
export function filterReservations(
  reservations: ReservationRecord[],
  filters: FilterState
): ReservationRecord[] {
  return reservations.filter((res) => {
    // Quick filter check
    if (filters.quickFilter === 'arrivals' && res.status !== 'arriving_today' && res.status !== 'late_arrival') {
      return false;
    }
    if (filters.quickFilter === 'in_house' && res.status !== 'in_house') {
      return false;
    }
    if (filters.quickFilter === 'departures' && res.status !== 'departing_today') {
      return false;
    }
    if (filters.quickFilter === 'pending' && res.status !== 'pending_checkin') {
      return false;
    }
    if (filters.quickFilter === 'vip' && (!res.guestTier || res.guestTier === 'Standard')) {
      return false;
    }

    // Status filter
    if (filters.status.length > 0 && !filters.status.includes(res.status)) {
      return false;
    }

    // Floor filter
    if (filters.floor !== 'all' && res.floor.toString() !== filters.floor) {
      return false;
    }

    // Category filter
    if (filters.category !== 'all' && res.category !== filters.category) {
      return false;
    }

    // VIP only
    if (filters.vipOnly && (!res.guestTier || res.guestTier === 'Standard')) {
      return false;
    }

    // Search query
    if (filters.searchQuery.trim()) {
      const q = filters.searchQuery.trim().toLowerCase();
      const matchName = res.guestName.toLowerCase().includes(q);
      const matchCode = res.code.toLowerCase().includes(q);
      const matchRoom = res.roomNumber.toLowerCase().includes(q);
      if (!matchName && !matchCode && !matchRoom) {
        return false;
      }
    }

    return true;
  });
}

/**
  * UI-010: Cashier drawer reconciliation calculation
  */
export function calculateCashDrawerTotal(
  denominations: { value: number; count: number }[],
  coinsSAR: number,
  expectedDrawerSAR: number
) {
  const billsTotalSAR = denominations.reduce((sum, item) => sum + item.value * item.count, 0);
  const countedTotalSAR = billsTotalSAR + coinsSAR;
  const varianceSAR = countedTotalSAR - expectedDrawerSAR;
  const isBalanced = Math.abs(varianceSAR) < 0.01;

  return {
    billsTotalSAR,
    coinsSAR,
    countedTotalSAR,
    expectedDrawerSAR,
    varianceSAR,
    isBalanced,
  };
}

/**
 * UI-007: Upsell & RevPAG expansion calculator
 */
export function calculateUpsellExpansion(
  suiteUpgradeDiffSAR: number,
  addOns: { priceSAR: number }[],
  commissionRate = 0.05,
  vatRate = 0.15
) {
  const addOnsTotalSAR = addOns.reduce((sum, a) => sum + a.priceSAR, 0);
  const totalExpansionSAR = suiteUpgradeDiffSAR + addOnsTotalSAR;
  const vatAmountSAR = (totalExpansionSAR * vatRate) / (1 + vatRate);
  const netExpansionSAR = totalExpansionSAR - vatAmountSAR;
  const staffCommissionSAR = totalExpansionSAR * commissionRate;

  return {
    suiteUpgradeDiffSAR,
    addOnsTotalSAR,
    totalExpansionSAR,
    vatAmountSAR,
    netExpansionSAR,
    staffCommissionSAR,
  };
}

/**
 * UI-015: Group Block Pickup Statistics
 */
export function calculateGroupPickup(totalBlock: number, pickedUpCount: number) {
  const remainingBlock = Math.max(0, totalBlock - pickedUpCount);
  const pickupRatePercentage = totalBlock > 0 ? (pickedUpCount / totalBlock) * 100 : 0;
  return {
    totalBlock,
    pickedUpCount,
    remainingBlock,
    pickupRatePercentage: Math.round(pickupRatePercentage * 10) / 10,
  };
}

/**
 * UI-006: Express Departure Net Reconciliation
 */
export function calculateDepartureReconciliation(
  preAuthAmountSAR: number,
  totalChargesSAR: number
) {
  const netDueSAR = Math.max(0, totalChargesSAR - preAuthAmountSAR);
  const refundAmountSAR = Math.max(0, preAuthAmountSAR - totalChargesSAR);
  const isFullyCovered = preAuthAmountSAR >= totalChargesSAR;

  return {
    preAuthAmountSAR,
    totalChargesSAR,
    netDueSAR,
    refundAmountSAR,
    isFullyCovered,
  };
}

/**
 * UI-005: Folio Split Balances
 */
export function calculateFolioSplits(
  transactions: { targetFolio: 'A' | 'B' | 'C'; grossAmountSAR: number; vatSAR: number }[]
) {
  const folioA = transactions.filter((t) => t.targetFolio === 'A');
  const folioB = transactions.filter((t) => t.targetFolio === 'B');
  const folioC = transactions.filter((t) => t.targetFolio === 'C');

  const sumGross = (items: typeof transactions) =>
    items.reduce((acc, curr) => acc + curr.grossAmountSAR, 0);
  const sumVat = (items: typeof transactions) =>
    items.reduce((acc, curr) => acc + curr.vatSAR, 0);

  return {
    folioA: {
      itemsCount: folioA.length,
      grossSAR: sumGross(folioA),
      vatSAR: sumVat(folioA),
      netSAR: sumGross(folioA) - sumVat(folioA),
    },
    folioB: {
      itemsCount: folioB.length,
      grossSAR: sumGross(folioB),
      vatSAR: sumVat(folioB),
      netSAR: sumGross(folioB) - sumVat(folioB),
    },
    folioC: {
      itemsCount: folioC.length,
      grossSAR: sumGross(folioC),
      vatSAR: sumVat(folioC),
      netSAR: sumGross(folioC) - sumVat(folioC),
    },
    totalGrossSAR: sumGross(transactions),
  };
}

