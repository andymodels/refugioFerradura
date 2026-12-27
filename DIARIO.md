# DIÁRIO DO PROJETO — refugioFerradura

Repositório: `andymodels/refugioFerradura`

> **Regra para qualquer IA (Claude, Codex, outra conta):**
> 1. Antes de começar, leia este diário inteiro e o `CLAUDE.md` / `AGENTS.md`, se existirem.
> 2. Ao terminar cada etapa, acrescente uma entrada no topo do "Registro" (a mais nova em cima): o que foi feito, o que foi corrigido e o que ficou pendente.
> 3. Atualize o bloco "Onde paramos" sempre que o estado do projeto mudar.
> 4. Imagens e vídeos pesados vão para o Backblaze B2, nunca para o GitHub.
> 5. Nunca escreva senhas, tokens ou chaves aqui.

## Onde paramos (estado atual)

- **Diário criado em:** 30/11/2026. O histórico abaixo foi montado a partir dos commits do GitHub. A próxima IA que trabalhar aqui deve completar este bloco depois de ler o código.
- **Última mudança:** 27/12/2026: Posts da Rota, semana de 27/12 a 02/01 conferida na fila.
- **Em andamento / pendente:** preparo semanal dos Posts da Rota (próximo: 03/01 às 00h01).

## Registro (mais recente em cima)

### 27/12/2026 · Matéria da Cachoeira do Barbudo (pedido do João)
- Matéria 232 criada em RASCUNHO, com capa, 4 fotos e o vídeo narrado, todos do João (visita de 27/12). Falta publicar pelo painel.
- Pendente: a matéria 161 (agosto) ainda diz entrada a R$ 5; o valor pago em 27/12 foi R$ 10. Atualizar no painel.
- Pendente: confirmar com o Barbudo o uso da imagem dele no vídeo.
- Ramo `midia-direta-materia`: `scripts/materia-com-midia.py` aceita foto e vídeo do próprio João por link. Ainda não está na `main`.

### 27/12/2026 · Conferência semanal
- fila-saude.yml: 7 dias cobertos (27/12 a 02/01), sem falhas recentes. Nada novo criado, para não duplicar.

### 26/12/2026 · Semana de 27/12 a 02/01 montada na fila
- Matérias 225 a 231 em rascunho (cada uma vai ao ar junto com o post do feed), feed e Story agendados para 06h55. Fila conferida: 7 dias cobertos, sem falhas.
- Ordem e pulados em docs/rodizio.md.
- Próxima preparação: domingo 03/01 às 00h01.


