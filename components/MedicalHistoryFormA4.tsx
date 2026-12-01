'use client';

import React from 'react';
import {
  MedicalHistoryState,
  MedicalHistoryQuestion,
  INITIAL_MEDICAL_HISTORY_STATE,
  OrganExamFindings,
  Section5ExamState,
} from '@/lib/occupationalExamTypes';
import { Sparkles, RotateCcw } from 'lucide-react';

export type Section5OrganKey = 'general' | 'eye' | 'skinHairNails' | 'entMouth' | 'headNeck';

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

interface MedicalHistoryFormA4Props {
  personData: PersonHeaderData;
  data?: MedicalHistoryState;
  onChange: (updater: (prev: MedicalHistoryState) => MedicalHistoryState) => void;
  isPrintPreview?: boolean;
}

const DEFAULT_QUESTIONS: MedicalHistoryQuestion[] = [
  { id: 1, question: 'آیا سابقه بیماری دارید؟ ذکر نمائید.', answer: 'no', details: '' },
  { id: 2, question: 'درصورت ابتلا به بیماری آیا علایم شما در محیط کار تغییر می کند؟', answer: 'no', details: '' },
  { id: 3, question: 'درصورت ابتلا به بیماری آیا همکاران شما علایم مشابه در محل کار دارند؟', answer: 'no', details: '' },
  { id: 4, question: 'درصورت ابتلا به بیماری آیا علایم شما در زمان تعطیلات و مرخصی‌ها تغییر می کند؟', answer: 'no', details: '' },
  { id: 5, question: 'آیا به غذا، دارو یا ماده خاصی حساسیت دارید؟', answer: 'no', details: '' },
  { id: 6, question: 'آیا سابقه بستری در بیمارستان دارید؟به چه دلیل؟', answer: 'no', details: '' },
  { id: 7, question: 'آیا سابقه عمل جراحی دارید؟ ذکر نمایید.', answer: 'no', details: '' },
  { id: 8, question: 'آیا سابقه سرطان یا بیماری مزمن در فامیل دارید؟ ذکر نمایید.', answer: 'no', details: '' },
  { id: 9, question: 'آیا داروی خاصی مصرف می کنید؟ ذکر نمایید.', answer: 'no', details: '' },
  { id: 10, question: 'آیا اکنون سیگار می‌کشید؟', answer: 'no', details: '' },
  { id: 11, question: 'آیا سابقه قبلی مصرف سیگاردارید؟', answer: 'no', details: '' },
  { id: 12, question: 'آیا در اوقات فراغت به ورزش یا سرگرمی خاصی مشغول هستید؟ذکر کنید.', answer: 'no', details: '' },
  { id: 13, question: 'آیا تاکنون به حادثه شغلی دچار شده اید؟', answer: 'no', details: '' },
  { id: 14, question: 'آیا سابقه غیبت از کار به دلیل بیماری بیش از ۳ روز دارید؟', answer: 'no', details: '' },
  { id: 15, question: 'آیا منزل شما در مجاورت مرکز صنعتی قرار دارد؟', answer: 'no', details: '' },
  { id: 16, question: 'آیا سابقه معرفی به کمیسیون پزشکی را دارید؟', answer: 'no', details: '' },
];

interface OrganExamDefinition {
  id: 'general' | 'eye' | 'skinHairNails' | 'entMouth' | 'headNeck';
  title: string;
  symptoms: string[];
  signs: string[];
}

