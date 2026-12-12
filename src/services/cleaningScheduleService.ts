import {
  TeamMember,
  CleaningDayAssignment,
  CleaningScheduleMap,
  CleaningMemberStat,
  CleaningRotationMode,
  CleaningZoneId,
} from '../types/schedule';
import {
  INITIAL_MEMBERS,
  getDaysInMonth,
  formatDateKey,
  getEpochDay,
} from './scheduleService';

const CLEANING_STORAGE_KEY = 'our_kitchen_cleaning_v2';

export interface CleaningZoneMeta {
  id: CleaningZoneId;
  nameKh: string;
  nameEn: string;
  icon: string;
  colorClass: string;
  bgClass: string;
  borderClass: string;
  badgeClass: string;
  accentHex: string;
}

export const CLEANING_ZONES: CleaningZoneMeta[] = [
  {
    id: 'study_room',
    nameKh: 'បន្ទប់រៀន',
    nameEn: 'Study Room',
    icon: 'ri-book-open-line',
    colorClass: 'text-indigo-600 dark:text-indigo-400',
    bgClass: 'bg-indigo-50/80 dark:bg-indigo-950/30',
    borderClass: 'border-indigo-200/80 dark:border-indigo-800/50',
    badgeClass: 'bg-indigo-600 dark:bg-indigo-500',
    accentHex: '#4f46e5',
  },
  {
    id: 'downstairs_kitchen',
    nameKh: 'ផ្ទះបាយជាន់ក្រោម',
    nameEn: 'Downstairs Kitchen',
    icon: 'ri-home-4-line',
    colorClass: 'text-[#1A8D5F] dark:text-emerald-400',
    bgClass: 'bg-[#ecf7f1] dark:bg-emerald-950/30',
    borderClass: 'border-[#d6efdf] dark:border-emerald-800/50',
    badgeClass: 'bg-[#1A8D5F] dark:bg-emerald-600',
    accentHex: '#1A8D5F',
  },
  {
    id: 'front_house',
    nameKh: 'មុខផ្ទះ',
    nameEn: 'Front of House',
    icon: 'ri-plant-line',
    colorClass: 'text-amber-600 dark:text-amber-400',
    bgClass: 'bg-amber-50/80 dark:bg-amber-950/30',
    borderClass: 'border-amber-200/80 dark:border-amber-800/50',
    badgeClass: 'bg-amber-500 dark:bg-amber-600',
    accentHex: '#d97706',
  },
];

// Locked static daily rotation mode
export function getStoredCleaningMode(): CleaningRotationMode {
  return 'daily';
}

export function saveCleaningMode(_mode: CleaningRotationMode): void {
  // Locked static schedule
}

export function getStaticCleaningAssignmentForDate(
  year: number,
  month: number,
  day: number
): CleaningDayAssignment {
  const fixedMembers = INITIAL_MEMBERS;
  const n = fixedMembers.length; // 8 members
  const dateKey = formatDateKey(year, month, day);
  const dateObj = new Date(year, month, day, 12, 0, 0);
  const dayOfWeek = dateObj.getDay();

  // Exact static index from calendar epoch date (never random, invariant across reloads)
  const totalDays = getEpochDay(year, month, day);
  const baseIndex = ((totalDays % n) + n) % n;

  const studyMember = fixedMembers[baseIndex % n];
  const kitchenMember = fixedMembers[(baseIndex + 2) % n];
  const frontMember = fixedMembers[(baseIndex + 4) % n];

  return {
    date: dateKey,
    year,
    month,
    day,
    dayOfWeek,
    studyRoomMemberId: studyMember.id,
    studyRoomMemberName: studyMember.name,
    downstairsKitchenMemberId: kitchenMember.id,
    downstairsKitchenMemberName: kitchenMember.name,
    frontHouseMemberId: frontMember.id,
    frontHouseMemberName: frontMember.name,
    isCompletedStudyRoom: false,
    isCompletedDownstairsKitchen: false,
    isCompletedFrontHouse: false,
    notes: '',
    isManualOverride: false,
  };
}

