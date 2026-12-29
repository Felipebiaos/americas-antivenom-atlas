# Como contribuir

Toda ajuda vale: uma bula, uma correção, um link quebrado, uma melhoria no site.

## A regra de ouro

**Nenhum dado sem fonte.** Campo não confirmado fica `null`. Um vazio honesto ajuda mais do que um palpite, porque alguém pode confiar nele.

## O que mais falta

1. **Bulas.** Só 13 dos 44 soros têm link. Veja [quais faltam](DATA_AUDIT_TODO.md).
2. **Fornecedores** de Guiana, Suriname e Aruba.
3. **Situação atual** de rotas com evidência antiga.

## Sem saber git

[Abra uma issue](https://github.com/Felipebiaos/americas-antivenom-atlas/issues/new/choose) com o link da fonte e o que ela diz.

## Com git

1. Faça um fork e um ramo a partir da `main`.
2. Mude um assunto por pull request. Leia [como verificar](metodos/02-como-verificar.md) antes de mexer nos dados.
3. Rode `npm run audit`, `npm run fontes` e `npm run confere`.
4. Abra o pull request e preencha a lista.

| Novidade | Lugar |
|---|---|
| Soro, bula ou pool | `public/data/antivenoms.json` |
| Fabricante, status ou rota | `public/data/institutions.json` |
| Situação de um país | `public/data/countries.json` |
| Fontes que discordam | `ferramentas/audit_manual.md` |
| Critério novo | `metodos/01-criterios.md` |

Quem adiciona uma rota em `institutions.json` atualiza também `supplied_by_institution_ids` no país. O validador avisa se esquecer.

## O que não entra

- Número de estoque, preço ou eficácia sem fonte primária.
- Orientação de tratamento.
- Dado de paciente.

## Licença

Ao contribuir, você concorda que o conteúdo fique sob a licença [MIT](LICENSE).
