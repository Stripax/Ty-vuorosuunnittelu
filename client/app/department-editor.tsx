"use client";
import { useState } from "react";
import { Field, formData, number, text } from "./ui";
import { defaultArrangements, uid, weekdays, type Department, type Workspace } from "./planner";

export function DepartmentEditor({ state, value, submit }: { state: Workspace; value?: Department; submit: (value: Department) => void }) {
  const options = state.arrangements ?? defaultArrangements;
  const initial = value?.arrangement ?? options[0] ?? "Muu";
  const [selected, setSelected] = useState(options.includes(initial) ? initial : "Muu");
  return <form onSubmit={e => {
    const f = formData(e), optional = (key: string) => text(f, key) === "" ? null : number(f, key);
    submit({ ...value, id: value?.id ?? uid(), name: text(f, "name"), description: text(f, "description"), arrangement: selected === "Muu" ? text(f, "custom") : selected,
      workingDays: f.getAll("days").map(Number), notice: optional("notice"), warning: optional("warning"), targets: value?.targets ?? [], allowedShiftCodes: value?.allowedShiftCodes ?? null });
  }}>
    <Field label="Osaston nimi"><input name="name" required autoFocus defaultValue={value?.name} /></Field>
    <Field label="Kuvaus"><textarea name="description" rows={2} defaultValue={value?.description} /></Field>
    <Field label="Vuorojärjestely"><select value={selected} onChange={e => setSelected(e.target.value)}>{options.map(x => <option key={x}>{x}</option>)}<option>Muu</option></select></Field>
    {selected === "Muu" && <Field label="Oman vuorojärjestelyn nimi"><input name="custom" required defaultValue={options.includes(initial) ? "" : initial === "Muu" ? "" : initial} /></Field>}
    <fieldset><legend>Työpäivät</legend><div className="checks">{weekdays.map((x, i) => <label key={x}><input type="checkbox" name="days" value={i + 1} defaultChecked={(value?.workingDays ?? [1, 2, 3, 4, 5]).includes(i + 1)} />{x}</label>)}</div></fieldset>
    <p className="hint">Vuorojärjestelyn nimi kuvaa toimintaa. Työpäivät, henkilöstötavoitteet ja osaston sallitut vuorot määritellään erikseen.</p>
    <div className="form-row"><Field label="Oma huomautusraja (valinnainen)"><input name="notice" type="number" min="1" defaultValue={value?.notice ?? ""} placeholder="Työympäristön oletus" /></Field><Field label="Oma varoitusraja (valinnainen)"><input name="warning" type="number" min="1" defaultValue={value?.warning ?? ""} placeholder="Työympäristön oletus" /></Field></div>
    <div className="modal-actions"><button className="primary">Ota käyttöön</button></div>
  </form>;
}
