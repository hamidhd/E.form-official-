'use client';

import React from 'react';
import {
  Printer,
  Trash2,
  HelpCircle,
  Menu,
  ZoomIn,
  ZoomOut,
  Maximize2,
  CheckCircle2,
  FileText,
  Eye,
  RotateCcw,
  Save,
  Ear,
  Layers,
  Archive,
  Clock,
  HeartPulse,
  Stethoscope,
  Activity,
  FileCheck2,
  UserPlus,
  FilePlus,
  BarChart3,
} from 'lucide-react';
import { Person } from '@/lib/personnelData';
import packageInfo from '@/package.json';

export type PageViewMode = 'all' | 'page1' | 'page2' | 'page3' | 'page4' | 'page5' | 'page6';

interface ToolbarProps {
  currentPerson: Person | null;
  onPrint: () => void;
  onShowPrintPreview: () => void;
  onClear: () => void;
  onNewBlankForm: () => void;
  onOpenSaveNewPersonnel?: () => void;
  isNewPersonnelDraft?: boolean;
  onResetPersonToDefault?: () => void;
  hasCustomEdits?: boolean;
  saveStatus?: 'saved' | 'saving' | 'idle';
  onShowHelp: () => void;
  onToggleSidebar: () => void;
  isSidebarOpen?: boolean;
  zoomLevel: number;
  onZoomChange: (zoom: number) => void;
  onResetZoom: () => void;
  viewMode: PageViewMode;
  onViewModeChange: (mode: PageViewMode) => void;
  onOpenArchive?: () => void;
  onOpenAnalytics?: () => void;
  onOpenSaveToArchive?: () => void;
  onQuickSaveDossier?: () => void;
  archiveRecordsCount?: number;
  activeRecordTitle?: string | null;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  currentPerson,
  onPrint,
  onShowPrintPreview,
  onClear,
  onNewBlankForm,
  onOpenSaveNewPersonnel,
  isNewPersonnelDraft = false,
  onResetPersonToDefault,
  hasCustomEdits = false,
  saveStatus = 'saved',
  onShowHelp,
  onToggleSidebar,
  isSidebarOpen = true,
  zoomLevel,
  onZoomChange,
  onResetZoom,
  viewMode,
  onViewModeChange,
  onOpenArchive,
  onOpenAnalytics,
  onOpenSaveToArchive,
  onQuickSaveDossier,
  archiveRecordsCount = 0,
  activeRecordTitle = null,
}) => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm no-print px-3 sm:px-4 py-2">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2.5 flex-wrap">
        {/* Right side: Title & Sidebar toggle */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={onToggleSidebar}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[8pt] font-bold transition-all cursor-pointer shadow-xs ${
              isSidebarOpen
                ? 'bg-blue-50 border-blue-300 text-blue-700 hover:bg-blue-100'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100 hover:text-blue-700'
            }`}
            title={isSidebarOpen ? 'بستن منوی پرسنل (کلید Esc)' : 'باز کردن منوی پرسنل'}
          >
            <Menu className="w-4 h-4 text-blue-600 flex-shrink-0" />
            <span className="whitespace-nowrap">
              {isSidebarOpen ? 'بستن منو' : 'فهرست پرسنل'}
            </span>
          </button>

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-sm">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-slate-900 text-[10pt] leading-tight">
                  سامانه رسمی پرونده معاینات سلامت شغلی شاغل
                </h1>
                <span className="text-[7pt] bg-slate-100 text-slate-600 font-mono px-1.5 py-0.5 rounded border border-slate-300 font-semibold hidden sm:inline" title="نسخه دسکتاپ Tauri / وب">
                  v{packageInfo.version}
                </span>
              </div>
              <p className="text-[7pt] text-slate-500">
                وزارت بهداشت، درمان و آموزش پزشکی • پرونده رسمی ۶ صفحه‌ای معاینات سلامت شغلی
              </p>
            </div>
          </div>

          {/* Current Person Badge & Active Record Badge */}
          {currentPerson && (
            <div className="hidden xl:flex items-center gap-1.5 mr-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-800 text-[8pt] font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                <span>
                  {currentPerson.fname} {currentPerson.lname} ({currentPerson.dept})
                </span>
              </div>
              {activeRecordTitle && (
                <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-[7.5pt] font-semibold" title="پرونده در حال مشاهده از آرشیو">
                  <Archive className="w-3 h-3 text-indigo-600" />
                  <span>{activeRecordTitle}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Center: Pages Switcher */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-300 text-[7.8pt] overflow-x-auto max-w-full gap-1 scrollbar-thin">
          <button
            onClick={() => onViewModeChange('all')}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap cursor-pointer ${
              viewMode === 'all'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
            }`}
            title="مشاهده و تکمیل تمامی ۶ صفحه پرونده به صورت متوالی"
          >
            <Layers className="w-3.5 h-3.5 text-amber-300" />
            <span>همه صفحات (۶ صفحه)</span>
          </button>

          <button
            onClick={() => onViewModeChange('page1')}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap cursor-pointer ${
              viewMode === 'page1'
                ? 'bg-white text-blue-700 shadow-sm border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
            }`}
            title="صفحه ۱: مشخصات، سوابق شغلی و ارزیابی عوامل زیان‌آور"
          >
            <FileText className="w-3.5 h-3.5 text-blue-600" />
            <span>۱: شغلی</span>
          </button>

          <button
            onClick={() => onViewModeChange('page2')}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap cursor-pointer ${
              viewMode === 'page2'
                ? 'bg-white text-blue-700 shadow-sm border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
            }`}
            title="صفحه ۲: شنوایی‌سنجی، ادیوگرام و آزمون‌های گفتاری"
          >
            <Ear className="w-3.5 h-3.5 text-red-500" />
            <span>۲: شنوایی</span>
          </button>

          <button
            onClick={() => onViewModeChange('page3')}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap cursor-pointer ${
              viewMode === 'page3'
                ? 'bg-white text-blue-700 shadow-sm border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
            }`}
            title="صفحه ۳: سابقه شخصی، خانوادگی و پزشکی و معاینات اولیه ارگان‌ها"
          >
            <HeartPulse className="w-3.5 h-3.5 text-amber-500" />
            <span>۳: سوابق و ارگان‌ها</span>
          </button>

          <button
            onClick={() => onViewModeChange('page4')}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap cursor-pointer ${
              viewMode === 'page4'
                ? 'bg-white text-blue-700 shadow-sm border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
            }`}
            title="صفحه ۴: معاینات بالینی دستگاه‌ها و ارگان‌ها (بخش دهم)"
          >
            <Stethoscope className="w-3.5 h-3.5 text-emerald-600" />
            <span>۴: معاینات بالینی</span>
          </button>

          <button
            onClick={() => onViewModeChange('page5')}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap cursor-pointer ${
              viewMode === 'page5'
                ? 'bg-white text-blue-700 shadow-sm border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
            }`}
            title="صفحه ۵: آزمایشات، پاراکلینیک، اسپیرومتری و نظریه نهایی تناسب شغلی"
          >
            <Activity className="w-3.5 h-3.5 text-purple-600" />
            <span>۵: آزمایشات و پاراکلینیک</span>
          </button>

          <button
            onClick={() => onViewModeChange('page6')}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap cursor-pointer ${
              viewMode === 'page6'
                ? 'bg-white text-blue-700 shadow-sm border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
            }`}
            title="صفحه ۶: اقدامات پاراکلینیک، ثبت مشاوره‌ها و نظریه نهایی متخصص طب کار"
          >
            <FileCheck2 className="w-3.5 h-3.5 text-blue-600" />
            <span>۶: نظریه نهایی</span>
          </button>
        </div>

        {/* Left side: Action Buttons & Zoom Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Zoom controls */}
          <div className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200 text-[8pt]">
            <button
              onClick={() => onZoomChange(Math.max(0.5, zoomLevel - 0.1))}
              className="p-1 hover:bg-white rounded transition-colors text-slate-700 cursor-pointer"
              title="کوچک‌نمایی"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="font-mono px-1 font-semibold text-slate-700 min-w-[36px] text-center">
              {Math.round(zoomLevel * 100)}%
            </span>
            <button
              onClick={() => onZoomChange(Math.min(1.5, zoomLevel + 0.1))}
              className="p-1 hover:bg-white rounded transition-colors text-slate-700 cursor-pointer"
              title="بزرگ‌نمایی"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            {zoomLevel !== 1.0 && (
              <button
                onClick={onResetZoom}
                className="p-1 hover:bg-white rounded transition-colors text-blue-600 cursor-pointer"
                title="بازنشانی بزرگ‌نمایی (100%)"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* New Blank Form / New Personnel Button */}
          <button
            type="button"
            onClick={onNewBlankForm}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 border border-blue-300 text-blue-800 font-bold rounded-lg text-[8pt] shadow-2xs transition-colors cursor-pointer"
            title="ایجاد فرم خام برای ثبت پرسنل جدید"
          >
            <FilePlus className="w-3.5 h-3.5 text-blue-600" />
            <span className="whitespace-nowrap">فرم خام (پرسنل جدید)</span>
          </button>

          {/* Save to Personnel List Button */}
          {onOpenSaveNewPersonnel && (
            <button
              type="button"
              onClick={onOpenSaveNewPersonnel}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 font-bold rounded-lg text-[8pt] shadow-2xs transition-colors cursor-pointer ${
                isNewPersonnelDraft
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white animate-pulse'
                  : 'bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800'
              }`}
              title="ثبت این شاغل در فهرست پرسنل شرکت دانیال استیل"
            >
              <UserPlus className="w-3.5 h-3.5 text-emerald-600" />
              <span className="whitespace-nowrap">ثبت در لیست پرسنل</span>
            </button>
          )}

          {/* 1-Click Save 6-Page Dossier Button */}
          {onQuickSaveDossier && (
            <button
              type="button"
              onClick={onQuickSaveDossier}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-[8pt] shadow-xs hover:shadow transition-all cursor-pointer"
              title="ذخیره یا بروزرسانی تمام ۶ صفحه پرونده در یک فایل واحد (بدون ایجاد فایل‌های مجزا برای هر صفحه)"
            >
              <Save className="w-3.5 h-3.5" />
              <span className="whitespace-nowrap">ذخیره پرونده ۶ صفحه‌ای</span>
            </button>
          )}

          {/* Archive Browser / Management Button */}
          {onOpenArchive && (
            <button
              type="button"
              onClick={onOpenArchive}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 border border-indigo-300 text-indigo-800 font-bold rounded-lg text-[8pt] shadow-2xs transition-colors cursor-pointer"
              title="مشاهده بایگانی سوابق، تفکیک واحدها و بررسی پرونده‌های ۶ صفحه‌ای"
            >
              <Archive className="w-3.5 h-3.5 text-indigo-600" />
              <span>بایگانی ({archiveRecordsCount})</span>
            </button>
          )}

          {/* Analytics & Statistical Charts Button */}
          {onOpenAnalytics && (
            <button
              type="button"
              onClick={onOpenAnalytics}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 border border-blue-300 text-blue-800 font-bold rounded-lg text-[8pt] shadow-2xs transition-colors cursor-pointer"
              title="نمودارها و داشبورد آماری سلامت شاغلین (توزیع ماهانه، نتایج سلامت و مقایسه واحدها)"
            >
              <BarChart3 className="w-3.5 h-3.5 text-blue-600" />
              <span className="whitespace-nowrap">نمودارهای آماری</span>
            </button>
          )}

          {/* Print Preview Button */}
          <button
            type="button"
            onClick={onShowPrintPreview}
            className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-[8pt] shadow-xs transition-colors cursor-pointer"
            title="پیش‌نمایش پرینت و چاپ رسمی"
          >
            <Printer className="w-4 h-4" />
            <span>چاپ / پیش‌نمایش</span>
          </button>

          {/* Reset Person Button */}
          {currentPerson && onResetPersonToDefault && (
            <button
              type="button"
              onClick={onResetPersonToDefault}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-800 font-bold rounded-lg text-[8pt] transition-colors cursor-pointer"
              title="بارگذاری مجدد اطلاعات پیش‌فرض این پرسنل"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>بازنشانی پیش‌فرض</span>
            </button>
          )}

          {/* Clear Button */}
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white hover:bg-red-50 border border-slate-300 hover:border-red-300 text-slate-700 hover:text-red-700 font-bold rounded-lg text-[8pt] transition-colors cursor-pointer"
            title="پاک کردن فرم"
          >
            <Trash2 className="w-3.5 h-3.5 text-red-500" />
            <span className="hidden sm:inline">پاک کردن فرم</span>
          </button>

          {/* Help Button */}
          <button
            type="button"
            onClick={onShowHelp}
            className="p-1.5 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded-lg transition-colors cursor-pointer"
            title="راهنما"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
