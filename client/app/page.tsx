"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Field, Modal, formData, number, text } from "./ui";
import { Settings } from "./settings";
import { addDays, assignment, dateLabel, day, demo, formatHours, timeLabel, uid, weekday, weekdays, type Assignment, type Plan, type Report, type Workspace } from "./planner";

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
  const [state, setState] = useState<Workspace | null>(null);
  const [report, setReport] = useState<Report>(emptyReport);
  const [reportState, setReportState] = useState<Workspace | null>(null);
  const [view, setView] = useState("schedule");
  const [tab, setTab] = useState("people");
  const [planId, setPlanId] = useState("");
  const [department, setDepartment] = useState("");
  const [week, setWeek] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [newPlan, setNewPlan] = useState(false);
  const [cell, setCell] = useState<{ employeeId: string; date: string } | null>(null);
  const [editorError, setEditorError] = useState("");
  const editVersion = useRef(0);
  const plan = state?.plans.find(p => p.id === planId) ?? state?.plans[0];
  const fresh = state === reportState;
  function update(next: Workspace) { editVersion.current++; setState(next); setDirty(true); setStatus(""); }
  async function load() {
    if (dirty && !window.confirm("Hylätäänkö tallentamattomat muutokset ja avataan tallennettu tilanne?")) return;
    setError("");
    try { const data = await api<Workspace>("workspace"); setState(data); setPlanId(data.plans[0]?.id ?? ""); setWeek(0); setDirty(false); setStatus("Tallennetut tiedot avattu"); }
    catch (e) { setError((e as Error).message); }
  }
  useEffect(() => {
    const abort = new AbortController();
    api<Workspace>("workspace", "GET", undefined, abort.signal).then(s => { setState(s); setPlanId(s.plans[0]?.id ?? ""); }).catch(e => { if (!abort.signal.aborted) setError(e.message); });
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
  async function save() {
    if (!state) return;
    setSaving(true); setError(""); const revision = editVersion.current;
    try {
      const saved = await api<Workspace>("workspace", "PUT", state);
      setState(current => current ? { ...(editVersion.current === revision ? saved : current), version: saved.version } : saved);
      if (editVersion.current === revision) setDirty(false);
      setStatus("Tallennettu tietokantaan");
    } catch (e) { setError((e as Error).message); }
    finally { setSaving(false); }
  }
  if (!state) return <main className="loading"><div className="brand-mark">V</div><h1>Vuorovahti</h1><p>{error || "Avataan työvuorosuunnittelua…"}</p>{error && <button onClick={load}>Yritä uudelleen</button>}</main>;
  const s = state;
  const days = plan ? Array.from({ length: 7 }, (_, i) => addDays(plan.start, week * 7 + i)) : [];
  const employees = s.employees.filter(e => !department || e.homeDepartmentId === department || plan?.assignments.some(a => a.employeeId === e.id && a.departmentId === department));
  const staffing = report.staffing.filter(x => x.planId === plan?.id && (!department || x.departmentId === department));
  const notices = staffing.filter(x => x.level === "notice").length;
  const warnings = staffing.filter(x => x.level === "warning").length;
  const overlaps = report.overlaps.filter(x => x.planId === plan?.id);
  const hours = report.hours.filter(x => x.planId === plan?.id);
  function changePlan(p: Plan) { update({ ...s, plans: s.plans.map(x => x.id === p.id ? p : x) }); }
  async function addShift(event: FormEvent<HTMLFormElement>) {
    const data = formData(event);
    if (!plan || !cell) return;
    const type = s.shiftTypes.find(t => t.code === text(data, "code"))!;
    const a = assignment(type, cell.date, cell.employeeId, text(data, "department"));
    const candidate = { ...s, plans: s.plans.map(p => p.id === plan.id ? { ...p, assignments: [...p.assignments, a] } : p) };
    setEditorError("");
    try {
      const result = await api<Report>("evaluate", "POST", candidate);
      if (result.errors.length) { setEditorError(result.errors.join(" ")); return; }
      update(candidate); setCell(null);
    } catch (e) { setEditorError((e as Error).message); }
  }
  function shiftChip(a: Assignment) {
    const overlap = overlaps.some(x => x.firstId === a.id || x.secondId === a.id);
    return <span key={a.id} className={`shift-chip code-${a.code} ${a.isOff ? "off" : ""}`}>
      <strong>{a.code}{overlap && <span aria-label="Päällekkäinen varaus"> ⓘ</span>}</strong>
      <span>{s.departments.find(d => d.id === a.departmentId)?.name}</span><small>{timeLabel(a)}</small>
    </span>;
  }
  return <div className="app-shell">
    <aside className="sidebar"><a className="brand" href="/" onClick={e => { e.preventDefault(); setView("schedule"); }}><span className="brand-mark">V</span><span>Vuorovahti<small>Työvuorosuunnittelu</small></span></a>
      <div className="workspace-label">TYÖTILA</div><div className="workspace-name"><span className="workspace-icon">▦</span><span>{s.environment}</span></div>
      <nav aria-label="Päävalikko">{[["schedule", "▦", "Työvuorot"], ["employees", "♙", "Työntekijät"], ["departments", "▤", "Osastot"], ["settings", "⚙", "Asetukset"]].map(([id, icon, label]) => <button key={id} className={view === id ? "active" : ""} onClick={() => setView(id)}><span aria-hidden>{icon}</span>{label}{id === "employees" && <small>{s.employees.length}</small>}</button>)}</nav>
      <div className="sidebar-bottom"><span className="avatar">S</span><div>Suunnittelijan työtila<small>Ensimmäinen testiversio</small></div></div>
    </aside>
    <div className="main-shell"><header className="topbar"><div>{view === "schedule" ? "Työvuorot" : view === "employees" ? "Työntekijät" : view === "departments" ? "Osastot" : "Asetukset"}<span className="muted"> / {view === "schedule" ? "Suunnittelu" : "Perustiedot"}</span></div><span className="test-badge">Testiversio · paikallinen</span></header>
    <main className="content"><div className="page-heading"><div><div className="eyebrow">SUUNNITTELIJAN TYÖPÖYTÄ</div><h1>{view === "schedule" ? "Hyvä vuorolista alkaa tästä." : view === "employees" ? "Työntekijät" : view === "departments" ? "Osastot ja henkilöstötarpeet" : "Työympäristön asetukset"}</h1><p className="muted">{view === "schedule" ? "Suunnittele vuorot ja pidä osastojen henkilöstötilanne ajan tasalla." : "Muokkaa perustietoja ja tallenna muutokset yhteisellä tallennuspainikkeella."}</p></div><div className="actions"><button className="secondary" onClick={load} disabled={saving}>Avaa tallennetut</button><button className="primary" onClick={save} disabled={saving || !dirty || !fresh || report.errors.length > 0}>{saving ? "Tallennetaan…" : "Tallenna muutokset"}</button></div></div>
    <div className="save-status" role="status">{dirty ? <><span className="unsaved-dot" /> Tallentamattomia muutoksia</> : <><span className="saved-dot" /> {status || "Kaikki muutokset tallennettu"}</>}{!fresh && " · Päivitetään laskentaa…"}</div>
    {error && <div role="alert" className="alert error">{error}</div>}
    {fresh && report.errors.length > 0 && <div role="alert" className="alert error"><strong>Tarkista tiedot</strong><ul>{report.errors.map((x, i) => <li key={i}>{x}</li>)}</ul></div>}
    {view !== "schedule" ? <Settings view={view} state={s} update={update} /> : <>
    {!s.departments.length && <section className="welcome"><div><h2>Tervetuloa suunnittelemaan</h2><p>Aloita lisäämällä osastot ja työntekijät, tai kokeile sovellusta esimerkkitiedoilla.</p></div><button className="primary" onClick={() => update(demo(s))}>Lisää esimerkkiosastot ja työntekijät</button></section>}
    <div className="metrics"><article><span>Työntekijöitä</span><strong>{s.employees.length}<small>henkilöä</small></strong></article><article><span>Suunnitellut työtunnit</span><strong>{fresh ? formatHours(hours.reduce((n, x) => n + x.work, 0)) : "–"}<small>tuntia / jakso</small></strong></article><article className={notices ? "notice-card" : ""}><span>Henkilöstöhuomautukset</span><strong>{fresh ? notices : "–"}<small>vuoroa / jakso</small></strong></article><article className={warnings ? "warning-card" : ""}><span>Henkilöstövaroitukset</span><strong>{fresh ? warnings : "–"}<small>vuoroa / jakso</small></strong></article></div>
    <section className="panel schedule-panel"><div className="panel-heading"><div><h2>Työvuorolista <span className="status-pill">Suunnittelu</span></h2><p className="muted">{plan ? `${dateLabel(plan.start, true)} – ${dateLabel(addDays(plan.start, plan.weeks * 7 - 1), true)} · ${plan.weeks} viikkoa` : "Luo ensimmäinen suunnittelujakso."}</p></div><button className="primary" onClick={() => setNewPlan(true)}>+ Uusi lista</button></div>
      {plan ? <><div className="plan-toolbar"><Field label="Suunnittelujakso"><select value={plan.id} onChange={e => { setPlanId(e.target.value); setWeek(0); }}>{s.plans.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field><Field label="Osasto"><select value={department} onChange={e => setDepartment(e.target.value)}><option value="">Kaikki osastot</option>{s.departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select></Field><div className="week-picker"><button className="secondary" disabled={week === 0} onClick={() => setWeek(week - 1)} aria-label="Edellinen viikko">‹</button><span>Viikko {week + 1} / {plan.weeks}<small>{dateLabel(days[0])} – {dateLabel(days[6])}</small></span><button className="secondary" disabled={week >= plan.weeks - 1} onClick={() => setWeek(week + 1)} aria-label="Seuraava viikko">›</button></div></div>
      <div className="tabs" role="tablist" aria-label="Listan näkymä">{[["people", "Työntekijöittäin"], ["staffing", "Henkilöstötilanne"], ["hours", "Tuntiyhteenveto"]].map(([id, label]) => <button role="tab" aria-selected={tab === id} key={id} className={tab === id ? "selected" : ""} onClick={() => setTab(id)}>{label}</button>)}</div>
      {tab === "people" && <div className="table-scroll"><table className="schedule-table"><thead><tr><th className="person-col">Työntekijä <small>{employees.length} henkilöä</small></th>{days.map(d => <th key={d} className={weekday(d) > 4 ? "weekend" : ""}><span>{weekdays[weekday(d)]}</span><strong>{dateLabel(d)}</strong></th>)}</tr></thead><tbody>{employees.map(e => <tr key={e.id}><th><div className="person"><span className="avatar">{e.name.split(" ").map(n => n[0]).slice(0, 2).join("")}</span><div>{e.name}<small>{s.departments.find(d => d.id === e.homeDepartmentId)?.name}</small></div></div></th>{days.map(d => <td key={d} className={weekday(d) > 4 ? "weekend" : ""}><button className="day-cell" aria-label={`${e.name}, ${dateLabel(d, true)}, muokkaa vuoroja`} onClick={() => { setCell({ employeeId: e.id, date: d }); setEditorError(""); }}>{plan.assignments.filter(a => a.employeeId === e.id && day(a) === d && (!department || a.departmentId === department)).map(shiftChip)}<span className="add-cell">+</span></button></td>)}</tr>)}</tbody></table>{employees.length === 0 && <div className="empty">Lisää ensin työntekijöitä Työntekijät-näkymässä.</div>}</div>}
      {tab === "staffing" && <div className="table-scroll"><table className="staffing-table"><thead><tr><th>Osasto / vuoro</th>{days.map(d => <th key={d}>{weekdays[weekday(d)]} {dateLabel(d)}</th>)}</tr></thead><tbody>{s.departments.filter(d => !department || d.id === department).flatMap(d => [...new Set([...d.targets.map(t => t.code), ...plan.assignments.filter(a => !a.isOff && a.departmentId === d.id).map(a => a.code)])].map(code => <tr key={`${d.id}-${code}`}><th>{d.name}<small>{code} · {s.shiftTypes.find(t => t.code === code)?.name}</small></th>{days.map(date => { const x = staffing.find(x => x.departmentId === d.id && x.code === code && x.date === date); return <td key={date}>{fresh && x ? <span className={`staff-count ${x.level}`} title={`Suunniteltu ${x.actual}, tavoite ${x.target}`}><strong>{x.level === "warning" ? "! " : x.level === "notice" ? "ⓘ " : ""}{x.actual} / {x.level === "unconfigured" ? "–" : x.target}</strong><small>{x.level === "unconfigured" ? "Ei tavoitetta" : x.level === "warning" ? "Varoitus" : x.level === "notice" ? "Huomautus" : x.actual < x.target ? "Alle tavoitteen" : "Tavoite täyttyy"}</small></span> : "–"}</td>; })}</tr>))}</tbody></table><p className="table-note">Henkilömäärä / tavoite. Päivämäärän poikkeus ohittaa viikonpäivän ja vuoron perustavoitteen.</p></div>}
      {tab === "hours" && <div className="table-scroll"><table><thead><tr><th>Työntekijä</th><th>Työtunnit</th><th>Hyvitykset</th><th>Yhteensä</th><th>Tavoite</th><th>Erotus</th></tr></thead><tbody>{employees.map(e => { const h = hours.find(x => x.employeeId === e.id); return <tr key={e.id}><th>{e.name}</th>{[h?.work, h?.credit, h?.total, h?.target, h?.difference].map((v, i) => <td key={i}>{fresh && v !== undefined ? `${i === 4 && v > 0 ? "+" : ""}${formatHours(v)} h` : "–"}</td>)}</tr>; })}</tbody></table><p className="table-note">Päällekkäiset tunnit lasketaan kerran. Poissaolojen käsittely ja hyvitykset lisätään seuraavassa toteutusvaiheessa.</p></div>}
      <footer className="legend">{s.shiftTypes.map(t => <span key={t.code}><b className={`legend-code code-${t.code}`}>{t.code}</b>{t.name}{!t.isOff && <small>{t.start}–{t.end}{t.breakMinutes ? ` · tauko ${t.breakMinutes} min` : ""}</small>}</span>)}</footer>
      </> : <div className="empty large"><span className="empty-icon">▦</span><h3>Ensimmäinen vuorolista odottaa</h3><p>Valitse aloituspäivä ja jakson pituus. Vuorot lisätään listan päiväsoluista.</p><button className="primary" onClick={() => setNewPlan(true)}>Luo työvuorolista</button></div>}
    </section>
    {fresh && overlaps.length > 0 && <section className="alert notice"><h3>ⓘ Päällekkäiset osastovaraukset</h3><p>Varaukset saa tallentaa. Henkilö lasketaan kummankin osaston henkilöstöön, tunnit vain kerran.</p><ul>{overlaps.map((x, i) => <li key={i}>{x.message}</li>)}</ul></section>}
    </>}
    </main><footer className="app-footer">Vuorovahti <span>Suunnittelijan testiversio · työntekijän toiminnot seuraavassa vaiheessa</span></footer></div>
    {newPlan && <Modal title="Uusi työvuorolista" close={() => setNewPlan(false)}><form onSubmit={e => { const d = formData(e); const p = { id: uid(), name: text(d, "name"), start: text(d, "start"), weeks: number(d, "weeks"), assignments: [] }; update({ ...s, plans: [...s.plans, p] }); setPlanId(p.id); setWeek(0); setNewPlan(false); }}><Field label="Listan nimi"><input name="name" required autoFocus placeholder="Esim. Joulukuun ensimmäinen jakso" /></Field><div className="form-row"><Field label="Aloituspäivä"><input type="date" name="start" required min="2000-01-01" max="2099-12-31" defaultValue={new Date().toLocaleDateString("sv-SE")} /></Field><Field label="Jakson pituus"><select name="weeks" defaultValue="3">{Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>{i + 1} {i === 0 ? "viikko" : "viikkoa"}</option>)}</select></Field></div><div className="modal-actions"><button type="button" className="secondary" onClick={() => setNewPlan(false)}>Peruuta</button><button className="primary">Luo lista</button></div></form></Modal>}
    {cell && plan && <Modal title={`${s.employees.find(e => e.id === cell.employeeId)?.name} · ${dateLabel(cell.date, true)}`} close={() => setCell(null)}><div className="existing-shifts">{plan.assignments.filter(a => a.employeeId === cell.employeeId && day(a) === cell.date).map(a => <div key={a.id}>{shiftChip(a)}<button className="danger-link" onClick={() => changePlan({ ...plan, assignments: plan.assignments.filter(x => x.id !== a.id) })}>Poista vuoro</button></div>)}</div><form onSubmit={addShift}><Field label="Vuorokoodi"><select name="code">{s.shiftTypes.map(t => <option key={t.code} value={t.code}>{t.code} · {t.name}{!t.isOff && ` (${t.start}–${t.end})`}</option>)}</select></Field><Field label="Osasto"><select name="department" defaultValue={department || s.employees.find(e => e.id === cell.employeeId)?.homeDepartmentId}>{s.departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select></Field><p className="hint">Valittu päivä on listan kohdistuspäivä. Yövuoron todellinen alku voi olla edellisenä päivänä.</p>{editorError && <p role="alert" className="alert error">{editorError}</p>}<div className="modal-actions"><button type="button" className="secondary" onClick={() => setCell(null)}>Sulje</button><button className="primary" disabled={!s.departments.length || !s.shiftTypes.length}>Lisää vuoro</button></div></form></Modal>}
  </div>;
}
