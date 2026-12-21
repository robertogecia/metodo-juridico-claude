# Pesquisa e ficha de precedente

## Primeiro: o que existe nesta conversa

Antes de pesquisar, liste as ferramentas de pesquisa jurídica disponíveis (conectores de jurisprudência, extensões de tribunal, pesquisa de legislação, busca na web) e quais tribunais cada uma cobre. Diga isso ao usuário em uma linha. Tribunal sem ferramenta que o cubra é frente **pendente**: `[PESQUISA NÃO REALIZADA — sem ferramenta para <tribunal>]`.

- Se houver ferramenta própria do tribunal (extensão ou conector daquele tribunal), use-a para ele, e prefira-a a bases agregadoras.
- **Busca na web serve para localizar e para doutrina**, e para abrir o inteiro teor no **portal oficial** do tribunal. Resultado de blog, site de notícias ou agregador é pista, nunca ficha.
- Nunca contorne bloqueio, limite de uso ou CAPTCHA de portal de tribunal. Portal que recusa acesso automatizado é frente pendente, e o advogado pode abrir o julgado no navegador e colar o texto na conversa.

## O que cada frente leva

Uma frente por tese estruturante; teses acessórias podem ir juntas.

- a **tese em uma frase**, com o **dispositivo** legal;
- o **fato concreto** a que ela se aplica (é o que separa precedente aplicável de ementa genérica);
- a **contra-tese** que se espera: precedente contrário achado agora vale mais que surpresa na réplica;
- o **tribunal de interesse** e, se conhecidos, o órgão e o relator;
- o **vocabulário**: grupos de expressões equivalentes que os julgados podem usar para o mesmo fato ("negativação", "inscrição indevida", "cadastro de inadimplentes");
- **teto**: quantos julgados, quantos lidos na íntegra. Pesquisa sem teto cresce sozinha.

**Posição do órgão que vai julgar.** Quando o caso corre num tribunal específico, o entendimento da câmara ou turma (e do relator, se já sorteado) vale mais que o de tribunal distante. Amostra dirigida: poucos acórdãos, os mais próximos, lidos de verdade. **Resultado não é posição**: recurso provido por outro fundamento nada diz sobre a tese. Quem afirma "a câmara rejeita essa tese" tem de ter lido os acórdãos que cita.

## Regras de verificação

- **Confirmado só depois de ler.** Ementa de índice ou trecho destacado sem leitura do inteiro teor (ou do texto oficial da tese) é `LOCALIZADO, NÃO CONFERIDO`, nunca "confirmado".
- **Índice é indício, texto é prova.** Órgão e relator vão para a ficha lidos do TEXTO do acórdão (fecho, ata, cabeçalho, assinatura), não do cadastro do portal, que erra, sobretudo quando câmaras são criadas ou relatores mudam de órgão. Registre em `orgao_fonte` de onde veio (`"fecho"`, `"cabeçalho"` ou `"índice"`).
- **Um número, vários julgados.** Sob o mesmo número convivem acórdão original, embargos, segundos embargos e, às vezes, voto vencido indexado como documento próprio. Sempre que um número devolver mais de um documento, liste todos com data, tipo, resultado e relator, e diga qual é o da ficha. A decisão se identifica por **número + data + id do documento**.
- **Superação é obrigatória** em súmula, vinculante, repetitivo, repercussão geral e IRDR/IAC: confira na fonte oficial se a tese foi revista, cancelada ou superada e preencha `overruling_status`. Em acórdão de câmara não há superação formal: `"não checado"` é a resposta honesta, e mudança de entendimento se apura pela posição do órgão.
- **Relator para o acórdão.** Em julgamento por maioria, confira quem redigiu o acórdão.
- **Teto de leitura.** Se só a ementa ficou acessível, a ficha diz `verificacao: "só ementa/índice"` e `limites` diz qual ambiguidade só o voto resolveria. Meia-verificação declarada é resultado legítimo; apresentada como conferida, não.
- **Dispositivo legal**: confirme o texto vigente na fonte oficial antes de citar. Artigo lembrado de cabeça tem o número certo e o conteúdo errado.
- **Doutrina**: autor, obra, edição e página. Autor real com tese trocada é o erro mais difícil de flagrar.

## Rodada adversa

Depois da pesquisa favorável, faça uma rodada por tese central buscando o contrário, com os termos que o adversário usaria (o vocabulário da outra parte, não o seu). Registre o que foi buscado, onde e com quais termos. Sem resultado, o registro é "não achado nestas fontes", nunca "não existe". O que aparecer entra no mapa como `CT` ou como `PR` contrário, com a ficha.

Regra de parada: a rodada que não traz nó novo encerra a pesquisa daquela tese. O que abrir tese nova vai ao advogado, que decide se entra.

## Regra dura

Só entra o que foi **recuperado nesta pesquisa**, com identificação completa e trecho literal. **Nunca cite julgado, súmula, tema, relator ou doutrina de memória.** Não encontrou? "Não localizado" é resposta completa.

