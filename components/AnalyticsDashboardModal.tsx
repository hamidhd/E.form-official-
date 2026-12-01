'use client';

import React, { useState, useMemo } from 'react';
import {
  BarChart3,
  PieChart as PieIcon,
  TrendingUp,
  Activity,
  HeartPulse,
  Ear,
  Users,
  Building2,
  Calendar,
  Filter,
  Download,
  Printer,
  X,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Stethoscope,
  ShieldCheck,
  FileSpreadsheet,
  ArrowUpRight,
  Info,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  AreaChart,
  Area,
} from 'recharts';
import { PersonnelArchiveRecord, FitnessStatusType } from '@/lib/archiveStore';

interface AnalyticsDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  records: PersonnelArchiveRecord[];
}

const SHAMSI_MONTHS = [
  { code: '01', name: 'فروردین' },
  { code: '02', name: 'اردیبهشت' },
  { code: '03', name: 'خرداد' },
  { code: '04', name: 'تیر' },
  { code: '05', name: 'مرداد' },
  { code: '06', name: 'شهریور' },
  { code: '07', name: 'مهر' },
  { code: '08', name: 'آبان' },
  { code: '09', name: 'آذر' },
  { code: '10', name: 'دی' },
  { code: '11', name: 'بهمن' },
  { code: '12', name: 'اسفند' },
];

const FITNESS_COLORS: Record<string, string> = {
  fit: '#10b981', // Emerald green
  conditional: '#f59e0b', // Amber/orange
  referral: '#3b82f6', // Blue
  unfit: '#ef4444', // Red
};

const FITNESS_TITLES: Record<string, string> = {
  fit: 'بلامانع (سالم)',
  conditional: 'مشروط (کنترل/حفاظت فردی)',
  referral: 'ارجاع به متخصص/پاراکلینیک',
  unfit: 'عدم تناسب در شغل فعلی',
};

