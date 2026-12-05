import React, { useEffect, useMemo, useState } from 'react';
import {
  Moon,
  Play,
  CheckCircle2,
  AlertTriangle,
  Lock,
  FileCheck2,
  ArrowRight,
  Search,
  ShieldCheck,
  Receipt,
  CalendarCheck,
  Coins,
  RotateCcw,
} from 'lucide-react';
import { NightAuditBlocker, NightAuditSummary } from '../../types/pms';
import { foliosApi } from '../../services/api';
import { useTenantAndFlags } from '../../context/TenantAndFlagsContext';
import { evaluateNightAuditReadiness } from '../../utils/phase1Operations';
import { formatSAR } from '../../utils/pmsCalculations';
import { AccessDeniedGuard } from '../common/AccessDeniedGuard';

interface NightAuditViewProps {
  onBackToCommand: () => void;
  onNotify: (message: string) => void;
}

const AUDIT_STEPS: {
  step: 1 | 2 | 3 | 4;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    step: 1,
    title: 'التحقق من وصولات ومغادرات اليوم',
    subtitle: 'فحص حجوزات No-Show والمغادرات المتأخرة',
    icon: CalendarCheck,
  },
  {
    step: 2,
    title: 'مطابقة الصندوق والورديات',
    subtitle: 'تسوية الفواتير المعلقة وعهدة الكاشير',
    icon: Coins,
  },
  {
    step: 3,
    title: 'ترحيل رسوم الليالي والضرائب',
    subtitle: 'احتساب أجور الغرف وVAT 15% ورسوم البلدية 5%',
    icon: Receipt,
  },
  {
    step: 4,
    title: 'إغلاق اليوم المالي وإصدار التقرير',
    subtitle: 'تدوير تاريخ العمل وإصدار شهادة التدقيق',
    icon: FileCheck2,
  },
];

