'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Person, PERSONNEL_LIST } from '@/lib/personnelData';
import {
  Search,
  UserCheck,
  Users,
  Filter,
  X,
  Building2,
  Briefcase,
  Calendar,
  Archive,
  ChevronRight,
  RotateCcw,
  UserPlus,
  Trash2,
  Sparkles,
} from 'lucide-react';

interface SidebarProps {
  personnelList?: Person[];
  selectedPersonCode: string | null;
  onSelectPerson: (person: Person) => void;
  onNewPersonnel?: () => void;
  onDeleteCustomPerson?: (code: string) => void;
  isOpen: boolean;
  onToggle: () => void;
  recordsCountMap?: Record<string, number>;
  onOpenPersonArchive?: (person: Person) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  personnelList,
  selectedPersonCode,
  onSelectPerson,
  onNewPersonnel,
  onDeleteCustomPerson,
  isOpen,
  onToggle,
  recordsCountMap = {},
  onOpenPersonArchive,
}) => {
  const actualPersonnelList = personnelList || PERSONNEL_LIST;
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState<string>('all');

  // Close with Escape key if open
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onToggle();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onToggle]);

  // Extract all unique departments
  const departments = useMemo(() => {
    const set = new Set<string>();
    actualPersonnelList.forEach(p => {
      if (p.dept && p.dept.trim()) {
        set.add(p.dept.trim());
      }
    });
    return Array.from(set).sort();
  }, [actualPersonnelList]);

  // Filtered personnel list
  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return actualPersonnelList.filter(p => {
      const matchSearch =
        !q ||
        p.fname.toLowerCase().includes(q) ||
        p.lname.toLowerCase().includes(q) ||
        `${p.fname} ${p.lname}`.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.natid.toLowerCase().includes(q) ||
        (p.dept || '').toLowerCase().includes(q) ||
        (p.jobtitle || '').toLowerCase().includes(q) ||
        (p.startDate || '').toLowerCase().includes(q);

      const matchDept = selectedDept === 'all' || p.dept === selectedDept;

      return matchSearch && matchDept;
    });
  }, [searchQuery, selectedDept, actualPersonnelList]);

  const hasActiveFilters = searchQuery.trim() !== '' || selectedDept !== 'all';

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-xs z-30 lg:hidden no-print transition-opacity"
          onClick={onToggle}
          title="بستن منو"
        />
      )}

      {/* Main Sidebar Panel */}
      <aside
        className={`fixed top-0 right-0 h-screen max-h-screen h-[100dvh] w-[300px] sm:w-[320px] bg-slate-900 text-white z-40 flex flex-col shadow-2xl transition-transform duration-300 ease-in-out no-print ${
          isOpen ? 'translate-x-0' : 'translate-x-full pointer-events-none'
        }`}
        dir="rtl"
        aria-label="فهرست پرسنل"
      >
        {/* Sidebar Header */}
        <div className="p-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xl">🏭</span>
            <div>
              <h2 className="text-[12pt] font-black text-blue-400 leading-tight">
                شرکت دانیال استیل
              </h2>
              <p className="text-[7.8pt] text-slate-400">
                سامانه پرونده سلامت شغلی پرسنل
              </p>
            </div>
          </div>
          <button
            onClick={onToggle}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            title="بستن منو (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* New Personnel Quick Action */}
        {onNewPersonnel && (
          <div className="p-2.5 bg-slate-950 border-b border-slate-800">
            <button
              type="button"
              onClick={onNewPersonnel}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-lg text-[8.2pt] shadow-sm transition-all cursor-pointer border border-blue-400/30"
              title="ایجاد فرم خام برای پرسنل جدید و ثبت در لیست"
            >
              <UserPlus className="w-4 h-4 text-emerald-300" />
              <span>+ افزودن پرسنل جدید (فرم خام)</span>
            </button>
          </div>
        )}

        {/* Search & Filter Box */}
        <div className="p-3 bg-slate-900 border-b border-slate-800 space-y-2 flex-shrink-0">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="جستجو: نام، کد پرسنلی، کدملی، واحد..."
              className="w-full bg-slate-800 text-white placeholder-slate-400 text-[8.5pt] rounded-lg pr-8 pl-7 py-2 border border-slate-700 focus:outline-none focus:border-blue-500 transition-colors"
            />
            <Search className="w-4 h-4 text-slate-400 absolute right-2.5 top-2.5 pointer-events-none" />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="text-slate-400 hover:text-white absolute left-2.5 top-2.5 text-xs p-0.5 rounded cursor-pointer"
                title="پاک کردن جستجو"
              >
                ✕
              </button>
            )}
          </div>

          {/* Department Filter Selector */}
          <div className="flex items-center gap-1.5 text-[8pt] text-slate-300">
            <Filter className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />
            <select
              value={selectedDept}
              onChange={e => setSelectedDept(e.target.value)}
              className="w-full bg-slate-800 text-white rounded px-2 py-1 border border-slate-700 focus:outline-none text-[8pt] cursor-pointer"
            >
              <option value="all">تمام واحدها ({actualPersonnelList.length} نفر)</option>
              {departments.map(dept => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          {/* Stats Bar & Filter Reset */}
          <div className="flex items-center justify-between text-[7.5pt] text-slate-400 pt-0.5">
            <span className="flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-slate-400" />
              <span>نمایش:</span>
              <strong className="text-blue-300 font-mono text-[8pt]">
                {filteredList.length}
              </strong>
              <span>از {actualPersonnelList.length} نفر</span>
            </span>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedDept('all');
                }}
                className="inline-flex items-center gap-0.5 text-amber-300 hover:text-amber-200 text-[7.2pt] underline underline-offset-2 cursor-pointer"
                title="بازنشانی فیلترها"
              >
                <RotateCcw className="w-2.5 h-2.5" />
                <span>حذف فیلتر</span>
              </button>
            )}
          </div>
        </div>

        {/* Personnel Scrollable List (min-h-0 prevents overflow cutting off bottom items) */}
        <div className="flex-1 min-h-0 overflow-y-auto p-2 space-y-1.5 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-slate-900 pb-16">
          {filteredList.length === 0 ? (
            <div className="text-center py-12 px-4 text-slate-400 text-xs space-y-2">
              <p>پرسنلی با این مشخصات یافت نشد.</p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedDept('all');
                  }}
                  className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-blue-300 rounded text-[7.5pt] border border-slate-700 cursor-pointer"
                >
                  نمایش تمامی پرسنل
                </button>
              )}
            </div>
          ) : (
            filteredList.map(person => {
              const isSelected = selectedPersonCode === person.code;
              const recordsCount = recordsCountMap[person.code] || 0;

              return (
                <div
                  key={person.code}
                  onClick={() => onSelectPerson(person)}
                  className={`p-2.5 rounded-lg cursor-pointer transition-all border text-right group select-none ${
                    isSelected
                      ? 'bg-blue-600 border-blue-400 text-white shadow-md'
                      : 'bg-slate-800/80 hover:bg-slate-800 border-slate-700/70 text-slate-200'
                  }`}
                >
                  {/* Row 1: Name and Personnel Code */}
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-bold text-[9pt] flex items-center gap-1.5 flex-1 min-w-0">
                      <span className="truncate">{person.fname} {person.lname}</span>
                      {person.isCustom && (
                        <span className="text-[6.8pt] font-semibold px-1 py-0.2 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/40 flex-shrink-0" title="پرسنل جدید ثبت‌شده توسط کاربر">
                          جدید
                        </span>
                      )}
                      {isSelected && (
                        <UserCheck className="w-3.5 h-3.5 text-emerald-300 flex-shrink-0" />
                      )}
                    </span>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <span className="text-[7.5pt] font-mono px-1.5 py-0.5 rounded bg-slate-950/80 text-blue-300 border border-slate-700">
                        {person.code}
                      </span>
                      {person.isCustom && onDeleteCustomPerson && (
                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            if (window.confirm(`آیا از حذف پرسنل «${person.fname} ${person.lname}» از لیست اطمینان دارید؟`)) {
                              onDeleteCustomPerson(person.code);
                            }
                          }}
                          className="p-1 text-slate-400 hover:text-red-400 hover:bg-red-950/40 rounded transition-colors"
                          title="حذف از لیست پرسنل"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Row 2: Job title and Department */}
                  <div className="mt-1 flex items-center justify-between text-[7.8pt] gap-1">
                    <span className="flex items-center gap-1 text-slate-300 flex-1 min-w-0">
                      <Briefcase className="w-3 h-3 text-slate-400 flex-shrink-0" />
                      <span className="truncate">{person.jobtitle || '–'}</span>
                    </span>
                    <span className="flex items-center gap-1 text-slate-400 flex-shrink-0 text-[7.2pt] bg-slate-900/60 px-1.5 py-0.5 rounded border border-slate-800">
                      <Building2 className="w-2.5 h-2.5 text-slate-500" />
                      <span className="max-w-[100px] truncate">{person.dept || '–'}</span>
                    </span>
                  </div>

                  {/* Row 3: National ID, Start date & Archive */}
                  <div className="mt-1.5 pt-1 border-t border-slate-700/50 flex items-center justify-between text-[7.2pt] text-slate-400 gap-1 flex-wrap">
                    <div className="flex items-center gap-2">
                      {person.natid && (
                        <span className="font-mono text-slate-400" title="کد ملی">
                          کدملی: <span className="text-slate-300 font-semibold">{person.natid}</span>
                        </span>
                      )}
                      {person.startDate && (
                        <span className="flex items-center gap-0.5 text-slate-400" title="تاریخ استخدام">
                          <Calendar className="w-2.5 h-2.5 text-blue-400 flex-shrink-0" />
                          <span className="font-mono text-emerald-300">{person.startDate}</span>
                        </span>
                      )}
                    </div>

                    {/* Archive records badge/button */}
                    {recordsCount > 0 ? (
                      <button
                        type="button"
                        onClick={e => {
                          e.stopPropagation();
                          onSelectPerson(person);
                          if (onOpenPersonArchive) onOpenPersonArchive(person);
                        }}
                        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-indigo-950 text-indigo-300 hover:bg-indigo-900 border border-indigo-400/40 text-[7pt] font-semibold transition-colors cursor-pointer"
                        title={`مشاهده سوابق آرشیو (${recordsCount} پرونده)`}
                      >
                        <Archive className="w-3 h-3 text-indigo-400" />
                        <span>{recordsCount} سابقه</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={e => {
                          e.stopPropagation();
                          onSelectPerson(person);
                          if (onOpenPersonArchive) onOpenPersonArchive(person);
                        }}
                        className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[6.8pt] text-slate-400 hover:text-white rounded bg-slate-900/60 hover:bg-slate-700 border border-slate-700/60 transition-colors cursor-pointer"
                        title="آرشیو پرونده‌های این پرسنل"
                      >
                        <Archive className="w-2.5 h-2.5" />
                        <span>آرشیو</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Sidebar Footer with Close & Status */}
        <div className="p-2.5 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-[7.5pt] text-slate-400 flex-shrink-0">
          <button
            type="button"
            onClick={onToggle}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 transition-colors cursor-pointer"
            title="بستن منوی پرسنل"
          >
            <ChevronRight className="w-3.5 h-3.5" />
            <span>بستن منو</span>
          </button>
          <span className="font-mono text-slate-500">
            دانیال استیل • {actualPersonnelList.length} پرسنل
          </span>
        </div>
      </aside>
    </>
  );
};
