import React, { useState, useRef, useEffect } from 'react';
import { Download, FileSpreadsheet, FileText, ChevronDown } from 'lucide-react';

interface ExportDropdownProps {
  onExportCSV: () => void;
  onExportPDF: () => void;
  count?: number;
  label?: string;
  disabled?: boolean;
}

export const ExportDropdown: React.FC<ExportDropdownProps> = ({
  onExportCSV,
  onExportPDF,
  count,
  label = 'Export',
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer shadow-xs ${
          disabled
            ? 'opacity-50 cursor-not-allowed bg-slate-100 text-slate-400 border-slate-200'
            : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-[#1B395F]/40'
        }`}
        title="Export records to CSV or PDF"
      >
        <Download size={15} className="text-[#54B5BB]" />
        <span>{label}</span>
        {count !== undefined && (
          <span className="hidden sm:inline-block px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300 text-[11px] font-semibold">
            {count}
          </span>
        )}
        <ChevronDown
          size={13}
          className={`text-slate-400 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-60 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl rounded-2xl z-50 py-2 animate-in fade-in slide-in-from-top-1 duration-150 overflow-hidden">
          <div className="px-4 py-1.5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              Download Format
            </span>
            {count !== undefined && (
              <span className="text-[10px] font-bold text-slate-500">
                {count} {count === 1 ? 'record' : 'records'}
              </span>
            )}
          </div>

          <div className="p-1 space-y-1">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onExportCSV();
              }}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer group"
            >
              <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <FileSpreadsheet size={16} />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                  Export as CSV (.csv)
                </div>
                <div className="text-[10px] text-slate-400">
                  Spreadsheet for Excel & Google Sheets
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onExportPDF();
              }}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer group"
            >
              <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <FileText size={16} />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                  Export as PDF (.pdf)
                </div>
                <div className="text-[10px] text-slate-400">
                  Official Printable Land Dossier
                </div>
              </div>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
