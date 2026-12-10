# Segundo Cérebro Jurídico

Cada caso pesquisa jurisprudência do zero, e no caso seguinte, se a tese se repetir, pesquisa tudo de novo. Este acervo é o lugar onde o que já foi verificado uma vez fica disponível para o próximo caso, sem pesquisa nova.

A regra que mais importa aqui: **recusa fundamentada é preferível a citação inventada**. O acervo é markdown puro, numa pasta do próprio advogado, sem banco de dados nem serviço de terceiro.

## O que NÃO é

Não é onde um caso em andamento vive: isso é o mapa do caso (`ler_metodo_mapa`, na mesma extensão), e os autos continuam na pasta do caso. Não é banco vetorial: é markdown lido direto, e funciona bem até algumas centenas de notas. Não é lugar para "guardar por precaução": **só entra o que já foi usado numa peça de verdade**. Base cheia de coisa nunca reaproveitada é a forma mais comum desse tipo de sistema morrer.

O mapa é o diagnóstico de agora, de um caso; o acervo é tese e jurisprudência reaproveitáveis entre casos. Antes de tratar um achado sobre caso em andamento como novidade, confira se a tese já tem nota aqui.

## Onde vive

Na pasta escolhida nas configurações da extensão Método Jurídico (campo "Pasta do acervo"; é opcional, e sem ela esta parte fica desligada). Tudo se lê e se grava pelas ferramentas dela:

| Ferramenta | Para quê |
|---|---|
| `listar_acervo` | índice e lista de notas — sempre o primeiro passo |
| `buscar_no_acervo` | notas com todas as palavras (ignora acento; casa palavras, não sentido) |
| `ler_nota` | abrir uma nota |
| `salvar_nota` | gravar nota, **só com OK do advogado**; não substitui sem `substituir=true` e guarda a versão anterior |
| `criar_esqueleto_acervo` | criar `indice.md`, `teses/`, `precedentes/`, `casos/` numa pasta vazia, com OK do advogado |
| `conferir_acervo` | lint estrutural, só quando o usuário pedir |

```
<pasta do acervo>/
├── indice.md      # uma linha por nota — o único arquivo lido por inteiro sempre
├── precedentes/   # só julgado VERIFICADO — nunca de memória
├── teses/         # uma tese por arquivo
└── casos/         # retrospecto breve — não os autos
```

Se a pasta não tiver `indice.md`, diga isso e pergunte se o advogado quer criar o esqueleto. Nunca crie acervo alternativo em outro lugar.

Uma nota por tese, precedente ou caso, não um arquivo crescente. O `indice.md` substitui ler tudo: uma linha por nota, sempre carregado; o resto só sob demanda. A organização é por **tipo**, não por cliente nem por data: teses e precedentes servem a um caso que ainda não existe.

## Consultar (antes de pesquisar)

Sempre que for pesquisar jurisprudência para uma tese:

1. `listar_acervo` (e, se preciso, `buscar_no_acervo` com as palavras da tese).
2. Se a tese já tem nota em `teses/`, abra-a: ela lista os precedentes favoráveis e contrários e a posição de cada órgão julgador.
3. **Todo precedente carrega `verificado_em`.** Com mais de 6 meses, é pendência de reconfirmação, não pesquisa dispensada. Súmula cancelada e tema superado não avisam ninguém.
4. Só pesquise o que a nota não cobre, ou para reconfirmar o que venceu.

Diga ao usuário o que veio do acervo e o que veio de pesquisa nova.

## Depositar

São **dois** gatilhos, e o segundo é o que quase sempre se perde:

1. **Depositar**: a tese foi de fato usada numa peça. Não precisa esperar o desfecho, mas também não se guarda tese só cogitada e descartada. Pergunte se o advogado quer guardar; não decida sozinho.
2. **Colher**: saiu decisão de mérito que aplicou ou rejeitou a tese. Volte na nota, preencha `resultado_em_juizo` e ajuste `posicao_por_orgao`. O gatilho é o próprio usuário contar que saiu a decisão ("saiu a sentença daquele caso"). Sem colheita, o acervo só sabe o que foi *alegado*, nunca o que *funcionou*.

**Precedente** (`precedentes/<slug>.md`). Os nomes de campo são os da **ficha de precedente** do Mapa do Caso; use exatamente estes:

