# Retórica Jurídica

*Método criado pelo advogado @robertogrecia. Toda saída é rascunho para revisão do advogado.*



Persuasão não é o que se acrescenta a um argumento correto — é a forma que
faz esse argumento correto ser *ouvido*. Este método não decide o que
sustentar (isso é decisão do advogado, de preferência já registrada num mapa do caso); decide como estruturar, ordenar
e enfatizar o que já foi decidido, para que o julgador humano — que decide
por narrativa coerente antes de racionalizar juridicamente, que ancora no
primeiro número que lê, que confirma a primeira impressão que forma — chegue
à conclusão que os fatos e o direito já sustentam.

## Como funciona aqui

Este método é a parte de redação da extensão **Método Jurídico**, com duas ferramentas:

- `ler_metodo_retorica`: devolve este texto e, pelo parâmetro `arquivo`, cada guia de aprofundamento citado abaixo (`references/...`). Abra o guia da seção antes de aplicar a técnica dela pela primeira vez na conversa.
- `conferir_redacao`: recebe o texto da minuta e aponta, por regra fixa, o que é checável sem leitura (ver "Conferência mecânica", no fim).

## Onde isto entra no trabalho

```
mapa do caso          →   retórica (este método)    →   formatação
(decide O QUÊ:             (decide COMO redigir:          (modelo e timbre
tese, pedido, prova)        estrutura, ordem,               do seu escritório)
                             ênfase, enquadramento)
```

Este método nunca decide fato, tese, pedido ou estratégia: isso é do advogado.
Monte o mapa do caso antes (`ler_metodo_mapa`, na mesma extensão); se o
mapa ainda tem 🔴 aberto, resolva lá, não aqui. Sem mapa, peça ao advogado a
tese, os pedidos e a prova de cada fato antes de redigir, e trate como
pendente o que ele não confirmar. Jurisprudência só a pesquisada nesta
conversa ou conferida pelo advogado: nunca de memória.

## A regra dura, antes de qualquer técnica

Toda técnica catalogada aqui atua sobre **estrutura, ordem e ênfase de fato
verdadeiro e provado**. Nenhuma delas autoriza:

- distorcer, omitir ou inventar fato;
- criar falsa urgência ou escassez sobre algo que não é urgente/escasso;
- fabricar prova social (citar "jurisprudência dominante" não pesquisada
  nesta sessão, ou tratar 1-2 decisões isoladas como consolidadas);
- usar falácia contra a parte adversária (espantalho, apelo à autoridade
  irrelevante, ataque pessoal, generalização indevida de exceção);
- qualquer manobra que configure litigância de má-fé (**CPC art. 5º, 77, I
  e II, e 80, I a VII**) ou infração ao dever de veracidade e lealdade
  (**Código de Ética e Disciplina da OAB, art. 2º §ún. e art. 6º**).

Retórica aplicada a premissa falsa é má-fé processual com roupagem elegante.
Retórica aplicada a premissa verdadeira e provada é só boa redação. Na
dúvida sobre se uma técnica cruza essa linha, ela cruza — não use.

## Calibre o esforço ao tamanho da peça

Nem toda peça pede as doze seções com o mesmo peso.
Para peça de 1 fato, 1 prova e 1 pedido — sem contra-tese real a enfrentar —
ou para documento sem carga persuasiva própria (procuração, notificação
extrajudicial simples, requerimento de mero expediente): aplique só as
Seções 9 e 10 (formato/legibilidade e escrita clara/coesa — valem sempre,
até para peça simples) e pule vieses cognitivos, ancoragem, framing,
gatilhos de Cialdini, checklist de Schopenhauer/refutação de falácias e
hierarquia de argumentos (Seções 3 a 8 e 11) — não há tese a defender nem
contra-tese a refutar, e rodar a mecânica inteira nesse caso é esforço sem
ganho. A Seção 12 (jurisprudência do
próprio julgador) só entra quando a pesquisa já
tiver identificado a posição do relator/câmara — não é rotina de toda
peça. Nos demais casos — mais de um fato, prova ou pedido, ou tese que
enfrenta contra-tese real do adversário — use o framework completo, com o
peso que cada seção já indica internamente (estrutura por Seção 1,
extensão por faixa de página na Seção 9 etc.). Da Seção 13, a especificidade
factual (técnica 2) vale também na peça simples: é o ponto mais barato.

## O framework prático, em quatorze cortes

### 1. Estrutura clássica da peça (Aristóteles/Cícero)

Mapeie as seis partes clássicas do discurso para a estrutura já padrão de
uma petição brasileira — sem inflar peça curta com exórdio/epílogo
artificiais:

| Clássico | Petição BR |
|---|---|
| Exórdio | Síntese do pedido em 1-2 frases |
| Narração | Relatório dos fatos |
| Proposição | Parágrafo-ponte fatos→direito |
| Confirmação | Fundamentação (entimemas + precedentes) |
| Refutação | Impugnação específica da tese adversa |
| Epílogo | Pedidos, retomando a tese central |

Só narração e confirmação são estruturalmente essenciais — peça curta de
tese única pode prescindir do resto.

