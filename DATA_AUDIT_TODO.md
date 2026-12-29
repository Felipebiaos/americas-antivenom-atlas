# Auditoria de dados pendente

Gerado por `npm run audit`. Para mudar as notas manuais, edite `ferramentas/audit_manual.md`.

**97 campos `null`**, 1 pool(s) de imunização sem fonte e 3 países dependentes sem fornecedor identificado (Aruba, Guiana, Suriname).

## Divergências entre fontes (decisão tomada e o que conferir)

Regra usada para o pool de imunização: bula > levantamento OPAS/RELAPA (2019) > base da OMS (dados de junho de 2023).

- [ ] **IVB, antibotrópico.** A base da OMS lista *B. jararaca*, *C. durissus* e *L. muta* num único produto, o que parece juntar soros diferentes. Usamos o pool pentavalente da OPAS. Conferir na bula do IVB.
- [ ] **ANLIS, bivalente e tetravalente.** A OMS lista *B. ammodytoides* (e *B. moojeni* no tetravalente); a bula e a OPAS indicam *B. alternatus* + grupo *neuwiedi* (*B. diporus*). Seguimos a bula.
- [ ] **ANLIS, tetravalente.** O título da bula cita quatro espécies, mas o campo “Composición” da mesma bula descreve só *B. alternatus* e o grupo *neuwiedi*. Usamos as quatro, como na OPAS.
- [ ] **ANLIS, Micrurus.** A OMS indica *M. corallinus*; a OPAS e o site do ANLIS indicam *M. pyrrhocryptus*. Seguimos o ANLIS.
- [ ] **BIRMEX, antiviperino.** A OMS põe *C. basiliscus* como alegação de bula; a OPAS o inclui no pool. Seguimos a OPAS.
- [ ] **INS Colômbia, polivalente.** *Lachesis acrochorda* e *Porthidium lansbergii* constam na OPAS e no catálogo do Fundo Estratégico, mas não na OMS. Incluímos.
- [ ] **INS Colômbia, anticoral.** O catálogo do Fundo Estratégico traz um IgG com quatro venenos (*M. dumerilii*, *M. mipartitus*, *M. isozonus*, *M. surinamensis*) sem nomear o fabricante. Registramos só os dois confirmados pela OMS.
- [ ] **INLASA.** A OPAS cita *B. neuwiedi bolivianus* e *C. d. terrificus*; a OMS acrescenta *B. atrox*. Seguimos a OMS. A forma boliviana de *B. neuwiedi* é tratada hoje por parte da literatura como *B. mattogrossensis*.
- [ ] **BIOTECFAR.** A OPAS cita *B. colombiensis* + *C. d. cumanensis*; a OMS cita *B. atrox*, *B. venezuelensis*, *C. durissus* e *P. lansbergii*. Seguimos a OMS pela taxonomia válida.
- [ ] **CNPB Peru, tetravalente.** Composição atual não publicada; listamos as quatro espécies comuns à OPAS e à OMS.
- [ ] **CoRal-ICP.** A OPAS relata potência contra *M. carinicauda*, espécie que a OMS não traz para este produto. Não incluída.
- [ ] **Silanes.** A OMS usa *Crotalus durissus* para o pool do Anavip e do Antivipmyn; a bula FDA esclarece que é *C. simus* (“formerly *Crotalus durissus*”). Corrigido nesses dois; no Antivipmyn TRI mantivemos o nome da OMS até ver a bula.

## Fornecimento e status

