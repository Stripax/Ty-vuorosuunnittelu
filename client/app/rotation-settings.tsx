"use client";
import { useState } from "react";
import { addDays, weekday, uid, type Department, type Rotation, type Workspace } from "./planner";
import { Field, Modal, formData, text } from "./ui";

function RotationEditor({ state, value, submit }: { state: Workspace; value?: Rotation; submit: (r: Rotation) => void }) {
  const [codes, setCodes] = useState(value?.codes ?? [state.shiftTypes.find(t => !t.isOff && t.start && t.end)?.code ?? ""]);
  function move(index: number, direction: number) { const next = [...codes]; [next[index], next[index + direction]] = [next[index + direction], next[index]]; setCodes(next); }
  return <form onSubmit={e => { const f = formData(e); submit({ id: value?.id ?? uid(), name: text(f, "name"), codes }); }}>
    <Field label="Vuorokierron nimi"><input name="name" required defaultValue={value?.name} placeholder="Esim. Aamu–ilta–yö" /></Field>
    <p>Yksi rivi vastaa yhtä kalenteriviikkoa. Kierto vaihtuu maanantaisin ja alkaa viimeisen rivin jälkeen alusta.</p>
    {codes.map((code, index) => <div className="rotation-step" key={index}><Field label={`Viikko ${index + 1}`}><select value={code} required onChange={e => setCodes(codes.map((c, i) => i === index ? e.target.value : c))}><option value="">Valitse vuoro</option>{state.shiftTypes.filter(t => !t.isOff).map(t => <option value={t.code} key={t.code}>{t.code} · {t.name}{!t.start && " (ei oletusaikoja)"}</option>)}</select></Field><button type="button" className="secondary" disabled={index === 0} onClick={() => move(index, -1)} aria-label={`Siirrä viikko ${index + 1} ylemmäs`}>↑</button><button type="button" className="secondary" disabled={index === codes.length - 1} onClick={() => move(index, 1)} aria-label={`Siirrä viikko ${index + 1} alemmas`}>↓</button><button type="button" className="secondary" disabled={codes.length === 1} onClick={() => setCodes(codes.filter((_, i) => i !== index))} aria-label={`Poista viikko ${index + 1}`}>×</button></div>)}
    <button className="secondary" type="button" disabled={codes.length >= 52} onClick={() => setCodes([...codes, codes[0]])}>+ Lisää viikko kiertoon</button><p className="hint">Automaattisuunnittelu lisää vain vuoroja, joilla on oletuskellonajat. Koodin vaihtaminen tai viikon poistaminen muuttaa tulevaa kiertoa, ei aiempia vuorolistoja.</p>
    <div className="modal-actions"><button className="primary">Ota kierto käyttöön</button></div>
  </form>;
}
function DepartmentRotation({ state, department, update }: { state: Workspace; department: Department; update: (s: Workspace) => void }) {
  const [id, setId] = useState(department.rotationId ?? "");
  const rotation = state.rotations?.find(r => r.id === id);
  const employees = state.employees.filter(e => e.homeDepartmentId === department.id);
  const today = new Date().toLocaleDateString("sv-SE");
  const monday = addDays(today, -weekday(today));
  return <form className="department-shift-form" onSubmit={e => {
    const f = formData(e);
    update({ ...state, departments: state.departments.map(d => d.id === department.id ? { ...d, rotationId: id } : d),
      employees: state.employees.map(employee => employee.homeDepartmentId === department.id && rotation ? { ...employee, rotationStart: text(f, `date-${employee.id}`), rotationOffset: Number(text(f, `offset-${employee.id}`)) } : employee) });
  }}><h3>{department.name}</h3><Field label={`${department.name}: vuorokierto`}><select value={id} onChange={e => setId(e.target.value)}><option value="">Ei kiertoa · henkilöstötavoitteiden mukaan</option>{state.rotations?.map(r => <option key={r.id} value={r.id}>{r.name} · {r.codes.join(" → ")}</option>)}</select></Field>
    {rotation && <><p className="hint">Aloitusviikolla työntekijä käyttää valittua vaihetta. Sama kierto jatkuu listojen yli. Kotiosaston kierto seuraa työntekijää myös toiselle osastolle.</p><div className="table-scroll"><table><thead><tr><th>Työntekijä</th><th>Aloitusmaanantai</th><th>Aloitusvaihe</th></tr></thead><tbody>{employees.map(employee => <tr key={`${employee.id}-${id}`}><th>{employee.name}</th><td><input aria-label={`${employee.name}: aloitusmaanantai`} type="date" name={`date-${employee.id}`} required min="2000-01-03" max="2099-12-28" step="7" defaultValue={employee.rotationStart ?? monday} /></td><td><select aria-label={`${employee.name}: aloitusvaihe`} name={`offset-${employee.id}`} defaultValue={(employee.rotationOffset ?? 0) % rotation.codes.length}>{rotation.codes.map((code, index) => <option value={index} key={index}>Viikko {index + 1}: {code} · {state.shiftTypes.find(t => t.code === code)?.name}</option>)}</select></td></tr>)}</tbody></table></div>{!employees.length && <p className="hint">Lisää työntekijöitä osastolle määrittääksesi aloitusvaiheet.</p>}</>}
    <button className="secondary">Ota osaston kierto ja aloitukset käyttöön</button>
  </form>;
}
export function RotationSettings({ state, update }: { state: Workspace; update: (s: Workspace) => void }) {
  const [editor, setEditor] = useState<{ value?: Rotation } | null>(null);
  return <section className="panel"><div className="panel-heading"><div><h2>Viikoittaiset vuorokierrot</h2><p className="muted">Määritä vuorojen järjestys, osaston kierto ja työntekijöiden aloitusvaiheet.</p></div><button className="secondary" disabled={!state.shiftTypes.some(t => !t.isOff)} onClick={() => setEditor({})}>+ Lisää vuorokierto</button></div>
    <div className="workflow-panel">{!state.rotations?.length && <p>Vuorokiertoja ei ole vielä määritelty.</p>}{state.rotations?.map(r => <article key={r.id} className="workflow-row"><div><strong>{r.name}</strong><p>{r.codes.join(" → ")} → …</p></div><div className="actions"><button className="secondary" onClick={() => setEditor({ value: r })}>Muokkaa kiertoa</button><button className="secondary" disabled={state.departments.some(d => d.rotationId === r.id)} title="Irrota kierto osastoilta ennen poistamista" onClick={() => update({ ...state, rotations: state.rotations?.filter(x => x.id !== r.id) })}>Poista kierto</button></div></article>)}</div>
    {state.departments.map(d => <DepartmentRotation key={`${d.id}-${d.rotationId}-${JSON.stringify(state.rotations)}`} state={state} department={d} update={update} />)}
    {editor && <Modal title={editor.value ? "Muokkaa vuorokiertoa" : "Uusi vuorokierto"} close={() => setEditor(null)}><RotationEditor state={state} value={editor.value} submit={r => {
      update({ ...state, rotations: editor.value ? state.rotations?.map(x => x.id === r.id ? r : x) : [...state.rotations ?? [], r], employees: state.employees.map(e => state.departments.find(d => d.id === e.homeDepartmentId)?.rotationId === r.id ? { ...e, rotationOffset: (e.rotationOffset ?? 0) % r.codes.length } : e) }); setEditor(null);
    }} /></Modal>}
  </section>;
}
