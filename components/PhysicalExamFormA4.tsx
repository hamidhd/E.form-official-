'use client';

import React from 'react';
import {
  PhysicalExamState,
  INITIAL_PHYSICAL_EXAM_STATE,
  Page4OrganKey,
  Page4ExamState,
} from '@/lib/occupationalExamTypes';
import { Sparkles, RotateCcw } from 'lucide-react';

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

interface PhysicalExamFormA4Props {
  personData: PersonHeaderData;
  data?: PhysicalExamState;
  onChange: (updater: (prev: PhysicalExamState) => PhysicalExamState) => void;
  isPrintPreview?: boolean;
}

interface Page4OrganDefinition {
  id: Page4OrganKey;
  title: string;
  symptoms: string[];
  signs: string[];
}

const PAGE4_ORGANS: Page4OrganDefinition[] = [
  {
    id: 'respiratory',
    title: 'ریه',
    symptoms: [
      'سرفه',
      'خلط',
      'تنگی نفس کوششی',
      'خس خس سینه',
    ],
    signs: [
      'وضعیت ظاهری غیر طبیعی قفسه سینه',
      'خشونت صدا',
      'ویزینگ',
      'کراکل',
      'تاکی پنه',
      'کاهش صداهای ریوی',
    ],
  },
  {
    id: 'cardiovascular',
    title: 'قلب و عروق',
    symptoms: [
      'درد قفسه سینه',
      'تپش قلب',
      'تنگی نفس ناگهانی شبانه',
      'تنگی نفس در وضعیت خوابیده',
      'سیانوز',
      'سابقه سنکوپ',
    ],
    signs: [
      'S1S2 غیر طبیعی',
      'صدای اضافی قلب',
      'آریتمی',
      'واریس اندام تحتانی',
      'واریس اندام فوقانی',
      'ادم اندام',
    ],
  },
  {
    id: 'abdomenPelvis',
    title: 'شکم و لگن',
    symptoms: [
      'بی اشتهایی',
      'تهوع',
      'استفراغ',
      'درد شکم',
      'سوزش سر دل',
      'اسهال',
      'یبوست',
      'مدفوع قیری',
      'خون روشن در مدفوع',
      'اختلال در بلع',
    ],
    signs: [
      'تندرنس شکمی',
      'ریباند تندرنس',
      'هپاتومگالی',
      'اسپلنومگالی',
      'آسیت',
      'توده شکمی',
      'دیستانسیون شکمی',
    ],
  },
  {
    id: 'genitourinary',
    title: 'کلیه و مجاری ادراری، تناسلی',
    symptoms: [
      'سوزش ادرار',
      'تکرر ادرار',
      'ادرار خونی',
      'درد پهلو',
      'احساس سنگینی یا توده در بیضه',
    ],
    signs: [
      'تندرنس CVA',
      'واریکوسل',
    ],
  },
  {
    id: 'musculoskeletal',
    title: 'اسکلتی و عضلانی',
    symptoms: [
      'خشکی مفصل',
      'کمر درد',
      'درد زانو',
      'درد شانه',
      'درد سایر مفاصل',
    ],
    signs: [
      'محدودیت حرکتی مفصل',
      'کاهش قدرت عضلانی در اندام فوقانی',
      'کاهش قدرت عضلانی در اندام تحتانی',
      'اسکولیوز',
      'امپوتاسیون',
      'تست SLR مثبت',
      'تست Reverse-SLR مثبت',
    ],
  },
  {
    id: 'nervousSystem',
    title: 'سیستم عصبی',
    symptoms: [
      'سر درد',
      'گیجی',
      'لرزش',
      'اختلال حافظه',
      'سابقه صرع/تشنج',
      'گزگز و مورمور انگشتان دست',
    ],
    signs: [
      'رفلکس زانوی غیر طبیعی',
      'رفلکس آشیل غیر طبیعی',
      'تست رومبرگ مختل',
      'ترمور',
      'اختلال حسی اندام‌ها',
      'تست فالن مثبت',
      'تست تینل مثبت',
    ],
  },
  {
    id: 'psychiatric',
    title: 'اعصاب و روان',
    symptoms: [
      'عصبانیت بیش از حد',
      'پرخاشگری',
      'اضطراب',
      'خلق پایین',
      'کاهش انگیزه',
    ],
    signs: [
      'هذیان',
      'توهم',
      'اختلال اورینتاسیون',
    ],
  },
];

