# Instruções para qualquer IA (Codex, Claude, outras)

1. Leia `DIARIO.md` primeiro: ele diz onde o projeto parou.
2. Se existir `CLAUDE.md`, leia também: vale para todas as IAs.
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
