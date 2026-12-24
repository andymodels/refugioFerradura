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
Por enquanto, mostrar texto e foto ao João e esperar o sim antes de publicar.

## Pendências (antes de agendar o diário)
- Rodízio com todos ou só os autorizados.
- Horário (sugestão: 9h).
- Renovação do token do Instagram (desligada; vence por volta de 31/12/2026).
- Testar o Story e a matéria com fotos pela nuvem.

## Segurança
Repositório público: nunca salvar telefones de parceiros, senhas ou chaves.
