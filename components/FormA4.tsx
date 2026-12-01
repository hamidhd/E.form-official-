'use client';

import React from 'react';
import { MinistryLogo } from './MinistryLogo';
import { Person } from '@/lib/personnelData';
import { HAZARD_CATEGORIES } from '@/lib/hazardsData';
import { getTodayShamsiDate } from '@/lib/dateUtils';
import { AudiometryDataState, INITIAL_AUDIOMETRY_STATE } from './AudiometryFormA4';
import {
  MedicalHistoryState,
  PhysicalExamState,
  ParaclinicalAndFitnessState,
  FinalMedicalOpinionState,
} from '@/lib/occupationalExamTypes';

export interface FormDataState {
  examType: 'initial' | 'periodic' | 'special';
  periodicTurn: string;
  examDate: string;
  fileNumber: string;
  employeeId: string;
  
  // Section 1
  fullName: string;
  fatherName: string;
  gender: 'male' | 'female' | '';
  marital: 'married' | 'single' | '';
  childrenCount: string;
  birthYear: string;
  nationalId: string;
  militaryStatus: 'served' | 'exempt' | '';
  militaryBranch: string;
  exemptionReason: string;
  workplaceAddress: string;

  // Section 2
  curJobTitle: string;
  curJobDuty: string;
  curJobStartDate: string;
  curJobEndDate: string;
  curJobChangeReason: string;

  prvJobTitle: string;
  prvJobDuty: string;
  prvJobStartDate: string;
  prvJobEndDate: string;
  prvJobChangeReason: string;

  // Section 3: Hazards checked keys
  curHazards: Record<string, boolean>;
  prvHazards: Record<string, boolean>;

  // Box below Section 3
  previousJobHazards: string;

  // Section 4 & 5
  hazardNotes: string;
  expertOpinion: string;

  // Section 6
  expertName: string;
  signDate: string;

  // Page 2: Audiometry & Audiogram (شنوایی‌سنجی پشت برگه)
  audiometry?: AudiometryDataState;

  // Pages 3-5: Additional Occupational Health Pages
  medicalHistory?: MedicalHistoryState;
  physicalExam?: PhysicalExamState;
  paraclinical?: ParaclinicalAndFitnessState;

  // Page 6: Final Medical Opinion (نظریه نهایی و اقدامات پاراکلینیک)
  finalOpinion?: FinalMedicalOpinionState;
}

interface FormA4Props {
  data: FormDataState;
  onChange: (updater: (prev: FormDataState) => FormDataState) => void;
  isPrintPreview?: boolean;
}