export const PhysicalExamFormA4: React.FC<PhysicalExamFormA4Props> = ({
  personData,
  data: propData,
  onChange,
  isPrintPreview = false,
}) => {
  const page4Exam: Page4ExamState = propData?.page4Exam || INITIAL_PHYSICAL_EXAM_STATE.page4Exam!;

  const toggleOrganSymptom = (organKey: Page4OrganKey, symptom: string) => {
    onChange(prev => {
      const current = prev || INITIAL_PHYSICAL_EXAM_STATE;
      const currentP4 = current.page4Exam || INITIAL_PHYSICAL_EXAM_STATE.page4Exam!;
      const organ = currentP4.organs[organKey] || { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true };
      const exists = organ.symptoms.includes(symptom);
      const nextSymptoms = exists ? organ.symptoms.filter(s => s !== symptom) : [...organ.symptoms, symptom];
      return {
        ...current,
        page4Exam: {
          ...currentP4,
          organs: {
            ...currentP4.organs,
            [organKey]: {
              ...organ,
              symptoms: nextSymptoms,
              withoutSymptom: nextSymptoms.length === 0,
            },
          },
        },
      };
    });
  };

  const toggleOrganSign = (organKey: Page4OrganKey, sign: string) => {
    onChange(prev => {
      const current = prev || INITIAL_PHYSICAL_EXAM_STATE;
      const currentP4 = current.page4Exam || INITIAL_PHYSICAL_EXAM_STATE.page4Exam!;
      const organ = currentP4.organs[organKey] || { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true };
      const exists = organ.signs.includes(sign);
      const nextSigns = exists ? organ.signs.filter(s => s !== sign) : [...organ.signs, sign];
      return {
        ...current,
        page4Exam: {
          ...currentP4,
          organs: {
            ...currentP4.organs,
            [organKey]: {
              ...organ,
              signs: nextSigns,
              withoutSign: nextSigns.length === 0,
            },
          },
        },
      };
    });
  };

  const toggleWithoutSymptom = (organKey: Page4OrganKey) => {
    onChange(prev => {
      const current = prev || INITIAL_PHYSICAL_EXAM_STATE;
      const currentP4 = current.page4Exam || INITIAL_PHYSICAL_EXAM_STATE.page4Exam!;
      const organ = currentP4.organs[organKey] || { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true };
      const nextWithout = !organ.withoutSymptom;
      return {
        ...current,
        page4Exam: {
          ...currentP4,
          organs: {
            ...currentP4.organs,
            [organKey]: {
              ...organ,
              withoutSymptom: nextWithout,
              symptoms: nextWithout ? [] : organ.symptoms,
            },
          },
        },
      };
    });
  };

  const toggleWithoutSign = (organKey: Page4OrganKey) => {
    onChange(prev => {
      const current = prev || INITIAL_PHYSICAL_EXAM_STATE;
      const currentP4 = current.page4Exam || INITIAL_PHYSICAL_EXAM_STATE.page4Exam!;
      const organ = currentP4.organs[organKey] || { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true };
      const nextWithout = !organ.withoutSign;
      return {
        ...current,
        page4Exam: {
          ...currentP4,
          organs: {
            ...currentP4.organs,
            [organKey]: {
              ...organ,
              withoutSign: nextWithout,
              signs: nextWithout ? [] : organ.signs,
            },
          },
        },
      };
    });
  };

  const updateOrganNotes = (organKey: Page4OrganKey, notes: string) => {
    onChange(prev => {
      const current = prev || INITIAL_PHYSICAL_EXAM_STATE;
      const currentP4 = current.page4Exam || INITIAL_PHYSICAL_EXAM_STATE.page4Exam!;
      const organ = currentP4.organs[organKey] || { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true };
      return {
        ...current,
        page4Exam: {
          ...currentP4,
          organs: {
            ...currentP4.organs,
            [organKey]: {
              ...organ,
              notes,
            },
          },
        },
      };
    });
  };

  const updateOrganOtherSymptom = (organKey: Page4OrganKey, otherSymptom: string) => {
    onChange(prev => {
      const current = prev || INITIAL_PHYSICAL_EXAM_STATE;
      const currentP4 = current.page4Exam || INITIAL_PHYSICAL_EXAM_STATE.page4Exam!;
      const organ = currentP4.organs[organKey] || { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true };
      return {
        ...current,
        page4Exam: {
          ...currentP4,
          organs: {
            ...currentP4.organs,
            [organKey]: {
              ...organ,
              otherSymptom,
            },
          },
        },
      };
    });
  };

  const updateOrganOtherSign = (organKey: Page4OrganKey, otherSign: string) => {
    onChange(prev => {
      const current = prev || INITIAL_PHYSICAL_EXAM_STATE;
      const currentP4 = current.page4Exam || INITIAL_PHYSICAL_EXAM_STATE.page4Exam!;
      const organ = currentP4.organs[organKey] || { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true };
      return {
        ...current,
        page4Exam: {
          ...currentP4,
          organs: {
            ...currentP4.organs,
            [organKey]: {
              ...organ,
              otherSign,
            },
          },
        },
      };
    });
  };

  const updateOtherFindings = (otherFindings: string) => {
    onChange(prev => {
      const current = prev || INITIAL_PHYSICAL_EXAM_STATE;
      const currentP4 = current.page4Exam || INITIAL_PHYSICAL_EXAM_STATE.page4Exam!;
      return {
        ...current,
        page4Exam: {
          ...currentP4,
          otherFindings,
        },
      };
    });
  };

  const updateDoctorExamDate = (examDate: string) => {
    onChange(prev => {
      const current = prev || INITIAL_PHYSICAL_EXAM_STATE;
      const currentP4 = current.page4Exam || INITIAL_PHYSICAL_EXAM_STATE.page4Exam!;
      return {
        ...current,
        page4Exam: {
          ...currentP4,
          doctorInfo: {
            ...currentP4.doctorInfo,
            examDate,
          },
        },
      };
    });
  };

  const setAllNormal = () => {
    onChange(prev => ({
      ...(prev || INITIAL_PHYSICAL_EXAM_STATE),
      page4Exam: {
        organs: {
          respiratory: { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true, otherSymptom: '', otherSign: '' },
          cardiovascular: { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true, otherSymptom: '', otherSign: '' },
          abdomenPelvis: { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true, otherSymptom: '', otherSign: '' },
          genitourinary: { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true, otherSymptom: '', otherSign: '' },
          musculoskeletal: { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true, otherSymptom: '', otherSign: '' },
          nervousSystem: { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true, otherSymptom: '', otherSign: '' },
          psychiatric: { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true, otherSymptom: '', otherSign: '' },
        },
        otherFindings: '',
        doctorInfo: {
          doctorName: 'دکتر محمد حقیقت',
          medicalCouncilCode: '142850',
          examDate: personData.examDate || '1403/07/20',
        },
      },
    }));
  };

  const clearForm = () => {
    onChange(prev => ({
      ...(prev || INITIAL_PHYSICAL_EXAM_STATE),
      page4Exam: {
        organs: {
          respiratory: { symptoms: [], signs: [], notes: '', withoutSymptom: false, withoutSign: false, otherSymptom: '', otherSign: '' },
          cardiovascular: { symptoms: [], signs: [], notes: '', withoutSymptom: false, withoutSign: false, otherSymptom: '', otherSign: '' },
          abdomenPelvis: { symptoms: [], signs: [], notes: '', withoutSymptom: false, withoutSign: false, otherSymptom: '', otherSign: '' },
          genitourinary: { symptoms: [], signs: [], notes: '', withoutSymptom: false, withoutSign: false, otherSymptom: '', otherSign: '' },
          musculoskeletal: { symptoms: [], signs: [], notes: '', withoutSymptom: false, withoutSign: false, otherSymptom: '', otherSign: '' },
          nervousSystem: { symptoms: [], signs: [], notes: '', withoutSymptom: false, withoutSign: false, otherSymptom: '', otherSign: '' },
          psychiatric: { symptoms: [], signs: [], notes: '', withoutSymptom: false, withoutSign: false, otherSymptom: '', otherSign: '' },
        },
        otherFindings: '',
        doctorInfo: {
          doctorName: '',
          medicalCouncilCode: '',
          examDate: '',
        },
      },
    }));
  };

  return (
    <div className="relative">
      {/* Interactive Helper Toolbar (No-Print) */}
      {!isPrintPreview && (
        <div className="no-print mb-2 p-1.5 bg-emerald-50/90 border border-emerald-200 rounded-lg flex items-center justify-between text-[8pt] text-emerald-900 max-w-[210mm] mx-auto shadow-sm">
          <div className="flex items-center gap-1.5 font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
            <span>صفحه ۴: معاینات بالینی ارگان‌ها (ریه، قلب، شکم، کلیه، اسکلتی، عصبی، اعصاب و روان)</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={setAllNormal}
              type="button"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-600 text-white font-bold hover:bg-emerald-700 transition-colors shadow-xs cursor-pointer"
            >
              <Sparkles className="w-3 h-3" />
              <span>پیش‌فرض طبیعی (همه ارگان‌ها سالم و بدون علامت)</span>
            </button>
            <button
              onClick={clearForm}
              type="button"
              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white text-slate-700 hover:bg-slate-100 border border-slate-300 font-medium transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>خالی کردن</span>
            </button>
          </div>
        </div>
      )}

      {/* A4 Sheet Container */}
      <div
        id="printable-a4-physical-exam"
        className="a4-sheet bg-white text-black mx-auto select-text shadow-2xl print:shadow-none border border-black flex flex-col justify-between"
        style={{
          width: '210mm',
          height: '296mm',
          minHeight: '296mm',
          maxHeight: '296mm',
          boxSizing: 'border-box',
          padding: '6mm 8.5mm 5mm 8.5mm',
          fontFamily: "'Vazirmatn', 'Tahoma', 'B Nazanin', Arial, sans-serif",
          fontSize: '8.5pt',
          lineHeight: 1.3,
          position: 'relative',
          overflow: 'hidden',
        }}
        dir="rtl"
      >
        {/* Main Content: Flex column stretching to fill A4 */}
        <div className="flex-1 flex flex-col justify-between">
          <div>
            {/* Top Header Row with Name, File Number */}
            <div className="flex items-center justify-between text-[9pt] px-1 pb-1.5 mb-2 border-b-2 border-black">
              <div className="w-[30%] text-right font-extrabold text-[10pt]">
                پرونده پزشکی شاغل
              </div>
              <div className="w-[44%] text-center">
                <span className="font-semibold">نام و نام خانوادگی: </span>
                <span className="font-bold border-b border-dotted border-black inline-block min-w-44 text-center text-[9.5pt]">
                  {personData.fullName || '...........................................'}
                </span>
              </div>
              <div className="w-[26%] text-left" dir="ltr">
                <span dir="rtl" className="font-semibold">شماره پرونده: </span>
                <span className="font-bold border-b border-dotted border-black inline-block min-w-32 text-center text-[9.5pt]">
                  {personData.fileNumber || personData.employeeId || '....................'}
                </span>
              </div>
            </div>

            {/* Section 5 Continued: Organ Examination Table */}
            <div className="border border-black mb-2">
              <table className="w-full border-collapse text-[8.3pt]">
                <tbody>
                  {PAGE4_ORGANS.map(organ => {
                    const organState = page4Exam.organs[organ.id];
                    return (
                      <React.Fragment key={organ.id}>
                        {/* Symptom Row */}
                        <tr className="border-b border-neutral-300">
                          <td
                            rowSpan={3}
                            className="border-l border-b border-black p-1.5 text-center font-extrabold bg-neutral-100/90 align-middle text-[9.2pt] w-[16%]"
                          >
                            {organ.title}
                          </td>
                          <td className="py-1 px-2 bg-white">
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 leading-snug">
                              <span className="font-extrabold text-[8.5pt] min-w-16 text-slate-900">Symptom</span>
                              {organ.symptoms.map(symptom => {
                                const isChecked = organState.symptoms.includes(symptom);
                                return (
                                  <label
                                    key={symptom}
                                    className="inline-flex items-center gap-1 cursor-pointer select-none"
                                    onClick={() => toggleOrganSymptom(organ.id, symptom)}
                                  >
                                    <span className="text-[9.5pt] font-bold leading-none">
                                      {isChecked ? '☑' : '☐'}
                                    </span>
                                    <span className={isChecked ? 'font-bold text-red-900' : 'text-neutral-800'}>
                                      {symptom}
                                    </span>
                                  </label>
                                );
                              })}
                              <div className="inline-flex items-center gap-1">
                                <span className="font-medium">غیره</span>
                                <input
                                  type="text"
                                  value={organState.otherSymptom || ''}
                                  onChange={e => updateOrganOtherSymptom(organ.id, e.target.value)}
                                  placeholder="........................"
                                  className="w-20 border-b border-dotted border-black bg-transparent outline-none text-[8pt]"
                                />
                              </div>
                              <label
                                className="inline-flex items-center gap-1 cursor-pointer select-none mr-auto font-bold"
                                onClick={() => toggleWithoutSymptom(organ.id)}
                              >
                                <span className="text-[9.5pt] leading-none">
                                  {organState.withoutSymptom ? '☑' : '☐'}
                                </span>
                                <span className={organState.withoutSymptom ? 'text-emerald-800' : 'text-neutral-700'}>
                                  بدون علامت
                                </span>
                              </label>
                            </div>
                          </td>
                        </tr>

                        {/* Sign Row */}
                        <tr className="border-b border-neutral-300">
                          <td className="py-1 px-2 bg-neutral-50/40">
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 leading-snug">
                              <span className="font-extrabold text-[8.5pt] min-w-16 text-slate-900">Sign</span>
                              {organ.signs.map(sign => {
                                const isChecked = organState.signs.includes(sign);
                                return (
                                  <label
                                    key={sign}
                                    className="inline-flex items-center gap-1 cursor-pointer select-none"
                                    onClick={() => toggleOrganSign(organ.id, sign)}
                                  >
                                    <span className="text-[9.5pt] font-bold leading-none">
                                      {isChecked ? '☑' : '☐'}
                                    </span>
                                    <span className={isChecked ? 'font-bold text-red-900' : 'text-neutral-800'}>
                                      {sign}
                                    </span>
                                  </label>
                                );
                              })}
                              <div className="inline-flex items-center gap-1">
                                <span className="font-medium">غیره</span>
                                <input
                                  type="text"
                                  value={organState.otherSign || ''}
                                  onChange={e => updateOrganOtherSign(organ.id, e.target.value)}
                                  placeholder="........................"
                                  className="w-20 border-b border-dotted border-black bg-transparent outline-none text-[8pt]"
                                />
                              </div>
                              <label
                                className="inline-flex items-center gap-1 cursor-pointer select-none mr-auto font-bold"
                                onClick={() => toggleWithoutSign(organ.id)}
                              >
                                <span className="text-[9.5pt] leading-none">
                                  {organState.withoutSign ? '☑' : '☐'}
                                </span>
                                <span className={organState.withoutSign ? 'text-emerald-800' : 'text-neutral-700'}>
                                  بدون نشانه
                                </span>
                              </label>
                            </div>
                          </td>
                        </tr>

                        {/* توضیحات Row */}
                        <tr className="border-b last:border-b-0 border-black">
                          <td className="py-1 px-2 bg-white">
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-[8.3pt] min-w-16 text-neutral-800">توضیحات:</span>
                              <input
                                type="text"
                                value={organState.notes}
                                onChange={e => updateOrganNotes(organ.id, e.target.value)}
                                placeholder="..............................................................................................................................................................................................."
                                className="flex-1 bg-transparent border-none outline-none text-[8.3pt]"
                              />
                            </div>
                          </td>
                        </tr>
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Bottom Region: سایر موارد + مشخصات پزشک */}
          <div className="flex flex-col gap-2 mt-1">
            {/* سایر موارد Box: Spacious note area */}
            <div className="border border-black p-2.5 bg-white min-h-[38mm] flex flex-col">
              <div className="font-extrabold text-[9pt] mb-1.5 text-neutral-900 flex items-center justify-between">
                <span>سایر موارد :</span>
                <span className="text-[7.5pt] font-normal text-neutral-500">
                  (در صورت وجود هرگونه یافته بالینی دیگر، اسکار جراحی، دفورمیتی یا موارد خاص)
                </span>
              </div>
              <textarea
                value={page4Exam.otherFindings}
                onChange={e => updateOtherFindings(e.target.value)}
                placeholder="در صورت وجود هرگونه یافته بالینی دیگر، اسکار جراحی، دفورمیتی یا موارد خاص در این بخش درج نمایید..."
                rows={4}
                className="w-full flex-1 bg-transparent border-none outline-none resize-none text-[8.5pt] leading-relaxed text-neutral-900"
              />
            </div>

            {/* مشخصات پزشک معاینه کننده Box */}
            <div className="border border-black p-3 bg-neutral-50/70">
              <div className="font-extrabold text-[9.2pt] mb-2 text-black">مشخصات پزشک معاینه کننده:</div>
              <div className="grid grid-cols-12 gap-3 items-center">
                {/* Right: Doctor Info */}
                <div className="col-span-5 flex flex-col justify-center gap-1.5 text-[8.8pt]">
                  <div>
                    <span className="font-bold text-neutral-800">نام و نام خانوادگی پزشک: </span>
                    <span className="font-extrabold text-black">
                      {page4Exam.doctorInfo.doctorName || 'دکتر محمد حقیقت'}
                    </span>
                  </div>
                  <div>
                    <span className="font-bold text-neutral-800">شماره نظام پزشکی: </span>
                    <span className="font-extrabold font-mono text-black">
                      {page4Exam.doctorInfo.medicalCouncilCode || '142850'}
                    </span>
                  </div>
                </div>

                {/* Center: Stamp & Signature Box */}
                <div className="col-span-4 flex flex-col items-center justify-center">
                  <div className="w-full h-14 border border-dashed border-neutral-400 bg-white/80 rounded flex flex-col items-center justify-center text-center p-1">
                    <span className="text-[7.5pt] text-neutral-600 font-bold">محل مهر و امضاء</span>
                    <span className="text-[7pt] text-neutral-400">پزشک متخصص طب کار / معاینه‌کننده</span>
                  </div>
                </div>

                {/* Left: Exam Date */}
                <div className="col-span-3 flex flex-col items-end justify-center gap-1 text-[8.8pt]">
                  <div className="flex items-center gap-1">
                    <span className="font-bold">تاریخ معاینه:</span>
                    <input
                      type="text"
                      value={page4Exam.doctorInfo.examDate || personData.examDate || '1403/07/20'}
                      onChange={e => updateDoctorExamDate(e.target.value)}
                      placeholder="1403/07/20"
                      className="w-24 border-b border-dotted border-black bg-transparent text-center font-bold text-[9pt] outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Page Footer: Page Number */}
        <div className="text-center font-extrabold text-[10pt] leading-none pt-1.5 text-black">
          ۴
        </div>
      </div>
    </div>
  );
};
