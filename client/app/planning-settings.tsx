"use client";
import { useState } from "react";
import { RotationSettings } from "./rotation-settings";
import { Field, formData, text } from "./ui";
import { defaultArrangements, type Department, type Workspace } from "./planner";

function AllowedShiftSettings({ state, department, submit }: { state: Workspace; department: Department; submit: (d: Department) => void }) {
  const [all, setAll] = useState(department.allowedShiftCodes == null);
  return <form className="department-shift-form" onSubmit={e => {
    const f = formData(e);
    submit({ ...department, allowedShiftCodes: all ? null : f.getAll("codes").map(String) });
  }}>
    <h3>{department.name}</h3>
    <label className="check-line"><input type="checkbox" checked={all} onChange={e => setAll(e.target.checked)} />Kaikki vuorokoodit</label>
    {!all && <fieldset><legend>Sallitut vuorokoodit</legend><div className="checks">{state.shiftTypes.map(t => <label key={t.code}><input type="checkbox" name="codes" value={t.code} defaultChecked={department.allowedShiftCodes?.includes(t.code) ?? true} />{t.code} · {t.name}</label>)}</div></fieldset>}
    <button className="secondary">Ota osaston vuorovalinnat käyttöön</button>
  </form>;
}
export function PlanningSettings({ state, update }: { state: Workspace; update: (s: Workspace) => void }) {
  const [error, setError] = useState("");
  return <>
    <RotationSettings state={state} update={update} />
    <section className="panel"><div className="panel-heading"><div><h2>Vuorojärjestelyjen vaihtoehdot</h2><p className="muted">Osaston vuorojärjestely valitaan näistä nimistä. Muu on aina mukana.</p></div></div>
      <form className="settings-form" onSubmit={e => {
        const f = formData(e), arrangements = text(f, "arrangements").split(/\r?\n/).map(x => x.trim()).filter(Boolean);
        if (arrangements.some(x => x.toLocaleLowerCase("fi") === "muu") || new Set(arrangements.map(x => x.toLocaleLowerCase("fi"))).size !== arrangements.length) {
          setError("Anna kukin nimi vain kerran. Muu lisätään valikkoon automaattisesti."); return;
        }
        setError(""); update({ ...state, arrangements });
      }}>
        <Field label="Vuorojärjestelyt, yksi nimi riville"><textarea name="arrangements" rows={4} defaultValue={(state.arrangements ?? defaultArrangements).join("\n")} /></Field>
        <p className="hint">Vaihtoehdot kuvaavat toimintaa. Niiden muokkaaminen ei muuta osastojen työpäiviä, sallittuja vuoroja eikä aiempia järjestelyjen nimiä.</p>
        {error && <p className="alert error" role="alert">{error}</p>}
        <button className="secondary">Ota vuorojärjestelyt käyttöön</button>
      </form>
    </section>
    <section className="panel"><div className="panel-heading"><div><h2>Osastojen sallitut vuorot</h2><p className="muted">Valinnat rajaavat uusia vuoronlisäyksiä. Vanhat vuorot ja niiden tavoitteet säilyvät.</p></div></div>
      {!state.departments.length && <p className="empty">Lisää ensin osasto Osastot-näkymässä.</p>}
      {state.departments.map(d => <AllowedShiftSettings key={`${d.id}-${JSON.stringify(d.allowedShiftCodes)}`} state={state} department={d} submit={department => update({ ...state, departments: state.departments.map(x => x.id === department.id ? department : x) })} />)}
    </section>
  </>;
}
