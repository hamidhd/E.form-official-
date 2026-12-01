'use client';

import React, { useState } from 'react';
import {
  X,
  Printer,
  ExternalLink,
  Layers,
  FileText,
  Ear,
  HeartPulse,
  Stethoscope,
  Activity,
  FileCheck2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Calendar,
  Building2,
  Briefcase,
  CheckCircle2,
} from 'lucide-react';
import { PersonnelArchiveRecord } from '@/lib/archiveStore';
import { FormA4 } from './FormA4';
import { AudiometryFormA4 } from './AudiometryFormA4';
import { MedicalHistoryFormA4 } from './MedicalHistoryFormA4';
import { PhysicalExamFormA4 } from './PhysicalExamFormA4';
import { ParaclinicalFormA4 } from './ParaclinicalFormA4';
import { FinalOpinionFormA4 } from './FinalOpinionFormA4';

interface DossierViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  record: PersonnelArchiveRecord | null;
  onLoadIntoWorkspace: (record: PersonnelArchiveRecord) => void;
  onPrint: (record: PersonnelArchiveRecord) => void;
}

export type DossierPageTab = 'all' | 'page1' | 'page2' | 'page3' | 'page4' | 'page5' | 'page6';

export const DossierViewerModal: React.FC<DossierViewerModalProps> = ({
  isOpen,
  onClose,
  record,
  onLoadIntoWorkspace,
  onPrint,
}) => {
  const [activeTab, setActiveTab] = useState<DossierPageTab>('all');
  const [zoomLevel, setZoomLevel] = useState<number>(0.9);

  if (!isOpen || !record) return null;

  const data = record.data;
  const personHeaderData = {
    fullName: data.fullName || record.personName,
    fatherName: data.fatherName || '',
    nationalId: data.nationalId || record.nationalId,
    employeeId: data.employeeId || record.personCode,
    fileNumber: data.fileNumber || record.personCode,
    curJobTitle: data.curJobTitle || record.jobtitle,
    curJobDuty: data.curJobDuty || record.dept,
    examType: data.examType || record.examType,
    examDate: data.examDate || record.examDate,
  };

  const fitness = record.summary.fitnessStatus;
  const fitnessLabel =
    fitness === 'fit'
      ? 'تناسب بلامانع'
      : fitness === 'conditional'
      ? 'تناسب مشروط'
      : fitness === 'unfit'
      ? 'عدم تناسب'
      : 'ارجاع به تخصصی';

  const fitnessBadgeClass =
    fitness === 'fit'
      ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30'
      : fitness === 'conditional'
      ? 'bg-amber-500/20 text-amber-200 border-amber-400/30'
      : 'bg-rose-500/20 text-rose-200 border-rose-400/30';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-2 sm:p-4 no-print animate-fadeIn"
      dir="rtl"
    >
      <div className="bg-slate-900 rounded-2xl w-full max-w-6xl h-[95vh] shadow-2xl border border-slate-700 flex flex-col overflow-hidden text-slate-100">
        {/* Header Bar */}
        <div className="bg-slate-950 px-5 py-3.5 border-b border-slate-800 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/30 border border-blue-400/40 flex items-center justify-center text-blue-300 font-black shadow-inner">
              <FileCheck2 className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-[12pt] font-black text-white">
                  بررسی پرونده جامع ۶ صفحه‌ای سلامت شغلی
                </h2>
                <span className="text-[8pt] bg-blue-500/20 text-blue-300 border border-blue-400/30 px-2.5 py-0.5 rounded-full font-bold">
                  {record.recordTitle}
                </span>
                <span className={`text-[7.5pt] font-bold px-2 py-0.5 rounded-full border ${fitnessBadgeClass}`}>
                  {fitnessLabel}
                </span>
              </div>
              <div className="flex items-center gap-3 text-[8pt] text-slate-400 mt-0.5 flex-wrap">
                <span>شاغل: <strong className="text-white">{record.personName}</strong> (کد: {record.personCode})</span>
                <span>• کد ملی: <strong className="font-mono text-slate-300">{record.nationalId}</strong></span>
                <span>• واحد: <strong className="text-slate-300">{record.dept}</strong></span>
                <span>• شغل: <strong className="text-slate-300">{record.jobtitle}</strong></span>
                <span>• تاریخ معاینه: <strong className="font-mono text-blue-300">{record.examDate}</strong></span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Zoom Controls */}
            <div className="flex items-center bg-slate-800/80 rounded-xl p-0.5 border border-slate-700 text-xs">
              <button
                type="button"
                onClick={() => setZoomLevel(prev => Math.max(0.5, prev - 0.1))}
                className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                title="کوچک‌نمایی"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="px-2 text-[7.5pt] font-mono text-slate-300 min-w-10 text-center font-bold">
                {Math.round(zoomLevel * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoomLevel(prev => Math.min(1.4, prev + 0.1))}
                className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                title="بزرگ‌نمایی"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              {zoomLevel !== 0.9 && (
                <button
                  type="button"
                  onClick={() => setZoomLevel(0.9)}
                  className="p-1.5 text-blue-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                  title="بازنشانی اندازه (90%)"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                onLoadIntoWorkspace(record);
                onClose();
              }}
              className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer"
              title="بارگذاری تمام اطلاعات این پرونده روی میزکار اصلی جهت ویرایش و تغییرات"
            >
              <ExternalLink className="w-4 h-4" />
              <span>بارگذاری در میزکار جهت ویرایش</span>
            </button>

            <button
              type="button"
              onClick={() => onPrint(record)}
              className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer"
              title="چاپ رسمی ۶ صفحه این پرونده"
            >
              <Printer className="w-4 h-4" />
              <span>چاپ پرونده</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              title="بستن"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Page Tab Selector */}
        <div className="bg-slate-950/80 px-4 py-2 border-b border-slate-800 flex items-center justify-between overflow-x-auto gap-2">
          <div className="flex items-center gap-1.5 text-[8pt]">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-blue-600 text-white shadow'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-amber-300" />
              <span>نمایش پیوسته تمامی ۶ صفحه</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('page1')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'page1'
                  ? 'bg-white text-slate-900 shadow'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-blue-500" />
              <span>۱: شغلی و مخاطرات</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('page2')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'page2'
                  ? 'bg-white text-slate-900 shadow'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Ear className="w-3.5 h-3.5 text-red-500" />
              <span>۲: شنوایی‌سنجی</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('page3')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'page3'
                  ? 'bg-white text-slate-900 shadow'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <HeartPulse className="w-3.5 h-3.5 text-amber-500" />
              <span>۳: سوابق پزشکی</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('page4')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'page4'
                  ? 'bg-white text-slate-900 shadow'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Stethoscope className="w-3.5 h-3.5 text-emerald-500" />
              <span>۴: معاینات بالینی</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('page5')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'page5'
                  ? 'bg-white text-slate-900 shadow'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Activity className="w-3.5 h-3.5 text-purple-500" />
              <span>۵: آزمایشات و پاراکلینیک</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('page6')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'page6'
                  ? 'bg-white text-slate-900 shadow'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <FileCheck2 className="w-3.5 h-3.5 text-blue-500" />
              <span>۶: نظریه نهایی طب کار</span>
            </button>
          </div>

          <div className="text-[7.5pt] text-slate-400 bg-slate-900 px-3 py-1 rounded-lg border border-slate-800 hidden md:block">
            پرونده مصوب وزارت بهداشت • ۶ صفحه اختصاصی شاغل
          </div>
        </div>

        {/* Paper Sheet Preview Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-950 flex flex-col items-center">
          <div
            className="transition-transform origin-top flex flex-col items-center gap-8 text-black"
            style={{
              transform: `scale(${zoomLevel})`,
              transformOrigin: 'top center',
            }}
          >
            {/* Page 1 */}
            {(activeTab === 'page1' || activeTab === 'all') && (
              <div className="bg-white rounded-sm shadow-[0_0_35px_rgba(0,0,0,0.6)]">
                <FormA4 data={data} onChange={() => {}} isPrintPreview={true} />
              </div>
            )}

            {/* Page 2 */}
            {(activeTab === 'page2' || activeTab === 'all') && (
              <div className="bg-white rounded-sm shadow-[0_0_35px_rgba(0,0,0,0.6)]">
                <AudiometryFormA4
                  personData={personHeaderData}
                  data={data.audiometry}
                  onChange={() => {}}
                  isPrintPreview={true}
                />
              </div>
            )}

            {/* Page 3 */}
            {(activeTab === 'page3' || activeTab === 'all') && (
              <div className="bg-white rounded-sm shadow-[0_0_35px_rgba(0,0,0,0.6)]">
                <MedicalHistoryFormA4
                  personData={personHeaderData}
                  data={data.medicalHistory}
                  onChange={() => {}}
                  isPrintPreview={true}
                />
              </div>
            )}

            {/* Page 4 */}
            {(activeTab === 'page4' || activeTab === 'all') && (
              <div className="bg-white rounded-sm shadow-[0_0_35px_rgba(0,0,0,0.6)]">
                <PhysicalExamFormA4
                  personData={personHeaderData}
                  data={data.physicalExam}
                  onChange={() => {}}
                  isPrintPreview={true}
                />
              </div>
            )}

            {/* Page 5 */}
            {(activeTab === 'page5' || activeTab === 'all') && (
              <div className="bg-white rounded-sm shadow-[0_0_35px_rgba(0,0,0,0.6)]">
                <ParaclinicalFormA4
                  personData={personHeaderData}
                  data={data.paraclinical}
                  onChange={() => {}}
                  isPrintPreview={true}
                />
              </div>
            )}

            {/* Page 6 */}
            {(activeTab === 'page6' || activeTab === 'all') && (
              <div className="bg-white rounded-sm shadow-[0_0_35px_rgba(0,0,0,0.6)]">
                <FinalOpinionFormA4
                  personData={personHeaderData}
                  data={data.finalOpinion}
                  onChange={() => {}}
                  isPrintPreview={true}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
