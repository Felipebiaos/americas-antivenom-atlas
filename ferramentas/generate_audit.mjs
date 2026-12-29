// Gera DATA_AUDIT_TODO.md: campos null (automático) + divergências registradas em ferramentas/audit_manual.md.
import { readFileSync, writeFileSync } from "node:fs";
const load = (n) => JSON.parse(readFileSync(new URL(`../public/data/${n}.json`, import.meta.url), "utf8"));
const inst = load("institutions"), av = load("antivenoms"), ct = load("countries");
const rows = (list, fields, name) => list.map((r) => [name(r), fields.filter((f) => r[f] === null)]).filter(([, f]) => f.length);
const I = rows(inst, ["founded_year", "website_url", "status_evidence_year"], (r) => `${r.name} (\`${r.id}\`)`);
const A = rows(av, ["antibody_format", "presentation", "cold_chain_required", "host_animal", "package_insert_url", "who_profile_url"], (r) => `${r.commercial_name} (\`${r.id}\`)`);
const pools = av.filter((a) => !a.immunizing_pool.length), noSup = ct.filter((c) => c.autonomy_status === "import_dependent" && !c.supplied_by_institution_ids.length);
const nulls = [...I, ...A].reduce((n, [, f]) => n + f.length, 0);
const list = (r) => r.map(([n, f]) => `- [ ] ${n}: ${f.map((x) => `\`${x}\``).join(", ")}`).join("\n");
writeFileSync(new URL("../DATA_AUDIT_TODO.md", import.meta.url), `# Auditoria de dados pendente

Gerado por \`npm run audit\`. Para mudar as notas manuais, edite \`ferramentas/audit_manual.md\`.

**${nulls} campos \`null\`**, ${pools.length} pool(s) de imunização sem fonte e ${noSup.length} países dependentes sem fornecedor identificado (${noSup.map((c) => c.name_pt).join(", ")}).

${readFileSync(new URL("audit_manual.md", import.meta.url), "utf8").trim()}

## Campos \`null\` em institutions.json

${list(I)}

## Campos \`null\` em antivenoms.json

\`who_profile_url: null\` significa que o produto não foi localizado na base da OMS ou que o registro da OMS diverge do que adotamos.

${list(A)}

## Pool de imunização não confirmado

${pools.map((a) => `- [ ] ${a.commercial_name} (\`${a.id}\`)`).join("\n")}
`);
console.log(`DATA_AUDIT_TODO.md: ${nulls} campos null listados.`);