export const NightAuditView: React.FC<NightAuditViewProps> = ({
  onBackToCommand,
  onNotify,
}) => {
  const {
    activeTenant,
    currentRoleMeta,
    canAccessModule,
    canEditModule,
    recordAuditEvent,
  } = useTenantAndFlags();

  const [summary, setSummary] = useState<NightAuditSummary | null>(null);
  const [blockers, setBlockers] = useState<NightAuditBlocker[]>([]);
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);
  const [auditStarted, setAuditStarted] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  // Advanced Filter Bar state
  const [severityFilter, setSeverityFilter] = useState<'all' | 'critical' | 'warning'>('all');
  const [resolutionFilter, setResolutionFilter] = useState<'all' | 'unresolved' | 'resolved'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const hasAccess = canAccessModule('night_audit');
  const canEdit = canEditModule('night_audit');

  useEffect(() => {
    let active = true;
    Promise.all([
      foliosApi.getNightAuditSummary({
        tenantId: activeTenant.tenantId,
        propertyId: activeTenant.propertyId,
      }),
      foliosApi.getNightAuditBlockers({
        tenantId: activeTenant.tenantId,
        propertyId: activeTenant.propertyId,
      }),
    ]).then(([summaryRes, blockersRes]) => {
      if (!active) return;
      setSummary(summaryRes.data);
      setBlockers(blockersRes.data);
      if (summaryRes.data?.status === 'closed') {
        setCurrentStep(4);
        setAuditStarted(true);
      } else {
        setCurrentStep(1);
        setAuditStarted(false);
      }
    });
    return () => {
      active = false;
    };
  }, [activeTenant.tenantId, activeTenant.propertyId]);

  const readiness = useMemo(() => evaluateNightAuditReadiness(blockers), [blockers]);

  const filteredBlockers = useMemo(() => {
    return blockers.filter((b) => {
      if (severityFilter !== 'all' && b.severity !== severityFilter) return false;
      if (resolutionFilter === 'unresolved' && b.resolved) return false;
      if (resolutionFilter === 'resolved' && !b.resolved) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hay = `${b.title} ${b.description} ${b.roomOrRef}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [blockers, severityFilter, resolutionFilter, searchQuery]);

  if (!hasAccess) {
    return (
      <AccessDeniedGuard
        screenCode="UI-078"
        screenTitle="مركز التدقيق الليلي التلقائي"
        requiredRolesHint="مدير المنصة، مدير الفندق، المحاسب المالي، أو المكتب الأمامي (للعرض)"
        onBackToCommand={onBackToCommand}
      />
    );
  }

  const isClosed = summary?.status === 'closed';

  const handleStartNightAudit = async () => {
    if (!canEdit) {
      onNotify(`صلاحية "${currentRoleMeta.labelAr}" لا تسمح بتشغيل التدقيق الليلي.`);
      return;
    }
    setAuditStarted(true);
    setCurrentStep(1);
    await recordAuditEvent({
      action: 'NIGHT_AUDIT_STARTED',
      entityType: 'night_audit',
      entityId: summary?.id || activeTenant.propertyId,
      summary: `بدء إجراءات التدقيق الليلي لفرع ${activeTenant.propertyName} (${readiness.unresolvedCount} معوقات معلقة)`,
      severity: 'info',
    });
    onNotify('تم بدء دورة التدقيق الليلي. يرجى معالجة المعوقات المعلّقة قبل الإغلاق النهائي.');
  };

  const handleResolveBlocker = async (blocker: NightAuditBlocker) => {
    if (!canEdit) {
      onNotify(`صلاحية "${currentRoleMeta.labelAr}" لا تسمح بمعالجة المعوقات المالية.`);
      return;
    }
    const res = await foliosApi.resolveNightAuditBlocker(blocker.id, {
      tenantId: activeTenant.tenantId,
      propertyId: activeTenant.propertyId,
    });
    if (res.data) {
      const nextBlockers = blockers.map((item) => (item.id === blocker.id ? res.data! : item));
      setBlockers(nextBlockers);

      // Automatically advance stepper when current step blockers are cleared
      const step1Clear = nextBlockers.filter((b) => b.step === 1).every((b) => b.resolved);
      const step2Clear = nextBlockers.filter((b) => b.step === 2).every((b) => b.resolved);
      const step3Clear = nextBlockers.filter((b) => b.step === 3).every((b) => b.resolved);

      if (step1Clear && step2Clear && step3Clear) {
        setCurrentStep(4);
      } else if (step1Clear && step2Clear) {
        setCurrentStep(3);
      } else if (step1Clear) {
        setCurrentStep(2);
      }

      await recordAuditEvent({
        action: 'NIGHT_AUDIT_BLOCKER_RESOLVED',
        entityType: 'night_audit',
        entityId: blocker.roomOrRef,
        summary: `معالجة معوّق التدقيق الليلي: ${blocker.title} (${blocker.resolutionLabel})`,
        severity: 'info',
      });
      onNotify(`تمت معالجة "${blocker.title}" بنجاح.`);
    }
  };

  const handleCloseBusinessDay = async () => {
    if (!canEdit || !readiness.canClose || !summary) return;
    setIsProcessing(true);
    try {
      const res = await foliosApi.closeNightAudit(summary.id, currentRoleMeta.labelAr, {
        tenantId: activeTenant.tenantId,
        propertyId: activeTenant.propertyId,
      });
      if (res.data) {
        setSummary(res.data);
        setCurrentStep(4);
        await recordAuditEvent({
          action: 'NIGHT_AUDIT_CLOSED',
          entityType: 'night_audit',
          entityId: res.data.id,
          summary: `إغلاق اليوم المالي ${res.data.businessDate} لفرع ${activeTenant.propertyName} وإصدار التقرير المعتمد`,
          severity: 'info',
        });
        onNotify(`تم إغلاق اليوم المالي ${res.data.businessDate} وإصدار تقرير التدقيق بنجاح!`);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const totalRevenue =
    (summary?.roomRevenue || 0) + (summary?.fbRevenue || 0) + (summary?.otherRevenue || 0);

  return (
    <div
      className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#F8F9FA] select-none"
      style={{ direction: 'rtl' }}
      data-testid="night-audit-view"
    >
      {/* Top Banner */}
      <div className="bg-white p-4 rounded-[18px] border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#154230] text-white flex items-center justify-center shrink-0">
            <Moon className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-bold font-mono px-2 py-0.5 rounded-[8px] bg-[#101111] text-white">
                UI-078
              </span>
              <h1 className="text-lg font-bold text-[#101111]">
                مركز التدقيق الليلي التلقائي وإغلاق اليوم المالي
              </h1>
              <span
                className={`h-6 px-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 ${
                  isClosed
                    ? 'bg-[#EAF1EE] text-[#154230]'
                    : readiness.canClose
                    ? 'bg-[#F7F1E6] text-[#6B5229] border border-[#D2B887]'
                    : 'bg-[#F5ECEC] text-[#5D1E21] border border-[#E3D2D3]'
                }`}
              >
                <span className="w-[7px] h-[7px] rounded-full bg-current" />
                <span>
                  {isClosed
                    ? 'اليوم المالي مغلق ومعتمد'
                    : readiness.canClose
                    ? 'جاهز للإغلاق النهائي'
                    : `${readiness.unresolvedCount} معوقات تمنع الإغلاق`}
                </span>
              </span>
            </div>
            <p className="text-xs text-[#6A7470] mt-0.5">
              تاريخ العمل: {summary?.businessDate || '2026-10-29'} · {activeTenant.propertyName} ·
              مطابقة الفواتير وترحيل الليالي وضريبة ZATCA Phase 2
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!isClosed && (
            <button
              type="button"
              disabled={!canEdit}
              data-testid="start-night-audit-btn"
              onClick={handleStartNightAudit}
              className="h-[34px] px-4 rounded-[10px] text-[13px] font-semibold bg-[#154230] text-white hover:bg-[#1B5640] disabled:opacity-50 flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>{auditStarted ? 'جاري التدقيق الليلي' : 'بدء التدقيق الليلي'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onBackToCommand}
            className="h-[34px] px-3.5 rounded-[10px] text-[13px] font-medium border border-[#CDD3D0] bg-white text-[#3A4440] hover:bg-[#F2F4F3] flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ArrowRight className="w-4 h-4 text-[#154230]" />
            <span>العودة</span>
          </button>
        </div>
      </div>

      {/* Mandatory 5-Card KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="h-[84px] rounded-[18px] px-4 py-3 bg-[#154230] text-white border border-[#0D2D20] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <Receipt className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-[#DCE8E2] truncate">إجمالي إيراد اليوم</div>
            <div className="text-xl font-bold font-mono tabular-nums truncate">
              {formatSAR(totalRevenue)}
            </div>
          </div>
        </div>

        <div className="h-[84px] rounded-[18px] px-4 py-3 bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#EAF1EE] text-[#154230] flex items-center justify-center shrink-0">
            <CalendarCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-[#6A7470]">إشغال الليلة / المباع</div>
            <div className="text-xl font-bold text-[#101111] font-mono tabular-nums">
              {summary?.occupancyRate ?? 88.4}% ({summary?.totalRoomsSold ?? 208})
            </div>
          </div>
        </div>

        <div className="h-[84px] rounded-[18px] px-4 py-3 bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F7F1E6] text-[#A6824A] flex items-center justify-center shrink-0">
            <Coins className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-[#6A7470]">إجمالي الضرائب (ZATCA)</div>
            <div className="text-xl font-bold text-[#101111] font-mono tabular-nums">
              {formatSAR(summary?.totalTax ?? 59205)}
            </div>
          </div>
        </div>

        <div className="h-[84px] rounded-[18px] px-4 py-3 bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              readiness.unresolvedCount > 0
                ? 'bg-[#F5ECEC] text-[#5D1E21]'
                : 'bg-[#EAF1EE] text-[#154230]'
            }`}
          >
            {readiness.unresolvedCount > 0 ? (
              <AlertTriangle className="w-5 h-5" />
            ) : (
              <CheckCircle2 className="w-5 h-5" />
            )}
          </div>
          <div>
            <div className="text-xs text-[#6A7470]">معوقات الإغلاق المعلّقة</div>
            <div
              data-testid="night-audit-unresolved-count"
              className={`text-2xl font-bold font-mono tabular-nums ${
                readiness.unresolvedCount > 0 ? 'text-[#5D1E21]' : 'text-[#154230]'
              }`}
            >
              {readiness.unresolvedCount}
            </div>
          </div>
        </div>

        <div className="h-[84px] rounded-[18px] px-4 py-3 bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#EAF1EE] text-[#154230] flex items-center justify-center shrink-0">
            <FileCheck2 className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs text-[#6A7470]">تقدم التدقيق الليلي</div>
            <div className="text-xl font-bold text-[#154230] font-mono tabular-nums">
              {isClosed ? '100%' : `${readiness.progressPercentage}%`}
            </div>
          </div>
        </div>
      </div>

      {/* Read-only RBAC warning */}
      {!canEdit && (
        <div
          className="rounded-[18px] bg-[#F5ECEC] border border-[#E3D2D3] px-4 py-2.5 text-[13px] text-[#5D1E21] flex items-center gap-2"
          role="alert"
        >
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>
            وضع المعاينة فقط لدور <strong>{currentRoleMeta.labelAr}</strong> — يتطلب دور المحاسب المالي أو المدير لتنفيذ الإغلاق الليلي.
          </span>
        </div>
      )}

      {/* 4-Step Sequential Stepper */}
      <div className="bg-white p-4 rounded-[18px] border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[14.5px] font-bold text-[#101111]">
            مسار إقفال اليوم الفندقي التتابعي (Night Audit Workflow)
          </h2>
          <span className="text-xs font-mono text-[#6A7470] tabular-nums">
            الخطوة {currentStep} من 4 · التقدم {isClosed ? 100 : readiness.progressPercentage}%
          </span>
        </div>

        {/* Progress Track */}
        <div className="w-full h-2 rounded-full bg-[#F2F4F3] overflow-hidden">
          <div
            className="h-full bg-[#154230] transition-all duration-300"
            style={{ width: `${isClosed ? 100 : Math.max(12, readiness.progressPercentage)}%` }}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 pt-1">
          {AUDIT_STEPS.map((s) => {
            const Icon = s.icon;
            const stepBlockers = blockers.filter((b) => b.step === s.step);
            const isStepDone =
              isClosed ||
              (s.step < 4 && stepBlockers.length > 0 && stepBlockers.every((b) => b.resolved));
            const isCurrent = currentStep === s.step && !isClosed;

            return (
              <button
                key={s.step}
                type="button"
                onClick={() => setCurrentStep(s.step)}
                className={`p-3.5 rounded-[12px] border text-right transition-all cursor-pointer flex items-start justify-between gap-2.5 ${
                  isCurrent
                    ? 'bg-[#154230] text-white border-[#154230]'
                    : isStepDone
                    ? 'bg-[#EAF1EE] text-[#154230] border-[#154230]/25'
                    : 'bg-[#F8F9FA] text-[#3A4440] border-[#CDD3D0] hover:bg-[#F2F4F3]'
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-mono opacity-85">
                    <span>الخطوة {s.step}</span>
                    {stepBlockers.some((b) => !b.resolved) && !isClosed && (
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10.5px] font-bold ${
                          isCurrent
                            ? 'bg-white/20 text-white'
                            : 'bg-[#F5ECEC] text-[#5D1E21]'
                        }`}
                      >
                        {stepBlockers.filter((b) => !b.resolved).length} معوّق
                      </span>
                    )}
                  </div>
                  <div className="text-[13.5px] font-bold leading-snug">{s.title}</div>
                  <div
                    className={`text-xs ${
                      isCurrent ? 'text-[#DCE8E2]' : 'text-[#6A7470]'
                    }`}
                  >
                    {s.subtitle}
                  </div>
                </div>
                <div className="shrink-0 mt-0.5">
                  {isStepDone ? (
                    <CheckCircle2 className="w-5 h-5 text-[#154230]" />
                  ) : (
                    <Icon className={`w-5 h-5 ${isCurrent ? 'text-white' : 'text-[#6A7470]'}`} />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split: Blockers & Alerts List (Right 8 Cols) + Final Closure Panel (Left 4 Cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Alerts & Blockers Section */}
        <div className="xl:col-span-8 rounded-[18px] bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden flex flex-col">
          {/* Advanced Filter Bar */}
          <div className="p-4 border-b border-[rgba(16,34,28,0.07)] flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#5D1E21]" />
              <h2 className="text-[14.5px] font-bold text-[#101111]">
                سجل التنبيهات ومعوقات الإقفال (Pre-Audit Exceptions)
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-[180px]">
                <Search className="w-3.5 h-3.5 text-[#6A7470] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  aria-label="بحث في تنبيهات التدقيق الليلي"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="بحث غرفة أو مرجع..."
                  className="w-full h-8 pr-8 pl-2.5 rounded-[10px] text-xs bg-[#F2F4F3] border border-[#CDD3D0] focus:border-[#154230] focus:bg-white focus:outline-none"
                />
              </div>

              <select
                aria-label="تصفية حسب الخطورة"
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value as 'all' | 'critical' | 'warning')}
                className="h-8 px-2.5 rounded-[10px] text-xs border border-[#CDD3D0] bg-white"
              >
                <option value="all">كل المستويات</option>
                <option value="critical">معوّق حرج</option>
                <option value="warning">تنبيه مراجعة</option>
              </select>

              <select
                aria-label="تصفية حسب حالة المعالجة"
                value={resolutionFilter}
                onChange={(e) =>
                  setResolutionFilter(e.target.value as 'all' | 'unresolved' | 'resolved')
                }
                className="h-8 px-2.5 rounded-[10px] text-xs border border-[#CDD3D0] bg-white"
              >
                <option value="all">الكل ({blockers.length})</option>
                <option value="unresolved">معلّق ({readiness.unresolvedCount})</option>
                <option value="resolved">تمت معالجته ({readiness.resolvedCount})</option>
              </select>

              <button
                type="button"
                onClick={() => {
                  setSeverityFilter('all');
                  setResolutionFilter('all');
                  setSearchQuery('');
                }}
                aria-label="إعادة تعيين فلاتر التدقيق"
                className="h-8 px-2.5 rounded-[10px] border border-[#CDD3D0] bg-white text-xs text-[#3A4440] hover:bg-[#F2F4F3] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="p-4 space-y-3">
            {filteredBlockers.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#6A7470]">
                لا توجد تنبيهات مطابقة لخيارات التصفية.
              </div>
            ) : (
              filteredBlockers.map((blocker) => (
                <div
                  key={blocker.id}
                  data-testid={`blocker-item-${blocker.id}`}
                  className={`p-3.5 rounded-[12px] border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                    blocker.resolved
                      ? 'bg-[#EAF1EE]/40 border-[#154230]/20'
                      : blocker.severity === 'critical'
                      ? 'bg-[#FBF6F6] border-[#E3D2D3]'
                      : 'bg-[#F7F1E6]/40 border-[#D2B887]'
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-bold font-mono px-2 py-0.5 rounded bg-white border border-[#CDD3D0] text-[#101111]">
                        الخطوة {blocker.step}
                      </span>
                      <span
                        dir="ltr"
                        className="text-[11px] font-mono font-semibold text-[#6A7470]"
                      >
                        {blocker.roomOrRef}
                      </span>
                      {blocker.amountSAR !== undefined && (
                        <span className="text-xs font-mono font-bold text-[#5D1E21] tabular-nums">
                          {formatSAR(blocker.amountSAR)}
                        </span>
                      )}
                    </div>
                    <h3 className="text-[14px] font-bold text-[#101111]">{blocker.title}</h3>
                    <p className="text-xs text-[#3A4440]">{blocker.description}</p>
                  </div>

                  <div className="shrink-0">
                    {blocker.resolved ? (
                      <span className="h-7 px-3 rounded-full bg-[#EAF1EE] text-[#154230] text-xs font-semibold inline-flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>تمت المعالجة</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={!canEdit || isClosed}
                        data-testid={`resolve-blocker-${blocker.id}`}
                        onClick={() => handleResolveBlocker(blocker)}
                        className="h-[34px] px-3.5 rounded-[10px] bg-[#154230] hover:bg-[#1B5640] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer whitespace-nowrap"
                      >
                        {blocker.resolutionLabel}
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Step 4: Final Closure Gate & Financial Summary Card */}
        <div className="xl:col-span-4 rounded-[18px] bg-white border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="border-b border-[rgba(16,34,28,0.06)] pb-3">
              <h2 className="text-[15px] font-bold text-[#101111]">
                إغلاق اليوم المالي وإصدار التقرير
              </h2>
              <p className="text-xs text-[#6A7470] mt-0.5">
                ملخص ترحيل الإيرادات والضرائب قبل تدوير تاريخ النظام
              </p>
            </div>

            <div className="space-y-2 text-[13px]">
              <div className="flex items-center justify-between">
                <span className="text-[#6A7470]">إيراد الغرف والأجنحة</span>
                <span className="font-mono font-bold text-[#101111] tabular-nums">
                  {formatSAR(summary?.roomRevenue ?? 301600)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#6A7470]">المطاعم وخدمة الغرف (F&B)</span>
                <span className="font-mono font-bold text-[#101111] tabular-nums">
                  {formatSAR(summary?.fbRevenue ?? 64200)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#6A7470]">خدمات إضافية وسبا</span>
                <span className="font-mono font-bold text-[#101111] tabular-nums">
                  {formatSAR(summary?.otherRevenue ?? 28900)}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[rgba(16,34,28,0.06)]">
                <span className="text-[#6A7470]">الضريبة المضافة والبلدية</span>
                <span className="font-mono font-bold text-[#154230] tabular-nums">
                  {formatSAR(summary?.totalTax ?? 59205)}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[rgba(16,34,28,0.06)]">
                <span className="font-bold text-[#101111]">صافي الإيراد الإجمالي</span>
                <span className="text-lg font-mono font-bold text-[#154230] tabular-nums">
                  {formatSAR(totalRevenue + (summary?.totalTax ?? 0))}
                </span>
              </div>
            </div>

            {/* Blocker Gate Alert */}
            {!isClosed && !readiness.canClose && (
              <div
                data-testid="night-audit-blocker-gate"
                className="p-3 rounded-[12px] bg-[#F5ECEC] border border-[#E3D2D3] text-xs text-[#5D1E21] space-y-1"
              >
                <div className="font-bold flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>الإغلاق محجوب لحين معالجة المعوقات</span>
                </div>
                <p className="leading-relaxed">
                  يوجد <strong>{readiness.unresolvedCount}</strong> معوقات لم تُعالج بعد في سجل
                  التنبيهات. يجب تسوية كافة الفواتير وحجوزات No-Show قبل إقفال اليوم المالي.
                </p>
              </div>
            )}

            {isClosed && (
              <div
                data-testid="night-audit-closed-banner"
                className="p-3.5 rounded-[12px] bg-[#EAF1EE] border border-[#154230]/25 text-xs text-[#154230] space-y-1"
              >
                <div className="font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>تم إغلاق اليوم المالي بنجاح</span>
                </div>
                <p>
                  المعتمد: <strong>{summary?.closedBy || currentRoleMeta.labelAr}</strong> · تم
                  إصدار تقرير Z-Audit وترحيل جميع قيود ZATCA Phase 2.
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={!canEdit || !readiness.canClose || isClosed || isProcessing}
            data-testid="close-night-audit-btn"
            onClick={handleCloseBusinessDay}
            className={`w-full h-11 px-4 rounded-[10px] text-[13.5px] font-bold flex items-center justify-center gap-2 transition-colors ${
              isClosed
                ? 'bg-[#EAF1EE] text-[#154230] border border-[#154230]/25 cursor-default'
                : !canEdit || !readiness.canClose
                ? 'bg-[#F2F4F3] text-[#98A19D] border border-[#CDD3D0] cursor-not-allowed'
                : 'bg-[#154230] hover:bg-[#1B5640] text-white cursor-pointer'
            }`}
          >
            {isClosed ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>تم إغلاق اليوم وإصدار التقرير</span>
              </>
            ) : !readiness.canClose ? (
              <>
                <Lock className="w-4 h-4" />
                <span>عالج {readiness.unresolvedCount} معوقات للإغلاق</span>
              </>
            ) : (
              <>
                <FileCheck2 className="w-4 h-4" />
                <span>{isProcessing ? 'جاري الإغلاق...' : 'إغلاق اليوم المالي وإصدار التقرير'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
