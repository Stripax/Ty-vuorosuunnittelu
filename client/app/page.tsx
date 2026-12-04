"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ShiftEntry } from "./shift-entry";
import { Field, Modal, formData, number, text } from "./ui";
import { Settings } from "./settings";
import { AutoPlanDialog } from "./auto-planner";
import { EmployeeView, PlannerWorkflow, absentAssignment, workflowApi, type Command, type WorkflowData } from "./workflow";
import { addDays, allowedShifts, assignment, dateLabel, day, demo, formatHours, planStatusLabel, readShiftChoices, shiftChoicesKey, sortEmployees, timeLabel, uid, weekday, weekdays, type Assignment, type Plan, type Report, type ShiftChoices, type SortBasis, type SortDirection, type Workspace } from "./planner";

const emptyReport: Report = { errors: [], staffing: [], hours: [], overlaps: [] };
async function api<T>(path: string, method = "GET", state?: Workspace, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`/api/${path}`, { method, headers: { "Content-Type": "application/json" }, body: state ? JSON.stringify(state) : undefined, cache: "no-store", signal });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.errors?.join(" ") || error.message || "Palvelimeen ei saada yhteyttä. Tarkista, että .NET-palvelin on käynnissä portissa 5073.");
  }
  return response.json();
}

export default function Home() {
  const [state, setState] = useState<(Workspace & WorkflowData) | null>(null);
  const [inbox, setInbox] = useState<(WorkflowData & { version: number }) | null>(null);
  const [role, setRole] = useState("planner");
  const [testEmployee, setTestEmployee] = useState("");
  const [report, setReport] = useState<Report>(emptyReport);
  const [reportState, setReportState] = useState<Workspace | null>(null);
  const [view, setView] = useState("schedule");
  const [tab, setTab] = useState("people");
  const [sortBasis, setSortBasis] = useState<SortBasis | "default">("default");
  const [sortDirection, setSortDirection] = useState<Exclude<SortDirection, "default">>("ascending");
  const [sortDay, setSortDay] = useState("");
  const [planId, setPlanId] = useState("");
  const [department, setDepartment] = useState("");
  const [week, setWeek] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [newPlan, setNewPlan] = useState(false);
  const [autoPlan, setAutoPlan] = useState(false);
  const [savedPicker, setSavedPicker] = useState(false);
  const [savedWorkspace, setSavedWorkspace] = useState<Workspace | null>(null);
  const [loadingSaved, setLoadingSaved] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [pendingPlanId, setPendingPlanId] = useState<string | null>(null);
  const [shiftChoices, setShiftChoices] = useState<ShiftChoices>({});
  const [cell, setCell] = useState<{ employeeId: string; date: string } | null>(null);
  const [editorError, setEditorError] = useState("");
  const editVersion = useRef(0);
  const saveInFlight = useRef(false);
  const plan = state?.plans.find(p => p.id === planId) ?? state?.plans[0];
  const fresh = state === reportState;
  function update(next: Workspace) { editVersion.current++; setState(next); setDirty(true); setStatus(""); }
  async function load() {
    setLoadError(""); setError(""); setLoadingSaved(true); setPendingPlanId(null);
    if (state) { setSavedWorkspace(null); setSavedPicker(true); }
    try {
      const data = await api<Workspace>("workspace");
      if (!state) { setState(data); setPlanId(data.plans[0]?.id ?? ""); }
      else setSavedWorkspace(data);
    } catch (e) { setLoadError((e as Error).message); if (!state) setError((e as Error).message); }
    finally { setLoadingSaved(false); }
  }
  function closeSavedPicker() { if (saveInFlight.current || loadingSaved) return; setSavedPicker(false); setPendingPlanId(null); }
  function openPlan(data: Workspace, id: string) {
    if (!data.plans.some(p => p.id === id)) { setLoadError("Valittua listaa ei enää löydy. Sulje valinta ja avaa tallennetut listat uudelleen."); return; }
    editVersion.current++; setState(data); setPlanId(id); setWeek(0); setDepartment(""); setView("schedule");
    setDirty(false); setError(""); setStatus("Valittu lista avattu tietokannasta"); setSavedPicker(false); setPendingPlanId(null);
  }
  async function openSavedPlan(id: string, action: "save" | "discard" | "select" = "select") {
    if (dirty && action === "select") { setPendingPlanId(id); return; }
    setLoadError("");
    if (action === "save") {
      const saved = await save();
      if (saved) openPlan(saved, id);
      return;
    }
    setLoadingSaved(true);
    try { openPlan(await api<Workspace>("workspace"), id); }
    catch (e) { setLoadError((e as Error).message); }
    finally { setLoadingSaved(false); }
  }
  useEffect(() => {
    const abort = new AbortController();
    api<Workspace>("workspace", "GET", undefined, abort.signal).then(s => { setState(s); setPlanId(s.plans[0]?.id ?? ""); try { setShiftChoices(readShiftChoices(window.localStorage)); } catch { /* Storage is optional. */ } }).catch(e => { if (!abort.signal.aborted) setError(e.message); });
    return () => abort.abort();
  }, []);
  useEffect(() => {
    if (!state) return;
    const abort = new AbortController();
    const timer = window.setTimeout(() => {
      api<Report>("evaluate", "POST", state, abort.signal).then(r => { setReport(r); setReportState(state); setError(""); }).catch(e => { if (!abort.signal.aborted) setError(e.message); });
    }, 200);
    return () => { clearTimeout(timer); abort.abort(); };
  }, [state]);
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault(); };
    window.addEventListener("beforeunload", warn); return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  const workspaceVersion = state?.version;
  useEffect(() => {
    if (role !== "planner" || workspaceVersion === undefined || saving) return;
    const abort = new AbortController();
    let fetching = false;
    async function poll() {
      if (fetching || document.visibilityState === "hidden" || saveInFlight.current) return;
      fetching = true;
      const revision = editVersion.current;
      try {
        const latest = await api<Workspace & WorkflowData>("workspace", "GET", undefined, abort.signal);
        if (abort.signal.aborted) return;
        setInbox(current => !current || latest.version > current.version ? { version: latest.version, requests: latest.requests, notifications: latest.notifications } : current);
        // Keep local edits and their original concurrency version. Only a clean
        // workspace can be replaced automatically by a newer server snapshot.
        if (!dirty && revision === editVersion.current && !saveInFlight.current) {
          setState(current => current && current.version === workspaceVersion && latest.version > current.version ? latest : current);
        }
      } catch { /* Retry on the next tick without interrupting ongoing editing. */ }
      finally { fetching = false; }
    }
    const timer = window.setInterval(() => void poll(), 5000);
    const resume = () => { if (document.visibilityState === "visible") void poll(); };
    window.addEventListener("focus", resume);
    document.addEventListener("visibilitychange", resume);
    void poll();
    return () => { abort.abort(); clearInterval(timer); window.removeEventListener("focus", resume); document.removeEventListener("visibilitychange", resume); };
  }, [role, workspaceVersion, dirty, saving]);
  async function save(candidate = state): Promise<Workspace | null> {
    if (!candidate || saveInFlight.current) return null;
    saveInFlight.current = true; setSaving(true); setError(""); const revision = editVersion.current;
    try {
      const saved = await api<Workspace>("workspace", "PUT", candidate);
      setState(current => current ? { ...(editVersion.current === revision ? saved : current), version: saved.version } : saved);
      if (editVersion.current === revision) setDirty(false);
      setStatus("Tallennettu tietokantaan");
      return saved;
    } catch (e) { const message = (e as Error).message; setError(message); setLoadError(message); return null; }
    finally { setSaving(false); saveInFlight.current = false; }
  }
  async function switchRole(next: string) {
    if (dirty && !await save()) return;
    try { const latest = await api<Workspace>("workspace"); setState(latest); setRole(next); setTestEmployee(id => latest.employees.some(e => e.id === id) ? id : latest.employees[0]?.id ?? ""); }
    catch (e) { setError((e as Error).message); }
  }
  async function refreshWorkflow() {
    if (dirty && !await save()) return;
    try { setState(await api<Workspace>("workspace")); setError(""); setStatus("Pyynnöt päivitetty"); } catch (e) { setError((e as Error).message); }
  }
  async function workflowAction(command: Command) {
    if (saving || saveInFlight.current) return false;
    const latest = dirty ? await save() : state;
    if (!latest) return false;
    setSaving(true); setError("");
    try { const next = await workflowApi<Workspace & WorkflowData>("workflow", "POST", { ...command, version: latest.version, role: "planner" }); setState(next); setDirty(false); setStatus("Käsittely tallennettu"); return true; }
    catch (e) { setError((e as Error).message); return false; }
    finally { setSaving(false); }
  }
  if (!state) return <main className="loading"><div className="brand-mark">V</div><h1>Vuorovahti</h1><p>{error || "Avataan työvuorosuunnittelua…"}</p>{error && <button onClick={load}>Yritä uudelleen</button>}</main>;
  const s = state;
  const workflowState = inbox && inbox.version > s.version ? { ...s, requests: inbox.requests, notifications: inbox.notifications } : s;
  const pendingRequests = (workflowState.requests ?? []).filter(r => r.status === "pending").length;
  const unreadNotices = (workflowState.notifications ?? []).filter(n => !n.employeeId && !n.read).length;
  const inboxCount = pendingRequests + unreadNotices;
  const days = plan ? Array.from({ length: 7 }, (_, i) => addDays(plan.start, week * 7 + i)) : [];
  const sortDate = plan && sortDay >= plan.start && sortDay < addDays(plan.start, plan.weeks * 7) ? sortDay : plan?.start ?? "";
  const employees = sortEmployees(s.employees.filter(e => !department || e.homeDepartmentId === department || plan?.assignments.some(a => a.employeeId === e.id && a.departmentId === department)), s, plan, sortDate, sortBasis === "default" ? "name" : sortBasis, sortBasis === "default" ? "default" : sortDirection, department);
  const staffing = report.staffing.filter(x => x.planId === plan?.id && (!department || x.departmentId === department));
  const notices = staffing.filter(x => x.level === "notice").length;
  const warnings = staffing.filter(x => x.level === "warning").length;
  const overlaps = report.overlaps.filter(x => x.planId === plan?.id);
  const hours = report.hours.filter(x => x.planId === plan?.id);
  function changePlan(p: Plan) { update({ ...s, plans: s.plans.map(x => x.id === p.id ? p : x) }); }
  async function changePlanStatus(requested?: Plan["status"]) {
    if (!plan) return;
    const nextStatus: Plan["status"] = requested ?? (plan.status === "ready" ? "inProgress" : "ready");
    const saved = await save({ ...s, plans: s.plans.map(p => p.id === plan.id ? { ...p, status: nextStatus } : p) });
    if (saved) setStatus(nextStatus === "ready" ? "Lista merkitty valmiiksi ja muutokset tallennettu" : "Lista palautettu keskeneräiseksi ja muutokset tallennettu");
  }
  function codeRenamed(oldCode: string, newCode: string) {
    const choices = Object.fromEntries(Object.entries(shiftChoices).map(([id, choice]) => [id, choice.code === oldCode ? { ...choice, code: newCode } : choice]));
    setShiftChoices(choices);
    try { window.localStorage.setItem(shiftChoicesKey, JSON.stringify(choices)); } catch { /* The in-memory choices still work. */ }
  }
  async function addShift(code: string, departmentId: string, start: string, end: string) {
    if (!plan || !cell) return;
    setEditorError("");
    try {
      const type = allowedShifts(s, departmentId).find(t => t.code === code);
      if (!type) { setEditorError("Valitse osastolle sallittu vuorokoodi."); return; }
      const a = assignment(type, cell.date, cell.employeeId, departmentId, { start, end });
      const candidate = { ...s, plans: s.plans.map(p => p.id === plan.id ? { ...p, assignments: [...p.assignments, a] } : p) };
      const result = await api<Report>("evaluate", "POST", candidate);
      if (result.errors.length) { setEditorError(result.errors.join(" ")); return; }
      const nextChoices = { ...shiftChoices, [cell.employeeId]: { ...shiftChoices[cell.employeeId], code: type.code, departmentId: a.departmentId,
        ...(!type.isOff && !type.start && !type.end ? { start, end } : {}) } };
      setShiftChoices(nextChoices);
      update(candidate); setCell(null);
      try { window.localStorage.setItem(shiftChoicesKey, JSON.stringify(nextChoices)); }
      catch { setStatus("Vuoro lisätty. Selain ei sallinut vuorovalintojen muistamista uudelleenavausta varten."); }
    } catch (e) { setEditorError((e as Error).message); }
  }
  function shiftChip(a: Assignment) {
    if (absentAssignment(s, a)) return <span key={a.id} className="shift-chip off"><strong>Poissa</strong><small>{(s.absences ?? []).some(x => x.active !== false && x.employeeId === a.employeeId && x.kind === "sick" && absentAssignment({ absences: [x] }, a)) ? "Sairauspoissaolo" : (s.absences ?? []).some(x => x.kind === "leave" && absentAssignment({ absences: [x] }, a)) ? "Loma" : "Vapaapäivä"}</small></span>;
    const overlap = overlaps.some(x => x.firstId === a.id || x.secondId === a.id);
    return <span key={a.id} className={`shift-chip code-${a.code} ${a.isOff ? "off" : ""}`}>
      <strong>{a.code}{overlap && <span aria-label="Päällekkäinen varaus"> ⓘ</span>}</strong>
      <span>{s.departments.find(d => d.id === a.departmentId)?.name}</span><small>{timeLabel(a)}</small>
    </span>;
  }
  const roleSelector = <div className="test-role-bar"><strong>Testikäyttö</strong><Field label="Rooli"><select value={role} disabled={saving} onChange={e => void switchRole(e.target.value)}><option value="planner">Suunnittelija</option><option value="employee">Työntekijä</option></select></Field>{role === "employee" && <Field label="Työntekijä"><select value={testEmployee} onChange={e => setTestEmployee(e.target.value)}>{s.employees.map(e => <option value={e.id} key={e.id}>{e.name}</option>)}</select></Field>}<small>Valitsin on testausta varten.</small></div>;
  if (role === "employee") return <>{roleSelector}{testEmployee ? <EmployeeView key={testEmployee} employeeId={testEmployee} /> : <main className="content"><h1>Lisää ensin työntekijä suunnittelijan näkymässä.</h1></main>}</>;
  return <><div className="app-shell">
    {savedPicker && <Modal title="Avaa tallennettu vuorolista" close={closeSavedPicker} busy={loadingSaved || saving}>
      <div className="saved-plans-content">
        {loadError && <p className="alert error" role="alert">{loadError}</p>}
        {(loadingSaved || saving) && <p role="status">{saving ? "Tallennetaan muutokset ennen listan avaamista…" : "Haetaan tallennettuja listoja…"}</p>}
        {pendingPlanId ? <>
          <h3>{savedWorkspace?.plans.find(p => p.id === pendingPlanId)?.name}</h3>
          <p>Työtilassa on tallentamattomia muutoksia. Tallenna ne ennen valitun listan avaamista tai hylkää muutokset. Valinta koskee kaikkia työtilan tallentamattomia muutoksia.</p>
          <div className="modal-actions saved-plan-actions">
            <button type="button" className="secondary" disabled={saving || loadingSaved} onClick={closeSavedPicker}>Peruuta</button>
            <button type="button" className="secondary" disabled={saving || loadingSaved} onClick={() => void openSavedPlan(pendingPlanId, "discard")}>Hylkää muutokset ja avaa</button>
            <button type="button" className="primary" disabled={saving || loadingSaved} onClick={() => void openSavedPlan(pendingPlanId, "save")}>Tallenna ja avaa</button>
          </div>
        </> : !loadingSaved && <>
          <p className="hint">Valitse aiemmin tietokantaan tallennettu lista. Tallentamattomat uudet listat eivät näy tässä.</p>
          <div className="saved-plans-list">{savedWorkspace?.plans.map(p => <button type="button" className="saved-plan" key={p.id} disabled={saving || loadingSaved} onClick={() => void openSavedPlan(p.id)}>
            <span><strong>{p.name}</strong><small>{dateLabel(p.start, true)} – {dateLabel(addDays(p.start, p.weeks * 7 - 1), true)} · {p.weeks} viikkoa</small></span>
            <span className={`status-pill ${p.status === "ready" ? "is-ready" : ""}`}>{planStatusLabel(p)}</span>
          </button>)}</div>
          {savedWorkspace?.plans.length === 0 && <p className="empty">Tallennettuja vuorolistoja ei vielä ole. Luo ja tallenna ensin lista.</p>}
          <div className="modal-actions"><button type="button" className="secondary" onClick={closeSavedPicker}>Peruuta</button></div>
        </>}
      </div>
    </Modal>}
    <aside className="sidebar" inert={saving}><Link className="brand" href="/" onClick={e => { e.preventDefault(); setView("schedule"); }}><span className="brand-mark">V</span><span>Vuorovahti<small>Työvuorosuunnittelu</small></span></Link>
      <div className="workspace-label">TYÖTILA</div><div className="workspace-name"><span className="workspace-icon">▦</span><span>{s.environment}</span></div>
      <nav aria-label="Päävalikko">{[["schedule", "▦", "Työvuorot"], ["requests", "☷", "Pyynnöt ja ilmoitukset"], ["employees", "♙", "Työntekijät"], ["departments", "▤", "Osastot"], ["settings", "⚙", "Asetukset"]].map(([id, icon, label]) => <button key={id} className={view === id ? "active" : ""} onClick={() => setView(id)}><span aria-hidden>{icon}</span>{label}{id === "requests" && <small title={`${pendingRequests} käsittelyä odottavaa pyyntöä ja ${unreadNotices} lukematonta ilmoitusta`} aria-label={`${inboxCount} käsittelyä odottavaa pyyntöä ja lukematonta ilmoitusta yhteensä`}>{inboxCount}</small>}{id === "employees" && <small>{s.employees.length}</small>}</button>)}</nav>
      <div className="sidebar-bottom"><span className="avatar">S</span><div>Suunnittelijan työtila<small>Ensimmäinen testiversio</small></div></div>
    </aside>
    <div className="main-shell">{roleSelector}<header className="topbar"><div>{view === "requests" ? "Pyynnöt ja ilmoitukset" : view === "schedule" ? "Työvuorot" : view === "employees" ? "Työntekijät" : view === "departments" ? "Osastot" : "Asetukset"}<span className="muted"> / {view === "schedule" ? "Suunnittelu" : "Perustiedot"}</span></div><span className="test-badge">Testiversio · paikallinen</span></header>
    <main className="content" inert={saving}><div className="page-heading"><div><div className="eyebrow">SUUNNITTELIJAN TYÖPÖYTÄ</div><h1>{view === "requests" ? "Pyynnöt ja ilmoitukset" : view === "schedule" ? "Hyvä vuorolista alkaa tästä." : view === "employees" ? "Työntekijät" : view === "departments" ? "Osastot ja henkilöstötarpeet" : "Työympäristön asetukset"}</h1><p className="muted">{view === "schedule" ? "Suunnittele vuorot ja pidä osastojen henkilöstötilanne ajan tasalla." : view === "requests" ? "Hyväksy toiveet, kuittaa sairausilmoitukset ja seuraa ilmoituksia. Käsittely tallentuu heti." : "Muokkaa perustietoja ja tallenna muutokset yhteisellä tallennuspainikkeella."}</p></div><div className="actions">{view === "requests" && <button className="secondary" disabled={saving} onClick={() => void refreshWorkflow()}>Päivitä pyynnöt</button>}<button className="secondary" onClick={load} disabled={saving}>Avaa tallennetut</button><button className="primary" onClick={() => void save()} disabled={saving || !dirty || !fresh || report.errors.length > 0}>{saving ? "Tallennetaan…" : "Tallenna muutokset"}</button></div></div>
    <div className={`save-status ${dirty ? "is-dirty" : ""}`} role="status" aria-live="polite"><span className={dirty ? "unsaved-dot" : "saved-dot"} aria-hidden="true" /><span>{saving ? "Tallennetaan…" : dirty ? "Tallentamattomia muutoksia" : status || "Kaikki muutokset tallennettu"}{!fresh && !saving && " · Päivitetään laskentaa…"}</span></div>
    {error && <div role="alert" className="alert error">{error}</div>}
    {fresh && report.errors.length > 0 && <div role="alert" className="alert error"><strong>Tarkista tiedot</strong><ul>{report.errors.map((x, i) => <li key={i}>{x}</li>)}</ul></div>}
    {view === "requests" ? <PlannerWorkflow state={workflowState} act={workflowAction} /> : view !== "schedule" ? <Settings view={view} state={s} update={update} codeRenamed={codeRenamed} /> : <>
    {!s.departments.length && <section className="welcome"><div><h2>Tervetuloa suunnittelemaan</h2><p>Aloita lisäämällä osastot ja työntekijät, tai kokeile sovellusta esimerkkitiedoilla.</p></div><button className="primary" onClick={() => update(demo(s))}>Lisää esimerkkiosastot ja työntekijät</button></section>}
    <div className="metrics"><article><span>Työntekijöitä</span><strong>{s.employees.length}<small>henkilöä</small></strong></article><article><span>Suunnitellut työtunnit</span><strong>{fresh ? formatHours(hours.reduce((n, x) => n + x.work, 0)) : "–"}<small>tuntia / jakso</small></strong></article><article className={notices ? "notice-card" : ""}><span>Henkilöstöhuomautukset</span><strong>{fresh ? notices : "–"}<small>vuoroa / jakso</small></strong></article><article className={warnings ? "warning-card" : ""}><span>Henkilöstövaroitukset</span><strong>{fresh ? warnings : "–"}<small>vuoroa / jakso</small></strong></article></div>
    <section className="panel schedule-panel"><div className="panel-heading"><div><h2>Työvuorolista <span className={`status-pill ${plan?.status === "ready" ? "is-ready" : ""}`}>{plan ? planStatusLabel(plan) : "Keskeneräinen"}</span></h2><p className="muted">{plan ? `${dateLabel(plan.start, true)} – ${dateLabel(addDays(plan.start, plan.weeks * 7 - 1), true)} · ${plan.weeks} viikkoa` : "Luo ensimmäinen suunnittelujakso."}</p></div><div className="actions">{plan?.status === "draft" && <button className="secondary" disabled={saving || !fresh || report.errors.length > 0} onClick={() => void changePlanStatus("inProgress")}>Palauta keskeneräiseksi</button>}{plan && plan.status === "inProgress" && <button className="secondary" onClick={() => void changePlanStatus("draft")} disabled={saving || !fresh || report.errors.length > 0}>Julkaise luonnos</button>}{plan && <button className="secondary" onClick={() => void changePlanStatus()} disabled={saving || !fresh || report.errors.length > 0}>{plan.status === "ready" ? "Palauta keskeneräiseksi" : "Merkitse valmiiksi"}</button>}{plan && <button className="secondary" disabled={saving || !fresh || report.errors.length > 0} onClick={() => setAutoPlan(true)}>Suunnittele automaattisesti</button>}<button className="primary" onClick={() => setNewPlan(true)}>+ Uusi lista</button></div></div>
      {plan ? <><div className="plan-toolbar"><Field label="Suunnittelujakso"><select value={plan.id} onChange={e => { setPlanId(e.target.value); setWeek(0); }}>{s.plans.map(p => <option key={p.id} value={p.id}>{p.name} · {planStatusLabel(p)}</option>)}</select></Field><Field label="Osasto"><select value={department} onChange={e => setDepartment(e.target.value)}><option value="">Kaikki osastot</option>{s.departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select></Field><div className="week-picker"><button className="secondary" disabled={week === 0} onClick={() => setWeek(week - 1)} aria-label="Edellinen viikko">‹</button><span>Viikko {week + 1} / {plan.weeks}<small>{dateLabel(days[0])} – {dateLabel(days[6])}</small></span><button className="secondary" disabled={week >= plan.weeks - 1} onClick={() => setWeek(week + 1)} aria-label="Seuraava viikko">›</button></div></div>
      <div className="tabs" role="tablist" aria-label="Listan näkymä">{[["people", "Työntekijöittäin"], ["staffing", "Henkilöstötilanne"], ["hours", "Tuntiyhteenveto"]].map(([id, label]) => <button role="tab" aria-selected={tab === id} key={id} className={tab === id ? "selected" : ""} onClick={() => setTab(id)}>{label}</button>)}</div>
      {tab === "people" && <div className="sorting-toolbar"><Field label="Järjestä rivit"><select value={sortBasis} onChange={e => { setSortBasis(e.target.value as SortBasis | "default"); if (sortBasis === "default") setSortDirection("ascending"); }}><option value="default">Oletusjärjestys</option><option value="name">Työntekijän nimi</option><option value="department">Kotiosasto</option><option value="code">Vuorokoodi</option></select></Field><Field label="Järjestys"><select value={sortDirection} disabled={sortBasis === "default"} onChange={e => setSortDirection(e.target.value as Exclude<SortDirection, "default">)}><option value="ascending">Nouseva</option><option value="descending">Laskeva</option></select></Field>{sortBasis === "code" && <Field label="Vuorokoodin päivä"><input type="date" value={sortDate} min={plan.start} max={addDays(plan.start, plan.weeks * 7 - 1)} onChange={e => setSortDay(e.target.value)} /></Field>}<p className="hint">{sortBasis === "default" ? "Työntekijöiden alkuperäinen lisäysjärjestys. Valitse järjestysperuste järjestääksesi rivit." : sortBasis === "code" ? "Päivän koodit aakkosjärjestyksessä, tyhjät rivit viimeisinä." : "Tasatilanteessa alkuperäinen järjestys säilyy."}</p></div>}
      {tab === "people" && <div className="table-scroll"><table className="schedule-table"><thead><tr><th className="person-col">Työntekijä <small>{employees.length} henkilöä</small></th>{days.map(d => <th key={d} className={weekday(d) > 4 ? "weekend" : ""}><span>{weekdays[weekday(d)]}</span><strong>{dateLabel(d)}</strong></th>)}</tr></thead><tbody>{employees.map(e => <tr key={e.id}><th><div className="person"><span className="avatar">{e.name.split(" ").map(n => n[0]).slice(0, 2).join("")}</span><div>{e.name}<small>{s.departments.find(d => d.id === e.homeDepartmentId)?.name}</small></div></div></th>{days.map(d => <td key={d} className={weekday(d) > 4 ? "weekend" : ""}><button className="day-cell" aria-label={`${e.name}, ${dateLabel(d, true)}, muokkaa vuoroja`} onClick={() => { setCell({ employeeId: e.id, date: d }); setEditorError(""); }}>{plan.assignments.filter(a => a.employeeId === e.id && day(a) === d && (!department || a.departmentId === department)).map(shiftChip)}{!plan.assignments.some(a => a.employeeId === e.id && day(a) === d) && ((s.absences ?? []).some(x => x.active !== false && x.employeeId === e.id && x.startDate <= d && x.endDate >= d) ? <span className="shift-chip off"><strong>Poissa</strong><small>{(s.absences ?? []).find(x => x.active !== false && x.employeeId === e.id && x.startDate <= d && x.endDate >= d)?.kind === "sick" ? "Sairauspoissaolo" : (s.absences ?? []).find(x => x.active !== false && x.employeeId === e.id && x.startDate <= d && x.endDate >= d)?.kind === "leave" ? "Loma" : "Vapaapäivä"}</small></span> : <span className="add-cell" aria-hidden="true">+</span>)}</button></td>)}</tr>)}</tbody></table>{employees.length === 0 && <div className="empty">Lisää ensin työntekijöitä Työntekijät-näkymässä.</div>}</div>}
      {tab === "staffing" && <div className="table-scroll"><table className="staffing-table"><thead><tr><th>Osasto / vuoro</th>{days.map(d => <th key={d}>{weekdays[weekday(d)]} {dateLabel(d)}</th>)}</tr></thead><tbody>{s.departments.filter(d => !department || d.id === department).flatMap(d => [...new Set([...d.targets.map(t => t.code), ...plan.assignments.filter(a => !a.isOff && a.departmentId === d.id).map(a => a.code)])].map(code => <tr key={`${d.id}-${code}`}><th>{d.name}<small>{code} · {s.shiftTypes.find(t => t.code === code)?.name}</small></th>{days.map(date => { const x = staffing.find(x => x.departmentId === d.id && x.code === code && x.date === date); return <td key={date}>{fresh && x ? <span className={`staff-count ${x.level}`} title={`Suunniteltu ${x.actual}, tavoite ${x.target}`}><strong>{x.level === "warning" ? "! " : x.level === "notice" ? "ⓘ " : ""}{x.actual} / {x.level === "unconfigured" ? "–" : x.target}</strong><small>{x.level === "unconfigured" ? "Ei tavoitetta" : x.level === "warning" ? "Varoitus" : x.level === "notice" ? "Huomautus" : x.actual < x.target ? "Alle tavoitteen" : "Tavoite täyttyy"}</small></span> : "–"}</td>; })}</tr>))}</tbody></table><p className="table-note">Henkilömäärä / tavoite. Päivämäärän poikkeus ohittaa viikonpäivän ja vuoron perustavoitteen.</p></div>}
      {tab === "hours" && <div className="table-scroll"><table><thead><tr><th>Työntekijä</th><th>Työtunnit</th><th>Hyvitykset</th><th>Yhteensä</th><th>Tavoite</th><th>Erotus</th></tr></thead><tbody>{employees.map(e => { const h = hours.find(x => x.employeeId === e.id); return <tr key={e.id}><th>{e.name}</th>{[h?.work, h?.credit, h?.total, h?.target, h?.difference].map((v, i) => <td key={i}>{fresh && v !== undefined ? `${i === 4 && v > 0 ? "+" : ""}${formatHours(v)} h` : "–"}</td>)}</tr>; })}</tbody></table><p className="table-note">Päällekkäiset tunnit lasketaan kerran. Loma ja sairauspoissaolo hyvitetään alkuperäisten vuorojen mukaan, ennen suunnittelua ma–pe viikkotavoite / 5. Vapaapäivistä ei hyvitystä.</p></div>}
      <footer className="legend">{s.shiftTypes.map(t => <span key={t.code}><b className={`legend-code code-${t.code} ${t.isOff ? "off" : ""}`}>{t.code}</b>{t.name}{!t.isOff && <small>{t.start && t.end ? `${t.start}–${t.end}` : "Ajat annetaan lisättäessä"}{t.breakMinutes ? ` · tauko ${t.breakMinutes} min` : ""}</small>}</span>)}</footer>
      </> : <div className="empty large"><span className="empty-icon">▦</span><h3>Ensimmäinen vuorolista odottaa</h3><p>Valitse aloituspäivä ja jakson pituus. Vuorot lisätään listan päiväsoluista.</p><button className="primary" onClick={() => setNewPlan(true)}>Luo työvuorolista</button></div>}
    </section>
    {fresh && hours.some(h => h.difference > 0) && <section className="alert notice"><h3>ⓘ Jakson tuntitavoitteen ylitys</h3>{hours.filter(h => h.difference > 0).map(h => <p key={h.employeeId}>{s.employees.find(e => e.id === h.employeeId)?.name}: {formatHours(h.total)} h / tavoite {formatHours(h.target)} h · ylitys {formatHours(h.difference)} h</p>)}</section>}
    {fresh && overlaps.length > 0 && <section className="alert notice"><h3>ⓘ Päällekkäiset osastovaraukset</h3><p>Varaukset saa tallentaa. Henkilö lasketaan kummankin osaston henkilöstöön, tunnit vain kerran.</p><ul>{overlaps.map((x, i) => <li key={i}>{x.message}</li>)}</ul></section>}
    </>}
    </main><footer className="app-footer">Vuorovahti <span>Suunnittelijan ja työntekijän testiversio</span></footer></div>
    {autoPlan && plan && <AutoPlanDialog state={s} latestVersion={Math.max(s.version, inbox?.version ?? s.version)} planId={plan.id} close={() => setAutoPlan(false)} apply={next => { changePlan(next); setAutoPlan(false); setStatus("Automaattinen ehdotus otettu käyttöön. Tallenna muutokset ja vahvista toiveet Pyynnöt ja ilmoitukset -näkymässä."); }} />}
    {newPlan && <Modal title="Uusi työvuorolista" close={() => setNewPlan(false)}><form onSubmit={e => { const d = formData(e); const p = { id: uid(), name: text(d, "name"), start: text(d, "start"), weeks: number(d, "weeks"), status: "inProgress" as const, assignments: [] }; update({ ...s, plans: [...s.plans, p] }); setPlanId(p.id); setWeek(0); setNewPlan(false); }}><Field label="Listan nimi"><input name="name" required autoFocus placeholder="Esim. Joulukuun ensimmäinen jakso" /></Field><div className="form-row"><Field label="Aloituspäivä"><input type="date" name="start" required min="2000-01-01" max="2099-12-31" defaultValue={new Date().toLocaleDateString("sv-SE")} /></Field><Field label="Jakson pituus"><select name="weeks" defaultValue="3">{Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>{i + 1} {i === 0 ? "viikko" : "viikkoa"}</option>)}</select></Field></div><div className="modal-actions"><button type="button" className="secondary" onClick={() => setNewPlan(false)}>Peruuta</button><button className="primary">Luo lista</button></div></form></Modal>}
    {cell && plan && <Modal title={`${s.employees.find(e => e.id === cell.employeeId)?.name} · ${dateLabel(cell.date, true)}`} close={() => setCell(null)}><div className="existing-shifts">{plan.assignments.filter(a => a.employeeId === cell.employeeId && day(a) === cell.date).map(a => <div key={a.id}>{shiftChip(a)}{absentAssignment(s, a) && <p className="hint">Alkuperäinen vuoro: {a.code} · {timeLabel(a)} · {s.departments.find(d => d.id === a.departmentId)?.name}. Säilytetään taustalla.</p>}<button className="danger-link" onClick={() => changePlan({ ...plan, assignments: plan.assignments.filter(x => x.id !== a.id) })}>Poista vuoro</button></div>)}</div><ShiftEntry key={`${cell.employeeId}-${cell.date}`} state={s} employeeId={cell.employeeId} choices={shiftChoices} departmentFilter={department} error={editorError} close={() => setCell(null)} add={addShift} /></Modal>}
  </div></>;
}
