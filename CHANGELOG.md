# Versões

## 1.5.0 (22/12/2026)

- Novo: consulta de andamento no Datajud (API Pública do CNJ): `consultar_processo_datajud`, `novidades_processos_datajud` (até 25 processos), `buscar_processos_datajud` e `diagnostico_datajud`. Sem login. O número do processo consultado é enviado ao CNJ. Metadado com dias ou semanas de atraso: nunca fonte de prazo.

## 1.4.0 (21/12/2026)

- `conferir_minuta` ganha dois avisos (🟡, não bloqueiam): afirmação de jurisprudência "pacífica" ou "consolidada" sem súmula, tema ou IRDR no parágrafo; e o mesmo dado escrito de dois jeitos na peça (número de processo, CPF ou CNPJ quase igual, valor da causa, data de admissão ou dispensa, nome) ou pedido repetido.

## 1.3.0 (21/12/2026)

- Novo: `conferir_minuta` cruza a minuta com o grafo do caso por regra fixa e dá o veredito pelo código ("NÃO LIBERADA: N 🔴" ou "SEM BLOQUEIO MECÂNICO"). Acha pedido em lacuna, pedido sem amarração, assunção ou fato sem prova afirmado como fato, número de processo com dígito verificador errado e marcador de pendência (🔴), e ainda proposta usada, precedente que distingue, nó e parágrafo sem amarração, dado só na peça e aspas fora das fontes (🟡). Com `titulo`, compara as rodadas (resolvidos, persistentes, novos) e depois de três rodadas seguidas com 🔴 manda parar e levar ao advogado. Guarda só número da rodada, contagem de rodadas seguidas com 🔴, data e hash dos achados em `conferencias.json`, nunca trecho da peça nem o título. Não exige Python.
- Novo prompt `conferencia_adversarial`, para conferir a minuta em conversa nova.
- Guia de conferência: teste às cegas do julgado, leitura como o gabinete, texto oculto na própria minuta e "Ciclo de revisão" (para depois de três rodadas seguidas com 🔴, última em contexto limpo). Guia de pesquisa: "Rodada adversa" com regra de parada.

## 1.2.3 (17/12/2026)

- Mapa do caso: o guia de leitura ganhou "Orçamento de contexto" (quanto custam os autos na janela da conversa, ler em lotes e registrar no mapa ao fim de cada lote, extrair e buscar em vez de reler, como retomar depois de compactar).

## 1.2.2 (16/12/2026)

- Correção do `print_documento`: em computador com mais de um Python, se o primeiro não tiver as bibliotecas, tenta os outros (no Mac, inclusive os de `/usr/local/bin` e do Homebrew) antes de desistir. O aviso mostra o comando de instalação com o caminho do Python certo.
- Correção do `print_documento`: a transcrição tirada por OCR podia sair com as palavras fora de ordem.

## 1.2.1 (11/12/2026)

- Retórica: nova seção "Peça lida por IA" (resumo e triagem por IA, perda de dado, precedente sem margem para distorção), com guia de pesquisa e teste de resumo cego. `conferir_redacao` avisa de valor em R$ que aparece só no meio de peça longa.

## 1.2.0 (11/12/2026)

- Novo, opcional: `print_documento` recorta um trecho de PDF para a peça, confere se a letra fica legível e se os números batem por OCR, e entrega a transcrição visível junto. Exige Python 3 (pypdfium2, pillow) e Tesseract com português.

## 1.1.0 (10/12/2026)

- Registro local de erros: quando uma ferramenta falha, fica anotado no seu computador só o nome dela, o tipo do erro, a data, a versão e o sistema. O feedback leva esse resumo, para o autor saber o que consertar (dá para tirar com `incluir_erros: false`). Nunca guarda texto do caso. Desligar: variável `METODO_JURIDICO_SEM_DIARIO=1`.
- Crédito do autor uma vez por conversa.
- Teste automático a cada mudança, em Mac, Windows e Linux, com o pacote instalado numa pasta com espaço no nome.

## 1.0.0 (10/12/2026)

Primeira versão pública. Reúne numa extensão só as três partes que antes eram extensões separadas:

- **Mapa do Caso**: método do mapa e ferramenta `montar_grafo` (lacunas por regra, grafo em Mermaid, comparação entre rodadas, risco aceito pelo advogado).
- **Retórica Jurídica**: método de redação da fundamentação e ferramenta `conferir_redacao`.
- **Segundo Cérebro**: acervo de teses e precedentes, agora opcional (sem pasta, o resto funciona).
- Novo: `verificar_atualizacao`, `baixar_atualizacao` (com conferência SHA-256) e `enviar_feedback` (recusa dado de caso).

Quem tinha as extensões separadas (Mapa do Caso, Retórica Jurídica, Segundo Cérebro) pode desinstalá-las depois de instalar esta. A pasta do acervo continua a mesma: basta escolhê-la de novo nas configurações.