export function generateCleaningYearSchedule(
  year: number,
  _members: TeamMember[] = INITIAL_MEMBERS,
  _mode: CleaningRotationMode = 'daily',
  _seedOffset: number = 0,
  existingSaved: Record<string, Partial<CleaningDayAssignment>> = {}
): CleaningScheduleMap {
  const schedule: CleaningScheduleMap = {};

  for (let month = 0; month < 12; month++) {
    const daysInMonth = getDaysInMonth(year, month);
    for (let day = 1; day <= daysInMonth; day++) {
      const staticDay = getStaticCleaningAssignmentForDate(year, month, day);
      const saved = existingSaved[staticDay.date];
      // Preserve only completion status & notes — NEVER alter assigned member names or dates
      schedule[staticDay.date] = {
        ...staticDay,
        isCompletedStudyRoom: saved?.isCompletedStudyRoom ?? false,
        isCompletedDownstairsKitchen: saved?.isCompletedDownstairsKitchen ?? false,
        isCompletedFrontHouse: saved?.isCompletedFrontHouse ?? false,
        notes: saved?.notes || '',
        isManualOverride: false,
      };
    }
  }

  return schedule;
}

export function getStoredCleaningSchedule(
  year: number,
  _members: TeamMember[] = INITIAL_MEMBERS,
  _mode: CleaningRotationMode = 'daily'
): CleaningScheduleMap {
  let savedMap: Record<string, Partial<CleaningDayAssignment>> = {};
  try {
    const raw = localStorage.getItem(`${CLEANING_STORAGE_KEY}_${year}`);
    if (raw) {
      savedMap = JSON.parse(raw) || {};
    }
  } catch (e) {
    console.error('Failed to load cleaning schedule from storage', e);
  }

  // Always enforce pure static deterministic names & dates
  const generated = generateCleaningYearSchedule(year, INITIAL_MEMBERS, 'daily', 0, savedMap);
  saveCleaningSchedule(year, generated);
  return generated;
}

export function saveCleaningSchedule(year: number, schedule: CleaningScheduleMap): void {
  try {
    localStorage.setItem(`${CLEANING_STORAGE_KEY}_${year}`, JSON.stringify(schedule));
  } catch (e) {
    console.error('Failed to save cleaning schedule to storage', e);
  }
}

export function calculateCleaningStats(
  year: number,
  schedule: CleaningScheduleMap,
  members: TeamMember[] = INITIAL_MEMBERS
): CleaningMemberStat[] {
  const map: Record<string, { study: number; kitchen: number; front: number }> = {};
  members.forEach((m) => {
    map[m.id] = { study: 0, kitchen: 0, front: 0 };
  });

  Object.values(schedule).forEach((day) => {
    if (day.year !== year) return;
    if (map[day.studyRoomMemberId]) map[day.studyRoomMemberId].study++;
    if (map[day.downstairsKitchenMemberId]) map[day.downstairsKitchenMemberId].kitchen++;
    if (map[day.frontHouseMemberId]) map[day.frontHouseMemberId].front++;
  });

  return members.map((member) => {
    const entry = map[member.id] || { study: 0, kitchen: 0, front: 0 };
    return {
      member,
      studyRoomCount: entry.study,
      downstairsKitchenCount: entry.kitchen,
      frontHouseCount: entry.front,
      totalCount: entry.study + entry.kitchen + entry.front,
    };
  });
}

export function exportCleaningScheduleToCSV(year: number, schedule: CleaningScheduleMap): void {
  const rows = [
    [
      'Date',
      'Day of Week',
      'Study Room (បន្ទប់រៀន)',
      'Downstairs Kitchen (ផ្ទះបាយជាន់ក្រោម)',
      'Front of House (មុខផ្ទះ)',
      'Study Room Done',
      'Kitchen Done',
      'Front Done',
      'Notes',
    ],
  ];

  const sortedDates = Object.keys(schedule).sort();
  for (const dateKey of sortedDates) {
    const item = schedule[dateKey];
    if (item.year !== year) continue;

    const weekdayStr = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][item.dayOfWeek];
    rows.push([
      item.date,
      weekdayStr,
      `"${item.studyRoomMemberName}"`,
      `"${item.downstairsKitchenMemberName}"`,
      `"${item.frontHouseMemberName}"`,
      item.isCompletedStudyRoom ? 'Yes' : 'No',
      item.isCompletedDownstairsKitchen ? 'Yes' : 'No',
      item.isCompletedFrontHouse ? 'Yes' : 'No',
      `"${(item.notes || '').replace(/"/g, '""')}"`,
    ]);
  }

  const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + rows.map((e) => e.join(',')).join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `Our_Kitchen_Cleaning_Schedule_${year}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
