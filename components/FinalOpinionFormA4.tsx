'use client';

import React from 'react';
import {
  FinalMedicalOpinionState,
  INITIAL_FINAL_OPINION_STATE,
  ConsultationReferralItem,
} from '@/lib/occupationalExamTypes';
import { Sparkles, RotateCcw, CheckSquare, Square, AlertCircle } from 'lucide-react';

interface PersonHeaderData {
  fullName: string;
  fatherName: string;
  nationalId: string;
  employeeId: string;
  fileNumber: string;
  curJobTitle: string;
  curJobDuty: string;
  examType: 'initial' | 'periodic' | 'special';
  examDate: string;
}

interface FinalOpinionFormA4Props {
  personData: PersonHeaderData;
  data?: FinalMedicalOpinionState;
  onChange: (
    updater: (prev: FinalMedicalOpinionState) => FinalMedicalOpinionState
  ) => void;
  isPrintPreview?: boolean;
}

export const FinalOpinionFormA4: React.FC<FinalOpinionFormA4Props> = ({
  personData,
  data: propData,
  onChange,
  isPrintPreview = false,
}) => {
  const data: FinalMedicalOpinionState = {
    ...INITIAL_FINAL_OPINION_STATE,
    ...(propData || {}),
    referrals: propData?.referrals && propData.referrals.length > 0
      ? propData.referrals
      : INITIAL_FINAL_OPINION_STATE.referrals,
  };

  const updateField = <K extends keyof FinalMedicalOpinionState>(
    field: K,
    val: FinalMedicalOpinionState[K]
  ) => {
    onChange(prev => {
      const current = prev || INITIAL_FINAL_OPINION_STATE;
      return {
        ...current,
        [field]: val,
      };
    });
  };

  const updateReferral = (
    index: number,
    field: keyof ConsultationReferralItem,
    val: string
  ) => {
    onChange(prev => {
      const current = prev || INITIAL_FINAL_OPINION_STATE;
      const referrals = [...(current.referrals || INITIAL_FINAL_OPINION_STATE.referrals)];
      if (!referrals[index]) {
        referrals[index] = {
          id: index + 1,
          date: '',
          referralReason: '',
          specialtyType: '',
          referralResult: '',
        };
      }
      referrals[index] = {
        ...referrals[index],
        [field]: val,
      };
      return {
        ...current,
        referrals,
      };
    });
  };

  const setAllNormal = () => {
    onChange(() => ({
      ...INITIAL_FINAL_OPINION_STATE,
      fitnessResult: 'fit',
      decisionDate: personData.examDate || INITIAL_FINAL_OPINION_STATE.decisionDate,
    }));
  };

  const setConditionalPreset = () => {
    onChange(prev => ({
      ...(prev || INITIAL_FINAL_OPINION_STATE),
      fitnessResult: 'conditional',
      conditionalConditions: 'پرهیز از بلند کردن بار سنگین بیش از ۱۵ کیلوگرم و استفاده مداوم از کمربند ارگونومیک طبی.',
      unfitReasons: '',
    }));
  };

  const clearForm = () => {
    onChange(() => ({
      cxrFindings: '',
      cxrDate: '',
      ecgFindings: '',
      ecgDate: '',
      otherImagingResults: '',
      referrals: [
        { id: 1, date: '', referralReason: '', specialtyType: '', referralResult: '' },
        { id: 2, date: '', referralReason: '', specialtyType: '', referralResult: '' },
      ],
      fitnessResult: '',
      conditionalConditions: '',
      unfitReasons: '',
      medicalRecommendations: '',
      doctorName: '',
      healthExamCode: '',
      decisionDate: '',
    }));
  };

  const displayFileNumber = personData.fileNumber || personData.employeeId || '—';

  return (
    <div className="relative">
      {/* Interactive Helper Toolbar (No-Print) */}
      {!isPrintPreview && (
        <div className="no-print mb-2 p-2 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg flex items-center justify-between text-[8.2pt] text-blue-900 max-w-[210mm] mx-auto shadow-xs">
          <div className="flex items-center gap-2 font-bold">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse"></span>
            <span>صفحه ۶: اقدامات پاراکلینیک، ثبت مشاوره‌ها و نظریه نهایی متخصص طب کار</span>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={setAllNormal}
              type="button"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-blue-600 text-white font-bold hover:bg-blue-700 transition-colors shadow-xs cursor-pointer text-[7.8pt]"
              title="تکمیل پیش‌فرض با وضعیت بلامانع و پاراکلینیک‌های نرمال"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>پیش‌فرض بلامانع (Fit)</span>
            </button>
            <button
              onClick={setConditionalPreset}
              type="button"
              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-amber-500 hover:bg-amber-600 text-white font-medium transition-colors cursor-pointer text-[7.8pt]"
              title="نمونه وضعیت مشروط با قیود ارگونومیک"
            >
              <AlertCircle className="w-3.5 h-3.5" />
              <span>پیش‌فرض مشروط</span>
            </button>
            <button
              onClick={clearForm}
              type="button"
              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white text-slate-700 hover:bg-slate-100 border border-slate-300 font-medium transition-colors cursor-pointer text-[7.8pt]"
              title="پاک کردن تمامی فیلدهای صفحه"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>خالی کردن</span>
            </button>
          </div>
        </div>
      )}

      {/* A4 Sheet Container */}
      <div
        id="printable-a4-final-opinion"
        className="a4-sheet bg-white text-black mx-auto select-text shadow-2xl print:shadow-none border border-black"
        style={{
          width: '210mm',
          height: '296mm',
          minHeight: '296mm',
          maxHeight: '296mm',
          boxSizing: 'border-box',
          padding: '6.5mm 9mm 6mm 9mm',
          fontFamily: "'Vazirmatn', 'Tahoma', 'B Nazanin', Arial, sans-serif",
          fontSize: '9pt',
          lineHeight: 1.35,
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          overflow: 'hidden',
        }}
        dir="rtl"
      >
        {/* Main Content Sections - Distributed Vertically */}
        <div className="flex-1 flex flex-col justify-between">
          {/* Header Row: پرونده پزشکی شاغل | نام و نام خانوادگی | شماره پرونده */}
          <div className="border border-black p-1.5 px-3 mb-2 bg-[#f4f7fa] flex items-center justify-between text-[8.5pt]">
            <div className="font-bold text-black flex items-center gap-1.5">
              <span>پرونده پزشکی شاغل</span>
            </div>
            <div className="flex items-center gap-6">
              <div>
                <span>نام و نام خانوادگی: </span>
                <strong className="text-black font-bold mr-1 text-[9pt]">
                  {personData.fullName || '—'}
                </strong>
              </div>
              <div>
                <span>شماره پرونده: </span>
                <strong className="text-black font-bold mr-1 font-mono text-[9pt]">
                  {displayFileNumber}
                </strong>
              </div>
            </div>
          </div>

          {/* SECTION د: سایر اقدامات پاراکلینیک در صورت لزوم */}
          <div className="border border-black mb-2 flex-1 flex flex-col">
            <div className="bg-[#b8cce4] border-b border-black px-2.5 py-1 font-bold text-[8.8pt] text-black">
              د) سایر اقدامات پاراکلینیک در صورت لزوم:
            </div>
            <div className="p-2 space-y-2.5 bg-white flex-1 flex flex-col justify-between text-[8.4pt]">
              {/* CXR Findings */}
              <div className="flex items-center justify-between gap-3 border-b border-dotted border-neutral-300 pb-1.5">
                <div className="flex-1 flex items-center gap-2">
                  <span className="font-bold whitespace-nowrap text-black">
                    یافته های (P-A)CXR :
                  </span>
                  <input
                    type="text"
                    value={data.cxrFindings}
                    onChange={e => updateField('cxrFindings', e.target.value)}
                    placeholder="یافته‌های رادیوگرافی قفسه سینه..."
                    className="flex-1 bg-transparent border-b border-dotted border-black/80 px-1 py-0.5 text-[8.4pt] outline-none"
                  />
                </div>
                <div className="flex items-center gap-1 text-[8.2pt] whitespace-nowrap">
                  <span>تاریخ انجام:</span>
                  <input
                    type="text"
                    value={data.cxrDate}
                    onChange={e => updateField('cxrDate', e.target.value)}
                    placeholder="  /  / ۱۴"
                    className="w-24 text-center bg-transparent border-b border-dotted border-black/80 font-mono text-[8.2pt] outline-none"
                  />
                </div>
              </div>

              {/* ECG Findings */}
              <div className="flex items-center justify-between gap-3 border-b border-dotted border-neutral-300 pb-1.5">
                <div className="flex-1 flex items-center gap-2">
                  <span className="font-bold whitespace-nowrap text-black">
                    یافته های ECG :
                  </span>
                  <input
                    type="text"
                    value={data.ecgFindings}
                    onChange={e => updateField('ecgFindings', e.target.value)}
                    placeholder="یافته‌های نوار قلب..."
                    className="flex-1 bg-transparent border-b border-dotted border-black/80 px-1 py-0.5 text-[8.4pt] outline-none"
                  />
                </div>
                <div className="flex items-center gap-1 text-[8.2pt] whitespace-nowrap">
                  <span>تاریخ انجام:</span>
                  <input
                    type="text"
                    value={data.ecgDate}
                    onChange={e => updateField('ecgDate', e.target.value)}
                    placeholder="  /  / ۱۴"
                    className="w-24 text-center bg-transparent border-b border-dotted border-black/80 font-mono text-[8.2pt] outline-none"
                  />
                </div>
              </div>

              {/* Ultrasound / CT / Other Imaging Findings */}
              <div className="flex-1 flex flex-col pt-0.5">
                <div className="font-bold text-black mb-1">
                  نتیجه رادیوگرافی، سونوگرافی، سی تی اسکن و سایر موارد:
                </div>
                <textarea
                  value={data.otherImagingResults}
                  onChange={e => updateField('otherImagingResults', e.target.value)}
                  placeholder="نتیجه تصویربرداری‌های تکمیلی و اقدامات پاراکلینیک..."
                  rows={3}
                  className="w-full flex-1 bg-transparent border border-neutral-300 p-2 text-[8.3pt] rounded outline-none leading-relaxed resize-none focus:border-black"
                />
              </div>
            </div>
          </div>

          {/* SECTION 8: ثبت مشاوره ها و نتایج ارجاع‌ها */}
          <div className="border border-black mb-2 flex-1 flex flex-col">
            <div className="bg-[#b8cce4] border-b border-black px-2.5 py-1 font-bold text-[8.8pt] text-black">
              ۸ ثبت مشاوره ها و نتایج ارجاع‌ها:
            </div>
            <table className="w-full border-collapse text-[8.2pt] flex-1">
              <thead>
                <tr className="bg-neutral-100 border-b border-black font-bold text-center text-[8.2pt]">
                  <th className="border-l border-black py-1 px-2 w-[48%]">مشاوره یا ارجاع</th>
                  <th className="py-1 px-2 w-[52%]">نتیجه ارجاع</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black">
                {/* Referral Row 1 */}
                <tr className="border-b border-black">
                  <td className="border-l border-black p-2 align-top space-y-1.5">
                    <div className="flex items-center gap-1">
                      <span className="font-bold whitespace-nowrap">تاریخ:</span>
                      <input
                        type="text"
                        value={data.referrals[0]?.date || ''}
                        onChange={e => updateReferral(0, 'date', e.target.value)}
                        placeholder="  /  / ۱۴"
                        className="flex-1 bg-transparent border-b border-dotted border-black text-[8pt] font-mono outline-none"
                      />
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="font-bold whitespace-nowrap">علت ارجاع:</span>
                      <input
                        type="text"
                        value={data.referrals[0]?.referralReason || ''}
                        onChange={e => updateReferral(0, 'referralReason', e.target.value)}
                        placeholder="علت ارجاع به متخصص..."
                        className="flex-1 bg-transparent border-b border-dotted border-black text-[8pt] outline-none"
                      />
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="font-bold whitespace-nowrap">نوع تخصص:</span>
                      <input
                        type="text"
                        value={data.referrals[0]?.specialtyType || ''}
                        onChange={e => updateReferral(0, 'specialtyType', e.target.value)}
                        placeholder="مثال: چشم‌پزشکی / قلب و عروق / ارتوپدی..."
                        className="flex-1 bg-transparent border-b border-dotted border-black text-[8pt] outline-none"
                      />
                    </div>
                  </td>
                  <td className="p-2 align-top">
                    <textarea
                      value={data.referrals[0]?.referralResult || ''}
                      onChange={e => updateReferral(0, 'referralResult', e.target.value)}
                      placeholder="نتیجه مشاوره تخصصی و نظر پزشک معالج ارجاعی..."
                      rows={3}
                      className="w-full h-full bg-transparent border border-neutral-200 p-1.5 text-[8pt] rounded outline-none resize-none leading-relaxed focus:border-black"
                    />
                  </td>
                </tr>

                {/* Referral Row 2 */}
                <tr>
                  <td className="border-l border-black p-2 align-top space-y-1.5">
                    <div className="flex items-center gap-1">
                      <span className="font-bold whitespace-nowrap">تاریخ:</span>
                      <input
                        type="text"
                        value={data.referrals[1]?.date || ''}
                        onChange={e => updateReferral(1, 'date', e.target.value)}
                        placeholder="  /  / ۱۴"
                        className="flex-1 bg-transparent border-b border-dotted border-black text-[8pt] font-mono outline-none"
                      />
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="font-bold whitespace-nowrap">علت ارجاع:</span>
                      <input
                        type="text"
                        value={data.referrals[1]?.referralReason || ''}
                        onChange={e => updateReferral(1, 'referralReason', e.target.value)}
                        placeholder="علت ارجاع به متخصص دوم..."
                        className="flex-1 bg-transparent border-b border-dotted border-black text-[8pt] outline-none"
                      />
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="font-bold whitespace-nowrap">نوع تخصص:</span>
                      <input
                        type="text"
                        value={data.referrals[1]?.specialtyType || ''}
                        onChange={e => updateReferral(1, 'specialtyType', e.target.value)}
                        placeholder="نوع تخصص..."
                        className="flex-1 bg-transparent border-b border-dotted border-black text-[8pt] outline-none"
                      />
                    </div>
                  </td>
                  <td className="p-2 align-top">
                    <textarea
                      value={data.referrals[1]?.referralResult || ''}
                      onChange={e => updateReferral(1, 'referralResult', e.target.value)}
                      placeholder="نتیجه مشاوره تخصصی و نظر پزشک معالج ارجاعی..."
                      rows={3}
                      className="w-full h-full bg-transparent border border-neutral-200 p-1.5 text-[8pt] rounded outline-none resize-none leading-relaxed focus:border-black"
                    />
                  </td>
                </tr>
              </tbody>
            </table>
            <div className="p-1 px-3 bg-neutral-100 text-[7.8pt] text-black border-t border-black font-semibold">
              <span className="font-bold text-red-950">تذکر مهم : </span>
              درصورت نیاز به ارجاع، اعلام نظریه نهایی منوط به مشخص شدن نتیجه ارجاع خواهد بود.
            </div>
          </div>

          {/* SECTION 9: نظریه نهایی پزشک متخصص طب کار/سلامت شغلی */}
          <div className="border border-black flex-1 flex flex-col">
            <div className="bg-[#b8cce4] border-b border-black px-2.5 py-1 font-bold text-[8.8pt] text-black">
              ۹ نظریه نهایی پزشک متخصص طب کار/سلامت شغلی در خصوص کار شاغل:
            </div>

            <div className="p-2.5 space-y-2.5 bg-white flex-1 flex flex-col justify-between text-[8.5pt]">
              {/* Checkboxes: الف بلامانع، ب مشروط، ج عدم صلاحیت */}
              <div className="space-y-1.5">
                {/* الف بلامانع */}
                <div
                  className={`flex items-center gap-2 p-1 px-2 rounded cursor-pointer transition-colors border ${
                    data.fitnessResult === 'fit'
                      ? 'bg-emerald-50/80 border-emerald-600 font-bold text-emerald-950'
                      : 'border-neutral-200 hover:bg-neutral-50'
                  }`}
                  onClick={() => updateField('fitnessResult', 'fit')}
                >
                  <button
                    type="button"
                    className="cursor-pointer text-black"
                    tabIndex={-1}
                  >
                    {data.fitnessResult === 'fit' ? (
                      <CheckSquare className="w-4 h-4 text-emerald-700" />
                    ) : (
                      <Square className="w-4 h-4 text-neutral-400" />
                    )}
                  </button>
                  <span className="text-[8.7pt]">الف بلامانع</span>
                </div>

                {/* ب مشروط */}
                <div
                  className={`flex items-start gap-2 p-1 px-2 rounded cursor-pointer transition-colors border ${
                    data.fitnessResult === 'conditional'
                      ? 'bg-amber-50/80 border-amber-600 font-bold text-amber-950'
                      : 'border-neutral-200 hover:bg-neutral-50'
                  }`}
                  onClick={() => updateField('fitnessResult', 'conditional')}
                >
                  <button
                    type="button"
                    className="cursor-pointer text-black mt-0.5"
                    tabIndex={-1}
                  >
                    {data.fitnessResult === 'conditional' ? (
                      <CheckSquare className="w-4 h-4 text-amber-700" />
                    ) : (
                      <Square className="w-4 h-4 text-neutral-400" />
                    )}
                  </button>
                  <div className="flex-1 flex items-center gap-2 flex-wrap">
                    <span className="whitespace-nowrap text-[8.7pt]">ب مشروط</span>
                    <span className="whitespace-nowrap font-normal text-[8.2pt]">ذکر شروط :</span>
                    <input
                      type="text"
                      value={data.conditionalConditions}
                      onChange={e => {
                        e.stopPropagation();
                        updateField('conditionalConditions', e.target.value);
                      }}
                      placeholder="ذکر شروط و محدودیت‌های کاری..."
                      className="flex-1 min-w-[200px] bg-transparent border-b border-dotted border-black/80 px-1 text-[8.2pt] outline-none font-normal"
                    />
                  </div>
                </div>

                {/* ج عدم صلاحیت/تناسب پزشکی جهت انجام شغل مورد نظر */}
                <div
                  className={`flex items-start gap-2 p-1 px-2 rounded cursor-pointer transition-colors border ${
                    data.fitnessResult === 'unfit'
                      ? 'bg-red-50/80 border-red-600 font-bold text-red-950'
                      : 'border-neutral-200 hover:bg-neutral-50'
                  }`}
                  onClick={() => updateField('fitnessResult', 'unfit')}
                >
                  <button
                    type="button"
                    className="cursor-pointer text-black mt-0.5"
                    tabIndex={-1}
                  >
                    {data.fitnessResult === 'unfit' ? (
                      <CheckSquare className="w-4 h-4 text-red-700" />
                    ) : (
                      <Square className="w-4 h-4 text-neutral-400" />
                    )}
                  </button>
                  <div className="flex-1 flex flex-col gap-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="whitespace-nowrap text-[8.7pt]">
                        ج عدم صلاحیت/تناسب پزشکی جهت انجام شغل مورد نظر
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 w-full">
                      <span className="whitespace-nowrap font-normal text-[8.2pt]">
                        ذکر علت یا علل رد صلاحیت پزشکی :
                      </span>
                      <input
                        type="text"
                        value={data.unfitReasons}
                        onChange={e => {
                          e.stopPropagation();
                          updateField('unfitReasons', e.target.value);
                        }}
                        placeholder="علت رد صلاحیت پزشکی..."
                        className="flex-1 bg-transparent border-b border-dotted border-black/80 px-1 text-[8.2pt] outline-none font-normal"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* توصیه های پزشکی لازم */}
              <div className="flex-1 flex flex-col pt-1">
                <div className="font-bold text-black mb-1">
                  توصیه های پزشکی لازم :
                </div>
                <textarea
                  value={data.medicalRecommendations}
                  onChange={e => updateField('medicalRecommendations', e.target.value)}
                  placeholder="توصیه‌های پزشکی و بهداشتی لازم جهت حفظ سلامت شاغل..."
                  rows={3}
                  className="w-full flex-1 bg-transparent border border-neutral-300 p-2 text-[8.4pt] rounded outline-none leading-relaxed resize-none focus:border-black"
                />
              </div>

              {/* Bottom Doctor Info and Signature Block */}
              <div className="border-t border-black pt-2 flex items-center justify-between text-[8.2pt] gap-2 flex-wrap">
                <div className="flex items-center gap-1 flex-1 min-w-[280px]">
                  <span className="font-bold whitespace-nowrap">
                    مشخصات پزشک متخصص طب کار/سلامت شغلی ارائه دهنده نظر نهایی :
                  </span>
                  <div className="flex-1 flex items-center gap-1">
                    <input
                      type="text"
                      value={data.doctorName || ''}
                      onChange={e => updateField('doctorName', e.target.value)}
                      placeholder="دکتر محمد حقیقت"
                      className="flex-1 bg-transparent border-b border-dotted border-black/80 px-1 text-[8.2pt] outline-none font-bold"
                    />
                    {!isPrintPreview && !data.doctorName && (
                      <button
                        type="button"
                        onClick={() => updateField('doctorName', 'دکتر محمد حقیقت')}
                        className="text-[7.2pt] text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-1.5 py-0.5 rounded whitespace-nowrap"
                        title="درج نام پزشک متخصص طب کار"
                      >
                        درج دکتر محمد حقیقت
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4 flex-wrap">
                  <div className="flex items-center gap-1 whitespace-nowrap">
                    <span>کد معاینات سلامت شغلی:</span>
                    <input
                      type="text"
                      value={data.healthExamCode}
                      onChange={e => updateField('healthExamCode', e.target.value)}
                      placeholder="کد نظام پزشکی / سلامت شغلی"
                      className="w-28 text-center bg-transparent border-b border-dotted border-black/80 font-mono text-[8.2pt] outline-none font-bold"
                    />
                  </div>

                  <div className="flex items-center gap-1 whitespace-nowrap">
                    <span>تاریخ:</span>
                    <input
                      type="text"
                      value={data.decisionDate}
                      onChange={e => updateField('decisionDate', e.target.value)}
                      placeholder="  /  / ۱۴"
                      className="w-24 text-center bg-transparent border-b border-dotted border-black/80 font-mono text-[8.2pt] outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-1 whitespace-nowrap">
                    <span>مهر و امضاء :</span>
                    <div className="h-10 w-28 border border-neutral-400 bg-neutral-50/50 rounded flex items-center justify-center text-[7pt] text-neutral-400">
                      محل مهر و امضاء
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Page Footer: Number 6 Centered */}
        <div className="text-center font-bold text-[10pt] leading-none pt-1">
          ۶
        </div>
      </div>
    </div>
  );
};
