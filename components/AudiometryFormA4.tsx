'use client';

import React, { useState } from 'react';
import { AudiogramChart, EarThresholds, Frequency, FREQUENCIES } from './AudiogramChart';
import { getTodayShamsiDate } from '@/lib/dateUtils';
import { RotateCcw, Sparkles, Volume2, Info, Check, Eraser, ArrowLeftRight, RefreshCw } from 'lucide-react';

export interface AudiometryDataState {
  // Top Header Box
  headerCenterTitle?: string;
  patientName?: string;
  patientAge?: string;
  patientJob?: string;
  patientDate?: string;
  patientFileNo?: string;

  // Pure Tone Audiometry Thresholds
  rightAC: EarThresholds; // Red - Right ear
  rightBC: EarThresholds;
  leftAC: EarThresholds;  // Blue - Left ear
  leftBC: EarThresholds;

  // Speech Audiometry (dB re ANSI)
  satRight?: string;
  satLeft?: string;
  srtRight?: string;
  srtLeftMask?: string;
  srtLeft?: string;
  srtRightMask?: string;
  sdsRightScore?: string;
  sdsRightHL?: string;
  sdsRightSL?: string;
  sdsRightLeftMask?: string;
  sdsLeftScore?: string;
  sdsLeftHL?: string;
  sdsLeftSL?: string;
  sdsLeftRightMask?: string;
  uclRight?: string;
  uclLeft?: string;

  // Audiology Report
  reportNotes?: string;

  // Compatibility fields
  audioExamDate?: string;
  testerName?: string;
  deviceModel?: string;
  calibrationDate?: string;
  noiseYears?: string;
  noiseHoursDaily?: string;
  restHours?: string;
  tinnitus?: 'none' | 'right' | 'left' | 'bilateral';
  vertigo?: boolean;
  earDischarge?: boolean;
  earPain?: boolean;
  earSurgery?: boolean;
  ototoxicDrugs?: boolean;
  familyHearingLoss?: boolean;
  headTrauma?: boolean;
  acousticTrauma?: boolean;
  ppeType?: 'none' | 'earplug' | 'earmuff' | 'both';
  ppeUsage?: 'always' | 'sometimes' | 'rarely' | 'never';
  rightDiagnosis?: string;
  leftDiagnosis?: string;
  nihlNotch?: string;
  stsStatus?: string;
  fitnessOpinion?: string;
  recommendations?: string;
  signDate?: string;
}

export const INITIAL_AUDIOMETRY_STATE: AudiometryDataState = {
  headerCenterTitle: 'مرکز تخصصی طب کار و بیماریهای شغلی',
  patientName: '',
  patientAge: '',
  patientJob: '',
  patientDate: getTodayShamsiDate(),
  patientFileNo: '',

  // Standard baseline matching Page 5 Paraclinical Audiometry section
  rightAC: { hz500: '15', hz1000: '15', hz2000: '20', hz3000: '20', hz4000: '25', hz6000: '20', hz8000: '15' },
  rightBC: { hz500: '15', hz1000: '15', hz2000: '20', hz3000: '20', hz4000: '20', hz6000: '20', hz8000: '15' },
  leftAC: { hz500: '15', hz1000: '15', hz2000: '15', hz3000: '20', hz4000: '20', hz6000: '20', hz8000: '15' },
  leftBC: { hz500: '15', hz1000: '15', hz2000: '15', hz3000: '20', hz4000: '20', hz6000: '20', hz8000: '15' },

  satRight: '15',
  satLeft: '15',
  srtRight: '15',
  srtLeftMask: '',
  srtLeft: '15',
  srtRightMask: '',
  sdsRightScore: '100%',
  sdsRightHL: '55',
  sdsRightSL: '',
  sdsRightLeftMask: '',
  sdsLeftScore: '100%',
  sdsLeftHL: '55',
  sdsLeftSL: '',
  sdsLeftRightMask: '',
  uclRight: '',
  uclLeft: '',

  reportNotes: 'شنوایی در هر دو گوش در محدوده هنجار (Normal Hearing) ارزیابی شد.',

  audioExamDate: getTodayShamsiDate(),
  testerName: 'حمید رفیعیان',
  calibrationDate: '1403/08/15',
  signDate: getTodayShamsiDate(),
};

