import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { Taxon } from "../lib/data";
import { useT } from "../lib/i18n";
import { I, Icon } from "./ui";

const norm = (s: string) => s.toLowerCase().trim().replace(/\s+/g, " ");
/** "B. asper" e "b asper" também encontram Bothrops asper. */
function match(name: string, q: string) {
  const n = norm(name), abbr = q.match(/^([a-z])\.? (.+)$/);
  return n.includes(q) || (!!abbr && n.startsWith(abbr[1]) && (n.split(" ")[1] ?? "").startsWith(abbr[2]));
}

export function SearchBox({ taxa, value, onChange }: { taxa: Taxon[]; value: string | null; onChange: (t: string | null) => void }) {
  const { t } = useT();
  const id = useId(), input = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(value ?? ""), [open, setOpen] = useState(false), [idx, setIdx] = useState(0);
  useEffect(() => setText(value ?? ""), [value]);
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.key === "/" && !el.closest("input, textarea, select, dialog, [contenteditable]")) { e.preventDefault(); input.current?.focus(); input.current?.select(); }
    };
    addEventListener("keydown", h);
    return () => removeEventListener("keydown", h);
  }, []);
  const q = norm(text);
  const hits = useMemo(() => (!q || q === norm(value ?? "") ? taxa.filter((x) => x.rank === "genus") : taxa.filter((x) => match(x.name, q)).sort((a, b) => Number(norm(b.name).startsWith(q)) - Number(norm(a.name).startsWith(q)))).slice(0, 40), [taxa, q, value]);
  const choose = (name: string) => { onChange(name); setText(name); setOpen(false); input.current?.blur(); };
  useEffect(() => { if (open) document.getElementById(`${id}-${idx}`)?.scrollIntoView({ block: "nearest" }); }, [idx, open, id]);

  return (
    <div className="relative" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) { setOpen(false); setText(value ?? ""); } }}>
      <span className="pointer-events-none absolute inset-y-0 left-3 grid place-items-center text-muted"><Icon d={I.search} size={16} /></span>
      <input ref={input} role="combobox" aria-expanded={open} aria-controls={`${id}-list`} aria-autocomplete="list" aria-activedescendant={open && hits[idx] ? `${id}-${idx}` : undefined}
        aria-label={t("searchPlaceholder")} title={t("searchHint")} placeholder={t("searchPlaceholder")} value={text} autoComplete="off" spellCheck={false}
        className={`field w-full pl-9 pr-9 ${value && text === value ? "italic" : ""}`}
        onFocus={() => { setOpen(true); setIdx(0); }} onChange={(e) => { setText(e.target.value); setOpen(true); setIdx(0); }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setIdx((i) => Math.min(i + 1, hits.length - 1)); }
          else if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => Math.max(i - 1, 0)); }
          else if (e.key === "Enter" && open && hits[idx]) { e.preventDefault(); choose(hits[idx].name); }
          else if (e.key === "Escape") { e.stopPropagation(); setOpen(false); setText(value ?? ""); input.current?.blur(); }
        }} />
      {(value || text) && <button type="button" className="absolute inset-y-0 right-1 my-auto icon-btn !size-7" aria-label={t("clearSearch")} onClick={() => { onChange(null); setText(""); setOpen(false); }}><Icon d={I.x} size={14} /></button>}
      {open && (
        <ul id={`${id}-list`} role="listbox" aria-label={t("species")} className="absolute inset-x-0 top-full z-[1200] mt-1 max-h-72 overflow-auto rounded-lg border border-line bg-panel py-1 shadow-xl">
          {hits.map((h, i) => (
            <li key={h.name} id={`${id}-${i}`} role="option" aria-selected={i === idx} onMouseEnter={() => setIdx(i)} onMouseDown={(e) => { e.preventDefault(); choose(h.name); }}
              className={`flex cursor-pointer items-baseline justify-between gap-3 px-3 py-1.5 text-sm ${i === idx ? "bg-hover" : ""}`}>
              <i>{h.name}</i>{h.rank === "genus" && <span className="text-xs text-muted">{t("genus")}</span>}
            </li>
          ))}
          {!hits.length && <li className="px-3 py-2 text-sm text-muted">{t("noTaxon")}</li>}
        </ul>
      )}
    </div>
  );
}
