# rumoemprego

**Rumo ao Emprego** é o app de busca de emprego do **Iago Riquelme**, feito para morar na tela de início do iPhone. Ele acompanha a saída do Exército Brasileiro, prevista para janeiro de 2027.

🔗 **App:** https://rumoemprego.vercel.app
📸 **Portfólio:** [@riquelme.dev](https://www.instagram.com/riquelme.dev/) · 💻 **GitHub:** [RiquelmeDevCoders](https://github.com/RiquelmeDevCoders)

O app funciona sozinho. Um **robô** (tarefa agendada do Claude) roda **todo dia às 7h40, 10h40, 14h40 e 18h40** e faz isto:

1. busca vagas no **Indeed** (12 buscas: administrativo, DP, RH, estágio, suporte, dev web, jovem aprendiz, remotas);
2. lê a descrição de cada vaga nova e **compara com o currículo**, gerando nota de 0 a 100, “por que combina”, “o que falta”, requisitos, salário, como se candidatar, dicas e uma **mensagem pronta**;
3. lê o **Gmail** atrás de retornos, entrevistas, confirmações e notificações do Indeed por e-mail, **organiza** tudo em etiquetas `Vagas/*` e deixa **rascunhos** prontos para recrutadores;
4. publica tudo, **criptografado**, neste repositório. A Vercel atualiza o site e o app no iPhone baixa as novidades quando é aberto;
5. manda um **aviso no celular** com o resumo da rodada.

---

## Sumário
1. [O que o app faz, aba por aba](#1-o-que-o-app-faz-aba-por-aba)
2. [Como tudo se conecta](#2-como-tudo-se-conecta)
3. [Instalar no iPhone](#3-instalar-no-iphone)
4. [Privacidade e criptografia](#4-privacidade-e-criptografia)
5. [O que é automático e o que não é](#5-o-que-é-automático-e-o-que-não-é)
6. [Estrutura do repositório](#6-estrutura-do-repositório)
7. [Tecnologias e decisões](#7-tecnologias-e-decisões)
8. [Rodar e testar localmente](#8-rodar-e-testar-localmente)
9. [Os comandos Git deste repositório, explicados](#9-os-comandos-git-deste-repositório-explicados)
10. [Documentação detalhada](#10-documentação-detalhada)

---

## 1. O que o app faz, aba por aba

### 🏠 Hoje
- **Resumo do robô**: o que mudou na última rodada e o que fazer primeiro.
- **Contagem regressiva** até a saída do Exército e **meta semanal** de candidaturas (padrão: 10).
- **Números**: novas vagas analisadas, candidaturas, quantas empresas **viram você**, entrevistas e **taxa de resposta**.
- **Novas vagas analisadas**: as melhores que o robô trouxe, já com nota e resumo.
- **Quem viu você**: as últimas empresas que abriram sua candidatura no Indeed.
- **Próximos passos**: prazos, retornos para cobrar e entrevistas.

### 💼 Vagas
- Etapas de cada vaga: **Nova → Quero → Candidatei → Entrevista → Oferta → Encerrada**.
- Em cada cartão aparecem a **nota (%)**, a recomendação (**Candidate-se / Vale tentar / Pular**), se veio de **convite**, o prazo, o salário e o status de visualização:
  - **👀 Empresa viu · há 2 h**;
  - **Ainda não viu · 6 dias** (fica rosa a partir de 10 dias, hora de cobrar ou seguir em frente).
- **Análise** abre o relatório completo da vaga.
- **Enviar e-mail** abre o Mail do iPhone com a mensagem pronta para o e-mail da empresa. É só anexar o PDF e enviar.
- **Enviei ✓** marca a candidatura e agenda “cobrar retorno” para 7 dias depois. **Cobrar retorno** abre o e-mail de cobrança pronto.
- **Fui chamado** pede data e hora; depois, **Pôr na agenda** abre a Google Agenda com o evento preenchido.

### 📥 Caixa
- Junta, em ordem de data, as **notificações do Indeed** (viu sua candidatura, convites, entrevistas, mensagens) e os **e-mails de processos seletivos** que o robô leu, com resumo e “o que fazer”.
- **Responder** abre um e-mail para o recrutador; **Abrir no Gmail** abre a conversa.
- **Colar notificações do Indeed**: copie a lista do sino de notificações do Indeed e cole aqui. O app entende tudo e atualiza as vagas sozinho: quem viu vira candidatura com 👀, e cada convite vira vaga já analisada.
- Atalhos para **Mensagens do Indeed** e **Minhas candidaturas**.
- **Rascunhos**: respostas e cobranças de retorno que o robô deixou **prontas no seu Gmail**, sem enviar. Toque em **Revisar no Gmail**, complete o que estiver entre `[colchetes]` e envie.
- Atalhos para as **etiquetas do Gmail** que o robô mantém: 🔴 Ação necessária, 🔵 Retornos, 🟢 Candidaturas, 🟣 Convites, ⚪ Alertas.
- Contador vermelho de itens não lidos na barra inferior.

### 🔎 Buscar
- Mostra o que o robô busca e quando rodou pela última vez.
- Atalhos para buscar no Indeed na hora.
- **Achei uma vaga: analisar**: cole o texto de qualquer vaga (site, WhatsApp, Instagram) e o app compara com o currículo na hora. Ele também pega e-mail e salário que estiverem no texto.

### 👤 Perfil
- **Currículo completo** (do PDF oficial), com a faixa de destaque do **Instagram @riquelme.dev** e o GitHub.
- **Copiar currículo em texto** para colar no Indeed, na Gupy ou no LinkedIn.
- **Checklist até janeiro** e **textos prontos** (bio do Instagram, e-mail de candidatura, mensagem curta e respostas de entrevista).
- **Chave e backup**: trocar a chave do robô, copiar backup e restaurar backup.

---

## 2. Como tudo se conecta

```
            4x por dia (7h40, 10h40, 14h40 e 18h40)
 ┌──────────────────────────────────────────┐
 │  ROBÔ (tarefa agendada do Claude)        │
 │  Indeed ─┐                                │
 │  Gmail  ─┼─► analisa com dados/curriculo.md│
 │          └─► scripts/feed.mjs (cifra)     │
 └───────────────┬──────────────────────────┘
                 │ git push (só dados/feed.enc.json)
                 ▼
 ┌──────────────────────────┐    deploy automático    ┌──────────────────────────┐
 │ GitHub: rumoemprego       │ ─────────────────────► │ Vercel: rumoemprego.vercel.app │
 └──────────────────────────┘                         └──────────────┬───────────┘
                                                                      │ fetch + decifra com a chave
                                                                      ▼
                                                     ┌──────────────────────────────┐
                                                     │ iPhone (app na tela de início)│
                                                     │ seus status ficam no aparelho │
                                                     └──────────────────────────────┘
```

- O **robô** só escreve um arquivo: `dados/feed.enc.json`.
- O **app** nunca escreve no servidor. Tudo o que você faz (status, notas, checklist) fica no **localStorage** do iPhone, com backup manual.
- Os **ids** de vagas e notificações são calculados pela mesma função no robô e no app (`hash` de título + empresa). Assim, a mesma vaga nunca aparece duplicada e o seu status não se perde quando o robô atualiza a análise.

Detalhes em [docs/ROBO.md](docs/ROBO.md) e [docs/DADOS.md](docs/DADOS.md).

---

## 3. Instalar no iPhone

1. Abra **https://rumoemprego.vercel.app** no **Safari**.
2. Toque em **Compartilhar** (o quadrado com a seta) → **Adicionar à Tela de Início** → **Adicionar**.
3. Abra o app pelo ícone verde **RE**.
4. Na aba **Hoje**, digite a **chave do robô** (só uma vez).
5. Em **Perfil → Editar meus dados**, confira o telefone.

O app abre em tela cheia, sem a barra do Safari. Cada vez que você volta para ele (depois de 10 minutos), ele baixa as novidades sozinho. O botão **Atualizar** força a busca.

---

## 4. Privacidade e criptografia

O repositório e o site são **públicos**. Por isso:

- O arquivo do robô (`dados/feed.enc.json`) é **criptografado com AES-GCM de 256 bits**. A chave é derivada da sua senha com **PBKDF2-SHA256 (200.000 iterações)**. Sem a chave, o arquivo é só um texto embaralhado.
- A **chave nunca está no repositório**. Ela existe só em dois lugares: na tarefa agendada (para o robô cifrar) e no seu iPhone (para o app decifrar).
- O código não tem **telefone nem data de nascimento**. Esses dados ficam só no aparelho.
- O robô **só lê** o Indeed. No Gmail ele lê, **põe etiquetas** e **escreve rascunhos**, mas **nunca envia**, nunca arquiva, nunca apaga e nunca se candidata. Quem aperta “Enviar” é sempre você.
- Os botões de e-mail do app usam `mailto:`, ou seja, abrem o **seu** app de e-mail com o texto pronto. **Quem envia é você.**

---

## 5. O que é automático e o que não é

| | Automático | Como |
|---|---|---|
| Buscar vagas no Indeed | ✅ | Robô, 2x por dia |
| Analisar cada vaga com o currículo | ✅ | Robô (análise completa) ou app (análise rápida) |
| Ler e-mails de processos seletivos | ✅ | Robô, no Gmail **conectado ao Claude** |
| Aviso no celular quando há novidade | ✅ | Push do app do Claude |
| Suas candidaturas (com data e empresa) | ✅ | Robô lê os e-mails “Inscrição via Indeed” |
| Mensagens de empregadores e convites | ✅ | Robô lê os e-mails do Indeed (o texto da mensagem abre no Indeed) |
| Pendências (testes, formulários, cadastro incompleto) | ✅ | Robô lê os e-mails das plataformas e mostra em **Próximos passos** |
| “Empresa viu sua candidatura” | ⚠️ Parcial | Automático quando o Indeed manda por e-mail; senão, botão **Colar notificações** |
| Mensagens dentro do Indeed | ❌ | O Indeed não libera; atalho **Mensagens do Indeed** |
| Enviar e-mail / responder empresa | ✋ Você confirma | O app abre o e-mail pronto, você toca em Enviar |
| Candidatar-se | ✋ Você | Link direto para a vaga + mensagem pronta |

> ✅ O Gmail conectado ao Claude é o **iagoriquelme418@gmail.com**, onde chegam as confirmações de candidatura (“Inscrição via Indeed”), as mensagens de empregadores, os convites e os alertas. O robô transforma tudo isso em candidaturas, notificações e pendências no app.

---

## 6. Estrutura do repositório

```
rumoemprego/
├── index.html              ← o app inteiro (HTML + CSS + JS, comentado em 12 seções)
├── manifest.webmanifest    ← nome, cor e ícones do app instalado
├── vercel.json             ← cabeçalhos: o feed e a página nunca ficam em cache
├── icones/                 ← ícones 180, 192 e 512 px
├── dados/
│   ├── feed.enc.json       ← dados do robô, CRIPTOGRAFADOS
│   └── curriculo.md        ← currículo base que o robô usa nas análises
├── scripts/
│   └── feed.mjs            ← cifrar, decifrar e juntar o feed (usado pelo robô)
├── docs/
│   ├── COMO-USAR.md        ← guia do dia a dia no iPhone
│   ├── ROBO.md             ← o procedimento completo do robô (ele lê este arquivo!)
│   ├── DADOS.md            ← formato do feed, dados locais, ids e criptografia
│   ├── ARQUITETURA.md      ← o index.html explicado seção por seção
│   ├── CONECTORES.md       ← Indeed e Gmail: o que o robô chama e recebe
│   └── PUBLICAR.md         ← Vercel, GitHub e atualizações
├── CHANGELOG.md            ← histórico de versões
└── README.md               ← este arquivo
```

---

## 7. Tecnologias e decisões

- **HTML, CSS e JavaScript puros**, sem framework, sem TypeScript e sem build. Um arquivo só é fácil de publicar e entender.
- **Mobile-first e iPhone-first**: barra inferior, áreas seguras do iPhone (`env(safe-area-inset-*)`), alvos de 44px e campos com fonte de 16px (o iOS não dá zoom).
- **PWA** (manifest + `apple-mobile-web-app-capable`): roda em tela cheia com ícone próprio.
- **Web Crypto API** no navegador e `node:crypto` (`webcrypto`) no robô: o **mesmo algoritmo** nos dois lados.
- **Tema claro e escuro** automáticos com `light-dark()`.
- **Paleta**: esmeralda `#00a86b`, rosa `#ffd6e0`, preto e branco, inspirada em rótulo de farmácia: blocos chapados com a “dose do dia”.
- **Segurança da tela**: todo texto de fora passa por `esc()`, e só links `https://` viram links (`safe()`).

---

## 8. Rodar e testar localmente

```bash
# servir a pasta (o app precisa de http para baixar o feed)
python3 -m http.server 8000
# abrir http://localhost:8000 e digitar a chave

# ver o feed aberto (precisa da chave)
RUMO_CHAVE='sua-chave' node scripts/feed.mjs resumo
RUMO_CHAVE='sua-chave' node scripts/feed.mjs decrypt /tmp/feed.json

# descobrir o id que o app dá a uma vaga
node scripts/feed.mjs id "Analista Suporte Júnior" "MV Sistemas"
```

---

## 9. Os comandos Git deste repositório, explicados

O repositório começou com os comandos que o GitHub sugere:

```bash
echo "# rumoemprego" >> README.md   # cria o README com o título (>> acrescenta no fim; cria se não existir)
git init                            # transforma a pasta em repositório (cria a pasta oculta .git)
git add README.md                   # põe o arquivo na área de preparação do próximo commit
git commit -m "first commit"        # grava um retrato dos arquivos preparados
git branch -M main                  # renomeia o ramo para main (-M força)
git remote add origin https://github.com/RiquelmeDevCoders/rumoemprego.git   # apelida o GitHub de "origin"
git push -u origin main             # envia; -u liga o main local ao do GitHub (depois basta "git push")
```

No dia a dia:

```bash
git pull                                   # traz o que o robô publicou
git status                                 # o que mudou
git add index.html docs/                   # prepara
git commit -m "feat: descrição curta"      # registra
git push                                   # envia; a Vercel publica sozinha em ~1 min
```

> O robô faz commits frequentes em `dados/feed.enc.json`. **Sempre rode `git pull` antes de editar**, para não dar conflito.

Padrão das mensagens: `feat:` (novidade), `fix:` (correção), `docs:` (documentação), `style:` (visual), `chore(robô):` (atualização automática do feed).

---

## 10. Documentação detalhada

| Arquivo | Conteúdo |
|---|---|
| [docs/COMO-USAR.md](docs/COMO-USAR.md) | Instalação, rotina de 15 minutos por dia, entrevista, perguntas comuns |
| [docs/ROBO.md](docs/ROBO.md) | Procedimento do robô, formato das análises, regra da nota, limitações |
| [docs/DADOS.md](docs/DADOS.md) | Formato do feed, dados no iPhone, ids, criptografia, backup |
| [docs/ARQUITETURA.md](docs/ARQUITETURA.md) | O código do app explicado função por função |
| [docs/CONECTORES.md](docs/CONECTORES.md) | Ferramentas do Indeed e do Gmail usadas pelo robô |
| [docs/PUBLICAR.md](docs/PUBLICAR.md) | Vercel, GitHub e como mudar o robô |
| [CHANGELOG.md](CHANGELOG.md) | Histórico de versões |

---

Feito em Recife por **Iago Riquelme** · **[@riquelme.dev](https://www.instagram.com/riquelme.dev/)**
