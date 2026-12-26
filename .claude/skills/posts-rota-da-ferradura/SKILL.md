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
- Rotina semanal agendada: publica sozinha, sem pedir aprovação (pedido do João em 24/12/2026).
- Pedido avulso no chat: mostrar texto e foto ao João e esperar o sim.

## Rotina semanal (1 execução por semana, na nuvem)
Pedido do João em 26/12/2026: gastar pouco do plano; a hora do post não importa. Domingo 00:01 o Claude prepara a semana; o site publica sozinho, sem Claude e sem o Mac.
1. Rodar `fila-saude.yml` e conferir `rodizio.md`. Preparar só os dias sem post, de domingo a sábado, um parceiro por dia.
2. Seguir a ordem de `docs/parceiros.md`, a partir de quem ainda não está no `rodizio.md`; no fim, recomeçar. Pular (e anotar) quem não postou nos últimos 30 dias, quem a API não lê, quem não é mais o lugar ou quem não tem mídia limpa.
3. Posts do parceiro: `diagnostico-instagram-api.yml` (`handles`, até 5; `detalhe=1`).
4. Matéria: `materia-com-midia.yml` (capa sempre foto). Fica em rascunho; a fila publica no dia.
5. Olhar cada imagem pela URL do B2 no navegador da nuvem. Sem conseguir ver, não usar.
6. Feed: `enfileirar-manual.yml` com `foto_origem` ou `video_origem`, `post_id`, `legenda` com o fecho, `sem_tags=true`, `formato=feed` e `minutos` = minutos até 06:55 (America/Sao_Paulo) do dia.
7. Story: igual, `formato=story`, `legenda` "Story @parceiro", sem `post_id`, mesmo horário.
8. Conferir a fila com `fila-saude.yml`, registrar em `rodizio.md` ("Agendado para DD/MM") e `DIARIO.md`, commit e push na `main`.
9. Avisar o João: dias, parceiros, pulados, quem não tem "Autorizado a repostar" e falhas da semana anterior.

## Não pode falhar
- Problema com um parceiro: anotar e passar ao próximo.
- Falha passageira: até 3 tentativas, conferindo a fila antes para não duplicar.
- Erro de token: `refresh-instagram-token.yml` uma vez e tentar de novo.
- Publicação que falhar fica com a reserva do GitHub (7h às 9h50); o que sobrar entra no aviso do domingo.
- Senha, login ou captcha: nunca contornar; avisar.
- Não criar checagens diárias com o Claude.

## Segurança
Repositório público: nunca salvar telefones de parceiros, senhas ou chaves.

## Magnific: custo zero (pedido do João, 25/12/2026)

- Pode usar o Magnific **somente para ver as fotos do parceiro** (importar e abrir), e só se a operação não gastar créditos.
- Proibido gerar, ampliar (upscale), editar, recortar, remover fundo ou qualquer outra ação que gaste créditos.
- Na dúvida se uma operação é cobrada, não faça. Se não conseguir ver as fotos sem custo, não use o Magnific e avise o João.

