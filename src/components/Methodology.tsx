import type { Atlas } from "../lib/data";
import { useT } from "../lib/i18n";
import { ExtLink, Modal } from "./ui";

const LINKS = [
  ["WHO Snakebite Information and Data Platform", "https://snbdatainfo.who.int/"],
  ["OPAS/PAHO: RELAPA", "https://www.paho.org/en/panaftosa/relapa"],
  ["Fan et al. 2019, Rev Panam Salud Publica", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6863067"],
  ["RELAPA 2 (2025): apresentações / presentations", "https://www.paho.org/en/panaftosa/relapa/relapa-2/presentations-relapa-2"],
  ["DailyMed (FDA)", "https://dailymed.nlm.nih.gov/"],
];

const TEXT = {
  pt: [
    ["Pool homólogo e cobertura paraespecífica", "O pool de imunização reúne os venenos injetados no animal para gerar os anticorpos: é a cobertura homóloga. A cobertura paraespecífica é a ação cruzada contra venenos que não estavam no pool. Separamos o que o fabricante alega do que tem evidência independente publicada, conforme a classificação da OMS. Nenhuma das duas mede eficácia clínica."],
    ["O que conta como fornecimento", "Uma rota exige registro sanitário no país ou fornecimento documentado por fabricante, OPAS, regulador, artigo ou imprensa. Cada rota mostra o ano da evidência e o link. Rota não significa estoque disponível hoje, e a falta de rota não prova que o país esteja sem soro."],
    ["Status operacional", "“Ativa”: produção atual documentada. “Parcial / adequação BPF”: produz, mas com restrição documentada de Boas Práticas de Fabricação, de infraestrutura ou em retomada. “Sem produção atual”: não achamos produção recente de antiofídico, mesmo que exista projeto de reativação."],
    ["Autonomia do país", "“Produz e exporta”: há produtor ativo que também abastece outros países; não garante cobertura de todas as espécies nem de todo o volume. “Produz, mas não cobre tudo”: há produtor, mas também importação, limitação declarada ou gênero sem soro nacional. “Depende 100%”: nenhum produtor em atividade."],
    ["Países sem serpentes de importância médica", "São os territórios aos quais a plataforma da OMS não atribui nenhuma espécie da primeira ou da segunda categoria. Chile, Groenlândia e a maior parte do Caribe entram aqui; Trinidad e Tobago, Santa Lúcia, Martinica e Aruba, não."],
    ["Lacunas por táxon", "Quando você busca uma espécie, listamos países em que ela ocorre e cujos fornecedores documentados não declaram cobertura. O cruzamento usa os soros que a fonte nomeia para aquele destino; quando ela não nomeia, usa todos os do fabricante. É um ponto de partida para investigar, não um veredito."],
    ["Limitações", "A tabela de antivenenos da OMS foi editada pela última vez em junho de 2023. Quando as fontes divergem, vale a ordem: bula, OPAS, OMS. As divergências e os campos sem confirmação estão no arquivo DATA_AUDIT_TODO.md do projeto."],
  ],
  en: [
    ["Homologous pool and paraspecific coverage", "The immunising pool is the set of venoms injected into the animal to raise antibodies: this is homologous coverage. Paraspecific coverage is cross-activity against venoms that were not in the pool. We separate manufacturer claims from independent published evidence, following the WHO classification. Neither measures clinical efficacy."],
    ["What counts as supply", "A route requires a sanitary registration in the country, or supply documented by a manufacturer, PAHO, a regulator, a paper or the press. Each route shows the evidence year and link. A route does not mean stock is available today, and a missing route does not prove a country has no antivenom."],
    ["Operational status", "“Active”: current production is documented. “Partial / GMP upgrade”: producing, but with a documented Good Manufacturing Practice or infrastructure restriction, or restarting. “Not currently producing”: we found no recent snake antivenom production, even if a reactivation project exists."],
    ["Country autonomy", "“Produces and exports”: an active producer also supplies other countries; this does not guarantee cover for every species or the full volume. “Produces, with gaps”: there is a producer, but also imports, stated limitations or a genus without a national product. “Fully import-dependent”: no producer in operation."],
    ["Countries without medically important snakes", "Territories to which the WHO platform attributes no species of the first or second category. Chile, Greenland and most of the Caribbean belong here; Trinidad and Tobago, Saint Lucia, Martinique and Aruba do not."],
    ["Taxon gaps", "When you search for a species, we list countries where it occurs and whose documented suppliers state no coverage. The match uses the antivenoms the source names for that destination; when it names none, it uses all of the manufacturer's. Treat it as a lead to investigate, not a verdict."],
    ["Limitations", "The WHO antivenom table was last edited in June 2023. When sources disagree, the order is: package insert, PAHO, WHO. Disagreements and unconfirmed fields are listed in the project's DATA_AUDIT_TODO.md file."],
  ],
};

export function Methodology({ atlas, onClose }: { atlas: Atlas; onClose: () => void }) {
  const { t, lang } = useT();
  return (
    <Modal title={t("methodology")} onClose={onClose}>
      <p className="max-w-[68ch]"><strong>{t("notDevice")}</strong></p>
      {TEXT[lang].map(([h, b]) => <section key={h} className="mt-5 max-w-[68ch]"><h3 className="font-semibold">{h}</h3><p className="mt-1 leading-relaxed">{b}</p></section>)}
      <h3 className="mt-5 font-semibold">{t("sources")}</h3>
      <ul className="mt-1 space-y-1">{LINKS.map(([n, u]) => <li key={u}><ExtLink href={u}>{n}</ExtLink></li>)}</ul>
      <p className="mt-5 text-sm text-muted">{t("verifiedOn")} {new Date(atlas.verified + "T12:00:00").toLocaleDateString(lang === "pt" ? "pt-BR" : "en-GB")}</p>
    </Modal>
  );
}
