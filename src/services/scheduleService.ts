import { TeamMember, DayAssignment, ScheduleMap, MemberStat } from '../types/schedule';

export const INITIAL_MEMBERS: TeamMember[] = [
  { id: 'm1', name: 'Hong Eng Vathana', color: '#10b981', isSaturdayCookOnly: true },
  { id: 'm2', name: 'Bungching', color: '#3b82f6' },
  { id: 'm3', name: 'ចិន', color: '#f59e0b' },
  { id: 'm4', name: 'ជា', color: '#a855f7' },
  { id: 'm5', name: 'ម៉េត', color: '#06b6d4' },
  { id: 'm6', name: 'អាភ័ក', color: '#f43f5e' },
  { id: 'm7', name: 'Vanda', color: '#6366f1' },
  { id: 'm8', name: 'Soriya', color: '#14b8a6' },
];

const STORAGE_KEY = 'our_kitchen_schedule_v4';
const MEMBERS_STORAGE_KEY = 'our_kitchen_members_v4';

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export const WEEKDAY_SHORT = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
export const WEEKDAY_CALENDAR = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

export function formatDateKey(year: number, month: number, day: number): string {
  const m = String(month + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

export function parseDateKey(key: string): { year: number; month: number; day: number } {
  const [y, m, d] = key.split('-').map(Number);
  return { year: y, month: m - 1, day: d };
}

export function getTodayDateKey(): string {
  const now = new Date();
  return formatDateKey(now.getFullYear(), now.getMonth(), now.getDate());
}

export function isCurrentToday(dateKey: string): boolean {
  return dateKey === getTodayDateKey();
}

export function getEpochDay(year: number, month: number, day: number): number {
  const utcDate = Date.UTC(year, month, day);
  const utcEpoch = Date.UTC(2026, 0, 1); // Fixed anchor: Jan 1, 2026 (Thursday)
  return Math.round((utcDate - utcEpoch) / 86400000);
}

// Team members are locked/static so names cannot be changed or randomized
export function getStoredMembers(): TeamMember[] {
  return INITIAL_MEMBERS;
}

export function saveMembers(_members: TeamMember[]): void {
  // Locked: members are static and cannot be changed
}

export function getStaticAssignmentForDate(
  year: number,
  month: number,
  day: number,
  members: TeamMember[] = INITIAL_MEMBERS
): DayAssignment {
  const fixedMembers = INITIAL_MEMBERS;
  const vathana = fixedMembers.find(m => m.isSaturdayCookOnly) || fixedMembers[0];
  const otherCooks = fixedMembers.filter(m => !m.isSaturdayCookOnly);
  const dateKey = formatDateKey(year, month, day);
  const dateObj = new Date(year, month, day, 12, 0, 0);
  const dayOfWeek = dateObj.getDay(); // 0 = Sunday, 6 = Saturday
  const totalDays = getEpochDay(year, month, day);

  // 1. Cooking Rule (Static by date, never random):
  // Hong Eng Vathana ALWAYS cooks on Saturday forever (dayOfWeek === 6)
  // Sunday - Friday cycle deterministically through the other members by exact date
  let assignedCook: TeamMember;
  if (dayOfWeek === 6) {
    assignedCook = vathana;
  } else {
    const saturdaysBefore = Math.floor((totalDays + 4) / 7);
    const nonSatIndex = totalDays - saturdaysBefore;
    const cookIdx = ((nonSatIndex % otherCooks.length) + otherCooks.length) % otherCooks.length;
    assignedCook = otherCooks[cookIdx];
  }

  // 2. Dishwashing Rule (Static by date, never random, never overlaps with cook):
  const dishBaseIdx = (((totalDays + 3) % fixedMembers.length) + fixedMembers.length) % fixedMembers.length;
  let assignedDish = fixedMembers[dishBaseIdx];
  if (assignedDish.id === assignedCook.id) {
    assignedDish = fixedMembers[(dishBaseIdx + 1) % fixedMembers.length];
  }

  return {
    date: dateKey,
    year,
    month,
    day,
    dayOfWeek,
    cookId: assignedCook.id,
    cookName: assignedCook.name,
    dishId: assignedDish.id,
    dishName: assignedDish.name,
    isCompletedCook: false,
    isCompletedDish: false,
    notes: '',
    isManualOverride: false,
  };
}

export function generateYearSchedule(
  year: number,
  _members: TeamMember[] = INITIAL_MEMBERS,
  existingSaved: Record<string, Partial<DayAssignment>> = {}
): ScheduleMap {
  const schedule: ScheduleMap = {};

  for (let month = 0; month < 12; month++) {
    const daysInMonth = getDaysInMonth(year, month);
    for (let day = 1; day <= daysInMonth; day++) {
      const staticDay = getStaticAssignmentForDate(year, month, day, INITIAL_MEMBERS);
      const saved = existingSaved[staticDay.date];
      // Preserve only completion status / meal / notes — NEVER alter cook/dish names or dates
      schedule[staticDay.date] = {
        ...staticDay,
        mealId: saved?.mealId ?? null,
        mealNameKh: saved?.mealNameKh ?? null,
        estimatedCostKHR: saved?.estimatedCostKHR ?? null,
        isCompletedCook: saved?.isCompletedCook ?? false,
        isCompletedDish: saved?.isCompletedDish ?? false,
        notes: saved?.notes || '',
        isManualOverride: false,
      };
    }
  }

  return schedule;
}

export function getStoredSchedule(year: number, _members: TeamMember[] = INITIAL_MEMBERS): ScheduleMap {
  let savedMap: Record<string, Partial<DayAssignment>> = {};
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY}_${year}`);
    if (raw) {
      savedMap = JSON.parse(raw) || {};
    }
  } catch (e) {
    console.error('Failed to load schedule from storage', e);
  }

  // Always enforce pure static deterministic names & dates
  const generated = generateYearSchedule(year, INITIAL_MEMBERS, savedMap);
  saveSchedule(year, generated);
  return generated;
}

export function saveSchedule(year: number, schedule: ScheduleMap): void {
  try {
    localStorage.setItem(`${STORAGE_KEY}_${year}`, JSON.stringify(schedule));
  } catch (e) {
    console.error('Failed to save schedule to storage', e);
  }
}

export function calculateStats(year: number, schedule: ScheduleMap, members: TeamMember[]): MemberStat[] {
  const statsMap: Record<string, { cookCount: number; dishCount: number }> = {};
  members.forEach(m => {
    statsMap[m.id] = { cookCount: 0, dishCount: 0 };
  });

  const daysInYear = isLeapYear(year) ? 366 : 365;

  Object.values(schedule).forEach(day => {
    if (day.year === year) {
      if (statsMap[day.cookId]) {
        statsMap[day.cookId].cookCount++;
      }
      if (statsMap[day.dishId]) {
        statsMap[day.dishId].dishCount++;
      }
    }
  });

  return members.map(member => {
    const cook = statsMap[member.id]?.cookCount ?? 0;
    const dish = statsMap[member.id]?.dishCount ?? 0;
    return {
      member,
      cookCount: cook,
      dishCount: dish,
      totalCount: cook + dish,
    };
  });
}

export function exportScheduleToCSV(year: number, schedule: ScheduleMap): void {
  const daysInYear = isLeapYear(year) ? 366 : 365;
  const rows = [
    ['Date', 'Day of Week', 'Cooking Assignment', 'Dishwashing Assignment', 'Cook Completed', 'Dish Completed', 'Notes']
  ];

  const sortedDates = Object.keys(schedule).sort();
  for (const dateKey of sortedDates) {
    const item = schedule[dateKey];
    if (item.year !== year) continue;

    const weekdayStr = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][item.dayOfWeek];
    rows.push([
      item.date,
      weekdayStr,
      `"${item.cookName}"`,
      `"${item.dishName}"`,
      item.isCompletedCook ? 'Yes' : 'No',
      item.isCompletedDish ? 'Yes' : 'No',
      `"${(item.notes || '').replace(/"/g, '""')}"`
    ]);
  }

  const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + rows.map(e => e.join(',')).join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `Our_Kitchen_Schedule_${year}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
