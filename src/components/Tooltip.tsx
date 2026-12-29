import { useCallback, useRef, useState, type ReactNode } from "react";

interface Tip { x: number; y: number; body: ReactNode }

/** Um só balão por gráfico, aberto por mouse ou foco. Só reforça: tudo o que mostra também está no texto ou na tabela. */
export function useTooltip() {
  const [tip, setTip] = useState<Tip | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const hide = useCallback(() => setTip(null), []);
  const bind = (body: ReactNode) => ({
    onPointerMove: (e: React.PointerEvent) => { if (e.pointerType !== "touch") setTip({ x: e.clientX, y: e.clientY, body }); },
    onPointerLeave: hide,
    onFocus: (e: React.FocusEvent<HTMLElement>) => { if (!e.currentTarget.matches(":focus-visible")) return; const r = e.currentTarget.getBoundingClientRect(); setTip({ x: r.left + Math.min(r.width / 2, 260), y: r.bottom, body }); },
    onBlur: hide,
  });
  const w = 280, left = tip ? Math.max(8, Math.min(tip.x + 14, window.innerWidth - w - 8)) : 0, below = tip ? tip.y + 16 + (box.current?.offsetHeight ?? 140) < window.innerHeight : true;
  const node = tip && <div ref={box} role="presentation" className="chart-tip" style={{ width: w, left, ...(below ? { top: tip.y + 14 } : { bottom: window.innerHeight - tip.y + 10 }) }}>{tip.body}</div>;
  return { bind, node, hide };
}
