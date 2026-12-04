export type Rotation = { id: string; name: string; codes: string[] };
export type TargetRule = { code: string; target: number; weekday: number | null; date: string | null; notice: number | null; warning: number | null };
export type Department = { id: string; name: string; description: string; arrangement: string; rotationId?: string; workingDays: number[]; notice: number | null; warning: number | null; targets: TargetRule[]; allowedShiftCodes?: string[] | null };
export type Employee = { id: string; name: string; homeDepartmentId: string; weeklyHours: number; rotationStart?: string | null; rotationOffset?: number };
export type ShiftType = { id?: string; code: string; name: string; start: string; end: string; breakMinutes: number; isOff: boolean };
export type Assignment = { id: string; employeeId: string; departmentId: string; code: string; start: string; end: string; breakMinutes: number; isOff: boolean; isAbsent?: boolean };
export type Plan = { id: string; name: string; start: string; weeks: number; status: "inProgress" | "draft" | "ready"; assignments: Assignment[] };
export type Workspace = { version: number; environment: string; thresholdMode: string; notice: number; warning: number; departments: Department[]; employees: Employee[]; shiftTypes: ShiftType[]; plans: Plan[]; arrangements?: string[]; rotations?: Rotation[] };
export type Report = { errors: string[]; staffing: { planId: string; departmentId: string; date: string; code: string; actual: number; target: number; level: string }[]; hours: { planId: string; employeeId: string; work: number; credit: number; total: number; target: number; difference: number }[]; overlaps: { planId: string; employeeId: string; firstId: string; secondId: string; message: string }[] };
export const uid = () => crypto.randomUUID();
export const weekdays = ["Ma", "Ti", "Ke", "To", "Pe", "La", "Su"];
export const formatHours = (n: number) => n.toLocaleString("fi-FI", { maximumFractionDigits: 2 });
export const planStatusLabel = (plan: Pick<Plan, "status">) => plan.status === "ready" ? "Valmis" : plan.status === "draft" ? "Luonnos" : "Keskeneräinen";
export type ShiftChoice = { code: string; departmentId: string; start?: string; end?: string };
export type ShiftChoices = Record<string, ShiftChoice>;
export const shiftChoicesKey = "vuorovahti.employeeShiftChoices.v1";
export function readShiftChoices(storage: Pick<Storage, "getItem">): ShiftChoices {
  try {
    const data: unknown = JSON.parse(storage.getItem(shiftChoicesKey) ?? "{}");
    if (!data || typeof data !== "object" || Array.isArray(data)) return {};
    return Object.fromEntries(Object.entries(data).filter(([, value]) => value && typeof value === "object" && typeof value.code === "string" && typeof value.departmentId === "string"));
  } catch { return {}; }
}
export function shiftDefaults(state: Workspace, employeeId: string, choices: ShiftChoices, departmentFilter = ""): ShiftChoice {
  const remembered = choices[employeeId];
  const home = state.employees.find(e => e.id === employeeId)?.homeDepartmentId;
  const departmentId = state.departments.some(d => d.id === remembered?.departmentId) ? remembered.departmentId
    : state.departments.find(d => d.id === (departmentFilter || home))?.id ?? state.departments[0]?.id ?? "";
  const types = allowedShifts(state, departmentId);
  return { code: types.some(t => t.code === remembered?.code) ? remembered.code : types[0]?.code ?? "", departmentId,
    ...(remembered?.start && remembered?.end ? { start: remembered.start, end: remembered.end } : {}) };
}
export const defaultArrangements = ["Kaksivuoro", "Kolmivuoro", "Viisivuoro"];
export function allowedShifts(state: Workspace, departmentId: string) {
  const department = state.departments.find(d => d.id === departmentId);
  if (!department) return [];
  return state.shiftTypes.filter(t => department.allowedShiftCodes == null || department.allowedShiftCodes.includes(t.code));
}
export function replaceShift(state: Workspace, oldCode: string | undefined, type: ShiftType): Workspace {
  type = { ...type, id: state.shiftTypes.find(t => t.code === oldCode)?.id ?? uid() };
  if (state.shiftTypes.some(t => t.code === type.code && t.code !== oldCode)) throw new Error("Vuorokoodi on jo käytössä.");
  const code = (value: string) => value === oldCode ? type.code : value;
  return { ...state,
    shiftTypes: (oldCode ? state.shiftTypes.map(t => t.code === oldCode ? type : t) : [...state.shiftTypes, type]).sort((a, b) => a.code.localeCompare(b.code)),
    departments: state.departments.map(d => ({ ...d, targets: d.targets.map(t => ({ ...t, code: code(t.code) })), allowedShiftCodes: d.allowedShiftCodes?.map(code) ?? null })),
    rotations: state.rotations?.map(r => ({ ...r, codes: r.codes.map(code) })),
    plans: state.plans.map(p => ({ ...p, assignments: p.assignments.map(a => ({ ...a, code: code(a.code) })) })),
  };
}
export type SortBasis = "name" | "department" | "code";
export type SortDirection = "default" | "ascending" | "descending";
export function sortEmployees(employees: Employee[], state: Workspace, plan: Plan | undefined, date: string, basis: SortBasis, direction: SortDirection, departmentFilter = ""): Employee[] {
  if (direction === "default") return employees;
  const value = (e: Employee) => basis === "name" ? e.name : basis === "department" ? state.departments.find(d => d.id === e.homeDepartmentId)?.name ?? ""
    : [...new Set(plan?.assignments.filter(a => a.employeeId === e.id && day(a) === date && (!departmentFilter || a.departmentId === departmentFilter)).map(a => a.code) ?? [])].sort().join(",");
  return [...employees].sort((a, b) => {
    const av = value(a), bv = value(b);
    if (!av || !bv) return av ? -1 : bv ? 1 : 0;
    return av.localeCompare(bv, "fi", { sensitivity: "base", numeric: true }) * (direction === "ascending" ? 1 : -1);
  });
}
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
export function assignment(type: ShiftType, date: string, employeeId: string, departmentId: string, manual?: { start: string; end: string }): Assignment {
  if (!type.isOff) {
    type = { ...type, start: type.start || manual?.start || "", end: type.end || manual?.end || "" };
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(type.start) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(type.end) || type.start === type.end)
      throw new Error("Anna vuorolle eri alku- ja loppuaika muodossa HH:mm.");
  }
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
