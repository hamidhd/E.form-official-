'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Printer,
  X,
  ZoomIn,
  ZoomOut,
  Maximize2,
  FileCheck2,
  CheckCircle2,
  Layers,
  FileText,
  Ear,
  HeartPulse,
  Stethoscope,
  Activity,
  Info,
} from 'lucide-react';
import { FormA4, FormDataState } from './FormA4';
import { AudiometryFormA4 } from './AudiometryFormA4';
import { MedicalHistoryFormA4 } from './MedicalHistoryFormA4';
import { PhysicalExamFormA4 } from './PhysicalExamFormA4';
import { ParaclinicalFormA4 } from './ParaclinicalFormA4';
import { FinalOpinionFormA4 } from './FinalOpinionFormA4';

export type PreviewTab = 'page1' | 'page2' | 'page3' | 'page4' | 'page5' | 'page6' | 'all' | 'both';

interface PrintPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: FormDataState;
  onPrint: () => void;
}

export const PrintPreviewModal: React.FC<PrintPreviewModalProps> = ({
  isOpen,
  onClose,
  data,
  onPrint,
}) => {
  const [scale, setScale] = useState<number>(0.82);

  useEffect(() => {
    const handleResize = () => {
      if (typeof window !== 'undefined') {
        const h = window.innerHeight;
        if (h < 700) setScale(0.60);
        else if (h < 900) setScale(0.75);
        else setScale(0.82);
      }
    };

    const timer = setTimeout(handleResize, 0);
    window.addEventListener('resize', handleResize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
    };
  }, [isOpen]);

  const [activePreviewTab, setActivePreviewTab] = useState<PreviewTab>('all');
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on Escape key or print on Ctrl+P
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        onClose();
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'p') {
        e.preventDefault();
        onPrint();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, onPrint]);

  if (!isOpen) return null;

  const personHeaderData = {
    fullName: data.fullName,
    fatherName: data.fatherName,
    nationalId: data.nationalId,
    employeeId: data.employeeId,
    fileNumber: data.fileNumber,
    curJobTitle: data.curJobTitle,
    curJobDuty: data.curJobDuty,
    examType: data.examType,
    examDate: data.examDate,
  };

  const isAllOrBoth = activePreviewTab === 'all' || activePreviewTab === 'both';

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-slate-950/85 backdrop-blur-md transition-opacity duration-200 no-print"
      dir="rtl"
    >
      {/* Top Header Bar */}
      <header className="bg-slate-900 border-b border-slate-800 text-white px-4 py-2.5 flex items-center justify-between gap-4 flex-wrap shadow-lg">
        {/* Title & Document Badge */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold shadow-sm">
            <FileCheck2 className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-sm text-slate-100">
                پیش‌نمایش چاپ پرونده سلامت شغلی (A4)
              </h2>
              <span className="hidden sm:inline-flex items-center gap-1 bg-emerald-950 border border-emerald-700 text-emerald-300 text-[7pt] px-2 py-0.5 rounded-full font-bold">
                <CheckCircle2 className="w-3 h-3" />
                ۵ صفحه رسمی وزارت بهداشت
              </span>
            </div>
            <p className="text-[7.5pt] text-slate-400">
              شاغل: {data.fullName || '---'} • کد پرسنلی: {data.employeeId || '---'} • قطع: ۲۱۰ × ۲۹۷ میلی‌متر
            </p>
          </div>
        </div>

        {/* Center: Preview Tab Selector */}
        <div className="flex items-center bg-slate-800 p-1 rounded-lg border border-slate-700 text-[7.8pt] overflow-x-auto max-w-full gap-1">
          <button
            onClick={() => setActivePreviewTab('all')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition-colors whitespace-nowrap ${
              activePreviewTab === 'all' ? 'bg-blue-600 text-white font-bold' : 'text-slate-300 hover:text-white'
            }`}
          >
            <span>همه صفحات</span>
          </button>
          <button
            onClick={() => setActivePreviewTab('page1')}
            className={`flex items-center gap-1 px-2 py-1 rounded-md transition-colors whitespace-nowrap ${
              activePreviewTab === 'page1' ? 'bg-blue-600 text-white font-bold' : 'text-slate-300 hover:text-white'
            }`}
          >
            <span>۱: مشخصات</span>
          </button>
          <button
            onClick={() => setActivePreviewTab('page2')}
            className={`flex items-center gap-1 px-2 py-1 rounded-md transition-colors whitespace-nowrap ${
              activePreviewTab === 'page2' ? 'bg-blue-600 text-white font-bold' : 'text-slate-300 hover:text-white'
            }`}
          >
            <span>۲: شنوایی</span>
          </button>
          <button
            onClick={() => setActivePreviewTab('page3')}
            className={`flex items-center gap-1 px-2 py-1 rounded-md transition-colors whitespace-nowrap ${
              activePreviewTab === 'page3' ? 'bg-blue-600 text-white font-bold' : 'text-slate-300 hover:text-white'
            }`}
          >
            <span>۳: سوابق</span>
          </button>
          <button
            onClick={() => setActivePreviewTab('page4')}
            className={`flex items-center gap-1 px-2 py-1 rounded-md transition-colors whitespace-nowrap ${
              activePreviewTab === 'page4' ? 'bg-blue-600 text-white font-bold' : 'text-slate-300 hover:text-white'
            }`}
          >
            <span>۴: ارگان‌ها</span>
          </button>
          <button
            onClick={() => setActivePreviewTab('page5')}
            className={`flex items-center gap-1 px-2 py-1 rounded-md transition-colors whitespace-nowrap ${
              activePreviewTab === 'page5' ? 'bg-blue-600 text-white font-bold' : 'text-slate-300 hover:text-white'
            }`}
          >
            <span>۵: آزمایش‌ها</span>
          </button>
          <button
            onClick={() => setActivePreviewTab('page6')}
            className={`flex items-center gap-1 px-2 py-1 rounded-md transition-colors whitespace-nowrap ${
              activePreviewTab === 'page6' ? 'bg-blue-600 text-white font-bold' : 'text-slate-300 hover:text-white'
            }`}
          >
            <span>۶: نظریه نهایی</span>
          </button>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-slate-800 rounded-lg p-0.5 border border-slate-700">
            <button
              onClick={() => setScale(prev => Math.max(0.4, prev - 0.1))}
              className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-700 rounded transition-colors"
              title="کوچک‌نمایی"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="px-2 text-[7.5pt] font-mono text-slate-300">
              {Math.round(scale * 100)}%
            </span>
            <button
              onClick={() => setScale(prev => Math.min(1.4, prev + 0.1))}
              className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-700 rounded transition-colors"
              title="بزرگ‌نمایی"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={onPrint}
            className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold shadow-md transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>چاپ پرونده</span>
          </button>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            title="بستن"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Preview Container */}
      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto p-6 flex flex-col items-center gap-8 bg-slate-900/60"
      >
        {/* Page 1 */}
        {(activePreviewTab === 'page1' || isAllOrBoth) && (
          <div className="flex flex-col items-center">
            {isAllOrBoth && (
              <div className="text-slate-300 text-[8pt] font-bold mb-1.5 bg-slate-800 px-3 py-0.5 rounded-full border border-slate-700 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-blue-400" />
                <span>صفحه ۱: مشخصات فردی، سوابق شغلی و عوامل زیان‌آور</span>
              </div>
            )}
            <div
              className="transition-transform duration-150 origin-top shadow-[0_0_50px_rgba(0,0,0,0.5)] rounded-sm bg-white"
              style={{
                transform: `scale(${scale})`,
                transformOrigin: 'top center',
                width: '210mm',
                minHeight: '296mm',
                maxHeight: '296mm',
                marginBottom: scale < 1 ? `-${(1 - scale) * 296}mm` : '0',
              }}
            >
              <FormA4 data={data} onChange={() => {}} isPrintPreview={true} />
            </div>
          </div>
        )}

        {/* Page 2 */}
        {(activePreviewTab === 'page2' || isAllOrBoth) && (
          <div className="flex flex-col items-center">
            {isAllOrBoth && (
              <div className="text-slate-300 text-[8pt] font-bold mb-1.5 bg-slate-800 px-3 py-0.5 rounded-full border border-slate-700 flex items-center gap-1.5 mt-4">
                <Ear className="w-3.5 h-3.5 text-red-400" />
                <span>صفحه ۲: نمودار و جدول شنوایی‌سنجی (آدیومتری)</span>
              </div>
            )}
            <div
              className="transition-transform duration-150 origin-top shadow-[0_0_50px_rgba(0,0,0,0.5)] rounded-sm bg-white"
              style={{
                transform: `scale(${scale})`,
                transformOrigin: 'top center',
                width: '210mm',
                minHeight: '296mm',
                maxHeight: '296mm',
                marginBottom: scale < 1 ? `-${(1 - scale) * 296}mm` : '0',
              }}
            >
              <AudiometryFormA4
                personData={personHeaderData}
                data={data.audiometry}
                onChange={() => {}}
                isPrintPreview={true}
              />
            </div>
          </div>
        )}

        {/* Page 3 */}
        {(activePreviewTab === 'page3' || isAllOrBoth) && (
          <div className="flex flex-col items-center">
            {isAllOrBoth && (
              <div className="text-slate-300 text-[8pt] font-bold mb-1.5 bg-slate-800 px-3 py-0.5 rounded-full border border-slate-700 flex items-center gap-1.5 mt-4">
                <HeartPulse className="w-3.5 h-3.5 text-amber-400" />
                <span>صفحه ۳: سوابق پزشکی شاغل و معاینات اولیه ارگان‌ها (عمومی، چشم، پوست، گوش و حلق، سر و گردن)</span>
              </div>
            )}
            <div
              className="transition-transform duration-150 origin-top shadow-[0_0_50px_rgba(0,0,0,0.5)] rounded-sm bg-white"
              style={{
                transform: `scale(${scale})`,
                transformOrigin: 'top center',
                width: '210mm',
                minHeight: '296mm',
                maxHeight: '296mm',
                marginBottom: scale < 1 ? `-${(1 - scale) * 296}mm` : '0',
              }}
            >
              <MedicalHistoryFormA4
                personData={personHeaderData}
                data={data.medicalHistory}
                onChange={() => {}}
                isPrintPreview={true}
              />
            </div>
          </div>
        )}

        {/* Page 4 */}
        {(activePreviewTab === 'page4' || isAllOrBoth) && (
          <div className="flex flex-col items-center">
            {isAllOrBoth && (
              <div className="text-slate-300 text-[8pt] font-bold mb-1.5 bg-slate-800 px-3 py-0.5 rounded-full border border-slate-700 flex items-center gap-1.5 mt-4">
                <Stethoscope className="w-3.5 h-3.5 text-emerald-400" />
                <span>صفحه ۴: معاینات بالینی ارگان‌ها و دستگاه‌های بدن</span>
              </div>
            )}
            <div
              className="transition-transform duration-150 origin-top shadow-[0_0_50px_rgba(0,0,0,0.5)] rounded-sm bg-white"
              style={{
                transform: `scale(${scale})`,
                transformOrigin: 'top center',
                width: '210mm',
                minHeight: '296mm',
                maxHeight: '296mm',
                marginBottom: scale < 1 ? `-${(1 - scale) * 296}mm` : '0',
              }}
            >
              <PhysicalExamFormA4
                personData={personHeaderData}
                data={data.physicalExam}
                onChange={() => {}}
                isPrintPreview={true}
              />
            </div>
          </div>
        )}

        {/* Page 5 */}
        {(activePreviewTab === 'page5' || isAllOrBoth) && (
          <div className="flex flex-col items-center">
            {isAllOrBoth && (
              <div className="text-slate-300 text-[8pt] font-bold mb-1.5 bg-slate-800 px-3 py-0.5 rounded-full border border-slate-700 flex items-center gap-1.5 mt-4">
                <Activity className="w-3.5 h-3.5 text-purple-400" />
                <span>صفحه ۵: آزمایش‌ها (Lab Tests) و پاراکلینیک</span>
              </div>
            )}
            <div
              className="transition-transform duration-150 origin-top shadow-[0_0_50px_rgba(0,0,0,0.5)] rounded-sm bg-white"
              style={{
                transform: `scale(${scale})`,
                transformOrigin: 'top center',
                width: '210mm',
                minHeight: '296mm',
                maxHeight: '296mm',
                marginBottom: scale < 1 ? `-${(1 - scale) * 296}mm` : '0',
              }}
            >
              <ParaclinicalFormA4
                personData={personHeaderData}
                data={data.paraclinical}
                onChange={() => {}}
                isPrintPreview={true}
              />
            </div>
          </div>
        )}

        {/* Page 6 */}
        {(activePreviewTab === 'page6' || isAllOrBoth) && (
          <div className="flex flex-col items-center">
            {isAllOrBoth && (
              <div className="text-slate-300 text-[8pt] font-bold mb-1.5 bg-slate-800 px-3 py-0.5 rounded-full border border-slate-700 flex items-center gap-1.5 mt-4">
                <FileCheck2 className="w-3.5 h-3.5 text-blue-400" />
                <span>صفحه ۶: پاراکلینیک تکمیلی، ثبت مشاوره‌ها و نظریه نهایی متخصص طب کار</span>
              </div>
            )}
            <div
              className="transition-transform duration-150 origin-top shadow-[0_0_50px_rgba(0,0,0,0.5)] rounded-sm bg-white"
              style={{
                transform: `scale(${scale})`,
                transformOrigin: 'top center',
                width: '210mm',
                minHeight: '296mm',
                maxHeight: '296mm',
                marginBottom: scale < 1 ? `-${(1 - scale) * 296}mm` : '0',
              }}
            >
              <FinalOpinionFormA4
                personData={personHeaderData}
                data={data.finalOpinion}
                onChange={() => {}}
                isPrintPreview={true}
              />
            </div>
          </div>
        )}
      </div>

      {/* Bottom Information Footer */}
      <footer className="bg-slate-900/95 border-t border-slate-800 px-4 py-2 text-[7.8pt] text-slate-400 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <Info className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />
          <span>
            <strong>تنظیمات چاپ:</strong> جهت چاپ تمیز در پنجره پرینتر مرورگر، اندازه کاغذ را روی{' '}
            <span className="text-slate-200 font-bold">A4</span> و تیک گزینه{' '}
            <span className="text-slate-200 font-bold">Background graphics</span> را فعال فرمایید.
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onPrint}
            className="text-blue-400 hover:text-blue-300 underline underline-offset-2 font-bold cursor-pointer"
          >
            چاپ فوری
          </button>
          <span className="text-slate-600">•</span>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 cursor-pointer"
          >
            بستن پنجره
          </button>
        </div>
      </footer>
    </div>
  );
};
