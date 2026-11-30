"use client";
import { useEffect, useRef, type FormEvent, type ReactNode } from "react";
export function Field({ label, children }: { label: string; children: ReactNode }) { return <label className="field"><span>{label}</span>{children}</label>; }
export function Modal({ title, children, close }: { title: string; children: ReactNode; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = dialog.current; d?.showModal(); return () => d?.close(); }, []);
  return <dialog ref={dialog} onCancel={close} aria-label={title}><header><h2>{title}</h2><button type="button" className="icon-button" onClick={close} aria-label="Sulje">×</button></header>{children}</dialog>;
}
export function formData(event: FormEvent<HTMLFormElement>) { event.preventDefault(); return new FormData(event.currentTarget); }
export function text(data: FormData, name: string) { return String(data.get(name) ?? "").trim(); }
export function number(data: FormData, name: string) { return Number(data.get(name)); }
