# LS Social Studio — v0.1

Estúdio local, individual e sem integração com Instagram. Nenhuma postagem é feita pelo aplicativo.

## Rodar no VS Code

Requisitos: Node.js 22 LTS (ou versão compatível) e npm.

```bash
npm install
npm run dev
```

Abra a URL que o terminal indicar. Para compilar: `npm run build`.

## Entregue nesta etapa
- Painel, biblioteca de rascunhos e identidade visual (nome, logo e 3 cores).
- Editor manual com três modelos de layout, imagem, texto, legenda e prévia.
- Post e carrossel 1080 × 1350, story estático e storyboard de reel 1080 × 1920.
- Exportação PNG e ZIP para múltiplas páginas; cópia de legenda.
- Agenda mensal e lista cronológica, sem publicação automática.
- Salvamento local no navegador. Limite de espaço depende do navegador. Não use como único backup; guarde os arquivos exportados. A identidade visual é global e afeta também rascunhos antigos.

## Não implementado ainda
- OpenAI / geração automática de texto ou imagem, Supabase / login e armazenamento em nuvem, fontes personalizadas, animações, exportação MP4, editor livre de arrastar e soltar, visualização semanal/diária dedicada.
- Não coloque chaves OpenAI ou Supabase service-role no código React. Uma integração futura deve guardar segredos no servidor.

O projeto usa modelos locais e não depende de APIs para esta etapa. Não publique na Vercel antes de definir acesso e persistência se desejar um estúdio privado sincronizado.