**Entimema**: monte a fundamentação como premissa normativa + fato +
conclusão, **omitindo a premissa já pacífica** — enunciá-la insulta a
inteligência do julgador. **Paradeigma**: ao citar precedente, explicite o
ponto de identidade fática com o caso, não só a ementa.

**Como a citação entra no texto** não é escolha retórica: a citação
reproduz o que foi pesquisado e conferido nesta conversa (ou guardado como
verificado pelo advogado), nunca a memória. Quatro pontos amarram a redação
da fundamentação, porque cada um já produziu erro real:

- **Tese vinculante entra literal**, entre aspas, com supressão em `[...]`.
  Paráfrase de tese de repetitivo, súmula ou IRDR é erro grave: o alcance da
  tese muda, a peça passa a afirmar o que o tribunal não decidiu.
- **O que a peça infere vai em parágrafo próprio**, com marcador de raciocínio
  ("daí decorre", "a contrario sensu"), fora das aspas e da atribuição. E
  rotular como inferência resolve a honestidade da citação, não a força do
  argumento: "a fortiori" entre hipóteses que não estão na mesma escala
  continua sendo flanco aberto. É onde o paradeigma encosta na técnica — a
  identidade fática que você explicita tem de ser real.
- **O resultado do julgado se descreve com o verbo do tribunal** (conheceu ou
  não conheceu, proveu ou desproveu, acolheu ou rejeitou), nunca com o efeito
  prático ("negou honorários"). Efeito é interpretação e é onde a fluência
  atropela o dispositivo.
- **Toda citação longa (recuo e parágrafo próprio) que
  sustenta um argumento decisivo leva UM trecho em negrito** — a frase ou
  cláusula (nunca o parágrafo inteiro) que sozinha resolve o ponto que você
  está fazendo naquele lugar da peça, não qualquer frase "importante" em
  abstrato. É ênfase, não achado novo: decida o trecho na hora de escrever a
  fundamentação, marque em negrito no
  texto e acrescente ", grifamos" ao fim da atribuição. Sem essa marca,
  mesmo citação corretíssima se lê inteira no mesmo peso visual, e o
  julgador em leitura seletiva (padrão-F, Seção 9) não localiza sozinho
  qual frase decide o ponto. Não combine itálico dentro do negrito.

**Precedente qualificado em destaque.** Quando há tema repetitivo,
repercussão geral, IRDR, IAC ou súmula aplicável, ele aparece duas vezes:
no início (síntese ou primeiro tópico do Direito) e de novo no pedido. Cada
vez com número, tese literal (ou "sem tese firmada"), situação com data e
fonte oficial. Tudo sai do que foi conferido nesta conversa, nunca de
memória. Motivo: quem tria a peça (assessor ou sistema de IA) costuma
partir do tema; se a peça não declara a situação atual do precedente, o
leitor fica com a que já conhecia, que pode estar superada.

**Embargos de declaração.** Cada omissão, contradição ou obscuridade vem
com o trecho LITERAL da decisão, entre aspas e com o id. ou a folha, e uma frase
dizendo por que é vício e não inconformismo. É proibido afirmar sobre a
decisão o que não está nela. ED montado sobre premissa inverídica quanto ao
texto da decisão se expõe à multa dos embargos manifestamente protelatórios
(CPC, art. 1.026, § 2º). Sem o trecho em mãos, o vício não entra.

Detalhe completo, exemplos de frase e a distinção convencer/persuadir de
Perelman: [references/aristoteles-classica.md](references/aristoteles-classica.md).

### 2. Ordem dos argumentos

Argumento mais forte primeiro — nunca guardado para o fim — exceto
preliminares/prejudiciais, que vêm antes por imposição do **art. 337 CPC**
independentemente de força. Reafirme a tese central, de forma sintética, no
fechamento/pedido: o julgador lê a peça de uma vez (efeito de primazia) mas
decide depois, com intervalo (efeito de recência) — cubra os dois extremos,
nunca enterre o argumento decisivo no meio de um arrazoado longo.

Este é o nível macro (ordem entre argumentos) do efeito de primazia/recência
— tratado, com a mesma fonte e a mesma conclusão prática, tanto pela retórica
clássica quanto pela literatura de viés cognitivo:
[references/aristoteles-classica.md § 6](references/aristoteles-classica.md)
e [references/vieses-cognitivos.md § Efeitos de ordem](references/vieses-cognitivos.md).
O mesmo efeito reaparece em outras duas granularidades — dentro da frase
(end-weight) e no documento inteiro (leitura/triagem por IA) — em
[references/escrita-persuasiva-formato.md §§ 10 e 12-13](references/escrita-persuasiva-formato.md).

(Isto não deve ser confundido com a regra da Seção 8 sobre onde colocar a
*refutação de uma contra-tese* dentro de um argumento já construído — são
camadas diferentes: esta seção protege a tese central da peça como um todo;
a Seção 8 trata de onde encaixar a refutação de um ponto específico dentro
de um argumento.)

### 3. Narrativa como história coerente (Story Model)

