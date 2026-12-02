"use client";
import { useState } from "react";
import { Field } from "./ui";
import { allowedShifts, shiftDefaults, type ShiftChoices, type Workspace } from "./planner";

export function ShiftEntry({ state, employeeId, choices, departmentFilter, error, close, add }: {
  state: Workspace; employeeId: string; choices: ShiftChoices; departmentFilter: string; error: string;
  close: () => void; add: (code: string, departmentId: string, start: string, end: string) => Promise<void>;
}) {
  const defaults = shiftDefaults(state, employeeId, choices, departmentFilter);
  const [departmentId, setDepartmentId] = useState(defaults.departmentId);
  const [code, setCode] = useState(defaults.code);
  const [start, setStart] = useState(defaults.start ?? "");
  const [end, setEnd] = useState(defaults.end ?? "");
  const [busy, setBusy] = useState(false);
  const types = allowedShifts(state, departmentId);
  const type = types.find(t => t.code === code);
  const manual = !!type && !type.isOff && !type.start && !type.end;
  return <form onSubmit={async e => { e.preventDefault(); if (!type || busy) return; setBusy(true); try { await add(code, departmentId, start, end); } finally { setBusy(false); } }}>
    <fieldset className="plain-fieldset" disabled={busy}>
      <Field label="Osasto"><select value={departmentId} onChange={e => {
        const id = e.target.value, available = allowedShifts(state, id);
        setDepartmentId(id); setCode(available.some(t => t.code === code) ? code : available[0]?.code ?? "");
      }}>{state.departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select></Field>
      <Field label="Vuorokoodi"><select required value={code} onChange={e => setCode(e.target.value)} disabled={!types.length}>
        {!types.length && <option value="">Ei sallittuja vuorokoodeja</option>}
        {types.map(t => <option key={t.code} value={t.code}>{t.code} · {t.name}{!t.isOff && (t.start && t.end ? ` (${t.start}–${t.end})` : " (ajat annetaan lisättäessä)")}</option>)}
      </select></Field>
      {!types.length && <p className="hint">Osastolle ei ole sallittu vuorokoodeja. Muuta valintoja asetuksista.</p>}
      {manual && <div className="form-row"><Field label="Vuoro alkaa"><input type="time" required value={start} onChange={e => setStart(e.target.value)} /></Field><Field label="Vuoro päättyy"><input type="time" required value={end} onChange={e => setEnd(e.target.value)} /></Field></div>}
      <p className="hint">Valittu päivä on listan kohdistuspäivä. Yövuoron todellinen alku voi olla edellisenä päivänä. Manuaaliset ajat muistetaan työntekijäkohtaisesti.</p>
      {error && <p role="alert" className="alert error">{error}</p>}
      <div className="modal-actions"><button type="button" className="secondary" onClick={close}>Sulje</button><button className="primary" disabled={!type}>{busy ? "Lisätään…" : "Lisää vuoro"}</button></div>
    </fieldset>
  </form>;
}
