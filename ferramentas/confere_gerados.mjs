// Falha se DATA_AUDIT_TODO.md ou fontes/por-pais.md estiverem desatualizados em relação aos dados.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const at = (p) => fileURLToPath(new URL(p, import.meta.url));
const norm = (p) => readFileSync(at(p), "utf8").replaceAll("\r\n", "\n");
let bad = 0;
for (const [script, file, cmd] of [["generate_audit.mjs", "../DATA_AUDIT_TODO.md", "npm run audit"], ["gera_fontes.mjs", "../fontes/por-pais.md", "npm run fontes"]]) {
  const before = norm(file);
  execFileSync(process.execPath, [at(script)]);
  if (norm(file) !== before) { console.error(`✗ ${file.slice(3)} estava desatualizado. Rode "${cmd}" e envie o resultado.`); bad = 1; }
}
if (!bad) console.log("✓ Arquivos gerados em dia.");
process.exit(bad);
