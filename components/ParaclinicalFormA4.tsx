'use client';

import React from 'react';
import {
  ParaclinicalAndFitnessState,
  INITIAL_PARACLINICAL_STATE,
  Page5ParaclinicalState,
  Page5AudiometryFrequencies,
} from '@/lib/occupationalExamTypes';
import { Sparkles, RotateCcw, ArrowLeftRight, RefreshCw, Check } from 'lucide-react';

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

interface ParaclinicalFormA4Props {
  personData: PersonHeaderData;
  data?: ParaclinicalAndFitnessState;
  onChange: (
    updater: (prev: ParaclinicalAndFitnessState) => ParaclinicalAndFitnessState
  ) => void;
  isPrintPreview?: boolean;
  isAutoSyncEnabled?: boolean;
  onToggleAutoSync?: () => void;
  onSyncFromPage2?: () => void;
}

export const ParaclinicalFormA4: React.FC<ParaclinicalFormA4Props> = ({
  personData,
  data: propData,
  onChange,
  isPrintPreview = false,
  isAutoSyncEnabled = true,
  onToggleAutoSync,
  onSyncFromPage2,
}) => {
  const page5: Page5ParaclinicalState =
    propData?.page5Data || INITIAL_PARACLINICAL_STATE.page5Data!;

  // Lab Tests Handlers
  const updateLabExamDate = (examDate: string) => {
    onChange(prev => {
      const cur = prev || INITIAL_PARACLINICAL_STATE;
      const p5 = cur.page5Data || INITIAL_PARACLINICAL_STATE.page5Data!;
      return {
        ...cur,
        page5Data: {
          ...p5,
          labTests: { ...p5.labTests, examDate },
        },
      };
    });
  };

  const updateLabCbc = (field: keyof Page5ParaclinicalState['labTests']['cbc'], val: string) => {
    onChange(prev => {
      const cur = prev || INITIAL_PARACLINICAL_STATE;
      const p5 = cur.page5Data || INITIAL_PARACLINICAL_STATE.page5Data!;
      return {
        ...cur,
        page5Data: {
          ...p5,
          labTests: {
            ...p5.labTests,
            cbc: { ...p5.labTests.cbc, [field]: val },
          },
        },
      };
    });
  };

  const updateLabUa = (field: keyof Page5ParaclinicalState['labTests']['ua'], val: string) => {
    onChange(prev => {
      const cur = prev || INITIAL_PARACLINICAL_STATE;
      const p5 = cur.page5Data || INITIAL_PARACLINICAL_STATE.page5Data!;
      return {
        ...cur,
        page5Data: {
          ...p5,
          labTests: {
            ...p5.labTests,
            ua: { ...p5.labTests.ua, [field]: val },
          },
        },
      };
    });
  };

  const updateLabField = (
    field:
      | 'fbs'
      | 'totalChol'
      | 'ldl'
      | 'hdl'
      | 'tg'
      | 'bun'
      | 'cr'
      | 'alt'
      | 'ast'
      | 'alkPh'
      | 'psa'
      | 'hbsAg'
      | 'seOb'
      | 'ppd',
    val: string
  ) => {
    onChange(prev => {
      const cur = prev || INITIAL_PARACLINICAL_STATE;
      const p5 = cur.page5Data || INITIAL_PARACLINICAL_STATE.page5Data!;
      return {
        ...cur,
        page5Data: {
          ...p5,
          labTests: { ...p5.labTests, [field]: val },
        },
      };
    });
  };

  const updateSpecialTest = (idx: 0 | 1 | 2, key: 'type' | 'result' | 'date', val: string) => {
    onChange(prev => {
      const cur = prev || INITIAL_PARACLINICAL_STATE;
      const p5 = cur.page5Data || INITIAL_PARACLINICAL_STATE.page5Data!;
      const tests = [...p5.labTests.specialTests] as [
        Page5ParaclinicalState['labTests']['specialTests'][0],
        Page5ParaclinicalState['labTests']['specialTests'][1],
        Page5ParaclinicalState['labTests']['specialTests'][2]
      ];
      tests[idx] = { ...tests[idx], [key]: val };
      return {
        ...cur,
        page5Data: {
          ...p5,
          labTests: { ...p5.labTests, specialTests: tests },
        },
      };
    });
  };

  // Optometry Handlers
  const updateOptometryDate = (examDate: string) => {
    onChange(prev => {
      const cur = prev || INITIAL_PARACLINICAL_STATE;
      const p5 = cur.page5Data || INITIAL_PARACLINICAL_STATE.page5Data!;
      return {
        ...cur,
        page5Data: {
          ...p5,
          optometry: { ...p5.optometry, examDate },
        },
      };
    });
  };

  const updateVisualAcuity = (
    field: keyof Page5ParaclinicalState['optometry']['visualAcuity'],
    val: string
  ) => {
    onChange(prev => {
      const cur = prev || INITIAL_PARACLINICAL_STATE;
      const p5 = cur.page5Data || INITIAL_PARACLINICAL_STATE.page5Data!;
      return {
        ...cur,
        page5Data: {
          ...p5,
          optometry: {
            ...p5.optometry,
            visualAcuity: { ...p5.optometry.visualAcuity, [field]: val },
          },
        },
      };
    });
  };

  const updateColorVision = (eye: 'right' | 'left', status: 'normal' | 'abnormal') => {
    onChange(prev => {
      const cur = prev || INITIAL_PARACLINICAL_STATE;
      const p5 = cur.page5Data || INITIAL_PARACLINICAL_STATE.page5Data!;
      return {
        ...cur,
        page5Data: {
          ...p5,
          optometry: {
            ...p5.optometry,
            colorVision: { ...p5.optometry.colorVision, [eye]: status },
          },
        },
      };
    });
  };

  const updateVisualField = (eye: 'right' | 'left', status: 'normal' | 'abnormal') => {
    onChange(prev => {
      const cur = prev || INITIAL_PARACLINICAL_STATE;
      const p5 = cur.page5Data || INITIAL_PARACLINICAL_STATE.page5Data!;
      return {
        ...cur,
        page5Data: {
          ...p5,
          optometry: {
            ...p5.optometry,
            visualField: { ...p5.optometry.visualField, [eye]: status },
          },
        },
      };
    });
  };

  const updateDepthVision = (depthVisionArcSec: string) => {
    onChange(prev => {
      const cur = prev || INITIAL_PARACLINICAL_STATE;
      const p5 = cur.page5Data || INITIAL_PARACLINICAL_STATE.page5Data!;
      return {
        ...cur,
        page5Data: {
          ...p5,
          optometry: { ...p5.optometry, depthVisionArcSec },
        },
      };
    });
  };

  // Audiometry Handlers
  const updateAudiometryDate = (examDate: string) => {
    onChange(prev => {
      const cur = prev || INITIAL_PARACLINICAL_STATE;
      const p5 = cur.page5Data || INITIAL_PARACLINICAL_STATE.page5Data!;
      return {
        ...cur,
        page5Data: {
          ...p5,
          audiometry: { ...p5.audiometry, examDate },
        },
      };
    });
  };

  const updateAudiometryFreq = (
    ear: 'rightEar' | 'leftEar',
    cond: 'ac' | 'bc',
    freq: keyof Page5AudiometryFrequencies,
    val: string
  ) => {
    onChange(prev => {
      const cur = prev || INITIAL_PARACLINICAL_STATE;
      const p5 = cur.page5Data || INITIAL_PARACLINICAL_STATE.page5Data!;
      return {
        ...cur,
        page5Data: {
          ...p5,
          audiometry: {
            ...p5.audiometry,
            [ear]: {
              ...p5.audiometry[ear],
              [cond]: {
                ...p5.audiometry[ear][cond],
                [freq]: val,
              },
            },
          },
        },
      };
    });
  };

  const updateAudiometrySpeech = (
    ear: 'rightEar' | 'leftEar',
    field: 'srt' | 'sds',
    val: string
  ) => {
    onChange(prev => {
      const cur = prev || INITIAL_PARACLINICAL_STATE;
      const p5 = cur.page5Data || INITIAL_PARACLINICAL_STATE.page5Data!;
      return {
        ...cur,
        page5Data: {
          ...p5,
          audiometry: {
            ...p5.audiometry,
            [ear]: {
              ...p5.audiometry[ear],
              [field]: val,
            },
          },
        },
      };
    });
  };

  const updateAudiometryInterpretation = (interpretation: string) => {
    onChange(prev => {
      const cur = prev || INITIAL_PARACLINICAL_STATE;
      const p5 = cur.page5Data || INITIAL_PARACLINICAL_STATE.page5Data!;
      return {
        ...cur,
        page5Data: {
          ...p5,
          audiometry: { ...p5.audiometry, interpretation },
        },
      };
    });
  };

  // Spirometry Handlers
  const updateSpiroField = (
    field: keyof Page5ParaclinicalState['spirometry'],
    val: string
  ) => {
    onChange(prev => {
      const cur = prev || INITIAL_PARACLINICAL_STATE;
      const p5 = cur.page5Data || INITIAL_PARACLINICAL_STATE.page5Data!;
      return {
        ...cur,
        page5Data: {
          ...p5,
          spirometry: { ...p5.spirometry, [field]: val },
        },
      };
    });
  };

  const setAllNormal = () => {
    onChange(() => ({
      ...INITIAL_PARACLINICAL_STATE,
    }));
  };

  const clearForm = () => {
    onChange(prev => ({
      ...(prev || INITIAL_PARACLINICAL_STATE),
      page5Data: {
        labTests: {
          examDate: '',
          cbc: { wbc: '', rbc: '', hb: '', hct: '', plt: '' },
          ua: { prot: '', glu: '', rbc: '', wbc: '', bact: '' },
          fbs: '',
          totalChol: '',
          ldl: '',
          hdl: '',
          tg: '',
          bun: '',
          cr: '',
          alt: '',
          ast: '',
          alkPh: '',
          psa: '',
          hbsAg: '',
          seOb: '',
          ppd: '',
          specialTests: [
            { type: '', result: '', date: '' },
            { type: '', result: '', date: '' },
            { type: '', result: '', date: '' },
          ],
        },
        optometry: {
          examDate: '',
          visualAcuity: { rightWithCorrection: '', rightWithoutCorrection: '', leftWithCorrection: '', leftWithoutCorrection: '' },
          colorVision: { right: '', left: '' },
          visualField: { right: '', left: '' },
          depthVisionArcSec: '',
        },
        audiometry: {
          examDate: '',
          rightEar: {
            ac: { f500: '', f1000: '', f2000: '', f3000: '', f4000: '', f6000: '', f8000: '' },
            bc: { f500: '', f1000: '', f2000: '', f3000: '', f4000: '', f6000: '', f8000: '' },
            srt: '',
            sds: '',
          },
          leftEar: {
            ac: { f500: '', f1000: '', f2000: '', f3000: '', f4000: '', f6000: '', f8000: '' },
            bc: { f500: '', f1000: '', f2000: '', f3000: '', f4000: '', f6000: '', f8000: '' },
            srt: '',
            sds: '',
          },
          interpretation: '',
        },
        spirometry: {
          examDate: '',
          fev1FvcRatio: '',
          fvcValue: '',
          fev1Value: '',
          vext: '',
          pef: '',
          fef2575: '',
          interpretation: '',
        },
      },
    }));
  };

  const FREQ_KEYS: Array<{ key: keyof Page5AudiometryFrequencies; label: string }> = [
    { key: 'f500', label: '۵۰۰' },
    { key: 'f1000', label: '۱۰۰۰' },
    { key: 'f2000', label: '۲۰۰۰' },
    { key: 'f3000', label: '۳۰۰۰' },
    { key: 'f4000', label: '۴۰۰۰' },
    { key: 'f6000', label: '۶۰۰۰' },
    { key: 'f8000', label: '۸۰۰۰' },
  ];

  return (
    <div className="relative">
      {/* Interactive Helper Toolbar (No-Print) */}
      {!isPrintPreview && (
        <div className="no-print mb-2 p-1.5 bg-purple-50/90 border border-purple-200 rounded-lg flex items-center justify-between text-[8pt] text-purple-900 max-w-[210mm] mx-auto shadow-sm">
          <div className="flex items-center gap-1.5 font-bold">
            <span className="w-2 h-2 rounded-full bg-purple-600 animate-pulse"></span>
            <span>صفحه ۵: آزمایش‌ها (Lab Tests) و پاراکلینیک (اپتومتری، اودیومتری، اسپیرومتری)</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={setAllNormal}
              type="button"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-purple-600 text-white font-bold hover:bg-purple-700 transition-colors shadow-xs cursor-pointer"
            >
              <Sparkles className="w-3 h-3" />
              <span>پیش‌فرض طبیعی (نرمال)</span>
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
        id="printable-a4-paraclinical"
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
        {/* Main Content: Flex column stretching to fill full A4 sheet */}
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

            {/* SECTION 6: آزمایش‌ها (lab tests) */}
            <div className="border border-black mb-2">
              {/* Blue Banner */}
              <div className="bg-[#b8cce4] border-b border-black px-3 py-1 flex items-center justify-between font-extrabold text-[8.8pt] text-black">
                <span>۶ آزمایش‌ها (lab tests):</span>
                <div className="flex items-center gap-1.5 font-normal text-[8.2pt]">
                  <span className="font-bold">تاریخ انجام:</span>
                  <input
                    type="text"
                    value={page5.labTests.examDate || personData.examDate || '1403/07/20'}
                    onChange={e => updateLabExamDate(e.target.value)}
                    placeholder="1403/07/20"
                    className="w-24 border-b border-dotted border-black bg-transparent text-center font-bold text-[8.5pt] outline-none"
                  />
                </div>
              </div>

              {/* Test Results Lines */}
              <div className="p-2 px-3 space-y-1.5 text-[8.3pt] leading-normal bg-white">
                {/* Line 1: CBC */}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 py-0.5">
                  <span className="font-extrabold text-[8.8pt] min-w-12 text-slate-900">CBC:</span>
                  <div className="inline-flex items-center gap-1">
                    <span className="font-bold">WBC</span>
                    <input
                      type="text"
                      value={page5.labTests.cbc.wbc}
                      onChange={e => updateLabCbc('wbc', e.target.value)}
                      placeholder="........"
                      className="w-16 border-b border-dotted border-black bg-transparent text-center outline-none text-[8.3pt]"
                    />
                  </div>
                  <div className="inline-flex items-center gap-1">
                    <span className="font-bold">RBC</span>
                    <input
                      type="text"
                      value={page5.labTests.cbc.rbc}
                      onChange={e => updateLabCbc('rbc', e.target.value)}
                      placeholder="........"
                      className="w-16 border-b border-dotted border-black bg-transparent text-center outline-none text-[8.3pt]"
                    />
                  </div>
                  <div className="inline-flex items-center gap-1">
                    <span className="font-bold">Hb</span>
                    <input
                      type="text"
                      value={page5.labTests.cbc.hb}
                      onChange={e => updateLabCbc('hb', e.target.value)}
                      placeholder="........"
                      className="w-16 border-b border-dotted border-black bg-transparent text-center outline-none text-[8.3pt]"
                    />
                  </div>
                  <div className="inline-flex items-center gap-1">
                    <span className="font-bold">HCT</span>
                    <input
                      type="text"
                      value={page5.labTests.cbc.hct}
                      onChange={e => updateLabCbc('hct', e.target.value)}
                      placeholder="......"
                      className="w-16 border-b border-dotted border-black bg-transparent text-center outline-none text-[8.3pt]"
                    />
                  </div>
                  <div className="inline-flex items-center gap-1">
                    <span className="font-bold">Plt</span>
                    <input
                      type="text"
                      value={page5.labTests.cbc.plt}
                      onChange={e => updateLabCbc('plt', e.target.value)}
                      placeholder="............."
                      className="w-20 border-b border-dotted border-black bg-transparent text-center outline-none text-[8.3pt]"
                    />
                  </div>
                </div>

                {/* Line 2: U/A */}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 py-0.5 border-t border-neutral-200">
                  <span className="font-extrabold text-[8.8pt] min-w-12 text-slate-900">U/A:</span>
                  <div className="inline-flex items-center gap-1">
                    <span className="font-bold">Prot</span>
                    <input
                      type="text"
                      value={page5.labTests.ua.prot}
                      onChange={e => updateLabUa('prot', e.target.value)}
                      placeholder=".........."
                      className="w-16 border-b border-dotted border-black bg-transparent text-center outline-none text-[8.3pt]"
                    />
                  </div>
                  <div className="inline-flex items-center gap-1">
                    <span className="font-bold">Glu</span>
                    <input
                      type="text"
                      value={page5.labTests.ua.glu}
                      onChange={e => updateLabUa('glu', e.target.value)}
                      placeholder=".........."
                      className="w-16 border-b border-dotted border-black bg-transparent text-center outline-none text-[8.3pt]"
                    />
                  </div>
                  <div className="inline-flex items-center gap-1">
                    <span className="font-bold">RBC</span>
                    <input
                      type="text"
                      value={page5.labTests.ua.rbc}
                      onChange={e => updateLabUa('rbc', e.target.value)}
                      placeholder="........"
                      className="w-16 border-b border-dotted border-black bg-transparent text-center outline-none text-[8.3pt]"
                    />
                  </div>
                  <div className="inline-flex items-center gap-1">
                    <span className="font-bold">WBC</span>
                    <input
                      type="text"
                      value={page5.labTests.ua.wbc}
                      onChange={e => updateLabUa('wbc', e.target.value)}
                      placeholder="........"
                      className="w-16 border-b border-dotted border-black bg-transparent text-center outline-none text-[8.3pt]"
                    />
                  </div>
                  <div className="inline-flex items-center gap-1">
                    <span className="font-bold">Bact</span>
                    <input
                      type="text"
                      value={page5.labTests.ua.bact}
                      onChange={e => updateLabUa('bact', e.target.value)}
                      placeholder="........"
                      className="w-16 border-b border-dotted border-black bg-transparent text-center outline-none text-[8.3pt]"
                    />
                  </div>
                </div>

                {/* Line 3: Biochemistry */}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 py-0.5 border-t border-neutral-200">
                  <div className="inline-flex items-center gap-1">
                    <span className="font-bold">FBS</span>
                    <input
                      type="text"
                      value={page5.labTests.fbs}
                      onChange={e => updateLabField('fbs', e.target.value)}
                      placeholder="..........."
                      className="w-18 border-b border-dotted border-black bg-transparent text-center outline-none text-[8.3pt]"
                    />
                  </div>
                  <div className="inline-flex items-center gap-1">
                    <span className="font-bold">Total Chol</span>
                    <input
                      type="text"
                      value={page5.labTests.totalChol}
                      onChange={e => updateLabField('totalChol', e.target.value)}
                      placeholder="..........."
                      className="w-18 border-b border-dotted border-black bg-transparent text-center outline-none text-[8.3pt]"
                    />
                  </div>
                  <div className="inline-flex items-center gap-1">
                    <span className="font-bold">LDL</span>
                    <input
                      type="text"
                      value={page5.labTests.ldl}
                      onChange={e => updateLabField('ldl', e.target.value)}
                      placeholder=".........."
                      className="w-18 border-b border-dotted border-black bg-transparent text-center outline-none text-[8.3pt]"
                    />
                  </div>
                  <div className="inline-flex items-center gap-1">
                    <span className="font-bold">HDL</span>
                    <input
                      type="text"
                      value={page5.labTests.hdl}
                      onChange={e => updateLabField('hdl', e.target.value)}
                      placeholder="..........."
                      className="w-18 border-b border-dotted border-black bg-transparent text-center outline-none text-[8.3pt]"
                    />
                  </div>
                  <div className="inline-flex items-center gap-1">
                    <span className="font-bold">TG</span>
                    <input
                      type="text"
                      value={page5.labTests.tg}
                      onChange={e => updateLabField('tg', e.target.value)}
                      placeholder="..............."
                      className="w-20 border-b border-dotted border-black bg-transparent text-center outline-none text-[8.3pt]"
                    />
                  </div>
                </div>

                {/* Line 4: Liver & Renal & Serology */}
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 py-0.5 border-t border-neutral-200">
                  <div className="inline-flex items-center gap-1">
                    <span className="font-bold">BUN</span>
                    <input
                      type="text"
                      value={page5.labTests.bun}
                      onChange={e => updateLabField('bun', e.target.value)}
                      placeholder="......"
                      className="w-12 border-b border-dotted border-black bg-transparent text-center outline-none text-[8.3pt]"
                    />
                  </div>
                  <div className="inline-flex items-center gap-1">
                    <span className="font-bold">Cr</span>
                    <input
                      type="text"
                      value={page5.labTests.cr}
                      onChange={e => updateLabField('cr', e.target.value)}
                      placeholder=".........."
                      className="w-14 border-b border-dotted border-black bg-transparent text-center outline-none text-[8.3pt]"
                    />
                  </div>
                  <div className="inline-flex items-center gap-1">
                    <span className="font-bold">ALT</span>
                    <input
                      type="text"
                      value={page5.labTests.alt}
                      onChange={e => updateLabField('alt', e.target.value)}
                      placeholder="......."
                      className="w-12 border-b border-dotted border-black bg-transparent text-center outline-none text-[8.3pt]"
                    />
                  </div>
                  <div className="inline-flex items-center gap-1">
                    <span className="font-bold">AST</span>
                    <input
                      type="text"
                      value={page5.labTests.ast}
                      onChange={e => updateLabField('ast', e.target.value)}
                      placeholder="......"
                      className="w-12 border-b border-dotted border-black bg-transparent text-center outline-none text-[8.3pt]"
                    />
                  </div>
                  <div className="inline-flex items-center gap-1">
                    <span className="font-bold">ALK.Ph</span>
                    <input
                      type="text"
                      value={page5.labTests.alkPh}
                      onChange={e => updateLabField('alkPh', e.target.value)}
                      placeholder="......"
                      className="w-14 border-b border-dotted border-black bg-transparent text-center outline-none text-[8.3pt]"
                    />
                  </div>
                  <div className="inline-flex items-center gap-1">
                    <span className="font-bold">PSA</span>
                    <input
                      type="text"
                      value={page5.labTests.psa}
                      onChange={e => updateLabField('psa', e.target.value)}
                      placeholder="........."
                      className="w-14 border-b border-dotted border-black bg-transparent text-center outline-none text-[8.3pt]"
                    />
                  </div>
                  <div className="inline-flex items-center gap-1">
                    <span className="font-bold">HBS Ag</span>
                    <input
                      type="text"
                      value={page5.labTests.hbsAg}
                      onChange={e => updateLabField('hbsAg', e.target.value)}
                      placeholder="......."
                      className="w-14 border-b border-dotted border-black bg-transparent text-center outline-none text-[8.3pt]"
                    />
                  </div>
                  <div className="inline-flex items-center gap-1">
                    <span className="font-bold">S/E & OB</span>
                    <input
                      type="text"
                      value={page5.labTests.seOb}
                      onChange={e => updateLabField('seOb', e.target.value)}
                      placeholder="..............."
                      className="w-18 border-b border-dotted border-black bg-transparent text-center outline-none text-[8.3pt]"
                    />
                  </div>
                  <div className="inline-flex items-center gap-1">
                    <span className="font-bold">PPD</span>
                    <input
                      type="text"
                      value={page5.labTests.ppd}
                      onChange={e => updateLabField('ppd', e.target.value)}
                      placeholder="....."
                      className="w-12 border-b border-dotted border-black bg-transparent text-center outline-none text-[8.3pt]"
                    />
                  </div>
                </div>

                {/* Specialized Tests / Vaccinations */}
                <div className="pt-2 mt-1.5 border-t border-neutral-300">
                  <div className="font-extrabold text-[8.5pt] mb-1.5 text-neutral-900">
                    آزمایش های تخصصی / واکسیناسیون:
                  </div>
                  {([0, 1, 2] as const).map(idx => (
                    <div key={idx} className="flex items-center justify-between text-[8.3pt] py-1">
                      <div className="flex items-center gap-1.5 w-[42%]">
                        <span className="font-bold">{idx + 1} نوع:</span>
                        <input
                          type="text"
                          value={page5.labTests.specialTests[idx]?.type || ''}
                          onChange={e => updateSpecialTest(idx, 'type', e.target.value)}
                          placeholder="..........................................................................."
                          className="w-full border-b border-dotted border-black bg-transparent outline-none text-[8.3pt]"
                        />
                      </div>
                      <div className="flex items-center gap-1.5 w-[38%]">
                        <span className="font-bold">نتیجه:</span>
                        <input
                          type="text"
                          value={page5.labTests.specialTests[idx]?.result || ''}
                          onChange={e => updateSpecialTest(idx, 'result', e.target.value)}
                          placeholder="..........................................................................."
                          className="w-full border-b border-dotted border-black bg-transparent outline-none text-[8.3pt]"
                        />
                      </div>
                      <div className="flex items-center gap-1.5 w-[18%]">
                        <span className="font-bold">تاریخ انجام:</span>
                        <input
                          type="text"
                          value={page5.labTests.specialTests[idx]?.date || ''}
                          onChange={e => updateSpecialTest(idx, 'date', e.target.value)}
                          placeholder=" / / ۱۴"
                          className="w-20 border-b border-dotted border-black bg-transparent text-center outline-none text-[8.3pt]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* SECTION 7: پارا کـلـیـنـیـک: */}
            <div className="border border-black">
              {/* Blue Banner */}
              <div className="bg-[#b8cce4] border-b border-black px-3 py-1 font-extrabold text-[8.8pt] text-black">
                ۷ پارا کـلـیـنـیـک:
              </div>

              <div className="p-2 space-y-2.5 bg-white">
                {/* الف) اپتومتری */}
                <div>
                  <div className="font-extrabold text-[8.5pt] mb-1 pr-1 text-slate-900">الف اپتومتری</div>
                  <table className="w-full border-collapse border border-black text-[8pt]">
                    <thead>
                      <tr className="bg-neutral-100 border-b border-black text-center font-bold">
                        <th rowSpan={2} className="border-l border-black py-1 w-[12%]">
                          تاریخ
                        </th>
                        <th colSpan={4} className="border-l border-black py-1 w-[36%]">
                          حدت بینایی
                        </th>
                        <th colSpan={4} className="border-l border-black py-1 w-[26%]">
                          دید رنگی
                        </th>
                        <th colSpan={4} className="py-1 w-[26%]">
                          میدان بینایی
                        </th>
                      </tr>
                      <tr className="bg-neutral-50 border-b border-black text-center text-[7.8pt]">
                        {/* حدت بینایی */}
                        <th colSpan={2} className="border-l border-black py-0.5">R</th>
                        <th colSpan={2} className="border-l border-black py-0.5">L</th>
                        {/* دید رنگی */}
                        <th colSpan={2} className="border-l border-black py-0.5">R</th>
                        <th colSpan={2} className="border-l border-black py-0.5">L</th>
                        {/* میدان بینایی */}
                        <th colSpan={2} className="border-l border-black py-0.5">R</th>
                        <th colSpan={2} className="py-0.5">L</th>
                      </tr>
                      <tr className="border-b border-black text-center text-[7.5pt] bg-white">
                        <th className="border-l border-black py-1"></th>
                        {/* حدت R */}
                        <th className="border-l border-black py-1 font-medium">با اصلاح</th>
                        <th className="border-l border-black py-1 font-medium">بدون اصلاح</th>
                        {/* حدت L */}
                        <th className="border-l border-black py-1 font-medium">با اصلاح</th>
                        <th className="border-l border-black py-1 font-medium">بدون اصلاح</th>
                        {/* دید رنگی R */}
                        <th className="border-l border-black py-1 font-medium">طبیعی</th>
                        <th className="border-l border-black py-1 font-medium">غیرطبیعی</th>
                        {/* دید رنگی L */}
                        <th className="border-l border-black py-1 font-medium">طبیعی</th>
                        <th className="border-l border-black py-1 font-medium">غیرطبیعی</th>
                        {/* میدان R */}
                        <th className="border-l border-black py-1 font-medium">طبیعی</th>
                        <th className="border-l border-black py-1 font-medium">غیرطبیعی</th>
                        {/* میدان L */}
                        <th className="border-l border-black py-1 font-medium">طبیعی</th>
                        <th className="py-1 font-medium">غیرطبیعی</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-black text-center text-[8.2pt]">
                        <td className="border-l border-black py-1.5">
                          <input
                            type="text"
                            value={page5.optometry.examDate || '1403/07/20'}
                            onChange={e => updateOptometryDate(e.target.value)}
                            placeholder=" / / ۱۴"
                            className="w-18 bg-transparent text-center outline-none text-[8pt]"
                          />
                        </td>
                        {/* حدت R با اصلاح */}
                        <td className="border-l border-black py-1.5">
                          <span className="inline-flex items-center justify-center gap-0.5">
                            <input
                              type="text"
                              value={page5.optometry.visualAcuity.rightWithCorrection}
                              onChange={e => updateVisualAcuity('rightWithCorrection', e.target.value)}
                              className="w-6 bg-transparent text-center outline-none text-[8.2pt] font-bold"
                            />
                            <span>/10</span>
                          </span>
                        </td>
                        {/* حدت R بدون اصلاح */}
                        <td className="border-l border-black py-1.5">
                          <span className="inline-flex items-center justify-center gap-0.5">
                            <input
                              type="text"
                              value={page5.optometry.visualAcuity.rightWithoutCorrection}
                              onChange={e => updateVisualAcuity('rightWithoutCorrection', e.target.value)}
                              className="w-6 bg-transparent text-center outline-none text-[8.2pt] font-bold"
                            />
                            <span>/10</span>
                          </span>
                        </td>
                        {/* حدت L با اصلاح */}
                        <td className="border-l border-black py-1.5">
                          <span className="inline-flex items-center justify-center gap-0.5">
                            <input
                              type="text"
                              value={page5.optometry.visualAcuity.leftWithCorrection}
                              onChange={e => updateVisualAcuity('leftWithCorrection', e.target.value)}
                              className="w-6 bg-transparent text-center outline-none text-[8.2pt] font-bold"
                            />
                            <span>/10</span>
                          </span>
                        </td>
                        {/* حدت L بدون اصلاح */}
                        <td className="border-l border-black py-1.5">
                          <span className="inline-flex items-center justify-center gap-0.5">
                            <input
                              type="text"
                              value={page5.optometry.visualAcuity.leftWithoutCorrection}
                              onChange={e => updateVisualAcuity('leftWithoutCorrection', e.target.value)}
                              className="w-6 bg-transparent text-center outline-none text-[8.2pt] font-bold"
                            />
                            <span>/10</span>
                          </span>
                        </td>

                        {/* دید رنگی R */}
                        <td
                          className="border-l border-black py-1.5 cursor-pointer select-none"
                          onClick={() => updateColorVision('right', 'normal')}
                        >
                          <span className="text-[9pt] font-bold">
                            {page5.optometry.colorVision.right === 'normal' ? '☑' : '☐'}
                          </span>
                        </td>
                        <td
                          className="border-l border-black py-1.5 cursor-pointer select-none"
                          onClick={() => updateColorVision('right', 'abnormal')}
                        >
                          <span className="text-[9pt] font-bold">
                            {page5.optometry.colorVision.right === 'abnormal' ? '☑' : '☐'}
                          </span>
                        </td>

                        {/* دید رنگی L */}
                        <td
                          className="border-l border-black py-1.5 cursor-pointer select-none"
                          onClick={() => updateColorVision('left', 'normal')}
                        >
                          <span className="text-[9pt] font-bold">
                            {page5.optometry.colorVision.left === 'normal' ? '☑' : '☐'}
                          </span>
                        </td>
                        <td
                          className="border-l border-black py-1.5 cursor-pointer select-none"
                          onClick={() => updateColorVision('left', 'abnormal')}
                        >
                          <span className="text-[9pt] font-bold">
                            {page5.optometry.colorVision.left === 'abnormal' ? '☑' : '☐'}
                          </span>
                        </td>

                        {/* میدان بینایی R */}
                        <td
                          className="border-l border-black py-1.5 cursor-pointer select-none"
                          onClick={() => updateVisualField('right', 'normal')}
                        >
                          <span className="text-[9pt] font-bold">
                            {page5.optometry.visualField.right === 'normal' ? '☑' : '☐'}
                          </span>
                        </td>
                        <td
                          className="border-l border-black py-1.5 cursor-pointer select-none"
                          onClick={() => updateVisualField('right', 'abnormal')}
                        >
                          <span className="text-[9pt] font-bold">
                            {page5.optometry.visualField.right === 'abnormal' ? '☑' : '☐'}
                          </span>
                        </td>

                        {/* میدان بینایی L */}
                        <td
                          className="border-l border-black py-1.5 cursor-pointer select-none"
                          onClick={() => updateVisualField('left', 'normal')}
                        >
                          <span className="text-[9pt] font-bold">
                            {page5.optometry.visualField.left === 'normal' ? '☑' : '☐'}
                          </span>
                        </td>
                        <td
                          className="py-1.5 cursor-pointer select-none"
                          onClick={() => updateVisualField('left', 'abnormal')}
                        >
                          <span className="text-[9pt] font-bold">
                            {page5.optometry.visualField.left === 'abnormal' ? '☑' : '☐'}
                          </span>
                        </td>
                      </tr>

                      {/* دید عمق */}
                      <tr>
                        <td colSpan={13} className="py-2 px-3 text-right bg-neutral-50/50">
                          <div className="flex items-center gap-3">
                            <span className="font-extrabold text-[8.5pt]">دید عمق :</span>
                            <span className="flex-1 flex items-center gap-1.5">
                              <span className="font-medium text-[8.2pt]">ثانیه آرک:</span>
                              <input
                                type="text"
                                value={page5.optometry.depthVisionArcSec}
                                onChange={e => updateDepthVision(e.target.value)}
                                placeholder="..........................................................................."
                                className="flex-1 border-b border-dotted border-black bg-transparent outline-none text-[8.2pt]"
                              />
                            </span>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* ب) اودیومتری */}
                <div>
                  <div className="font-extrabold text-[8.5pt] mb-1.5 pr-1 text-slate-900 flex items-center justify-between flex-wrap gap-1">
                    <div className="flex items-center gap-2">
                      <span>ب اودیومتری</span>
                      {!isPrintPreview && (
                        <span
                          className={`inline-flex items-center gap-1 text-[7pt] px-2 py-0.5 rounded-full border transition-colors ${
                            isAutoSyncEnabled
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                              : 'bg-neutral-100 text-neutral-600 border-neutral-300'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${isAutoSyncEnabled ? 'bg-emerald-500 animate-pulse' : 'bg-neutral-400'}`}></span>
                          {isAutoSyncEnabled ? 'همگام‌سازی خودکار با برگه ۲ فعال' : 'همگام‌سازی خودکار غیرفعال'}
                        </span>
                      )}
                    </div>
                    {!isPrintPreview && (
                      <div className="flex items-center gap-1.5">
                        {onToggleAutoSync && (
                          <button
                            type="button"
                            onClick={onToggleAutoSync}
                            className={`text-[7pt] px-2 py-0.5 rounded border flex items-center gap-1 transition-colors cursor-pointer ${
                              isAutoSyncEnabled
                                ? 'bg-emerald-100/70 hover:bg-emerald-200 text-emerald-900 border-emerald-400 font-bold'
                                : 'bg-neutral-100 hover:bg-neutral-200 text-neutral-700 border-neutral-300'
                            }`}
                            title="تغییر وضعیت همگام‌سازی خودکار دوطرفه بین برگه دوم و برگه پنجم"
                          >
                            <ArrowLeftRight className="w-3 h-3 text-emerald-700" />
                            <span>{isAutoSyncEnabled ? 'همگام‌سازی دوطرفه: روشن' : 'همگام‌سازی دوطرفه: خاموش'}</span>
                          </button>
                        )}
                        {onSyncFromPage2 && (
                          <button
                            type="button"
                            onClick={onSyncFromPage2}
                            className="text-[7pt] px-2 py-0.5 rounded border bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200 flex items-center gap-1 cursor-pointer font-medium"
                            title="دریافت آخرین مقادیر اودیومتری ثبت‌شده در برگه ۲"
                          >
                            <RefreshCw className="w-3 h-3 text-blue-600" />
                            <span>دریافت از برگه ۲</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  <table className="w-full border-collapse border border-black text-[8pt]">
                    <thead>
                      <tr className="bg-neutral-100 border-b border-black text-center font-bold">
                        <th className="border-l border-black py-1 w-[10%]">
                          <input
                            type="text"
                            value={page5.audiometry.examDate || '1403/07/20'}
                            onChange={e => updateAudiometryDate(e.target.value)}
                            placeholder=" / / ۱۴"
                            className="w-16 bg-transparent text-center font-bold outline-none text-[8pt]"
                          />
                        </th>
                        <th className="border-l border-black py-1 w-[6%]">فرکانس</th>
                        {FREQ_KEYS.map(f => (
                          <th key={f.key} className="border-l border-black py-1 w-[6.5%]">
                            {f.label}
                          </th>
                        ))}
                        <th className="border-l border-black py-1 w-[7%]">SRT</th>
                        <th className="border-l border-black py-1 w-[7%]">SDS</th>
                        <th className="py-1 w-[24.5%] text-right pr-2">تفسیر</th>
                      </tr>
                    </thead>
                    <tbody>
                      {/* گوش راست - AC */}
                      <tr className="border-b border-neutral-300 text-center">
                        <td rowSpan={2} className="border-l border-b border-black font-extrabold bg-neutral-50/80 py-1">
                          گوش راست
                        </td>
                        <td className="border-l border-black font-bold py-1">AC</td>
                        {FREQ_KEYS.map(f => (
                          <td key={f.key} className="border-l border-black p-0.5">
                            <input
                              type="text"
                              value={page5.audiometry.rightEar.ac[f.key]}
                              onChange={e => updateAudiometryFreq('rightEar', 'ac', f.key, e.target.value)}
                              placeholder="-"
                              className="w-full bg-transparent text-center outline-none text-[8.2pt]"
                            />
                          </td>
                        ))}
                        <td rowSpan={2} className="border-l border-b border-black p-0.5">
                          <input
                            type="text"
                            value={page5.audiometry.rightEar.srt}
                            onChange={e => updateAudiometrySpeech('rightEar', 'srt', e.target.value)}
                            placeholder="15"
                            className="w-full bg-transparent text-center outline-none font-bold text-[8.2pt]"
                          />
                        </td>
                        <td rowSpan={2} className="border-l border-b border-black p-0.5">
                          <input
                            type="text"
                            value={page5.audiometry.rightEar.sds}
                            onChange={e => updateAudiometrySpeech('rightEar', 'sds', e.target.value)}
                            placeholder="100%"
                            className="w-full bg-transparent text-center outline-none font-bold text-[8.2pt]"
                          />
                        </td>
                        <td rowSpan={4} className="p-1.5 align-top bg-white">
                          <textarea
                            value={page5.audiometry.interpretation}
                            onChange={e => updateAudiometryInterpretation(e.target.value)}
                            placeholder="تفسیر اودیومتری: هر دو گوش در محدوده طبیعی..."
                            rows={5}
                            className="w-full h-full min-h-[18mm] bg-transparent border-none outline-none resize-none text-[8.3pt] leading-relaxed"
                          />
                        </td>
                      </tr>

                      {/* گوش راست - BC */}
                      <tr className="border-b border-black text-center bg-neutral-50/40">
                        <td className="border-l border-black font-bold py-1">BC</td>
                        {FREQ_KEYS.map(f => (
                          <td key={f.key} className="border-l border-black p-0.5">
                            <input
                              type="text"
                              value={page5.audiometry.rightEar.bc[f.key]}
                              onChange={e => updateAudiometryFreq('rightEar', 'bc', f.key, e.target.value)}
                              placeholder="-"
                              className="w-full bg-transparent text-center outline-none text-[8.2pt]"
                            />
                          </td>
                        ))}
                      </tr>

                      {/* گوش چپ - AC */}
                      <tr className="border-b border-neutral-300 text-center">
                        <td rowSpan={2} className="border-l border-black font-extrabold bg-neutral-50/80 py-1">
                          گوش چپ
                        </td>
                        <td className="border-l border-black font-bold py-1">AC</td>
                        {FREQ_KEYS.map(f => (
                          <td key={f.key} className="border-l border-black p-0.5">
                            <input
                              type="text"
                              value={page5.audiometry.leftEar.ac[f.key]}
                              onChange={e => updateAudiometryFreq('leftEar', 'ac', f.key, e.target.value)}
                              placeholder="-"
                              className="w-full bg-transparent text-center outline-none text-[8.2pt]"
                            />
                          </td>
                        ))}
                        <td rowSpan={2} className="border-l border-black p-0.5">
                          <input
                            type="text"
                            value={page5.audiometry.leftEar.srt}
                            onChange={e => updateAudiometrySpeech('leftEar', 'srt', e.target.value)}
                            placeholder="15"
                            className="w-full bg-transparent text-center outline-none font-bold text-[8.2pt]"
                          />
                        </td>
                        <td rowSpan={2} className="border-l border-black p-0.5">
                          <input
                            type="text"
                            value={page5.audiometry.leftEar.sds}
                            onChange={e => updateAudiometrySpeech('leftEar', 'sds', e.target.value)}
                            placeholder="100%"
                            className="w-full bg-transparent text-center outline-none font-bold text-[8.2pt]"
                          />
                        </td>
                      </tr>

                      {/* گوش چپ - BC */}
                      <tr className="text-center bg-neutral-50/40">
                        <td className="border-l border-black font-bold py-1">BC</td>
                        {FREQ_KEYS.map(f => (
                          <td key={f.key} className="border-l border-black p-0.5">
                            <input
                              type="text"
                              value={page5.audiometry.leftEar.bc[f.key]}
                              onChange={e => updateAudiometryFreq('leftEar', 'bc', f.key, e.target.value)}
                              placeholder="-"
                              className="w-full bg-transparent text-center outline-none text-[8.2pt]"
                            />
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* ج) اسپیرومتری */}
                <div>
                  <div className="font-extrabold text-[8.5pt] mb-1 pr-1 text-slate-900">ج اسپیرومتری</div>
                  <table className="w-full border-collapse border border-black text-[8.2pt]">
                    <thead>
                      <tr className="bg-neutral-50 border-b border-black">
                        <th colSpan={3} className="py-1 px-3 text-left font-normal text-[8pt]">
                          <span className="font-bold">تاریخ انجام :</span>
                          <input
                            type="text"
                            value={page5.spirometry.examDate || '1403/07/20'}
                            onChange={e => updateSpiroField('examDate', e.target.value)}
                            placeholder=" / / ۱۴"
                            className="w-24 border-b border-dotted border-black bg-transparent text-center font-bold outline-none text-[8.2pt] mr-1.5"
                          />
                        </th>
                      </tr>
                      <tr className="bg-neutral-100 border-b border-black text-center font-bold text-[8pt]">
                        <th className="border-l border-black py-1 w-[33.3%]">FEV1(درصد/مقدار)</th>
                        <th className="border-l border-black py-1 w-[33.3%]">FVC(درصد/مقدار)</th>
                        <th className="py-1 w-[33.3%]">FEV1/FVC%</th>
                      </tr>
                    </thead>
                    <tbody>
                      {/* Row 1 Values */}
                      <tr className="border-b border-black text-center">
                        <td className="border-l border-black py-1.5">
                          <input
                            type="text"
                            value={page5.spirometry.fev1Value}
                            onChange={e => updateSpiroField('fev1Value', e.target.value)}
                            placeholder="3.75 (98%)"
                            className="w-full bg-transparent text-center outline-none text-[8.2pt]"
                          />
                        </td>
                        <td className="border-l border-black py-1.5">
                          <input
                            type="text"
                            value={page5.spirometry.fvcValue}
                            onChange={e => updateSpiroField('fvcValue', e.target.value)}
                            placeholder="4.45 (99%)"
                            className="w-full bg-transparent text-center outline-none text-[8.2pt]"
                          />
                        </td>
                        <td className="py-1.5">
                          <input
                            type="text"
                            value={page5.spirometry.fev1FvcRatio}
                            onChange={e => updateSpiroField('fev1FvcRatio', e.target.value)}
                            placeholder="84%"
                            className="w-full bg-transparent text-center outline-none font-bold text-[8.2pt]"
                          />
                        </td>
                      </tr>

                      {/* Row 2 Headers */}
                      <tr className="bg-neutral-100 border-b border-black text-center font-bold text-[8pt]">
                        <th className="border-l border-black py-1">FEF 25-75%</th>
                        <th className="border-l border-black py-1">PEF</th>
                        <th className="py-1">VEXT (Back Extrapolated Volume)</th>
                      </tr>

                      {/* Row 2 Values */}
                      <tr className="border-b border-black text-center">
                        <td className="border-l border-black py-1.5">
                          <input
                            type="text"
                            value={page5.spirometry.fef2575}
                            onChange={e => updateSpiroField('fef2575', e.target.value)}
                            placeholder="4.1 (97%)"
                            className="w-full bg-transparent text-center outline-none text-[8.2pt]"
                          />
                        </td>
                        <td className="border-l border-black py-1.5">
                          <input
                            type="text"
                            value={page5.spirometry.pef}
                            onChange={e => updateSpiroField('pef', e.target.value)}
                            placeholder="8.3 (97%)"
                            className="w-full bg-transparent text-center outline-none text-[8.2pt]"
                          />
                        </td>
                        <td className="py-1.5">
                          <input
                            type="text"
                            value={page5.spirometry.vext}
                            onChange={e => updateSpiroField('vext', e.target.value)}
                            placeholder="< 100 ml"
                            className="w-full bg-transparent text-center outline-none text-[8.2pt]"
                          />
                        </td>
                      </tr>

                      {/* Row 3: تفسیر */}
                      <tr>
                        <td colSpan={3} className="py-2 px-3 text-right bg-white">
                          <div className="flex items-start gap-2">
                            <span className="font-extrabold text-[8.3pt] pt-0.5">تفسیر:</span>
                            <textarea
                              value={page5.spirometry.interpretation}
                              onChange={e => updateSpiroField('interpretation', e.target.value)}
                              placeholder="الگوی اسپیرومتری طبیعی (Normal Spirometry) بدون شواهد انسداد یا تحدید ریوی..."
                              rows={2}
                              className="flex-1 bg-transparent border-none outline-none resize-none text-[8.3pt] leading-relaxed"
                            />
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Page Footer: Page Number */}
        <div className="text-center font-extrabold text-[10pt] leading-none pt-1.5 text-black">
          ۵
        </div>
      </div>
    </div>
  );
};