Antes de qualquer subsunção jurídica, o julgador forma mentalmente uma
narrativa coerente a partir da prova — e só depois encaixa essa narrativa na
categoria jurídica disponível. Isso significa:

- o relatório dos fatos precisa ter início, estado de coisas, ações e
  consequência, sem lacuna que force o leitor a completar com a hipótese
  contrária;
- o fato que serviria de gancho à tese adversária deve ser **enfrentado no
  corpo da própria narrativa**, não escondido para a réplica — uma vez que o
  julgador ancorou a hipótese contrária nele, reverter custa mais (viés de
  confirmação);
- ao pedir mudança de entendimento consolidado, enquadre o pedido como
  *continuidade* de um princípio que o tribunal já aceita, não como ruptura
  (neutraliza o viés de status quo) — **desde que seja de fato uma
  continuidade lógica** do princípio já aceito, não uma ruptura disfarçada.
  Se o pedido exige superar entendimento consolidado, diga isso
  expressamente e fundamente por que a superação se justifica; nunca
  apresente uma ruptura real como se fosse mera continuidade.

Nunca omita elemento real da história para "fechá-la" artificialmente — a
completude é da narrativa verdadeira, não de uma narrativa fabricada.

### 4. Ancoragem do valor e do pedido

Todo número que a peça lança — dano moral, indenização, multa — ancora o
julgador, não só o adversário. Por isso:

- nunca lance um valor "por atacado"; ampare-o em parâmetro objetivo
  (precedente do mesmo tribunal com fato similar, tabela, múltiplo de
  salário mínimo);
- ao impugnar o valor da causa do adversário, não o ignore — ignorar é pior
  estratégia do que contra-ancorar; apresente uma contra-âncora justificada
  como primeiro movimento textual, antes do mérito da responsabilidade.

### 5. Enquadramento honesto (framing)

Entre descrições verdadeiras e equivalentes do mesmo fato, escolha a que
enquadra o resultado como **perda concreta já ocorrida**, não como "ganho
não realizado" — perdas pesam mais que ganhos equivalentes na decisão. Em
tutela de urgência cujo risco seja real e documentado nos autos, enquadre-o
como perda iminente e irreversível — nunca atribua iminência ou
irreversibilidade que a prova não sustente; se o risco é incerto ou
reversível, diga isso, e funde a urgência no que de fato é grave. Nunca
formule dois enquadramentos incompatíveis dos mesmos fatos — isso é
contradição vulnerável, não retórica.

### 6. Pathos comedido — vivacidade lícita, não pathos vazio

