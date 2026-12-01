'use client';

import React, { useState, useEffect } from 'react';
import {
  Archive,
  X,
  CheckCircle2,
  Calendar,
  Tag,
  FileText,
  AlertCircle,
  PlusCircle,
  RefreshCw,
} from 'lucide-react';
import { FormDataState } from './FormA4';
import { PersonnelArchiveRecord, findExistingRecordForPersonAndYear } from '@/lib/archiveStore';
import { getTodayShamsiDate } from '@/lib/dateUtils';

interface SaveToArchiveModalProps {
  isOpen: boolean;
  onClose: () => void;
  formData: FormDataState;
  activeRecord: PersonnelArchiveRecord | null;
  allRecords?: PersonnelArchiveRecord[];
  onSave: (options: {
    recordTitle: string;
    examDate: string;
    examType: 'initial' | 'periodic' | 'special';
    periodicTurn: string;
    notes: string;
    isUpdateExisting: boolean;
    targetRecordId?: string;
  }) => void;
}

const SaveToArchiveDialog: React.FC<Omit<SaveToArchiveModalProps, 'isOpen'>> = ({
  onClose,
  formData,
  activeRecord,
  allRecords = [],
  onSave,
}) => {
  const today = getTodayShamsiDate();
  const currentExamDate = formData.examDate || today;
  const currentYear = currentExamDate.substring(0, 4) || '۱۴۰۴';
  const personCode = formData.employeeId || formData.fileNumber || '';

  // بررسی پرونده موجود برای این شاغل در سال جاری جهت جلوگیری از ایجاد ۶ پرونده مختلف
  const matchedExistingRecord =
    activeRecord ||
    findExistingRecordForPersonAndYear(allRecords, personCode, currentYear, formData.examType || 'periodic') ||
    null;

  const [recordTitle, setRecordTitle] = useState(() => {
    if (matchedExistingRecord) return matchedExistingRecord.recordTitle;
    return formData.examType === 'initial'
      ? `معاینات بدو استخدام (${currentYear})`
      : `معاینات دوره‌ای سال ${currentYear}`;
  });

  const [examDate, setExamDate] = useState(() => currentExamDate);
  const [examType, setExamType] = useState<'initial' | 'periodic' | 'special'>(() => formData.examType || 'periodic');
  const [periodicTurn, setPeriodicTurn] = useState(() => formData.periodicTurn || '');
  const [notes, setNotes] = useState(() => matchedExistingRecord?.notes || '');
  const [saveMode, setSaveMode] = useState<'update' | 'new'>(() => (matchedExistingRecord ? 'update' : 'new'));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recordTitle.trim()) return;

    onSave({
      recordTitle: recordTitle.trim(),
      examDate: examDate.trim() || getTodayShamsiDate(),
      examType,
      periodicTurn: periodicTurn.trim(),
      notes: notes.trim(),
      isUpdateExisting: saveMode === 'update' && !!matchedExistingRecord,
      targetRecordId: saveMode === 'update' && matchedExistingRecord ? matchedExistingRecord.id : undefined,
    });
    onClose();
  };

  const activeYear = examDate.substring(0, 4) || currentYear;

  const quickSuggestions = [
    `معاینات دوره‌ای سال ${activeYear}`,
    `معاینات بدو استخدام`,
    `معاینات ادواری - نوبت دوم`,
    `معاینات پیگیری افت شنوایی`,
    `معاینات بازگشت به کار`,
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 no-print animate-fadeIn" dir="rtl">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden text-slate-800">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm shadow-inner">
              <Archive className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-extrabold text-[11.5pt] leading-tight">
                ذخیره در آرشیو سوابق پرسنل
              </h3>
              <p className="text-[8pt] text-blue-100 mt-0.5">
                ثبت ماندگار پرونده پزشکی در بایگانی سوابق کارخانه
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/20 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Personnel Card Info */}
        <div className="bg-slate-50 border-b border-slate-200 px-5 py-3 flex items-center justify-between text-[8.5pt]">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-900">{formData.fullName}</span>
            <span className="text-slate-500 font-mono text-[8pt] bg-white px-2 py-0.5 rounded border border-slate-300">
              کد: {formData.employeeId}
            </span>
          </div>
          <div className="text-slate-600 text-[8pt]">
            واحد: <span className="font-medium text-slate-800">{formData.curJobDuty || 'نامشخص'}</span>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-[8.8pt]">
          {/* 6-Page Unified Dossier Notice Banner */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-[8pt] text-blue-900 space-y-1">
            <div className="font-extrabold flex items-center gap-1.5 text-blue-950">
              <CheckCircle2 className="w-4 h-4 text-blue-600 flex-shrink-0" />
              <span>بایگانی یکپارچه پرونده جامع ۶ صفحه‌ای سلامت شغلی:</span>
            </div>
            <p className="text-blue-800 leading-relaxed pr-5">
              با ذخیره‌سازی، تمامی بخش‌های معاینات (شغلی، شنوایی و ادیوگرام، سوابق، معاینات بالینی، آزمایشات و پاراکلینیک، و نظریه نهایی) به صورت <strong>یک پرونده واحد ۶ صفحه‌ای</strong> برای این سال بایگانی می‌شود و هیچ‌گاه چند پرونده تکه‌تکه ایجاد نخواهد شد.
            </p>
          </div>

          {/* Mode Switcher (if existing record exists for this person/year) */}
          {matchedExistingRecord && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 space-y-2">
              <div className="text-[8.2pt] text-amber-900 font-bold flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <span>پرونده سال {currentYear} برای این شاغل در آرشیو ثبت است:</span>
              </div>
              <div className="text-[8.5pt] font-semibold text-slate-800 pr-5">
                «{matchedExistingRecord.recordTitle}» ({matchedExistingRecord.examDate})
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setSaveMode('update')}
                  className={`flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                    saveMode === 'update'
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                  title="به‌روزرسانی همین پرونده و جلوگیری از ایجاد پرونده‌های متعدد برای این سال"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  به‌روزرسانی پرونده موجود (توصیه‌شده)
                </button>
                <button
                  type="button"
                  onClick={() => setSaveMode('new')}
                  className={`flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                    saveMode === 'new'
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                  title="ثبت به عنوان یک نوبت مجزا"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  ثبت پرونده نوبت جدید
                </button>
              </div>
            </div>
          )}

          {/* Record Title */}
          <div>
            <label className="block font-bold text-slate-800 mb-1 text-[8.5pt]">
              عنوان پرونده در آرشیو: <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={recordTitle}
              onChange={e => setRecordTitle(e.target.value)}
              placeholder="مثال: معاینات دوره‌ای سال ۱۴۰۴"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-[9pt] focus:outline-none focus:border-blue-500 font-medium"
            />
            {/* Quick Suggestions Chips */}
            <div className="flex flex-wrap gap-1.5 mt-2">
              <span className="text-[7.5pt] text-slate-500 py-0.5">پیشنهادها:</span>
              {quickSuggestions.map(s => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setRecordTitle(s)}
                  className="text-[7.5pt] bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 px-2 py-0.5 rounded-md border border-slate-200 transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Row: Exam Date & Type */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-800 mb-1 text-[8.2pt]">
                تاریخ معاینه:
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={examDate}
                  onChange={e => setExamDate(e.target.value)}
                  placeholder="1404/07/20"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-[8.8pt] font-mono focus:outline-none focus:border-blue-500 pr-8"
                />
                <Calendar className="w-4 h-4 text-slate-400 absolute right-2.5 top-2.5" />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-800 mb-1 text-[8.2pt]">
                نوع معاینات:
              </label>
              <select
                value={examType}
                onChange={e => setExamType(e.target.value as any)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-[8.8pt] bg-white focus:outline-none focus:border-blue-500"
              >
                <option value="periodic">دوره‌ای (Periodic)</option>
                <option value="initial">بدو استخدام (Pre-employment)</option>
                <option value="special">اختصاصی / بازگشت به کار</option>
              </select>
            </div>
          </div>

          {/* Row: Periodic Turn & Tags */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-800 mb-1 text-[8.2pt]">
                نوبت معاینه (اختیاری):
              </label>
              <input
                type="text"
                value={periodicTurn}
                onChange={e => setPeriodicTurn(e.target.value)}
                placeholder="مثال: نوبت اول یا سالانه"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-[8.5pt] focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-800 mb-1 text-[8.2pt]">
                نوع معاینه ثبت‌شده:
              </label>
              <div className="px-3 py-2 bg-slate-100 rounded-lg text-[8.2pt] text-slate-700 font-medium truncate border border-slate-200">
                {formData.examType === 'initial' ? 'بدو استخدام' : formData.examType === 'periodic' ? 'دوره‌ای' : 'اختصاصی'}
              </div>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block font-bold text-slate-800 mb-1 text-[8.2pt]">
              یادداشت یا توضیحات آرشیو (اختیاری):
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="نکات قابل پیگیری در معاینات آینده یا توضیحات بایگانی..."
              className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-[8.5pt] focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Buttons */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 rounded-xl text-slate-600 hover:bg-slate-100 text-xs font-semibold transition-colors"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {saveMode === 'update' ? 'ذخیره و به‌روزرسانی در آرشیو' : 'ثبت و بایگانی پرونده جدید'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const SaveToArchiveModal: React.FC<SaveToArchiveModalProps> = ({ isOpen, ...props }) => {
  if (!isOpen) return null;
  return <SaveToArchiveDialog {...props} />;
};