- [ ] **Uruguai.** Os fornecedores (BIOL, ANLIS, IVB) vêm de estudo com dados de 2018. O Fundo Estratégico mostra compra uruguaia de um trivalente liofilizado compatível com o BIOL, sem nomear o fabricante.
- [ ] **Paraguai.** O Fundo Estratégico mostra compra de soro de *Micrurus frontalis* F(ab')2 sem nomear o fabricante. Só o registro do BIOL foi ligado ao país.
- [ ] **Guiana, Suriname e Aruba.** Nenhum fornecedor identificado em fonte pública. Perguntar aos ministérios da saúde.
- [ ] **ICP → Colômbia.** Fonte jornalística sem data confirmada.
- [ ] **ICP → Belize e Santa Lúcia.** Evidência de 2018–2019; confirmar situação atual.
- [ ] **Rotas sem soro nomeado.** Em `supply_links`, `antivenom_ids: null` quer dizer que a fonte não diz qual soro foi enviado. As análises consideram então todos os soros do fabricante, o que pode superestimar a cobertura (IVB e ANLIS no Uruguai).
- [ ] **ICP na América Central.** Os soros por destino vêm do registro na base da OMS (2023) e do artigo da OPAS (2019), que fala do polivalente. Confirmar se o anticoral chega à Guatemala, a El Salvador, a Belize e ao Equador.
- [ ] **BIOL.** Registros vêm da base da OMS (2023). Confirmar vigência com ANMAT e com os reguladores de cada país.
- [ ] **IVB.** Conferir se a produção de 2026 alcançou a meta e quais antiofídicos tiveram lote liberado.
- [ ] **Funed.** Desde a retomada, só o antibotrópico tem lote confirmado; os outros quatro soros têm registro histórico.
- [ ] **CPPI.** Conferir se a obra anunciada em 2025 terminou e se houve lote pela parceria com a Funed.
- [ ] **INLASA e Tomás Perón.** Status “ativo” baseado na participação na RELAPA de 2025; falta volume recente.
- [ ] **BIOTECFAR.** Cerca de 10 mil unidades/ano é número declarado pela própria instituição.
- [ ] **BIRMEX e RELAPA.** A OPAS conta 13 laboratórios em nove países, incluindo o México, mas a lista nominal de 2025 não traz a BIRMEX. Mantido `relapa_member: false` até haver lista oficial.
- [ ] **Inosan.** Um diretório comercial cita fundação em 2012; não usamos por não ser fonte primária. Verificar o antiveneno para a América do Sul que a empresa citou como em desenvolvimento.
- [ ] **Silanes, ano de fundação (1943).** Vem de um perfil comercial (PharmaCompass), não do site oficial.
- [ ] **Exportações do Butantan (2025).** Lidas em republicação da nota da Agência São Paulo; trocar pelo link original quando possível.

## Links que não abriram na checagem automática

- [ ] **Inserto do INS Colômbia** e site `ins.gov.co`: tempo esgotado a partir daqui. O endereço do inserto veio de um buscador e o PDF **não foi lido**.
- [ ] **INLASA**: o certificado do site está mal configurado.
- [ ] **Pfizer** e **PharmaCompass**: bloqueiam robôs (403).

## Bulas ainda não localizadas

- [ ] Funed, IVB, CPPI (procurar no Bulário Eletrônico da Anvisa), BIOL, INLASA, ICP, Silanes (exceto Anavip), CNPB, BIOTECFAR, BothroFAV.

## Campos `null` em institutions.json

- [ ] Centro de Produção e Pesquisa de Imunobiológicos (`br-cppi`): `website_url`
- [ ] Instituto Biológico “Dr. Tomás Perón” (`ar-tomas-peron`): `website_url`
- [ ] Instituto Biológico Argentino S.A.I.C. (BIOL) (`ar-biol`): `website_url`
- [ ] Instituto Nacional de Laboratorios de Salud “Néstor Morales Villazón” (`bo-inlasa`): `founded_year`
- [ ] Laboratorios Probiol (`co-probiol`): `founded_year`, `website_url`
- [ ] Instituto Nacional de Investigación en Salud Pública “Dr. Leopoldo Izquieta Pérez” (`ec-inspi`): `website_url`
- [ ] Laboratorios de Biológicos y Reactivos de México S.A. de C.V. (`mx-birmex`): `founded_year`
- [ ] Inosan Biopharma (`mx-inosan`): `founded_year`, `website_url`
- [ ] Centro Nacional de Producción y Bienes Estratégicos de Salud Pública, INS (`pe-cnpb`): `founded_year`
- [ ] BIOTECFAR, Facultad de Farmacia, Universidad Central de Venezuela (`ve-biotecfar`): `founded_year`, `website_url`
- [ ] BTG International Inc. (SERB Pharmaceuticals) (`us-btg`): `founded_year`
- [ ] Wyeth Pharmaceuticals LLC (Pfizer) (`us-pfizer`): `founded_year`
- [ ] MicroPharm Ltd (`gb-micropharm`): `founded_year`

## Campos `null` em antivenoms.json

`who_profile_url: null` significa que o produto não foi localizado na base da OMS ou que o registro da OMS diverge do que adotamos.

- [ ] Soro antibotrópico IVB (`br-ivb-sab`): `cold_chain_required`, `package_insert_url`
- [ ] Soro anticrotálico IVB (`br-ivb-sac`): `cold_chain_required`, `package_insert_url`, `who_profile_url`
- [ ] Soro antibotrópico-crotálico IVB (`br-ivb-sabc`): `cold_chain_required`, `package_insert_url`, `who_profile_url`
- [ ] Soro antibotrópico-laquético IVB (`br-ivb-sabl`): `cold_chain_required`, `package_insert_url`, `who_profile_url`
- [ ] Soro antibotrópico (pentavalente) Funed (`br-funed-sab`): `cold_chain_required`, `package_insert_url`
- [ ] Soro anticrotálico Funed (`br-funed-sac`): `cold_chain_required`, `package_insert_url`
- [ ] Soro antibotrópico-crotálico Funed (`br-funed-sabc`): `cold_chain_required`, `package_insert_url`
- [ ] Soro antibotrópico-laquético Funed (`br-funed-sabl`): `cold_chain_required`, `package_insert_url`
- [ ] Soro antielapídico bivalente Funed (`br-funed-sae`): `cold_chain_required`, `package_insert_url`
- [ ] Soro antibotrópico CPPI (`br-cppi-sab`): `cold_chain_required`, `package_insert_url`
- [ ] Antiveneno bothrópico bivalente (`ar-anlis-biv`): `who_profile_url`
- [ ] Antiveneno bothrópico tetravalente (`ar-anlis-tet`): `who_profile_url`
- [ ] Antiveneno elapídico (Micrurus) (`ar-anlis-mic`): `who_profile_url`
- [ ] Suero antibothrópico bivalente (`ar-peron-biv`): `antibody_format`, `presentation`, `cold_chain_required`, `host_animal`, `package_insert_url`, `who_profile_url`
- [ ] Suero Antiofídico Polivalente BIOL (`ar-biol-pol`): `cold_chain_required`, `package_insert_url`
- [ ] Suero Antiofídico Centroamericano BIOL (`ar-biol-ca`): `antibody_format`, `presentation`, `cold_chain_required`, `host_animal`, `package_insert_url`
- [ ] Suero Antiofídico Centroamericano BIOL CLB (`ar-biol-clb`): `antibody_format`, `presentation`, `cold_chain_required`, `host_animal`, `package_insert_url`
- [ ] Suero antiofídico botrópico-crotálico (`bo-inlasa-bc`): `cold_chain_required`, `package_insert_url`
- [ ] Suero antiofídico botrópico-laquésico (`bo-inlasa-bl`): `cold_chain_required`, `package_insert_url`
- [ ] Suero Anticoral Polivalente INS (`co-ins-cor`): `package_insert_url`
- [ ] Suero Antiofídico Polivalente Liofilizado Probiol (`co-probiol-pol`): `cold_chain_required`, `package_insert_url`
- [ ] PoliVal-ICP (líquido) (`cr-icp-poli`): `package_insert_url`
- [ ] PoliVal-ICP (liofilizado) (`cr-icp-polilio`): `package_insert_url`
- [ ] CoRal-ICP (`cr-icp-coral`): `cold_chain_required`, `package_insert_url`
- [ ] Suero Antiofídico Bothrópico Polivalente (`ec-inspi-bot`): `antibody_format`, `presentation`, `cold_chain_required`, `host_animal`, `package_insert_url`
- [ ] Faboterápico Polivalente Antiviperino (`mx-birmex-viper`): `cold_chain_required`, `package_insert_url`
- [ ] Antivipmyn (`mx-silanes-antivipmyn`): `cold_chain_required`, `package_insert_url`
- [ ] Antivipmyn TRI (`mx-silanes-tri`): `presentation`, `cold_chain_required`, `package_insert_url`
- [ ] Coralmyn (`mx-silanes-coral`): `presentation`, `cold_chain_required`, `package_insert_url`
- [ ] Suero Antibotrópico Tetravalente (`pe-cnpb-bot`): `cold_chain_required`, `package_insert_url`
- [ ] Suero Anticrotálico Monovalente (`pe-cnpb-cro`): `cold_chain_required`, `package_insert_url`
- [ ] Suero Antilachésico Monovalente (`pe-cnpb-lac`): `cold_chain_required`, `package_insert_url`
- [ ] Suero Antiofídico Polivalente (SAOP) (`ve-biotecfar-saop`): `cold_chain_required`, `package_insert_url`
- [ ] North American Coral Snake Antivenin (`us-pfizer-coral`): `antibody_format`
- [ ] BothroFAV (`gb-micropharm-bothrofav`): `cold_chain_required`, `package_insert_url`

## Pool de imunização não confirmado

- [ ] Soro antibotrópico-laquético IVB (`br-ivb-sabl`)