// Calculate approximate age from Shamsi birth year
function getCalculatedAge(birthYear?: string): string {
  if (!birthYear) return '';
  const numYear = parseInt(birthYear.trim(), 10);
  if (isNaN(numYear) || numYear < 1300 || numYear > 1430) return '';
  const todayStr = getTodayShamsiDate();
  const curYear = parseInt(todayStr.split('/')[0], 10) || 1404;
  const age = curYear - numYear;
  return age > 0 && age < 100 ? age.toString() : '';
}

interface AudiometryFormA4Props {
  personData: {
    fullName?: string;
    fatherName?: string;
    nationalId?: string;
    employeeId?: string;
    birthYear?: string;
    curJobTitle?: string;
    curJobDuty?: string;
    examType?: string;
  };
  data?: AudiometryDataState;
  onChange?: (updater: (prev: AudiometryDataState) => AudiometryDataState) => void;
  isPrintPreview?: boolean;
  isAutoSyncEnabled?: boolean;
  onToggleAutoSync?: () => void;
  onSyncFromPage5?: () => void;
}

export const AudiometryFormA4: React.FC<AudiometryFormA4Props> = ({
  personData,
  data = INITIAL_AUDIOMETRY_STATE,
  onChange,
  isPrintPreview = false,
  isAutoSyncEnabled = true,
  onToggleAutoSync,
  onSyncFromPage5,
}) => {
  const audioData = data || INITIAL_AUDIOMETRY_STATE;
  const [showQuickPanel, setShowQuickPanel] = useState(false);

  const updateField = <K extends keyof AudiometryDataState>(
    key: K,
    val: AudiometryDataState[K]
  ) => {
    if (!onChange) return;
    onChange(prev => ({
      ...(prev || INITIAL_AUDIOMETRY_STATE),
      [key]: val,
    }));
  };

  const updateEarThreshold = (
    ear: 'rightAC' | 'rightBC' | 'leftAC' | 'leftBC',
    freq: Frequency,
    val: string
  ) => {
    if (!onChange) return;
    const freqKey = `hz${freq}` as keyof EarThresholds;
    onChange(prev => {
      const curObj = prev?.[ear] || {};
      return {
        ...(prev || INITIAL_AUDIOMETRY_STATE),
        [ear]: {
          ...curObj,
          [freqKey]: val,
        },
      };
    });
  };

  // Handle clicking on Audiogram grid point
  const handleChartPointClick = (ear: 'right' | 'left', freq: Frequency, db: number) => {
    if (isPrintPreview || !onChange) return;
    const earKey = ear === 'right' ? 'rightAC' : 'leftAC';
    const freqKey = `hz${freq}` as keyof EarThresholds;
    const curVal = audioData[earKey]?.[freqKey];
    const newVal = curVal === db.toString() ? '' : db.toString();
    updateEarThreshold(earKey, freq, newVal);
  };

  // Presets
  const applyPreset = (preset: 'normal' | 'noise_notch' | 'clear') => {
    if (!onChange) return;
    if (preset === 'clear') {
      onChange(prev => ({
        ...(prev || INITIAL_AUDIOMETRY_STATE),
        rightAC: {},
        rightBC: {},
        leftAC: {},
        leftBC: {},
        satRight: '',
        satLeft: '',
        srtRight: '',
        srtLeftMask: '',
        srtLeft: '',
        srtRightMask: '',
        sdsRightScore: '',
        sdsRightHL: '',
        sdsRightSL: '',
        sdsRightLeftMask: '',
        sdsLeftScore: '',
        sdsLeftHL: '',
        sdsLeftSL: '',
        sdsLeftRightMask: '',
        uclRight: '',
        uclLeft: '',
        reportNotes: '',
      }));
      return;
    }

    if (preset === 'normal') {
      onChange(prev => ({
        ...(prev || INITIAL_AUDIOMETRY_STATE),
        rightAC: { hz250: '15', hz500: '15', hz1000: '15', hz2000: '10', hz4000: '15', hz8000: '15' },
        rightBC: { hz500: '10', hz1000: '10', hz2000: '10', hz4000: '10' },
        leftAC: { hz250: '10', hz500: '15', hz1000: '10', hz2000: '15', hz4000: '15', hz8000: '10' },
        leftBC: { hz500: '10', hz1000: '10', hz2000: '10', hz4000: '10' },
        satRight: '15',
        satLeft: '15',
        srtRight: '15',
        srtLeft: '15',
        sdsRightScore: '100',
        sdsRightHL: '55',
        sdsLeftScore: '100',
        sdsLeftHL: '55',
        reportNotes: 'Hearing thresholds are within normal limits bilaterally (Pure Tone Average < 25 dB). No signs of occupational noise-induced hearing loss.',
      }));
      return;
    }

    if (preset === 'noise_notch') {
      onChange(prev => ({
        ...(prev || INITIAL_AUDIOMETRY_STATE),
        rightAC: { hz250: '15', hz500: '20', hz1000: '20', hz2000: '25', hz4000: '50', hz8000: '30' },
        rightBC: { hz500: '20', hz1000: '20', hz2000: '25', hz4000: '45' },
        leftAC: { hz250: '15', hz500: '15', hz1000: '20', hz2000: '20', hz4000: '45', hz8000: '25' },
        leftBC: { hz500: '15', hz1000: '20', hz2000: '20', hz4000: '40' },
        satRight: '20',
        satLeft: '20',
        srtRight: '20',
        srtLeft: '20',
        sdsRightScore: '92',
        sdsRightHL: '60',
        sdsLeftScore: '96',
        sdsLeftHL: '60',
        reportNotes: 'Bilateral sensorineural hearing loss with characteristic acoustic notch at 4000 Hz, consistent with early occupational noise exposure (NIHL). Regular use of hearing protection (PPE) is strictly advised.',
      }));
    }
  };

  const calculatedAge = getCalculatedAge(personData.birthYear);
  const displayName = audioData.patientName || personData.fullName || '';
  const displayAge = audioData.patientAge || calculatedAge || '';
  const displayJob = audioData.patientJob || personData.curJobTitle || '';
  const displayDate = audioData.patientDate || audioData.audioExamDate || getTodayShamsiDate();
  const displayFileNo = audioData.patientFileNo || personData.employeeId || '';

  return (
    <div className="flex flex-col items-center">
      {/* Interactive Quick-Entry Bar (Hidden during Print / PDF) */}
      {!isPrintPreview && (
        <div className="w-full max-w-[210mm] mb-2 no-print bg-white border border-slate-300 rounded-lg p-2.5 shadow-sm text-[8pt]">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-800 flex items-center gap-1">
                <Volume2 className="w-4 h-4 text-blue-600" />
                ورود سریع مقادیر و تست ادیوگرام:
              </span>
              <span className="text-slate-500 text-[7.5pt]">
                (با کلیک روی نقاط نمودار یا انتخاب الگو، خطوط قرمز و آبی بلافاصله رسم می‌شوند)
              </span>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {onToggleAutoSync && (
                <button
                  type="button"
                  onClick={onToggleAutoSync}
                  className={`px-2 py-1 rounded border font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                    isAutoSyncEnabled
                      ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-300'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-600 border-slate-300'
                  }`}
                  title="تغییر وضعیت همگام‌سازی خودکار با برگه پنجم بند ب (اودیومتری)"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{isAutoSyncEnabled ? 'همگام‌سازی با برگه ۵: فعال' : 'همگام‌سازی با برگه ۵: غیرفعال'}</span>
                </button>
              )}
              {onSyncFromPage5 && (
                <button
                  type="button"
                  onClick={onSyncFromPage5}
                  className="px-2 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded font-medium flex items-center gap-1 transition-colors cursor-pointer"
                  title="دریافت آخرین مقادیر اودیومتری ثبت‌شده در برگه ۵"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-blue-600" />
                  <span>دریافت از برگه ۵</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => applyPreset('normal')}
                className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded font-medium flex items-center gap-1 transition-colors"
                title="بارگذاری نمونه شنوایی طبیعی (۰ تا ۲۰ دسی‌بل)"
              >
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                الگوی طبیعی (Normal)
              </button>
              <button
                type="button"
                onClick={() => applyPreset('noise_notch')}
                className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded font-medium flex items-center gap-1 transition-colors"
                title="بارگذاری نمونه افت شغلی در ۴۰۰۰Hz"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                الگوی افت شغلی (4kHz Notch)
              </button>
              <button
                type="button"
                onClick={() => applyPreset('clear')}
                className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded font-medium flex items-center gap-1 transition-colors"
                title="پاک کردن تمامی مقادیر و خالی شدن فرم (مطابق عکس خام)"
              >
                <Eraser className="w-3.5 h-3.5 text-slate-500" />
                خالی کردن فرم (سفید)
              </button>
              <button
                type="button"
                onClick={() => setShowQuickPanel(prev => !prev)}
                className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-300 rounded font-medium transition-colors"
              >
                {showQuickPanel ? 'بستن جدول ورود عدد' : 'جدول ورود دستی اعداد'}
              </button>
            </div>
          </div>

          {/* Collapsible Manual Numbers Table */}
          {showQuickPanel && (
            <div className="mt-2.5 pt-2 border-t border-slate-200 overflow-x-auto">
              <table className="w-full border-collapse text-center text-[7.5pt]">
                <thead>
                  <tr className="bg-slate-100 border border-slate-300">
                    <th className="p-1 border-l border-slate-300 w-28">گوش / فرکانس</th>
                    {FREQUENCIES.map(f => (
                      <th key={f} className="p-1 border-l border-slate-300">{f} Hz</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {/* Right Ear AC (Red) */}
                  <tr className="border border-slate-300 bg-red-50/50">
                    <td className="p-1 border-l border-slate-300 font-bold text-red-700 text-right pr-2">
                      گوش راست AC (قرمز)
                    </td>
                    {FREQUENCIES.map(f => {
                      const key = `hz${f}` as keyof EarThresholds;
                      return (
                        <td key={`r-ac-${f}`} className="p-0.5 border-l border-slate-300">
                          <input
                            type="number"
                            min="0"
                            max="120"
                            step="5"
                            value={audioData.rightAC?.[key] || ''}
                            onChange={e => updateEarThreshold('rightAC', f, e.target.value)}
                            placeholder="-"
                            className="w-10 text-center font-bold text-red-700 bg-white border border-slate-300 rounded py-0.5 outline-none focus:border-red-500"
                          />
                        </td>
                      );
                    })}
                  </tr>
                  {/* Right Ear BC (Red) */}
                  <tr className="border border-slate-300 bg-red-50/30">
                    <td className="p-1 border-l border-slate-300 text-red-600 text-right pr-2">
                      گوش راست BC (&lt;)
                    </td>
                    {FREQUENCIES.map(f => {
                      const key = `hz${f}` as keyof EarThresholds;
                      return (
                        <td key={`r-bc-${f}`} className="p-0.5 border-l border-slate-300">
                          <input
                            type="number"
                            min="0"
                            max="120"
                            step="5"
                            value={audioData.rightBC?.[key] || ''}
                            onChange={e => updateEarThreshold('rightBC', f, e.target.value)}
                            placeholder="-"
                            className="w-10 text-center text-red-600 bg-white border border-slate-300 rounded py-0.5 outline-none"
                          />
                        </td>
                      );
                    })}
                  </tr>
                  {/* Left Ear AC (Blue) */}
                  <tr className="border border-slate-300 bg-blue-50/50">
                    <td className="p-1 border-l border-slate-300 font-bold text-blue-700 text-right pr-2">
                      گوش چپ AC (آبی)
                    </td>
                    {FREQUENCIES.map(f => {
                      const key = `hz${f}` as keyof EarThresholds;
                      return (
                        <td key={`l-ac-${f}`} className="p-0.5 border-l border-slate-300">
                          <input
                            type="number"
                            min="0"
                            max="120"
                            step="5"
                            value={audioData.leftAC?.[key] || ''}
                            onChange={e => updateEarThreshold('leftAC', f, e.target.value)}
                            placeholder="-"
                            className="w-10 text-center font-bold text-blue-700 bg-white border border-slate-300 rounded py-0.5 outline-none focus:border-blue-500"
                          />
                        </td>
                      );
                    })}
                  </tr>
                  {/* Left Ear BC (Blue) */}
                  <tr className="border border-slate-300 bg-blue-50/30">
                    <td className="p-1 border-l border-slate-300 text-blue-600 text-right pr-2">
                      گوش چپ BC (&gt;)
                    </td>
                    {FREQUENCIES.map(f => {
                      const key = `hz${f}` as keyof EarThresholds;
                      return (
                        <td key={`l-bc-${f}`} className="p-0.5 border-l border-slate-300">
                          <input
                            type="number"
                            min="0"
                            max="120"
                            step="5"
                            value={audioData.leftBC?.[key] || ''}
                            onChange={e => updateEarThreshold('leftBC', f, e.target.value)}
                            placeholder="-"
                            className="w-10 text-center text-blue-600 bg-white border border-slate-300 rounded py-0.5 outline-none"
                          />
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* OFFICIAL AUDIOMETRY PAGE (REPLICATING 65.JPG EXACTLY)           */}
      {/* ============================================================== */}
      <div
        id="printable-a4-audiometry-form"
        className="a4-sheet bg-white text-black mx-auto select-text shadow-2xl print:shadow-none border border-black"
        style={{
          width: '210mm',
          minHeight: '296mm',
          maxHeight: '296mm',
          boxSizing: 'border-box',
          padding: '7mm 8mm 6mm 8mm',
          fontFamily: "'Vazirmatn', 'Tahoma', 'B Nazanin', Arial, sans-serif",
          fontSize: '8.8pt',
          lineHeight: 1.3,
          position: 'relative',
          overflow: 'hidden',
        }}
        dir="rtl"
      >
        {/* 1. TOP HEADER BOX */}
        <div className="border border-black p-1.5 mb-2 bg-white">
          {/* Persian Header Title */}
          <div className="text-center font-extrabold text-[13.5pt] mb-1.5 text-black tracking-tight">
            <input
              type="text"
              value={audioData.headerCenterTitle ?? 'مرکز تخصصی طب کار و بیماریهای شغلی'}
              onChange={e => updateField('headerCenterTitle', e.target.value)}
              readOnly={isPrintPreview}
              className="w-full text-center bg-transparent outline-none font-extrabold text-black p-0 border-none"
            />
          </div>

          {/* 5-Column Demographic Table */}
          <table className="w-full border-collapse border border-black text-center text-[8.2pt]">
            <thead>
              <tr className="border-b border-black font-bold text-black">
                <th className="border-l border-black p-1 w-[26%]">نام و نام خانوادگی</th>
                <th className="border-l border-black p-1 w-[12%]">سن (سال)</th>
                <th className="border-l border-black p-1 w-[26%]">شغل</th>
                <th className="border-l border-black p-1 w-[18%]">تاریخ</th>
                <th className="p-1 w-[18%]">شماره پرونده</th>
              </tr>
            </thead>
            <tbody>
              <tr className="h-7 text-[8.5pt]">
                <td className="border-l border-black px-1 font-semibold">
                  <input
                    type="text"
                    value={displayName}
                    onChange={e => updateField('patientName', e.target.value)}
                    readOnly={isPrintPreview}
                    className="w-full text-center bg-transparent outline-none font-bold p-0"
                    placeholder={isPrintPreview ? '' : 'نام و نام خانوادگی'}
                  />
                </td>
                <td className="border-l border-black px-1 font-mono">
                  <input
                    type="text"
                    value={displayAge}
                    onChange={e => updateField('patientAge', e.target.value)}
                    readOnly={isPrintPreview}
                    className="w-full text-center bg-transparent outline-none font-bold p-0 font-mono"
                    placeholder={isPrintPreview ? '' : '-'}
                  />
                </td>
                <td className="border-l border-black px-1">
                  <input
                    type="text"
                    value={displayJob}
                    onChange={e => updateField('patientJob', e.target.value)}
                    readOnly={isPrintPreview}
                    className="w-full text-center bg-transparent outline-none p-0"
                    placeholder={isPrintPreview ? '' : 'عنوان شغل'}
                  />
                </td>
                <td className="border-l border-black px-1 font-mono">
                  <input
                    type="text"
                    value={displayDate}
                    onChange={e => updateField('patientDate', e.target.value)}
                    readOnly={isPrintPreview}
                    className="w-full text-center bg-transparent outline-none p-0 font-mono"
                    placeholder={isPrintPreview ? '' : '1403/--/--'}
                  />
                </td>
                <td className="px-1 font-mono font-bold">
                  <input
                    type="text"
                    value={displayFileNo}
                    onChange={e => updateField('patientFileNo', e.target.value)}
                    readOnly={isPrintPreview}
                    className="w-full text-center bg-transparent outline-none font-mono font-bold p-0"
                    placeholder={isPrintPreview ? '' : 'شماره'}
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* 2. PURE TONE AUDIOMETRY SECTION TITLE */}
        <div className="text-center my-1 select-none" dir="ltr">
          <div className="font-extrabold text-[12.5pt] tracking-wider text-black font-sans">
            PURE TONE AUDIOMETRY
          </div>
          <div className="text-[7.8pt] font-semibold text-neutral-800 -mt-0.5 font-sans">
            ( dB re ANSI )
          </div>
        </div>

        {/* 3. TWIN AUDIOGRAMS (SIDE BY SIDE: RIGHT on Left, LEFT on Right as in 65.JPG) */}
        <div className="grid grid-cols-2 gap-4 my-1 select-none" dir="ltr">
          {/* RIGHT Ear Audiogram (on paper's left side) */}
          <AudiogramChart
            ear="right"
            acData={audioData.rightAC || {}}
            bcData={audioData.rightBC || {}}
            onPointClick={(f, db) => handleChartPointClick('right', f, db)}
            isReadOnly={isPrintPreview}
          />

          {/* LEFT Ear Audiogram (on paper's right side) */}
          <AudiogramChart
            ear="left"
            acData={audioData.leftAC || {}}
            bcData={audioData.leftBC || {}}
            onPointClick={(f, db) => handleChartPointClick('left', f, db)}
            isReadOnly={isPrintPreview}
          />
        </div>

        {/* 4. SPEECH AUDIOMETRY SECTION TITLE */}
        <div className="text-center mt-2.5 mb-1 select-none" dir="ltr">
          <div className="font-extrabold text-[10.5pt] tracking-wider text-black font-sans">
            SPEECH AUDIOMETRY ( dB re ANSI )
          </div>
        </div>

        {/* 5. SPEECH AUDIOMETRY TABLE (EXACT STRUCTURE OF 65.JPG) */}
        <div className="w-full mb-2" dir="ltr">
          <table className="w-full border-collapse border border-black text-center text-[7pt] font-sans">
            <thead>
              {/* Tier 1 Header */}
              <tr className="border-b border-black font-bold">
                <th colSpan={2} className="border-r border-black py-0.5">SAT</th>
                <th colSpan={4} className="border-r border-black py-0.5">SRT</th>
                <th colSpan={8} className="border-r border-black py-0.5">SDS</th>
                <th colSpan={2} className="py-0.5">UCL</th>
              </tr>

              {/* Tier 2 Header */}
              <tr className="border-b border-black text-[6.5pt] font-bold">
                {/* SAT */}
                <th rowSpan={2} className="border-r border-black w-[5.5%] align-middle py-0.5">RIGHT</th>
                <th rowSpan={2} className="border-r border-black w-[5.5%] align-middle py-0.5">LEFT</th>

                {/* SRT */}
                <th rowSpan={2} className="border-r border-black w-[5.5%] align-middle py-0.5">RIGHT</th>
                <th rowSpan={2} className="border-r border-black w-[6.5%] align-middle py-0.5 text-[6pt]">LEFT MASK</th>
                <th rowSpan={2} className="border-r border-black w-[5.5%] align-middle py-0.5">LEFT</th>
                <th rowSpan={2} className="border-r border-black w-[6.5%] align-middle py-0.5 text-[6pt]">RIGHT MASK</th>

                {/* SDS */}
                <th colSpan={4} className="border-r border-black py-0.5">RIGHT</th>
                <th colSpan={4} className="border-r border-black py-0.5">LEFT</th>

                {/* UCL */}
                <th rowSpan={2} className="border-r border-black w-[5.5%] align-middle py-0.5">RIGHT</th>
                <th rowSpan={2} className="w-[5.5%] align-middle py-0.5">LEFT</th>
              </tr>

              {/* Tier 3 Header (under SDS) */}
              <tr className="border-b border-black text-[6pt] font-bold">
                {/* SDS RIGHT */}
                <th className="border-r border-black w-[6.5%] py-0.5">SCORE %</th>
                <th className="border-r border-black w-[8%] py-0.5 leading-tight" colSpan={2}>
                  at dB
                  <div className="grid grid-cols-2 divide-x divide-black border-t border-black -mb-0.5 mt-0.5">
                    <div>HL</div>
                    <div>SL</div>
                  </div>
                </th>
                <th className="border-r border-black w-[6.5%] py-0.5 text-[5.8pt]">LEFT MASK</th>

                {/* SDS LEFT */}
                <th className="border-r border-black w-[6.5%] py-0.5">SCORE %</th>
                <th className="border-r border-black w-[8%] py-0.5 leading-tight" colSpan={2}>
                  at dB
                  <div className="grid grid-cols-2 divide-x divide-black border-t border-black -mb-0.5 mt-0.5">
                    <div>HL</div>
                    <div>SL</div>
                  </div>
                </th>
                <th className="border-r border-black w-[6.5%] py-0.5 text-[5.8pt]">RIGHT MASK</th>
              </tr>
            </thead>
            <tbody>
              {/* Single Data Row with Inputs matching columns */}
              <tr className="h-6 text-[7.8pt] font-mono">
                {/* SAT RIGHT */}
                <td className="border-r border-black p-0">
                  <input
                    type="text"
                    value={audioData.satRight || ''}
                    onChange={e => updateField('satRight', e.target.value)}
                    readOnly={isPrintPreview}
                    className="w-full text-center bg-transparent outline-none p-0 font-mono"
                  />
                </td>
                {/* SAT LEFT */}
                <td className="border-r border-black p-0">
                  <input
                    type="text"
                    value={audioData.satLeft || ''}
                    onChange={e => updateField('satLeft', e.target.value)}
                    readOnly={isPrintPreview}
                    className="w-full text-center bg-transparent outline-none p-0 font-mono"
                  />
                </td>

                {/* SRT RIGHT */}
                <td className="border-r border-black p-0">
                  <input
                    type="text"
                    value={audioData.srtRight || ''}
                    onChange={e => updateField('srtRight', e.target.value)}
                    readOnly={isPrintPreview}
                    className="w-full text-center bg-transparent outline-none p-0 font-mono"
                  />
                </td>
                {/* SRT LEFT MASK */}
                <td className="border-r border-black p-0">
                  <input
                    type="text"
                    value={audioData.srtLeftMask || ''}
                    onChange={e => updateField('srtLeftMask', e.target.value)}
                    readOnly={isPrintPreview}
                    className="w-full text-center bg-transparent outline-none p-0 font-mono"
                  />
                </td>
                {/* SRT LEFT */}
                <td className="border-r border-black p-0">
                  <input
                    type="text"
                    value={audioData.srtLeft || ''}
                    onChange={e => updateField('srtLeft', e.target.value)}
                    readOnly={isPrintPreview}
                    className="w-full text-center bg-transparent outline-none p-0 font-mono"
                  />
                </td>
                {/* SRT RIGHT MASK */}
                <td className="border-r border-black p-0">
                  <input
                    type="text"
                    value={audioData.srtRightMask || ''}
                    onChange={e => updateField('srtRightMask', e.target.value)}
                    readOnly={isPrintPreview}
                    className="w-full text-center bg-transparent outline-none p-0 font-mono"
                  />
                </td>

                {/* SDS RIGHT SCORE */}
                <td className="border-r border-black p-0">
                  <input
                    type="text"
                    value={audioData.sdsRightScore || ''}
                    onChange={e => updateField('sdsRightScore', e.target.value)}
                    readOnly={isPrintPreview}
                    className="w-full text-center bg-transparent outline-none p-0 font-mono"
                  />
                </td>
                {/* SDS RIGHT HL */}
                <td className="border-r border-black p-0">
                  <input
                    type="text"
                    value={audioData.sdsRightHL || ''}
                    onChange={e => updateField('sdsRightHL', e.target.value)}
                    readOnly={isPrintPreview}
                    className="w-full text-center bg-transparent outline-none p-0 font-mono"
                  />
                </td>
                {/* SDS RIGHT SL */}
                <td className="border-r border-black p-0">
                  <input
                    type="text"
                    value={audioData.sdsRightSL || ''}
                    onChange={e => updateField('sdsRightSL', e.target.value)}
                    readOnly={isPrintPreview}
                    className="w-full text-center bg-transparent outline-none p-0 font-mono"
                  />
                </td>
                {/* SDS RIGHT LEFT MASK */}
                <td className="border-r border-black p-0">
                  <input
                    type="text"
                    value={audioData.sdsRightLeftMask || ''}
                    onChange={e => updateField('sdsRightLeftMask', e.target.value)}
                    readOnly={isPrintPreview}
                    className="w-full text-center bg-transparent outline-none p-0 font-mono"
                  />
                </td>

                {/* SDS LEFT SCORE */}
                <td className="border-r border-black p-0">
                  <input
                    type="text"
                    value={audioData.sdsLeftScore || ''}
                    onChange={e => updateField('sdsLeftScore', e.target.value)}
                    readOnly={isPrintPreview}
                    className="w-full text-center bg-transparent outline-none p-0 font-mono"
                  />
                </td>
                {/* SDS LEFT HL */}
                <td className="border-r border-black p-0">
                  <input
                    type="text"
                    value={audioData.sdsLeftHL || ''}
                    onChange={e => updateField('sdsLeftHL', e.target.value)}
                    readOnly={isPrintPreview}
                    className="w-full text-center bg-transparent outline-none p-0 font-mono"
                  />
                </td>
                {/* SDS LEFT SL */}
                <td className="border-r border-black p-0">
                  <input
                    type="text"
                    value={audioData.sdsLeftSL || ''}
                    onChange={e => updateField('sdsLeftSL', e.target.value)}
                    readOnly={isPrintPreview}
                    className="w-full text-center bg-transparent outline-none p-0 font-mono"
                  />
                </td>
                {/* SDS LEFT RIGHT MASK */}
                <td className="border-r border-black p-0">
                  <input
                    type="text"
                    value={audioData.sdsLeftRightMask || ''}
                    onChange={e => updateField('sdsLeftRightMask', e.target.value)}
                    readOnly={isPrintPreview}
                    className="w-full text-center bg-transparent outline-none p-0 font-mono"
                  />
                </td>

                {/* UCL RIGHT */}
                <td className="border-r border-black p-0">
                  <input
                    type="text"
                    value={audioData.uclRight || ''}
                    onChange={e => updateField('uclRight', e.target.value)}
                    readOnly={isPrintPreview}
                    className="w-full text-center bg-transparent outline-none p-0 font-mono"
                  />
                </td>
                {/* UCL LEFT */}
                <td className="p-0">
                  <input
                    type="text"
                    value={audioData.uclLeft || ''}
                    onChange={e => updateField('uclLeft', e.target.value)}
                    readOnly={isPrintPreview}
                    className="w-full text-center bg-transparent outline-none p-0 font-mono"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* 6. BOTTOM SECTION: AUDIOLOGY REPORT & SYMBOLS LEGEND */}
        <div className="flex gap-3 items-stretch mt-3" dir="ltr">
          {/* AUDIOLOGY REPORT (Left Container, ~72% width) */}
          <div className="flex-1 border border-black flex flex-col bg-white">
            <div className="border-b border-black text-center font-bold py-1 text-[8.5pt] tracking-widest text-black font-sans">
              AUDIOLOGY REPORT
            </div>
            <div className="p-2 flex-1 flex flex-col">
              <div className="font-bold text-[8.2pt] text-black mb-1 font-sans">
                Dear Dr.
              </div>
              <textarea
                value={audioData.reportNotes || ''}
                onChange={e => updateField('reportNotes', e.target.value)}
                placeholder={isPrintPreview ? '' : 'Enter audiology interpretation, clinical findings or recommendations...'}
                readOnly={isPrintPreview}
                rows={5}
                className="w-full flex-1 bg-transparent resize-none outline-none text-[8pt] leading-relaxed p-0 border-none font-sans text-neutral-800"
              />
            </div>
          </div>

          {/* SYMBOLS LEGEND TABLE (Right Container, ~28% width, exactly matching 65.JPG) */}
          <div className="w-[58mm] border border-black flex flex-col text-[7.5pt] bg-white font-sans">
            {/* Header: R | L */}
            <div className="grid grid-cols-2 divide-x divide-black border-b border-black text-center font-bold py-0.5">
              <div>R</div>
              <div>L</div>
            </div>
            {/* Rows: AIR, Air Mask, Bone, Bone Mask, N.R */}
            <table className="w-full border-collapse text-center flex-1">
              <tbody>
                {/* AIR: O | AIR | X */}
                <tr className="border-b border-black">
                  <td className="w-1/4 font-bold text-red-600 py-1 text-[9pt]">O</td>
                  <td className="w-1/2 border-x border-black font-semibold text-[7pt]">AIR</td>
                  <td className="w-1/4 font-bold text-blue-600 text-[9pt]">X</td>
                </tr>

                {/* Air Mask: Δ | Air Mask | □ */}
                <tr className="border-b border-black">
                  <td className="w-1/4 font-bold text-red-600 py-1 text-[8pt]">Δ</td>
                  <td className="w-1/2 border-x border-black font-semibold text-[7pt]">Air Mask</td>
                  <td className="w-1/4 font-bold text-blue-600 text-[8pt]">□</td>
                </tr>

                {/* Bone: < | Bone | > */}
                <tr className="border-b border-black">
                  <td className="w-1/4 font-bold text-red-600 py-1 text-[9pt]">&lt;</td>
                  <td className="w-1/2 border-x border-black font-semibold text-[7pt]">Bone</td>
                  <td className="w-1/4 font-bold text-blue-600 text-[9pt]">&gt;</td>
                </tr>

                {/* Bone Mask: [ | Bone Mask | ] */}
                <tr className="border-b border-black">
                  <td className="w-1/4 font-bold text-red-600 py-1 text-[8.5pt]">[</td>
                  <td className="w-1/2 border-x border-black font-semibold text-[7pt]">Bone Mask</td>
                  <td className="w-1/4 font-bold text-blue-600 text-[8.5pt]">]</td>
                </tr>

                {/* N.R: ← | N.R | → */}
                <tr>
                  <td className="w-1/4 font-bold text-red-600 py-1 text-[9pt]">←</td>
                  <td className="w-1/2 border-x border-black font-semibold text-[7pt]">N.R</td>
                  <td className="w-1/4 font-bold text-blue-600 text-[9pt]">→</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