const SECTION5_ORGANS: OrganExamDefinition[] = [
  {
    id: 'general',
    title: 'عمومی',
    symptoms: [
      'کاهش وزن',
      'کاهش اشتها',
      'خستگی مزمن',
      'اختلال در خواب',
      'تعریق بیش از حد',
      'عدم تحمل گرما و سرما',
      'تب',
    ],
    signs: [
      'وضعیت ظاهری (ill/toxic)',
      'مخاطات رنگ پریده',
    ],
  },
  {
    id: 'eye',
    title: 'چشم',
    symptoms: [
      'کاهش حدت بینایی',
      'تاری دید',
      'خشکی چشم',
      'دو بینی',
      'سوزش چشم',
      'خارش چشم',
      'ترس از نور',
      'اشک ریزش',
    ],
    signs: [
      'رفلکس غیر طبیعی مردمک',
      'قرمزی چشم',
      'اسکلرای ایکتریک',
      'نیستاگموس',
    ],
  },
  {
    id: 'skinHairNails',
    title: 'پوست، مو و ناخن',
    symptoms: [
      'خارش پوست',
      'ریزش مو',
      'قرمزی پوست',
      'تغییر رنگ پوست',
      'زخم مزمن',
      'پوسته ریزی',
      'تغییر رنگ ناخن',
    ],
    signs: [
      'ماکول',
      'پاپول',
      'ندول',
      'وزیکول',
      'زخم',
      'کهیر',
      'کلابینگ',
      'ریزش منطقه‌ای مو',
      'ریزش جنرال مو',
      'تغییرات پیگمانی (هایپو/هایپر پیگمانتاسیون)',
    ],
  },
  {
    id: 'entMouth',
    title: 'گوش، حلق، بینی و دهان',
    symptoms: [
      'کاهش شنوایی',
      'وزوز گوش',
      'سرگیجه واقعی',
      'درد گوش',
      'ترشح گوش',
      'گرفتگی صدا',
      'گلو درد',
      'آبریزش بینی',
      'اختلال بویایی',
      'خارش و سوزش بینی',
      'خونریزی بینی',
      'خشکی دهان',
      'احساس مزه فلزی در دهان',
    ],
    signs: [
      'التهاب پرده تمپان',
      'پارگی پرده تمپان',
      'افزایش غیر طبیعی سرومن',
      'ترشح پشت حلق',
      'اگزودای حلق',
      'قرمزی حلق',
      'پولیپ بینی',
      'تندرنس سینوسها',
      'Lead Line',
      'بوی بد دهان',
      'التهاب لثه',
      'پرفوراسیون سپتوم',
    ],
  },
  {
    id: 'headNeck',
    title: 'سر و گردن',
    symptoms: [
      'درد گردن',
      'توده گردنی',
    ],
    signs: [
      'بزرگی تیروئید',
      'لنفادنوپاتی گردنی',
    ],
  },
];

