'use client';

import React, { useEffect } from 'react';
import { Trash2, AlertTriangle, X, FilePlus } from 'lucide-react';

interface ConfirmClearModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmClear: () => void;
  onConfirmBlankNewPersonnel: () => void;
}

export const ConfirmClearModal: React.FC<ConfirmClearModalProps> = ({
  isOpen,
  onClose,
  onConfirmClear,
  onConfirmBlankNewPersonnel,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
      dir="rtl"
    >
      <div
        className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden transform transition-all select-none"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-red-600 to-rose-600 px-5 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-white/10 rounded-xl">
              <AlertTriangle className="w-5 h-5 text-amber-200" />
            </div>
            <div>
              <h3 className="font-black text-sm">پاک کردن فرم و شروع مجدد</h3>
              <p className="text-[7.5pt] text-red-100">سامانه سلامت شغلی دانیال استیل</p>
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

        {/* Content */}
        <div className="p-5 space-y-4 text-slate-700 text-xs leading-relaxed">
          <p className="font-semibold text-slate-800 text-[9pt]">
            آیا مایلید اطلاعات فعلی فرم در تمامی ۶ صفحه پاک شده و فرم به صورت خام درآید؟
          </p>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2 text-[7.8pt] text-slate-600">
            <div className="flex items-start gap-2">
              <span className="text-emerald-600 font-bold">✓</span>
              <span>تمام فیلدهای متنی، ادیوگرام و یافته‌های پزشکی در هر ۶ صفحه پاک خواهند شد.</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-blue-600 font-bold">✓</span>
              <span>سوابق پرسنل ذخیره‌شده در فهرست اصلی و پرونده‌های آرشیو بدون تغییر باقی می‌مانند.</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-purple-600 font-bold">✓</span>
              <span>می‌توانید بلافاصله اطلاعات پرسنل جدید را وارد و در فهرست پرسنل ثبت نمایید.</span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="bg-slate-50 px-5 py-3.5 border-t border-slate-200 flex items-center justify-end gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-slate-700 hover:bg-slate-200 font-medium text-xs transition-colors cursor-pointer"
          >
            انصراف
          </button>

          <button
            type="button"
            onClick={() => {
              onConfirmClear();
              onClose();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs shadow-sm transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>پاک کردن فرم</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onConfirmBlankNewPersonnel();
              onClose();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-sm transition-colors cursor-pointer"
          >
            <FilePlus className="w-4 h-4" />
            <span>فرم خام پرسنل جدید</span>
          </button>
        </div>
      </div>
    </div>
  );
};
