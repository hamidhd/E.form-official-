'use client';

import React, { useState, useMemo } from 'react';
import {
  Archive,
  X,
  Search,
  Filter,
  Calendar,
  CheckCircle2,
  AlertCircle,
  FileText,
  Printer,
  Download,
  Upload,
  ArrowRightLeft,
  Trash2,
  Copy,
  Edit3,
  ExternalLink,
  User,
  Building2,
  Briefcase,
  HeartPulse,
  Ear,
  Activity,
  Layers,
  Clock,
  Sparkles,
  ChevronDown,
  ChevronRight,
  Check,
  FileSpreadsheet,
  PlusCircle,
  Eye,
  Folder,
  FolderCheck,
  Layers as LayersIcon,
  BarChart3,
} from 'lucide-react';
import { Person, PERSONNEL_LIST } from '@/lib/personnelData';
import {
  PersonnelArchiveRecord,
  deleteArchiveRecordById,
  saveOrUpdateArchiveRecord,
  duplicateArchiveRecord,
  getRecordsForPersonCode,
  exportArchiveAsJSON,
  importArchiveFromJSON,
  exportArchiveAsCSV,
  extractRecordSummary,
  groupRecordsByDepartmentAndYears,
  groupPersonRecordsByYears,
  DepartmentArchiveGroup,
  PersonYearArchiveGroup,
} from '@/lib/archiveStore';
import { FormDataState } from './FormA4';
import { getTodayShamsiDate } from '@/lib/dateUtils';
import { DossierViewerModal } from './DossierViewerModal';

interface PersonnelArchiveModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedPerson: Person | null;
  allPersonnel?: Person[];
  activeRecordId: string | null;
  records: PersonnelArchiveRecord[];
  onRecordsChange: (records: PersonnelArchiveRecord[]) => void;
  onLoadRecord: (record: PersonnelArchiveRecord) => void;
  onPrintRecord: (record: PersonnelArchiveRecord) => void;
  onOpenSaveModal: () => void;
  onOpenAnalytics?: () => void;
}

export type ArchiveTab = 'person' | 'departments' | 'company' | 'compare' | 'backup';

