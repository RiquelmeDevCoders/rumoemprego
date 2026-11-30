# Publicar e atualizar o app

← [Voltar ao README](../README.md)

---

## Opção 1: GitHub Pages (grátis, modo local)

Deixa o app num endereço público do tipo `https://riquelmedevcoders.github.io/rumoemprego/`.

1. No GitHub, abra o repositório **rumoemprego**.
2. Vá em **Settings** → **Pages** (menu da esquerda).
3. Em **Build and deployment → Source**, escolha **Deploy from a branch**.
4. Em **Branch**, escolha **main** e a pasta **/ (root)**. Clique em **Save**.
5. Espere 1 ou 2 minutos e recarregue a página: o link aparece no topo.
6. No celular, abra o link e use **Adicionar à tela inicial** (Chrome: menu ⋮; Safari: botão compartilhar).

Nesse modo os dados ficam só no navegador do celular, e Indeed/Gmail/Agenda não ficam integrados (os botões abrem o site do Indeed). Veja a tabela de modos no README.

> O site é público, mas **não mostra nenhum dado seu** para quem acessa: cada pessoa vê o próprio `localStorage`, vazio. Seu telefone não está no código.

---

## Opção 2: Artifact no Claude (todos os recursos)

É a versão principal, com Indeed, Gmail, Google Agenda e sincronização entre aparelhos. Ela já está publicada na conta do Iago e é privada. Para atualizar a partir deste repositório, peça ao Claude: *“publica o index.html do rumoemprego no meu app Rumo ao Emprego”*.

Capacidades declaradas no artifact:

```json
{
  "db":  { "rules": [ { "path": "", "read": "view", "write": "owner" } ] },
  "user": {},
  "mcp": { "servers": [
    { "server": "Indeed",          "tools": ["search_jobs", "get_job_details", "get_company_data", "get_resume"] },
    { "server": "Gmail",           "tools": ["search_threads", "get_thread"] },
    { "server": "Google Calendar", "tools": ["create_event"] }
  ]}
}
```

---

## Fluxo de atualização com Git

```bash
# 1. baixar a versão mais nova (se mexeu em outro computador)
git pull

# 2. editar o index.html e testar abrindo no navegador

# 3. ver o que mudou
git status
git diff

# 4. preparar, registrar e enviar
git add index.html
git commit -m "feat: adiciona busca por bairro"
git push
```

Depois do `git push`, o GitHub Pages atualiza sozinho em cerca de 1 minuto.

### Checklist antes de cada commit
- [ ] Abri o `index.html` no navegador e nenhuma aba quebrou.
- [ ] Testei em tela de celular (DevTools → modo responsivo, 390px).
- [ ] Não coloquei telefone, data de nascimento ou outro dado pessoal no código.
- [ ] Atualizei o `CHANGELOG.md` se a mudança for visível.
