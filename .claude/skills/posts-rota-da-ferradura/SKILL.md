---
name: posts-rota-da-ferradura
description: Posts da Rota da Ferradura. Rodízio diário de parceiros com matéria no blog, 1 post no feed e 1 Story no @refugioferradura. Use quando o João pedir "posts da rota da ferradura", post de parceiro ou o post do dia.
---

# Posts da Rota da Ferradura

Responder em português, curto e direto. Skill em construção: a cada ajuste do João, editar este arquivo e registrar no `DIARIO.md`.

## Antes de começar
Ler este arquivo inteiro, o `DIARIO.md`, o `AGENTS.md`, `docs/parceiros.md` e `docs/rodizio.md` (se existir). Funciona pela nuvem (GitHub), sem o computador do João.

## 1. Parceiro (rodízio)
- Só por `docs/parceiros.md` (nome e @). Nunca adivinhar @.
- Passar por todos e recomeçar. Pular quem está há mais de 1 mês sem postar.
- Anotar em `docs/rodizio.md`: data, parceiro, publicado ou pulado e por quê.
- Conferir a "Situação". Se não for "Autorizado a repostar", avisar o João antes de usar fotos.
- Conferir se o perfil ainda é o do lugar (cidade, endereço). Se não for, pular e avisar.

## 2. Conteúdo
- Ver o mais novo no Instagram: workflow `diagnostico-instagram-api.yml` (`handles`, `detalhe=1`).
- Escolher o que for relevante: o lugar, um bom prato ou um vídeo de alguém explicando.
- Foto boa e limpa, sem muito texto. Nada de arte de feriado, horário ou promoção vencida.
- Olhar a imagem antes de usar. Nunca gerar nem alterar foto.

## 3. Matéria no blog (todo dia, antes do Instagram)
- Nova, a partir do conteúdo e da legenda, seguindo a skill `refugio_blog`.
- Só fatos confirmados. Sem preço, sem avaliação de cliente, sem travessão.
- Título começa com o nome do lugar. Criar rascunho por `create-draft-post.yml`.

## 4. Instagram: 1 feed + 1 Story
- Feed: texto próprio, com mais conteúdo que o original, @ do parceiro e endereço da matéria.
- Story: arte 1080x1920, sem legenda na API (texto vai na arte). Ver `refugio_post/render.mjs`.
- Foto de feed: `enfileirar-manual.yml` com `foto_origem` (sobe em JPEG; a fila não aceita WebP).
- Para publicar: depois do horário marcado, rodar `instagram-queue-reserva.yml`.
- Conferir no Instagram se saiu e informar o link.

## Marca na arte (TODOS os posts: feed, Story, carrossel e Reels)
- Canto superior esquerdo: logo do Refúgio.
- Canto superior direito: @refugioferradura.
- Rodapé, no centro, em destaque: @ do parceiro.
- Nunca publicar foto ou vídeo sem essas três marcas. Nas fotos da matéria do blog não vai marca.

## Marcar e convidar o parceiro (TODOS os posts do Instagram)
- Marcar o @ do parceiro na foto ou no vídeo.
- Convidar o parceiro como colaborador (Collab), para o post aparecer também no perfil dele quando ele aceitar.
- Citar o @ na legenda.
- Story não tem colaborador: só marcar o parceiro.
- Antes de publicar, conferir que marcação e convite entraram. Se o meio de publicação não fizer isso, não publicar e avisar o João.

**No código (24/12/2026):** a publicação (fila e botão do painel) já aplica as três marcas, marca o parceiro e convida como colaborador. Na legenda, o único @ além do nosso deve ser o do parceiro (com mais de um, sai sem parceiro). Arte que já vem pronta com as marcas: pauta começando com "arte-pronta". Antes de um formato novo, ensaiar sem publicar: Actions "Ensaio da arte do post".

## Fecho da legenda (todas)
Toda legenda termina levando a pessoa para o site (o código acrescenta sozinho; ao mostrar o texto para aprovação, mostrar já com o fecho):

🌿 No site tem o guia completo da Rota: busque por restaurante, café, passeio ou hospedagem.
👉 Acesse refugioferradura.com.br
📌 Salve este post e compartilhe com quem vai com você.

