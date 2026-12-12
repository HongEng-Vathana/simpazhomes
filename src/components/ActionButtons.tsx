import React from 'react';
import { RemixIcon } from './RemixIcon';
import { Language, TRANSLATIONS } from '../services/languageService';

interface ActionButtonsProps {
  onGenerateSchedule?: () => void;
  onExportCSV: () => void;
  onPrintSchedule: () => void;
  isGenerating?: boolean;
  language: Language;
}

export const ActionButtons: React.FC<ActionButtonsProps> = ({
  onExportCSV,
  onPrintSchedule,
  language,
}) => {
  const t = TRANSLATIONS[language];
  const isKm = language === 'km';

  return (
    <div className="flex flex-col gap-2.5 mt-4">
      {/* Static Locked Notice Badge */}
      <div className="w-full bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/50 text-[#113e2e] dark:text-emerald-300 font-bold py-2.5 px-3.5 rounded-xl flex items-center justify-center gap-2 text-xs shadow-2xs">
        <RemixIcon name="ri-lock-line" className="text-sm text-[#1A8D5F] dark:text-emerald-400 shrink-0" />
        <span className="truncate">
          {isKm ? 'កាលវិភាគថេរតាមថ្ងៃ (មិនអាចកែប្រែបាន)' : 'Static Date Schedule (Locked)'}
        </span>
      </div>

      {/* 1. Export to CSV Button */}
      <button
        onClick={onExportCSV}
        className="w-full bg-white dark:bg-slate-800 hover:bg-gray-50 dark:hover:bg-slate-700 active:bg-gray-100 dark:active:bg-slate-600 border border-gray-300/90 dark:border-slate-700 text-gray-700 dark:text-slate-200 font-semibold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 text-sm shadow-2xs transition-colors cursor-pointer"
      >
        <RemixIcon name="ri-download-2-line" className="text-base text-gray-600 dark:text-slate-400" />
        <span>{t.exportCSV}</span>
      </button>

      {/* 2. Print Schedule Button */}
      <button
        onClick={onPrintSchedule}
        className="w-full bg-white dark:bg-slate-800 hover:bg-gray-50 dark:hover:bg-slate-700 active:bg-gray-100 dark:active:bg-slate-600 border border-gray-300/90 dark:border-slate-700 text-gray-700 dark:text-slate-200 font-semibold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 text-sm shadow-2xs transition-colors cursor-pointer"
      >
        <RemixIcon name="ri-printer-line" className="text-base text-gray-600 dark:text-slate-400" />
        <span>{t.printSchedule}</span>
      </button>
    </div>
  );
};
