import React, { useState, useMemo } from 'react';
import {
  NavModuleId,
  TopViewId,
  ViewMode,
  FilterState,
  ReservationRecord,
  RoomRecord,
} from './types/pms';
import {
  INITIAL_KPIS,
  INITIAL_ROOMS,
  INITIAL_RESERVATIONS,
} from './data/mockData';
import { filterReservations } from './utils/pmsCalculations';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { Toolbar } from './components/layout/Toolbar';
import { FilterPanel } from './components/layout/FilterPanel';
import { StatusBar } from './components/layout/StatusBar';
import { PreviewDrawer } from './components/common/PreviewDrawer';
import { OperationsCommandView } from './components/views/OperationsCommandView';
import { TapeChartTimelineView } from './components/views/TapeChartTimelineView';
import { ReservationWizardView } from './components/views/ReservationWizardView';
import { GenericModuleView } from './components/views/GenericModuleView';
import { EmergencyManifestModal } from './components/modals/EmergencyManifestModal';
import { QuickDispatchModal } from './components/modals/QuickDispatchModal';
import { ExpressCheckInView } from './components/views/ExpressCheckInView';
import { FolioManagementView } from './components/views/FolioManagementView';
import { ExpressDepartureView } from './components/views/ExpressDepartureView';
import { UpsellUpgradeView } from './components/views/UpsellUpgradeView';
import { GroupMasterBlockView } from './components/views/GroupMasterBlockView';
import { GuestDirectoryArchiveView } from './components/views/GuestDirectoryArchiveView';
import { CashieringShiftView } from './components/views/CashieringShiftView';


