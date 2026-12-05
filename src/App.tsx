import React, { useState, useMemo, useEffect } from 'react';
import {
  NavModuleId,
  TopViewId,
  ViewMode,
  FilterState,
  ReservationRecord,
  RoomCleaningStatus,
  RoomRecord,
} from './types/pms';
import {
  INITIAL_KPIS,
  INITIAL_ROOMS,
  INITIAL_RESERVATIONS,
  PROPERTY_KPIS_MAP,
} from './data/mockData';
import { filterReservations } from './utils/pmsCalculations';
import {
  TenantAndFlagsProvider,
  useTenantAndFlags,
} from './context/TenantAndFlagsContext';
import { reservationsApi, roomsApi } from './services/api';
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
import { PluginStoreView } from './components/views/PluginStoreView';
import { HousekeepingMatrixView } from './components/views/HousekeepingMatrixView';
import { NightAuditView } from './components/views/NightAuditView';
import { RbacAndAuditView } from './components/views/RbacAndAuditView';
import { SuperAdminTenantsView } from './components/views/SuperAdminTenantsView';
import { DirectBookingEngineView } from './components/views/DirectBookingEngineView';
import { AccessDeniedGuard } from './components/common/AccessDeniedGuard';

function NexaPmsShell() {
  const { activeTenant, isModuleEnabled, canAccessModule } = useTenantAndFlags();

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

  // Data States (scoped to activeTenant via unified API layer)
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
    setTimeout(() => setToastMessage(null), 3200);
  };

  // Reload tenant-scoped rooms, reservations, and KPIs whenever active property changes
  useEffect(() => {
    let mounted = true;
    Promise.all([
      roomsApi.list({
        tenantId: activeTenant.tenantId,
        propertyId: activeTenant.propertyId,
      }),
      reservationsApi.list({
        tenantId: activeTenant.tenantId,
        propertyId: activeTenant.propertyId,
      }),
    ]).then(([roomsRes, reservationsRes]) => {
      if (!mounted) return;
      setRooms(roomsRes.data);
      setReservations(reservationsRes.data);
      setKpis(PROPERTY_KPIS_MAP[activeTenant.propertyId] || INITIAL_KPIS);
      setSelectedReservation(null);
      setSelectedRoom(null);
    });
    return () => {
      mounted = false;
    };
  }, [activeTenant.tenantId, activeTenant.propertyId]);

  // If an active add-on module gets disabled via Feature Flags, redirect safely to overview
  useEffect(() => {
    if (!isModuleEnabled(activeModule)) {
      setActiveModule('overview');
    }
  }, [activeModule, isModuleEnabled]);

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
        showToast('جاري فتح محطة تسجيل الوصول السريع وقارئ الجوازات (UI-004)...');
        break;
      case 'view_folio':
      case 'settle_payments':
        setActiveTopView('folio_management');
        showToast('جاري فتح محفظة تقسيم الفواتير والاعتماد المؤسسي (UI-005)...');
        break;
      case 'settle_checkout':
      case 'checkout_now':
        setActiveTopView('express_departure');
        showToast('جاري فتح محطة المغادرة السريعة وتسوية الـ IoT (UI-006)...');
        break;
      case 'upgrade_room':
        setActiveTopView('upsell_upgrade');
        showToast('جاري فتح محطة ترقية الأجنحة والخدمات الإضافية (UI-007)...');
        break;
      case 'group_master':
        setActiveTopView('group_master');
        showToast('جاري فتح محطة تخصيص حزم الوفود والمجموعات (UI-015)...');
        break;
      case 'guest_crm':
        setActiveTopView('guest_directory');
        showToast('جاري فتح سجل وأرشيف النزلاء 360° (UI-009)...');
        break;
      case 'cashiering':
      case 'close_shift':
        setActiveTopView('cashiering_shift');
        showToast('جاري فتح محطة حركة الصندوق وإغلاق الوردية Z-Report (UI-010)...');
        break;
      case 'call_guest':
        showToast(`جاري الاتصال بهاتف النزيل ${guestName || ''}...`);
        break;
      case 'lobby_broadcast':
        showToast(`تم إرسال نداء صوتي فوري عبر مكبرات الردهة للنزيل ${guestName || ''}.`);
        break;
      case 'staff_alert':
        showToast('تم إرسال تنبيه مباشر إلى أجهزة الطاقم الميداني.');
        break;
      case 'request_car':
        showToast(`تم طلب سيارة الرولز رويس الفاخرة للنزيل ${guestName || ''}.`);
        break;
      case 'encode_card':
      case 'send_mobile_key':
        showToast('تمت برمجة المفتاح الذكي وإرسال المفتاح الرقمي لهاتف النزيل.');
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

  const handleReservationCreated = async (newRes: ReservationRecord) => {
    const scopedRes: ReservationRecord = {
      ...newRes,
      tenantId: activeTenant.tenantId,
      propertyId: activeTenant.propertyId,
    };
    const response = await reservationsApi.create(scopedRes);
    setReservations((prev) => [response.data, ...prev]);
    setActiveTopView('operations_command');
    handleSelectReservation(response.data);
    showToast(`تم تأكيد الحجز الجديد #${response.data.code} بنجاح.`);
  };

  const handleDirectBookingSubmit = async (
    newRes: ReservationRecord
  ): Promise<ReservationRecord> => {
    const scopedRes: ReservationRecord = {
      ...newRes,
      tenantId: activeTenant.tenantId,
      propertyId: activeTenant.propertyId,
    };
    const response = await reservationsApi.create(scopedRes);
    setReservations((prev) => [response.data, ...prev]);
    return response.data;
  };

  const handleRoomStatusUpdated = (roomId: string, status: RoomCleaningStatus) => {
    setRooms((prev) =>
      prev.map((room) => (room.id === roomId ? { ...room, cleaningStatus: status } : room))
    );
    setSelectedRoom((prev) =>
      prev && prev.id === roomId ? { ...prev, cleaningStatus: status } : prev
    );
  };

  const handleRefreshData = async () => {
    const [roomsRes, reservationsRes] = await Promise.all([
      roomsApi.list({
        tenantId: activeTenant.tenantId,
        propertyId: activeTenant.propertyId,
      }),
      reservationsApi.list({
        tenantId: activeTenant.tenantId,
        propertyId: activeTenant.propertyId,
      }),
    ]);
    setRooms(roomsRes.data);
    setReservations(reservationsRes.data);
    showToast(`تم تحديث بيانات ${activeTenant.propertyName} عبر بوابة /api/v1.`);
  };

  // Keyboard shortcut for search (⌘K or Ctrl+K) and Escape
  useEffect(() => {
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
    if (activeTopView === 'super_admin_tenants') {
      return (
        <SuperAdminTenantsView
          onBackToCommand={() => {
            setActiveModule('overview');
            setActiveTopView('operations_command');
          }}
          onNotify={showToast}
        />
      );
    }

    if (activeTopView === 'direct_booking') {
      return (
        <DirectBookingEngineView
          rooms={rooms}
          onDirectBookingSubmit={handleDirectBookingSubmit}
          onOpenOperationsCommand={() => {
            setActiveModule('overview');
            setViewMode('kanban');
            setActiveTopView('operations_command');
          }}
          onOpenTapeChart={() => {
            setActiveModule('overview');
            setViewMode('tape_chart');
            setActiveTopView('tape_chart');
          }}
          onNotify={showToast}
        />
      );
    }

    if (activeTopView === 'housekeeping_matrix') {
      return (
        <HousekeepingMatrixView
          rooms={rooms}
          onRoomStatusUpdated={handleRoomStatusUpdated}
          onBackToCommand={() => {
            setActiveModule('overview');
            setActiveTopView('operations_command');
          }}
          onNotify={showToast}
        />
      );
    }

    if (activeTopView === 'night_audit') {
      return (
        <NightAuditView
          onBackToCommand={() => {
            setActiveModule('overview');
            setActiveTopView('operations_command');
          }}
          onNotify={showToast}
        />
      );
    }

    if (activeTopView === 'rbac_audit') {
      return (
        <RbacAndAuditView
          onBackToCommand={() => {
            setActiveModule('overview');
            setActiveTopView('operations_command');
          }}
          onNotify={showToast}
        />
      );
    }

    if (activeTopView === 'plugin_store') {
      return (
        <PluginStoreView
          onBackToCommand={() => {
            setActiveModule('overview');
            setActiveTopView('operations_command');
          }}
          onNotify={showToast}
        />
      );
    }

    if (activeTopView === 'express_checkin') {
      return (
        <ExpressCheckInView
          onBackToCommand={() => setActiveTopView('operations_command')}
          onCompleteCheckIn={() => {
            showToast('تم إتمام تسجيل الوصول السريع بنجاح وإصدار بطاقات الدخول.');
            setActiveTopView('operations_command');
          }}
        />
      );
    }

    if (activeTopView === 'folio_management') {
      if (!canAccessModule('folio_management')) {
        return (
          <AccessDeniedGuard
            screenCode="UI-005"
            screenTitle="محفظة وتقسيم الفواتير"
            requiredRolesHint="مدير المنصة، مدير الفندق، المكتب الأمامي، المحاسب المالي"
            onBackToCommand={() => {
              setActiveModule('overview');
              setActiveTopView('operations_command');
            }}
          />
        );
      }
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
          onDepartureComplete={() => {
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
          onApplyUpgrade={() => {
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
      if (!canAccessModule('guest_directory')) {
        return (
          <AccessDeniedGuard
            screenCode="UI-009"
            screenTitle="أرشيف وسجل النزلاء 360°"
            requiredRolesHint="مدير المنصة، مدير الفندق، المكتب الأمامي، المحاسب (عرض)"
            onBackToCommand={() => {
              setActiveModule('overview');
              setActiveTopView('operations_command');
            }}
          />
        );
      }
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
      if (!canAccessModule('reservation_wizard')) {
        return (
          <AccessDeniedGuard
            screenCode="UI-003"
            screenTitle="محرك إنشاء الحجوزات"
            requiredRolesHint="مدير المنصة، مدير الفندق، المكتب الأمامي"
            onBackToCommand={() => {
              setActiveModule('overview');
              setActiveTopView('operations_command');
            }}
          />
        );
      }
      return (
        <ReservationWizardView
          tenantId={activeTenant.tenantId}
          propertyId={activeTenant.propertyId}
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
        isPluginStoreActive={activeTopView === 'plugin_store'}
        onSelectModule={(mod) => {
          setActiveModule(mod);
          if (mod === 'overview') {
            setActiveTopView('operations_command');
          } else if (mod === 'checkin_queue') {
            setActiveTopView('express_checkin');
          } else if (mod === 'housekeeping') {
            setActiveTopView('housekeeping_matrix');
          } else if (mod === 'crm_guests') {
            setActiveTopView('guest_directory');
          } else if (mod === 'finance_audit') {
            setActiveTopView('night_audit');
          } else if (mod === 'reservations') {
            setActiveTopView('group_master');
          } else if (mod === 'system_config') {
            setActiveTopView('rbac_audit');
          } else if (mod === 'super_admin_tenants') {
            setActiveTopView('super_admin_tenants');
          } else if (mod === 'direct_booking') {
            setActiveTopView('direct_booking');
          } else {
            setActiveTopView('operations_command');
          }
        }}
        onOpenPluginStore={() => {
          setActiveTopView('plugin_store');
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
              setActiveModule('overview');
              setViewMode('kanban');
            } else if (viewId === 'vip_protocol') {
              setActiveTopView('upsell_upgrade');
            } else if (viewId === 'housekeeping_matrix') {
              setActiveModule('housekeeping');
            } else if (viewId === 'night_audit') {
              setActiveModule('finance_audit');
            } else if (viewId === 'rbac_audit') {
              setActiveModule('system_config');
            } else if (viewId === 'super_admin_tenants') {
              setActiveModule('super_admin_tenants');
            } else if (viewId === 'direct_booking') {
              setActiveModule('direct_booking');
            }
          }}
          searchQuery={filters.searchQuery}
          onSearchChange={(q) => setFilters((prev) => ({ ...prev, searchQuery: q }))}
          onOpenEmergencyManifest={() => setIsEmergencyManifestOpen(true)}
          onRefreshData={handleRefreshData}
          onNotify={showToast}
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
        onDispatchTask={(taskType, roomNum) => {
          showToast(`تم إرسال توجيه عاجل (${taskType}) للجناح ${roomNum} بنجاح.`);
        }}
      />

      {/* Transient Toast Notifications */}
      {toastMessage && (
        <div className="fixed bottom-10 left-10 z-50 px-4 py-2.5 rounded-[12px] bg-[#101111] text-white text-xs font-semibold shadow-lg border border-[rgba(255,255,255,0.15)] flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#154230]" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <TenantAndFlagsProvider>
      <NexaPmsShell />
    </TenantAndFlagsProvider>
  );
}
