"use client";
import { useState } from "react";
import { Field, formData, number, text } from "./ui";
import { type ShiftType, type Workspace } from "./planner";

export function ShiftEditor({ state, value, submit }: { state: Workspace; value?: ShiftType; submit: (value: ShiftType) => void }) {
  const [off, setOff] = useState(value?.isOff ?? false);
  const [error, setError] = useState("");
  return <form onSubmit={e => {
    const f = formData(e);
    const type = { code: text(f, "code"), name: text(f, "name"), start: off ? "00:00" : text(f, "start"), end: off ? "23:59" : text(f, "end"), breakMinutes: off ? 0 : number(f, "break"), isOff: off };
    if (!off) {
      if (!!type.start !== !!type.end) { setError("Anna molemmat oletusajat tai jätä molemmat tyhjiksi."); return; }
      if (type.start && type.end) {
        const minutes = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3));
        const duration = (minutes(type.end) - minutes(type.start) + 1440) % 1440;
        if (!duration || type.breakMinutes >= duration) { setError("Vuoron pitää kestää palkatonta taukoa pidempään ja alku- ja loppuajan pitää olla eri."); return; }
      }
    }
    if (!type.name) { setError("Anna vuorolle nimi."); return; }
    submit(type);
  }}>
    <div className="form-row"><Field label="Koodi"><select name="code" defaultValue={value?.code}>{"ABCDEFGHIJKLMNOPQR".split("").filter(x => x === value?.code || !state.shiftTypes.some(t => t.code === x)).map(x => <option key={x}>{x}</option>)}</select></Field><Field label="Nimi"><input required name="name" defaultValue={value?.name} /></Field></div>
    <label className="check-line"><input type="checkbox" checked={off} onChange={e => setOff(e.target.checked)} />Vapaapäivän koodi (ei työtunteja)</label>
    {!off && <><div className="form-row"><Field label="Alkaa (valinnainen)"><input type="time" name="start" defaultValue={value?.start ?? "06:00"} /></Field><Field label="Päättyy (valinnainen)"><input type="time" name="end" defaultValue={value?.end ?? "14:00"} /></Field></div><Field label="Palkaton tauko minuutteina"><input name="break" type="number" min="0" max="1439" required defaultValue={value?.breakMinutes ?? 0} /></Field></>}
    <p className="hint">Jätä molemmat ajat tyhjiksi, jos ne annetaan vuoroa lisättäessä. Yön yli jatkuva vuoro päättyy seuraavana päivänä. Koodikirjaimen vaihto päivittää myös vanhat vuorot ja henkilöstötavoitteet; niiden tallennetut ajat ja tauot säilyvät.</p>
    {error && <p className="alert error" role="alert">{error}</p>}
    <div className="modal-actions"><button className="primary">Ota käyttöön</button></div>
  </form>;
}
