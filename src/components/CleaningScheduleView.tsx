import React, { useState, useMemo } from 'react';
import { RemixIcon } from './RemixIcon';
import {
  CleaningDayAssignment,
  CleaningMemberStat,
  CleaningRotationMode,
  CleaningScheduleMap,
  CleaningZoneId,
  TeamMember,
} from '../types/schedule';
import { Language, TRANSLATIONS } from '../services/languageService';
import { isCurrentToday, parseDateKey } from '../services/scheduleService';

interface CleaningScheduleViewProps {
  year: number;
  onYearChange: (year: number) => void;
  cleaningSchedule: CleaningScheduleMap;
  stats: CleaningMemberStat[];
  members: TeamMember[];
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  rotationMode?: CleaningRotationMode;
  onChangeRotationMode?: (mode: CleaningRotationMode) => void;
  onUpdateDayAssignment: (updated: CleaningDayAssignment) => void;
  onGenerateNew?: () => void;
  onExportCSV: () => void;
  onJumpToToday: () => void;
  onBackToCalendar: () => void;
  language: Language;
}

export const CleaningScheduleView: React.FC<CleaningScheduleViewProps> = ({
  year,
  onYearChange,
  cleaningSchedule,
  stats,
  members,
  selectedDate,
  onSelectDate,
  onUpdateDayAssignment,
  onExportCSV,
  onJumpToToday,
  onBackToCalendar,
  language,
}) => {
  const t = TRANSLATIONS[language];
  const isKm = language === 'km';

  const initialMonth = useMemo(() => {
    if (selectedDate) {
      const parsed = parseDateKey(selectedDate);
      if (parsed.year === year) return parsed.month;
    }
    return new Date().getMonth();
  }, [selectedDate, year]);

  const [activeMonth, setActiveMonth] = useState<number>(initialMonth);
  const [filterMemberId, setFilterMemberId] = useState<string | null>(null);

  React.useEffect(() => {
    if (selectedDate) {
      const parsed = parseDateKey(selectedDate);
      if (parsed.year === year) {
        setActiveMonth(parsed.month);
      }
    }
  }, [selectedDate, year]);

  const memberColorMap = useMemo(() => {
    const map = new Map<string, string>();
    members.forEach((m) => map.set(m.id, m.color));
    return map;
  }, [members]);

  const selectedAssignment: CleaningDayAssignment | null = useMemo(() => {
    if (cleaningSchedule[selectedDate]) return cleaningSchedule[selectedDate];
    const firstOfMonth = Object.values(cleaningSchedule).find(
      (d) => d.year === year && d.month === activeMonth
    );
    return firstOfMonth || Object.values(cleaningSchedule)[0] || null;
  }, [cleaningSchedule, selectedDate, year, activeMonth]);

  const monthDays = useMemo(() => {
    return Object.values(cleaningSchedule)
      .filter((d) => d.year === year && d.month === activeMonth)
      .sort((a, b) => a.day - b.day)
      .filter((d) => {
        if (!filterMemberId) return true;
        return (
          d.studyRoomMemberId === filterMemberId ||
          d.downstairsKitchenMemberId === filterMemberId ||
          d.frontHouseMemberId === filterMemberId
        );
      });
  }, [cleaningSchedule, year, activeMonth, filterMemberId]);

  const handleToggleZone = (day: CleaningDayAssignment, zone: CleaningZoneId) => {
    const updated: CleaningDayAssignment = { ...day };
    if (zone === 'study_room') {
      updated.isCompletedStudyRoom = !day.isCompletedStudyRoom;
    } else if (zone === 'downstairs_kitchen') {
      updated.isCompletedDownstairsKitchen = !day.isCompletedDownstairsKitchen;
    } else {
      updated.isCompletedFrontHouse = !day.isCompletedFrontHouse;
    }
    onUpdateDayAssignment(updated);
  };

  const selectedDateBadge = selectedAssignment
    ? isKm
      ? `${selectedAssignment.day} ${t.monthsShort[selectedAssignment.month]} ${selectedAssignment.year} (${t.weekdaysFull[selectedAssignment.dayOfWeek]})`
      : `${t.monthsShort[selectedAssignment.month]} ${selectedAssignment.day}, ${selectedAssignment.year} (${t.weekdaysFull[selectedAssignment.dayOfWeek]})`
    : '';

  const isSelectedToday = selectedAssignment ? isCurrentToday(selectedAssignment.date) : false;

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* 1. Top Control Bar */}
      <div className="bg-white dark:bg-[#0f172a] border border-gray-200/90 dark:border-slate-800 rounded-2xl p-4 md:p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3">
          <button
            onClick={onBackToCalendar}
            className="w-9 h-9 rounded-xl border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 flex items-center justify-center text-gray-600 dark:text-slate-300 transition-colors cursor-pointer shrink-0"
            title={t.calendar}
          >
            <RemixIcon name="ri-arrow-left-line" className="text-lg" />
          </button>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <RemixIcon name="ri-brush-line" className="text-xl text-[#1A8D5F] dark:text-emerald-400" />
              <h2 className="text-base sm:text-lg md:text-xl font-extrabold text-gray-900 dark:text-slate-100">
                {t.cleaningTitle}
              </h2>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-[#1A8D5F] dark:text-emerald-300">
                <RemixIcon name="ri-lock-line" className="text-xs" />
                <span>{isKm ? 'ថេរតាមថ្ងៃ (មិនអាចកែប្រែបាន)' : 'Static by Date (Locked)'}</span>
              </span>
            </div>
            <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
              {t.cleaningSubtitle} ({t.studyRoom} • {t.downstairsKitchen} • {t.frontHouse})
            </p>
          </div>
        </div>

        {/* Navigation & Export Controls (No shuffle/randomize) */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Year Nav */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => onYearChange(year - 1)}
              className="w-8 h-8 rounded-lg border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 flex items-center justify-center text-gray-600 dark:text-slate-300 cursor-pointer"
            >
              <RemixIcon name="ri-arrow-left-s-line" className="text-lg" />
            </button>
            <span className="px-2.5 py-1 text-xs font-extrabold text-gray-800 dark:text-slate-200">
              {year}
            </span>
            <button
              onClick={() => onYearChange(year + 1)}
              className="w-8 h-8 rounded-lg border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 flex items-center justify-center text-gray-600 dark:text-slate-300 cursor-pointer"
            >
              <RemixIcon name="ri-arrow-right-s-line" className="text-lg" />
            </button>
          </div>

          <button
            onClick={onJumpToToday}
            className="px-3 py-1.5 bg-[#1A8D5F] hover:bg-[#157a51] text-white text-xs font-bold rounded-lg shadow-2xs transition-colors cursor-pointer"
          >
            {t.today}
          </button>

          <button
            onClick={onExportCSV}
            className="px-3 py-1.5 bg-gray-50 dark:bg-slate-800 hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-200 border border-gray-200 dark:border-slate-700 text-xs font-bold rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
          >
            <RemixIcon name="ri-download-2-line" className="text-sm" />
            <span>CSV</span>
          </button>
        </div>
      </div>

      {/* 2. Selected Day / Today Highlight: 3 Locked Zone Cards */}
      {selectedAssignment && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-gray-800 dark:text-slate-200">
              <RemixIcon name="ri-calendar-check-line" className="text-base text-[#1A8D5F] dark:text-emerald-400" />
              <span>
                {isSelectedToday
                  ? isKm
                    ? 'វេនសម្អាតថ្ងៃនេះ'
                    : "Today's Cleaning Shifts"
                  : isKm
                  ? 'វេនសម្អាតសម្រាប់ថ្ងៃជ្រើសរើស'
                  : 'Selected Date Cleaning Shifts'}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-emerald-100/80 dark:bg-emerald-950/60 text-[#113e2e] dark:text-emerald-300 text-xs font-extrabold">
                {selectedDateBadge}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {/* Zone 1: បន្ទប់រៀន (Study Room) */}
            <div className="bg-indigo-50/75 dark:bg-indigo-950/25 border border-indigo-200/80 dark:border-indigo-800/50 rounded-2xl p-4 relative overflow-hidden flex items-center justify-between gap-3 shadow-2xs">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-indigo-600 dark:bg-indigo-500 text-white flex items-center justify-center shadow-xs shrink-0">
                  <RemixIcon name="ri-book-open-line" className="text-2xl" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 block">
                    {t.studyRoom}
                  </span>
                  <h3 className="text-xl font-extrabold text-indigo-950 dark:text-white truncate mt-0.5 flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{
                        backgroundColor:
                          memberColorMap.get(selectedAssignment.studyRoomMemberId) || '#4f46e5',
                      }}
                    />
                    <span className="truncate">{selectedAssignment.studyRoomMemberName}</span>
                  </h3>
                </div>
              </div>

              <button
                onClick={() => handleToggleZone(selectedAssignment, 'study_room')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer shrink-0 ${
                  selectedAssignment.isCompletedStudyRoom
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-white/80 dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-700 hover:bg-indigo-100'
                }`}
              >
                <RemixIcon
                  name={selectedAssignment.isCompletedStudyRoom ? 'ri-checkbox-circle-fill' : 'ri-checkbox-blank-circle-line'}
                  className="text-sm"
                />
                <span>{selectedAssignment.isCompletedStudyRoom ? (isKm ? 'រួចរាល់' : 'Done') : (isKm ? 'សម្គាល់រួច' : 'Mark Done')}</span>
              </button>
            </div>

            {/* Zone 2: ផ្ទះបាយជាន់ក្រោម (Downstairs Kitchen) */}
            <div className="bg-[#ecf7f1] dark:bg-emerald-950/25 border border-[#d6efdf] dark:border-emerald-800/50 rounded-2xl p-4 relative overflow-hidden flex items-center justify-between gap-3 shadow-2xs">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-[#1A8D5F] dark:bg-emerald-600 text-white flex items-center justify-center shadow-xs shrink-0">
                  <RemixIcon name="ri-home-4-line" className="text-2xl" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-bold text-[#1A8D5F] dark:text-emerald-300 block">
                    {t.downstairsKitchen}
                  </span>
                  <h3 className="text-xl font-extrabold text-[#113e2e] dark:text-white truncate mt-0.5 flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{
                        backgroundColor:
                          memberColorMap.get(selectedAssignment.downstairsKitchenMemberId) || '#1A8D5F',
                      }}
                    />
                    <span className="truncate">{selectedAssignment.downstairsKitchenMemberName}</span>
                  </h3>
                </div>
              </div>

              <button
                onClick={() => handleToggleZone(selectedAssignment, 'downstairs_kitchen')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer shrink-0 ${
                  selectedAssignment.isCompletedDownstairsKitchen
                    ? 'bg-[#1A8D5F] text-white shadow-xs'
                    : 'bg-white/80 dark:bg-slate-800 text-[#1A8D5F] dark:text-emerald-300 border border-emerald-200 dark:border-emerald-700 hover:bg-emerald-100'
                }`}
              >
                <RemixIcon
                  name={
                    selectedAssignment.isCompletedDownstairsKitchen
                      ? 'ri-checkbox-circle-fill'
                      : 'ri-checkbox-blank-circle-line'
                  }
                  className="text-sm"
                />
                <span>
                  {selectedAssignment.isCompletedDownstairsKitchen
                    ? isKm
                      ? 'រួចរាល់'
                      : 'Done'
                    : isKm
                    ? 'សម្គាល់រួច'
                    : 'Mark Done'}
                </span>
              </button>
            </div>

            {/* Zone 3: មុខផ្ទះ (Front of House) */}
            <div className="bg-amber-50/80 dark:bg-amber-950/25 border border-amber-200/80 dark:border-amber-800/50 rounded-2xl p-4 relative overflow-hidden flex items-center justify-between gap-3 shadow-2xs">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-amber-500 dark:bg-amber-600 text-white flex items-center justify-center shadow-xs shrink-0">
                  <RemixIcon name="ri-plant-line" className="text-2xl" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-bold text-amber-700 dark:text-amber-300 block">
                    {t.frontHouse}
                  </span>
                  <h3 className="text-xl font-extrabold text-amber-950 dark:text-white truncate mt-0.5 flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{
                        backgroundColor:
                          memberColorMap.get(selectedAssignment.frontHouseMemberId) || '#d97706',
                      }}
                    />
                    <span className="truncate">{selectedAssignment.frontHouseMemberName}</span>
                  </h3>
                </div>
              </div>

              <button
                onClick={() => handleToggleZone(selectedAssignment, 'front_house')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer shrink-0 ${
                  selectedAssignment.isCompletedFrontHouse
                    ? 'bg-amber-500 text-white shadow-xs'
                    : 'bg-white/80 dark:bg-slate-800 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-700 hover:bg-amber-100'
                }`}
              >
                <RemixIcon
                  name={selectedAssignment.isCompletedFrontHouse ? 'ri-checkbox-circle-fill' : 'ri-checkbox-blank-circle-line'}
                  className="text-sm"
                />
                <span>{selectedAssignment.isCompletedFrontHouse ? (isKm ? 'រួចរាល់' : 'Done') : (isKm ? 'សម្គាល់រួច' : 'Mark Done')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Main Content Grid: Monthly Table + Team Fairness Summary */}
      <div className="flex flex-col lg:flex-row gap-5 items-start">
        {/* Left: Monthly Cleaning Table (Read-Only Names) */}
        <div className="w-full lg:w-[72%] bg-white dark:bg-[#0f172a] border border-gray-200/90 dark:border-slate-800 rounded-2xl p-4 md:p-5 shadow-xs space-y-4">
          {/* Month Selector Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {t.months.map((mName, idx) => (
              <button
                key={idx}
                onClick={() => setActiveMonth(idx)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                  activeMonth === idx
                    ? 'bg-[#1A8D5F] text-white shadow-2xs'
                    : 'bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-700'
                }`}
              >
                {mName}
              </button>
            ))}
          </div>

          {/* Member Filter Bar */}
          <div className="flex flex-wrap items-center gap-1.5 pb-3 border-b border-gray-100 dark:border-slate-800">
            <span className="text-[11px] font-bold text-gray-500 dark:text-slate-400 mr-1">
              {isKm ? 'តម្រងតាមសមាជិក:' : 'Filter by Member:'}
            </span>
            <button
              onClick={() => setFilterMemberId(null)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                filterMemberId === null
                  ? 'bg-gray-900 dark:bg-emerald-600 text-white'
                  : 'bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-gray-200'
              }`}
            >
              {isKm ? 'ទាំងអស់' : 'All'}
            </button>
            {members.map((m) => (
              <button
                key={m.id}
                onClick={() => setFilterMemberId(filterMemberId === m.id ? null : m.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer ${
                  filterMemberId === m.id
                    ? 'bg-emerald-100 dark:bg-emerald-950/80 text-[#113e2e] dark:text-emerald-200 ring-1 ring-[#1A8D5F]'
                    : 'bg-gray-50 dark:bg-slate-800/80 text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800'
                }`}
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: m.color }} />
                <span>{m.name}</span>
              </button>
            ))}
          </div>

          {/* Static Daily Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 dark:border-slate-800 text-[11px] font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                  <th className="py-2.5 px-2">{isKm ? 'កាលបរិច្ឆេទ' : 'Date'}</th>
                  <th className="py-2.5 px-2 text-indigo-600 dark:text-indigo-400">
                    <span className="flex items-center gap-1">
                      <RemixIcon name="ri-book-open-line" />
                      <span>{t.studyRoom}</span>
                    </span>
                  </th>
                  <th className="py-2.5 px-2 text-[#1A8D5F] dark:text-emerald-400">
                    <span className="flex items-center gap-1">
                      <RemixIcon name="ri-home-4-line" />
                      <span>{t.downstairsKitchen}</span>
                    </span>
                  </th>
                  <th className="py-2.5 px-2 text-amber-600 dark:text-amber-400">
                    <span className="flex items-center gap-1">
                      <RemixIcon name="ri-plant-line" />
                      <span>{t.frontHouse}</span>
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800/80 text-xs">
                {monthDays.map((day) => {
                  const isToday = isCurrentToday(day.date);
                  const isSelected = selectedDate === day.date;
                  const weekdayStr = t.weekdaysFull[day.dayOfWeek];

                  return (
                    <tr
                      key={day.date}
                      onClick={() => onSelectDate(day.date)}
                      className={`transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-50/80 dark:bg-emerald-950/35'
                          : isToday
                          ? 'bg-emerald-50/40 dark:bg-emerald-950/15'
                          : 'hover:bg-gray-50/80 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      {/* Date column */}
                      <td className="py-2.5 px-2 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-7 h-7 rounded-lg flex items-center justify-center font-extrabold text-xs ${
                              isSelected
                                ? 'bg-[#1A8D5F] text-white'
                                : isToday
                                ? 'ring-1 ring-[#1A8D5F] text-[#1A8D5F] dark:text-emerald-300 font-extrabold'
                                : 'bg-gray-100 dark:bg-slate-800 text-gray-800 dark:text-slate-200'
                            }`}
                          >
                            {day.day}
                          </span>
                          <div>
                            <div className="font-bold text-gray-800 dark:text-slate-200 flex items-center gap-1">
                              <span>{weekdayStr}</span>
                              {isToday && (
                                <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#1A8D5F] text-white font-bold">
                                  {t.today}
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-gray-400 dark:text-slate-500">{day.date}</div>
                          </div>
                        </div>
                      </td>

                      {/* Study Room */}
                      <td className="py-2.5 px-2">
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleZone(day, 'study_room');
                            }}
                            className={`w-4 h-4 rounded-full flex items-center justify-center border shrink-0 cursor-pointer ${
                              day.isCompletedStudyRoom
                                ? 'bg-indigo-600 border-indigo-600 text-white'
                                : 'border-gray-300 dark:border-slate-600 text-transparent hover:border-indigo-400'
                            }`}
                          >
                            <RemixIcon name="ri-check-line" className="text-[10px]" />
                          </button>
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{
                              backgroundColor: memberColorMap.get(day.studyRoomMemberId) || '#4f46e5',
                            }}
                          />
                          <span
                            className={`font-bold ${
                              filterMemberId === day.studyRoomMemberId
                                ? 'text-indigo-700 dark:text-indigo-300 underline'
                                : 'text-gray-800 dark:text-slate-200'
                            } ${day.isCompletedStudyRoom ? 'line-through opacity-60' : ''}`}
                          >
                            {day.studyRoomMemberName}
                          </span>
                        </div>
                      </td>

                      {/* Downstairs Kitchen */}
                      <td className="py-2.5 px-2">
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleZone(day, 'downstairs_kitchen');
                            }}
                            className={`w-4 h-4 rounded-full flex items-center justify-center border shrink-0 cursor-pointer ${
                              day.isCompletedDownstairsKitchen
                                ? 'bg-[#1A8D5F] border-[#1A8D5F] text-white'
                                : 'border-gray-300 dark:border-slate-600 text-transparent hover:border-[#1A8D5F]'
                            }`}
                          >
                            <RemixIcon name="ri-check-line" className="text-[10px]" />
                          </button>
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{
                              backgroundColor:
                                memberColorMap.get(day.downstairsKitchenMemberId) || '#1A8D5F',
                            }}
                          />
                          <span
                            className={`font-bold ${
                              filterMemberId === day.downstairsKitchenMemberId
                                ? 'text-[#1A8D5F] dark:text-emerald-300 underline'
                                : 'text-gray-800 dark:text-slate-200'
                            } ${day.isCompletedDownstairsKitchen ? 'line-through opacity-60' : ''}`}
                          >
                            {day.downstairsKitchenMemberName}
                          </span>
                        </div>
                      </td>

                      {/* Front of House */}
                      <td className="py-2.5 px-2">
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleZone(day, 'front_house');
                            }}
                            className={`w-4 h-4 rounded-full flex items-center justify-center border shrink-0 cursor-pointer ${
                              day.isCompletedFrontHouse
                                ? 'bg-amber-500 border-amber-500 text-white'
                                : 'border-gray-300 dark:border-slate-600 text-transparent hover:border-amber-400'
                            }`}
                          >
                            <RemixIcon name="ri-check-line" className="text-[10px]" />
                          </button>
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{
                              backgroundColor: memberColorMap.get(day.frontHouseMemberId) || '#d97706',
                            }}
                          />
                          <span
                            className={`font-bold ${
                              filterMemberId === day.frontHouseMemberId
                                ? 'text-amber-700 dark:text-amber-300 underline'
                                : 'text-gray-800 dark:text-slate-200'
                            } ${day.isCompletedFrontHouse ? 'line-through opacity-60' : ''}`}
                          >
                            {day.frontHouseMemberName}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Annual Cleaning Fairness Summary by Team Member */}
        <aside className="w-full lg:w-[28%] bg-white dark:bg-[#0f172a] border border-gray-200/90 dark:border-slate-800 rounded-2xl p-4 md:p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-gray-900 dark:text-slate-100">
              <RemixIcon name="ri-scales-3-line" className="text-base text-[#1A8D5F] dark:text-emerald-400" />
              <span>{isKm ? `សមាមាត្រវេនសម្អាតឆ្នាំ ${year}` : `${year} Fairness Breakdown`}</span>
            </div>
          </div>

          <div className="space-y-3">
            {stats.map((st) => (
              <div
                key={st.member.id}
                onClick={() =>
                  setFilterMemberId(filterMemberId === st.member.id ? null : st.member.id)
                }
                className={`p-3 rounded-xl border transition-all cursor-pointer ${
                  filterMemberId === st.member.id
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-[#1A8D5F]'
                    : 'bg-gray-50/70 dark:bg-slate-800/50 border-gray-100 dark:border-slate-800 hover:border-gray-200 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: st.member.color }}
                    />
                    <span className="text-xs font-extrabold text-gray-900 dark:text-slate-100 truncate">
                      {st.member.name}
                    </span>
                  </div>
                  <span className="text-xs font-extrabold text-[#1A8D5F] dark:text-emerald-400 bg-white dark:bg-slate-900 px-2 py-0.5 rounded-full border border-gray-200/60 dark:border-slate-700">
                    {st.totalCount} {t.days}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-1.5 text-[10px]">
                  <div className="bg-indigo-50/80 dark:bg-indigo-950/40 text-indigo-800 dark:text-indigo-300 px-2 py-1 rounded-lg text-center font-bold">
                    <div className="truncate opacity-80">{t.studyRoom}</div>
                    <div className="text-xs font-black mt-0.5">{st.studyRoomCount}</div>
                  </div>
                  <div className="bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 px-2 py-1 rounded-lg text-center font-bold">
                    <div className="truncate opacity-80">{isKm ? 'ផ្ទះបាយក្រោម' : 'Kitchen'}</div>
                    <div className="text-xs font-black mt-0.5">{st.downstairsKitchenCount}</div>
                  </div>
                  <div className="bg-amber-50/80 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 px-2 py-1 rounded-lg text-center font-bold">
                    <div className="truncate opacity-80">{t.frontHouse}</div>
                    <div className="text-xs font-black mt-0.5">{st.frontHouseCount}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
};
