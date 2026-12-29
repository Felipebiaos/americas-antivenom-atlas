# Regras para agentes

Vale para qualquer modelo. Leia também [CONTRIBUTING.md](CONTRIBUTING.md) e [metodos/](metodos/).

## Dados

- Nunca invente data, URL, espécie, fornecedor ou número. Sem fonte lida, o campo é `null` e entra em `ferramentas/audit_manual.md`.
- `public/data/` é a fonte da verdade. Nenhum dado biológico ou geográfico fica escrito em componente React.
- `DATA_AUDIT_TODO.md` e `fontes/por-pais.md` são gerados. Não edite à mão.
- Rota nova em `supply_links`: preencha `antivenom_ids` com os soros que a fonte nomeia, ou `null`.
- "Não citada" é diferente de "não coberta". Não transforme falta de informação em conclusão.

## Código

- Todo texto da interface tem português e inglês em `src/lib/i18n.tsx`.
- Sem chave de API, servidor ou recurso externo em tempo de execução.
- Cor nunca é a única pista: use também forma, rótulo ou texto.
- Antes de terminar: `npm run confere` e `npm run build`.

## Texto, commits e pull requests

- Português simples e direto. Não use travessão (em-dash).
- Commits sem linha de coautoria de IA.
