# Publicar, atualizar e mudar o robô

← [Voltar ao README](../README.md)

---

## Vercel (onde o app mora)

O site **https://rumoemprego.vercel.app** é publicado pela Vercel a partir da branch `main` deste repositório.

- **Todo `git push` na `main` publica sozinho** em cerca de 1 minuto, inclusive os pushes do robô.
- O `vercel.json` manda o navegador **nunca guardar em cache** o feed (`/dados/*`) nem a página (`/`). Assim, o iPhone sempre pega a versão nova.
- Não há build: a Vercel serve os arquivos como estão (site estático).

Se um dia o site parar de atualizar, confira no painel da Vercel → projeto → **Deployments** se o último commit aparece como *Ready*.

---

## Atualizar o app (código)

```bash
git pull                          # SEMPRE antes: o robô faz commits no feed
# edite index.html
python3 -m http.server 8000       # teste em http://localhost:8000
git add index.html
git commit -m "feat: o que mudou"
git push
```

Checklist antes do push:
- [ ] Testei no modo celular do navegador (390px de largura).
- [ ] Digitei a chave e o feed abriu.
- [ ] Nenhum dado pessoal (telefone, data de nascimento) no código.
- [ ] Se mudei os ids (`hash`, `idVaga`, `idNotif`), mudei **igual** no `scripts/feed.mjs`.
- [ ] Atualizei o `CHANGELOG.md`.

---

## Mudar o robô

O texto da tarefa agendada é curto de propósito: ele manda o robô **seguir `docs/ROBO.md`**. Para mudar o que o robô faz (termos de busca, regra da nota, quantas vagas detalhar, consultas do Gmail), **edite `docs/ROBO.md` e dê push**. A próxima rodada já usa a versão nova.

Para mudar o **horário**, pausar ou rodar agora: no Claude, abra as tarefas agendadas → **Rumo ao Emprego — robô de vagas**.

---

## Trocar a chave

1. Gere uma chave nova (4 palavras + número).
2. Abra o feed com a chave antiga e grave com a nova:
   ```bash
   RUMO_CHAVE='antiga' node scripts/feed.mjs decrypt /tmp/f.json
   RUMO_CHAVE='nova'   node scripts/feed.mjs encrypt /tmp/f.json && rm /tmp/f.json
   git add dados/feed.enc.json && git commit -m "chore: troca a chave do feed" && git push
   ```
3. Atualize a chave no texto da tarefa agendada.
4. No iPhone: **Perfil → Trocar chave do robô** e digite a nova.
