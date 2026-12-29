import type { Atlas } from "../lib/data";
import { useT } from "../lib/i18n";
import type { AppState } from "../lib/state";
import { I, Icon } from "./ui";

export function SimulationChips({ atlas, state, patch }: { atlas: Atlas; state: AppState; patch: (p: Partial<AppState>) => void }) {
  const { t } = useT();
  return <>{state.off.map((id) => {
    const name = atlas.institution.get(id)!.short_name;
    return <span key={id} className="chip chip-warn">{name}<button type="button" className="-mr-1 ml-1 grid size-5 place-items-center rounded hover:bg-line" aria-label={t("simRestore", { x: name })} onClick={() => patch({ off: state.off.filter((x) => x !== id) })}><Icon d={I.x} size={12} /></button></span>;
  })}</>;
}

export function SimulationPicker({ atlas, state, patch, label }: { atlas: Atlas; state: AppState; patch: (p: Partial<AppState>) => void; label: string }) {
  const { t } = useT();
  const list = atlas.institutions.filter((i) => i.supply_links.length && !state.off.includes(i.id)).sort((a, b) => a.short_name.localeCompare(b.short_name));
  return (
    <select className="field px-2" aria-label={label} value="" onChange={(e) => patch({ off: [...state.off, e.target.value] })}>
      <option value="" disabled>{t("simPick")}</option>
      {list.map((i) => <option key={i.id} value={i.id}>{i.short_name}</option>)}
    </select>
  );
}