export default function App() {
  // Navigation & View States
  const [activeModule, setActiveModule] = useState<NavModuleId>('overview');
  const [activeTopView, setActiveTopView] = useState<TopViewId>('operations_command');
  const [viewMode, setViewMode] = useState<ViewMode>('kanban');

  // Filter State
  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    status: [],
    floor: 'all',
    category: 'all',
    channel: 'all',
    paymentMethod: 'all',
    searchQuery: '',
    vipOnly: false,
    quickFilter: 'all',
  });

  // Data States
  const [rooms, setRooms] = useState<RoomRecord[]>(INITIAL_ROOMS);
  const [reservations, setReservations] = useState<ReservationRecord[]>(INITIAL_RESERVATIONS);
  const [kpis, setKpis] = useState(INITIAL_KPIS);

  // Selection Drawer States
  const [selectedReservation, setSelectedReservation] = useState<ReservationRecord | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<RoomRecord | null>(null);

  // Modals & Utilities
  const [isEmergencyManifestOpen, setIsEmergencyManifestOpen] = useState(false);
  const [isQuickDispatchOpen, setIsQuickDispatchOpen] = useState(false);
  const [isScreenFrozen, setIsScreenFrozen] = useState(false);
  const [areAmountsHidden, setAreAmountsHidden] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Filter calculations
  const filteredReservations = useMemo(() => {
    return filterReservations(reservations, filters);
  }, [reservations, filters]);

  // Counts for toolbar status chips
  const counts = useMemo(() => {
    return {
      all: reservations.length,
      arrivals: reservations.filter((r) => r.status === 'arriving_today' || r.status === 'late_arrival').length,
      in_house: reservations.filter((r) => r.status === 'in_house').length,
      departures: reservations.filter((r) => r.status === 'departing_today').length,
      pending: reservations.filter((r) => r.status === 'pending_checkin').length,
      vip: reservations.filter((r) => r.guestTier && r.guestTier !== 'Standard').length,
    };
  }, [reservations]);

  const appliedFiltersCount = useMemo(() => {
    let count = 0;
    if (filters.status.length > 0) count += filters.status.length;
    if (filters.floor !== 'all') count++;
    if (filters.category !== 'all') count++;
    if (filters.channel !== 'all') count++;
    if (filters.paymentMethod !== 'all') count++;
    if (filters.vipOnly) count++;
    if (filters.searchQuery.trim()) count++;
    return count;
  }, [filters]);

  // Handler for quick actions
  const handleActionClick = (actionKey: string, guestName?: string) => {
    switch (actionKey) {
      case 'passport_ocr':
      case 'checkin_now':
        setActiveTopView('express_checkin');
        showToast(`جاري فتح محطة تسجيل الوصول السريع وقارئ الجوازات (UI-004)...`);
        break;
      case 'view_folio':
      case 'settle_payments':
        setActiveTopView('folio_management');
        showToast(`جاري فتح محفظة تقسيم الفواتير والاعتماد المؤسسي (UI-005)...`);
        break;
      case 'settle_checkout':
      case 'checkout_now':
        setActiveTopView('express_departure');
        showToast(`جاري فتح محطة المغادرة السريعة وتسوية الـ IoT (UI-006)...`);
        break;
      case 'upgrade_room':
        setActiveTopView('upsell_upgrade');
        showToast(`جاري فتح محطة ترقية الأجنحة والخدمات الإضافية (UI-007)...`);
        break;
      case 'group_master':
        setActiveTopView('group_master');
        showToast(`جاري فتح محطة تخصيص حزم الوفود والمجموعات (UI-015)...`);
        break;
      case 'guest_crm':
        setActiveTopView('guest_directory');
        showToast(`جاري فتح سجل وأرشيف النزلاء 360° (UI-009)...`);
        break;
      case 'cashiering':
      case 'close_shift':
        setActiveTopView('cashiering_shift');
        showToast(`جاري فتح محطة حركة الصندوق وإغلاق الوردية Z-Report (UI-010)...`);
        break;
      case 'call_guest':
        showToast(`جاري الاتصال بهاتف النزيل ${guestName || ''}...`);
        break;
      case 'lobby_broadcast':
        showToast(`تم إرسال نداء صوتي فوري عبر مكبرات الردهة للنزيل ${guestName || ''}.`);
        break;
      case 'staff_alert':
        showToast(`تم إرسال تنبيه مباشر إلى أجهزة الطاقم الميداني.`);
        break;
      case 'request_car':
        showToast(`تم طلب سيارة الرولز رويس الفاخرة للنزيل ${guestName || ''}.`);
        break;
      case 'encode_card':
      case 'send_mobile_key':
        showToast(`تمت برمجة المفتاح الذكي وإرسال المفتاح الرقمي لهاتف النزيل.`);
        break;
      default:
        showToast(`تم تنفيذ الإجراء: ${actionKey} بنجاح.`);
        break;
    }
  };


  const handleSelectReservation = (res: ReservationRecord) => {
    setSelectedReservation(res);
    const matchedRoom = rooms.find((r) => r.roomNumber === res.roomNumber) || null;
    setSelectedRoom(matchedRoom);
  };

  const handleSelectRoom = (room: RoomRecord) => {
    setSelectedRoom(room);
    const matchedRes = reservations.find((r) => r.roomNumber === room.roomNumber) || null;
    setSelectedReservation(matchedRes);
  };

  const handleReservationCreated = (newRes: ReservationRecord) => {
    setReservations((prev) => [newRes, ...prev]);
    setActiveTopView('operations_command');
    handleSelectReservation(newRes);
    showToast(`تم تأكيد الحجز الجديد #${newRes.code} بنجاح.`);
  };

  // Keyboard shortcut for search (⌘K or Ctrl+K) and Escape
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.querySelector('input[type="text"]') as HTMLInputElement;
        if (searchInput) searchInput.focus();
      }
      if (e.key === 'Escape') {
        if (isFilterPanelOpen) setIsFilterPanelOpen(false);
        if (selectedReservation || selectedRoom) {
          setSelectedReservation(null);
          setSelectedRoom(null);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFilterPanelOpen, selectedReservation, selectedRoom]);

  // Determine current active view based on activeTopView or activeModule
  const renderMainContent = () => {
    if (activeTopView === 'express_checkin') {
      return (
        <ExpressCheckInView
          onBackToCommand={() => setActiveTopView('operations_command')}
          onCompleteCheckIn={(resId) => {
            showToast('تم إتمام تسجيل الوصول السريع بنجاح وإصدار بطاقات الدخول.');
            setActiveTopView('operations_command');
          }}
        />
      );
    }

    if (activeTopView === 'folio_management') {
      return (
        <FolioManagementView
          onBackToCommand={() => setActiveTopView('operations_command')}
          guestName={selectedReservation?.guestName}
        />
      );
    }

    if (activeTopView === 'express_departure') {
      return (
        <ExpressDepartureView
          onBackToCommand={() => setActiveTopView('operations_command')}
          onDepartureComplete={(resId) => {
            showToast('تم إتمام مغادرة النزيل وتسوية الحسابات بالكامل.');
            setActiveTopView('operations_command');
          }}
        />
      );
    }

    if (activeTopView === 'upsell_upgrade') {
      return (
        <UpsellUpgradeView
          onBackToCommand={() => setActiveTopView('operations_command')}
          onApplyUpgrade={(data) => {
            showToast('تم تطبيق ترقية الجناح وإضافة العمولة لرصيد الموظف.');
            setActiveTopView('operations_command');
          }}
        />
      );
    }

    if (activeTopView === 'group_master') {
      return (
        <GroupMasterBlockView
          onBackToCommand={() => setActiveTopView('operations_command')}
          onOpenReservation={(id) => {
            const r = reservations.find((item) => item.id === id);
            if (r) handleSelectReservation(r);
          }}
        />
      );
    }

    if (activeTopView === 'guest_directory') {
      return (
        <GuestDirectoryArchiveView
          onBackToCommand={() => setActiveTopView('operations_command')}
          onSelectGuest={(id) => showToast(`تم اختيار ملف النزيل ${id}.`)}
        />
      );
    }

    if (activeTopView === 'cashiering_shift') {
      return (
        <CashieringShiftView
          onBackToCommand={() => setActiveTopView('operations_command')}
          onCloseShift={() => {
            showToast('تم إغلاق الوردية وطباعة التقرير النهائي.');
            setActiveTopView('operations_command');
          }}
        />
      );
    }

    if (activeTopView === 'reservation_wizard') {
      return (
        <ReservationWizardView
          onReservationCreated={handleReservationCreated}
          onCancel={() => setActiveTopView('operations_command')}
        />
      );
    }

    if (activeTopView === 'tape_chart' || viewMode === 'tape_chart') {
      return (
        <TapeChartTimelineView
          reservations={filteredReservations}
          onSelectReservation={handleSelectReservation}
          onOpenCreateReservation={() => setActiveTopView('reservation_wizard')}
          areAmountsHidden={areAmountsHidden}
          onOpenGroupMaster={() => setActiveTopView('group_master')}
        />

      );
    }

    if (activeTopView === 'operations_command' && activeModule === 'overview') {
      return (
        <OperationsCommandView
          kpis={kpis}
          rooms={rooms}
          reservations={filteredReservations}
          selectedRoom={selectedRoom}
          onSelectRoom={handleSelectRoom}
          selectedReservation={selectedReservation}
          onSelectReservation={handleSelectReservation}
          onOpenCreateReservation={() => setActiveTopView('reservation_wizard')}
          onActionClick={handleActionClick}
          areAmountsHidden={areAmountsHidden}
        />
      );
    }

    // Default to high-density modular screen for the other 13 PMS modules
    return (
      <GenericModuleView
        moduleId={activeModule}
        reservations={filteredReservations}
        rooms={rooms}
        onSelectReservation={handleSelectReservation}
        onOpenCreateReservation={() => setActiveTopView('reservation_wizard')}
        onActionClick={handleActionClick}
        areAmountsHidden={areAmountsHidden}
      />
    );
  };

  return (
    <div
      className="flex h-screen w-screen overflow-hidden bg-[#F2F4F3] text-[#101111] select-none"
      style={{ direction: 'rtl' }}
    >
      {/* 1) Sidebar: Far right, fixed full-height, width 232px, background #10221C */}
      <Sidebar
        activeModule={activeModule}
        onSelectModule={(mod) => {
          setActiveModule(mod);
          if (mod === 'overview') {
            setActiveTopView('operations_command');
          } else if (mod === 'checkin_queue') {
            setActiveTopView('express_checkin');
          } else if (mod === 'crm_guests') {
            setActiveTopView('guest_directory');
          } else if (mod === 'finance_audit') {
            setActiveTopView('cashiering_shift');
          } else if (mod === 'reservations') {
            setActiveTopView('group_master');
          } else {
            setActiveTopView('operations_command');
          }
        }}
        onOpenQuickDispatch={() => setIsQuickDispatchOpen(true)}
      />

      {/* 2) Content Column (left of sidebar, full height) */}
      <div className="flex-1 flex flex-col h-full overflow-hidden min-w-0">
        {/* Header: Full width of content column, 64px */}
        <Header
          activeTopView={activeTopView}
          onSelectTopView={(viewId) => {
            setActiveTopView(viewId);
            if (viewId === 'tape_chart') {
              setViewMode('tape_chart');
            } else if (viewId === 'operations_command') {
              setViewMode('kanban');
            } else if (viewId === 'vip_protocol') {
              setActiveTopView('upsell_upgrade');
            } else if (viewId === 'night_audit') {
              setActiveTopView('cashiering_shift');
            }
          }}

          searchQuery={filters.searchQuery}
          onSearchChange={(q) => setFilters((prev) => ({ ...prev, searchQuery: q }))}
          onOpenEmergencyManifest={() => setIsEmergencyManifestOpen(true)}
          onRefreshData={() => showToast('تم تحديث البيانات اللحظية ومزامنة أقفال Salto.')}
        />

        {/* Toolbar: Directly under header, full width of content column, 52px */}
        <Toolbar
          isFilterPanelOpen={isFilterPanelOpen}
          onToggleFilterPanel={() => setIsFilterPanelOpen(!isFilterPanelOpen)}
          appliedFiltersCount={appliedFiltersCount}
          filters={filters}
          onQuickFilterChange={(qf) => setFilters((prev) => ({ ...prev, quickFilter: qf }))}
          viewMode={viewMode}
          onViewModeChange={(vm) => {
            setViewMode(vm);
            if (vm === 'tape_chart') {
              setActiveTopView('tape_chart');
            } else {
              setActiveTopView('operations_command');
            }
          }}
          onOpenCreateReservation={() => setActiveTopView('reservation_wizard')}
          isScreenFrozen={isScreenFrozen}
          onToggleFreeze={() => setIsScreenFrozen(!isScreenFrozen)}
          areAmountsHidden={areAmountsHidden}
          onToggleHideAmounts={() => setAreAmountsHidden(!areAmountsHidden)}
          counts={counts}
        />

        {/* Body Area: Horizontal flex of 3 columns from right to left */}
        <div className="flex-1 flex overflow-hidden min-w-0 relative">
          {/* Column ①: Filter Panel (docked to the right adjacent to sidebar, under toolbar) */}
          <FilterPanel
            isOpen={isFilterPanelOpen}
            onClose={() => setIsFilterPanelOpen(false)}
            filters={filters}
            onUpdateFilters={(newF) => setFilters((prev) => ({ ...prev, ...newF }))}
            onResetFilters={() =>
              setFilters({
                status: [],
                floor: 'all',
                category: 'all',
                channel: 'all',
                paymentMethod: 'all',
                searchQuery: '',
                vipOnly: false,
                quickFilter: 'all',
              })
            }
          />

          {/* Column ②: Main Content (shrinks when filter panel opens, pushes not covers) */}
          <main
            className={`flex-1 flex flex-col overflow-hidden transition-all ${
              isScreenFrozen ? 'pointer-events-none opacity-90 filter blur-[0.5px]' : ''
            }`}
          >
            {renderMainContent()}
          </main>

          {/* Column ③: Preview Drawer (far left, width 432px when a record is selected) */}
          <PreviewDrawer
            reservation={selectedReservation}
            room={selectedRoom}
            onClose={() => {
              setSelectedReservation(null);
              setSelectedRoom(null);
            }}
            onActionClick={handleActionClick}
          />
        </div>

        {/* Status Bar: Bottom of content column, 30px */}
        <StatusBar onOpenVipAlert={() => setIsEmergencyManifestOpen(true)} />
      </div>

      {/* Emergency Evacuation Manifest Modal */}
      <EmergencyManifestModal
        isOpen={isEmergencyManifestOpen}
        onClose={() => setIsEmergencyManifestOpen(false)}
        inHouseReservations={reservations.filter((r) => r.status === 'in_house')}
      />

      {/* Quick Dispatch ⚡ Modal */}
      <QuickDispatchModal
        isOpen={isQuickDispatchOpen}
        onClose={() => setIsQuickDispatchOpen(false)}
        rooms={rooms}
        onDispatchTask={(taskType, roomNum, notes) => {
          showToast(`تم إرسال توجيه عاجل (${taskType}) للجناح ${roomNum} بنجاح.`);
        }}
      />

      {/* Transient Toast Notifications */}
      {toastMessage && (
        <div className="fixed bottom-10 left-10 z-50 px-4 py-2.5 rounded-[12px] bg-[#101111] text-white text-xs font-semibold shadow-lg border border-[rgba(255,255,255,0.15)] flex items-center gap-2 animate-in slide-in-from-bottom-2 duration-150">
          <span className="w-2 h-2 rounded-full bg-[#154230] animate-pulse"></span>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
