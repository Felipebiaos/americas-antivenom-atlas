# Americas Antivenom Atlas

**Quem produz, quem abastece e quem depende de soro antiofídico nas Américas, com a fonte de cada informação.**

![Mapa das Américas colorido pela autonomia de cada país, com os produtores de soro marcados.](docs/mapa.png)

**[Abrir o atlas](https://felipebiaos.github.io/americas-antivenom-atlas/)**

> Não use para decisão clínica. Em caso de picada, procure atendimento de emergência.

O atlas cruza 55 países e territórios, 20 fabricantes e 44 soros. Cada registro tem link de fonte e data de verificação. O que não foi confirmado fica vazio e entra numa [lista pública de pendências](DATA_AUDIT_TODO.md).

- **Mapa.** Autonomia de cada país, produtores e rotas de fornecimento nos dois sentidos.
- **Busca por espécie.** Digite *Lachesis muta* e veja quem tem esse veneno no pool e onde falta cobertura.
- **Análises.** Quanto das espécies de cada país os soros citam, de quem os países dependem e que fabricante cita cada espécie.
- **Simulador.** Retire um produtor e veja quem perde cobertura.
- **Comparador.** Até três soros lado a lado: anticorpo, refrigeração, registro e pool.
- **Tabela.** Tudo filtrável, com CSV e JSON. O link guarda os filtros.

## O que os dados mostram

Situação verificada em 29/12/2026:

- 17 dos 26 países e territórios com serpentes de importância médica não têm produtor em atividade.
- 8 deles têm um único fornecedor externo documentado. Se ele parar, não há plano B conhecido.
- O Instituto Clodomiro Picado, da Costa Rica, abastece 8 dos 17.
- Para Guiana, Suriname e Aruba não achamos nenhum fornecedor em fonte pública. É falta de informação, não prova de que não haja soro.

![Barras com a parcela das espécies de cada país citada nos soros, ao lado do alcance de cada fabricante.](docs/analises.png)

- Em 10 dos 23 países com fornecedor conhecido, os soros citam por nome menos da metade das espécies. Não citada não quer dizer sem efeito: muitas bulas falam só do gênero.
- Na Venezuela, 14 das 22 espécies são de gêneros para os quais não achamos soro documentado.
- Se o Clodomiro Picado parasse, 5 países ficariam sem nenhum fornecedor documentado, inclusive a própria Costa Rica.

## Como rodar

Precisa do [Node.js](https://nodejs.org/) 22 ou mais novo.

```bash
npm install
npm run dev
```

No Windows, use uma pasta de caminho curto, como `C:\dev\atlas`: o TypeScript falha quando o caminho passa de 260 caracteres.

É um site estático. Não tem servidor, chave de API nem mapa de fundo externo.

## O que tem aqui

| Pasta | Conteúdo |
|---|---|
| [`public/data/`](public/data/) | Os dados. É a fonte da verdade: países, instituições, soros e geometria |
| [`metodos/`](metodos/) | [Critérios](metodos/01-criterios.md) de classificação e [como verificar](metodos/02-como-verificar.md) um registro |
| [`fontes/`](fontes/) | [Onde procurar](fontes/README.md) e [o que sabemos de cada país](fontes/por-pais.md) |
| [`ferramentas/`](ferramentas/) | Scripts que validam os dados, testam links e geram relatórios |
| [`src/`](src/) | O site, em React, TypeScript e Leaflet |

## Achou um erro ou uma bula que falta?

Mande. É o que mais ajuda: só 13 dos 44 soros têm link de bula.

Não precisa saber programar: [abra uma issue](https://github.com/Felipebiaos/americas-antivenom-atlas/issues/new/choose) com o link da fonte. Quem quiser editar os dados encontra o passo a passo em [CONTRIBUTING.md](CONTRIBUTING.md).

## Obrigado

- [Plataforma de ofidismo da OMS](https://snbdatainfo.who.int/), de onde vêm as espécies por país e boa parte da cobertura dos soros.
- [RELAPA](https://www.paho.org/en/panaftosa/relapa), a rede de laboratórios públicos coordenada pela OPAS, e o [artigo de 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6863067) que detalha o pool de cada laboratório.
- [Natural Earth](https://www.naturalearthdata.com/), pela geometria dos países.
- [genealogia-brasil](https://github.com/jotage0410/genealogia-brasil), que inspirou a organização deste repositório.

Este projeto não tem ligação com a OMS, a OPAS nem com os fabricantes citados.

## Licença

[MIT](LICENSE) para o código e a organização dos dados. Textos e bases citados seguem os termos de cada fonte.
