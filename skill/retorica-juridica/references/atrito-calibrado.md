# Atrito calibrado: facilitar a estrutura, interromper o padrão no fato que decide

Pesquisa de 17/10/2026, a partir de um artigo de opinião ("Petição fácil de ler é petição fácil de ignorar"), conferido contra a literatura. Fontes lidas só em resumo de busca; confiança marcada em cada ponto.

## A tese do artigo e o que dela se sustenta

O artigo diz: o juiz experiente lê por padrões (Sistema 1), a petição clara e padronizada se encaixa no esquema dele e é decidida por reconhecimento; só o que resiste ao reconhecimento ativa o Sistema 2. Logo, plante fricção no lugar certo: (1) síntese decisória no início, (2) especificidade factual calibrada, (3) antecipação explícita da tese contrária.

**Não se sustenta como mecanismo empírico.** A versão forte da ideia (texto difícil de ler ativa raciocínio analítico) vem de Alter, Oppenheimer et al. (2007) e não replicou: Meyer et al. (2015, 13 laboratórios, N=7.365), Thompson et al. (2013) e Many Labs II (2018). Diemand-Yauman et al. (2011) é disputado. Song & Schwarz (2008) é efeito de detecção de erro embutido em pergunta, não de persuasão, e não foi verificado. Confiança de que o efeito não é confiável: alta. Fontes (resumos): https://blog.jcx.au/posts/the-study-that-just-wont-die-disfluency-edition ; https://link.springer.com/10.1007/s11409-023-09366-7

**Não há estudo de eye-tracking de juízes lendo petições.** O que existe é por analogia (padrão em F de usabilidade web) ou sobre decisão, não sobre peça (https://www.coll.mpg.de/144976/2020_03online.pdf). Nenhuma fonte achada mede leitura de petição por juiz brasileiro.

**O que existe de evidência vai no sentido oposto à leitura literal do artigo.** Long & Christensen (2011, 882 apelações): sem correlação entre legibilidade (Flesch) e êxito; intensificadores ("claramente", "muito") do recorrente se associam a mais derrotas (correlação, sem causalidade). Surveys de juízes (autodeclaração): preferência por petição mais curta, com títulos, frases-tópico e frases curtas (Flammer, Michigan Bar Journal, 292 juízes, 66% por inglês simples, mais forte em apelação); queixa principal é omissão de argumento. Confiança média. https://lawrepository.ualr.edu/appellatepracticeprocess/vol12/iss1/13 ; https://www.michbar.org/file/barjournal/article/documents/pdf4article1900.pdf

## Como reconciliar: duas camadas

O artigo acerta num ponto prático e erra no mecanismo. A reconciliação que o método adota:

1. **Camada da estrutura: facilitar.** Título que afirma a conclusão, frase-tópico, parágrafo curto, voz ativa. É o que os juízes dizem querer. Facilitar a *navegação* não torna o *conteúdo* ignorável.
2. **Camada do conteúdo: ponto de atrito, só onde o caso decide.** O que prende o leitor experiente não é texto difícil, é informação que o esquema pronto não previa: o número exato, o fato datado, a objeção que ele ia fazer já respondida. Isso é útil porque entrega verificação de graça, não porque canse o leitor.

Resumo: forma previsível, conteúdo decisivo imprevisível.

## As três técnicas, no padrão do método

**1. Síntese decisória no início.** Três linhas: o que se discute, a tese central, os fundamentos independentes. A Seção 9 já exige parágrafo-síntese em peça média e Resumo + caixa em razões recursais; a adição é o *conteúdo* da síntese: nomear explicitamente que os fundamentos são independentes (cada um basta) quando for verdade, e dizer a questão em termos do caso, não da classe da ação. Levantamento de 2010 (blog, confiança baixa): juízes não gostam de sumário que só repete os títulos.

**2. Especificidade factual calibrada.** Troque o quantificador vago pelo dado que os autos permitem, **só no fato que decide**. "Habitualmente trabalhava além da jornada" vira o número, o período e o id. do documento. Três cuidados:
- precisão que os autos não dão é fabricação; sem dado, mantenha a afirmação genérica e diga que a prova é a ser produzida;
- número em todo fato vira ruído, e o juiz volta a folhear; um a três por peça;
- cada dado leva o id. ou a folha dos autos, o que serve também à triagem por IA que lê trecho solto: o fato fica autossuficiente.

O lint (`lint_peca.py`) avisa de quantificador vago em frase sem número; o aviso é pergunta, não ordem.

**3. Antecipação da tese contrária.** Só quando o adversário certamente a sustentará (em contrarrazões e apelação já se sabe qual é). Encaixe com a Seção 8 (onde colocar a refutação) e com o art. 489 §1º, IV, do CPC (a decisão que não enfrenta argumento capaz de infirmar a conclusão não é fundamentada): ao enfrentar na peça, entrega-se ao juiz o trecho que ele precisaria escrever. Conferir o texto do inciso no Planalto antes de citar em peça. Tese contrária improvável não merece espaço: dar-lhe voz empresta credibilidade.

## Orçamento de atrito

- Um a três pontos de atrito por peça, cada um no fato ou na objeção que decide.
- Teste de posição: onde o juiz *esperava ler uma fórmula* ("habitualmente", "diversas vezes", "restou comprovado")? É ali.
- Atrito espalhado vira ruído. Se a peça inteira exige verificação, nenhum ponto se destaca.

## O que NÃO fazer (por esta pesquisa)

- Desfluência deliberada: fonte feia, itálico extenso, layout estranho. Sem base.
- Intensificadores e advérbios de ênfase para "chamar atenção" (correlacionam com perda).
- Negrito amplo, caixa alta, sublinhado: já vedados ou limitados pela regra da casa.
- Tabela ou número ornamental: só entra o que compara ou prova algo (regra editorial, sem estudo).
- Citar "o Sistema 2 se ativa" como razão em ensino ou parecer interno sem a ressalva da replicação.

## Lacunas

Não há estudo brasileiro empírico sobre leitura de petição por juiz; não há fonte primária de uso de IA para resumir petição nos tribunais (a Res. CNJ 615/2025, de 11/03/2025, trata de governança da IA no Judiciário; Athos/Sinapses/MARIA existem, mas nenhuma fonte achada confirma triagem de peça); o Pacto Nacional do Judiciário pela Linguagem Simples (CNJ, 2023) é adesão voluntária. Reconferir antes de afirmar qualquer um destes em peça.