```markdown
---
tipo: precedente
tribunal: STJ
orgao: Terceira Turma          # LIDO DO TEXTO do acórdão, nunca do cadastro do portal
orgao_fonte: fecho             # fecho | cabeçalho | índice
chave: REsp 0.000.000/XX       # classe + número como vai aparecer na peça
numero: 0000000
relator: Nome do relator       # LIDO DO TEXTO
relator_para_acordao:          # obrigatório quando o julgamento foi por maioria
julgamento: 2026-03-12
publicacao:
tipo_decisao: acórdão          # acórdão | acórdão em embargos | decisão monocrática | tese de repetitivo...
id_documento:
link:                          # portal OFICIAL, da MESMA peça do id_documento; nunca fabricado
outras_decisoes_no_mesmo_numero:
autoridade: B                  # A vinculante forte · B precedente qualificado · C observância qualificada · D orientativo · E editorial
overruling_status: vigente     # vigente | superado por X | não checado
verificado_em: 2026-08-14      # data da CONFERÊNCIA, não do depósito
verificacao: inteiro teor lido # | tese oficial lida | só ementa/índice | não conferido
fonte_verificacao: "como e onde foi lido"
sustenta: "Em uma frase, o que o julgado sustenta — nunca mais amplo que o trecho abaixo"
teses: [slug-da-tese]          # par de precedentes_favoraveis na nota da tese
limites: "condição de que a ratio depende, e o que o julgado NÃO sustenta"
---

## Ementa ou trecho (cópia literal)
Transcrição literal, cortes com [...].

## Dispositivo (ou "tese", se fixou tese em repetitivo)
Transcrição literal. Resumo com o verbo do tribunal vai em `sustenta`, não aqui.

## Fatos relevantes
2 a 4 fatos materiais de que a ratio depende — permite o distinguishing depois.

## Ratio ou dictum
Razão necessária do resultado, ou dito de passagem? "indeterminado" se só a ementa foi lida.

## Como foi usado
[[slug-do-caso]] — sustentou a tese X
```

`teses` (no precedente) e `precedentes_favoraveis` (na tese) são as duas pontas do mesmo elo: mantenha as duas ao depositar. `sustenta` é outra coisa: texto livre que descreve o alcance do julgado e nunca pode ser mais amplo que o trecho.

O trecho é **cópia do que foi lido**, nunca reconstrução. Sem o texto em mãos, deixe em branco e marque `PENDENTE: abrir o acórdão antes de citar em peça`. Vale para ementa, link e qualquer campo não conferido. Nota incompleta e sinalizada é infinitamente melhor que nota completa e inventada.

Notas antigas podem usar sinônimos (`classe_numero`, `status`, `url`, `data_julgamento`, `doc_id`, `orgao_julgador`) e continuam legíveis; quando as duas formas aparecem, o nome canônico vence. Nota nova escreve só o canônico.

**Tese** (`teses/<slug>.md`):

```markdown
---
tipo: tese
enunciado: "Em uma frase"
autoridade_da_base: solida   # solida = 2+ precedentes independentes · isolada = 1 só · sem_apoio
posicao_por_orgao:           # órgão lido do texto do acórdão, nunca do filtro do portal
  - orgao: Nome do órgão
    posicao: favoravel       # favoravel | contraria | dividida | desconhecida
    base: "Classe+número (relator, data), lido"
precedentes_favoraveis: [slug-do-precedente]
contra_teses: []
resultado_em_juizo: "0 procedentes - 0 improcedentes"   # decisões de mérito reais
ultima_revisao: 2026-08-14
---
```

`solida` exige **dois julgamentos independentes**: o mesmo acórdão em duas fontes conta como um. `resultado_em_juizo` conta decisões de mérito que aplicaram a tese, não quantos precedentes a sustentam. Tese nova começa em `0-0`.

**Caso** (`casos/<slug>.md`):

```markdown
---
tipo: caso
data: 2026-08-14
tese_usada: [slug-da-tese]
resultado: pendente   # pendente · procedente · improcedente · acordo · outro
---

Três a cinco linhas: qual tese foi usada, o que o juízo decidiu (ou "ainda
sem decisão"), o que faria diferente. Não é o processo; é a lição.
```

Guarde o **mínimo**: sem nome de cliente, CPF, dado bancário ou outro identificador. Use slug temático (`2026-atraso-obra-construtora`), nunca o nome da parte. `resultado: pendente` é estado normal.

Depois de qualquer depósito, **atualize `indice.md`** com uma linha curta (até ~25 palavras) para a nota.

## Conferir (lint, sob pedido)

Quando o usuário pedir ("confere o acervo", "o que está vencido?"), use `conferir_acervo`. Ele aponta: precedente com `verificado_em` vencido (mais de 6 meses), ausente ou no futuro; tese apoiada em precedente superado; referência quebrada entre notas; nota fora do `indice.md`; nota nunca usada e parada há mais de 30 dias; `solida` com menos de dois precedentes; campo ausente sem `PENDENTE:`. Não julga nada que exija critério jurídico.

Precisa de Python 3 no computador. Sem ele, a ferramenta responde `[LINT NÃO REALIZADO]`: diga isso, e não que o acervo está em ordem.

Não rode a conferência por conta própria a cada conversa: o acervo pode ter detalhe tático, e resumi-lo sem pedido aumenta a exposição sem necessidade.

## Regra dura

Nunca entra em `precedentes/` julgado que não foi verificado nesta conversa (por ferramenta de pesquisa, leitura no portal oficial ou conferência do próprio advogado) ou que já não estivesse aqui com a mesma verificação. Citação de memória não vira exceção porque "já vimos isso antes": sem nota com `verificado_em`, não existe para efeito de citar em peça.

## Sigilo

- **Nunca publique nota do acervo como artifact ou página web**: um precedente público cruzado com "como foi usado" num caso identifica o cliente.
- **Nunca misture acervos de escritórios diferentes.** Se notas de outro lugar forem copiadas para cá, pare e confirme: a posição de órgão julgador de um escritório não é o histórico de outro, e a mistura produz jurimetria falsa.
- O conteúdo que passa pela conversa é processado na nuvem do provedor; o advogado deve conhecer as configurações de privacidade da própria conta.
