import React from 'react';
import { Lock, ArrowRight, ShieldAlert } from 'lucide-react';
import { useTenantAndFlags } from '../../context/TenantAndFlagsContext';

interface AccessDeniedGuardProps {
  screenCode: string;
  screenTitle: string;
  requiredRolesHint: string;
  onBackToCommand: () => void;
}

export const AccessDeniedGuard: React.FC<AccessDeniedGuardProps> = ({
  screenCode,
  screenTitle,
  requiredRolesHint,
  onBackToCommand,
}) => {
  const { currentRoleMeta, activeTenant } = useTenantAndFlags();

  return (
    <div
      className="flex-1 overflow-y-auto p-6 bg-[#F8F9FA] flex items-center justify-center select-none"
      style={{ direction: 'rtl' }}
      data-testid="rbac-access-denied"
    >
      <div className="max-w-lg w-full rounded-[18px] bg-white border border-[#E3D2D3] shadow-[0_2px_8px_rgba(0,0,0,0.04)] p-6 space-y-5 text-right">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-[#F5ECEC] border border-[#E3D2D3] text-[#5D1E21] flex items-center justify-center shrink-0">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold font-mono px-2 py-0.5 rounded-[8px] bg-[#5D1E21] text-white">
                {screenCode}
              </span>
              <span className="text-xs font-semibold text-[#5D1E21]">وصول محجوب (RBAC)</span>
            </div>
            <h1 className="text-lg font-bold text-[#101111]">
              لا تملك صلاحية الدخول إلى {screenTitle}
            </h1>
          </div>
        </div>

        <div className="rounded-[12px] bg-[#F5ECEC]/70 border border-[#E3D2D3] p-3.5 space-y-1.5 text-[13px] text-[#5D1E21]">
          <div className="flex items-center gap-2 font-semibold">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>
              الدور النشط حالياً: {currentRoleMeta.labelAr} ({currentRoleMeta.labelEn})
            </span>
          </div>
          <p className="text-xs text-[#3A4440] leading-relaxed">
            سياسة صلاحيات فرع <strong>{activeTenant.propertyName}</strong> تحصر هذه الشاشة في:{' '}
            <strong>{requiredRolesHint}</strong>. يمكنك تبديل الدور التشغيلي من الترويسة أو طلب تعديل
            مصفوفة الصلاحيات من مدير النظام.
          </p>
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onBackToCommand}
            className="h-[34px] px-4 rounded-[10px] text-[13px] font-semibold bg-[#154230] text-white hover:bg-[#1B5640] flex items-center gap-2 transition-colors cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة إلى مركز العمليات</span>
          </button>
        </div>
      </div>
    </div>
  );
};
