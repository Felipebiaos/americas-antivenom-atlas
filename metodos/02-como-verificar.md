# Como verificar um registro

1. **Abra a fonte e leia.** Resumo de busca não vale. Se só achou o link e não conseguiu abrir, diga isso.
2. **Prefira fonte primária:** bula, regulador, OMS, OPAS, site do fabricante. Imprensa serve para fato recente, com data.
3. **Copie o que a fonte diz.** O nome que está lá, não o que parece mais atual. Mudou a taxonomia? Anote na auditoria.
4. **Preencha só o que a fonte confirma.** O resto fica `null`. Não deduza a refrigeração pela forma, nem o fabricante pela composição.
5. **Atualize** `source_urls` e `last_verified`.
6. **Rode a conferência:**

```bash
npm run audit
npm run fontes
npm run confere
```

## Onde é fácil errar

- **Base da OMS.** A tabela de soros foi editada pela última vez em junho de 2023. Registro pode ter vencido e fabricante pode ter parado.
- **"Produz" no site da instituição.** Muitas páginas descrevem o portfólio histórico. Procure lote, entrega ou inspeção recente.
- **Soro exportado.** Um instituto pode exportar soro antidiftérico e nenhum antiofídico. Confira qual produto foi.
- **Fabricante e titular.** Quem vende nem sempre é quem fabrica. O anticorpo do CroFab, por exemplo, é feito no Reino Unido.
- **Produto falso.** Consulte os alertas do regulador antes de incluir um fabricante novo.
