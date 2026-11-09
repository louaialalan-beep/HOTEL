import React, { useState } from 'react';
import {
  Users,
  Search,
  Download,
  Plus,
  SlidersHorizontal,
  ArrowRight,
  ShieldCheck,
  Crown,
  Heart,
  TrendingUp,
  Mail,
  Phone,
  FileText,
  Calendar,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import { formatSAR } from '../../utils/pmsCalculations';

interface GuestDirectoryArchiveViewProps {
  onBackToCommand: () => void;
  onSelectGuest?: (guestId: string) => void;
}

export const GuestDirectoryArchiveView: React.FC<GuestDirectoryArchiveViewProps> = ({
  onBackToCommand,
  onSelectGuest,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'vip' | 'in_house'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGuestId, setSelectedGuestId] = useState<string>('g-1');
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <div className="flex-1 overflow-y-auto p-5 space-y-4 select-none bg-[#F2F4F3]" style={{ direction: 'rtl' }}>
      {/* Top Banner matching screen_455106ac.png */}
      <div className="bg-white rounded-[18px] p-4 border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToCommand}
              className="w-8 h-8 rounded-[10px] border border-[#CDD3D0] hover:bg-[#F2F4F3] flex items-center justify-center text-[#3A4440] transition-colors"
              title="الرجوع لمركز العمليات"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#101111] text-white">
                UI-009
              </span>
              <h2 className="text-base font-bold text-[#101111]">
                دليل وأرشيف النزلاء 360° (Guest Directory &amp; Profiles Archive)
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => showToast('تم فتح نموذج إضافة ملف نزيل جديد.')}
              className="h-[34px] px-3 rounded-[10px] bg-[#154230] text-white hover:bg-[#1B5640] font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ إضافة ملف نزيل جديد</span>
            </button>
            <button
              type="button"
              onClick={() => showToast('تم تصدير سجل النزلاء المشفر (Audit CSV).')}
              className="h-[34px] px-3 rounded-[10px] bg-white border border-[#CDD3D0] text-[#101111] hover:bg-[#F2F4F3] font-medium flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#154230]" />
              <span>تصدير مشفر (Audit CSV)</span>
            </button>
            <button
              type="button"
              className="h-[34px] px-3 rounded-[10px] bg-white border border-[#CDD3D0] text-[#3A4440] hover:bg-[#F2F4F3] font-medium flex items-center gap-1.5 transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>تخصيص الأعمدة</span>
            </button>
          </div>
        </div>

        {/* 4 KPIs matching screenshot */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-[rgba(16,34,28,0.06)] text-xs">
          <div className="p-3 rounded-[12px] bg-[#F2F4F3] flex justify-between items-center">
            <div>
              <span className="text-[#6A7470] block">إجمالي النزلاء بالأرشيف</span>
              <span className="text-xl font-bold font-mono text-[#101111]">14,820</span>
              <span className="text-[10px] text-[#154230] font-semibold block">+184 نزيل جديد هذا الشهر</span>
            </div>
            <Users className="w-5 h-5 text-[#154230]" />
          </div>

          <div className="p-3 rounded-[12px] bg-[#F2F4F3] flex justify-between items-center">
            <div>
              <span className="text-[#6A7470] block">متوسط الإنفاق التراكمي (LTV)</span>
              <span className="text-xl font-bold font-mono text-[#101111]">18,450 SAR</span>
              <span className="text-[10px] text-[#A6824A] font-semibold block">الفئات الملكية: +112,000 SAR</span>
            </div>
            <TrendingUp className="w-5 h-5 text-[#A6824A]" />
          </div>

          <div className="p-3 rounded-[12px] bg-[#EAF1EE] border border-[#154230]/20 flex justify-between items-center">
            <div>
              <span className="text-[#154230] block">أعضاء Royal Crown (Black Tier)</span>
              <span className="text-xl font-bold font-mono text-[#154230]">520 عضو</span>
              <span className="text-[10px] text-[#154230] font-semibold block">18 في الفندق حالياً (VIP Protocol)</span>
            </div>
            <Crown className="w-5 h-5 text-[#A6824A]" />
          </div>

          <div className="p-3 rounded-[12px] bg-[#F2F4F3] flex justify-between items-center">
            <div>
              <span className="text-[#6A7470] block">معدل تكرار الزيارة (Repeat Rate)</span>
              <span className="text-xl font-bold font-mono text-[#101111]">42.8%</span>
              <span className="text-[10px] text-[#154230] font-semibold block">أعلى بـ 6.4% من معيار الرفاهية</span>
            </div>
            <Heart className="w-5 h-5 text-[#5D1E21]" />
          </div>
        </div>
      </div>

      {/* Main 2-Column: Profiles Archive Table (8 cols) & Profile 360 Card (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Table: Profiles Archive */}
        <div className="lg:col-span-8 bg-white rounded-[18px] p-5 border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(16,34,28,0.06)] pb-3">
            {/* Filter Tabs */}
            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => setActiveTab('all')}
                className={`px-3 py-1 rounded-[10px] transition-colors ${
                  activeTab === 'all'
                    ? 'bg-[#154230] text-white font-bold'
                    : 'bg-[#F2F4F3] text-[#3A4440] hover:bg-[#CDD3D0]'
                }`}
              >
                الكل المسجل (14,820)
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('vip')}
                className={`px-3 py-1 rounded-[10px] transition-colors ${
                  activeTab === 'vip'
                    ? 'bg-[#154230] text-white font-bold'
                    : 'bg-[#F2F4F3] text-[#3A4440] hover:bg-[#CDD3D0]'
                }`}
              >
                كبار الشخصيات VIP (340)
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('in_house')}
                className={`px-3 py-1 rounded-[10px] transition-colors ${
                  activeTab === 'in_house'
                    ? 'bg-[#154230] text-white font-bold'
                    : 'bg-[#F2F4F3] text-[#3A4440] hover:bg-[#CDD3D0]'
                }`}
              >
                مقيمون حالياً في المنتجع (18)
              </button>
            </div>

            {/* Quick Search */}
            <div className="relative text-xs">
              <Search className="w-3.5 h-3.5 text-[#6A7470] absolute right-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="بحث سريع برقم الهوية أو الاسم..."
                className="h-8 pr-8 pl-3 rounded-[8px] bg-[#F2F4F3] border border-[#CDD3D0] focus:outline-none focus:border-[#154230]"
              />
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right border-collapse">
              <thead>
                <tr className="h-10 bg-[#F2F4F3] text-[#6A7470] border-b border-[#CDD3D0] font-medium">
                  <th className="px-3">النزيل والصفة الرسمية</th>
                  <th className="px-3">رقم الوثيقة / الهوية</th>
                  <th className="px-3">فئة الولاء والرتبة</th>
                  <th className="px-3">الإقامات</th>
                  <th className="px-3">إجمالي الإنفاق (LTV)</th>
                  <th className="px-3">الاتصال المباشر</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(16,34,28,0.05)]">
                {/* Row 1: Prince Sultan */}
                <tr
                  onClick={() => setSelectedGuestId('g-1')}
                  className={`h-[54px] cursor-pointer transition-colors ${
                    selectedGuestId === 'g-1' ? 'bg-[#FAFCFB] font-semibold' : 'hover:bg-[#F9FAF9]'
                  }`}
                >
                  <td className="px-3">
                    <div className="font-bold text-[#101111] flex items-center gap-1.5">
                      <span>صاحب السمو الأمير سلطان بن عبد العزيز آل سعود</span>
                      <Crown className="w-3.5 h-3.5 text-[#A6824A]" />
                    </div>
                    <span className="text-[10.5px] text-[#6A7470]">Royal Protocol • ملف VIP رقم NX-00109#</span>
                  </td>
                  <td className="px-3 font-mono text-[#3A4440]">
                    <span>100****412</span>
                    <span className="text-[10px] text-[#154230] block">هوية ملكية موثقة (أبشر)</span>
                  </td>
                  <td className="px-3">
                    <span className="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-[#F7F1E6] text-[#6B5229] border border-[#D2B887]">
                      Royal Ambassador
                    </span>
                  </td>
                  <td className="px-3 font-mono text-[#101111]">18 إقامة</td>
                  <td className="px-3 font-mono font-bold text-[#154230]">348,000 SAR</td>
                  <td className="px-3 font-mono text-[#6A7470] text-[11px] text-left">
                    <span>+966 50 *** 9999</span>
                    <span className="block text-[10px]">office@royal-diwan.sa</span>
                  </td>
                </tr>

                {/* Row 2: Dr. Khalid Al Falih */}
                <tr
                  onClick={() => setSelectedGuestId('g-2')}
                  className={`h-[54px] cursor-pointer transition-colors ${
                    selectedGuestId === 'g-2' ? 'bg-[#FAFCFB] font-semibold' : 'hover:bg-[#F9FAF9]'
                  }`}
                >
                  <td className="px-3">
                    <div className="font-bold text-[#101111]">معالي د. خالد بن عبد العزيز الفالح</div>
                    <span className="text-[10.5px] text-[#6A7470]">وفد رسمي Aramco VIP • كود NX-00452#</span>
                  </td>
                  <td className="px-3 font-mono text-[#3A4440]">
                    <span>101****883</span>
                    <span className="text-[10px] text-[#154230] block">هوية وطنية سارية</span>
                  </td>
                  <td className="px-3">
                    <span className="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-[#EAF1EE] text-[#154230]">
                      Aramco VIP Tier 1
                    </span>
                  </td>
                  <td className="px-3 font-mono text-[#101111]">12 إقامة</td>
                  <td className="px-3 font-mono font-bold text-[#154230]">142,500 SAR</td>
                  <td className="px-3 font-mono text-[#6A7470] text-[11px] text-left">
                    <span>+966 55 *** 1212</span>
                    <span className="block text-[10px]">k.faleh@aramco-affiliates.sa</span>
                  </td>
                </tr>

                {/* Row 3: Baron Von Stein */}
                <tr
                  onClick={() => setSelectedGuestId('g-3')}
                  className={`h-[54px] cursor-pointer transition-colors ${
                    selectedGuestId === 'g-3' ? 'bg-[#FAFCFB] font-semibold' : 'hover:bg-[#F9FAF9]'
                  }`}
                >
                  <td className="px-3">
                    <div className="font-bold text-[#101111]">البارون فريدريك فون شتاين</div>
                    <span className="text-[10.5px] text-[#6A7470]">كبار الشخصيات الأوروبية • كود NX-00930#</span>
                  </td>
                  <td className="px-3 font-mono text-[#3A4440]">
                    <span>DE-98421</span>
                    <span className="text-[10px] text-[#154230] block">جواز سفر ألماني موثق</span>
                  </td>
                  <td className="px-3">
                    <span className="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-[#F7F1E6] text-[#6B5229] border border-[#D2B887]">
                      Grand Royal VIP
                    </span>
                  </td>
                  <td className="px-3 font-mono text-[#101111]">8 إقامات</td>
                  <td className="px-3 font-mono font-bold text-[#154230]">114,800 SAR</td>
                  <td className="px-3 font-mono text-[#6A7470] text-[11px] text-left">
                    <span>+49 171 883 9920</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Card (4 cols): Profile 360° Comprehensive Card matching screenshot */}
        <div className="lg:col-span-4 bg-white rounded-[18px] p-5 border border-[rgba(16,34,28,0.07)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] space-y-4">
          <div className="flex items-center justify-between border-b border-[rgba(16,34,28,0.06)] pb-3">
            <h3 className="text-sm font-bold text-[#101111]">
              معاينة الملف الشامل 360°
            </h3>
            <span className="text-xs px-2 py-0.5 rounded bg-[#EAF1EE] text-[#154230] font-semibold">
              مقيم نشط الآن
            </span>
          </div>

          {/* Profile Header */}
          <div className="p-3.5 rounded-[12px] bg-[#10221C] text-white space-y-2">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] text-[#A6824A] font-semibold block">
                  Royal Ambassador • Black Tier
                </span>
                <h4 className="text-sm font-bold text-white mt-0.5">
                  صاحب السمو الأمير سلطان بن عبد العزيز آل سعود
                </h4>
                <span className="text-[10.5px] text-[#CDD3D0] block">
                  نزيل دائم (18 زيارة) • المعرف: NX-00109#
                </span>
              </div>
              <Crown className="w-5 h-5 text-[#A6824A]" />
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[rgba(255,255,255,0.08)] text-xs">
              <div>
                <span className="text-[10px] text-[#98A19D] block">الإنفاق التراكمي:</span>
                <span className="font-bold font-mono text-[#A6824A]">SAR 348,000</span>
              </div>
              <div>
                <span className="text-[10px] text-[#98A19D] block">الإقامة الحالية:</span>
                <span className="font-bold text-white">الجناح الملكي 1801</span>
              </div>
            </div>
          </div>

          {/* Stay Specs */}
          <div className="space-y-1.5 text-xs">
            <span className="text-[11px] font-semibold text-[#6A7470] block">
              التفضيلات الشخصية والبيئية (Stay Specs):
            </span>
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2 rounded-[8px] bg-[#F2F4F3] border border-[#CDD3D0]">
                <span className="text-[10px] text-[#6A7470] block">نوع الوسائد</span>
                <span className="font-semibold text-[#101111]">ريش طبيعي 100%</span>
              </div>
              <div className="p-2 rounded-[8px] bg-[#F2F4F3] border border-[#CDD3D0]">
                <span className="text-[10px] text-[#6A7470] block">الحرارة المفضلة</span>
                <span className="font-semibold text-[#101111]">21.0°C مستمرة</span>
              </div>
              <div className="p-2 rounded-[8px] bg-[#F2F4F3] border border-[#CDD3D0]">
                <span className="text-[10px] text-[#6A7470] block">الطابق المفضل</span>
                <span className="font-semibold text-[#101111]">الطابق 18 أو بنتهاوس</span>
              </div>
              <div className="p-2 rounded-[8px] bg-[#F2F4F3] border border-[#CDD3D0]">
                <span className="text-[10px] text-[#6A7470] block">المشروب الترحيبي</span>
                <span className="font-semibold text-[#101111]">شاي أزرق معتق</span>
              </div>
            </div>
          </div>

          {/* Dietary Alerts */}
          <div className="p-3 rounded-[12px] bg-[#F5ECEC] border border-[#E3D2D3] text-xs text-[#5D1E21] space-y-1">
            <div className="flex items-center gap-1.5 font-bold">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>تنبيهات الغذاء والحساسية (Dietary Alerts)</span>
            </div>
            <ul className="text-[11px] list-disc list-inside space-y-0.5 text-[#3A4440]">
              <li>نظام غذائي كيتوني خاص (Low Carb)</li>
              <li>خالي تماماً من الفول السوداني (حساسية متوسطة)</li>
              <li>اللحوم العضوية المعتمدة فقط، مياه قلوية 8.5 pH حصراً (مبلغ للمطبخ)</li>
            </ul>
          </div>

          {/* Past Stays History */}
          <div className="space-y-1.5 text-xs">
            <span className="text-[11px] font-semibold text-[#6A7470] block">
              سجل آخر الإقامات السابقة:
            </span>
            <div className="p-2.5 rounded-[10px] bg-[#F2F4F3] flex justify-between items-center">
              <div>
                <span className="font-bold text-[#101111] block">14 أغسطس 2024 - 21 أغسطس 2024</span>
                <span className="text-[10px] text-[#6A7470]">جناح ملكي 1801 • 7 ليالٍ</span>
              </div>
              <span className="font-bold font-mono text-[#154230]">114,200 SAR</span>
            </div>
            <div className="p-2.5 rounded-[10px] bg-[#F2F4F3] flex justify-between items-center">
              <div>
                <span className="font-bold text-[#101111] block">02 مايو 2024 - 08 مايو 2024</span>
                <span className="text-[10px] text-[#6A7470]">فيلا القصر الرئاسي • 6 ليالٍ</span>
              </div>
              <span className="font-bold font-mono text-[#154230]">98,000 SAR</span>
            </div>
          </div>

          {/* Security Protocol */}
          <div className="p-3 rounded-[12px] bg-[#F7F1E6] border border-[#D2B887] text-xs text-[#6B5229] space-y-1">
            <div className="flex items-center gap-1.5 font-bold">
              <ShieldCheck className="w-3.5 h-3.5 text-[#A6824A]" />
              <span>بروتوكول السرية والحراسة الملكية</span>
            </div>
            <p className="text-[10.5px] leading-relaxed">
              يُمنع التصوير نهائياً في ممرات الطابق 18، المصعد رقم 4 محجوز للموكب الخاص، التنسيق المباشر مع الحرس الملكي عبر الملازم أول مشعل.
            </p>
          </div>

          {/* Full CRM Profile CTA */}
          <button
            type="button"
            onClick={() => showToast('تم فتح ملف النزيل التاريخي الكامل في CRM.')}
            className="w-full h-10 rounded-[10px] bg-[#154230] hover:bg-[#1B5640] text-white font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>فتح الملف التاريخي الكامل (Full Folio &amp; CRM)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