**Pesquisa que falhou não é pesquisa vazia.** Ferramenta ausente, cota esgotada, erro, portal bloqueado: `[PESQUISA NÃO REALIZADA — motivo]`, com a lista do que ficou sem verificar. Nunca "não localizado" quando a verdade é "não consegui pesquisar".

**Precedente ambíguo ou possivelmente contrário não se estaciona.** Ou se lê o voto e se resolve na própria ficha (`limites` + `sustenta`), ou a frente volta com `[CONTRÁRIO NÃO RESOLVIDO — tribunal/órgão/número/data — o que falta ler]`. Julgado do mesmo órgão, posterior ao paradigma que se quer usar, sem distinção nem menção de superação, é presumido vivo e adverso até prova em contrário.

## Ficha de precedente

Uma ficha por julgado, com estes nomes de campo (os mesmos que o Segundo Cérebro guarda). Exemplo fictício, só o formato importa:

```json
{
  "chave": "AC 0000000-00.0000.0.00.0000",
  "numero": "0000000-00.0000.0.00.0000",
  "tribunal": "TJXX",
  "orgao": "2ª Câmara Cível",
  "orgao_fonte": "fecho",
  "relator": "Des. Fulano de Tal",
  "relator_para_acordao": null,
  "julgamento": "2025-01-01",
  "publicacao": null,
  "tipo_decisao": "acórdão",
  "id_documento": "00000000",
  "link": null,
  "outras_decisoes_no_mesmo_numero": [],
  "fatos_relevantes": ["fato material 1 de que a ratio depende", "fato material 2"],
  "ratio_ou_dictum": "ratio",
  "autoridade": "D",
  "overruling_status": "não checado",
  "dispositivo": "texto literal, cortes marcados com [...]",
  "tese": null,
  "ementa": null,
  "trecho": "trecho literal que interessa, cortes marcados com [...]",
  "sustenta": "uma linha sobre o que o julgado decide, nunca mais ampla que o trecho",
  "limites": "a condição de que a ratio depende e o que o julgado NÃO sustenta",
  "verificado_em": "2025-01-15",
  "verificacao": "inteiro teor lido",
  "fonte_verificacao": "ferramenta usada — texto do acórdão"
}
```

- `chave`: classe + número como vai aparecer na peça.
- `dispositivo`, `tese` (só repetitivo, súmula, IRDR, repercussão geral), `ementa` e `trecho` são **sempre literais**, cortes com `[...]`. Sem o texto em mãos: `null` e `verificacao: "não conferido"`.
- `verificacao` ∈ `"inteiro teor lido"` · `"tese oficial lida"` · `"só ementa/índice"` · `"não conferido"`. Só os dois primeiros valem como verificação plena.
- `autoridade`: A vinculante forte · B precedente qualificado · C observância qualificada · D orientativo · E editorial (informativo, notícia: só aponta onde procurar).
- `link`: endereço **oficial e público** da **mesma peça** do `id_documento`, porque o juiz vai abrir. Nunca link de agregador. **Nunca fabrique link**: sem link oficial recuperado, `null`.
- `fatos_relevantes`: 2 a 4 fatos materiais de que a ratio depende, nas palavras do acórdão. É o que permite o distinguishing.
- `ratio_ou_dictum`: se só a ementa foi lida, `"indeterminado"`. Dictum citado como ratio a parte contrária desmonta em uma linha.
- **A ratio do julgado fica em quatro campos:** `sustenta` (a ratio em uma linha: o que foi decidido), `limites` (a condição de que ela depende), `fatos_relevantes` (os fatos materiais) e `ratio_ou_dictum` (se o trecho é razão de decidir). Ficha sem `sustenta` e `limites` preenchidos a partir do inteiro teor não serve de fundamento principal.
- **`sustenta` nunca é mais amplo que o `trecho`.** Todo qualificador que muda o alcance ("mediante fraude", "execução fiscal", "sem autorização") fica no `sustenta`. Releia cada `sustenta` contra o `trecho` antes de usar.
- **Ementa numerada se lê inteira.** Item posterior que aplica a tese de forma diferente vai em `limites`; nunca recorte só os itens favoráveis.

## Quando uma frente volta errada

Ementa genérica em vez de precedente aplicável, leitura que interpretou em vez de transcrever: **refaça só aquela frente**, dizendo o motivo e a evidência. Refazer tudo muda o que estava certo. Na terceira tentativa fracassada, o problema é a pergunta: reformule a tese ou registre a pendência no mapa e siga.

## Consolidando

Antes de qualquer julgado virar `PR`, compare as frentes entre si: precedentes de teses vizinhas podem se contradizer, ou um julgado pode aparecer vigente numa frente e superado em outra. Divergência é sinal para checar. O que não foi encontrado vira `[CARECE DE PRECEDENTE]`; o que não foi pesquisado vira `[PESQUISA NÃO REALIZADA]`, e as duas coisas se registram na seção 9 do mapa.
