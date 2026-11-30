# rumoemprego

**Rumo ao Emprego** é um app pessoal, feito para usar no celular, que organiza a busca de emprego do **Iago Riquelme** na saída do Exército Brasileiro (janeiro de 2027). Ele junta, num lugar só:

- **as vagas do Indeed** (busca avulsa, varredura completa, detalhes da vaga, avaliações da empresa e conferência do currículo cadastrado no Indeed);
- **os e-mails de processos seletivos do Gmail** (retornos, entrevistas, confirmações de candidatura e alertas de vagas);
- **o currículo** com o Instagram profissional **[@riquelme.dev](https://www.instagram.com/riquelme.dev/)** em destaque;
- **o controle das candidaturas** (salva → candidatei → entrevista → oferta), com metas semanais, prazos e lembretes;
- **a Google Agenda**, para marcar as entrevistas.

> Desenvolvido por **Iago Riquelme** · Instagram profissional: **[@riquelme.dev](https://www.instagram.com/riquelme.dev/)** · GitHub: **[RiquelmeDevCoders](https://github.com/RiquelmeDevCoders)**

---

## Sumário

1. [O problema que o app resolve](#1-o-problema-que-o-app-resolve)
2. [O que o app faz, aba por aba](#2-o-que-o-app-faz-aba-por-aba)
3. [Os dois modos de funcionamento](#3-os-dois-modos-de-funcionamento)
4. [Tecnologias e decisões](#4-tecnologias-e-decisões)
5. [Estrutura do repositório](#5-estrutura-do-repositório)
6. [Como rodar](#6-como-rodar)
7. [Como os dados são guardados (e privacidade)](#7-como-os-dados-são-guardados-e-privacidade)
8. [Integrações: Indeed, Gmail e Google Agenda](#8-integrações-indeed-gmail-e-google-agenda)
9. [A nota de compatibilidade (●●●)](#9-a-nota-de-compatibilidade-)
10. [Como o código está organizado](#10-como-o-código-está-organizado)
11. [Como personalizar](#11-como-personalizar)
12. [Os comandos Git usados neste repositório, explicados](#12-os-comandos-git-usados-neste-repositório-explicados)
13. [Próximos passos](#13-próximos-passos)

Documentação detalhada na pasta [`docs/`](docs/):

| Arquivo | Para que serve |
|---|---|
| [`docs/COMO-USAR.md`](docs/COMO-USAR.md) | Guia do dia a dia: rotina de busca, como usar cada botão |
| [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md) | O código explicado seção por seção, com o fluxo de cada função |
| [`docs/DADOS.md`](docs/DADOS.md) | Modelo de dados (campos de cada vaga, configuração, perfil), persistência e privacidade |
| [`docs/CONECTORES.md`](docs/CONECTORES.md) | Cada ferramenta do Indeed, Gmail e Google Agenda: o que envia, o que recebe e como trata erros |
| [`docs/PUBLICAR.md`](docs/PUBLICAR.md) | Como publicar no GitHub Pages e como atualizar o app |
| [`CHANGELOG.md`](CHANGELOG.md) | Histórico de versões |

---

## 1. O problema que o app resolve

Quem sai do serviço militar temporário costuma ter pouco tempo entre a baixa e a necessidade de renda. A busca vira uma bagunça: vagas abertas em várias abas, currículo enviado sem anotar para onde, e-mails de retorno perdidos no meio de promoções e nenhuma ideia de quantas candidaturas foram feitas na semana.

O Rumo ao Emprego transforma isso numa rotina com números:

- **quantos dias faltam** para sair do Exército;
- **quantas candidaturas** foram enviadas na semana, contra uma **meta** (padrão: 10);
- **o que fazer hoje**: prazos de envio, retornos para cobrar e entrevistas;
- **qual a taxa de resposta** (quantas candidaturas viraram entrevista ou retorno).

---

## 2. O que o app faz, aba por aba

A navegação fica na barra inferior, como num app de celular. Cada aba tem um endereço próprio (`#hoje`, `#vagas`, `#buscar`, `#emails`, `#perfil`), então dá pra salvar um atalho direto para qualquer uma.

### 🏠 Hoje
- **Contagem regressiva** até a data de saída do Exército (editável).
- **Candidaturas nesta semana / meta**, com barra de progresso. A semana começa na segunda-feira.
- **Números gerais**: vagas salvas, candidaturas, entrevistas e taxa de resposta.
- **Atalhos**: varrer o Indeed, checar e-mails e abrir o currículo.
- **Próximos passos**: lista em ordem de data com prazos de envio, ações marcadas (ex.: “cobrar retorno”) e entrevistas. Itens vencidos aparecem como **Atrasado**.
- **Melhores vagas salvas**: as 4 vagas ainda não enviadas com a maior nota de compatibilidade.

### 💼 Vagas
- Lista de todas as vagas, com filtros por status: **Salva, Candidatei, Entrevista, Oferta, Encerrada**.
- Campo de busca por cargo ou empresa.
- Em cada cartão:
  - **Enviei ✓**: marca como candidatei, anota a data de hoje e agenda “cobrar retorno” para daqui a 7 dias;
  - **Fui chamado**: muda para Entrevista e abre o formulário para pôr data e hora;
  - **Detalhes**: puxa a descrição completa da vaga no Indeed e guarda junto da vaga;
  - **Empresa**: mostra avaliações, salários médios e dados da empresa (Indeed);
  - **Editar**: abre o formulário completo e o botão **Pôr entrevista na Google Agenda**.

### 🔎 Indeed
- **Varredura completa**: roda 12 buscas seguidas (auxiliar administrativo, assistente administrativo, departamento pessoal, RH, estágio administrativo, estágio TI, suporte júnior, suporte técnico, desenvolvedor web, jovem aprendiz, além de front-end júnior e estágio de desenvolvimento remotos). Depois junta tudo, remove as repetidas, marca as **novas** desde a última varredura e ordena por compatibilidade. O botão **Salvar todas ●●●** guarda de uma vez as que tiraram nota máxima.
- **Busca avulsa**: cargo, local e tipo de contrato, além de atalhos prontos.
- Cada resultado tem **Ver no Indeed**, **Detalhes**, **Empresa** e **Salvar**.

### ✉️ E-mails
- Lê o Gmail atrás de mensagens dos **últimos 4 meses** que vieram de plataformas de vagas (Indeed, Gupy, LinkedIn, Catho, InfoJobs, CIEE, IEL, Sólides etc.) ou que têm palavras como *vaga, candidatura, entrevista, processo seletivo, currículo* no assunto. Também traz o que **você enviou** com currículo.
- Classifica cada conversa automaticamente: **Entrevista, Retorno, Candidatura, Alerta de vagas, Enviei, Outros**.
- **Ler aqui** abre a conversa inteira dentro do app; **Abrir no Gmail** abre no Gmail; **Virar vaga** cria a vaga a partir do e-mail, já com o status certo.
- **É só leitura.** O app nunca envia, apaga ou altera e-mails.

### 👤 Perfil
- **Currículo completo**, com base no PDF oficial do Iago: resumo, objetivo, experiências (S1, Fiscalização Administrativa, Furriel/Pagamentos e Desenvolvedor web freelancer), formação e competências.
- **Faixa de destaque do Instagram profissional @riquelme.dev**, com botão “Ver Instagram”, para que recrutadores vejam o portfólio.
- **Copiar currículo em texto**: pronto para colar no Indeed, Gupy ou LinkedIn.
- **Comparar com meu perfil do Indeed**: lê o currículo cadastrado no Indeed e aponta o que falta (Instagram, GitHub, S1, HTML/JS, campo de certificações bagunçado).
- **Checklist até janeiro**: 13 tarefas de transição (documentos, PDF com Instagram, LinkedIn, GitHub, referências…).
- **Textos prontos**: bio do Instagram, e-mail de candidatura, mensagem curta, respostas de entrevista e mensagem para cobrar retorno. Todos com botão **Copiar** e já citando o @riquelme.dev.

---

## 3. Os dois modos de funcionamento

O app é **um único arquivo** (`index.html`) que se adapta ao lugar onde está aberto:

| | **Dentro do Claude** (artifact) | **Fora do Claude** (GitHub Pages ou arquivo local) |
|---|---|---|
| Onde os dados ficam | Banco na nuvem do artifact (sincroniza celular e PC) | `localStorage` do navegador (só naquele aparelho) |
| Indeed | Busca, varredura, detalhes, empresa e perfil pela sua conta | Botões abrem a busca no site do Indeed |
| Gmail | Lê os e-mails de vagas | Mostra aviso de que precisa abrir pelo Claude |
| Google Agenda | Cria o evento da entrevista | Mostra aviso |
| Indicador no topo | “Sincronizado ✓” | “Salvo só neste aparelho” |

Isso funciona porque o código pergunta, ao abrir, se as capacidades `db` (banco) e `mcp` (conectores) existem:

```js
db  = await window.claude?.use?.('db');   // null fora do Claude
mcp = await window.claude?.use?.('mcp');  // null fora do Claude
```

Se vier `null`, o app continua funcionando no modo local. Nenhuma tela quebra.

---

## 4. Tecnologias e decisões

- **HTML, CSS e JavaScript puros**, sem framework, sem TypeScript e sem etapa de build. Um único arquivo é fácil de abrir, publicar e entender.
- **Mobile-first**: tudo é pensado para tela de 360–430px, com navegação inferior, botões de no mínimo 44px e campos de 16px (o iPhone não dá zoom).
- **Tema claro e escuro automáticos**, via `light-dark()` do CSS.
- **Fonte**: Schibsted Grotesk (Google Fonts).
- **Paleta**: branco, esmeralda `#00a86b`, rosa `#ffd6e0` e preto, inspirada em rótulo de farmácia: blocos chapados com a “dose do dia”.
- **Segurança**: todo texto que vem de fora (Indeed, Gmail, banco) passa pela função `esc()` antes de ir para a tela, e só links `https://` viram links (`safe()`).

---

## 5. Estrutura do repositório

```
rumoemprego/
├── index.html          ← o app inteiro (HTML + CSS + JS, ~660 linhas comentadas)
├── README.md           ← este arquivo
├── CHANGELOG.md        ← histórico de versões
└── docs/
    ├── COMO-USAR.md    ← guia de uso diário
    ├── ARQUITETURA.md  ← código explicado
    ├── DADOS.md        ← modelo de dados e privacidade
    ├── CONECTORES.md   ← Indeed, Gmail, Google Agenda
    └── PUBLICAR.md     ← GitHub Pages e atualizações
```

---

## 6. Como rodar

**Jeito mais simples (modo local):** baixe o `index.html` e abra no navegador. Pronto.

**No celular, pelo GitHub Pages:** veja o passo a passo em [`docs/PUBLICAR.md`](docs/PUBLICAR.md). Depois, no navegador do celular, use “Adicionar à tela inicial” para ele ficar com cara de app.

**Com todos os recursos (Indeed, Gmail, Agenda, sincronização):** abra a versão publicada como artifact no Claude, pelo site ou pelo app do Claude no celular.

---

## 7. Como os dados são guardados (e privacidade)

- **Vagas**: uma por documento, na coleção `vagas/`.
- **Configuração** (data de saída, meta, checklist, links já vistos): documento `app/config`.
- **Perfil** (nome, contato, Instagram, resumo): documento `app/perfil`.

Detalhes campo a campo em [`docs/DADOS.md`](docs/DADOS.md).

**Privacidade:**
- Este repositório é **público**. Por isso **o telefone e a data de nascimento não estão no código**: eles são preenchidos em *Perfil → Editar meus dados* e ficam só na conta do Claude ou no aparelho.
- O banco do artifact só aceita gravação do **dono** (regra `write: "owner"`).
- O Gmail é acessado **só para leitura**.
- Nada é enviado para servidores de terceiros além dos próprios conectores (Indeed, Google) que você autorizou.

---

## 8. Integrações: Indeed, Gmail e Google Agenda

Quando aberto no Claude, o app usa os conectores da sua conta. As permissões declaradas (o “manifesto”) são o mínimo necessário:

| Conector | Ferramentas | Para quê |
|---|---|---|
| **Indeed** | `search_jobs` | Busca avulsa e varredura completa |
| | `get_job_details` | Descrição completa, requisitos e salário |
| | `get_company_data` | Avaliações, salários médios e dados da empresa |
| | `get_resume` | Ler o currículo cadastrado no Indeed para apontar o que corrigir |
| **Gmail** | `search_threads` | Encontrar e-mails de processos seletivos |
| | `get_thread` | Ler a conversa inteira dentro do app |
| **Google Calendar** | `create_event` | Pôr a entrevista na agenda (só quando você toca no botão) |

Na primeira vez que um recurso é usado, o Claude pergunta se você autoriza. Cada erro tem uma mensagem própria (conexão expirada, conector não adicionado, sem aprovação, serviço fora do ar). Tudo em [`docs/CONECTORES.md`](docs/CONECTORES.md).

---

## 9. A nota de compatibilidade (●●●)

Cada vaga recebe uma nota de 1 a 3, calculada pelo título:

- **●○○ (1)**: tem palavras de cargos fora do perfil atual (sênior, pleno, especialista, coordenador, gerente, professor, engenheiro, enfermagem…);
- **●●○ (2)**: tem **uma** palavra do perfil (administrativo, pessoal, DP, RH, estágio, aprendiz, júnior, suporte, auxiliar, assistente, web, desenvolvimento, TI…);
- **●●● (3)**: tem **duas ou mais** palavras do perfil.

As 17 vagas iniciais, escolhidas à mão, têm uma justificativa escrita (“por que combina”). As listas de palavras ficam no início da seção 3 do script (`BOM` e `RUIM`) e são fáceis de ajustar.

---

## 10. Como o código está organizado

O `<script>` do `index.html` está dividido em seções numeradas, cada uma com um cabeçalho de comentário:

| Seção | Conteúdo |
|---|---|
| 0. Utilitários | `esc`, `safe`, datas, `toast`, `copiar` |
| 1. Estado e dados padrão | status, currículo padrão, experiências, formação, competências |
| 2. Persistência | salvar e ler no banco ou no `localStorage` |
| 3. Nota de compatibilidade | listas `BOM`/`RUIM` e função `nota()` |
| 4. Aba Hoje | contagem, meta, números, agenda, melhores vagas |
| 5. Aba Vagas | cartões e filtros |
| 6. Janelas e formulário de vaga | abrir/fechar, criar, editar, excluir |
| 7. Conectores | 7a Indeed · 7b Gmail · 7c Google Agenda |
| 8. Aba Perfil | currículo, Instagram, checklist, textos |
| 9. Cliques | um único ouvinte para todos os botões |
| 10. Rotas e inicialização | navegação por `#hash`, carga dos dados |

Explicação função por função em [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md).

---

## 11. Como personalizar

| Quero… | Onde mexer |
|---|---|
| Mudar as buscas da varredura | constante `TERMOS` (seção 7a) |
| Mudar os atalhos da busca avulsa | constante `PRE` (seção 9) |
| Ajustar a nota de compatibilidade | listas `BOM` e `RUIM` (seção 3) |
| Mudar os filtros do Gmail | constantes `Q_GMAIL` e `Q_ENVIADOS` (seção 7b) |
| Editar o currículo | `PERFIL_PADRAO`, `EXPERIENCIAS`, `FORMACAO`, `COMPETENCIAS` (seção 1) ou o botão *Editar meus dados* |
| Mudar o checklist | constante `CHECK` (seção 8) |
| Mudar os textos prontos | função `textos()` (seção 8) |
| Mudar cores | variáveis no início do `<style>` (`--em`, `--pk`…) |

---

## 12. Os comandos Git usados neste repositório, explicados

O repositório começou com os comandos que o próprio GitHub sugere para um repositório vazio:

```bash
echo "# rumoemprego" >> README.md
```
Cria o arquivo `README.md` com o título `# rumoemprego`. O `>>` acrescenta o texto no fim do arquivo e cria o arquivo se ele não existir.

```bash
git init
```
Transforma a pasta num repositório Git: cria a pasta oculta `.git`, onde fica todo o histórico.

```bash
git add README.md
```
Coloca o `README.md` na “área de preparação” (*staging*), que é a lista do que vai entrar no próximo commit.

```bash
git commit -m "first commit"
```
Grava um retrato (commit) dos arquivos preparados, com a mensagem “first commit”.

```bash
git branch -M main
```
Renomeia o ramo atual para `main`, o nome padrão do GitHub. O `-M` força a troca mesmo se já existir um `main`.

```bash
git remote add origin https://github.com/RiquelmeDevCoders/rumoemprego.git
```
Diz ao Git onde fica o repositório no GitHub e dá a esse endereço o apelido `origin`.

```bash
git push -u origin main
```
Envia os commits do ramo `main` para o GitHub. O `-u` grava a ligação entre o `main` local e o `origin/main`. Depois disso, basta digitar `git push`.

**Depois do primeiro commit**, o app e a documentação entraram num segundo commit. No dia a dia, para atualizar:

```bash
git status                      # mostra o que mudou
git add index.html docs/        # prepara os arquivos alterados
git commit -m "feat: descrição curta do que mudou"
git push                        # envia para o GitHub
```

Padrão de mensagens usado (Conventional Commits): `feat:` funcionalidade nova, `fix:` correção, `docs:` documentação, `style:` visual, `refactor:` reorganização sem mudar comportamento.

---

## 13. Próximos passos

- [ ] Gerar o currículo em PDF direto do app, já com @riquelme.dev e GitHub.
- [ ] Varredura automática diária com aviso no celular.
- [ ] Conectar Gupy e LinkedIn quando houver conectores disponíveis.
- [ ] Gráfico de candidaturas por semana.

---

Feito em Recife por **Iago Riquelme** · **[@riquelme.dev](https://www.instagram.com/riquelme.dev/)**
