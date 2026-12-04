"use client";

import { useEffect, useState } from "react";
import { addDays, dateLabel, day, formatHours, planStatusLabel, timeLabel, weekdays, weekday, type Assignment, type Department, type Employee, type Plan, type Report, type ShiftType, type Workspace } from "./planner";
import { Field, Modal, formData, text } from "./ui";

export type Request = { id: string; employeeId: string; kind: string; startDate: string; endDate: string; code: string; departmentId: string; startTime: string; endTime: string; comment: string; status: string; reason: string; planId: string; assignmentId: string; otherAssignmentId: string; otherEmployeeId: string; targetAbsenceId: string; original?: Assignment; otherOriginal?: Assignment; createdAt: string; updatedAt: string };
export type Absence = { id: string; employeeId: string; kind?: string; startDate: string; endDate: string; active?: boolean };
export type Notice = { id: string; employeeId: string; message: string; read: boolean; createdAt: string };
export type WorkflowData = { requests?: Request[]; absences?: Absence[]; notifications?: Notice[] };
type Portal = { version: number; employee: Employee; employees: Employee[]; departments: Department[]; shiftTypes: ShiftType[]; plans: (Plan & { assignments: (Assignment & { isAbsent?: boolean })[] })[]; absences: Absence[]; ownAbsences: Absence[]; requests: Request[]; notifications: Notice[]; hours: Report["hours"]; staffing: Report["staffing"] };
export type Command = { action: string; requestId?: string; noticeId?: string; reason?: string; planId?: string; request?: Partial<Request> };
export async function workflowApi<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const res = await fetch(`/api/${path}`, { method, headers: { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body), cache: "no-store" });
  const data = await res.json();
  if (!res.ok) throw new Error(data.errors?.join(" ") || data.message || "Toiminto epäonnistui.");
  return data;
}
export const kindLabel = (k: string) => ({ shift: "Vuorotoive", off: "Vapaatoive", leave: "Lomatoive", sick: "Sairausilmoitus", swap: "Vuoronvaihto", cancelAbsence: "Poissaolon peruutus", correctSick: "Sairausilmoituksen korjaus" }[k] ?? k);
const statusLabel = (s: string) => ({ pending: "Odottaa suunnittelijaa", awaitingEmployee: "Odottaa työntekijän suostumusta", approved: "Hyväksytty", acknowledged: "Kuitattu", rejected: "Hylätty", cancelled: "Peruttu" }[s] ?? s);
const waiting = (r: Request) => ["pending", "awaitingEmployee"].includes(r.status);
export function absentAssignment(s: WorkflowData, a: Assignment) {
  return !a.isOff && (s.absences ?? []).some(x => {
    if (x.active === false || x.employeeId !== a.employeeId) return false;
    const from = Date.parse(`${x.startDate}T00:00:00Z`);
    const until = Date.parse(`${addDays(x.endDate, 1)}T${x.kind === "sick" ? "06" : "00"}:00:00Z`);
    const start = Date.parse(`${a.start}Z`), end = Date.parse(`${a.end}Z`);
    const overlap = Math.min(end, until) - Math.max(start, from);
    return x.kind === "sick" ? overlap > 0 : overlap > 0 && overlap * 2 >= end - start;
  });
}
export function Notices({ notices, act }: { notices: Notice[]; act: (c: Command) => Promise<boolean> }) {
  return <section className="panel workflow-panel"><h2>Ilmoitukset <small>({notices.filter(n => !n.read).length} lukematta)</small></h2>{!notices.length && <p className="empty">Ei ilmoituksia.</p>}{[...notices].reverse().map(n => <article className={`workflow-row ${n.read ? "" : "unread"}`} key={n.id}><div><p>{n.message}</p><small className="muted">{new Date(n.createdAt).toLocaleString("fi-FI")}</small></div>{!n.read && <button className="secondary" onClick={() => void act({ action: "read", noticeId: n.id })}>Merkitse luetuksi</button>}</article>)}</section>;
}