export const MedicalHistoryFormA4: React.FC<MedicalHistoryFormA4Props> = ({
  personData,
  data: propData,
  onChange,
  isPrintPreview = false,
}) => {
  const data: MedicalHistoryState = {
    ...INITIAL_MEDICAL_HISTORY_STATE,
    ...(propData || {}),
    questionnaire: propData?.questionnaire && propData.questionnaire.length > 0 
      ? propData.questionnaire 
      : DEFAULT_QUESTIONS,
    section5Exam: {
      vitalSigns: {
        examDate: propData?.section5Exam?.vitalSigns?.examDate || personData.examDate || '1403/07/20',
        weight: propData?.section5Exam?.vitalSigns?.weight || '75',
        height: propData?.section5Exam?.vitalSigns?.height || '175',
        bloodPressure: propData?.section5Exam?.vitalSigns?.bloodPressure || '120/80',
        pulseRate: propData?.section5Exam?.vitalSigns?.pulseRate || '76',
      },
      organs: {
        general: propData?.section5Exam?.organs?.general || { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true, otherSymptom: '', otherSign: '' },
        eye: propData?.section5Exam?.organs?.eye || { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true, otherSymptom: '', otherSign: '' },
        skinHairNails: propData?.section5Exam?.organs?.skinHairNails || { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true, otherSymptom: '', otherSign: '' },
        entMouth: propData?.section5Exam?.organs?.entMouth || { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true, otherSymptom: '', otherSign: '' },
        headNeck: propData?.section5Exam?.organs?.headNeck || { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true, otherSymptom: '', otherSign: '' },
      },
    },
  };

  const section5Exam: Section5ExamState = data.section5Exam || INITIAL_MEDICAL_HISTORY_STATE.section5Exam!;

  const updateQuestionAnswer = (id: number, answer: 'yes' | 'no') => {
    onChange(prev => {
      const currentQ = prev?.questionnaire && prev.questionnaire.length > 0 ? prev.questionnaire : DEFAULT_QUESTIONS;
      const updated = currentQ.map(q => q.id === id ? { ...q, answer } : q);
      return { ...(prev || INITIAL_MEDICAL_HISTORY_STATE), questionnaire: updated };
    });
  };

  const updateQuestionDetails = (id: number, details: string) => {
    onChange(prev => {
      const currentQ = prev?.questionnaire && prev.questionnaire.length > 0 ? prev.questionnaire : DEFAULT_QUESTIONS;
      const updated = currentQ.map(q => q.id === id ? { ...q, details } : q);
      return { ...(prev || INITIAL_MEDICAL_HISTORY_STATE), questionnaire: updated };
    });
  };

  const updateVitalSign = (field: 'examDate' | 'weight' | 'height' | 'bloodPressure' | 'pulseRate', value: string) => {
    onChange(prev => {
      const current = prev || INITIAL_MEDICAL_HISTORY_STATE;
      const sec5 = current.section5Exam || INITIAL_MEDICAL_HISTORY_STATE.section5Exam!;
      return {
        ...current,
        section5Exam: {
          ...sec5,
          vitalSigns: {
            ...sec5.vitalSigns,
            [field]: value,
          },
        },
      };
    });
  };

  const toggleOrganSymptom = (organKey: Section5OrganKey, symptom: string) => {
    onChange(prev => {
      const current = prev || INITIAL_MEDICAL_HISTORY_STATE;
      const organ = current.section5Exam?.organs?.[organKey] || { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true };
      const exists = organ.symptoms.includes(symptom);
      const nextSymptoms = exists ? organ.symptoms.filter(s => s !== symptom) : [...organ.symptoms, symptom];
      return {
        ...current,
        section5Exam: {
          ...(current.section5Exam || section5Exam),
          organs: {
            ...(current.section5Exam?.organs || section5Exam.organs),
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

  const toggleOrganSign = (organKey: Section5OrganKey, sign: string) => {
    onChange(prev => {
      const current = prev || INITIAL_MEDICAL_HISTORY_STATE;
      const organ = current.section5Exam?.organs?.[organKey] || { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true };
      const exists = organ.signs.includes(sign);
      const nextSigns = exists ? organ.signs.filter(s => s !== sign) : [...organ.signs, sign];
      return {
        ...current,
        section5Exam: {
          ...(current.section5Exam || section5Exam),
          organs: {
            ...(current.section5Exam?.organs || section5Exam.organs),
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

  const toggleWithoutSymptom = (organKey: Section5OrganKey) => {
    onChange(prev => {
      const current = prev || INITIAL_MEDICAL_HISTORY_STATE;
      const organ = current.section5Exam?.organs?.[organKey] || { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true };
      const nextWithout = !organ.withoutSymptom;
      return {
        ...current,
        section5Exam: {
          ...(current.section5Exam || section5Exam),
          organs: {
            ...(current.section5Exam?.organs || section5Exam.organs),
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

  const toggleWithoutSign = (organKey: Section5OrganKey) => {
    onChange(prev => {
      const current = prev || INITIAL_MEDICAL_HISTORY_STATE;
      const organ = current.section5Exam?.organs?.[organKey] || { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true };
      const nextWithout = !organ.withoutSign;
      return {
        ...current,
        section5Exam: {
          ...(current.section5Exam || section5Exam),
          organs: {
            ...(current.section5Exam?.organs || section5Exam.organs),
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

  const updateOrganNotes = (organKey: Section5OrganKey, notes: string) => {
    onChange(prev => {
      const current = prev || INITIAL_MEDICAL_HISTORY_STATE;
      const organ = current.section5Exam?.organs?.[organKey] || { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true };
      return {
        ...current,
        section5Exam: {
          ...(current.section5Exam || section5Exam),
          organs: {
            ...(current.section5Exam?.organs || section5Exam.organs),
            [organKey]: {
              ...organ,
              notes,
            },
          },
        },
      };
    });
  };

  const updateOrganOtherSymptom = (organKey: Section5OrganKey, otherSymptom: string) => {
    onChange(prev => {
      const current = prev || INITIAL_MEDICAL_HISTORY_STATE;
      const organ = current.section5Exam?.organs?.[organKey] || { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true };
      return {
        ...current,
        section5Exam: {
          ...(current.section5Exam || section5Exam),
          organs: {
            ...(current.section5Exam?.organs || section5Exam.organs),
            [organKey]: {
              ...organ,
              otherSymptom,
            },
          },
        },
      };
    });
  };

  const updateOrganOtherSign = (organKey: Section5OrganKey, otherSign: string) => {
    onChange(prev => {
      const current = prev || INITIAL_MEDICAL_HISTORY_STATE;
      const organ = current.section5Exam?.organs?.[organKey] || { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true };
      return {
        ...current,
        section5Exam: {
          ...(current.section5Exam || section5Exam),
          organs: {
            ...(current.section5Exam?.organs || section5Exam.organs),
            [organKey]: {
              ...organ,
              otherSign,
            },
          },
        },
      };
    });
  };

  const setAllNormal = () => {
    onChange(prev => ({
      ...(prev || INITIAL_MEDICAL_HISTORY_STATE),
      questionnaire: DEFAULT_QUESTIONS.map(q => ({ ...q, answer: 'no', details: '' })),
      notes: 'شاغل از نظر کلیه سیستم‌ها بدون علامت فعال و در سلامت عمومی ارزیابی شد.',
      section5Exam: {
        vitalSigns: {
          examDate: personData.examDate || '1403/07/20',
          weight: '75',
          height: '175',
          bloodPressure: '120/80',
          pulseRate: '76',
        },
        organs: {
          general: { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true, otherSymptom: '', otherSign: '' },
          eye: { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true, otherSymptom: '', otherSign: '' },
          skinHairNails: { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true, otherSymptom: '', otherSign: '' },
          entMouth: { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true, otherSymptom: '', otherSign: '' },
          headNeck: { symptoms: [], signs: [], notes: '', withoutSymptom: true, withoutSign: true, otherSymptom: '', otherSign: '' },
        },
      },
    }));
  };

  const clearForm = () => {
    onChange(prev => ({
      ...(prev || INITIAL_MEDICAL_HISTORY_STATE),
      questionnaire: DEFAULT_QUESTIONS.map(q => ({ ...q, answer: '', details: '' })),
      section5Exam: {
        vitalSigns: {
          examDate: '',
          weight: '',
          height: '',
          bloodPressure: '',
          pulseRate: '',
        },
        organs: {
          general: { symptoms: [], signs: [], notes: '', withoutSymptom: false, withoutSign: false, otherSymptom: '', otherSign: '' },
          eye: { symptoms: [], signs: [], notes: '', withoutSymptom: false, withoutSign: false, otherSymptom: '', otherSign: '' },
          skinHairNails: { symptoms: [], signs: [], notes: '', withoutSymptom: false, withoutSign: false, otherSymptom: '', otherSign: '' },
          entMouth: { symptoms: [], signs: [], notes: '', withoutSymptom: false, withoutSign: false, otherSymptom: '', otherSign: '' },
          headNeck: { symptoms: [], signs: [], notes: '', withoutSymptom: false, withoutSign: false, otherSymptom: '', otherSign: '' },
        },
      },
    }));
  };

  return (
    <div className="relative">
      {/* Interactive Helper Toolbar (No-Print) */}
      {!isPrintPreview && (
        <div className="no-print mb-2 p-1.5 bg-blue-50/90 border border-blue-200 rounded-lg flex items-center justify-between text-[8pt] text-blue-900 max-w-[210mm] mx-auto shadow-sm">
          <div className="flex items-center gap-1.5 font-bold">
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></span>
            <span>صفحه ۲: سوابق فردی و پزشکی (بخش ۴) و شروع معاینات ارگان‌ها (بخش ۵)</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={setAllNormal}
              type="button"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-blue-600 text-white font-bold hover:bg-blue-700 transition-colors shadow-xs cursor-pointer"
            >
              <Sparkles className="w-3 h-3" />
              <span>پیش‌فرض طبیعی (همه منفی و بدون علامت)</span>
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
        id="printable-a4-medical-history"
        className="a4-sheet bg-white text-black mx-auto select-text shadow-2xl print:shadow-none border border-black flex flex-col justify-between"
        style={{
          width: '210mm',
          height: '296mm',
          minHeight: '296mm',
          maxHeight: '296mm',
          boxSizing: 'border-box',
          padding: '6mm 8.5mm 5mm 8.5mm',
          fontFamily: "'Vazirmatn', 'Tahoma', 'B Nazanin', Arial, sans-serif",
          fontSize: '8.2pt',
          lineHeight: 1.28,
          position: 'relative',
          overflow: 'hidden',
        }}
        dir="rtl"
      >
        <div className="flex-1 flex flex-col justify-between">
          <div>
          {/* Top Header Row with Name, File Number */}
          <div className="flex items-center justify-between text-[8.5pt] px-1 pb-1.5 mb-1.5 border-b border-black">
            <div className="w-[30%] text-right font-bold text-[9pt]">
              پرونده پزشکی شاغل
            </div>
            <div className="w-[44%] text-center">
              <span>نام و نام خانوادگی: </span>
              <span className="font-bold border-b border-dotted border-black inline-block min-w-40 text-center text-[8.5pt]">
                {personData.fullName || '...........................................'}
              </span>
            </div>
            <div className="w-[26%] text-left" dir="ltr">
              <span dir="rtl">شماره پرونده: </span>
              <span className="font-bold border-b border-dotted border-black inline-block min-w-28 text-center text-[8.5pt]">
                {personData.fileNumber || personData.employeeId || '....................'}
              </span>
            </div>
          </div>

          {/* SECTION 4: سابقه شخصی، خانوادگی و پزشکی */}
          <div className="mb-2 border border-black">
            <div className="bg-[#b8cce4] border-b border-black px-2.5 py-1 font-bold text-[8.2pt] text-black">
              ۴- سابقه شخصی، خانوادگی و پزشکی: (براساس پاسخ شاغل تکمیل شود.)
            </div>

            <table className="w-full border-collapse text-[7.4pt]">
              <thead>
                <tr className="bg-neutral-100 border-b border-black font-bold text-center text-[7.4pt]">
                  <th className="border-l border-black py-1 w-[4%]">ردیف</th>
                  <th className="border-l border-black py-1 w-[53%] text-right pr-2">سؤال</th>
                  <th className="border-l border-black py-1 w-[6.5%]">بلی</th>
                  <th className="border-l border-black py-1 w-[6.5%]">خیر</th>
                  <th className="py-1 w-[30%] text-right pr-2">توضیحات</th>
                </tr>
              </thead>
              <tbody>
                {(data.questionnaire || DEFAULT_QUESTIONS).map((q, idx) => (
                  <tr
                    key={q.id}
                    className={`border-b last:border-b-0 border-black ${
                      idx % 2 === 0 ? 'bg-white' : 'bg-neutral-50/40'
                    }`}
                  >
                    <td className="border-l border-black py-[2px] text-center font-bold">{q.id}</td>
                    <td className="border-l border-black py-[2px] px-1.5 text-right">{q.question}</td>
                    <td
                      className="border-l border-black py-[2px] text-center cursor-pointer select-none"
                      onClick={() => updateQuestionAnswer(q.id, 'yes')}
                    >
                      <span className="text-[8.5pt] font-bold">{q.answer === 'yes' ? '☑' : '☐'}</span>
                    </td>
                    <td
                      className="border-l border-black py-[2px] text-center cursor-pointer select-none"
                      onClick={() => updateQuestionAnswer(q.id, 'no')}
                    >
                      <span className="text-[8.5pt] font-bold">{q.answer === 'no' ? '☑' : '☐'}</span>
                    </td>
                    <td className="py-[2px] px-1.5 text-right">
                      {q.id === 10 || q.id === 11 ? (
                        <div className="flex items-center text-[7.2pt] gap-1">
                          <span>تعداد نخ روزانه</span>
                          <input
                            type="text"
                            value={q.details.split('|')[0] || ''}
                            onChange={e => {
                              const part2 = q.details.split('|')[1] || '';
                              updateQuestionDetails(q.id, `${e.target.value}|${part2}`);
                            }}
                            placeholder="....."
                            className="w-10 border-b border-dotted border-black bg-transparent text-center outline-none text-[7.2pt]"
                          />
                          <span>مدت استعمال</span>
                          <input
                            type="text"
                            value={q.details.split('|')[1] || ''}
                            onChange={e => {
                              const part1 = q.details.split('|')[0] || '';
                              updateQuestionDetails(q.id, `${part1}|${e.target.value}`);
                            }}
                            placeholder="....."
                            className="w-10 border-b border-dotted border-black bg-transparent text-center outline-none text-[7.2pt]"
                          />
                          <span>سال</span>
                        </div>
                      ) : q.id === 13 ? (
                        <div className="flex items-center text-[7.2pt] gap-1">
                          <span>نوع آسیب</span>
                          <input
                            type="text"
                            value={q.details.split('|')[0] || ''}
                            onChange={e => {
                              const part2 = q.details.split('|')[1] || '';
                              updateQuestionDetails(q.id, `${e.target.value}|${part2}`);
                            }}
                            placeholder="....................."
                            className="w-24 border-b border-dotted border-black bg-transparent outline-none text-[7.2pt]"
                          />
                          <span>علت</span>
                          <input
                            type="text"
                            value={q.details.split('|')[1] || ''}
                            onChange={e => {
                              const part1 = q.details.split('|')[0] || '';
                              updateQuestionDetails(q.id, `${part1}|${e.target.value}`);
                            }}
                            placeholder="....................."
                            className="w-20 border-b border-dotted border-black bg-transparent outline-none text-[7.2pt]"
                          />
                        </div>
                      ) : (
                        <input
                          type="text"
                          value={q.details}
                          onChange={e => updateQuestionDetails(q.id, e.target.value)}
                          placeholder="................................................................"
                          className="w-full bg-transparent border-none outline-none text-[7.2pt]"
                        />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Employee Signature Bar */}
            <div className="py-1 px-3 bg-neutral-50/50 flex items-center justify-between text-[7.5pt]">
              <span className="font-bold">امضا و اثر انگشت شاغل مبنی بر تایید اظهارات فوق:</span>
              <span className="border-b border-dotted border-black inline-block w-56 text-center text-neutral-400 text-[6.8pt]">
                (محل امضا و اثر انگشت شاغل)
              </span>
            </div>
          </div>

          {/* SECTION 5: معاینات */}
          <div className="border border-black">
            {/* Header Banner */}
            <div className="bg-[#b8cce4] border-b border-black px-2.5 py-1 font-bold text-[8.2pt] text-black">
              ۵- معاینات:
            </div>

            {/* Vital Signs Row */}
            <div className="p-1.5 px-3 border-b border-black flex items-center justify-between text-[7.6pt] bg-neutral-50/60">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  <span className="font-bold">فشار خون (mmHg):</span>
                  <input
                    type="text"
                    value={section5Exam.vitalSigns.bloodPressure}
                    onChange={e => updateVitalSign('bloodPressure', e.target.value)}
                    placeholder="120/80"
                    className="w-20 border-b border-dotted border-black bg-transparent text-center font-bold text-[7.8pt] outline-none"
                  />
                </div>
                <div className="flex items-center gap-1">
                  <span className="font-bold">تعداد نبض (در دقیقه):</span>
                  <input
                    type="text"
                    value={section5Exam.vitalSigns.pulseRate}
                    onChange={e => updateVitalSign('pulseRate', e.target.value)}
                    placeholder="76"
                    className="w-14 border-b border-dotted border-black bg-transparent text-center font-bold text-[7.8pt] outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  <span className="font-bold">وزن(Kg):</span>
                  <input
                    type="text"
                    value={section5Exam.vitalSigns.weight}
                    onChange={e => updateVitalSign('weight', e.target.value)}
                    placeholder="75"
                    className="w-14 border-b border-dotted border-black bg-transparent text-center font-bold text-[7.8pt] outline-none"
                  />
                </div>
                <div className="flex items-center gap-1">
                  <span className="font-bold">قد(Cm):</span>
                  <input
                    type="text"
                    value={section5Exam.vitalSigns.height}
                    onChange={e => updateVitalSign('height', e.target.value)}
                    placeholder="175"
                    className="w-14 border-b border-dotted border-black bg-transparent text-center font-bold text-[7.8pt] outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-1">
                <span className="font-bold">تاریخ:</span>
                <input
                  type="text"
                  value={section5Exam.vitalSigns.examDate}
                  onChange={e => updateVitalSign('examDate', e.target.value)}
                  placeholder="1403/07/20"
                  className="w-24 border-b border-dotted border-black bg-transparent text-center font-bold text-[7.8pt] outline-none"
                />
              </div>
            </div>

            {/* Section 5 Table */}
            <table className="w-full border-collapse text-[7.4pt]">
              <thead>
                <tr className="bg-neutral-100 border-b border-black font-bold text-center text-[7.4pt]">
                  <th className="border-l border-black py-1 w-[14%]">بررسی ارگان ها</th>
                  <th className="py-1 w-[86%] text-right pr-2">
                    درصورت وجود هریک از موارد زیر در محل مربوطه علامت زده و خصوصیات، شدت و مدت زمان نشانه یا علامت در بخش توضیحات درج شود.
                  </th>
                </tr>
              </thead>
              <tbody>
                {SECTION5_ORGANS.map(organ => {
                  const organState = section5Exam.organs[organ.id];
                  return (
                    <React.Fragment key={organ.id}>
                      {/* Symptom Row */}
                      <tr className="border-b border-neutral-300">
                        <td
                          rowSpan={3}
                          className="border-l border-b border-black p-1.5 text-center font-bold bg-neutral-50/70 align-middle text-[8pt]"
                        >
                          {organ.title}
                        </td>
                        <td className="py-1 px-2 bg-white">
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 leading-snug">
                            <span className="font-bold text-[7.4pt] min-w-16">Symptom</span>
                            {organ.symptoms.map(symptom => {
                              const isChecked = organState.symptoms.includes(symptom);
                              return (
                                <label
                                  key={symptom}
                                  className="inline-flex items-center gap-1 cursor-pointer select-none"
                                  onClick={() => toggleOrganSymptom(organ.id, symptom)}
                                >
                                  <span className="text-[8.5pt] font-bold leading-none">
                                    {isChecked ? '☑' : '☐'}
                                  </span>
                                  <span className={isChecked ? 'font-bold text-red-900' : 'text-neutral-800'}>
                                    {symptom}
                                  </span>
                                </label>
                              );
                            })}
                            <div className="inline-flex items-center gap-1">
                              <span>غیره</span>
                              <input
                                type="text"
                                value={organState.otherSymptom || ''}
                                onChange={e => updateOrganOtherSymptom(organ.id, e.target.value)}
                                placeholder="........................"
                                className="w-20 border-b border-dotted border-black bg-transparent outline-none text-[7.2pt]"
                              />
                            </div>
                            <label
                              className="inline-flex items-center gap-1 cursor-pointer select-none mr-auto font-bold"
                              onClick={() => toggleWithoutSymptom(organ.id)}
                            >
                              <span className="text-[8.5pt] leading-none">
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
                        <td className="py-1 px-2 bg-neutral-50/25">
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 leading-snug">
                            <span className="font-bold text-[7.4pt] min-w-16">Sign</span>
                            {organ.signs.map(sign => {
                              const isChecked = organState.signs.includes(sign);
                              return (
                                <label
                                  key={sign}
                                  className="inline-flex items-center gap-1 cursor-pointer select-none"
                                  onClick={() => toggleOrganSign(organ.id, sign)}
                                >
                                  <span className="text-[8.5pt] font-bold leading-none">
                                    {isChecked ? '☑' : '☐'}
                                  </span>
                                  <span className={isChecked ? 'font-bold text-red-900' : 'text-neutral-800'}>
                                    {sign}
                                  </span>
                                </label>
                              );
                            })}
                            <div className="inline-flex items-center gap-1">
                              <span>غیره</span>
                              <input
                                type="text"
                                value={organState.otherSign || ''}
                                onChange={e => updateOrganOtherSign(organ.id, e.target.value)}
                                placeholder="........................"
                                className="w-20 border-b border-dotted border-black bg-transparent outline-none text-[7.2pt]"
                              />
                            </div>
                            <label
                              className="inline-flex items-center gap-1 cursor-pointer select-none mr-auto font-bold"
                              onClick={() => toggleWithoutSign(organ.id)}
                            >
                              <span className="text-[8.5pt] leading-none">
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
                            <span className="font-bold text-[7.4pt] min-w-16">توضیحات:</span>
                            <input
                              type="text"
                              value={organState.notes}
                              onChange={e => updateOrganNotes(organ.id, e.target.value)}
                              placeholder="..............................................................................................................................................................................................."
                              className="flex-1 bg-transparent border-none outline-none text-[7.4pt]"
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
      </div>

        {/* Page Footer: Page Number */}
        <div className="text-center font-extrabold text-[10pt] leading-none pt-1.5 text-black">
          ۳
        </div>
      </div>
    </div>
  );
};
