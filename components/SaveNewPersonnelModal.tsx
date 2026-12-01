'use client';

import React, { useState, useEffect } from 'react';
import { UserPlus, X, Check, Building2, Briefcase, Calendar, Hash, IdCard, Users } from 'lucide-react';
import { Person } from '@/lib/personnelData';
import { FormDataState } from './FormA4';
import { splitFullName } from '@/lib/customPersonnelStore';
import { getTodayShamsiDate } from '@/lib/dateUtils';

interface SaveNewPersonnelModalProps {
  isOpen: boolean;
  onClose: () => void;
  formData: FormDataState;
  suggestedCode: string;
  departmentOptions: string[];
  onSavePerson: (person: Person) => void;
}

const SaveNewPersonnelDialog: React.FC<SaveNewPersonnelModalProps> = ({
  onClose,
  formData,
  suggestedCode,
  departmentOptions,
  onSavePerson,
}) => {
  const { fname: defaultFname, lname: defaultLname } = splitFullName(formData.fullName);

  const [code, setCode] = useState(formData.employeeId || suggestedCode);
  const [fname, setFname] = useState(defaultFname);
  const [lname, setLname] = useState(defaultLname);
  const [fatherName, setFatherName] = useState(formData.fatherName || '');
  const [natid, setNatid] = useState(formData.nationalId || '');
  const [birthYear, setBirthYear] = useState(formData.birthYear || '');
  const [gender, setGender] = useState<'مذکر' | 'مؤنث'>(formData.gender === 'female' ? 'مؤنث' : 'مذکر');
  const [marital, setMarital] = useState<'متأهل' | 'مجرد'>(formData.marital === 'single' ? 'مجرد' : 'متأهل');
  const [children, setChildren] = useState(formData.childrenCount || '0');
  const [jobtitle, setJobtitle] = useState(formData.curJobTitle || 'کارگر تولید');
  const [dept, setDept] = useState(() => {
    if (formData.curJobDuty && formData.curJobDuty.includes('شاغل در بخش ')) {
      return formData.curJobDuty.replace('شاغل در بخش ', '').trim();
    }
    return departmentOptions[0] || 'تولید گالوانیزه';
  });
  const [startDate, setStartDate] = useState(formData.curJobStartDate || getTodayShamsiDate());
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const cleanCode = code.trim();
    const cleanFname = fname.trim();
    const cleanLname = lname.trim();

    if (!cleanCode) {
      setErrorMsg('لطفاً کد پرسنلی را وارد نمایید.');
      return;
    }
    if (!cleanFname && !cleanLname) {
      setErrorMsg('لطفاً نام یا نام خانوادگی را وارد نمایید.');
      return;
    }

    const newPerson: Person = {
      code: cleanCode,
      fname: cleanFname || 'پرسنل',
      lname: cleanLname || cleanCode,
      fatherName: fatherName.trim(),
      natid: natid.trim(),
      bdate: birthYear.trim(),
      gender,
      marital,
      children: children.trim() || '0',
      jobtitle: jobtitle.trim() || 'شاغل',
      dept: dept.trim() || 'تولید',
      startDate: startDate.trim(),
      address: formData.workplaceAddress,
      isCustom: true,
    };

    onSavePerson(newPerson);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200"
      dir="rtl"
    >
      <div
        className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden transform transition-all my-8"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 to-indigo-700 px-5 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-white/10 rounded-xl">
              <UserPlus className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <h3 className="font-black text-sm">ثبت و افزودن پرسنل جدید به فهرست</h3>
              <p className="text-[7.5pt] text-blue-100">
                این شاغل در منوی پرسنل ذخیره شده و پرونده سلامت شغلی او همیشه در دسترس خواهد بود
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            title="بستن (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          {errorMsg && (
            <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 font-semibold text-[8pt]">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* کد پرسنلی */}
            <div>
              <label className="block text-[8pt] font-bold text-slate-700 mb-1 flex items-center gap-1">
                <Hash className="w-3.5 h-3.5 text-blue-600" />
                <span>کد پرسنلی <span className="text-red-500">*</span></span>
              </label>
              <input
                type="text"
                value={code}
                onChange={e => setCode(e.target.value)}
                placeholder="مثال: 22351"
                className="w-full font-mono bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs focus:bg-white focus:border-blue-500 outline-none"
                required
              />
            </div>

            {/* کد ملی */}
            <div>
              <label className="block text-[8pt] font-bold text-slate-700 mb-1 flex items-center gap-1">
                <IdCard className="w-3.5 h-3.5 text-blue-600" />
                <span>کد ملی</span>
              </label>
              <input
                type="text"
                value={natid}
                onChange={e => setNatid(e.target.value)}
                placeholder="۱۰ رقمی"
                maxLength={10}
                className="w-full font-mono bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs focus:bg-white focus:border-blue-500 outline-none"
              />
            </div>

            {/* نام */}
            <div>
              <label className="block text-[8pt] font-bold text-slate-700 mb-1">
                نام <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={fname}
                onChange={e => setFname(e.target.value)}
                placeholder="نام کوچک"
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs focus:bg-white focus:border-blue-500 outline-none"
                required
              />
            </div>

            {/* نام خانوادگی */}
            <div>
              <label className="block text-[8pt] font-bold text-slate-700 mb-1">
                نام خانوادگی <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={lname}
                onChange={e => setLname(e.target.value)}
                placeholder="نام خانوادگی"
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs focus:bg-white focus:border-blue-500 outline-none"
                required
              />
            </div>

            {/* نام پدر */}
            <div>
              <label className="block text-[8pt] font-bold text-slate-700 mb-1">
                نام پدر
              </label>
              <input
                type="text"
                value={fatherName}
                onChange={e => setFatherName(e.target.value)}
                placeholder="نام پدر"
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs focus:bg-white focus:border-blue-500 outline-none"
              />
            </div>

            {/* تاریخ تولد */}
            <div>
              <label className="block text-[8pt] font-bold text-slate-700 mb-1">
                تاریخ تولد (شمسی)
              </label>
              <input
                type="text"
                value={birthYear}
                onChange={e => setBirthYear(e.target.value)}
                placeholder="روز/ماه/سال (مثال: 1368/04/15 یا 1368)"
                className="w-full font-mono bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs focus:bg-white focus:border-blue-500 outline-none"
              />
            </div>

            {/* واحد سازمانی */}
            <div>
              <label className="block text-[8pt] font-bold text-slate-700 mb-1 flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-blue-600" />
                <span>واحد سازمانی</span>
              </label>
              <input
                type="text"
                list="departments-list"
                value={dept}
                onChange={e => setDept(e.target.value)}
                placeholder="انتخاب یا تایپ واحد..."
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs focus:bg-white focus:border-blue-500 outline-none"
              />
              <datalist id="departments-list">
                {departmentOptions.map(d => (
                  <option key={d} value={d} />
                ))}
              </datalist>
            </div>

            {/* عنوان شغل */}
            <div>
              <label className="block text-[8pt] font-bold text-slate-700 mb-1 flex items-center gap-1">
                <Briefcase className="w-3.5 h-3.5 text-blue-600" />
                <span>عنوان شغل</span>
              </label>
              <input
                type="text"
                value={jobtitle}
                onChange={e => setJobtitle(e.target.value)}
                placeholder="مثال: اپراتور خط، تراشکار..."
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs focus:bg-white focus:border-blue-500 outline-none"
              />
            </div>

            {/* تاریخ استخدام */}
            <div>
              <label className="block text-[8pt] font-bold text-slate-700 mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-blue-600" />
                <span>تاریخ شروع به کار</span>
              </label>
              <input
                type="text"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                placeholder="۱۴۰۴/۰۱/۰۱"
                className="w-full font-mono bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs focus:bg-white focus:border-blue-500 outline-none"
              />
            </div>

            {/* وضعیت تأهل و فرزندان */}
            <div className="flex gap-2">
              <div className="flex-1">
                <label className="block text-[8pt] font-bold text-slate-700 mb-1">
                  وضعیت تأهل
                </label>
                <select
                  value={marital}
                  onChange={e => setMarital(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2 py-2 text-xs focus:bg-white focus:border-blue-500 outline-none cursor-pointer"
                >
                  <option value="متأهل">متأهل</option>
                  <option value="مجرد">مجرد</option>
                </select>
              </div>
              <div className="w-24">
                <label className="block text-[8pt] font-bold text-slate-700 mb-1">
                  تعداد اولاد
                </label>
                <input
                  type="text"
                  value={children}
                  onChange={e => setChildren(e.target.value)}
                  className="w-full text-center bg-slate-50 border border-slate-300 rounded-lg px-2 py-2 text-xs focus:bg-white focus:border-blue-500 outline-none"
                />
              </div>
            </div>
          </div>

          <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-[7.5pt] text-blue-900 leading-relaxed">
            💡 با ثبت این پرسنل، تمامی ۶ صفحه فرم فعلی به نام این شاغل ذخیره شده و از این پس در فهرست و منوی پرسنل قابل جستجو، انتخاب و مشاهده سوابق خواهد بود.
          </div>

          {/* Modal Footer */}
          <div className="pt-2 border-t border-slate-200 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-slate-700 hover:bg-slate-100 font-medium text-xs transition-colors cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow-md transition-colors cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>ثبت و ذخیره در لیست پرسنل</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const SaveNewPersonnelModal: React.FC<SaveNewPersonnelModalProps> = (props) => {
  if (!props.isOpen) return null;
  return <SaveNewPersonnelDialog {...props} />;
};

