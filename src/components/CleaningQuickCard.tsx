import React from 'react';
import { RemixIcon } from './RemixIcon';
import { CleaningDayAssignment, CleaningZoneId, TeamMember } from '../types/schedule';
import { Language, TRANSLATIONS } from '../services/languageService';

interface CleaningQuickCardProps {
  assignment: CleaningDayAssignment | null;
  members: TeamMember[];
  onToggleCompleteZone: (zone: CleaningZoneId) => void;
  onOpenFullCleaning: () => void;
  language: Language;
}

export const CleaningQuickCard: React.FC<CleaningQuickCardProps> = ({
  assignment,
  members,
  onToggleCompleteZone,
  onOpenFullCleaning,
  language,
}) => {
  const t = TRANSLATIONS[language];
  const isKm = language === 'km';

  const getMemberColor = (id: string) => {
    return members.find((m) => m.id === id)?.color || '#1A8D5F';
  };

  if (!assignment) return null;

  const monthShort = t.monthsShort[assignment.month];
  const dateLabel = isKm
    ? `${assignment.day} ${monthShort}`
    : `${monthShort} ${assignment.day}`;

  const zones: {
    id: CleaningZoneId;
    label: string;
    memberId: string;
    memberName: string;
    isDone: boolean;
    icon: string;
    boxBg: string;
    iconBg: string;
    textColor: string;
    checkBg: string;
  }[] = [
    {
      id: 'study_room',
      label: t.studyRoom,
      memberId: assignment.studyRoomMemberId,
      memberName: assignment.studyRoomMemberName,
      isDone: assignment.isCompletedStudyRoom,
      icon: 'ri-book-open-line',
      boxBg: 'bg-indigo-50/70 dark:bg-indigo-950/30 border-indigo-200/60 dark:border-indigo-800/40',
      iconBg: 'bg-indigo-600 dark:bg-indigo-500',
      textColor: 'text-indigo-950 dark:text-indigo-200',
      checkBg: 'bg-indigo-600 border-indigo-600',
    },
    {
      id: 'downstairs_kitchen',
      label: t.downstairsKitchen,
      memberId: assignment.downstairsKitchenMemberId,
      memberName: assignment.downstairsKitchenMemberName,
      isDone: assignment.isCompletedDownstairsKitchen,
      icon: 'ri-home-4-line',
      boxBg: 'bg-[#eaf7ee] dark:bg-emerald-950/30 border-[#d5ecdc]/70 dark:border-emerald-800/40',
      iconBg: 'bg-[#1A8D5F] dark:bg-emerald-600',
      textColor: 'text-[#113e2e] dark:text-emerald-200',
      checkBg: 'bg-[#1A8D5F] border-[#1A8D5F]',
    },
    {
      id: 'front_house',
      label: t.frontHouse,
      memberId: assignment.frontHouseMemberId,
      memberName: assignment.frontHouseMemberName,
      isDone: assignment.isCompletedFrontHouse,
      icon: 'ri-plant-line',
      boxBg: 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200/70 dark:border-amber-800/40',
      iconBg: 'bg-amber-500 dark:bg-amber-600',
      textColor: 'text-amber-950 dark:text-amber-200',
      checkBg: 'bg-amber-500 border-amber-500',
    },
  ];

  return (
    <div className="bg-white dark:bg-[#0f172a] border border-gray-200/90 dark:border-slate-800 rounded-2xl p-3.5 md:p-4 shadow-xs transition-colors">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-1.5 text-sm font-bold text-gray-900 dark:text-slate-100 min-w-0">
          <RemixIcon name="ri-brush-line" className="text-[#1A8D5F] dark:text-emerald-400 text-base shrink-0" />
          <span className="truncate">{t.cleaningShift}</span>
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-[#1A8D5F] dark:text-emerald-300 shrink-0">
            {dateLabel}
          </span>
        </div>

        <button
          onClick={onOpenFullCleaning}
          className="text-[11px] font-bold text-[#1A8D5F] dark:text-emerald-400 hover:underline flex items-center gap-0.5 cursor-pointer shrink-0"
        >
          <span>{isKm ? 'មើលទាំងអស់' : 'Full View'}</span>
          <RemixIcon name="ri-arrow-right-s-line" className="text-sm" />
        </button>
      </div>

      {/* 3 Cleaning Zone Cards */}
      <div className="flex flex-col gap-2">
        {zones.map((z) => (
          <div
            key={z.id}
            className={`rounded-xl p-2.5 flex items-center justify-between border ${z.boxBg}`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`w-7 h-7 rounded-full ${z.iconBg} flex items-center justify-center text-white shrink-0 shadow-xs`}
              >
                <RemixIcon name={z.icon} className="text-sm" />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] text-gray-500 dark:text-slate-400 font-semibold leading-none truncate">
                  {z.label}
                </div>
                <div className={`text-xs font-extrabold ${z.textColor} leading-tight mt-0.5 flex items-center gap-1.5 truncate`}>
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: getMemberColor(z.memberId) }}
                  />
                  <span className="truncate">{z.memberName}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => onToggleCompleteZone(z.id)}
              title={z.isDone ? t.markIncomplete : t.markComplete}
              className={`w-5 h-5 rounded-full flex items-center justify-center border transition-colors cursor-pointer shrink-0 ${
                z.isDone
                  ? `${z.checkBg} text-white`
                  : 'border-gray-300 dark:border-slate-600 hover:border-[#1A8D5F] text-transparent hover:text-gray-300'
              }`}
            >
              <RemixIcon name="ri-check-line" className="text-xs font-bold" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
