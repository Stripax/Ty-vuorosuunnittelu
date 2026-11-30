export type TargetRule = { code: string; target: number; weekday: number | null; date: string | null; notice: number | null; warning: number | null };
export type Department = { id: string; name: string; description: string; arrangement: string; workingDays: number[]; notice: number | null; warning: number | null; targets: TargetRule[] };
export type Employee = { id: string; name: string; homeDepartmentId: string; weeklyHours: number };
export type ShiftType = { code: string; name: string; start: string; end: string; breakMinutes: number; isOff: boolean };
export type Assignment = { id: string; employeeId: string; departmentId: string; code: string; start: string; end: string; breakMinutes: number; isOff: boolean };
export type Plan = { id: string; name: string; start: string; weeks: number; assignments: Assignment[] };
export type Workspace = { version: number; environment: string; thresholdMode: string; notice: number; warning: number; departments: Department[]; employees: Employee[]; shiftTypes: ShiftType[]; plans: Plan[] };
export type Report = { errors: string[]; staffing: { planId: string; departmentId: string; date: string; code: string; actual: number; target: number; level: string }[]; hours: { planId: string; employeeId: string; work: number; credit: number; total: number; target: number; difference: number }[]; overlaps: { planId: string; employeeId: string; firstId: string; secondId: string; message: string }[] };
export const uid = () => crypto.randomUUID();
export const weekdays = ["Ma", "Ti", "Ke", "To", "Pe", "La", "Su"];
export const formatHours = (n: number) => n.toLocaleString("fi-FI", { maximumFractionDigits: 2 });
export function addDays(date: string, n: number) {
  const d = new Date(`${date.slice(0, 10)}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export function dateLabel(date: string, long = false) {
  return new Date(`${date.slice(0, 10)}T12:00:00Z`).toLocaleDateString("fi-FI", { day: "numeric", month: "numeric", ...(long ? { year: "numeric" } : {}), timeZone: "UTC" });
}
export function weekday(date: string) { return (new Date(`${date}T12:00:00Z`).getUTCDay() + 6) % 7; }
export function day(a: Assignment) {
  if (a.isOff || a.start.slice(0, 10) === a.end.slice(0, 10)) return a.start.slice(0, 10);
  const mins = (s: string) => Number(s.slice(11, 13)) * 60 + Number(s.slice(14, 16));
  return 1440 - mins(a.start) > mins(a.end) ? a.start.slice(0, 10) : a.end.slice(0, 10);
}
export function assignment(type: ShiftType, date: string, employeeId: string, departmentId: string): Assignment {
  let startDate = date;
  let endDate = date;
  if (!type.isOff && type.end < type.start) {
    const mins = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3));
    if (1440 - mins(type.start) > mins(type.end)) endDate = addDays(date, 1);
    else startDate = addDays(date, -1);
  }
  return { id: uid(), employeeId, departmentId, code: type.code, start: `${startDate}T${type.isOff ? "00:00" : type.start}:00`, end: `${endDate}T${type.isOff ? "23:59" : type.end}:00`, breakMinutes: type.isOff ? 0 : type.breakMinutes, isOff: type.isOff };
}
export function timeLabel(a: Assignment) {
  if (a.isOff) return "Vapaa";
  const start = `${weekdays[weekday(a.start.slice(0, 10))].toLowerCase()} ${a.start.slice(11, 16)}`;
  const end = `${weekdays[weekday(a.end.slice(0, 10))].toLowerCase()} ${a.end.slice(11, 16)}`;
  return `${start} – ${end}`;
}
export function demo(s: Workspace): Workspace {
  const d1 = uid(), d2 = uid();
  const target = (code: string, count: number): TargetRule => ({ code, target: count, weekday: null, date: null, notice: null, warning: null });
  return { ...s, departments: [
    { id: d1, name: "Kokoonpano", description: "Laitteiden kasaus ja kokoonpano", arrangement: "Kolmivuoro", workingDays: [1, 2, 3, 4, 5], notice: null, warning: null, targets: [target("A", 15), target("B", 15), target("C", 15)] },
    { id: d2, name: "Maalaus", description: "Laitteiden maalaus", arrangement: "Kaksivuoro", workingDays: [1, 2, 3, 4, 5], notice: null, warning: null, targets: [target("A", 6), target("B", 3)] }
  ], employees: ["Aino Laine", "Mikko Virtanen", "Sofia Nieminen", "Elias Korhonen", "Emma Lehtinen", "Oskari Mäkelä"].map((name, i) => ({ id: uid(), name, homeDepartmentId: i < 4 ? d1 : d2, weeklyHours: 37.5 })) };
}
