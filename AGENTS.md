# CONTAS DESTE PROJETO. CONFERIR ANTES DE COMMIT, PUSH, MERGE OU DEPLOY

- **Conta do GitHub:** `andymodels` (antes de trabalhar: `gh auth switch --user andymodels`). Repositório: `andymodels/refugioFerradura`, branch principal `main`.
- **Nome e e-mail dos commits:** `andymodels` / `270464371+andymodels@users.noreply.github.com` (configurados nesta pasta).
- **Hospedagem:** Vercel + Render (pelos arquivos de configuração do repositório), conta/equipe: [João confirmar]
- **Plano Hobby:** a hospedagem bloqueia deploy de commit com autor diferente.
- **Antes de qualquer commit, push, merge ou deploy:** conferir `git config user.email` e `git remote -v` contra esta tabela e a conta aberta no painel da hospedagem. Se algo não bater, PARAR e perguntar ao João. Nunca usar a conta que estiver ativa por padrão no Mac.
- **Editar só o AGENTS.md** (o CLAUDE.md é só apontador). Toda mudança feita por qualquer IA exige uma entrada nova no `DIARIO.md`.

---

# Instruções para qualquer IA (Codex, Claude, outras)

1. Leia `DIARIO.md` primeiro: ele diz onde o projeto parou.
3. Ao terminar cada etapa, registre no `DIARIO.md` o que foi feito, o que foi corrigido e o que ficou pendente, e atualize "Onde paramos".
4. Imagens e vídeos pesados vão para o Backblaze B2, nunca para o GitHub.
5. Nunca escreva senhas, tokens ou chaves em arquivos do repositório nem no chat.

## Arquivos pesados — Drive no Backblaze B2 (regra para toda IA)

- Código e textos ficam no GitHub. **Imagens, vídeos, PDFs, catálogos e backups ficam no Drive (Backblaze B2)**, nunca no GitHub.
- Bucket: `AndyModels` (endpoint S3 `https://s3.us-east-005.backblazeb2.com`). Pasta deste projeto: `documentos-backup/<nome do projeto>/`. Interface web: https://b2-drive.vercel.app/drive
- Acesso pelas variáveis de ambiente `B2_KEY_ID` e `B2_APP_KEY` (ficam no ambiente do Claude Code, em claude.ai/code, no ambiente Default; o ambiente precisa estar com acesso à rede "Completo"). Use boto3 ou rclone com esse endpoint. **Nunca escrever os valores no chat, no código ou no GitHub.**
- Não use a conexão antiga "ZapVault" nem a chave mestra.

## Skills do João (online, para qualquer conta ou IA)

- As skills (bandcamp, oldplay-lyric-video, campanha-de-moda, barezy-still, barezy-flatlay, checar-instagram-parceiros) ficam no GitHub em `andymodels/B2DRIVE`, pasta `.claude/skills/`. Se o trabalho pedir uma delas, adicione esse repositório à sessão (add_repo), leia o `SKILL.md` e siga. Não precisa baixar nem enviar arquivos.

# Instruções do projeto

> **Posts da Rota:** seguir `.claude/skills/posts-rota-da-ferradura/SKILL.md`.
> **Parceiros:** escolher parceiro e @ somente por `docs/parceiros.md`. Nunca colocar telefones de parceiros neste repositório (é público).

> **ANTES DE TUDO:** leia `DIARIO.md` (onde o projeto parou). Ao terminar cada etapa, registre nele o que foi feito e atualize "Onde paramos". Vale para qualquer conta do Claude ou do Codex.

Leia também o `AGENTS.md`.
