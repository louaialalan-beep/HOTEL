import React, { useState } from 'react';
import {
  NavModuleId,
  ReservationRecord,
  RoomRecord,
} from '../../types/pms';
import { formatSAR } from '../../utils/pmsCalculations';
import { QuickActionDropdown } from '../common/QuickActionDropdown';
import {
  Search,
  Plus,
  Filter,
  Printer,
  Download,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Crown,
  Eye,
  Phone,
  DoorOpen,
  Sparkles,
  Zap,
} from 'lucide-react';

interface GenericModuleViewProps {
  moduleId: NavModuleId;
  reservations: ReservationRecord[];
  rooms: RoomRecord[];
  onSelectReservation: (res: ReservationRecord) => void;
  onOpenCreateReservation: () => void;
  onActionClick: (actionKey: string, guestName?: string) => void;
  areAmountsHidden: boolean;
}

const MODULE_META: Record<
  NavModuleId,
  {
    title: string;
    subtitle: string;
    code: string;
    badgeCount: number;
    columns: string[];
  }
> = {
  overview: {
    title: 'لوحة الإشراف العام والعمليات الشاملة',
    subtitle: 'مؤشرات الأداء التشغيلي والمالي اللحظي لفندق نكسا دمشق والمنتجع التراثي',
    code: 'UI-001G',
    badgeCount: 240,
    columns: ['الغرفة', 'النزيل', 'الفئة', 'الحالة', 'الوصول', 'المغادرة', 'الرصيد', 'الإجراء'],
  },
  reservations: {
    title: 'سجل الحجوزات والنزلاء المتقدم',
    subtitle: 'إدارة وتتبع كافة الحجوزات النشطة، المستقبلية، وطلبات الإقامة الخاصة',
    code: 'UI-012',
    badgeCount: 58,
    columns: ['كود الحجز', 'اسم النزيل', 'الغرفة', 'الفئة', 'تاريخ الوصول', 'تاريخ المغادرة', 'طريقة السداد', 'الإجراء'],
  },
  checkin_queue: {
    title: 'طابور التسكين السريع (Fast-Track Check-in Queue)',
    subtitle: 'إدارة وصول النزلاء اللحظي وتعيين الأجنحة الذكية ومطابقة الجوازات',
    code: 'UI-021',
    badgeCount: 8,
    columns: ['الأسبقية', 'النزيل', 'كود الحجز', 'فئة الجناح', 'موعد الوصول', 'حالة الجناح', 'الضمان', 'الإجراء'],
  },
  housekeeping: {
    title: 'إدارة الغرف والتدبير المنزلي (Housekeeping & Inspections)',
    subtitle: 'جدولة أعمال النظافة الدورية، التطهير، وفحص جودة الأجنحة الفاخرة',
    code: 'UI-031',
    badgeCount: 26,
    columns: ['رقم الغرفة', 'الطابق', 'نوع الوحدة', 'حالة النظافة', 'المشرف المسؤول', 'وقت الإنجاز', 'حالة القفل', 'الإجراء'],
  },
  maintenance: {
    title: 'الصيانة والهندسة الذكية (Facilities & Engineering)',
    subtitle: 'أوامر العمل الوقائية، أنظمة التكييف IoT، وصيانة المرافق والمسابح',
    code: 'UI-044',
    badgeCount: 4,
    columns: ['رقم الأمر', 'الموقع / الغرفة', 'نوع البلاغ', 'درجة الأهمية', 'الفني المكلف', 'حالة العمل', 'الإتاحة المتوقعة', 'الإجراء'],
  },
  pos_dining: {
    title: 'المطاعم ونقاط البيع وخدمة الغرف (F&B & In-Room Dining)',
    subtitle: 'طلبات الغرف الفاخرة، فواتير المطاعم التراثية، وترحيل الرسوم للغرف',
    code: 'UI-056',
    badgeCount: 19,
    columns: ['رقم الطلب', 'الغرفة / الطاولة', 'النزيل', 'البنود والوجبات', 'القيمة', 'حالة التوصيل', 'الترحيل المالي', 'الإجراء'],
  },
  sales_channels: {
    title: 'المبيعات والقنوات والتوزيع الإلكتروني (Channel Manager)',
    subtitle: 'مزامنة الأسعار اللحظية مع Booking، Agoda، وشركات الطيران والوفود',
    code: 'UI-067',
    badgeCount: 142,
    columns: ['القناة', 'نوع الربط', 'الحجوزات النشطة', 'متوسط السعر', 'نسبة العمولة', 'حالة التزامن', 'التحديث الأخير', 'الإجراء'],
  },
  crm_guests: {
    title: 'علاقات النزلاء وبرامج الولاء (Guest CRM & VIP Profiles)',
    subtitle: 'سجلات كبار الشخصيات، تفضيلات الإقامة الملكية، وسجل الزيارات السابقة',
    code: 'UI-078',
    badgeCount: 14,
    columns: ['النزيل', 'فئة العضوية', 'إجمالي الإقامات', 'النقاط', 'التفضيلات المسجلة', 'رصيد الائتمان', 'التواصل', 'الإجراء'],
  },
  finance_audit: {
    title: 'المالية والتدقيق الليلي (Night Audit & Cashiering)',
    subtitle: 'إقفال الصناديق اليومية، ترحيل أجور الغرف التلقائي، والربط مع هيئة الزكاة',
    code: 'UI-089',
    badgeCount: 1,
    columns: ['الحساب / الصندوق', 'المسؤول', 'المقبوضات', 'المدفوعات', 'حسابات الآجل', 'حالة التدقيق', 'مطابقة ZATCA', 'الإجراء'],
  },
  hr_staff: {
    title: 'الموارد البشرية وجداول المناوبات (HR & Staff Roster)',
    subtitle: 'توزيع ورديات المكتب الأمامي، التدبير المنزلي، وخدم كبير الخدم 24/7',
    code: 'UI-095',
    badgeCount: 48,
    columns: ['الموظف', 'القسم', 'المسمى الوظيفي', 'المناوبة الحالية', 'الحالة الحاضرة', 'الجهاز اللاسلكي', 'التقييم', 'الإجراء'],
  },
  inventory: {
    title: 'المخزون والمشتريات والمستودعات (Hotel Inventory & Linens)',
    subtitle: 'مخزون المفروشات الملكية، مستلزمات العناية الشخصية، ومشروبات الضيافة',
    code: 'UI-102',
    badgeCount: 180,
    columns: ['رمز الصنف', 'اسم المستلزم', 'الفئة', 'الرصيد الحالي', 'حد إعادة الطلب', 'المستودع', 'المورد المعتمد', 'الإجراء'],
  },
  events_banquets: {
    title: 'الفعاليات وقاعات المؤتمرات والحفلات (Events & Banquets)',
    subtitle: 'حجوزات القاعات الملكية، وفود المؤتمرات، وجداول تجهيزات الضيافة',
    code: 'UI-114',
    badgeCount: 6,
    columns: ['اسم الفعالية', 'الجهة المنظمة', 'القاعة', 'التاريخ والوقت', 'عدد الحضور', 'باقة الضيافة', 'الضمان المالي', 'الإجراء'],
  },
  reports_analytics: {
    title: 'التقارير التحليلية والذكاء التشغيلي (Reports & Analytics)',
    subtitle: 'تقارير الإشغال التاريخية، مؤشرات RevPAR و ADR، وتحليلات هوامش الربح',
    code: 'UI-121',
    badgeCount: 24,
    columns: ['التقرير', 'الفترة', 'الإيرادات', 'الإشغال', 'مقارنة بالعام السابق', 'توقع الذكاء', 'التنسيق', 'الإجراء'],
  },
  system_config: {
    title: 'إدارة النظام والأجهزة المتصلة (System Settings & IoT)',
    subtitle: 'تهيئة بوابات الدفع، أجهزة تشفير البطاقات Salto، وأقفال الغرف الذكية',
    code: 'UI-130',
    badgeCount: 12,
    columns: ['الجهاز / الخدمة', 'النوع', 'عنوان IP / المنفذ', 'حالة الاتصال', 'التشفير', 'البروتوكول', 'التشخيص', 'الإجراء'],
  },
  super_admin_tenants: {
    title: 'إدارة المستأجرين والاشتراكات السحابية (SaaS Tenants)',
    subtitle: 'إدارة الفنادق والمنتجعات المشتركة والباقات وتفعيل الملحقات',
    code: 'UI-SA0',
    badgeCount: 3,
    columns: ['الفندق', 'الباقة', 'الغرف', 'الحالة', 'التجديد', 'الملحقات', 'الفرع', 'الإجراء'],
  },
  direct_booking: {
    title: 'محرك الحجز المباشر للنزلاء (Direct Booking Engine)',
    subtitle: 'بوابة الحجز المباشر للضيوف مع حساب الضرائب وخطط الأسعار',
    code: 'UI-061',
    badgeCount: 12,
    columns: ['الجناح', 'التواريخ', 'خطة السعر', 'الخصم', 'الضرائب', 'الإجمالي', 'الحالة', 'الإجراء'],
  },
};

