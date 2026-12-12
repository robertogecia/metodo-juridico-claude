# Peça lida por IA: o que a pesquisa mostra e o que fazer

Pesquisa de 11/12/2026. Esta seção amplia a Seção 12 de [escrita-persuasiva-formato.md](escrita-persuasiva-formato.md), que trata só da posição (início, meio e fim).

## O que se sabe

Duas rodadas de busca na web, com rodada adversa (o Gemini estava sem cota no dia, então não entrou). Leitura só de resumos de busca, não dos artigos inteiros: confira nas fontes antes de citar.

**Posição (início, meio, fim)**
- Modelos usam melhor o começo e o fim do texto longo e pior o meio: [Liu et al., "Lost in the Middle"](https://arxiv.org/abs/2307.03172). Em resumo, a fidelidade tem forma de U e piora com o tamanho: [Wan et al.](https://arxiv.org/abs/2410.23609); o viés é forte para o início e menor para o fim: [Wan et al., contexto em resumo](https://arxiv.org/html/2310.10570v6).
- **Limite importante:** o efeito é mais forte quando o texto ocupa até cerca de metade da janela do modelo e some perto do limite dela ([Positional Biases Shift as Inputs Approach Context Window Limits](https://arxiv.org/html/2508.07479v1)). Uma petição é pequena para as janelas atuais, então fica na faixa em que o efeito existe. Os resultados variam muito entre modelos e testes, e as técnicas de correção não valem para todo modelo ([GM-Extract](https://arxiv.org/html/2511.13900v1)).
- **Não achei teste dos modelos mais recentes**, nem de um tribunal brasileiro, nem teste direto de repetir o dado no início e no fim. O mais próximo: repetir a instrução junto de cada trecho melhorou a resposta ([R&R](https://arxiv.org/html/2403.05004v1)).

**Dado, nome e número**
- Resumo jurídico por IA já trocou nome de juiz por nome de advogado e gerou número que não está no original ([Legal Case Judgement Summarization](https://arxiv.org/pdf/2306.01248)). Em resumo de documento financeiro, modelos pequenos tendem a omitir os números ([arXiv 2404.06162](https://arxiv.org/html/2404.06162v1)). Omitir informação-chave é falha comum de resumidores ([FABLES](https://arxiv.org/pdf/2404.01261)).
- Resumo em etapas (resume cada pedaço e junta) fica mais coerente e com **menos detalhe** ([BooookScore](https://arxiv.org/pdf/2310.00785v1)).

**Enquadramento e tom**
- Em 26% dos resumos de teste o modelo mudou o enquadramento ou o sentimento do texto, e leitores humanos foram influenciados pelo resumo ([Alessa et al.](https://arxiv.org/pdf/2507.03194)). Não achei teste isolando adjetivo da fonte.

**Texto que se entende solto**
- Resolver pronome e referência antes de dividir o texto em trechos melhora a recuperação ([Jang et al.](https://arxiv.org/html/2507.07847v1)); trecho de qualidade é o que se entende sozinho ([Adaptive Chunking](https://arxiv.org/pdf/2603.25333)).

**Dado com fonte e citação literal**
- Estatística, citação literal e referência aumentaram em até 40% a presença da fonte nas respostas de IA ([GEO, Aggarwal et al.](https://arxiv.org/pdf/2311.09735)). É estudo de busca na web, não de petição; vale como indício, não como prova.

**Jurisprudência**
- Ferramentas de pesquisa jurídica com IA erram mais de 17% das vezes, e um erro típico é descrever a lei certa citando fonte que não a sustenta ([Magesh et al., 2025](https://law.stanford.edu/publications/hallucination-free/), versões de 2024). É o risco de o resumo atribuir ao precedente o que ele não diz.

**Uso real por juízes**
- Juízes dos EUA usam IA sobretudo em tarefas preparatórias, como resumir peças, e com cautela ([Thomson Reuters](https://www.thomsonreuters.com/en-us/posts/ai-in-courts/responsible-ai-use/)). **Não achei orientação formal ao advogado sobre redigir para leitor-IA.** No Brasil, o CNJ regula a IA no Judiciário pela [Resolução 615/2025](https://atos.cnj.jus.br/atos/detalhar/6001); não li o texto sobre resumo de processo nem a alteração de 2026.

**Texto escondido para a IA**
- Houve sanção no Brasil (3ª Vara do Trabalho de Parauapebas, TRT-8: multa e suspensão pela OAB-PA, segundo a imprensa, por texto branco dirigido à IA do tribunal; há também caso em Porto Velho) e nos EUA (Connecticut, ago/2026). Há decisão que afastou multa por texto de IA esquecido na peça, por não ser má-fé deliberada (TRT-3). Fontes: [Migalhas](https://www.migalhas.com.br/depeso/455832/prompt-injection-no-judiciario-brasileiro-sentenca-historica), [Securityaffairs](https://securityaffairs.com/197370/ai/invisible-ai-prompts-trigger-court-sanctions.html). Valores e datas, só pela decisão.

## O que a evidência não sustenta
- A regra 2 abaixo (dado em três lugares) é inferência: sem teste direto. Vale porque o início e o fim são os pontos mais bem lidos e porque o dado reaparece onde é provado.
- Nenhum estudo mostra que redigir assim melhora o resumo do gabinete. Ele reduz risco; não o elimina.
- Nenhum teste mostra o efeito do adjetivo sozinho; a regra 7 se apoia no resultado de enquadramento e na boa técnica de verificabilidade.

## O que tende a se perder (inferência, do mais ao menos provável)

1. o fato decisivo que está só no meio;
2. número e data citados uma vez, no meio de parágrafo;
3. quem fez o quê, quando o trecho é lido solto ("o referido contrato", "a parte");
4. a diferença entre o que o precedente decidiu e o que é voto vencido ou obiter;
5. a ressalva e a condição ("desde que", "salvo se");
6. o pedido subsidiário.

## As oito regras

1. **Questão e resposta primeiro.** Abra com a questão em uma frase e a resposta em outra. A síntese traz os 2 a 4 dados que decidem (valor, data, id. do documento), não só a tese.
2. **Dado decisivo em três lugares:** na síntese, onde é provado (com o id.) e no pedido ou na conclusão. Nunca só no meio. O lint avisa de valor em R$ que aparece só no meio.
3. **Seção que se entende solta.** Lida sozinha, ela diz de quem fala, de qual contrato ou ato e qual id. Sem "o referido", "supra", "conforme dito acima", "tal fato". Um rótulo por parte e por documento, sempre o mesmo (não alterne "banco", "instituição", "réu" e "apelado").
4. **Título é conclusão com o dado.** "A multa de 2% incide só sobre o saldo vencido, de R$ 48.350,00 (id. X)". Resumo em etapas resume cada seção separada, e o título sobrevive.
5. **Precedente e doutrina sem margem para distorcer.** Diga a razão de decidir em uma frase do autor da peça antes da transcrição, transcreva literal só o trecho decisivo, diga a natureza (tese vinculante, ementa, voto vencido, obiter) e faça a ponte com o caso ("no caso é igual porque X"). Precedente contrário vai com a distinção em frase própria. Doutrina: a conclusão do autor na frase anterior ao bloco, nunca bloco longo no meio sem ela.
6. **Pedidos numerados e autossuficientes** (verbo, objeto, fundamento, valor), com a mesma redação na síntese e no fecho. O subsidiário entra na mesma lista, rotulado, não em parágrafo à parte.
7. **Texto neutro e verificável.** Adjetivo e advérbio de intensidade não sobrevivem a resumo; dado com id. sobrevive. Nunca escreva dirigido à máquina: nenhuma instrução à IA, nenhum texto oculto. O lint trava isso e é deslealdade processual.
8. **Print com transcrição visível** (ver `print_documento`): a imagem sozinha pode não ser lida.

## Teste de resumo cego (opcional)

Use em peça decisiva ou longa; custa uma chamada. Abra uma **conversa nova, sem anexar o mapa nem os autos**, cole só o texto da peça e peça: (a) o resumo de 10 linhas que um assessor faria; (b) a lista dos fatos, valores, datas, precedentes e pedidos que ele usaria. Compare com os itens decisivos do mapa:

- o que **sumiu** sobe para a síntese ou para um título;
- o que veio **trocado** (valor, parte, data) aponta ambiguidade na redação: reescreva o trecho;
- a tese não muda para agradar o resumo.

Limite: o modelo do teste não é o do tribunal. O teste acha o que é frágil na peça, não prevê o resumo que o gabinete vai ler.