- 26/12/2026: Bar do Ademir publicado (matéria 224, feed https://www.instagram.com/p/DhZr9k7FdNQ/ e Story). Situação "Conferido", não "Autorizado a repostar". Ninguém pulado. As fotos recentes do parceiro são artes com texto; usada a de fundo livre para as marcas. Imagens conferidas pelo Magnific (só importar e abrir, sem gerar nada) e arte ensaiada antes de publicar. Marcação e convite de colaborador: aplicados pelo código, não conferidos no Instagram.

- 26/12/2026: modo semanal. Domingo 00:01 o Claude prepara 7 posts e põe na fila (06:55 de cada dia); o site publica e libera a matéria sozinho. Skill atualizada.

- 26/12/2026: para não gastar o plano, o post diário passou a rodar uma vez só, às 00:01 (substitui a checagem de hora em hora).

- 26/12/2026: a pedido do João, posts diários sem horário fixo: a tarefa roda de hora em hora a partir de 00:01 e publica na virada do dia; a conferência das 17h47 foi desligada. Skill atualizada.

- 25/12/2026: guia da Rota (matéria 223) recebeu mais fotos a pedido do João (capa panorâmica, Pedra do Elefante, cachoeiras). `scripts/materia-com-midia.py` ganhou o modo `somente_midia` (só guarda no B2).

### 25/12/2026 · Matéria extra: guia da Rota da Ferradura
- Rascunho 223 criado e revisado (6 fotos, 7 vídeos, capa do Bosque das Pedras, créditos por bloco). Aguarda aprovação do João. Não publicado.
- Pedido do João: não inventar dados e dar crédito discreto às fotos.

### 25/12/2026 · Regra do Magnific
- João: Magnific só se não gastar créditos (apenas para ver fotos). Regra incluída na skill dos Posts da Rota.

### 25/12/2026 · Balaio Restaurante publicado
- Matéria 222, feed https://www.instagram.com/p/DhWy-RVEW3X/ e Story no ar (rotina rodou logo após a meia-noite). Fotos: risoto de cordeiro (capa, feed e Story) e ceviche (matéria).
- Balaio consta como "Conferido", não "Autorizado a repostar". Marcação e convite de colaborador são feitos pelo código; não foram conferidos no Instagram.
- O feed falhou na 1ª tentativa ("media is not ready") e saiu na 2ª, sem duplicar.
- Pendente: a sessão não tem navegador na nuvem e a rede bloqueia as imagens (CDN do Instagram, B2 e o site). Para olhar as fotos, tentei importar 4 pelo Magnific; o modo automático bloqueou parte (1 importação e 1 leitura). Só usei as 2 fotos vistas. Definir com o João como a rotina deve ver as imagens.

### 24/12/2026 · Rotina reforçada e token renovado
- Token do Instagram renovado: vence em 23/02/2027.
- Renovação automática religada (dias 1 e 15), para a rotina diária não parar.
- Segunda tarefa diária (17h47) confere e publica se faltar.

### 24/12/2026 · Rotina diária dos Posts da Rota
- Skill atualizada: rotina na nuvem, 1 parceiro da lista por dia, publica sem pedir aprovação.
- Pendente: token do Instagram vence por volta de 31/12/2026.

### 24/12/2026 · Mirante Adventure publicado
- Matéria 221, feed (/p/DhWZtaRmLYZ) e Story no ar.
- Pendente: Chalés Nova Buenos Aires (faltam as fotos do João).

### 24/12/2026 · Parceiros fora da lista: Mirante Adventure e Chalés Nova Buenos Aires
- Mirante Adventure (@mirante.adventure): matéria 221 em RASCUNHO e arte ensaiada; aguardando o sim do João.
- Chalés Nova Buenos Aires (@chalesnovabuenosaires, indicado pelo João): a API não lê o perfil; faltam as fotos.
- Nada publicado. Nenhum dos dois está em docs/parceiros.md.

### 24/12/2026 · Brasa Mar publicado
- Matéria 220 no ar, Reels https://www.instagram.com/reel/DhWAASBhdNE/ e Story. Marcas na arte e marcação conferidas no Reels; aceite do convite de colaborador ainda não confirmado.
- A chamada da fila devolveu HTTP 524 (demora no vídeo), mas os dois saíram. Antes de repetir, conferir com fila-saude.yml.

### 24/12/2026 · Post do Brasa Mar preparado
- Rodízio: @brasa_mar_ (autorizado). Matéria criada como rascunho (id 220) e arte do Reels gerada com as marcas, a partir do vídeo DhNtLiixgPr (43s).
- Nada publicado: aguarda o sim do João (matéria, feed e Story).

### 24/12/2026 · Fecho das legendas e ensaio aprovado
- Toda legenda publicada pelo sistema termina chamando para refugioferradura.com.br (salvar e compartilhar).
- Ensaio sem publicar: a Meta aceitou a marcação e o convite de colaborador em foto e em vídeo.

### 24/12/2026 · Marcas, marcação e Collab no código
- A publicação no Instagram (fila, botão do painel, parceiros e carrossel do engine) passa a gerar a arte com logo, @refugioferradura e @ do parceiro (lib/instagram-marca.ts), marcar o parceiro e convidá-lo como colaborador.
- Story: marcação, sem convite (a Meta não permite). Carrossel: marcação só nas fotos.
- Ensaio sem publicar: workflow ensaio-marca.yml.
- Pendente: confirmar no ensaio se a Meta aceita o convite com a nossa conexão; testar vídeo real no Vercel (tempo de processamento). Nada foi publicado.

### 24/12/2026 · Marcar e convidar o parceiro
- Regra salva na skill Posts da Rota: marcar o parceiro e convidar como colaborador em todo post (Story: só marcação).
- Pendente: a publicação automática (fila e botão do painel) ainda não envia marcação nem convite.

### 24/12/2026 · Matérias de fim de ano e Café com Foto publicadas
- Publicadas no blog: id 218 (Fim de ano na Rota) e 219 (Café com Foto). Fontes: posts dos parceiros lidos em 24/12. Mídia de vários parceiros via materia-com-midia.yml (refs perfil:CODIGO#N).
- Instagram das duas NÃO foi postado: o blog não posta sozinho (botão no painel) e a arte com as três marcas ainda não está pronta.
- Pendente: matéria antiga do Café com Foto (02/08) cita nota e avaliações do Google, fora da regra atual.

### 24/12/2026 · Matéria com fotos e vídeos pela nuvem
- Novo workflow materia-com-midia.yml (+ scripts/materia-com-midia.py): guarda mídia do parceiro no B2 e cria rascunho. diag-instagram (detalhe=1) passou a trazer itens do carrossel.
- Matéria do Buena Villa Steak House criada como rascunho (publicação depende do João; parceiro ainda consta como "Encontrado", sem autorização registrada).

### 24/12/2026 · Marca nos posts
- Skill Posts da Rota: todo post leva logo do Refúgio (topo esquerdo), @refugioferradura (topo direito) e @ do parceiro em destaque (rodapé, centro).
- Pendente: montar essa arte na nuvem (foto_origem hoje publica a foto sem marca).

### 24/12/2026 — Claude (skill)
- Criada a skill `.claude/skills/posts-rota-da-ferradura/` (substitui `docs/padrao-diario.md`). Ajustar aos poucos, sempre ali.

### 24/12/2026 — Claude (padrão diário)
- João definiu o padrão: 1 parceiro por dia, matéria nova no blog, 1 post no feed e 1 Story. Regras na skill `posts-rota-da-ferradura`. Nada agendado ainda.
- Rascunho de texto do Buena Villa Steak House enviado para aprovação (casa nova; cadastro ainda aponta @buenavillabistro).

### 24/12/2026 — Claude (lista de parceiros)
- Criado `docs/parceiros.md` a partir do painel admin (75 estabelecimentos, sem telefones porque o repositório é público).
- Pendente: telefones em um repositório privado (`refugio-parceiros`), se o João criar. Revisar o @ do Colher de Pau.

### 24/12/2026 — Claude
- Análise dos posts automáticos: pararam porque a fila ficou vazia e não há tarefa que produza conteúdo (último post em 20/11). Agendamentos do GitHub seguem desligados desde 04/11, inclusive a renovação do token do Instagram (última em 01/11, vence por volta de 31/12: pendente).
- `enfileirar-manual.yml` agora aceita `foto_origem` (foto do CDN do Instagram), além de vídeo.
- Teste autorizado pelo João: 1 post no feed (foto da fraldinha do @sabordarota).
- Pendente: o @ cadastrado do Colher de Pau mostra um restaurante de Vila Velha; o correto fica em Buenos Aires, Guarapari.

### 30/11/2026 — Claude (Drive B2)
- Regra de arquivos pesados no Drive (Backblaze B2) registrada no `AGENTS.md`. Nenhuma mudança de código.


### 30/11/2026 — Claude
- Criado este diário e as regras de continuidade para todas as contas e IAs. Nenhuma mudança no código.

### 18/11/2026
- skill refugio_post: nome da pasta = @ do parceiro; Reels com varios videos brutos sao montados por mim

### 16/11/2026
- Carrossel: itens criados em paralelo e espera maior para video; retentativa em 5 min; reserva da fila (manha) no GitHub
- Materia aceita varias midias por secao; publicar.mjs --post-id; render: capa sem midia, @ por slide

### 15/11/2026
- skill refugio_post: reorganizada com todas as regras (formato x blog, 07h, agora, capa foto, @, midia de criadores)
- Reels e Stories nao entram no blog; rota /cancelar da fila
- Fila: /list mostra lastError e proxima tentativa (diagnostico)
- Horario padrao dos posts: 07h de Brasilia (cron da Vercel 10h UTC); render: posicao topo
- skill refugio_post: midia de criadores ja autorizada pelo usuario, manter credito do @
- Fila do Instagram: Story (publicar e agendar, sem mudar o banco); publicar.mjs --story
- Rota /reagendar da fila do Instagram (chave do servidor)
- Cron diario da Vercel (19h Brasilia) para publicar a fila do Instagram; /tick exige CRON_SECRET
- skill refugio_post: marcar @ do parceiro no blog; modo --reel
- Rota set-post-cover: trocar a capa de uma materia por foto do B2
- skill refugio_post: capa do blog sempre foto (nunca video)
- skill refugio_post: opcao --so-blog
- skill refugio_post: ordem obrigatoria blog primeiro, pesquisa completa, script recusa sem materia
- skill refugio_post: pedir conexao GitHub/Vercel antes de qualquer deploy
- create-draft-post aceita foto/video por secao e capa natural; publicar.mjs: blog primeiro, Instagram agendado
- Carrossel do Instagram aceita foto e video misturados; rota de envio de midia do Mac; skill refugio_post

### 04/11/2026
- Motor semanal: constantes centralizadas no config, prazo por dia, gitignore de output e .serena
- Motor semanal: avaliacao em grupos sem queimar fotos, rodizio, curadoria com nota de capa, travas de teste
- Desliga todos os agendamentos do GitHub (#16)
- Levantamento global de mídia dos parceiros (diagnóstico, só leitura) (#15)

### 03/11/2026
- Roteiro da producao diaria: passo 0 de acesso ao GitHub (add_repo primeiro) e plano B pelo gh (#14)
- Produção diária na nuvem: estado, ciclo de parceiros e roteiro (#13)
- Reel na fila e legenda sem "link na bio" (#12)
- Post de foto unica na fila e modo detalhe do diagnostico (legendas atuais do parceiro) (#11)
- Workflow manual para enfileirar um post (teste de ponta a ponta) (#10)
- Diagnóstico: testar business_discovery com token de login do Facebook (#9)
- Fila do Instagram: relógio externo, revisor, aviso de fila baixa e um só tipo de agendamento (#8)

### 24/10/2026
- Producao semanal: destaque de um parceiro por dia, capa com foto real e curadoria dos slides

### 05/10/2026
- Rotina semanal: comando unico (producao + resumo)

### 03/10/2026
- Semana: tenta outras pautas quando uma falha; presenca recente lida do perfil; resumo da fila para a Rotina
- Semana: baixa foto que ja esta no B2; nome da pauta sem repeticao
- Semana: titulos neutros, foto sem data so como contexto, capa lateral corrigida
- Acervo de fundos inclui fotos dentro das materias e quadros de video; correcoes do comando semanal
- Comando de producao semanal (simulacao por padrao), rodizio de parceiros, rota de candidatos e materia em rascunho
- Midia: faixas de idade do post (ate 30, 31-60, acima de 60) em vez de corte unico
- Midia: texto sobre a imagem deixa de reprovar sozinho; avaliador recebe a data do post e guarda a chamada; posts recentes sobem no ranking
- Fila: pauta e parceiros; nuvem libera a materia, confirma a URL publica e so entao publica o Instagram; agendamento antigo ignora materias da fila

## 03/12/2026 — Arquivo único de instruções e regras de contas (Claude)
- `AGENTS.md` virou a fonte única de instruções; `CLAUDE.md` agora só aponta para ele (`@AGENTS.md`). O conteúdo dos dois foi unido, sem apagar o que era útil.
- Tabela "CONTAS DESTE PROJETO" no topo do `AGENTS.md`: conta do GitHub (`andymodels`), autor dos commits, hospedagem (Vercel + Render, conta/equipe a confirmar) e a regra de conferir tudo antes de commit, push, merge ou deploy.
- Sem alteração de código.