export const GenericModuleView: React.FC<GenericModuleViewProps> = ({
  moduleId,
  reservations,
  rooms,
  onSelectReservation,
  onOpenCreateReservation,
  onActionClick,
  areAmountsHidden,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const meta = MODULE_META[moduleId] || MODULE_META.overview;

  const filteredReservations = reservations.filter((r) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      r.guestName.toLowerCase().includes(term) ||
      r.code.toLowerCase().includes(term) ||
      r.roomNumber.toLowerCase().includes(term)
    );
  });

  return (
    <div className="flex-1 overflow-y-auto p-5 space-y-4 select-none" style={{ direction: 'rtl' }}>
      {/* Module Title Banner */}
      <div className="bg-white p-4 rounded-[18px] border border-[rgba(16,34,28,0.07)] flex flex-wrap items-center justify-between gap-3 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#101111] text-white">
              {meta.code}
            </span>
            <h2 className="text-lg font-bold text-[#101111]">{meta.title}</h2>
            <span className="text-xs px-2 py-0.5 rounded-full bg-[#EAF1EE] text-[#154230] font-bold">
              {meta.badgeCount} سجل
            </span>
          </div>
          <p className="text-xs text-[#6A7470]">{meta.subtitle}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onActionClick('export_report', meta.title)}
            className="h-[34px] px-3 rounded-[10px] text-xs font-medium border border-[#CDD3D0] bg-white text-[#3A4440] hover:bg-[#F2F4F3] flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#154230]" />
            <span>تصدير البيانات</span>
          </button>

          <button
            type="button"
            onClick={() => onActionClick('print_module', meta.title)}
            className="h-[34px] px-3 rounded-[10px] text-xs font-medium border border-[#CDD3D0] bg-white text-[#3A4440] hover:bg-[#F2F4F3] flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-[#154230]" />
            <span>طباعة السجل</span>
          </button>

          <button
            type="button"
            onClick={onOpenCreateReservation}
            className="h-[34px] px-3.5 rounded-[10px] text-[13px] font-semibold bg-[#154230] text-white hover:bg-[#1B5640] flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة سجل جديد</span>
          </button>
        </div>
      </div>

      {/* Module Data Table matching Section 11 & 12 */}
      <div className="rounded-[18px] bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden">
        {/* Table Search & Filter Bar */}
        <div className="p-3 border-b border-[rgba(16,34,28,0.06)] flex items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-[#6A7470] absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="البحث السريع في هذا السجل..."
              className="w-full h-8 pr-9 pl-3 rounded-[10px] text-xs bg-[#F2F4F3] border border-[#CDD3D0] focus:border-[#154230] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 text-xs text-[#6A7470]">
            <span>عرض 1 إلى {filteredReservations.length} من أصل {reservations.length} سجل</span>
          </div>
        </div>

        {/* Dense Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="h-[46px] px-3 text-xs font-medium text-[#6A7470] bg-[#F2F4F3]/70 border-b border-[rgba(16,34,28,0.06)]">
                <th className="px-4 font-bold text-[#101111]">كود / معرف</th>
                <th className="px-4 font-bold text-[#101111]">النزيل / الحساب</th>
                <th className="px-4 font-bold text-[#101111]">الغرفة / الجناح</th>
                <th className="px-4 font-bold text-[#101111]">فئة الإقامة</th>
                <th className="px-4 font-bold text-[#101111]">الوصول</th>
                <th className="px-4 font-bold text-[#101111]">المغادرة</th>
                <th className="px-4 font-bold text-[#101111]">الحالة</th>
                <th className="px-4 font-bold text-[#101111]">المبلغ الإجمالي</th>
                <th className="px-4 font-bold text-[#101111] text-center">إجراء سريع</th>
              </tr>
            </thead>
            <tbody>
              {filteredReservations.map((res) => {
                const isLate = res.status === 'late_arrival' || res.isOverdue;
                return (
                  <tr
                    key={res.id}
                    onClick={() => onSelectReservation(res)}
                    className={`h-[54px] px-3 text-[13.5px] border-b border-[rgba(16,34,28,0.05)] cursor-pointer transition-colors ${
                      isLate
                        ? 'bg-[#FBF6F6] hover:bg-[#F5ECEC] border-s-4 border-s-[#5D1E21]'
                        : 'hover:bg-[#EDF3F0]/60'
                    }`}
                  >
                    <td className="px-4 font-mono font-bold text-xs text-[#154230]">
                      {res.code}
                    </td>

                    <td className="px-4">
                      <div className="font-bold text-[#101111] flex items-center gap-1.5">
                        <span>{res.guestName}</span>
                        {res.guestTier && (
                          <Crown className="w-3.5 h-3.5 text-[#A6824A]" />
                        )}
                      </div>
                      <span className="text-[11px] text-[#6A7470]">{res.channel}</span>
                    </td>

                    <td className="px-4">
                      <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-[#F2F4F3] text-[#101111]">
                        {res.roomNumber}
                      </span>
                      <span className="text-xs text-[#6A7470] mr-1.5">طابق {res.floor}</span>
                    </td>

                    <td className="px-4 text-xs text-[#3A4440]">{res.suiteType}</td>

                    <td className="px-4 text-xs font-mono text-[#6A7470]">{res.checkInDate}</td>
                    <td className="px-4 text-xs font-mono text-[#6A7470]">{res.checkOutDate}</td>

                    <td className="px-4">
                      <span
                        className={`h-6 px-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 ${
                          res.status === 'in_house'
                            ? 'bg-[#EAF1EE] text-[#154230]'
                            : res.status === 'arriving_today'
                            ? 'bg-[#F7F1E6] text-[#6B5229] border border-[#D2B887]'
                            : res.status === 'departing_today'
                            ? 'bg-[#F5ECEC] text-[#5D1E21] border border-[#E3D2D3]'
                            : 'bg-[#F2F4F3] text-[#3A4440]'
                        }`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                        <span>
                          {res.status === 'in_house'
                            ? 'مقيم'
                            : res.status === 'arriving_today'
                            ? 'وصول اليوم'
                            : res.status === 'departing_today'
                            ? 'مغادرة اليوم'
                            : 'قيد الانتظار'}
                        </span>
                      </span>
                    </td>

                    <td className="px-4 text-xs font-bold font-mono text-[#101111]">
                      {areAmountsHidden ? '••••' : formatSAR(res.totalAmountSAR)}
                    </td>

                    <td
                      className="px-4 text-center"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <QuickActionDropdown
                        status={res.status}
                        guestName={res.guestName}
                        size="small"
                        onActionClick={onActionClick}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
