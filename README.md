<p align="center"><img src="icon.png" width="96" alt=""></p>

# Método Jurídico para o Claude

Extensão gratuita para o **Claude Desktop** (Mac e Windows) que faz o Claude trabalhar como um advogado cuidadoso: primeiro organiza o caso, depois escreve, e nunca inventa jurisprudência.

Criada pelo advogado Roberto Grécia ([@robertogrecia](https://github.com/robertogecia)).

## ⬇️ Baixar

**[Baixar o Método Jurídico (Metodo-Juridico.mcpb)](https://github.com/robertogecia/metodo-juridico-claude/releases/latest/download/Metodo-Juridico.mcpb)**

É um arquivo só, com tudo o que está abaixo.

## O que ela faz

| Parte | Para quê | Peça assim |
|---|---|---|
| **Mapa do Caso** | Antes de escrever: liga cada pedido a tese, fato e prova, aponta o que falta (alegação sem prova, pedido sem fundamento, argumento da outra parte sem resposta, prazo de preclusão) e desenha o caso em verde, amarelo e vermelho. | "Monte o mapa deste caso" (anexe a inicial, a contestação, a decisão) |
| **Conferência da minuta** | Com a peça redigida: o código cruza a minuta com o grafo e dá o veredito (pedido em lacuna, fato sem prova afirmado como fato, número de processo com dígito errado, marcador de pendência, dado só na peça, "pacífico" sem precedente vinculante, dado escrito de dois jeitos), rodada a rodada, e manda parar depois de três rodadas seguidas com 🔴. A leitura adversarial segue em conversa nova. É um veredito, não um bloqueio: a extensão não impede ninguém de protocolar. | "Confira esta minuta contra o grafo" · "Faça a conferência adversarial desta minuta" |
| **Retórica Jurídica** | Na hora de escrever: ordem dos argumentos, narrativa, resposta às falácias da outra parte, títulos e parágrafos que o juiz lê. Confere a minuta no fim. | "Redija a fundamentação com o método de retórica" · "Confira a redação desta minuta" |
| **Print de documento** (opcional) | Recorta o trecho decisivo de um PDF para colar na peça, confere se fica legível e se os números batem, e entrega a transcrição junto: o juiz vê o documento e a IA do tribunal lê o texto. | "Faça o print da cláusula 7 da página 3 do contrato" (informe onde está o PDF) |
| **Andamento (Datajud/CNJ)** | Capa e movimentos de um processo, ou o que andou numa lista deles, pelo número. Base pública do CNJ, sem login, com dias ou semanas de atraso: não serve para contar prazo. | "O que andou no processo X?" |
| **Segundo Cérebro** (opcional) | Depois da peça: guarda numa pasta sua as teses e os precedentes que você já conferiu, para não pesquisar do zero. | "Já usei essa tese antes?" · "Guarde esta tese no acervo" |

## Como instalar (5 minutos)

1. **Tenha o Claude Desktop.** Baixe em [claude.com/download](https://claude.com/download), instale e entre na sua conta.
2. **Baixe o arquivo** pelo link acima. Ele vai para a pasta Downloads.
3. **Abra o Claude Desktop** e vá em **Configurações > Extensões** (no menu do Claude; em inglês, *Settings > Extensions*).
4. **Arraste o arquivo `Metodo-Juridico.mcpb`** para essa tela (ou dê dois cliques nele) e clique em **Instalar**.
5. **Pasta do acervo:** se quiser usar o Segundo Cérebro, escolha uma pasta vazia, só para isso. Se não quiser, deixe em branco.
6. **Feche e abra o Claude.** Numa conversa nova, digite: *"Monte o mapa deste caso"*.

Não precisa instalar mais nada. Só duas conferências automáticas (da minuta e do acervo) pedem o **Python 3**: no Mac costuma já existir; no Windows, instale em [python.org](https://www.python.org/downloads/) marcando *"Add python.exe to PATH"*. Sem ele, o resto funciona e o Claude avisa que a conferência não foi feita.

## Print de documento: o que instalar (opcional)

Só para o print. Sem isso, o resto da extensão funciona igual.

- **Mac:** com o [Homebrew](https://brew.sh), no Terminal: `brew install tesseract tesseract-lang` e `python3 -m pip install pypdfium2 pillow`.
- **Windows:** instale o [Python](https://www.python.org/downloads/) (marque *"Add python.exe to PATH"*) e o [Tesseract](https://github.com/UB-Mannheim/tesseract/wiki) (marque o idioma *Portuguese*). Depois, no Prompt de Comando: `python -m pip install pypdfium2 pillow`.

Tudo roda no seu computador: o documento não sai dele e o OCR não gasta crédito. Se faltar algo, o Claude diz o que instalar. Se o Mac recusar o `pip` ("externally managed environment"), acrescente `--break-system-packages` ou peça ajuda a quem cuida do computador.

## Atualizar

Peça ao Claude: **"verifique a atualização do Método Jurídico"**. Ele mostra o que mudou e, se você pedir, baixa a versão nova, confere o arquivo e abre o instalador para você confirmar. Uma vez por semana a extensão também avisa, sozinha, quando há versão nova.

## Mandar feedback

Peça ao Claude: **"quero mandar um feedback sobre o Método Jurídico"**, e diga o que aconteceu ou o que sugere. Ele prepara o texto (com o resumo dos erros registrados no seu computador, se houver) e abre a [página de feedback](https://github.com/robertogecia/metodo-juridico-claude/issues) para você revisar e enviar (precisa de conta gratuita no GitHub).

A página é **pública**. O Claude recusa texto com número de processo, CPF, CNPJ, e-mail ou telefone. Nunca descreva o caso do cliente.

## O que saber antes de usar

- **É rascunho.** Toda saída é para revisão do advogado. Tese, pedido e protocolo são decisão sua.
- **Jurisprudência:** a extensão não pesquisa tribunal sozinha. Ela usa as ferramentas de pesquisa que você tiver conectadas no Claude e marca como pendente o que não pôde pesquisar. Nunca cita de memória.
- **Seus documentos** ficam na conversa: a extensão só abre arquivo do computador quando você pede um print, e só o PDF indicado; o print é gravado numa pasta `prints` ao lado dele. O acervo grava só na pasta que você escolheu. O grafo guarda a última rodada de cada caso em `.metodo-juridico`, na sua pasta de usuário (só códigos, cores e o começo de cada frase). A conferência da minuta guarda ali, em arquivo separado, só o número da rodada, a contagem de rodadas seguidas com 🔴, a data e o código e o hash de cada achado: nada da peça nem do título.
- **Internet:** a extensão fala com o GitHub, para ver se há versão nova, sem nada do caso; e, quando você pede andamento, com o CNJ (API Pública do Datajud e a página que publica a chave), enviando o número do processo ou os códigos da busca.
- **Registro de erros:** quando uma ferramenta falha, a extensão anota no seu computador (pasta `.metodo-juridico`) só o nome da ferramenta, o tipo do erro, a data e a versão. Esse resumo vai junto ao feedback, se você enviar, para o autor saber o que consertar. Nunca guarda texto do caso.
- **Windows:** o código foi preparado para Windows, mas até esta versão só foi testado no Mac. Se algo falhar, mande feedback.

## Licença

© 2026 Roberto Grécia Bessa. **Todos os direitos reservados.** Uso gratuito no seu próprio trabalho. É proibido redistribuir, vender, republicar ou adaptar, no todo ou em parte, sem autorização escrita do autor. Para indicar a extensão a um colega, mande o link desta página. Termos completos em [LICENSE](LICENSE).
