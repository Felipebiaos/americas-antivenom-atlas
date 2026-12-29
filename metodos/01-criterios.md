# Critérios

## Pool de imunização e cobertura paraespecífica

- **Pool (homólogo):** venenos injetados no animal para gerar os anticorpos.
- **Paraespecífica (heteróloga):** ação cruzada contra venenos que não estavam no pool. Separamos `manufacturer_claim` (alegação do fabricante) de `independent_evidence` (evidência publicada), seguindo a base da OMS.

Nenhuma das duas mede eficácia clínica. Quando a bula fala só do gênero ("*Micrurus* sp."), isso não vira lista de espécies.

## Fornecimento

Uma rota (`supply_links`) precisa de uma destas bases, com ano e link:

| Base | Quando usar |
|---|---|
| `domestic` | Uso no país do próprio fabricante |
| `registration` | Registro sanitário no país de destino |
| `documented_supply` | Compra, exportação ou uso relatado por fabricante, OPAS, regulador, artigo ou imprensa |

Quando a fonte nomeia o soro, ele entra em `antivenom_ids`. Quando não nomeia, o campo fica `null` e as análises consideram todos os soros do fabricante.

Rota não quer dizer estoque disponível hoje. Falta de rota não prova que o país esteja sem soro.

## Status da instituição

| Status | Quando usar |
|---|---|
| `active` | Produção atual de antiveneno documentada |
| `partial_gmp_upgrade` | Produz, mas com restrição documentada de BPF ou de infraestrutura, ou em retomada |
| `inactive_historical` | Nenhuma produção recente encontrada, mesmo que haja projeto de reativação. Não pode ter rotas |

Produto com alerta de autoridade sanitária fica no atlas como aviso, em `regulatory_alert`.

## Autonomia do país

| Categoria | Quando usar |
|---|---|
| `producer_exporter` | Produtor em atividade que também abastece outros países. Não garante cobertura de todas as espécies |
| `producer_partial` | Há produtor, mas também importação, limitação declarada ou gênero sem soro nacional |
| `import_dependent` | Nenhum produtor em atividade |
| `no_medically_important_snakes` | A OMS não atribui ao território nenhuma espécie de importância médica |

## Quando as fontes discordam

Para o pool, a ordem é: bula, levantamento da OPAS, base da OMS. A divergência é registrada em [`audit_manual.md`](../ferramentas/audit_manual.md) e aparece em [DATA_AUDIT_TODO.md](../DATA_AUDIT_TODO.md).