export const AnalyticsDashboardModal: React.FC<AnalyticsDashboardModalProps> = ({
  isOpen,
  onClose,
  records,
}) => {
  // Filters
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [selectedDept, setSelectedDept] = useState<string>('all');
  const [selectedExamType, setSelectedExamType] = useState<string>('all');

  // Extract unique available years and departments from records
  const availableYears = useMemo(() => {
    const yearsSet = new Set<string>();
    records.forEach(r => {
      const parts = (r.examDate || '').split('/');
      if (parts[0] && parts[0].length === 4) {
        yearsSet.add(parts[0]);
      }
    });
    return Array.from(yearsSet).sort((a, b) => b.localeCompare(a));
  }, [records]);

  const availableDepts = useMemo(() => {
    const deptSet = new Set<string>();
    records.forEach(r => {
      if (r.dept) deptSet.add(r.dept);
    });
    return Array.from(deptSet).sort();
  }, [records]);

  // Filtered records
  const filteredRecords = useMemo(() => {
    return records.filter(r => {
      const year = (r.examDate || '').split('/')[0];
      if (selectedYear !== 'all' && year !== selectedYear) return false;
      if (selectedDept !== 'all' && r.dept !== selectedDept) return false;
      if (selectedExamType !== 'all' && r.examType !== selectedExamType) return false;
      return true;
    });
  }, [records, selectedYear, selectedDept, selectedExamType]);

  // 1. KPI Calculations
  const kpis = useMemo(() => {
    const total = filteredRecords.length;
    let fitCount = 0;
    let conditionalCount = 0;
    let referralCount = 0;
    let unfitCount = 0;
    let nihlCount = 0;
    let highBpCount = 0;
    let overweightCount = 0;

    filteredRecords.forEach(r => {
      const status = r.summary?.fitnessStatus || 'fit';
      if (status === 'fit') fitCount++;
      else if (status === 'conditional') conditionalCount++;
      else if (status === 'referral') referralCount++;
      else if (status === 'unfit') unfitCount++;

      // Hearing
      if (r.summary?.hearingStatus?.hasNoiseLoss) {
        nihlCount++;
      }

      // Blood pressure (e.g. "140/90")
      const bp = r.summary?.bloodPressure || '';
      const systolic = parseInt(bp.split('/')[0] || '120', 10);
      const diastolic = parseInt(bp.split('/')[1] || '80', 10);
      if (systolic >= 140 || diastolic >= 90) {
        highBpCount++;
      }

      // BMI
      const bmi = parseFloat(r.summary?.bmi || '24.2');
      if (bmi >= 25.0) {
        overweightCount++;
      }
    });

    const fitRate = total > 0 ? Math.round((fitCount / total) * 100) : 0;
    const nihlRate = total > 0 ? Math.round((nihlCount / total) * 100) : 0;
    const highBpRate = total > 0 ? Math.round((highBpCount / total) * 100) : 0;

    return {
      total,
      fitCount,
      conditionalCount,
      referralCount,
      unfitCount,
      nihlCount,
      highBpCount,
      overweightCount,
      fitRate,
      nihlRate,
      highBpRate,
    };
  }, [filteredRecords]);

  // 2. Monthly Examination Distribution
  const monthlyData = useMemo(() => {
    const monthCounts: Record<string, { count: number; fit: number; conditional: number; other: number }> = {};
    SHAMSI_MONTHS.forEach(m => {
      monthCounts[m.code] = { count: 0, fit: 0, conditional: 0, other: 0 };
    });

    filteredRecords.forEach(r => {
      const parts = (r.examDate || '').split('/');
      const mCode = parts[1];
      if (mCode && monthCounts[mCode]) {
        monthCounts[mCode].count++;
        const st = r.summary?.fitnessStatus || 'fit';
        if (st === 'fit') monthCounts[mCode].fit++;
        else if (st === 'conditional') monthCounts[mCode].conditional++;
        else monthCounts[mCode].other++;
      }
    });

    return SHAMSI_MONTHS.map(m => ({
      monthName: m.name,
      monthCode: m.code,
      totalExams: monthCounts[m.code].count,
      fit: monthCounts[m.code].fit,
      conditional: monthCounts[m.code].conditional,
      other: monthCounts[m.code].other,
    }));
  }, [filteredRecords]);

  // 3. Fitness Status Distribution (Pie Data)
  const fitnessPieData = useMemo(() => {
    return [
      { name: 'بلامانع (سالم)', value: kpis.fitCount, key: 'fit', color: FITNESS_COLORS.fit },
      { name: 'مشروط', value: kpis.conditionalCount, key: 'conditional', color: FITNESS_COLORS.conditional },
      { name: 'ارجاع تخصصی', value: kpis.referralCount, key: 'referral', color: FITNESS_COLORS.referral },
      { name: 'عدم تناسب', value: kpis.unfitCount, key: 'unfit', color: FITNESS_COLORS.unfit },
    ].filter(item => item.value > 0);
  }, [kpis]);

  // 4. Department Comparison Data
  const departmentData = useMemo(() => {
    const deptMap: Record<string, { dept: string; total: number; fit: number; conditional: number; referralOrUnfit: number }> = {};

    filteredRecords.forEach(r => {
      const d = r.dept || 'سایر';
      if (!deptMap[d]) {
        deptMap[d] = { dept: d, total: 0, fit: 0, conditional: 0, referralOrUnfit: 0 };
      }
      deptMap[d].total++;
      const st = r.summary?.fitnessStatus || 'fit';
      if (st === 'fit') deptMap[d].fit++;
      else if (st === 'conditional') deptMap[d].conditional++;
      else deptMap[d].referralOrUnfit++;
    });

    return Object.values(deptMap)
      .sort((a, b) => b.total - a.total)
      .slice(0, 10); // top 10 departments
  }, [filteredRecords]);

  // 5. Health Screening Indicators (Hearing, BP, BMI)
  const healthScreeningData = useMemo(() => {
    let normalHearing = 0;
    let nihlHearing = 0;
    let otherHearingLoss = 0;

    let normalBp = 0;
    let preBp = 0;
    let highBp = 0;

    let normalBmi = 0;
    let overBmi = 0;
    let obeseBmi = 0;

    filteredRecords.forEach(r => {
      // Hearing
      if (r.summary?.hearingStatus?.hasNoiseLoss) {
        nihlHearing++;
      } else if (
        (r.summary?.hearingStatus?.rightPta && r.summary.hearingStatus.rightPta > 25) ||
        (r.summary?.hearingStatus?.leftPta && r.summary.hearingStatus.leftPta > 25)
      ) {
        otherHearingLoss++;
      } else {
        normalHearing++;
      }

      // BP
      const bp = r.summary?.bloodPressure || '';
      const systolic = parseInt(bp.split('/')[0] || '120', 10);
      const diastolic = parseInt(bp.split('/')[1] || '80', 10);
      if (systolic < 120 && diastolic < 80) normalBp++;
      else if (systolic < 140 && diastolic < 90) preBp++;
      else highBp++;

      // BMI
      const bmi = parseFloat(r.summary?.bmi || '24.2');
      if (bmi < 25.0) normalBmi++;
      else if (bmi < 30.0) overBmi++;
      else obeseBmi++;
    });

    return {
      hearing: [
        { label: 'شنوایی طبیعی', count: normalHearing, color: '#10b981' },
        { label: 'افت صوتی (NIHL)', count: nihlHearing, color: '#f59e0b' },
        { label: 'سایر افت‌ها', count: otherHearingLoss, color: '#6366f1' },
      ],
      bp: [
        { label: 'طبیعی (<120/80)', count: normalBp, color: '#10b981' },
        { label: 'پیش‌فشارخون', count: preBp, color: '#f59e0b' },
        { label: 'فشارخون بالا', count: highBp, color: '#ef4444' },
      ],
      bmi: [
        { label: 'وزن نرمال', count: normalBmi, color: '#10b981' },
        { label: 'اضافه وزن', count: overBmi, color: '#f59e0b' },
        { label: 'چاقی', count: obeseBmi, color: '#ef4444' },
      ],
    };
  }, [filteredRecords]);

  // Export summary as CSV
  const handleExportCSV = () => {
    const headers = ['کد پرسنلی', 'نام و نام خانوادگی', 'کد ملی', 'واحد', 'عنوان شغل', 'تاریخ معاینه', 'نظریه نهایی', 'فشار خون', 'BMI', 'وضعیت شنوایی'];
    const rows = filteredRecords.map(r => [
      `"${r.personCode}"`,
      `"${r.personName}"`,
      `"${r.nationalId}"`,
      `"${r.dept}"`,
      `"${r.jobtitle}"`,
      `"${r.examDate}"`,
      `"${FITNESS_TITLES[r.summary?.fitnessStatus || 'fit']}"`,
      `"${r.summary?.bloodPressure || '-'}"`,
      `"${r.summary?.bmi || '-'}"`,
      `"${r.summary?.hearingStatus?.label || '-'}"`,
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `DanialSteel_Health_Analytics_${selectedYear}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-6xl max-h-[94vh] flex flex-col overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/80 gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900 leading-tight">
                  داشبورد تحلیلی و نمودارهای آماری سلامت شاغلین
                </h2>
                <span className="text-xs text-blue-700 bg-blue-50 px-2 py-0.5 rounded font-medium border border-blue-200">
                  دانیال استیل • ویژه مدیران و طب کار
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                پایش روند ماهانه معاینات، توزیع نتایج تناسب شغلی و غربالگری ریسک‌های سلامت کارگاهی
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-medium shadow-2xs transition-colors cursor-pointer"
              title="خروجی اکسل و CSV از داده‌های آماری فیلترشده"
            >
              <Download className="w-3.5 h-3.5 text-slate-600" />
              <span>خروجی CSV</span>
            </button>

            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-medium shadow-2xs transition-colors cursor-pointer"
              title="چاپ گزارش آماری برای کمیته حفاظت فنی و بهداشت کار"
            >
              <Printer className="w-3.5 h-3.5 text-blue-600" />
              <span>چاپ گزارش</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
              title="بستن پنجره"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Filters Bar */}
        <div className="px-5 py-3 border-b border-slate-200 bg-white flex items-center justify-between gap-3 flex-wrap text-xs">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-1.5 text-slate-600 font-semibold">
              <Filter className="w-3.5 h-3.5 text-blue-600" />
              <span>فیلترهای تحلیلی:</span>
            </div>

            {/* Year Filter */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
              <span className="text-[10px] text-slate-500 px-1 font-medium">سال:</span>
              <button
                onClick={() => setSelectedYear('all')}
                className={`px-2 py-0.5 rounded font-medium transition-colors cursor-pointer ${
                  selectedYear === 'all'
                    ? 'bg-white text-blue-700 shadow-2xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                همه
              </button>
              {availableYears.map(yr => (
                <button
                  key={yr}
                  onClick={() => setSelectedYear(yr)}
                  className={`px-2 py-0.5 rounded font-medium transition-colors cursor-pointer ${
                    selectedYear === yr
                      ? 'bg-white text-blue-700 shadow-2xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>

            {/* Department Filter */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
              <span className="text-[10px] text-slate-500 px-1 font-medium">واحد:</span>
              <select
                value={selectedDept}
                onChange={e => setSelectedDept(e.target.value)}
                className="bg-white border border-slate-200 rounded px-2 py-0.5 text-xs text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-blue-500 cursor-pointer"
              >
                <option value="all">همه واحدها ({availableDepts.length})</option>
                {availableDepts.map(d => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            {/* Exam Type Filter */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
              <span className="text-[10px] text-slate-500 px-1 font-medium">نوع معاینه:</span>
              <select
                value={selectedExamType}
                onChange={e => setSelectedExamType(e.target.value)}
                className="bg-white border border-slate-200 rounded px-2 py-0.5 text-xs text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-blue-500 cursor-pointer"
              >
                <option value="all">همه انواع</option>
                <option value="periodic">معاینات دوره‌ای سالانه</option>
                <option value="initial">بدو استخدام</option>
                <option value="special">اختصاصی / بازگشت به کار</option>
              </select>
            </div>
          </div>

          <div className="text-slate-500 font-medium">
            نمایش <span className="font-bold text-blue-600">{filteredRecords.length}</span> پرونده از مجموع {records.length} رکورد
          </div>
        </div>

        {/* Scrollable Dashboard Body */}
        <div className="p-5 overflow-y-auto space-y-6 flex-1 bg-slate-50/50">
          
          {/* Top KPI Stat Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {/* Total */}
            <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-2xs">
              <div className="flex items-center justify-between text-slate-500 mb-1">
                <span className="text-xs font-medium">کل معاینات</span>
                <Users className="w-4 h-4 text-blue-600" />
              </div>
              <div className="text-xl font-bold text-slate-900">{kpis.total}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">شاغل معاینه‌شده</div>
            </div>

            {/* Fit Rate */}
            <div className="bg-white rounded-xl border border-emerald-200 p-3 shadow-2xs bg-emerald-50/20">
              <div className="flex items-center justify-between text-emerald-700 mb-1">
                <span className="text-xs font-bold">بلامانع (سالم)</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-xl font-bold text-emerald-700">
                {kpis.fitCount} <span className="text-xs font-normal">({kpis.fitRate}%)</span>
              </div>
              <div className="text-[11px] text-emerald-600 mt-0.5">تناسب کامل شغلی</div>
            </div>

            {/* Conditional */}
            <div className="bg-white rounded-xl border border-amber-200 p-3 shadow-2xs bg-amber-50/20">
              <div className="flex items-center justify-between text-amber-700 mb-1">
                <span className="text-xs font-bold">مشروط</span>
                <AlertTriangle className="w-4 h-4 text-amber-600" />
              </div>
              <div className="text-xl font-bold text-amber-700">
                {kpis.conditionalCount}
              </div>
              <div className="text-[11px] text-amber-600 mt-0.5">نیاز به تمهیدات PPE / ارگونومی</div>
            </div>

            {/* Referral & Unfit */}
            <div className="bg-white rounded-xl border border-rose-200 p-3 shadow-2xs bg-rose-50/20">
              <div className="flex items-center justify-between text-rose-700 mb-1">
                <span className="text-xs font-bold">ارجاع / عدم تناسب</span>
                <AlertCircle className="w-4 h-4 text-rose-600" />
              </div>
              <div className="text-xl font-bold text-rose-700">
                {kpis.referralCount + kpis.unfitCount}
              </div>
              <div className="text-[11px] text-rose-600 mt-0.5">
                {kpis.referralCount} ارجاع • {kpis.unfitCount} عدم تناسب
              </div>
            </div>

            {/* Hearing Loss (NIHL) */}
            <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-2xs">
              <div className="flex items-center justify-between text-slate-500 mb-1">
                <span className="text-xs font-medium">ریسک صوت (NIHL)</span>
                <Ear className="w-4 h-4 text-purple-600" />
              </div>
              <div className="text-xl font-bold text-slate-900">
                {kpis.nihlCount} <span className="text-xs font-normal text-slate-500">({kpis.nihlRate}%)</span>
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">افت شنوایی فرکانس ۴۰۰۰Hz</div>
            </div>

            {/* High BP Risk */}
            <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-2xs">
              <div className="flex items-center justify-between text-slate-500 mb-1">
                <span className="text-xs font-medium">پرفشاری خون</span>
                <HeartPulse className="w-4 h-4 text-red-600" />
              </div>
              <div className="text-xl font-bold text-slate-900">
                {kpis.highBpCount} <span className="text-xs font-normal text-slate-500">({kpis.highBpRate}%)</span>
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">فشار خون ≥140/90</div>
            </div>
          </div>

          {/* Row 1: Monthly Examinations Chart & Fitness Distribution Pie */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            
            {/* Monthly Exam Trends (2 Columns) */}
            <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-4 shadow-2xs flex flex-col">
              <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-2.5">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      روند ماهانه انجام معاینات سلامت شغلی
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      توزیع تعداد معاینات در طول ۱۲ ماه سال شمسی
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-600 font-medium">
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-xs bg-blue-600 inline-block" />
                    کل معاینات
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500 inline-block" />
                    بلامانع
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-xs bg-amber-500 inline-block" />
                    مشروط
                  </span>
                </div>
              </div>

              <div className="w-full h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis
                      dataKey="monthName"
                      tick={{ fill: '#64748b', fontSize: 11 }}
                      interval={0}
                      angle={-25}
                      textAnchor="end"
                    />
                    <YAxis tick={{ fill: '#64748b', fontSize: 11 }} allowDecimals={false} />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="bg-slate-900 text-white text-xs rounded-lg p-2.5 shadow-lg border border-slate-700 min-w-[140px]">
                              <p className="font-bold border-b border-slate-700 pb-1 mb-1 text-blue-300">
                                ماه {label}
                              </p>
                              <p className="flex justify-between py-0.5">
                                <span>کل پرونده‌ها:</span>
                                <span className="font-bold">{data.totalExams} نفر</span>
                              </p>
                              <p className="flex justify-between py-0.5 text-emerald-400">
                                <span>بلامانع:</span>
                                <span className="font-bold">{data.fit}</span>
                              </p>
                              <p className="flex justify-between py-0.5 text-amber-400">
                                <span>مشروط:</span>
                                <span className="font-bold">{data.conditional}</span>
                              </p>
                              {data.other > 0 && (
                                <p className="flex justify-between py-0.5 text-rose-400">
                                  <span>ارجاع/عدم تناسب:</span>
                                  <span className="font-bold">{data.other}</span>
                                </p>
                              )}
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar dataKey="fit" name="بلامانع" stackId="a" fill="#10b981" radius={[0, 0, 0, 0]} />
                    <Bar dataKey="conditional" name="مشروط" stackId="a" fill="#f59e0b" radius={[0, 0, 0, 0]} />
                    <Bar dataKey="other" name="سایر" stackId="a" fill="#ef4444" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Fitness for Work Distribution Donut Chart (1 Column) */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs flex flex-col">
              <div className="flex items-center gap-2 mb-2 border-b border-slate-100 pb-2.5">
                <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                  <PieIcon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    توزیع نتایج تناسب شغلی شاغلین
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    سهم درصدی سلامت و شرایط کاری
                  </p>
                </div>
              </div>

              <div className="w-full h-56 flex items-center justify-center relative">
                {fitnessPieData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={fitnessPieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={85}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {fitnessPieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            const entry = payload[0];
                            const percent = kpis.total > 0 ? Math.round(((entry.value as number) / kpis.total) * 100) : 0;
                            return (
                              <div className="bg-slate-900 text-white text-xs rounded-lg p-2 shadow-lg border border-slate-700">
                                <p className="font-bold text-slate-200">{entry.name}</p>
                                <p className="mt-1">
                                  <span className="font-bold text-blue-400">{entry.value}</span> نفر ({percent}٪)
                                </p>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-xs text-slate-400">اطلاعاتی یافت نشد</div>
                )}
                {/* Center text in donut */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-xl font-bold text-slate-800">{kpis.fitRate}%</span>
                  <span className="text-[10px] text-slate-500">نرخ سلامت</span>
                </div>
              </div>

              {/* Custom Legend */}
              <div className="space-y-1.5 text-xs pt-2 border-t border-slate-100">
                {fitnessPieData.map(item => {
                  const pct = kpis.total > 0 ? Math.round((item.value / kpis.total) * 100) : 0;
                  return (
                    <div key={item.key} className="flex items-center justify-between text-slate-700">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="text-[11px] font-medium">{item.name}</span>
                      </div>
                      <div className="font-mono text-[11px] font-semibold text-slate-900">
                        {item.value} نفر <span className="text-slate-400 font-normal">({pct}%)</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Row 2: Department Health Comparison & Risk Factors */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            
            {/* Department Breakdown BarChart */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs flex flex-col">
              <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-2.5">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      مقایسه وضعیت سلامت بر اساس واحدهای کارخانه
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      واحدهای با بیشترین تعداد شاغلین و تفکیک سلامت شغلی
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-600 font-medium">
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500 inline-block" />
                    بلامانع
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-xs bg-amber-500 inline-block" />
                    مشروط / پیگیری
                  </span>
                </div>
              </div>

              <div className="w-full h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={departmentData}
                    layout="vertical"
                    margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                    <XAxis type="number" tick={{ fill: '#64748b', fontSize: 11 }} allowDecimals={false} />
                    <YAxis
                      dataKey="dept"
                      type="category"
                      width={100}
                      tick={{ fill: '#334155', fontSize: 11, fontWeight: 500 }}
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const item = payload[0].payload;
                          return (
                            <div className="bg-slate-900 text-white text-xs rounded-lg p-2.5 shadow-lg border border-slate-700 min-w-[150px]">
                              <p className="font-bold border-b border-slate-700 pb-1 mb-1 text-indigo-300">
                                واحد: {item.dept}
                              </p>
                              <p className="flex justify-between py-0.5">
                                <span>کل معاینه‌شدگان:</span>
                                <span className="font-bold">{item.total} نفر</span>
                              </p>
                              <p className="flex justify-between py-0.5 text-emerald-400">
                                <span>بلامانع:</span>
                                <span className="font-bold">{item.fit} نفر</span>
                              </p>
                              <p className="flex justify-between py-0.5 text-amber-400">
                                <span>مشروط / ارجاع:</span>
                                <span className="font-bold">{item.conditional + item.referralOrUnfit} نفر</span>
                              </p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar dataKey="fit" name="بلامانع" stackId="a" fill="#10b981" radius={[0, 0, 0, 0]} />
                    <Bar dataKey="conditional" name="مشروط" stackId="a" fill="#f59e0b" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Health Risk Screening Indicators */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-2.5">
                  <div className="w-7 h-7 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
                    <Activity className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      غربالگری شاخص‌های بیولوژیک و عوامل خطرزا
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      پایش صوت، فشار خون و شاخص توده بدنی (BMI)
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  {/* Hearing screening */}
                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="font-bold text-slate-800 flex items-center gap-1.5">
                        <Ear className="w-3.5 h-3.5 text-purple-600" />
                        وضعیت سلامت شنوایی (Audiometry)
                      </span>
                      <span className="text-[11px] text-slate-500 font-medium">
                        {kpis.nihlCount} مورد افت ناشی از صوت
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center text-xs">
                      {healthScreeningData.hearing.map((item, idx) => (
                        <div key={idx} className="bg-white rounded-lg p-2 border border-slate-200">
                          <div className="text-sm font-bold" style={{ color: item.color }}>
                            {item.count} نفر
                          </div>
                          <div className="text-[10px] text-slate-500 mt-0.5">{item.label}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Blood pressure screening */}
                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="font-bold text-slate-800 flex items-center gap-1.5">
                        <HeartPulse className="w-3.5 h-3.5 text-rose-600" />
                        غربالگری فشار خون (Blood Pressure)
                      </span>
                      <span className="text-[11px] text-slate-500 font-medium">
                        {kpis.highBpCount} مورد پرفشاری
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center text-xs">
                      {healthScreeningData.bp.map((item, idx) => (
                        <div key={idx} className="bg-white rounded-lg p-2 border border-slate-200">
                          <div className="text-sm font-bold" style={{ color: item.color }}>
                            {item.count} نفر
                          </div>
                          <div className="text-[10px] text-slate-500 mt-0.5">{item.label}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* BMI screening */}
                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="font-bold text-slate-800 flex items-center gap-1.5">
                        <Stethoscope className="w-3.5 h-3.5 text-emerald-600" />
                        شاخص توده بدنی (BMI شاغلین)
                      </span>
                      <span className="text-[11px] text-slate-500 font-medium">
                        {kpis.overweightCount} مورد اضافه وزن / چاقی
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center text-xs">
                      {healthScreeningData.bmi.map((item, idx) => (
                        <div key={idx} className="bg-white rounded-lg p-2 border border-slate-200">
                          <div className="text-sm font-bold" style={{ color: item.color }}>
                            {item.count} نفر
                          </div>
                          <div className="text-[10px] text-slate-500 mt-0.5">{item.label}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Health Guidance Note */}
              <div className="mt-4 p-2.5 bg-blue-50 border border-blue-200 rounded-lg flex items-start gap-2 text-[11px] text-blue-900">
                <Info className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                <span>
                  <strong>توصیه مداخله‌ای طب کار:</strong> برای پرسنل دارای افت شنوایی فرکانس ۴۰۰۰Hz در واحدهای پرسکاری و برشکاری، الزام استفاده از گوشی ایرماف/ایرپلاگ استاندارد و ادیومتری مجدد ظرف ۶ ماه الزامی است.
                </span>
              </div>
            </div>
          </div>

          {/* Row 3: Tabular Breakdown by Department */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
            <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-bold">
                  <FileSpreadsheet className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    جدول ارزیابی و خلاصه وضعیت شاغلین به تفکیک واحدها
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    ارائه شاخص‌های تفصیلی برای گزارش به مدیریت کارخانه و شورای حفاظت فنی
                  </p>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-right border-collapse">
                <thead>
                  <tr className="bg-slate-100/80 text-slate-700 font-bold border-y border-slate-200">
                    <th className="py-2.5 px-3">نام واحد سازمانی</th>
                    <th className="py-2.5 px-3 text-center">معاینه‌شده</th>
                    <th className="py-2.5 px-3 text-center">بلامانع (سالم)</th>
                    <th className="py-2.5 px-3 text-center">مشروط</th>
                    <th className="py-2.5 px-3 text-center">ارجاع / عدم تناسب</th>
                    <th className="py-2.5 px-3 text-center">نرخ سلامت (%)</th>
                    <th className="py-2.5 px-3">وضعیت ارگونومی و حفاظتی</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800">
                  {departmentData.map(d => {
                    const pct = d.total > 0 ? Math.round((d.fit / d.total) * 100) : 0;
                    return (
                      <tr key={d.dept} className="hover:bg-slate-50 transition-colors">
                        <td className="py-2.5 px-3 font-semibold text-slate-900 flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-slate-400" />
                          <span>{d.dept}</span>
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono font-bold">{d.total}</td>
                        <td className="py-2.5 px-3 text-center font-mono text-emerald-700 font-bold bg-emerald-50/40">
                          {d.fit}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono text-amber-700 font-bold bg-amber-50/40">
                          {d.conditional}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono text-rose-700 font-bold bg-rose-50/40">
                          {d.referralOrUnfit}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <span
                            className={`inline-block font-mono font-bold px-2 py-0.5 rounded text-[11px] ${
                              pct >= 85
                                ? 'bg-emerald-100 text-emerald-800'
                                : pct >= 70
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {pct}%
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-[11px] text-slate-600">
                          {pct === 100
                            ? 'عوامل زیان‌آور تحت کنترل مطلوب'
                            : d.conditional > 0
                            ? 'نیاز به نظارت بر استفاده مستمر از PPE'
                            : 'نیاز به اقدامات مداخله‌ای مهندسی'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-200 bg-slate-50/80 flex items-center justify-between text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>
              سامانه سلامت شغلی شرکت دانیال استیل • داده‌ها بر اساس پرونده‌های آرشیوشده معاینات پزشکی
            </span>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-lg font-medium shadow-2xs transition-colors cursor-pointer"
          >
            بستن داشبورد
          </button>
        </div>
      </div>
    </div>
  );
};