## Aprovação
- Rotina diária agendada: publica sozinha, sem pedir aprovação (pedido do João em 24/12/2026).
- Pedido avulso no chat: mostrar texto e foto ao João e esperar o sim.

## Rotina diária (1 parceiro por dia, na nuvem)
1. Se `docs/rodizio.md` já tem "Publicado" com a data de hoje (fuso America/Sao_Paulo), encerrar sem fazer nada.
2. Seguir a ordem de `docs/parceiros.md`, de cima para baixo, a partir de quem ainda não está no `rodizio.md`. No fim da lista, recomeçar. Só a lista: nenhum lugar de fora entra na rotina.
3. Pular (e anotar o motivo) quem não postou nos últimos 30 dias, quem a API não lê, quem não é mais o lugar ou quem não tem mídia limpa. Passar ao próximo até achar um. Uma publicação por dia.
4. Posts do parceiro: rodar `diagnostico-instagram-api.yml` (`handles`, até 5; `detalhe=1`). O JSON no log tem `facebook.businessDiscovery[].postsDetalhe[]` (tipo, quando, permalink, imagem, filhos, legenda).
5. Matéria: `materia-com-midia.yml`, input `payload` (handle, capa, title, subtitle, metaDescription, sections com heading, paragraphHtml e posts "CODIGO" ou "CODIGO#N"). Capa sempre foto, nunca vídeo. O log traz as URLs no B2 e o id do rascunho.
6. Olhar cada imagem escolhida abrindo a URL do B2 no navegador da nuvem. Sem conseguir ver, não publicar.
7. Feed: `enfileirar-manual.yml` com `foto_origem` (URL `imagem` do CDN) ou `video_origem` (Reels), `post_id` da matéria, `legenda` já com o fecho, `sem_tags=true`, `formato=feed`, `minutos=0`.
8. Story: mesmo workflow, `formato=story`, `legenda` = "Story @parceiro", sem `post_id`.
9. Rodar `instagram-queue-reserva.yml` e conferir com `fila-saude.yml` (`ultimoPublicado`). O HTTP 503 de fila vazia é normal. Se o run der timeout, conferir antes de repetir, para não duplicar.
10. Registrar em `docs/rodizio.md` e `DIARIO.md`, commit e push na `main`.
11. Avisar o João em poucas linhas: parceiro, links, pulados e se a Situação não era "Autorizado a repostar".
- Falhas: seguir a seção "Não pode falhar". Senha, login ou captcha: nunca contornar; avisar.

## Não pode falhar
- Sem horário marcado (pedido do João em 26/12/2026): uma única tarefa roda de hora em hora a partir de 00:01 (America/Sao_Paulo) e publica na primeira execução depois da virada do dia. Se o dia já saiu, encerra em silêncio; se faltou algo, a próxima hora completa. Roda na nuvem, não depende do Mac ligado.
- Problema com um parceiro (mídia, API, imagem): anotar e passar ao próximo da lista, até publicar um.
- Falha passageira (rede, timeout, erro 5xx, workflow): tentar de novo até 3 vezes, com alguns minutos entre elas. Antes de repetir, conferir com `fila-saude.yml` e no `rodizio.md` se já saiu, para nunca duplicar.
- Publicação incompleta (saiu feed e não saiu Story, ou o contrário): completar só o que falta, com o mesmo parceiro.
- Erro de token: rodar `refresh-instagram-token.yml` uma vez e tentar de novo. A renovação automática roda nos dias 1 e 15.
- Não precisa da interação do João. Só avisar o que foi feito ou o que, depois das tentativas, não deu.

## Segurança
Repositório público: nunca salvar telefones de parceiros, senhas ou chaves.

## Magnific: custo zero (pedido do João, 25/12/2026)

- Pode usar o Magnific **somente para ver as fotos do parceiro** (importar e abrir), e só se a operação não gastar créditos.
- Proibido gerar, ampliar (upscale), editar, recortar, remover fundo ou qualquer outra ação que gaste créditos.
- Na dúvida se uma operação é cobrada, não faça. Se não conseguir ver as fotos sem custo, não use o Magnific e avise o João.

