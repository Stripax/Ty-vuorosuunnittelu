"use client";
import { useState } from "react";
import { dateLabel, formatHours, timeLabel, day, type Plan, type Report, type Workspace } from "./planner";
import { kindLabel, workflowApi } from "./workflow";
import { Field, Modal } from "./ui";

type AutoResult = { plan: Plan; report: Report; added: number; removed: number; messages: string[];
  wishes: { requestId: string; employeeId: string; kind: string; fulfilled: string[]; unfulfilled: string[]; reason: string }[];
  deviations: { employeeId: string; date: string; expected: string; actual: string; departmentId: string }[];
  weeklyExcesses: { employeeId: string; week: string; hours: number; target: number }[] };
export function AutoPlanDialog({ state, latestVersion, planId, close, apply }: { state: Workspace; latestVersion: number; planId: string; close: () => void; apply: (plan: Plan) => void }) {
  const [replace, setReplace] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<{ base: Workspace; result: AutoResult } | null>(null);
  const plan = state.plans.find(p => p.id === planId);
  const result = preview?.result;
  const stale = preview !== null && (preview.base !== state || preview.base.version < latestVersion);
  const name = (id: string) => state.employees.find(e => e.id === id)?.name ?? id;
  const department = (id: string) => state.departments.find(d => d.id === id)?.name ?? id;
  const shortages = result?.report.staffing.filter(x => x.planId === planId && x.actual < x.target) ?? [];
  return <Modal title="Automaattinen vuorosuunnittelu" close={close} busy={busy}><div className="auto-planner">
    <p><strong>{plan?.name}</strong> · {plan && dateLabel(plan.start, true)}</p><p>Muodosta ehdotus henkilöstötavoitteiden, työpäivien, toiveiden ja vuorokiertojen perusteella. Esikatselu ei tallenna tai julkaise listaa.</p>
    <form className="auto-options" onSubmit={async e => { e.preventDefault(); setBusy(true); setError(""); try { const result = await workflowApi<AutoResult>("auto-plan", "POST", { workspace: state, planId, replaceExisting: replace }); setPreview({ base: state, result }); } catch (e) { setError((e as Error).message); } finally { setBusy(false); } }}>
      <Field label="Suunnittelutapa"><select value={replace ? "replace" : "fill"} disabled={busy} onChange={e => { setReplace(e.target.value === "replace"); setPreview(null); }}><option value="fill">Täydennä vain tyhjät päivät</option><option value="replace">Muodosta koko lista uudelleen</option></select></Field>
      {replace && <p className="alert notice">Uudelleenmuodostus korvaa aiemmat vuorot. Vahvistettuihin poissaoloihin liittyvät taustavuorot sekä hyväksyttyihin vuorotoiveisiin ja vaihtoihin liittyvät vuorot säilytetään. Odottavien vuoromuutosten ja vaihtoehdotusten alkuperäiset vuorot säilyvät käsittelyä varten.</p>}
      <p className="hint">Vain oletuskellonajat sisältävät työvuorokoodit lisätään automaattisesti. Vahvistettuja poissaoloja noudatetaan. Tuntitavoitteen ylitys sallitaan ja näytetään huomautuksena.</p>
      <button className="primary" disabled={busy || !plan}>{busy ? "Muodostetaan ehdotusta…" : "Muodosta esikatselu"}</button>
    </form>
    {error && <p className="alert error" role="alert">{error}</p>}
    {stale && <p className="alert notice" role="alert">Työtilan tiedot ovat muuttuneet esikatselun jälkeen. Muodosta uusi esikatselu ennen käyttöönottoa.</p>}
    {result && <><h3>Ehdotuksen yhteenveto</h3><div className="employee-hours"><div><span>Lisättäviä vuoroja</span><strong>{result.added}</strong></div><div><span>Korvattavia vuoroja</span><strong>{result.removed}</strong></div><div><span>Vajaita vuoroja</span><strong>{shortages.length}</strong></div><div><span>Osin toteutumattomia toiveita</span><strong>{result.wishes.filter(r => r.unfulfilled.length > 0).length}</strong></div></div>
      {result.messages.map((message, i) => <p className="alert notice" key={i}>{message}</p>)}
      <details open={result.wishes.length > 0}><summary>Toiveet ({result.wishes.length}) · suunnittelijan vahvistus tarvitaan</summary><p className="hint">Toiveita ei hyväksytä eikä hylätä automaattisesti. Ota ehdotus käyttöön ja käsittele toiveet Pyynnöt ja ilmoitukset -näkymässä. Myös toteutumaton toive voidaan hyväksyä henkilöstövajeesta huolimatta.</p>{result.wishes.map(r => <article key={r.requestId} className={`alert ${r.unfulfilled.length ? "notice" : ""}`}><strong>{name(r.employeeId)} · {kindLabel(r.kind)} · {r.unfulfilled.length ? "Ei toteudu kokonaan" : "Toteutuu"}</strong><p>{r.reason}</p>{r.fulfilled.length > 0 && <p>Toteutuu: {r.fulfilled.map(d => dateLabel(d)).join(", ")}</p>}{r.unfulfilled.length > 0 && <p>Ei toteudu: {r.unfulfilled.map(d => dateLabel(d)).join(", ")}</p>}</article>)}</details>
      <details><summary>Henkilöstövajeet ({shortages.length})</summary>{shortages.map(x => <p key={`${x.departmentId}-${x.date}-${x.code}`} className={`alert ${x.level === "warning" ? "error" : "notice"}`}><strong>{x.level === "warning" ? "! Varoitus" : "ⓘ Huomautus"}</strong> · {dateLabel(x.date)} · {department(x.departmentId)} · {x.code}: {x.actual} / {x.target} henkilöä</p>)}</details>
      <details><summary>Poikkeamat vuorokierrosta ({result.deviations.length})</summary>{result.deviations.map((x, i) => <p key={i}>{name(x.employeeId)} · {dateLabel(x.date)} · {department(x.departmentId)}: {x.expected} → {x.actual}</p>)}</details>
      <details open={result.weeklyExcesses.length > 0}><summary>Viikkotuntitavoitteen ylitykset ({result.weeklyExcesses.length})</summary>{result.weeklyExcesses.map(x => <p className="alert notice" key={`${x.employeeId}-${x.week}`}>ⓘ {name(x.employeeId)} · viikko alkaen {dateLabel(x.week)}: {formatHours(x.hours)} h / tavoite {formatHours(x.target)} h</p>)}</details>
      <details><summary>Jakson tuntiyhteenveto</summary><div className="table-scroll"><table><thead><tr><th>Työntekijä</th><th>Työ</th><th>Hyvitys</th><th>Yhteensä</th><th>Tavoite</th><th>Erotus</th></tr></thead><tbody>{result.report.hours.filter(h => h.planId === planId).map(h => <tr key={h.employeeId}><th>{name(h.employeeId)}</th>{[h.work, h.credit, h.total, h.target, h.difference].map((v, i) => <td key={i}>{formatHours(v)} h</td>)}</tr>)}</tbody></table></div></details>
      <details><summary>Ehdotetun listan vuorot ({result.plan.assignments.length})</summary><div className="table-scroll"><table><thead><tr><th>Päivä</th><th>Työntekijä</th><th>Osasto</th><th>Vuoro</th><th>Todelliset kellonajat</th></tr></thead><tbody>{[...result.plan.assignments].sort((a, b) => a.start.localeCompare(b.start) || name(a.employeeId).localeCompare(name(b.employeeId), "fi")).map(a => <tr key={a.id}><td>{dateLabel(day(a), true)}</td><td>{name(a.employeeId)}</td><td>{department(a.departmentId)}</td><td>{a.code}</td><td>{timeLabel(a)}</td></tr>)}</tbody></table></div></details>
    </>}
    <div className="modal-actions"><button className="secondary" disabled={busy} onClick={close}>Peruuta</button><button className="primary" disabled={!result || stale || busy} onClick={() => { if (result && !stale) apply(result.plan); }}>Ota ehdotus käyttöön</button></div><p className="hint">Käyttöönotto muuttaa paikallista listaa. Tallenna sen jälkeen muutokset tavalliseen tapaan. Listan nykyinen tila säilyy.</p>
  </div></Modal>;
}
