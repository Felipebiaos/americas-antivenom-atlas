# Ferramentas

Scripts em Node.js, sem dependências além das do projeto.

| Comando | O que faz |
|---|---|
| `npm run confere` | Tudo abaixo que não precisa de rede. É o que roda em cada pull request |
| `npm run validate` | Tipos, categorias, ISO-3, ligação entre arquivos, duplicatas e fontes |
| `npm run typecheck` | Tipos do site |
| `npm run audit` | Gera `DATA_AUDIT_TODO.md` com os campos vazios e as notas de `audit_manual.md` |
| `npm run fontes` | Gera `fontes/por-pais.md` |
| `npm run check-links` | Testa todas as URLs citadas. Alguns órgãos bloqueiam robôs: 403 não quer dizer link morto |

Sem comando próprio:

- `testa_validador.mjs`: aplica 18 erros de propósito e confirma que o validador reprova todos.
- `confere_gerados.mjs`: falha se um arquivo gerado estiver desatualizado.
- `build_geo.mjs`: refaz a geometria a partir do Natural Earth.