export function Requests({ requests, employees, departments, plans, employeeId, planner = false, act, edit }: { requests: Request[]; employees: Employee[]; departments: Department[]; plans: Plan[]; employeeId?: string; planner?: boolean; act: (c: Command) => Promise<boolean>; edit?: (r: Request) => void }) {
  const [filter, setFilter] = useState("pending");
  const [decision, setDecision] = useState<{ r: Request; action: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const list = [...requests].filter(r => filter === "all" || waiting(r)).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const name = (id: string) => employees.find(e => e.id === id)?.name ?? "Poistettu työntekijä";
  const shift = (a?: Assignment) => a ? `${dateLabel(day(a), true)} · ${a.code} · ${timeLabel(a)} · ${departments.find(d => d.id === a.departmentId)?.name ?? ""}` : "Vuoro puuttuu";
  return <section className="panel workflow-panel"><div className="panel-heading"><h2>{planner ? "Pyynnöt ja poissaoloilmoitukset" : "Omat pyynnöt ja vuoronvaihdot"}</h2><Field label="Näytä pyynnöt"><select value={filter} onChange={e => setFilter(e.target.value)}><option value="pending">Odottavat</option><option value="all">Kaikki ja historia</option></select></Field></div>
    {!list.length && <p className="empty">Ei {filter === "pending" ? "odottavia pyyntöjä" : "pyyntöjä"}.</p>}
    {list.map(r => <article className="request-card" key={r.id}><div className="panel-heading"><h3>{kindLabel(r.kind)} · {name(r.employeeId)}</h3><span className="status-pill">{statusLabel(r.status)}</span></div><p>{dateLabel(r.startDate, true)} – {dateLabel(r.endDate, true)}{r.kind === "shift" && r.code && ` · ${r.code}`}{r.departmentId && ` · ${departments.find(d => d.id === r.departmentId)?.name ?? ""}`}{r.startTime && ` · ${r.startTime}–${r.endTime}`}</p>
      {r.kind === "swap" && <p>{name(r.employeeId)}: {shift(r.original)}<br />↔ {name(r.otherEmployeeId)}: {shift(r.otherOriginal)}</p>}
      {r.comment && <p className="request-comment">{r.comment}</p>}{r.reason && <p><strong>Perustelu:</strong> {r.reason}</p>}
      <small className="muted">Päivitetty {new Date(r.updatedAt).toLocaleString("fi-FI")}</small>
      <div className="actions request-actions">{planner && r.status === "pending" && (r.kind === "sick" || r.kind === "correctSick" ? <button className="primary" onClick={() => { setError(""); setDecision({ r, action: "acknowledge" }); }}>Kuittaa sairausilmoitus</button> : <><button className="primary" onClick={() => { setError(""); setDecision({ r, action: "approve" }); }}>Hyväksy</button><button className="secondary" onClick={() => { setError(""); setDecision({ r, action: "reject" }); }}>Hylkää</button></>)}
        {!planner && r.employeeId === employeeId && waiting(r) && <><button className="secondary" onClick={() => edit?.(r)}>Muokkaa</button><button className="secondary" onClick={() => { setError(""); setDecision({ r, action: "withdraw" }); }}>Peru pyyntö</button></>}
        {!planner && r.otherEmployeeId === employeeId && r.status === "awaitingEmployee" && <><button className="primary" onClick={() => { setError(""); setDecision({ r, action: "peerAccept" }); }}>Suostun vaihtoon</button><button className="secondary" onClick={() => { setError(""); setDecision({ r, action: "peerReject" }); }}>Hylkää vaihto</button></>}
      </div></article>)}
    {decision && <Modal title={`${kindLabel(decision.r.kind)}: ${decision.action === "withdraw" ? "peruminen" : decision.action.includes("Reject") || decision.action === "reject" ? "hylkääminen" : "käsittely"}`} close={() => setDecision(null)} busy={busy}><form onSubmit={async e => { const data = formData(e); setBusy(true); setError(""); try { if (await act({ action: decision.action, requestId: decision.r.id, reason: text(data, "reason"), planId: text(data, "planId") })) setDecision(null); else setError("Käsittely ei onnistunut. Tarkista näkymän virheilmoitus."); } finally { setBusy(false); } }}>
      <p>{decision.action === "acknowledge" ? "Kuittaus vahvistaa poissaolon, päivittää henkilöstömäärät ja tuntihyvitykset. Sairausilmoitusta ei voi hylätä." : decision.action === "peerAccept" ? "Suostumuksesi jälkeen vaihto siirtyy suunnittelijan hyväksyttäväksi. Vuorot muuttuvat vasta lopullisen hyväksynnän jälkeen." : decision.action === "withdraw" ? "Perutaanko tämä odottava pyyntö?" : "Muutos tallennetaan vasta hyväksynnän yhteydessä. Henkilöstövaje ei estä hyväksymistä."}</p>
      {decision.r.kind === "shift" && decision.action === "approve" && <Field label="Kohdelista"><select name="planId" defaultValue={decision.r.planId}><option value="">Automaattinen / tuleva lista</option>{plans.filter(p => p.start <= decision.r.endDate && addDays(p.start, p.weeks * 7) > decision.r.startDate).map(p => <option value={p.id} key={p.id}>{p.name}</option>)}</select></Field>}
      {!["withdraw", "peerAccept"].includes(decision.action) && <Field label="Perustelu tai viesti"><textarea name="reason" required={["reject", "peerReject"].includes(decision.action)} maxLength={2000} /></Field>}
      {error && <p role="alert" className="alert error">{error}</p>}<div className="modal-actions"><button type="button" className="secondary" onClick={() => setDecision(null)}>Takaisin</button><button className="primary" disabled={busy}>{busy ? "Tallennetaan…" : "Vahvista"}</button></div>
    </form></Modal>}
  </section>;
}

function RequestForm({ portal: p, initial, close, act }: { portal: Portal; initial: Partial<Request>; close: () => void; act: (c: Command) => Promise<boolean> }) {
  const [kind, setKind] = useState(initial.kind ?? "shift");
  const [department, setDepartment] = useState(initial.departmentId ?? "");
  const [code, setCode] = useState(initial.code ?? p.shiftTypes.find(t => !t.isOff)?.code ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const selected = p.shiftTypes.find(t => t.code === code);
  const types = p.shiftTypes.filter(t => !t.isOff && (p.departments.find(d => d.id === (department || p.employee.homeDepartmentId))?.allowedShiftCodes?.includes(t.code) ?? true));
  const assignments = p.plans.flatMap(plan => plan.assignments).filter(a => !a.isOff && !a.isAbsent);
  const label = (a: Assignment) => `${p.employees.find(e => e.id === a.employeeId)?.name} · ${dateLabel(day(a), true)} · ${a.code} · ${timeLabel(a)} · ${p.departments.find(d => d.id === a.departmentId)?.name}`;
  const today = new Date().toLocaleDateString("sv-SE");
  return <Modal title={initial.id ? "Muokkaa odottavaa pyyntöä" : "Uusi pyyntö tai ilmoitus"} close={close} busy={busy}><form onSubmit={async e => {
    const d = formData(e); setBusy(true); setError("");
    const startDate = text(d, "startDate") || initial.startDate || today;
    try { if (await act({ action: "submit", request: { ...initial, kind, code, departmentId: department, startDate, endDate: text(d, "endDate") || startDate, startTime: text(d, "startTime"), endTime: text(d, "endTime"), comment: text(d, "comment"), assignmentId: text(d, "assignmentId") || initial.assignmentId || "", otherAssignmentId: text(d, "otherAssignmentId") } })) close(); else setError("Pyyntöä ei tallennettu. Tarkista näkymän virheilmoitus."); } finally { setBusy(false); }
  }}>
    <Field label="Pyyntötyyppi"><select value={kind} disabled={!!initial.kind} onChange={e => setKind(e.target.value)}>{["shift", "off", "leave", "sick", "swap", ...(initial.kind === "cancelAbsence" || initial.kind === "correctSick" ? [initial.kind] : [])].map(k => <option key={k} value={k}>{kindLabel(k)}</option>)}</select></Field>
    {kind !== "swap" && <div className="form-row"><Field label="Alkupäivä"><input type="date" name="startDate" required min="2000-01-01" max="2099-12-31" defaultValue={initial.startDate ?? today} readOnly={kind === "cancelAbsence" || !!initial.assignmentId} /></Field><Field label="Loppupäivä"><input type="date" name="endDate" required min="2000-01-01" max="2099-12-31" defaultValue={initial.endDate ?? initial.startDate ?? today} readOnly={kind === "cancelAbsence" || !!initial.assignmentId} /></Field></div>}
    {kind === "shift" && <><Field label="Toivottu osasto"><select value={department} onChange={e => { setDepartment(e.target.value); setCode(""); }}><option value="">Oma kotiosasto</option>{p.departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select></Field><Field label="Toivottu vuoro"><select value={code} required onChange={e => setCode(e.target.value)}><option value="">Valitse vuoro</option>{types.map(t => <option value={t.code} key={t.code}>{t.code} · {t.name}{t.start && ` ${t.start}–${t.end}`}</option>)}</select></Field>{selected && !selected.start && <div className="form-row"><Field label="Alkamisaika"><input type="time" required name="startTime" defaultValue={initial.startTime} /></Field><Field label="Päättymisaika"><input type="time" required name="endTime" defaultValue={initial.endTime} /></Field></div>}<p className="hint">Päivä on vuorolistalle merkitty päivä. Yövuoron todellinen alkamispäivä määräytyy tuntien enemmistön mukaan. Hyväksytty toive korvaa valitun päivän aiemmat vuorot.</p></>}
    {kind === "swap" && <><Field label="Oma vaihdettava vuoro"><select name="assignmentId" required defaultValue={initial.assignmentId}><option value="">Valitse oma vuoro</option>{assignments.filter(a => a.employeeId === p.employee.id).map(a => <option key={a.id} value={a.id}>{label(a)}</option>)}</select></Field><Field label="Toisen työntekijän vuoro"><select name="otherAssignmentId" required defaultValue={initial.otherAssignmentId}><option value="">Valitse vaihdettava vuoro</option>{assignments.filter(a => a.employeeId !== p.employee.id).map(a => <option key={a.id} value={a.id}>{label(a)}</option>)}</select></Field><p className="hint">Vaihto tarvitsee toisen työntekijän suostumuksen ja sen jälkeen suunnittelijan hyväksynnän.</p></>}
    {(kind === "sick" || kind === "correctSick") && <p className="hint">Sairausilmoitus vaikuttaa vasta suunnittelijan kuittauksen jälkeen. Työhön voi palata aikaisintaan sairausjakson jälkeisenä aamuna klo 06.</p>}
    <Field label="Lisätieto (vapaaehtoinen)"><textarea name="comment" maxLength={2000} defaultValue={initial.comment} /></Field><p className="hint">Toiveille ei ole määräaikaa. Muille työntekijöille poissaolon syytä ei näytetä.</p>
    {error && <p className="alert error" role="alert">{error}</p>}<div className="modal-actions"><button type="button" className="secondary" onClick={close}>Peruuta</button><button className="primary" disabled={busy}>{busy ? "Lähetetään…" : "Lähetä"}</button></div>
  </form></Modal>;
}

export function EmployeeView({ employeeId }: { employeeId: string }) {
  const [p, setPortal] = useState<Portal | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [planId, setPlanId] = useState("");
  const [week, setWeek] = useState(0);
  const [tab, setTab] = useState("own");
  const [form, setForm] = useState<Partial<Request> | null>(null);
  async function load() { setError(""); try { setPortal(await workflowApi<Portal>(`portal?employeeId=${encodeURIComponent(employeeId)}`)); } catch (e) { setError((e as Error).message); } }
  useEffect(() => { let active = true; workflowApi<Portal>(`portal?employeeId=${encodeURIComponent(employeeId)}`).then(data => { if (active) { setPortal(data); setError(""); } }).catch(e => { if (active) setError(e.message); }); return () => { active = false; }; }, [employeeId]);
  async function act(c: Command) { if (!p || busy) return false; setBusy(true); setError(""); try { setPortal(await workflowApi<Portal>("workflow", "POST", { ...c, version: p.version, role: "employee", employeeId })); return true; } catch (e) { setError((e as Error).message); return false; } finally { setBusy(false); } }
  if (!p) return <main className="content"><h1>Työntekijän näkymä</h1><p role={error ? "alert" : "status"}>{error || "Ladataan…"}</p>{error && <button onClick={load}>Yritä uudelleen</button>}</main>;
  const plan = p.plans.find(x => x.id === planId) ?? p.plans[0];
  const selectedWeek = plan ? Math.min(week, plan.weeks - 1) : 0;
  const days = plan ? Array.from({ length: 7 }, (_, i) => addDays(plan.start, selectedWeek * 7 + i)) : [];
  const h = p.hours.find(x => x.planId === plan?.id);
  const roster = tab === "own" ? [p.employee] : p.employees.filter(e => tab !== "home" || e.homeDepartmentId === p.employee.homeDepartmentId || plan?.assignments.some(a => a.employeeId === e.id && a.departmentId === p.employee.homeDepartmentId));
  const next = p.plans.flatMap(x => x.assignments).filter(a => a.employeeId === employeeId && !a.isOff && !a.isAbsent && a.end >= new Date().toLocaleDateString("sv-SE")).sort((a, b) => a.start.localeCompare(b.start))[0];
  return <main className="content employee-content"><div className="page-heading"><div><div className="eyebrow">TYÖNTEKIJÄN NÄKYMÄ</div><h1>Hei, {p.employee.name}</h1><p className="muted">{p.departments.find(d => d.id === p.employee.homeDepartmentId)?.name} · viikkotavoite {formatHours(p.employee.weeklyHours)} h</p></div><div className="actions"><button className="secondary" disabled={busy} onClick={load}>Päivitä näkymä</button><button className="primary" onClick={() => setForm({})}>+ Uusi pyyntö tai ilmoitus</button></div></div>
    {error && <div role="alert" className="alert error">{error}</div>}{busy && <p role="status">Tallennetaan…</p>}
    <section className="welcome"><div><h2>Seuraava työvuorosi</h2><p>{next ? `${dateLabel(day(next), true)} · ${next.code} · ${timeLabel(next)} · ${p.departments.find(d => d.id === next.departmentId)?.name}` : "Ei tulevia julkaistuja työvuoroja."}</p></div></section>
    <div className="tabs" role="tablist" aria-label="Työntekijän näkymät">{[["own", "Omat vuorot"], ["home", "Kotiosaston vuorot"], ["all", "Kaikkien osastojen vuorot"], ["requests", "Pyynnöt ja poissaolot"], ["notices", `Ilmoitukset (${p.notifications.filter(n => !n.read).length})`]].map(([id, label]) => <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}>{label}</button>)}</div>
    {["own", "home", "all"].includes(tab) && <section className="panel workflow-panel"><div className="panel-heading"><h2>{tab === "own" ? "Omat vuorot" : tab === "home" ? "Kotiosaston vuorot" : "Kaikkien osastojen vuorot"}</h2>{plan && <span className="status-pill">{planStatusLabel(plan)}</span>}</div>
      {!plan ? <p className="empty">Suunnittelija ei ole vielä julkaissut vuorolistoja. Voit jo lähettää toiveita ja poissaoloilmoituksia.</p> : <><div className="plan-toolbar"><Field label="Julkaistu vuorolista"><select value={plan.id} onChange={e => { setPlanId(e.target.value); setWeek(0); }}>{p.plans.map(x => <option value={x.id} key={x.id}>{x.name} · {planStatusLabel(x)}</option>)}</select></Field><div className="week-picker"><button className="secondary" disabled={selectedWeek === 0} onClick={() => setWeek(selectedWeek - 1)} aria-label="Edellinen viikko">‹</button><span>Viikko {selectedWeek + 1} / {plan.weeks}</span><button className="secondary" disabled={selectedWeek >= plan.weeks - 1} onClick={() => setWeek(selectedWeek + 1)} aria-label="Seuraava viikko">›</button></div></div>
      {tab === "own" && h && <div className="employee-hours">{[["Työtunnit", h.work], ["Hyvitykset", h.credit], ["Yhteensä", h.total], ["Tavoite", h.target], ["Erotus", h.difference]].map(([label, value]) => <div key={label}><span>{label}</span><strong>{formatHours(Number(value))} h</strong></div>)}</div>}
      <div className="table-scroll"><table className="schedule-table"><thead><tr><th>Työntekijä</th>{days.map(d => <th key={d}>{weekdays[weekday(d)]} {dateLabel(d)}</th>)}</tr></thead><tbody>{roster.map(e => <tr key={e.id}><th>{e.name}</th>{days.map(d => {
        const shifts = plan.assignments.filter(a => a.employeeId === e.id && day(a) === d && (tab !== "home" || a.departmentId === p.employee.homeDepartmentId));
        const absent = p.absences.some(a => a.employeeId === e.id && a.startDate <= d && a.endDate >= d) || shifts.some(a => a.isAbsent);
        return <td key={d}>{absent && <span className="shift-chip off"><strong>Poissa</strong></span>}{shifts.filter(a => !a.isAbsent).map(a => <div className={`shift-chip code-${a.code} ${a.isOff ? "off" : ""}`} key={a.id}><strong>{a.code}</strong><span>{p.departments.find(x => x.id === a.departmentId)?.name}</span><small>{timeLabel(a)}</small>{e.id === employeeId && !a.isOff && <button className="text-button" onClick={() => setForm({ kind: "shift", startDate: d, endDate: d, code: a.code, departmentId: a.departmentId, assignmentId: a.id, planId: plan.id, startTime: a.start.slice(11, 16), endTime: a.end.slice(11, 16) })}>Ehdota muutosta</button>}</div>)}{!shifts.length && !absent && <span className="muted">–</span>}</td>;
      })}</tr>)}</tbody></table></div><div className="staffing-summary"><h3>Henkilöstöhuomautukset ja varoitukset</h3>{p.staffing.filter(x => x.planId === plan.id && days.includes(x.date) && ["notice", "warning"].includes(x.level) && (tab !== "home" || x.departmentId === p.employee.homeDepartmentId)).map(x => <p key={`${x.departmentId}-${x.date}-${x.code}`} className={`alert ${x.level === "warning" ? "error" : "notice"}`}><strong>{x.level === "warning" ? "! Varoitus" : "ⓘ Huomautus"}</strong> · {dateLabel(x.date)} · {p.departments.find(d => d.id === x.departmentId)?.name} · {x.code}: {x.actual} / {x.target} henkilöä</p>)}</div><footer className="legend">{p.shiftTypes.map(t => <span key={t.code}><b className={`legend-code code-${t.code} ${t.isOff ? "off" : ""}`}>{t.code}</b> {t.name}</span>)}</footer><p className="hint">Poissaolot näkyvät muille vain Poissa-merkinnällä. Ehdotukset muuttavat listaa vasta suunnittelijan hyväksynnän jälkeen.</p></>}
    </section>}
    {tab === "requests" && <><Requests requests={p.requests} employees={p.employees} departments={p.departments} plans={p.plans} employeeId={employeeId} act={act} edit={setForm} /><section className="panel workflow-panel"><h2>Vahvistetut poissaoloni</h2>{!p.ownAbsences.length && <p>Ei vahvistettuja poissaoloja.</p>}{p.ownAbsences.map(a => <article className="workflow-row" key={a.id}><div><strong>{a.kind === "sick" ? "Sairauspoissaolo" : a.kind === "leave" ? "Loma" : "Vapaapäivä"}</strong><p>{dateLabel(a.startDate, true)} – {dateLabel(a.endDate, true)}</p></div><button className="secondary" disabled={p.requests.some(r => r.targetAbsenceId === a.id && waiting(r))} onClick={() => setForm({ kind: a.kind === "sick" ? "correctSick" : "cancelAbsence", targetAbsenceId: a.id, startDate: a.startDate, endDate: a.endDate })}>{a.kind === "sick" ? "Ilmoita korjaus" : "Pyydä peruutusta"}</button></article>)}</section></>}
    {tab === "notices" && <Notices notices={p.notifications} act={act} />}
    {form && <RequestForm portal={p} initial={form} close={() => setForm(null)} act={act} />}
  </main>;
}

export function PlannerWorkflow({ state, act }: { state: Workspace & WorkflowData; act: (c: Command) => Promise<boolean> }) {
  return <><Requests requests={state.requests ?? []} employees={state.employees} departments={state.departments} plans={state.plans} planner act={act} /><section className="panel workflow-panel"><h2>Vahvistetut poissaolot</h2>{!(state.absences ?? []).some(a => a.active !== false) && <p>Ei vahvistettuja poissaoloja.</p>}{(state.absences ?? []).filter(a => a.active !== false).map(a => <p key={a.id}>{state.employees.find(e => e.id === a.employeeId)?.name} · {a.kind === "sick" ? "Sairauspoissaolo" : a.kind === "leave" ? "Loma" : "Vapaapäivä"} · {dateLabel(a.startDate, true)} – {dateLabel(a.endDate, true)}</p>)}</section><Notices notices={(state.notifications ?? []).filter(n => !n.employeeId)} act={act} /></>;
}