export const PersonnelArchiveModal: React.FC<PersonnelArchiveModalProps> = ({
  isOpen,
  onClose,
  selectedPerson,
  allPersonnel,
  activeRecordId,
  records,
  onRecordsChange,
  onLoadRecord,
  onPrintRecord,
  onOpenSaveModal,
  onOpenAnalytics,
}) => {
  const [activeTab, setActiveTab] = useState<ArchiveTab>('person');
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [yearFilter, setYearFilter] = useState('all');
  const [fitnessFilter, setFitnessFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  // Selected Department in Department View
  const [selectedDeptView, setSelectedDeptView] = useState<string>('all');

  // Full 6-page Dossier Inspection Modal state
  const [inspectingRecord, setInspectingRecord] = useState<PersonnelArchiveRecord | null>(null);

  // Comparison State
  const [compareFirstId, setCompareFirstId] = useState<string>('');
  const [compareSecondId, setCompareSecondId] = useState<string>('');

  // Quick Preview state
  const [previewRecord, setPreviewRecord] = useState<PersonnelArchiveRecord | null>(null);

  // Edit title modal state
  const [editingRecord, setEditingRecord] = useState<PersonnelArchiveRecord | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editNotes, setEditNotes] = useState('');

  // Duplicate modal state
  const [duplicatingRecord, setDuplicatingRecord] = useState<PersonnelArchiveRecord | null>(null);
  const [dupTitle, setDupTitle] = useState('');
  const [dupDate, setDupDate] = useState('');

  // Status message
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const showStatus = (text: string, type: 'success' | 'error' = 'success') => {
    setStatusMessage({ text, type });
    setTimeout(() => setStatusMessage(null), 3500);
  };

  // Records of the currently selected person
  const personRecords = useMemo(() => {
    if (!selectedPerson) return [];
    return getRecordsForPersonCode(records, selectedPerson.code);
  }, [records, selectedPerson]);

  // Grouped by years for the active person
  const personYearGroups = useMemo(() => {
    if (!selectedPerson) return [];
    return groupPersonRecordsByYears(records, selectedPerson.code);
  }, [records, selectedPerson]);

  // Grouped by department and years across company
  const departmentGroups = useMemo(() => {
    return groupRecordsByDepartmentAndYears(records, allPersonnel || PERSONNEL_LIST);
  }, [records, allPersonnel]);

  // All company departments
  const departments = useMemo(() => {
    const set = new Set<string>();
    records.forEach(r => {
      if (r.dept) set.add(r.dept);
    });
    return Array.from(set).sort();
  }, [records]);

  // All exam years
  const examYears = useMemo(() => {
    const set = new Set<string>();
    records.forEach(r => {
      if (r.examDate && r.examDate.length >= 4) {
        set.add(r.examDate.substring(0, 4));
      }
    });
    return Array.from(set).sort().reverse();
  }, [records]);

  // Filtered company records
  const filteredCompanyRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter(r => {
      const matchSearch =
        !q ||
        r.personName.toLowerCase().includes(q) ||
        r.personCode.toLowerCase().includes(q) ||
        r.nationalId.toLowerCase().includes(q) ||
        r.recordTitle.toLowerCase().includes(q) ||
        r.dept.toLowerCase().includes(q) ||
        (r.jobtitle || '').toLowerCase().includes(q);

      const matchDept = deptFilter === 'all' || r.dept === deptFilter;
      const matchYear =
        yearFilter === 'all' ||
        (r.examDate && r.examDate.substring(0, 4) === yearFilter);
      const matchFitness =
        fitnessFilter === 'all' || r.summary.fitnessStatus === fitnessFilter;
      const matchType = typeFilter === 'all' || r.examType === typeFilter;

      return matchSearch && matchDept && matchYear && matchFitness && matchType;
    });
  }, [records, searchQuery, deptFilter, yearFilter, fitnessFilter, typeFilter]);

  // Top Statistics
  const stats = useMemo(() => {
    const total = records.length;
    const uniquePersons = new Set(records.map(r => r.personCode)).size;
    const currentYear = getTodayShamsiDate().substring(0, 4);
    const thisYearCount = records.filter(
      r => r.examDate && r.examDate.substring(0, 4) === currentYear
    ).length;
    const conditionalOrUnfit = records.filter(
      r => r.summary.fitnessStatus === 'conditional' || r.summary.fitnessStatus === 'unfit'
    ).length;

    return { total, uniquePersons, thisYearCount, conditionalOrUnfit };
  }, [records]);

  if (!isOpen) return null;

  // Actions
  const handleDelete = (record: PersonnelArchiveRecord) => {
    if (window.confirm(`آیا از حذف پرونده «${record.recordTitle}» شاغل «${record.personName}» از آرشیو اطمینان دارید؟`)) {
      const updated = deleteArchiveRecordById(record.id, records);
      onRecordsChange(updated);
      showStatus('پرونده با موفقیت از آرشیو حذف گردید.');
    }
  };

  const handleStartEdit = (record: PersonnelArchiveRecord) => {
    setEditingRecord(record);
    setEditTitle(record.recordTitle);
    setEditNotes(record.notes || '');
  };

  const handleSaveEdit = () => {
    if (!editingRecord || !editTitle.trim()) return;
    const updatedRecord: PersonnelArchiveRecord = {
      ...editingRecord,
      recordTitle: editTitle.trim(),
      notes: editNotes.trim(),
      updatedAt: getTodayShamsiDate(),
    };
    const updated = saveOrUpdateArchiveRecord(updatedRecord, records);
    onRecordsChange(updated);
    setEditingRecord(null);
    showStatus('عنوان و مشخصات پرونده در آرشیو به‌روزرسانی شد.');
  };

  const handleStartDuplicate = (record: PersonnelArchiveRecord) => {
    setDuplicatingRecord(record);
    const today = getTodayShamsiDate();
    const year = today.substring(0, 4);
    setDupTitle(`معاینات دوره‌ای سال ${year}`);
    setDupDate(today);
  };

  const handleSaveDuplicate = () => {
    if (!duplicatingRecord || !dupTitle.trim()) return;
    const { updatedList, newRecord } = duplicateArchiveRecord(
      duplicatingRecord,
      dupTitle.trim(),
      dupDate.trim(),
      records
    );
    onRecordsChange(updatedList);
    setDuplicatingRecord(null);
    showStatus(`رونوشت جدید «${newRecord.recordTitle}» با موفقیت ایجاد و بایگانی شد.`);
  };

  const handleExportJSON = () => {
    const jsonStr = exportArchiveAsJSON(records);
    const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `danial-steel-archive-backup-${getTodayShamsiDate().replace(/\//g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showStatus('فایل پشتیبان کامل آرشیو با موفقیت دانلود شد.');
  };

  const handleExportCSV = () => {
    const csvStr = exportArchiveAsCSV(records);
    const blob = new Blob([csvStr], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `danial-steel-occupational-health-archive-${getTodayShamsiDate().replace(/\//g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showStatus('خروجی اکسل با موفقیت ایجاد و دانلود شد.');
  };

  const handleImportJSONFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = event => {
      const content = event.target?.result as string;
      if (content) {
        const res = importArchiveFromJSON(content, 'merge', records);
        if (res.success) {
          onRecordsChange(res.updatedList);
          showStatus(`${res.count} پرونده از فایل پشتیبان با موفقیت بازیابی و با آرشیو ادغام شد.`);
        } else {
          showStatus(res.error || 'خطا در بازیابی فایل پشتیبان', 'error');
        }
      }
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  // Compare records objects derived cleanly without cascading state in effect
  const effectiveFirstId = compareFirstId || (personRecords.length >= 1 ? personRecords[0].id : '');
  const effectiveSecondId =
    compareSecondId ||
    (personRecords.length >= 2 ? personRecords[1].id : personRecords.length === 1 ? personRecords[0].id : '');
  const firstCompareRecord = records.find(r => r.id === effectiveFirstId);
  const secondCompareRecord = records.find(r => r.id === effectiveSecondId);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-5 no-print animate-fadeIn"
      dir="rtl"
    >
      <div className="bg-white rounded-2xl w-full max-w-6xl h-[92vh] shadow-2xl border border-slate-200 flex flex-col overflow-hidden text-slate-800">
        {/* Top Header */}
        <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-blue-600/30 border border-blue-400/30 flex items-center justify-center shadow-inner">
              <Archive className="w-6 h-6 text-blue-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-[13pt] font-black text-white">
                  آرشیو و بایگانی سوابق پرونده‌های طب کار پرسنل
                </h2>
                <span className="text-[8pt] bg-blue-600/50 text-blue-200 px-2.5 py-0.5 rounded-full font-bold border border-blue-400/30">
                  {records.length} پرونده ثبت‌شده
                </span>
              </div>
              <p className="text-[8.2pt] text-slate-300 mt-0.5">
                شرکت دانیال استیل • ذخیره‌سازی، جستجو، بازیابی، مقایسه سوابق قدیم و جدید و چاپ مجدد
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onOpenSaveModal}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all"
              title="ثبت فرم جاری به عنوان سابقه جدید در آرشیو"
            >
              <PlusCircle className="w-4 h-4" />
              <span>ثبت فرم جاری در آرشیو</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              title="بستن پنجره"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Status Toast Banner (if any) */}
        {statusMessage && (
          <div
            className={`px-5 py-2 text-xs font-bold flex items-center gap-2 border-b animate-fadeIn ${
              statusMessage.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-rose-50 text-rose-800 border-rose-200'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>{statusMessage.text}</span>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="bg-slate-100 border-b border-slate-200 px-6 py-2.5 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('person')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'person'
                  ? 'bg-white text-blue-700 shadow-sm border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
              }`}
            >
              <User className="w-4 h-4 text-blue-600" />
              <span>
                سوابق شاغل انتخابی ({selectedPerson?.fname} {selectedPerson?.lname})
              </span>
              <span className="bg-blue-100 text-blue-800 text-[7.5pt] px-1.5 py-0.2 rounded-full font-mono">
                {personRecords.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('departments')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'departments'
                  ? 'bg-white text-emerald-700 shadow-sm border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
              }`}
            >
              <Building2 className="w-4 h-4 text-emerald-600" />
              <span>بایگانی به تفکیک واحدها و سنوات</span>
              <span className="bg-emerald-100 text-emerald-800 text-[7.5pt] px-1.5 py-0.2 rounded-full font-mono">
                {departmentGroups.length} واحد
              </span>
            </button>

            <button
              onClick={() => setActiveTab('company')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'company'
                  ? 'bg-white text-blue-700 shadow-sm border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
              }`}
            >
              <Layers className="w-4 h-4 text-indigo-600" />
              <span>کل بایگانی شرکت (تمامی پرسنل)</span>
              <span className="bg-indigo-100 text-indigo-800 text-[7.5pt] px-1.5 py-0.2 rounded-full font-mono">
                {records.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('compare')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'compare'
                  ? 'bg-white text-blue-700 shadow-sm border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
              }`}
            >
              <ArrowRightLeft className="w-4 h-4 text-amber-600" />
              <span>مقایسه سوابق قدیم و جدید شاغل (سیر سلامت)</span>
            </button>

            <button
              onClick={() => setActiveTab('backup')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'backup'
                  ? 'bg-white text-blue-700 shadow-sm border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
              }`}
            >
              <Download className="w-4 h-4 text-emerald-600" />
              <span>پشتیبان‌گیری و خروجی داده‌ها</span>
            </button>

            {onOpenAnalytics && (
              <button
                onClick={() => {
                  onClose();
                  onOpenAnalytics();
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 shadow-2xs"
                title="مشاهده داشبورد و نمودارهای آماری سلامت شاغلین (Recharts)"
              >
                <BarChart3 className="w-4 h-4 text-blue-600" />
                <span>نمودارهای آماری سلامت</span>
              </button>
            )}
          </div>

          {/* Quick active indicator */}
          {selectedPerson && (
            <div className="hidden lg:flex items-center gap-2 text-[8pt] text-slate-500 bg-white px-3 py-1.5 rounded-lg border border-slate-200 font-medium">
              <span>شاغل فعال:</span>
              <strong className="text-slate-800">
                {selectedPerson.fname} {selectedPerson.lname} ({selectedPerson.dept})
              </strong>
              <span className="font-mono text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
                کد: {selectedPerson.code}
              </span>
            </div>
          )}
        </div>

        {/* Tab Contents */}
        <div className="flex-1 overflow-y-auto p-5 bg-slate-50">
          {/* TAB 1: Person Records */}
          {activeTab === 'person' && (
            <div className="space-y-4 max-w-5xl mx-auto">
              {/* Personnel Banner Card */}
              {selectedPerson ? (
                <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-lg shadow-md">
                      {selectedPerson.fname.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2.5">
                        <h3 className="font-extrabold text-[12pt] text-slate-900">
                          {selectedPerson.fname} {selectedPerson.lname}
                        </h3>
                        <span className="font-mono bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-lg text-xs font-bold">
                          کد پرسنلی: {selectedPerson.code}
                        </span>
                        <span className="bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded-lg text-xs font-medium">
                          کد ملی: {selectedPerson.natid}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-[8.2pt] text-slate-500 mt-1 flex-wrap">
                        <span className="flex items-center gap-1">
                          <Building2 className="w-3.5 h-3.5 text-slate-400" />
                          واحد: <strong>{selectedPerson.dept}</strong>
                        </span>
                        <span className="flex items-center gap-1">
                          <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                          شغل: <strong>{selectedPerson.jobtitle}</strong>
                        </span>
                        {selectedPerson.startDate && (
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            شروع اشتغال: <strong>{selectedPerson.startDate}</strong>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={onOpenSaveModal}
                      className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow transition-all cursor-pointer"
                    >
                      <PlusCircle className="w-4 h-4" />
                      <span>ثبت نوبت معاینه جدید</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-xs font-medium">
                  لطفاً ابتدا از نوار سمت راست یک پرسنل را انتخاب نمایید.
                </div>
              )}

              {/* Records List Header */}
              <div className="flex items-center justify-between text-xs text-slate-600 font-bold px-1 pt-2">
                <span className="flex items-center gap-1.5 text-slate-800 text-[10pt]">
                  <Clock className="w-4 h-4 text-blue-600" />
                  تاریخچه و سوابق پرونده‌های ثبت‌شده شاغل ({personRecords.length} نوبت معاینه)
                </span>
                <span className="text-[8pt] text-slate-500 font-normal">
                  سوابق از جدیدترین به قدیمی‌ترین مرتب شده‌اند
                </span>
              </div>

              {/* Timeline Cards */}
              {personRecords.length === 0 ? (
                <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center text-slate-500 space-y-3">
                  <Archive className="w-12 h-12 text-slate-300 mx-auto" />
                  <div className="text-sm font-bold text-slate-700">
                    تاکنون سابقه‌ای در آرشیو برای این شاغل ثبت نشده است
                  </div>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    می‌توانید فرم معاینات فعلی این شاغل را تکمیل کرده و با فشردن دکمه زیر به عنوان اولین پرونده در آرشیو ذخیره کنید.
                  </p>
                  <button
                    onClick={onOpenSaveModal}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>ثبت و ذخیره پرونده در آرشیو</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {personYearGroups.map((yearGroup) => (
                    <div key={yearGroup.year} className="space-y-2.5">
                      <div className="flex items-center gap-2 px-1">
                        <span className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white text-xs font-black px-3 py-1 rounded-lg shadow-xs flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-blue-200" />
                          سنوات سال {yearGroup.year}
                        </span>
                        <span className="text-[7.5pt] text-slate-500 font-medium">
                          ({yearGroup.records.length} پرونده جامع ثبت‌شده در این سال)
                        </span>
                        <div className="flex-1 h-px bg-slate-200 mr-2" />
                      </div>

                      {yearGroup.records.map((record, index) => {
                        const isCurrentlyActive = activeRecordId === record.id;
                        const fitness = record.summary.fitnessStatus;
                        const fitnessBadgeClass =
                          fitness === 'fit'
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            : fitness === 'conditional'
                            ? 'bg-amber-100 text-amber-800 border-amber-300'
                            : fitness === 'unfit'
                            ? 'bg-rose-100 text-rose-800 border-rose-300'
                            : 'bg-blue-100 text-blue-800 border-blue-300';

                        const fitnessLabel =
                          fitness === 'fit'
                            ? 'تناسب بلامانع'
                            : fitness === 'conditional'
                            ? 'تناسب مشروط'
                            : fitness === 'unfit'
                            ? 'عدم تناسب'
                            : 'ارجاع به تخصصی';

                        return (
                          <div
                            key={record.id}
                            className={`bg-white rounded-2xl border transition-all p-4 shadow-sm hover:shadow-md ${
                              isCurrentlyActive
                                ? 'border-blue-500 ring-2 ring-blue-100'
                                : 'border-slate-200'
                            }`}
                          >
                            <div className="flex items-start justify-between flex-wrap gap-3">
                              {/* Left: Info & Details */}
                              <div className="space-y-2 flex-1 min-w-[280px]">
                                <div className="flex items-center gap-2.5 flex-wrap">
                                  <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center font-mono">
                                    {index + 1}
                                  </span>
                                  <h4 className="font-extrabold text-[11pt] text-slate-900">
                                    {record.recordTitle}
                                  </h4>
                                  {isCurrentlyActive && (
                                    <span className="bg-blue-600 text-white text-[7.5pt] font-bold px-2 py-0.5 rounded-full shadow-xs">
                                      در حال ویرایش روی میزکار
                                    </span>
                                  )}
                                  <span
                                    className={`text-[7.8pt] font-bold px-2.5 py-0.5 rounded-full border ${fitnessBadgeClass}`}
                                  >
                                    {fitnessLabel}
                                  </span>
                                  <span className="text-[7.5pt] bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-200 font-medium">
                                    {record.examType === 'initial'
                                      ? 'بدو استخدام'
                                      : record.examType === 'periodic'
                                      ? 'دوره‌ای'
                                      : 'اختصاصی'}
                                  </span>
                                </div>

                                {/* Date, Doctor & Vitals Summary */}
                                <div className="flex items-center gap-4 text-[8.2pt] text-slate-600 flex-wrap">
                                  <span className="flex items-center gap-1 font-mono">
                                    <Calendar className="w-3.5 h-3.5 text-blue-600" />
                                    تاریخ معاینه: <strong className="text-slate-800">{record.examDate}</strong>
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <HeartPulse className="w-3.5 h-3.5 text-rose-500" />
                                    فشار خون: <strong className="font-mono text-slate-800">{record.summary.bloodPressure}</strong>
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Activity className="w-3.5 h-3.5 text-emerald-600" />
                                    شاخص BMI: <strong className="font-mono text-slate-800">{record.summary.bmi}</strong>
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Ear className="w-3.5 h-3.5 text-indigo-500" />
                                    شنوایی: <strong className="text-slate-800">{record.summary.hearingStatus.label}</strong>
                                  </span>
                                </div>

                                {/* 6-Page Unified Dossier Status Badges */}
                                <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5 space-y-1.5">
                                  <div className="text-[7.5pt] font-bold text-slate-700 flex items-center justify-between">
                                    <span className="flex items-center gap-1">
                                      <FileText className="w-3 h-3 text-blue-600" />
                                      ساختار یکپارچه پرونده ۶ صفحه‌ای (A4 رسمی مصوب وزارت بهداشت):
                                    </span>
                                    <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-[7pt] border border-emerald-200">
                                      تجمیع‌شده در یک پرونده واحد
                                    </span>
                                  </div>
                                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-1 text-[7.5pt]">
                                    <div className="bg-white px-2 py-1 rounded border border-slate-200 flex items-center gap-1 text-slate-700">
                                      <Check className="w-3 h-3 text-emerald-600 flex-shrink-0" />
                                      <span className="truncate">۱. مشخصات و شغل</span>
                                    </div>
                                    <div className="bg-white px-2 py-1 rounded border border-slate-200 flex items-center gap-1 text-slate-700">
                                      <Check className="w-3 h-3 text-emerald-600 flex-shrink-0" />
                                      <span className="truncate">۲. ادیومتری</span>
                                    </div>
                                    <div className="bg-white px-2 py-1 rounded border border-slate-200 flex items-center gap-1 text-slate-700">
                                      <Check className="w-3 h-3 text-emerald-600 flex-shrink-0" />
                                      <span className="truncate">۳. سوابق پزشکی</span>
                                    </div>
                                    <div className="bg-white px-2 py-1 rounded border border-slate-200 flex items-center gap-1 text-slate-700">
                                      <Check className="w-3 h-3 text-emerald-600 flex-shrink-0" />
                                      <span className="truncate">۴. معاینات بالینی</span>
                                    </div>
                                    <div className="bg-white px-2 py-1 rounded border border-slate-200 flex items-center gap-1 text-slate-700">
                                      <Check className="w-3 h-3 text-emerald-600 flex-shrink-0" />
                                      <span className="truncate">۵. آزمایشات و پاراکلینیک</span>
                                    </div>
                                    <div className="bg-white px-2 py-1 rounded border border-slate-200 flex items-center gap-1 text-slate-700">
                                      <Check className="w-3 h-3 text-emerald-600 flex-shrink-0" />
                                      <span className="truncate">۶. نظریه نهایی</span>
                                    </div>
                                  </div>
                                </div>

                                {/* Medical Summary text */}
                                {record.summary.fitnessSummaryText && (
                                  <div className="text-[8pt] text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-200/60 max-w-3xl leading-relaxed">
                                    <strong>خلاصه نظریه طب کار:</strong> {record.summary.fitnessSummaryText}
                                  </div>
                                )}

                                {record.notes && (
                                  <div className="text-[7.8pt] text-slate-500 italic pr-1">
                                    یادداشت آرشیو: {record.notes}
                                  </div>
                                )}
                              </div>

                              {/* Right: Actions */}
                              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-shrink-0">
                                <button
                                  onClick={() => setInspectingRecord(record)}
                                  className="flex items-center justify-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all cursor-pointer"
                                  title="باز کردن و بررسی کامل پرونده ۶ صفحه‌ای به صورت A4 رسمی با تمام جزئیات ذخیره‌شده"
                                >
                                  <Eye className="w-4 h-4" />
                                  <span>بررسی پرونده ۶ صفحه‌ای</span>
                                </button>

                                <button
                                  onClick={() => {
                                    onLoadRecord(record);
                                    onClose();
                                  }}
                                  className={`flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                                    isCurrentlyActive
                                      ? 'bg-slate-100 text-slate-500 border border-slate-200'
                                      : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200'
                                  }`}
                                  title="بارگذاری تمام ۶ صفحه این پرونده در میزکار جهت ویرایش"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                  <span>{isCurrentlyActive ? 'در حال ویرایش' : 'بارگذاری در فرم'}</span>
                                </button>

                                <button
                                  onClick={() => onPrintRecord(record)}
                                  className="flex items-center justify-center gap-1 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors border border-slate-200 cursor-pointer"
                                  title="چاپ مستقیم این پرونده ۶ صفحه‌ای"
                                >
                                  <Printer className="w-3.5 h-3.5 text-blue-600" />
                                  <span>چاپ</span>
                                </button>

                                <div className="flex items-center justify-end gap-1 pt-1 sm:pt-0">
                                  <button
                                    onClick={() => handleStartDuplicate(record)}
                                    className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                                    title="تکثیر و ثبت پرونده نوبت جدید بر اساس این نسخه"
                                  >
                                    <Copy className="w-4 h-4" />
                                  </button>

                                  <button
                                    onClick={() => handleStartEdit(record)}
                                    className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                                    title="ویرایش عنوان یا یادداشت سابقه"
                                  >
                                    <Edit3 className="w-4 h-4" />
                                  </button>

                                  <button
                                    onClick={() => handleDelete(record)}
                                    className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                    title="حذف از آرشیو"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Department & Years Breakdown */}
          {activeTab === 'departments' && (
            <div className="space-y-4 max-w-6xl mx-auto">
              {/* Header and Filter */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between flex-wrap gap-3">
                <div>
                  <h3 className="font-extrabold text-[11pt] text-slate-900 flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-emerald-600" />
                    بایگانی پرونده‌های طب کار به تفکیک واحدهای سازمانی و سنوات
                  </h3>
                  <p className="text-[8.2pt] text-slate-500 mt-0.5">
                    سازمان‌دهی شده بر اساس بخش‌های کارخانه و پرونده‌های یکپارچه ۶ صفحه‌ای هر شاغل در طول سال‌های فعالیت
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={selectedDeptView}
                    onChange={e => setSelectedDeptView(e.target.value)}
                    className="bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-700 font-bold focus:outline-none focus:border-emerald-500 cursor-pointer"
                  >
                    <option value="all">تمامی واحدهای سازمانی ({departmentGroups.length} واحد)</option>
                    {departmentGroups.map(d => (
                      <option key={d.deptName} value={d.deptName}>
                        {d.deptName} ({d.personnel.length} پرسنل • {d.totalRecords} پرونده)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Departments List */}
              <div className="space-y-4">
                {departmentGroups
                  .filter(d => selectedDeptView === 'all' || d.deptName === selectedDeptView)
                  .map(dept => (
                    <div
                      key={dept.deptName}
                      className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
                    >
                      {/* Dept Header */}
                      <div className="bg-gradient-to-r from-slate-50 via-slate-100/80 to-slate-50 px-5 py-3 border-b border-slate-200 flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                            <Building2 className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className="font-black text-slate-900 text-[10.5pt]">
                              واحد: {dept.deptName}
                            </h4>
                            <span className="text-[7.5pt] text-slate-500">
                              {dept.personnel.length} نفر پرسنل شاغل در این بخش
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-[8pt] bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1 rounded-full font-bold">
                            {dept.totalRecords} پرونده جامع ثبت‌شده
                          </span>
                        </div>
                      </div>

                      {/* Personnel in this Department */}
                      <div className="p-4 divide-y divide-slate-100">
                        {dept.personnel.map(personGroup => {
                          const allDossiers = personGroup.years.flatMap(y => personGroup.recordsByYear[y] || []);
                          return (
                            <div key={personGroup.personCode} className="py-3.5 first:pt-0 last:pb-0">
                              <div className="flex items-start justify-between flex-wrap gap-2 mb-2">
                                <div className="flex items-center gap-2.5">
                                  <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center font-bold text-xs">
                                    {personGroup.personName.charAt(0)}
                                  </div>
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <strong className="text-slate-900 text-xs">
                                        {personGroup.personName}
                                      </strong>
                                      <span className="text-[7.5pt] font-mono bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded border border-slate-200">
                                        کد: {personGroup.personCode}
                                      </span>
                                      <span className="text-[7.5pt] text-slate-500">
                                        شغل: {personGroup.jobtitle}
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                <span className="text-[7.5pt] text-slate-400 font-medium">
                                  سوابق سنوات: {personGroup.years.length} سال ({personGroup.totalRecords} پرونده)
                                </span>
                              </div>

                              {/* Yearly Dossiers for this Person */}
                              {allDossiers.length === 0 ? (
                                <div className="text-[7.5pt] text-slate-400 mr-9 italic">
                                  هنوز پرونده‌ای برای این شاغل در آرشیو ثبت نشده است.
                                </div>
                              ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 mr-9">
                                  {allDossiers.map(dossier => {
                                    const fitness = dossier.summary.fitnessStatus;
                                    const fitnessBadgeClass =
                                      fitness === 'fit'
                                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                        : fitness === 'conditional'
                                        ? 'bg-amber-100 text-amber-800 border-amber-300'
                                        : fitness === 'unfit'
                                        ? 'bg-rose-100 text-rose-800 border-rose-300'
                                        : 'bg-blue-100 text-blue-800 border-blue-300';

                                    const fitnessLabel =
                                      fitness === 'fit'
                                        ? 'بلامانع'
                                        : fitness === 'conditional'
                                        ? 'مشروط'
                                        : fitness === 'unfit'
                                        ? 'نامناسب'
                                        : 'ارجاع';

                                    return (
                                      <div
                                        key={dossier.id}
                                        className="p-3 bg-slate-50 hover:bg-slate-100/80 rounded-xl border border-slate-200 transition-all flex items-center justify-between gap-2"
                                      >
                                        <div className="space-y-1 min-w-0">
                                          <div className="flex items-center gap-1.5">
                                            <span className="font-black text-slate-900 text-[8.5pt]">
                                              پرونده جامع {dossier.examDate ? dossier.examDate.substring(0, 4) : '–'}
                                            </span>
                                            <span className={`text-[7pt] font-bold px-1.5 py-0.2 rounded-full border ${fitnessBadgeClass}`}>
                                              {fitnessLabel}
                                            </span>
                                            <span className="text-[7pt] bg-white text-slate-600 px-1.5 py-0.2 rounded border border-slate-200 font-mono">
                                              {dossier.examDate}
                                            </span>
                                          </div>
                                          <div className="text-[7.5pt] text-slate-500 truncate">
                                            فشار خون: {dossier.summary.bloodPressure} • شنوایی: {dossier.summary.hearingStatus.label}
                                          </div>
                                        </div>

                                        <div className="flex items-center gap-1 flex-shrink-0">
                                          <button
                                            onClick={() => setInspectingRecord(dossier)}
                                            className="flex items-center gap-1 px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[7.5pt] font-bold shadow-xs transition-colors cursor-pointer"
                                            title="بررسی پرونده کامل ۶ صفحه‌ای"
                                          >
                                            <Eye className="w-3.5 h-3.5" />
                                            <span>بررسی ۶ صفحه</span>
                                          </button>
                                          <button
                                            onClick={() => {
                                              onLoadRecord(dossier);
                                              onClose();
                                            }}
                                            className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer"
                                            title="بارگذاری در میزکار"
                                          >
                                            <ExternalLink className="w-3.5 h-3.5" />
                                          </button>
                                          <button
                                            onClick={() => onPrintRecord(dossier)}
                                            className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                                            title="چاپ پرونده"
                                          >
                                            <Printer className="w-3.5 h-3.5" />
                                          </button>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* TAB 2: Company-wide Archive */}
          {activeTab === 'company' && (
            <div className="space-y-4 max-w-6xl mx-auto">
              {/* Stat Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                  <div>
                    <span className="text-[8pt] text-slate-500 font-medium">کل پرونده‌های ثبت‌شده:</span>
                    <div className="text-xl font-black text-slate-900 font-mono mt-0.5">
                      {stats.total}
                    </div>
                  </div>
                  <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Archive className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                  <div>
                    <span className="text-[8pt] text-slate-500 font-medium">پرسنل دارای پرونده:</span>
                    <div className="text-xl font-black text-slate-900 font-mono mt-0.5">
                      {stats.uniquePersons} نفر
                    </div>
                  </div>
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <User className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                  <div>
                    <span className="text-[8pt] text-slate-500 font-medium">معاینات سال جاری (۱۴۰۴):</span>
                    <div className="text-xl font-black text-slate-900 font-mono mt-0.5">
                      {stats.thisYearCount}
                    </div>
                  </div>
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                  <div>
                    <span className="text-[8pt] text-slate-500 font-medium">موارد مشروط یا ارجاع:</span>
                    <div className="text-xl font-black text-amber-600 font-mono mt-0.5">
                      {stats.conditionalOrUnfit}
                    </div>
                  </div>
                  <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                    <AlertCircle className="w-5 h-5" />
                  </div>
                </div>
              </div>

              {/* Search & Filters Bar */}
              <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex items-center gap-3 flex-wrap">
                  <div className="flex-1 min-w-[220px] relative">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      placeholder="جستجو در آرشیو: نام شاغل، کد پرسنلی، کد ملی، عنوان پرونده..."
                      className="w-full pl-8 pr-9 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:outline-none focus:border-blue-500 text-slate-800"
                    />
                    <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery('')}
                        className="text-slate-400 hover:text-slate-600 absolute left-3 top-2.5 text-xs"
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {/* Dept Filter */}
                    <select
                      value={deptFilter}
                      onChange={e => setDeptFilter(e.target.value)}
                      className="bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-2 text-xs text-slate-700 focus:outline-none focus:border-blue-500"
                    >
                      <option value="all">تمامی واحدها</option>
                      {departments.map(d => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>

                    {/* Year Filter */}
                    <select
                      value={yearFilter}
                      onChange={e => setYearFilter(e.target.value)}
                      className="bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-2 text-xs text-slate-700 focus:outline-none focus:border-blue-500"
                    >
                      <option value="all">تمامی سال‌ها</option>
                      {examYears.map(y => (
                        <option key={y} value={y}>
                          سال {y}
                        </option>
                      ))}
                    </select>

                    {/* Fitness Filter */}
                    <select
                      value={fitnessFilter}
                      onChange={e => setFitnessFilter(e.target.value)}
                      className="bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-2 text-xs text-slate-700 focus:outline-none focus:border-blue-500"
                    >
                      <option value="all">تمامی نظریات طب کار</option>
                      <option value="fit">بلامانع</option>
                      <option value="conditional">مشروط</option>
                      <option value="unfit">نامناسب</option>
                      <option value="referral">ارجاع</option>
                    </select>

                    {/* Type Filter */}
                    <select
                      value={typeFilter}
                      onChange={e => setTypeFilter(e.target.value)}
                      className="bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-2 text-xs text-slate-700 focus:outline-none focus:border-blue-500"
                    >
                      <option value="all">تمامی انواع معاینات</option>
                      <option value="periodic">دوره‌ای</option>
                      <option value="initial">بدو استخدام</option>
                      <option value="special">اختصاصی</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[8pt] text-slate-500 pt-1 border-t border-slate-100">
                  <span>
                    نمایش <strong>{filteredCompanyRecords.length}</strong> پرونده از کل{' '}
                    <strong>{records.length}</strong> پرونده موجود
                  </span>
                  <button
                    onClick={handleExportCSV}
                    className="text-emerald-700 hover:text-emerald-900 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    دانلود خروجی اکسل نتایج
                  </button>
                </div>
              </div>

              {/* Table of Records */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-[8.5pt]">
                    <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                      <tr>
                        <th className="py-2.5 px-3 w-12 text-center">#</th>
                        <th className="py-2.5 px-3">شاغل و کد پرسنلی</th>
                        <th className="py-2.5 px-3">واحد سازمانی / شغل</th>
                        <th className="py-2.5 px-3">عنوان پرونده بایگانی</th>
                        <th className="py-2.5 px-3">تاریخ معاینه</th>
                        <th className="py-2.5 px-3">نوع</th>
                        <th className="py-2.5 px-3">نظریه تناسب</th>
                        <th className="py-2.5 px-3">وضعیت شنوایی</th>
                        <th className="py-2.5 px-3 text-center w-36">عملیات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredCompanyRecords.length === 0 ? (
                        <tr>
                          <td colSpan={9} className="py-12 text-center text-slate-400">
                            پرونده‌ای منطبق با فیلترهای جستجو یافت نشد.
                          </td>
                        </tr>
                      ) : (
                        filteredCompanyRecords.map((r, idx) => {
                          const fitness = r.summary.fitnessStatus;
                          const fitnessBadge =
                            fitness === 'fit'
                              ? 'bg-emerald-100 text-emerald-800'
                              : fitness === 'conditional'
                              ? 'bg-amber-100 text-amber-800'
                              : fitness === 'unfit'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-blue-100 text-blue-800';

                          const fitnessLabel =
                            fitness === 'fit'
                              ? 'بلامانع'
                              : fitness === 'conditional'
                              ? 'مشروط'
                              : fitness === 'unfit'
                              ? 'عدم تناسب'
                              : 'ارجاع';

                          const isCurrent = activeRecordId === r.id;

                          return (
                            <tr
                              key={r.id}
                              className={`hover:bg-blue-50/50 transition-colors ${
                                isCurrent ? 'bg-blue-50/70 font-semibold' : ''
                              }`}
                            >
                              <td className="py-2 px-3 text-center text-slate-400 font-mono text-xs">
                                {idx + 1}
                              </td>
                              <td className="py-2 px-3">
                                <div className="font-bold text-slate-900">{r.personName}</div>
                                <div className="text-[7.5pt] text-slate-500 font-mono">
                                  کد: {r.personCode}
                                </div>
                              </td>
                              <td className="py-2 px-3">
                                <div className="text-slate-800 font-medium">{r.dept}</div>
                                <div className="text-[7.5pt] text-slate-500">{r.jobtitle}</div>
                              </td>
                              <td className="py-2 px-3">
                                <span className="font-semibold text-slate-900">
                                  {r.recordTitle}
                                </span>
                              </td>
                              <td className="py-2 px-3 font-mono text-slate-700">
                                {r.examDate}
                              </td>
                              <td className="py-2 px-3">
                                <span className="text-[7.5pt] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200">
                                  {r.examType === 'initial'
                                    ? 'بدو استخدام'
                                    : r.examType === 'periodic'
                                    ? 'دوره‌ای'
                                    : 'اختصاصی'}
                                </span>
                              </td>
                              <td className="py-2 px-3">
                                <span
                                  className={`text-[7.5pt] font-bold px-2 py-0.5 rounded-full ${fitnessBadge}`}
                                >
                                  {fitnessLabel}
                                </span>
                              </td>
                              <td className="py-2 px-3 text-slate-600 text-[8pt]">
                                {r.summary.hearingStatus.label}
                              </td>
                              <td className="py-2 px-3 text-center">
                                <div className="flex items-center justify-center gap-1">
                                  <button
                                    onClick={() => setInspectingRecord(r)}
                                    className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer"
                                    title="بررسی کامل پرونده ۶ صفحه‌ای"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => {
                                      onLoadRecord(r);
                                      onClose();
                                    }}
                                    className="p-1.5 text-indigo-600 hover:text-indigo-800 hover:bg-indigo-100 rounded-lg transition-colors cursor-pointer"
                                    title="بارگذاری در میزکار"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => onPrintRecord(r)}
                                    className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                                    title="چاپ پرونده"
                                  >
                                    <Printer className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleDelete(r)}
                                    className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-100 rounded-lg transition-colors cursor-pointer"
                                    title="حذف از آرشیو"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Compare Records (Health Trend) */}
          {activeTab === 'compare' && (
            <div className="space-y-4 max-w-5xl mx-auto">
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <ArrowRightLeft className="w-5 h-5 text-amber-600" />
                    <div>
                      <h3 className="font-extrabold text-[11pt] text-slate-900">
                        مقایسه روند سلامت و سوابق پرونده‌ها (سیر تغییرات)
                      </h3>
                      <p className="text-[8pt] text-slate-500">
                        مقایسه دو نوبت معاینه مختلف برای بررسی تغییرات آستانه شنوایی (STS)، فشار خون، BMI و تناسب شغلی
                      </p>
                    </div>
                  </div>

                  {selectedPerson && (
                    <div className="text-xs bg-slate-100 text-slate-700 px-3 py-1 rounded-lg border border-slate-200">
                      شاغل: <strong>{selectedPerson.fname} {selectedPerson.lname}</strong> (کد {selectedPerson.code})
                    </div>
                  )}
                </div>

                {/* Record Selectors */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div className="bg-blue-50/60 border border-blue-200 rounded-xl p-3">
                    <label className="block text-xs font-bold text-blue-900 mb-1.5">
                      پرونده اول (سابقه پیشین / پایه):
                    </label>
                    <select
                      value={effectiveFirstId}
                      onChange={e => setCompareFirstId(e.target.value)}
                      className="w-full bg-white border border-blue-300 rounded-lg p-2 text-xs focus:outline-none focus:border-blue-500 text-slate-800"
                    >
                      <option value="">انتخاب پرونده اول...</option>
                      {personRecords.map(r => (
                        <option key={r.id} value={r.id}>
                          {r.recordTitle} — تاریخ {r.examDate}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="bg-indigo-50/60 border border-indigo-200 rounded-xl p-3">
                    <label className="block text-xs font-bold text-indigo-900 mb-1.5">
                      پرونده دوم (معاینه جدیدتر / مقایسه‌ای):
                    </label>
                    <select
                      value={effectiveSecondId}
                      onChange={e => setCompareSecondId(e.target.value)}
                      className="w-full bg-white border border-indigo-300 rounded-lg p-2 text-xs focus:outline-none focus:border-indigo-500 text-slate-800"
                    >
                      <option value="">انتخاب پرونده دوم...</option>
                      {personRecords.map(r => (
                        <option key={r.id} value={r.id}>
                          {r.recordTitle} — تاریخ {r.examDate}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Side-by-Side Comparison Matrix */}
              {firstCompareRecord && secondCompareRecord ? (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <table className="w-full text-right text-xs">
                    <thead>
                      <tr className="bg-slate-100 border-b border-slate-200">
                        <th className="py-3 px-4 w-1/3 text-slate-700 font-bold">شاخص پایش سلامت</th>
                        <th className="py-3 px-4 w-1/3 bg-blue-50/50 text-blue-900 font-bold border-r border-slate-200">
                          {firstCompareRecord.recordTitle} ({firstCompareRecord.examDate})
                        </th>
                        <th className="py-3 px-4 w-1/3 bg-indigo-50/50 text-indigo-900 font-bold border-r border-slate-200">
                          {secondCompareRecord.recordTitle} ({secondCompareRecord.examDate})
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-[8.5pt]">
                      {/* Row: Exam Type */}
                      <tr>
                        <td className="py-2.5 px-4 font-bold text-slate-700">نوع معاینات و نوبت</td>
                        <td className="py-2.5 px-4 border-r border-slate-200 text-slate-800">
                          {firstCompareRecord.examType === 'initial' ? 'بدو استخدام' : 'دوره‌ای'}{' '}
                          {firstCompareRecord.periodicTurn && `(${firstCompareRecord.periodicTurn})`}
                        </td>
                        <td className="py-2.5 px-4 border-r border-slate-200 text-slate-800">
                          {secondCompareRecord.examType === 'initial' ? 'بدو استخدام' : 'دوره‌ای'}{' '}
                          {secondCompareRecord.periodicTurn && `(${secondCompareRecord.periodicTurn})`}
                        </td>
                      </tr>

                      {/* Row: Fitness Decision */}
                      <tr>
                        <td className="py-2.5 px-4 font-bold text-slate-700">نظریه نهایی تناسب شغلی</td>
                        <td className="py-2.5 px-4 border-r border-slate-200">
                          <span className="font-bold text-slate-900">
                            {firstCompareRecord.summary.fitnessStatus === 'fit'
                              ? 'بلامانع'
                              : firstCompareRecord.summary.fitnessStatus === 'conditional'
                              ? 'مشروط'
                              : 'نامناسب'}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 border-r border-slate-200">
                          <span className="font-bold text-slate-900">
                            {secondCompareRecord.summary.fitnessStatus === 'fit'
                              ? 'بلامانع'
                              : secondCompareRecord.summary.fitnessStatus === 'conditional'
                              ? 'مشروط'
                              : 'نامناسب'}
                          </span>
                        </td>
                      </tr>

                      {/* Row: Blood Pressure */}
                      <tr>
                        <td className="py-2.5 px-4 font-bold text-slate-700">فشار خون سیستول/دیاستول</td>
                        <td className="py-2.5 px-4 border-r border-slate-200 font-mono">
                          {firstCompareRecord.summary.bloodPressure} mmHg
                        </td>
                        <td className="py-2.5 px-4 border-r border-slate-200 font-mono">
                          {secondCompareRecord.summary.bloodPressure} mmHg
                        </td>
                      </tr>

                      {/* Row: BMI */}
                      <tr>
                        <td className="py-2.5 px-4 font-bold text-slate-700">شاخص توده بدنی (BMI)</td>
                        <td className="py-2.5 px-4 border-r border-slate-200 font-mono">
                          {firstCompareRecord.summary.bmi}
                        </td>
                        <td className="py-2.5 px-4 border-r border-slate-200 font-mono">
                          {secondCompareRecord.summary.bmi}
                        </td>
                      </tr>

                      {/* Row: Hearing Right PTA */}
                      <tr>
                        <td className="py-2.5 px-4 font-bold text-slate-700">میانگین شنوایی گوش راست (PTA)</td>
                        <td className="py-2.5 px-4 border-r border-slate-200 font-mono">
                          {firstCompareRecord.summary.hearingStatus.rightPta ?? 'نامشخص'} dB
                        </td>
                        <td className="py-2.5 px-4 border-r border-slate-200 font-mono">
                          {secondCompareRecord.summary.hearingStatus.rightPta ?? 'نامشخص'} dB
                        </td>
                      </tr>

                      {/* Row: Hearing Left PTA */}
                      <tr>
                        <td className="py-2.5 px-4 font-bold text-slate-700">میانگین شنوایی گوش چپ (PTA)</td>
                        <td className="py-2.5 px-4 border-r border-slate-200 font-mono">
                          {firstCompareRecord.summary.hearingStatus.leftPta ?? 'نامشخص'} dB
                        </td>
                        <td className="py-2.5 px-4 border-r border-slate-200 font-mono">
                          {secondCompareRecord.summary.hearingStatus.leftPta ?? 'نامشخص'} dB
                        </td>
                      </tr>

                      {/* Row: Hearing Noise Status */}
                      <tr>
                        <td className="py-2.5 px-4 font-bold text-slate-700">تشخیص افت شنوایی صوتی (NIHL)</td>
                        <td className="py-2.5 px-4 border-r border-slate-200">
                          {firstCompareRecord.summary.hearingStatus.label}
                        </td>
                        <td className="py-2.5 px-4 border-r border-slate-200">
                          {secondCompareRecord.summary.hearingStatus.label}
                        </td>
                      </tr>

                      {/* Row: Spirometry */}
                      <tr>
                        <td className="py-2.5 px-4 font-bold text-slate-700">الگوی عملکرد ریوی (اسپیرومتری)</td>
                        <td className="py-2.5 px-4 border-r border-slate-200">
                          {firstCompareRecord.summary.spirometryPattern}
                        </td>
                        <td className="py-2.5 px-4 border-r border-slate-200">
                          {secondCompareRecord.summary.spirometryPattern}
                        </td>
                      </tr>

                      {/* Row: Doctor */}
                      <tr>
                        <td className="py-2.5 px-4 font-bold text-slate-700">پزشک معاینه‌کننده</td>
                        <td className="py-2.5 px-4 border-r border-slate-200">
                          {firstCompareRecord.summary.doctorName}
                        </td>
                        <td className="py-2.5 px-4 border-r border-slate-200">
                          {secondCompareRecord.summary.doctorName}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="bg-white p-8 rounded-2xl border border-dashed border-slate-300 text-center text-slate-500 text-xs">
                  لطفاً دو پرونده مختلف را از لیست‌های بالا انتخاب کنید تا جدول مقایسه کامل رسم گردد.
                </div>
              )}
            </div>
          )}

          {/* TAB 4: Backup & Export */}
          {activeTab === 'backup' && (
            <div className="space-y-4 max-w-4xl mx-auto">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <Download className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-[11.5pt] text-slate-900">
                      پشتیبان‌گیری، خروجی و حفظ دائمی اطلاعات پرونده‌ها
                    </h3>
                    <p className="text-[8pt] text-slate-500">
                      داده‌های وارد شده در حافظه مرورگر نگهداری می‌شوند. با دریافت فایل پشتیبان می‌توانید اطلاعات را روی کامپیوتر یا فلش ذخیره کرده و در هر زمان بازیابی نمایید.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  {/* Backup Download */}
                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3">
                    <h4 className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                      <Download className="w-4 h-4 text-blue-600" />
                      دریافت نسخه پشتیبان کامل (JSON)
                    </h4>
                    <p className="text-[8pt] text-slate-600 leading-relaxed">
                      شامل تمامی اطلاعات ۵ صفحه رسمی معاینات شغلی، شنوایی‌سنجی و آزمایشات برای کل پرسنل شرکت دانیال استیل.
                    </p>
                    <button
                      onClick={handleExportJSON}
                      className="w-full py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>دانلود فایل کامل پشتیبان ({records.length} پرونده)</span>
                    </button>
                  </div>

                  {/* Excel Export */}
                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3">
                    <h4 className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                      <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                      خروجی جدول اکسل (CSV گزارش مدیریتی)
                    </h4>
                    <p className="text-[8pt] text-slate-600 leading-relaxed">
                      خروجی استاندارد سازگار با Microsoft Excel شامل مشخصات شاغلین، تاریخ معاینه، نظریه نهایی طب کار، فشار خون و شنوایی.
                    </p>
                    <button
                      onClick={handleExportCSV}
                      className="w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <FileSpreadsheet className="w-4 h-4" />
                      <span>دانلود خروجی جدول اکسل (CSV)</span>
                    </button>
                  </div>
                </div>

                {/* Import / Restore Section */}
                <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/50 space-y-3 mt-3">
                  <h4 className="font-bold text-xs text-amber-950 flex items-center gap-1.5">
                    <Upload className="w-4 h-4 text-amber-700" />
                    بازیابی سوابق از فایل پشتیبان (Restore Backup)
                  </h4>
                  <p className="text-[8pt] text-amber-900 leading-relaxed">
                    در صورت تعویض سیستم، پاک شدن حافظه مرورگر یا انتقال به کامپیوتر دیگر، فایل پشتیبان JSON قبلی را انتخاب نمایید تا تمام پرونده‌ها بازیابی شوند.
                  </p>
                  <div>
                    <label className="inline-flex items-center gap-2 px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors shadow">
                      <Upload className="w-4 h-4" />
                      <span>انتخاب و بارگذاری فایل پشتیبان JSON</span>
                      <input
                        type="file"
                        accept=".json"
                        onChange={handleImportJSONFile}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Quick Preview Modal / Drawer */}
        {previewRecord && (
          <div className="fixed inset-0 z-60 bg-black/60 flex items-center justify-center p-4 animate-fadeIn">
            <div className="bg-white rounded-2xl max-w-2xl w-full p-5 shadow-2xl border border-slate-200 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div className="flex items-center gap-2.5">
                  <FileText className="w-5 h-5 text-blue-600" />
                  <div>
                    <h3 className="font-extrabold text-[11pt] text-slate-900">
                      خلاصه پرونده: {previewRecord.recordTitle}
                    </h3>
                    <p className="text-[8pt] text-slate-500">
                      شاغل: {previewRecord.personName} (کد: {previewRecord.personCode}) • تاریخ: {previewRecord.examDate}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setPreviewRecord(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <div>
                    <span className="text-slate-500 text-[8pt]">واحد سازمانی:</span>{' '}
                    <strong>{previewRecord.dept}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[8pt]">عنوان شغل:</span>{' '}
                    <strong>{previewRecord.jobtitle}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[8pt]">فشار خون:</span>{' '}
                    <strong className="font-mono">{previewRecord.summary.bloodPressure}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[8pt]">شاخص BMI:</span>{' '}
                    <strong className="font-mono">{previewRecord.summary.bmi}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[8pt]">آستانه شنوایی راست/چپ:</span>{' '}
                    <strong className="font-mono">
                      {previewRecord.summary.hearingStatus.rightPta ?? '–'} / {previewRecord.summary.hearingStatus.leftPta ?? '–'} dB
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[8pt]">الگوی اسپیرومتری:</span>{' '}
                    <strong>{previewRecord.summary.spirometryPattern}</strong>
                  </div>
                </div>

                <div className="bg-blue-50/70 p-3 rounded-xl border border-blue-200 space-y-1">
                  <div className="font-bold text-blue-900 text-xs">
                    نظریه نهایی تناسب شغلی (صفحه ۵):
                  </div>
                  <div className="text-slate-800 text-[8.5pt]">
                    {previewRecord.summary.fitnessSummaryText || 'ثبت شده'}
                  </div>
                </div>

                {previewRecord.notes && (
                  <div className="text-[8pt] text-slate-500 italic">
                    توضیحات بایگانی: {previewRecord.notes}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                <button
                  onClick={() => setPreviewRecord(null)}
                  className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  بستن
                </button>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      onPrintRecord(previewRecord);
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold border border-slate-200 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5 text-blue-600" />
                    <span>چاپ این پرونده</span>
                  </button>
                  <button
                    onClick={() => {
                      onLoadRecord(previewRecord);
                      setPreviewRecord(null);
                      onClose();
                    }}
                    className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>بارگذاری کامل در فرم جهت ویرایش</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Edit Title/Notes Modal */}
        {editingRecord && (
          <div className="fixed inset-0 z-60 bg-black/60 flex items-center justify-center p-4 animate-fadeIn">
            <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <h3 className="font-extrabold text-sm text-slate-900">
                  ویرایش مشخصات سابقه در آرشیو
                </h3>
                <button
                  onClick={() => setEditingRecord(null)}
                  className="text-slate-400 hover:text-slate-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">
                    عنوان پرونده:
                  </label>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={e => setEditTitle(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">
                    یادداشت یا توضیحات:
                  </label>
                  <textarea
                    rows={2}
                    value={editNotes}
                    onChange={e => setEditNotes(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  onClick={() => setEditingRecord(null)}
                  className="px-3.5 py-1.5 border border-slate-300 rounded-lg text-xs text-slate-600 hover:bg-slate-100"
                >
                  انصراف
                </button>
                <button
                  onClick={handleSaveEdit}
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow"
                >
                  ذخیره تغییرات
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Duplicate Modal */}
        {duplicatingRecord && (
          <div className="fixed inset-0 z-60 bg-black/60 flex items-center justify-center p-4 animate-fadeIn">
            <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
                  <Copy className="w-4 h-4 text-blue-600" />
                  ایجاد رونوشت / نوبت جدید از پرونده
                </h3>
                <button
                  onClick={() => setDuplicatingRecord(null)}
                  className="text-slate-400 hover:text-slate-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-[8pt] text-slate-500">
                اطلاعات پرونده قبلی کپی شده و با تاریخ و عنوان جدید به عنوان یک سابقه مجزا در آرشیو شاغل ذخیره خواهد شد.
              </p>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">
                    عنوان پرونده جدید:
                  </label>
                  <input
                    type="text"
                    value={dupTitle}
                    onChange={e => setDupTitle(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">
                    تاریخ معاینه جدید:
                  </label>
                  <input
                    type="text"
                    value={dupDate}
                    onChange={e => setDupDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  onClick={() => setDuplicatingRecord(null)}
                  className="px-3.5 py-1.5 border border-slate-300 rounded-lg text-xs text-slate-600 hover:bg-slate-100"
                >
                  انصراف
                </button>
                <button
                  onClick={handleSaveDuplicate}
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow"
                >
                  ایجاد و بایگانی نوبت جدید
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Dossier Viewer Modal (Full 6-Page Interactive Inspection) */}
        <DossierViewerModal
          isOpen={!!inspectingRecord}
          record={inspectingRecord}
          onClose={() => setInspectingRecord(null)}
          onLoadIntoWorkspace={record => {
            onLoadRecord(record);
            setInspectingRecord(null);
            onClose();
          }}
          onPrint={record => {
            onPrintRecord(record);
          }}
        />
      </div>
    </div>
  );
};