export const FormA4: React.FC<FormA4Props> = ({ data, onChange, isPrintPreview = false }) => {
  const curHazards = data?.curHazards || {};
  const prvHazards = data?.prvHazards || {};

  const updateField = <K extends keyof FormDataState>(key: K, value: FormDataState[K]) => {
    onChange(prev => {
      const updated = { ...prev, [key]: value };
      // شماره پرونده با کد پرسنلی دقیقا مشابه یکدیگر باشند
      if (key === 'fileNumber') {
        updated.employeeId = value as string;
      } else if (key === 'employeeId') {
        updated.fileNumber = value as string;
      }
      return updated;
    });
  };

  const toggleCurHazard = (hazardId: string) => {
    onChange(prev => {
      const prevHazards = prev?.curHazards || {};
      return {
        ...prev,
        curHazards: {
          ...prevHazards,
          [hazardId]: !prevHazards[hazardId],
        },
      };
    });
  };

  const togglePrvHazard = (hazardId: string) => {
    onChange(prev => {
      const prevHazards = prev?.prvHazards || {};
      return {
        ...prev,
        prvHazards: {
          ...prevHazards,
          [hazardId]: !prevHazards[hazardId],
        },
      };
    });
  };

  return (
    <div
      id="printable-a4-form"
      className="a4-sheet bg-white text-black mx-auto select-text shadow-2xl print:shadow-none border border-black"
      style={{
        width: '210mm',
        minHeight: '296mm',
        maxHeight: '296mm',
        boxSizing: 'border-box',
        padding: '5mm 7mm 4mm 7mm',
        fontFamily: "'Vazirmatn', 'Tahoma', 'B Nazanin', Arial, sans-serif",
        fontSize: '8.8pt',
        lineHeight: 1.35,
        position: 'relative',
        overflow: 'hidden',
      }}
      dir="rtl"
    >
      {/* Top Center: «به نام خدا» */}
      <div className="text-center font-bold text-[10pt] mb-1 leading-none tracking-wide text-black">
        «به نام خدا»
      </div>

      {/* TOP HEADER TABLE */}
      <table className="w-full border-collapse border border-black mb-[4px] text-[8pt]">
        <tbody>
          <tr>
            {/* Right: Ministry of Health Logo & Name */}
            <td className="border border-black p-1 text-center align-middle w-[37%] bg-white">
              <div className="flex flex-col items-center justify-center py-0.5">
                <MinistryLogo size={38} className="mb-0.5" />
                <div className="font-bold text-[8.8pt] leading-tight text-black">
                  وزارت بهداشت، درمان و آموزش پزشکی
                </div>
                <div className="text-[7.8pt] font-medium leading-tight text-neutral-900 mt-0.5">
                  معاونت بهداشت - مرکز سلامت محیط و کار
                </div>
                <div className="text-[8.5pt] font-bold leading-tight text-black mt-0.5">
                  پرونده پزشکی شاغل
                </div>
              </div>
            </td>

            {/* Middle: Examination Details (4 Rows) */}
            <td className="border border-black p-0 align-top w-[48%]">
              <table className="w-full border-collapse text-[8pt]">
                <tbody>
                  {/* Row 1: Exam Type */}
                  <tr className="border-b border-black">
                    <td className="p-1 px-2 align-middle">
                      <div className="flex items-center gap-6 text-[8pt]">
                        <span className="font-bold whitespace-nowrap">نوع معاینات:</span>
                        <label
                          className="inline-flex items-center gap-1.5 cursor-pointer select-none"
                          onClick={() => updateField('examType', 'periodic')}
                        >
                          <span className="text-[10pt] leading-none">
                            {data.examType === 'periodic' ? '◉' : '○'}
                          </span>
                          <span className={data.examType === 'periodic' ? 'font-bold text-black' : 'text-neutral-800'}>
                            دوره‌ای
                          </span>
                        </label>
                        <label
                          className="inline-flex items-center gap-1.5 cursor-pointer select-none"
                          onClick={() => updateField('examType', 'initial')}
                        >
                          <span className="text-[10pt] leading-none">
                            {data.examType === 'initial' ? '◉' : '○'}
                          </span>
                          <span className={data.examType === 'initial' ? 'font-bold text-black' : 'text-neutral-800'}>
                            بدو استخدام
                          </span>
                        </label>
                      </div>
                    </td>
                  </tr>

                  {/* Row 2: Date */}
                  <tr className="border-b border-black">
                    <td className="p-1 px-1.5 align-middle h-[21px]">
                      <div className="flex items-center text-[8pt]">
                        <span className="font-bold ml-2">تاریخ:</span>
                        <input
                          type="text"
                          value={data.examDate || getTodayShamsiDate()}
                          onChange={e => updateField('examDate', e.target.value)}
                          placeholder={getTodayShamsiDate()}
                          className="flex-1 bg-transparent border-none outline-none font-medium text-[8pt]"
                        />
                      </div>
                    </td>
                  </tr>

                  {/* Row 3: File Number */}
                  <tr className="border-b border-black">
                    <td className="p-1 px-1.5 align-middle h-[21px]">
                      <div className="flex items-center text-[8pt]">
                        <span className="font-bold ml-2">شماره پرونده:</span>
                        <input
                          type="text"
                          value={data.fileNumber}
                          onChange={e => updateField('fileNumber', e.target.value)}
                          placeholder="شماره پرونده سلامت"
                          className="flex-1 bg-transparent border-none outline-none font-medium text-[8pt]"
                        />
                      </div>
                    </td>
                  </tr>

                  {/* Row 4: Employee ID */}
                  <tr>
                    <td className="p-1 px-1.5 align-middle h-[21px]">
                      <div className="flex items-center text-[8pt]">
                        <span className="font-bold ml-2">شماره استخدامی شاغل:</span>
                        <input
                          type="text"
                          value={data.employeeId}
                          onChange={e => updateField('employeeId', e.target.value)}
                          placeholder="کد پرسنلی"
                          className="flex-1 bg-transparent border-none outline-none font-bold text-[8.5pt]"
                        />
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </td>

            {/* Left: Photo Box */}
            <td className="border border-black p-1 text-center align-middle w-[15%] bg-neutral-50/50">
              <div className="border border-dashed border-neutral-600 h-[88px] flex flex-col items-center justify-center text-[7.5pt] text-neutral-700 leading-tight p-0.5">
                <span>محل</span>
                <span>الصاق</span>
                <span>عکس</span>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      {/* SECTION 1: مشخصات فردی شاغل */}
      <div className="mb-[4px] border border-black">
        {/* Section 1 Header Banner */}
        <div className="bg-[#b8cce4] border-b border-black px-2 py-[2px] font-bold text-[8.8pt] text-black">
          -1 مشخصات فردی شاغل:
        </div>

        {/* Section 1 Content Fields */}
        <div className="p-1.5 text-[8pt] space-y-1 bg-white">
          {/* Line 1 */}
          <div className="flex items-center justify-between flex-wrap gap-x-3 gap-y-1">
            <div className="flex items-center min-w-[200px] flex-1">
              <span className="font-bold whitespace-nowrap ml-1">نام و نام خانوادگی:</span>
              <input
                type="text"
                value={data.fullName}
                onChange={e => updateField('fullName', e.target.value)}
                placeholder=""
                className="flex-1 bg-transparent border-b border-dotted border-black/70 px-1 font-bold outline-none text-[8.5pt]"
              />
            </div>

            <div className="flex items-center min-w-[130px]">
              <span className="font-bold whitespace-nowrap ml-1">نام پدر:</span>
              <input
                type="text"
                value={data.fatherName}
                onChange={e => updateField('fatherName', e.target.value)}
                placeholder=""
                className="w-24 bg-transparent border-b border-dotted border-black/70 px-1 outline-none text-[8pt]"
              />
            </div>

            <div className="flex items-center gap-2 whitespace-nowrap">
              <span className="font-bold">جنس:</span>
              <label
                className="inline-flex items-center gap-1 cursor-pointer"
                onClick={() => updateField('gender', 'male')}
              >
                <span className="text-[10pt] leading-none">{data.gender === 'male' ? '◉' : '○'}</span>
                <span>مرد</span>
              </label>
              <label
                className="inline-flex items-center gap-1 cursor-pointer"
                onClick={() => updateField('gender', 'female')}
              >
                <span className="text-[10pt] leading-none">{data.gender === 'female' ? '◉' : '○'}</span>
                <span>زن</span>
              </label>
            </div>

            <div className="flex items-center gap-2 whitespace-nowrap">
              <span className="font-bold">وضعیت تاهل:</span>
              <label
                className="inline-flex items-center gap-1 cursor-pointer"
                onClick={() => updateField('marital', 'married')}
              >
                <span className="text-[10pt] leading-none">{data.marital === 'married' ? '◉' : '○'}</span>
                <span>متاهل</span>
              </label>
              <label
                className="inline-flex items-center gap-1 cursor-pointer"
                onClick={() => updateField('marital', 'single')}
              >
                <span className="text-[10pt] leading-none">{data.marital === 'single' ? '◉' : '○'}</span>
                <span>مجرد</span>
              </label>
            </div>

            <div className="flex items-center whitespace-nowrap">
              <span className="font-bold ml-1">تعداد فرزند:</span>
              <input
                type="text"
                value={data.childrenCount}
                onChange={e => updateField('childrenCount', e.target.value)}
                placeholder=""
                className="w-8 text-center bg-transparent border-b border-dotted border-black/70 outline-none text-[8pt]"
              />
            </div>
          </div>

          {/* Line 2: تاریخ تولد و کد ملی (پشت سرهم و بدون فاصله اضافه) */}
          <div className="flex items-center gap-x-8 flex-wrap gap-y-1">
            <div className="flex items-center">
              <span className="font-bold whitespace-nowrap ml-1.5">تاریخ تولد:</span>
              <input
                type="text"
                value={data.birthYear}
                onChange={e => updateField('birthYear', e.target.value)}
                placeholder="روز/ماه/سال"
                className="w-28 text-center bg-transparent border-b border-dotted border-black/70 px-1 font-mono outline-none text-[8pt]"
              />
            </div>

            <div className="flex items-center">
              <span className="font-bold whitespace-nowrap ml-1.5">کد ملی:</span>
              <input
                type="text"
                value={data.nationalId}
                onChange={e => updateField('nationalId', e.target.value)}
                placeholder=""
                className="w-36 text-center bg-transparent border-b border-dotted border-black/70 px-1 font-mono outline-none text-[8.5pt]"
              />
            </div>
          </div>

          {/* Line 3: وضعیت نظام وظیفه (شروع دقیقاً از سرخط و پیوستگی کامل جملات) */}
          <div className="flex items-center gap-x-3 flex-wrap gap-y-1">
            <span className="font-bold whitespace-nowrap">وضعیت نظام وظیفه:</span>
            <label
              className="inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              onClick={() => updateField('militaryStatus', 'served')}
            >
              <span className="text-[10pt] leading-none">{data.militaryStatus === 'served' ? '◉' : '○'}</span>
              <span>خدمت کرده</span>
            </label>

            <div className="flex items-center whitespace-nowrap">
              <span className="font-bold mr-1.5 ml-1">رسته خدمت:</span>
              <input
                type="text"
                value={data.militaryBranch}
                onChange={e => updateField('militaryBranch', e.target.value)}
                placeholder=""
                className="w-24 bg-transparent border-b border-dotted border-black/70 px-1 outline-none text-[7.8pt]"
              />
            </div>

            <label
              className="inline-flex items-center gap-1 cursor-pointer whitespace-nowrap mr-1"
              onClick={() => updateField('militaryStatus', 'exempt')}
            >
              <span className="text-[10pt] leading-none">{data.militaryStatus === 'exempt' ? '◉' : '○'}</span>
              <span>معافیت پزشکی</span>
            </label>

            <div className="flex items-center flex-1 min-w-[200px] whitespace-nowrap">
              <span className="font-bold mr-1.5 ml-1">علت معافیت پزشکی:</span>
              <input
                type="text"
                value={data.exemptionReason}
                onChange={e => updateField('exemptionReason', e.target.value)}
                placeholder=""
                className="flex-1 bg-transparent border-b border-dotted border-black/70 px-1 outline-none text-[7.8pt]"
              />
            </div>
          </div>

          {/* Line 4: آدرس و تلفن محل کار */}
          <div className="flex items-center w-full">
            <span className="font-bold whitespace-nowrap ml-1.5">آدرس و تلفن محل کار:</span>
            <input
              type="text"
              value={data.workplaceAddress}
              onChange={e => updateField('workplaceAddress', e.target.value)}
              placeholder="شهرک صنعتی شرق بلوار جمهوری نبش میدان نبوت  شرکت دانیال استیل"
              className="flex-1 bg-transparent border-b border-dotted border-black/70 px-1 outline-none text-[8pt]"
            />
          </div>
        </div>
      </div>

      {/* SECTION 2: سوابق شغلی */}
      <div className="mb-[4px] border border-black">
        {/* Section 2 Header Banner */}
        <div className="bg-[#b8cce4] border-b border-black px-2 py-[2px] font-bold text-[8.8pt] text-black">
          -2 سوابق شغلی:
        </div>

        {/* Section 2 Table */}
        <table className="w-full border-collapse text-[8pt]">
          <thead>
            <tr className="bg-neutral-100/70 border-b border-black">
              <th className="border-l border-black p-1 text-center font-bold w-[14%]">مشاغل</th>
              <th className="border-l border-black p-1 text-center font-bold w-[25%]">عنوان /سمت</th>
              <th className="border-l border-black p-1 text-center font-bold w-[25%]">وظیفه محوله</th>
              <th className="border-l border-black p-0 text-center font-bold w-[19%]">
                <div className="border-b border-black py-0.5">تاریخ اشتغال</div>
                <div className="grid grid-cols-2 text-[7.5pt]">
                  <div className="border-l border-black py-0.5">از</div>
                  <div className="py-0.5">تا</div>
                </div>
              </th>
              <th className="p-1 text-center font-bold w-[17%]">علت تغییر شغل</th>
            </tr>
          </thead>
          <tbody>
            {/* Row 1: مشاغل فعلی */}
            <tr className="border-b border-black">
              <td className="border-l border-black p-1 text-center font-bold bg-neutral-50">
                مشاغل فعلی
              </td>
              <td className="border-l border-black p-1">
                <input
                  type="text"
                  value={data.curJobTitle}
                  onChange={e => updateField('curJobTitle', e.target.value)}
                  className="w-full bg-transparent border-none outline-none font-medium text-[8pt]"
                  placeholder="عنوان شغل فعلی"
                />
              </td>
              <td className="border-l border-black p-1">
                <input
                  type="text"
                  value={data.curJobDuty}
                  onChange={e => updateField('curJobDuty', e.target.value)}
                  className="w-full bg-transparent border-none outline-none text-[8pt]"
                  placeholder="واحد / وظیفه محوله"
                />
              </td>
              <td className="border-l border-black p-0">
                <div className="grid grid-cols-2 h-full">
                  <input
                    type="text"
                    value={data.curJobStartDate}
                    onChange={e => updateField('curJobStartDate', e.target.value)}
                    className="border-l border-black p-1 text-center bg-transparent outline-none text-[7.5pt]"
                    placeholder="از تاریخ"
                  />
                  <input
                    type="text"
                    value={data.curJobEndDate}
                    onChange={e => updateField('curJobEndDate', e.target.value)}
                    className="p-1 text-center bg-transparent outline-none text-[7.5pt]"
                    placeholder="تا تاریخ"
                  />
                </div>
              </td>
              <td className="p-1">
                <input
                  type="text"
                  value={data.curJobChangeReason}
                  onChange={e => updateField('curJobChangeReason', e.target.value)}
                  className="w-full bg-transparent border-none outline-none text-[7.5pt]"
                />
              </td>
            </tr>

            {/* Row 2: مشاغل قبلی */}
            <tr>
              <td className="border-l border-black p-1 text-center font-bold bg-neutral-50">
                مشاغل قبلی
              </td>
              <td className="border-l border-black p-1">
                <input
                  type="text"
                  value={data.prvJobTitle}
                  onChange={e => updateField('prvJobTitle', e.target.value)}
                  className="w-full bg-transparent border-none outline-none text-[8pt]"
                  placeholder="سوابق گذشته"
                />
              </td>
              <td className="border-l border-black p-1">
                <input
                  type="text"
                  value={data.prvJobDuty}
                  onChange={e => updateField('prvJobDuty', e.target.value)}
                  className="w-full bg-transparent border-none outline-none text-[8pt]"
                />
              </td>
              <td className="border-l border-black p-0">
                <div className="grid grid-cols-2 h-full">
                  <input
                    type="text"
                    value={data.prvJobStartDate}
                    onChange={e => updateField('prvJobStartDate', e.target.value)}
                    className="border-l border-black p-1 text-center bg-transparent border-none outline-none text-[7.5pt]"
                    placeholder="از تاریخ"
                  />
                  <div className="relative flex items-center h-full">
                    <input
                      type="text"
                      value={data.prvJobEndDate}
                      onChange={e => updateField('prvJobEndDate', e.target.value)}
                      className="w-full p-1 text-center bg-transparent border-none outline-none text-[7.5pt]"
                      placeholder="تاکنون / تاریخ"
                    />
                    {!isPrintPreview && data.prvJobEndDate !== 'تاکنون' && (
                      <button
                        type="button"
                        onClick={() => updateField('prvJobEndDate', 'تاکنون')}
                        className="absolute left-0.5 text-[6.5pt] bg-blue-100 hover:bg-blue-200 text-blue-800 px-1 py-0.5 rounded leading-none no-print cursor-pointer"
                        title="تنظیم به «تاکنون» برای شغل قبلی"
                      >
                        تاکنون
                      </button>
                    )}
                  </div>
                </div>
              </td>
              <td className="p-1">
                <input
                  type="text"
                  value={data.prvJobChangeReason}
                  onChange={e => updateField('prvJobChangeReason', e.target.value)}
                  className="w-full bg-transparent border-none outline-none text-[7.5pt]"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* SECTION 3: ارزیابی عوامل زیان آور شغلی (مشاغل فعلی) */}
      <div className="mb-[3.5px] border border-black">
        {/* Section 3 Header Banner */}
        <div className="bg-[#b8cce4] border-b border-black px-2 py-[2px] font-bold text-[8.6pt] text-black">
          -3 ارزیابی عوامل زیان آور شغلی (مشاغل فعلی):
        </div>

        {/* Section 3 Table - Current Jobs */}
        <table className="w-full border-collapse text-[7.6pt]">
          <thead>
            <tr className="bg-neutral-100/70 border-b border-black">
              {HAZARD_CATEGORIES.map(cat => (
                <th
                  key={cat.id}
                  className="border-l last:border-l-0 border-black p-0.5 text-center font-bold"
                  style={{ width: `${100 / HAZARD_CATEGORIES.length}%` }}
                >
                  {cat.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              {HAZARD_CATEGORIES.map(cat => (
                <td
                  key={`cur-${cat.id}`}
                  className="border-l last:border-l-0 border-black p-1 align-top"
                >
                  <div className="space-y-[0.5px]">
                    {cat.items.map(item => {
                      const isChecked = !!curHazards[item.id];
                      return (
                        <div
                          key={item.id}
                          className="flex items-start gap-1 cursor-pointer select-none leading-snug hover:bg-blue-50/50 py-[0.5px] rounded"
                          onClick={() => toggleCurHazard(item.id)}
                        >
                          <span className="text-[9pt] leading-none flex-shrink-0 mt-[1px]">
                            {isChecked ? '●' : '○'}
                          </span>
                          <span className={`text-[7.4pt] ${isChecked ? 'font-bold text-black' : 'text-neutral-800'}`}>
                            {item.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {/* عوامل زیان آور مشاغل قبلی (جدول کاملاً مشابه) */}
      <div className="mb-[3.5px] border border-black">
        {/* Previous Jobs Hazards Header Banner */}
        <div className="bg-[#b8cce4] border-b border-black px-2 py-[2px] font-bold text-[8.6pt] text-black">
          عوامل زیان آور مشاغل قبلی:
        </div>

        {/* Section 3 Table - Previous Jobs */}
        <table className="w-full border-collapse text-[7.6pt]">
          <thead>
            <tr className="bg-neutral-100/70 border-b border-black">
              {HAZARD_CATEGORIES.map(cat => (
                <th
                  key={cat.id}
                  className="border-l last:border-l-0 border-black p-0.5 text-center font-bold"
                  style={{ width: `${100 / HAZARD_CATEGORIES.length}%` }}
                >
                  {cat.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              {HAZARD_CATEGORIES.map(cat => (
                <td
                  key={`prv-${cat.id}`}
                  className="border-l last:border-l-0 border-black p-1 align-top"
                >
                  <div className="space-y-[0.5px]">
                    {cat.items.map(item => {
                      const isChecked = !!prvHazards[item.id];
                      return (
                        <div
                          key={item.id}
                          className="flex items-start gap-1 cursor-pointer select-none leading-snug hover:bg-blue-50/50 py-[0.5px] rounded"
                          onClick={() => togglePrvHazard(item.id)}
                        >
                          <span className="text-[9pt] leading-none flex-shrink-0 mt-[1px]">
                            {isChecked ? '●' : '○'}
                          </span>
                          <span className={`text-[7.4pt] ${isChecked ? 'font-bold text-black' : 'text-neutral-800'}`}>
                            {item.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {/* SECTION 4: توضیحات لازم در خصوص موارد ثبت شده در جدول و نتایج اندازه‌گیری‌ها */}
      <div className="mb-[4px] border border-black p-2 bg-white">
        <div className="font-bold text-[8.4pt] mb-1 text-black">
          توضیحات لازم در خصوص موارد ثبت شده در جدول و ثبت نتایج اندازه گیریها :
        </div>
        <textarea
          value={data.hazardNotes}
          onChange={e => updateField('hazardNotes', e.target.value)}
          placeholder={isPrintPreview ? '' : "نتایج اندازه‌گیری‌های عوامل زیان‌آور (تراز صوت dB، میزان گرد و غبار، غلظت گازها و استرس حرارتی)..."}
          readOnly={isPrintPreview}
          className="w-full h-[85px] text-[7.8pt] leading-relaxed bg-transparent border-none outline-none resize-none p-0 font-medium overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        />
      </div>

      {/* SECTION 5: نظریه کارشناسی بهداشت حرفه‌ای در خصوص شرایط محیط کار */}
      <div className="mb-[4px] border border-black p-2 bg-white">
        <div className="font-bold text-[8.4pt] mb-1 text-black">
          نظریه کارشناسی بهداشت حرفه ای در خصوص شرایط محیط کار:
        </div>
        <textarea
          value={data.expertOpinion}
          onChange={e => updateField('expertOpinion', e.target.value)}
          placeholder={isPrintPreview ? '' : "ارزیابی کلی شرایط مواجهه شغلی و توصیه‌های ایمنی، بهداشتی و کنترلی مهندسی/مدیریتی/فردی..."}
          readOnly={isPrintPreview}
          className="w-full h-[125px] text-[7.8pt] leading-relaxed bg-transparent border-none outline-none resize-none p-0 font-normal overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        />
      </div>

      {/* SECTION 6: مشخصات و امضای کارشناس */}
      <div className="border border-black p-2 px-3 mb-[2px] bg-white text-[8.2pt]">
        <div className="flex items-center justify-between">
          <div className="flex items-center flex-1 min-w-[220px]">
            <span className="font-bold whitespace-nowrap ml-1.5">نام و نام خانوادگی کارشناس بهداشت حرفه ای:</span>
            <input
              type="text"
              value={data.expertName}
              onChange={e => updateField('expertName', e.target.value)}
              className="flex-1 bg-transparent border-none outline-none font-bold text-[8.8pt]"
            />
          </div>

          <div className="flex items-center px-4">
            <span className="font-bold ml-1.5 whitespace-nowrap">تاریخ:</span>
            <input
              type="text"
              value={data.signDate || getTodayShamsiDate()}
              onChange={e => updateField('signDate', e.target.value)}
              placeholder={getTodayShamsiDate()}
              className="w-24 text-center bg-transparent border-none outline-none font-medium text-[8.5pt]"
            />
          </div>

          <div className="w-36 text-left pl-2 font-bold whitespace-nowrap">
            مهر و امضاء :
          </div>
        </div>
      </div>

      {/* PAGE FOOTER: Page Number "۱" */}
      <div className="text-center font-bold text-[9pt] leading-none pt-1">
        ۱
      </div>
    </div>
  );
};