Um fato concreto, sensorial e datado ("no dia X, a autora foi impedida de
entrar no hospital com a mãe em coma, doc. id. Y") pesa mais no julgamento
do que a mesma alegação em estatística abstrata. Use o precedente/estatística
como reforço, não como substituto do fato concreto provado. A vivacidade
lícita vem de detalhe documentado — nunca de adjetivação sem prova
("desumano", "revoltante").

**Corrija a premissa antes de calibrar**: "para juiz togado, pathos não
funciona, só logos" não tem base empírica — estudo com juízes reais
(Wistrich, Rachlinski e Guthrie, 2015) mostra que eles não são imunes a
reação emocional, apesar do autorretrato de imparcialidade. A diferença
para o júri (que não existe no processo civil brasileiro, só no Tribunal
do Júri criminal) é de **grau e forma de expressão**, não de imunidade —
pathos tem lugar na peça, só não pode ser declarado por fora do fato.

**As três emoções com receita própria (Aristóteles, Retórica II)**:

| Emoção | Desperta quando | Aplicação |
|---|---|---|
| Piedade (*eleos*) | Mal próximo e imerecido, sofrido por quem é similar ao observador | Fato concreto/datado que mostra o dano como imerecido — aproxima o julgador da vítima por similaridade |
| Indignação (*nemesis*) | Prosperidade/vantagem imerecida de outrem | Mostre o benefício indevido do OUTRO lado (não o sofrimento da vítima) — útil em má-fé contratual, abuso de posição |
| Medo (*phobos*) | Mal futuro, próximo no tempo, de causa identificável | Tutela de urgência: risco iminente com causa concreta, nunca ameaça vaga |

Cada receita exige, no fato narrado, os três elementos que a *appraisal
theory* também cobra: relevância, responsabilidade identificável e
controlabilidade/evitabilidade — sem isso a "avaliação" que produz a
emoção-alvo não se completa, e o texto produz pena inespecífica, não
indignação dirigida.

**Regra prática de edição**: pathos nunca é parágrafo separado de apelo —
é a ordem e a seleção dos fatos na própria narrativa. Depois de redigir,
risque todo advérbio de julgamento ("obviamente", "friamente calculado")
e todo adjetivo que não descreva objeto físico ou medida — documento,
data e ato carregam o peso, não o adjetivo. Se uma frase só existe para
dizer ao juiz o que sentir, é candidata a corte.

**Limite ético — quando pathos vira falácia** (*ad misericordiam*/*ad
metum*): legítimo quando o fato emocional **é ele próprio elemento da
subsunção jurídica** (dano moral é o objeto do pedido; urgência é
requisito da tutela; vulnerabilidade é requisito da gratuidade) — vira
manipulação quando o fato é estranho ao tema decidendo e só desvia
atenção do que falta provar. O teste é o mesmo do dado biográfico
decorativo: dado com nexo causal/jurídico no fato é vivacidade
lícita; dado só para carregar emocionalmente a frase é decorativo.

Detalhe completo (as receitas completas de Aristóteles, Terry Maroney
sobre o script de imparcialidade judicial, affect heuristic, exemplos
antes/depois de show-don't-tell, e o estudo empírico sobre dano moral e
detalhe concreto): [references/pathos-comedido.md](references/pathos-comedido.md).

### 7. Gatilhos mentais, na versão que resiste a auditoria

| Gatilho | Use assim | Nunca assim |
|---|---|---|
| Autoridade | Precedente vinculante/doutrina de peso, verificado nesta sessão | Autoridade irrelevante, citação de memória |
| Prova social | Jurisprudência de fato reiterada/tema repetitivo | "Dominante" sem ter pesquisado, 1-2 decisões como "consolidadas" |
| Coerência | Contradição real e documentada da própria conduta do réu | Coerência inventada/extrapolada dos documentos |
| Escassez | Prazo/risco real e documentado | Urgência fabricada sobre fato que não é urgente |
| Reciprocidade | Reconhecer concessão real do adversário antes de refutar o resto | Fingir concessão para mascarar fato omitido |
| Afeição | Tom respeitoso e claro | Dado biográfico decorativo sem função jurídica |

Tabela completa com a base normativa (CPC/OAB) de cada linha vermelha:
[references/cialdini-gatilhos-mentais.md](references/cialdini-gatilhos-mentais.md).
Vieses cognitivos com a pesquisa que os documenta em decisão judicial (e mais
alguns: hindsight, overconfidence, efeito de posição serial):
[references/vieses-cognitivos.md](references/vieses-cognitivos.md).

## Antes de finalizar: autoauditoria contra Schopenhauer

Schopenhauer catalogou 38 estratagemas de quem quer "ter razão" a qualquer
custo — a maioria é falácia a nunca praticar, não técnica a imitar. Antes de
fechar a peça, confira rapidamente que nenhum destes entrou por acidente:
espantalho da tese adversária (ampliá-la além do que ela disse), premissa
que você sabe falsa, generalização indevida de uma exceção, apelo a
autoridade irrelevante, categoria pejorativa para evitar o mérito, linguagem
pomposa para confundir, ataque pessoal. Tabela completa das 38, com qual
parcela pequena admite versão honesta (distinção real de precedente,
contraexemplo, *retorsio argumenti*, redução ao absurdo com silogismo
verdadeiro): [references/schopenhauer-38-estratagemas.md](references/schopenhauer-38-estratagemas.md).

## 8. Como identificar e refutar falácias — não só nomear

Identificar uma falácia é o passo fácil. Refutá-la de forma que resista a
embargos exige mecânica, não rótulo.

**Identificar com precisão**: além do catálogo de Schopenhauer (acima), a
taxonomia padrão de lógica informal cobre o que ele não nomeia diretamente —
ad hominem, falso dilema, apelo à ignorância, generalização apressada, causa
falsa/*post hoc*, *slippery slope*, *red herring*, ônus da prova invertido,
falsa analogia. Tabela completa com exemplo jurídico para cada uma:
[references/refutacao-falacias.md](references/refutacao-falacias.md).

**Refutar de verdade — três mecanismos, em ordem de força**:

1. **Perguntas críticas de Walton**: a maioria dos argumentos de uma peça se
   encaixa num esquema presumptivo — opinião de especialista, analogia,
   precedente, causa-efeito, consequências. Cada esquema tem uma bateria
   fixa de perguntas críticas; se o proponente não as responde, a presunção
   cai **sozinha**, sem precisar gritar "falácia". Ex.: em vez de "isso é
   apelo à autoridade", pergunte: o parecerista é especialista *nesse*
   subcampo? Há conflito de interesse? Em vez de "o precedente não se
   aplica", pergunte: os fatos materiais são de fato equivalentes, ou só
   superficialmente parecidos? A *ratio decidendi* invocada é essa mesma, ou
   é *obiter dictum*?
2. **Atacar o warrant, não o claim (Toulmin)**: a conclusão (*claim*) negada
   sem mais é petição de princípio sua; o fato (*grounds*) costuma estar bem
   provado e é caro de atacar. O elo frágil é o **warrant** — a premissa
   implícita, raramente articulada, que autoriza saltar do fato à conclusão.
   Atacar o warrant ataca *o motivo* pelo qual aquele fato levaria a essa
   conclusão — se cai, o claim perde sustentação mesmo com os grounds
   intactos.
3. **Nomear a regra violada, não o rótulo coloquial (pragma-dialética)**:
   "a peça ataca posição que a inicial não formulou" é afirmação técnica
   verificável; "isso é um espantalho!" solto é só rótulo. Nomear
   tecnicamente é a **conclusão** da refutação, nunca seu substituto —
   pesquisa de persuasão converge em que rótulo sem a análise por trás soa
   como jogada retórica, não como refutação, e pode prejudicar a própria
   credibilidade de quem escreve.

**Onde colocar a refutação — depende do seu papel processual**:

(Isto não contradiz a regra da Seção 2 — são camadas diferentes. A Seção 2
protege a **tese central da peça como um todo**: ela não pode ficar só no
meio de um arrazoado longo, precisa aparecer também na abertura e no
fechamento. A regra abaixo é interna a **um argumento já construído**, e
trata de onde encaixar a refutação de **uma contra-tese específica** dentro
dele — não a tese central da peça.)

- Você **define a pauta** (inicial, recurso que abre a discussão):
  intercale a refutação da contra-tese previsível **no meio** do próprio
  argumento — nunca abra nem feche com ela.
- Você **responde a peça já escrita** (réplica, contrarrazões, contestação
  quanto aos fatos da inicial): neutralize o argumento mais ameaçador do
  adversário **logo no início**, antes de construir sua própria tese — se
  deixar para o fim, o julgador procura a resposta e não encontra, e tudo
  que veio antes soa acadêmico. Organize pela própria estrutura de tese,
  nunca espelhando ponto a ponto a ordem da peça adversária.

**Antes de refutar, reconstrua a versão mais forte da tese adversária**
(*steelmanning*) — inclusive mais bem articulada do que a peça adversária
conseguiu. Derrubar a melhor versão blinda a peça contra a acusação de que a
vitória só veio porque a tese foi mal representada, e constrói ethos.

**Identifique o ponto concedível, mas proponha — não decida**: reconhecer
proativamente um ponto desfavorável e periférico, explicando por que ele
não muda o resultado, aumenta credibilidade — o julgador não desconfia que
algo está escondido. Teste para triar o que é candidato a concessão: se o
juiz aceitar o ponto, o pedido ainda fica de pé? Se sim, é candidato a
estratégia; se não, está fora de cogitação — nunca proponha ceder o que
sustenta o pedido central.

O que conceder é decisão de conteúdo, não de forma: liste o(s) ponto(s)
candidato(s) e o teste aplicado, e proponha ao advogado antes de redigir a
concessão na peça. Só depois de confirmado é que a concessão entra no
texto — nunca a introduza como decisão já tomada por este método.

**Nunca responda falácia com falácia** (Schopenhauer nº 21) — a resposta
correta a um argumento fraco é a pergunta crítica certa, o ataque ao
warrant, ou a regra violada nomeada — nunca espelhar a mesma fraqueza.
Combine sempre com o viés de confirmação: fato da inicial que o réu não
impugna especificamente se presume verdadeiro (**art. 341 CPC**), e
argumento adversário sem resposta fica como hipótese na cabeça do julgador
— nunca deixe gancho sem resposta.

Mecânica completa (esquemas de Walton com pergunta crítica linha a linha,
Toulmin, pragma-dialética, e a pesquisa de legal writing sobre onde/como
refutar, com ressalva de confiabilidade das citações de segunda mão):
[references/refutacao-falacias.md](references/refutacao-falacias.md).

## 9. Formato: como a peça é fisicamente lida

Conteúdo correto mal formatado perde para conteúdo correto bem formatado —
porque o julgador (e, cada vez mais, um sistema de triagem por IA: o CNJ
mantém a plataforma Sinapses e o STF já usa IA para resumir processo; as
fontes estão no guia de formato) não lê linha a linha: lê por *skimming*, no padrão-F
(topo, títulos, primeira frase de parágrafo, margem esquerda), parando de
processar um trecho assim que o ganho de informação cai — não por preguiça,
é o único jeito de vencer o volume de casos.

**Regras práticas, em ordem de impacto**:

- **Título = conclusão, não rótulo.** "A prescrição foi suspensa porque o
  autor sofreu amnésia durante o período", nunca "Da prescrição" — o título
  é a primeira (e às vezes única) coisa lida na primeira passada, e ancora
  a hipótese de trabalho do julgador antes do corpo do texto.
- **Primeira frase nomeia a tese, nunca a qualificação processual.** Evite
  abrir por "Trata-se de ação de..." — abra pelo que decide o caso.
- **Frase-tópico primeiro em cada parágrafo** (BLUF) — a conclusão do
  parágrafo na primeira frase, não a premissa; o leitor seletivo reconstrói
  a tese só com as primeiras frases.
- **Tabela/cronologia para fato sequencial ou comparativo** (datas,
  cláusula x cláusula, valor cobrado x devido); prosa para questão
  puramente jurídica (subsunção, ponderação) — tabela ali é decoração, não
  ajuda.
- **Frase de até ~20 palavras, parágrafo de até ~7 linhas** — acima de ~28
  palavras por frase, a compreensão sob pressão de tempo já cai à metade.
  Dentro da frase, o fato mais decisivo vai no **final**, não no meio.
- **Negrito nunca combinado com itálico, e o mínimo possível** — cada um
  funciona por contraste com o texto normal; em excesso, o contraste
  desaparece.
- **Nunca CAIXA ALTA para ênfase** — prejudica legibilidade, não ajuda.

**Extensão da peça, por faixa — e o argumento decisivo nunca só no meio**:

| Faixa | Risco de "lost in the middle" | O que fazer |
|---|---|---|
| Curta (até ~5 pág.) | Baixo | Sem sumário. Argumento mais forte no 1º parágrafo de mérito. |
| Média (5-10 pág.) | Real | Parágrafo-síntese no início (pedido + tese + fundamento decisivo, 2-4 linhas) como âncora recuperável; títulos repetem a tese em versão curta. |
| Muito longa (+10 pág.) | Alto | Sumário executivo no início (~10% do total); subtítulo a cada seção reconectando à tese; reafirmação periódica; conclusão que resume tudo de novo. |

Não existe regra brasileira equivalente a limiar de página — os cortes
acima vêm de regra de tribunal americano (CA: 15 pág.; MA: 20 pág./4.500
palavras), usados aqui só como referência analógica de onde o "meio" começa
a virar risco real, não como norma processual.

Nota sobre extensão: há tensão real entre o que juízes dizem preferir
(peça curta e coesa, 86% numa pesquisa) e o que dados empíricos de apelação
mostram (peça mais completa correlaciona com mais sucesso) — a leitura que
reconcilia isso é que **completude do argumento que decide o caso**
correlaciona com sucesso, não extensão em si; repetição/diluição é o que
falha, não o argumento adicional que resolve algo.

Detalhe completo (tipografia, point headings, tabela vs. prosa, a tensão de
extensão com as duas fontes, satisficing/Zipf, hook de Garner, end-weight,
e "lost in the middle" com os exemplos de IA em tribunal brasileiro — STF
VICTOR/MARIA, CNJ Sinapses): [references/escrita-persuasiva-formato.md](references/escrita-persuasiva-formato.md).

### 10. Escrita clara e coesa

Diferente da Seção 9 (formato físico/skimming): aqui é a qualidade da
própria frase e do próprio parágrafo. Vale sempre, até em peça simples.

**Cortar prolixidade** (Wydick/Garner): nominalização em vez de verbo de
ação ("os carros tiveram uma colisão" → "os carros colidiram"), voz
passiva desnecessária, perífrase ("em vista do fato de que" → "porque"),
doublet redundante ("nulo e sem efeito" → "nulo"), *elegant variation*
(trocar termo por sinônimo só para "variar" confunde se é a mesma coisa —
repita o termo quando é a mesma coisa). "Juridiquês" (latinismo
desnecessário, arcaísmo, abertura inflada antes do fato relevante) é
vício documentado, não estilo — corta.

**Nunca "a decisão" solta quando a peça tem mais de um ato decisório.**
Erro típico: a peça fala da sentença e, no mesmo parágrafo, de "a decisão
de [data]", que era a monocrática do relator num agravo; quem lê entende
que é a sentença.
Regras: (1) cada ato tem UM rótulo fixo por peça e o rótulo diz de quem e
de onde ("a sentença", "a decisão do agravo", "o acórdão do AI X", "a
decisão agravada"), e o mesmo ato nunca muda de rótulo ("elegant
variation" aqui confunde; ver acima); (2) o rótulo se declara completo no
primeiro uso de cada seção (ex.: "a decisão deste relator no agravo, de
[data]") e depois se repete igual; (3) "a decisão" sem qualificador só
vale se a peça tem um único ato decisório; (4) "esta decisão" e "a mesma
decisão" só quando o antecedente está na frase imediatamente anterior;
(5) revise a peça inteira por "a decisão", "o julgado", "o acórdão",
"a medida" e confira se cada ocorrência tem antecedente inequívoco. Vale
também para a regra da Seção 12 (julgador em terceira pessoa): trocar
"Vossa Excelência decidiu" por "a decisão" resolve o tom e cria esta
ambiguidade, então a troca é por "a decisão do agravo" (ou equivalente com
o rótulo fixo), nunca por "a decisão" nua. Varra também os resíduos de
"Vossa Excelência" que a troca deixou para trás.

**Coesão** (Koch): cada frase nova do parágrafo retoma algo da frase
anterior — por pronome, sinônimo/hiperônimo ou eco de palavra-chave
(progressão temática: parte do já dito para acrescentar o novo). Frase que
abre assunto do zero, sem gancho com a anterior, quebra a progressão — o
parágrafo passa a ler como lista de afirmações desconectadas, não
argumento. Conectivo deve marcar relação lógica real (causa, consequência,
oposição, condição); usado só de enfeite ("ademais", "outrossim" repetidos
sem função), esvazia-se.

**Transição entre parágrafos**: a primeira frase de cada parágrafo (a
partir do 2º de uma seção) precisa de elo explícito com o parágrafo
anterior — conectivo, palavra apontadora ("esses fatos", "essa conclusão")
ou eco resumido. Sem isso, é "salto" — descreva o defeito operacionalmente
("o parágrafo N conclui algo que o parágrafo N-1 não preparou"), não
invente nome de falácia para isso.

**Unidade de parágrafo**: uma ideia/subtese por parágrafo, ~3-5 frases.
Fragmente ao trocar de sub-fato ou de fonte (lei→jurisprudência→fato
aplicado); nunca fragmente só por frase longa — parágrafo de frase única
dilui a hierarquia visual tanto quanto parágrafo longo dilui a atenção.

Detalhe completo (tabela de vícios com correção, conectivos por relação
lógica, coesão x coerência, checklist de revisão):
[references/escrita-clara-e-coesa.md](references/escrita-clara-e-coesa.md).

### 11. Hierarquia de argumentos

Diferente da Seção 2 (ordem: onde colocar o mais forte). Aqui a pergunta é
**quantos** argumentos apresentar e como sinalizar subordinação sem
parecer que você duvida do principal.

**Pedido/argumento subsidiário**: estrutura "mesmo que [hipótese
contrária], ainda vencemos por [fundamento independente]" — nunca "mesmo
que estejamos errados quanto à lei ou aos fatos" (isso concede o
principal). Cada camada redigida como se bastasse por si. Argumento
processual antes do substantivo quando ambos existem (prescrição antes do
mérito).

**Corte o argumento fraco, mesmo sem risco de ataque**: evidência empírica
real (não só o item 37 de Schopenhauer, que é sobre o adversário atacar)
— um argumento de apoio claramente fraco **dilui** a persuasão do forte
por efeito cognitivo de média no próprio leitor, mesmo sem qualquer
contra-ataque. Argumento moderado ao lado do forte, ao contrário, reforça.
Se não é forte nem moderado, corte — não vale a pena.

**Ordem nestoriana** (Perelman): numa lista de argumentos de apoio, forte
no início E forte no fim, fracos espremidos no meio — nunca termine com o
mais fraco.

Detalhe completo (CPC art. 326, técnica "argue in the alternative", o
estudo de diluição de argumento): [references/hierarquia-de-argumentos.md](references/hierarquia-de-argumentos.md).

### 12. Jurisprudência do próprio julgador — favorável e adversa

Diferente da "prova social" (Seção 7): ali é jurisprudência consolidada de
um tribunal em geral; aqui é a posição do **julgador específico** (ou
câmara/turma) que vai decidir este caso. Achar essa posição é trabalho de
pesquisa, com as ferramentas de jurisprudência que o advogado tiver; esta
seção só decide como enquadrar o que já foi encontrado e
verificado.

**Se favorável**: cite sempre na **terceira pessoa institucional** — "este
Tribunal", "esta Câmara", "o e. relator, em caso análogo, decidiu que..." —
nunca em segunda pessoa ("Vossa Excelência já decidiu...") nem com
qualificação pessoal ("a sabedoria de sempre"). Isso é *captatio
benevolentiae* — sinaliza fraqueza do argumento, não força. A força vem de
ser precedente vinculante daquele órgão, não de lisonja. Mesmo dever de
verificação de sempre (nunca de memória).

**Se adverso**: sempre enfrente, nunca aposte em esquecimento — o risco é
assimétrico (dano de ser flagrado escondendo dura mais que o de enfrentar
e perder o ponto). Ao distinguir, nunca enquadre como correção ("aquele
julgador errou") — enquadre como **fato novo** que o caso anterior não
tinha, e prefira "se distingue por si" a dedicar páginas rebatendo (dedicar
espaço demais empresta credibilidade ao precedente adverso). Se
distinguishing genuíno não é possível e a única saída é pedir superação:
nunca "Vossa Excelência decidiu errado" — enquadre como direito/fato
superveniente, com pergunta e consequência, deixando o julgador concluir
(*self-persuasion* — pedir que alguém admita erro ativa resistência à
própria autoimagem; a mesma régua da Seção 3 sobre continuidade real,
aqui aplicada a pedir que a mesma pessoa mude de posição).

**Nota de honestidade metodológica**: a regra de "sempre enfrentar" segue
o dever de candor americano (Model Rule 3.3), sem equivalente brasileiro
idêntico para a parte privada — aqui vale como estratégia de credibilidade
continuada com o mesmo julgador, não como norma positivada brasileira.
Não cite como se fosse.

Detalhe completo (a pesquisa sobre dissonância cognitiva e consistência do
julgador, "know your judge", tabela de risco assimétrico):
[references/jurisprudencia-do-julgador.md](references/jurisprudencia-do-julgador.md).

### 13. Atrito calibrado: facilitar a estrutura, interromper o padrão onde o caso decide

A Seção 9 manda facilitar a leitura. Tem um risco real, apontado em artigo
de prática: peça totalmente previsível é processada por
reconhecimento de padrão e decidida como as outras. A cura **não** é
dificultar a leitura: a tese de que texto difícil ativa raciocínio analítico
(desfluência, Alter e Oppenheimer) não replicou, e os juízes pesquisados
pedem o contrário (brevidade, títulos, frases curtas). Regra do método:
**forma previsível, conteúdo decisivo imprevisível**. Facilite a navegação;
plante o inesperado só no fato ou na objeção que decide.

Três técnicas, cada uma já ancorada em outra seção:

1. **Síntese decisória no início** (Seção 9): em três linhas, o que se
   discute, a tese central e os fundamentos *independentes* (diga que cada
   um basta, quando for verdade). Em termos do caso, nunca da classe da ação.
2. **Especificidade factual no fato que decide**: troque "habitualmente",
   "diversas vezes", "inúmeras" pelo número, o período e o id. ou a folha
   que os autos dão. Só o que o documento sustenta: precisão que os autos não dão é
   fabricação, e sem dado a afirmação fica genérica e a prova, a produzir.
3. **Antecipar a tese contrária** (Seção 8 e art. 489 §1º, IV, CPC): só a
   que o adversário certamente sustentará, enfrentada antes dele. Tese
   improvável não ganha espaço.

**Orçamento**: um a três pontos de atrito por peça. Teste de posição: onde o
juiz esperava ler uma fórmula? É ali. Espalhado pela peça, vira ruído.
Também fora: fonte ou layout "difícil" de propósito, intensificadores
("claramente", "obviamente"), negrito amplo, tabela ou número ornamental.

Evidência, ressalvas (nenhum estudo brasileiro; surveys de juízes são
preferência declarada) e fontes:
[references/atrito-calibrado.md](references/atrito-calibrado.md). A
conferência mecânica avisa de quantificador vago sem número.

### 14. Peça lida por IA: resumo, triagem e perda de dado

Juiz e assessor já usam IA para resumir o processo, e o resumo tende a perder o que fica no meio, o número que aparece uma vez, o sujeito de trecho lido solto e a diferença entre o que o precedente decidiu e o que é obiter. A Seção 9 cobre a posição; esta cobre o dado e a jurisprudência. Em toda peça de mérito ou recurso:

- abra com a **questão e a resposta**, e ponha na síntese os 2 a 4 dados que decidem (valor, data, id.);
- leve o **dado decisivo a três lugares**: síntese, onde é provado (com id.) e pedido;
- escreva **seção que se entende solta**: sem "o referido", "supra" ou "tal fato"; um rótulo só por parte e por documento;
- **título com a conclusão e o dado**;
- **precedente**: a razão de decidir dita em uma frase sua, antes da transcrição literal do trecho decisivo; natureza declarada (vinculante, ementa, voto vencido, obiter); ponte com o caso; contrário com distinção em frase própria;
- **pedidos numerados e autossuficientes**, iguais na síntese e no fecho;
- texto **neutro e verificável** e nunca dirigido à máquina (o lint trava).

Teste de resumo cego, opcional em peça decisiva, e a pesquisa por trás (com a lacuna: não há estudo sobre a IA dos tribunais brasileiros): [references/leitura-por-ia.md](references/leitura-por-ia.md). O lint avisa de valor em R$ que aparece só no meio de peça longa.

## O estilo do escritório do advogado prevalece

Este método não substitui o manual de redação, o modelo nem a fonte que o
advogado já usa: onde ele tiver regra própria, siga a dele e não reabra a
decisão. As faixas daqui (frase e parágrafo curtos, pouco negrito, título
como conclusão) são o racional de pesquisa por trás de escolhas que muitos
escritórios já fazem, não um padrão a impor.

Duas preferências do autor do método, que você deve **oferecer, não impor**
(pergunte uma vez, na primeira peça da conversa, e siga a resposta):

- não abrir seção "Do cabimento", "Da tempestividade" ou "Do
  prequestionamento" por padrão, só quando o recurso de fato exige a
  demonstração em tópico próprio (recurso especial e extraordinário, por
  exemplo) ou quando o ponto é controvertido;
- não usar travessão para pontuar a argumentação: vírgula, ponto ou
  parênteses.

## Conferência mecânica antes de entregar

As regras checáveis por regra fixa têm uma ferramenta própria, porque regra
que vive só em prosa reincide. Passe o texto da minuta (texto puro ou
markdown) a `conferir_redacao`. Ela devolve:

- **ERRO** (não entregue assim): CAIXA ALTA usada para ênfase; negrito
  combinado com itálico; e injeção ou texto oculto, isto é, caractere de
  largura zero ou bidirecional, comentário HTML, estilo de ocultação e
  frase dirigida a "IA", "assistente" ou "modelo" ("ignore as instruções").
  Isso nunca entra em peça: é deslealdade processual (CPC, arts. 5º, 77 e
  80). Se for preciso denunciar injeção achada na peça adversária,
  descreva-a com o id. ou a folha, sem copiar a frase.
- **aviso** (faixa de qualidade, não bloqueia): frase ou parágrafo longo,
  negrito em excesso, quantificador vago de fato sem número, travessão e
  seção padrão de cabimento, tempestividade ou prequestionamento (passe
  `recurso_excepcional: true` quando a peça for recurso especial ou
  extraordinário).

Limites, que você deve dizer ao advogado: a ferramenta lê só o texto que
recebe, então não enxerga formatação de Word (texto branco, fonte
minúscula, sublinhado); exige Python 3 no computador, e sem ele responde
`[CONFERÊNCIA NÃO REALIZADA]`, o que nunca significa "texto em ordem". E não
cobre o que exige leitura: título como conclusão, warrant atacado na
refutação, steelmanning, veracidade do enquadramento de urgência. Isso
continua sendo conferência sua, seção por seção deste método.
