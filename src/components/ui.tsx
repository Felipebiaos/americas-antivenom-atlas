import { useEffect, useRef, type ReactNode } from "react";
import { useT } from "../lib/i18n";
import type { Institution } from "../types/schema";

export const Sp = ({ children }: { children: ReactNode }) => <i className="italic">{children}</i>;

export function Toggle({ on, onClick, children, disabled }: { on: boolean; onClick: () => void; children: ReactNode; disabled?: boolean }) {
  return <button type="button" aria-pressed={on} disabled={disabled} onClick={onClick} className={`toggle ${on ? "toggle-on" : ""}`}>{children}</button>;
}

/** Status com alerta sanitário em destaque, quando houver. */
export function Status({ i }: { i: Institution }) {
  const { t } = useT();
  return <>{t(i.operational_status)}{i.regulatory_alert && <span className="mt-0.5 flex items-center gap-1 font-semibold text-warn"><Icon d={I.alert} size={14} />{t("alert")}</span>}</>;
}

export function PinGlyph({ sector, status }: Pick<Institution, "sector"> & { status: Institution["operational_status"] }) {
  return <span className="grid size-5 shrink-0 place-items-center" aria-hidden><span className={`pin pin-${sector} pin-${status} pin-static`} /></span>;
}

export function ExtLink({ href, children, className = "link" }: { href: string; children: ReactNode; className?: string }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={className}>{children}</a>;
}

export const Icon = ({ d, size = 18 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
);
export const I = {
  x: "M6 6l12 12M18 6L6 18", search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4", moon: "M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z", sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5",
  filter: "M4 6h16M7 12h10M10 18h4", alert: "M12 4l9 16H3zM12 10v4M12 17v.5",
};

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const { t } = useT();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current!; d.showModal(); return () => d.close(); }, []);
  return (
    <dialog ref={ref} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === ref.current) onClose(); }} aria-label={title}
      className={`modal ${wide ? "max-w-5xl" : "max-w-3xl"}`}>
      <div className="flex max-h-[88dvh] flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-line px-5 py-3">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={t("close")}><Icon d={I.x} /></button>
        </header>
        <div className="overflow-auto px-5 py-4">{children}</div>
      </div>
    </dialog>
  );
}
