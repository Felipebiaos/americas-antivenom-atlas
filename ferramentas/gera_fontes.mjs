// Gera fontes/por-pais.md a partir de public/data: o que sabemos de cada país e de onde veio.
import { readFileSync, writeFileSync } from "node:fs";
const load = (n) => JSON.parse(readFileSync(new URL(`../public/data/${n}.json`, import.meta.url), "utf8"));
const inst = new Map(load("institutions").map((i) => [i.id, i]));
const A = { producer_exporter: "produz e exporta", producer_partial: "produz, mas não cobre tudo", import_dependent: "depende 100% de importação" };
const B = { domestic: "uso no próprio país", registration: "registro sanitário", documented_supply: "fornecimento documentado" };
const host = (u) => new URL(u).hostname.replace(/^www\./, "");
const all = load("countries"), list = all.filter((c) => c.medically_important_species.length).sort((a, b) => a.name_pt.localeCompare(b.name_pt, "pt"));
const none = all.filter((c) => !c.medically_important_species.length).map((c) => c.name_pt).sort((a, b) => a.localeCompare(b, "pt"));
const block = (c) => {
  const s = c.supplied_by_institution_ids.map((id) => { const i = inst.get(id), l = i.supply_links.find((x) => x.iso3 === c.iso3); return `| ${i.short_name} | ${B[l.basis]} | ${l.year ?? "sem data"} | [${host(l.source_url)}](${l.source_url}) |`; });
  return `## ${c.name_pt}\n\n**Situação:** ${A[c.autonomy_status]}. **Espécies listadas pela OMS:** ${c.medically_important_species.length} (${c.medically_important_genera.map((g) => `*${g}*`).join(", ")}).\n\n${c.epidemiological_note.pt}\n\n${s.length ? `| Quem abastece | Base | Ano | Fonte |\n|---|---|---|---|\n${s.join("\n")}` : "Nenhum fornecedor identificado em fonte pública."}\n\nFontes do registro: ${c.source_urls.map((u, n) => `[${n + 1}](${u})`).join(", ")}.`;
};
writeFileSync(new URL("../fontes/por-pais.md", import.meta.url), `# Fontes por país\n\nGerado por \`npm run fontes\`. Não edite à mão: corrija o JSON em \`public/data/\` e gere de novo.\n\n${list.map(block).join("\n\n")}\n\n## Territórios sem serpentes de importância médica\n\nSem nenhuma espécie atribuída pela OMS: ${none.join(", ")}.\n`);
console.log(`fontes/por-pais.md: ${list.length} países.`);
