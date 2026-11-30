# Arquitetura do código

O `index.html` explicado de cima a baixo: estrutura da página, estilo e cada seção do JavaScript.

← [Voltar ao README](../README.md)

---

## Visão geral

```
index.html
├── <head>      metadados, fonte, <style> (CSS em 9 blocos numerados)
├── <main>      5 "telas" (.view): #v-hoje, #v-vagas, #v-buscar, #v-emails, #v-perfil
├── <nav>       barra inferior com 5 links (#hoje … #perfil)
├── #ov         janela: criar/editar vaga
├── #ov2        janela: informações (detalhes, empresa, e-mail, perfil Indeed)
├── #ov3        janela: editar meus dados
├── #toast      aviso flutuante
└── <script>    JavaScript em 11 seções numeradas (0 a 10)
```

**Princípio:** o estado (`vagas`, `cfg`, `perfil`) é a única fonte da verdade. Qualquer mudança passa por uma função de gravação (`putVaga`, `putCfg`, `putPerfil`), que salva e chama `render()`, e `render()` redesenha as telas a partir do estado. O código nunca lê informação do HTML para decidir algo.

```
 clique ──► altera o estado ──► putVaga/putCfg/putPerfil ──► saveLocal() + banco
                                                           └─► render() ──► telas
 banco (outro aparelho) ──► onSnapshot ──► atualiza o estado ──► render()
```

Todo o script fica dentro de `{ ... }` (um bloco), para que nenhuma variável vaze para o escopo global.

---

## CSS (blocos numerados no `<style>`)

| Bloco | O que define |
|---|---|
| 1. Variáveis | Cores com `light-dark(claro, escuro)`. O tema segue o sistema, ou `data-theme` se o Claude definir |
| 2. Base | Fonte, tamanhos de título, largura máxima de 1040px, `[hidden]` |
| 3. Painel Hoje | Blocos esmeralda e rosa, número gigante (`.big`), barra de meta, estatísticas |
| 4. Botões e formulários | `.btn` (variações `em`, `pk`, `ghost`, `sm`), `.chip`, campos de 44px de altura e fonte de 16px |
| 5. Cartões | `.card`, borda colorida por status (`.st-salva`, `.st-candidatei`…), `.tag`, `.agenda` |
| 6. Perfil | Cartão do currículo `.cv`, faixa do Instagram `.ig`, checklist e textos |
| 7. Navegação | Barra fixa embaixo, respeita a área segura do iPhone (`env(safe-area-inset-bottom)`) |
| 8. Janelas | `.ov` (fundo escuro) + `.sheet` (painel que sobe de baixo), `.toast` |
| 9. Responsivo | Até 600px: uma coluna. Acima de 900px: `.two` vira duas colunas. Respeita `prefers-reduced-motion` |

---

## JavaScript, seção por seção

### 0. Utilitários
| Função | O que faz |
|---|---|
| `$(sel)` | Atalho para `document.querySelector` |
| `esc(s)` | Escapa `& < > " '`. **Obrigatório** em todo texto que vem de fora antes de ir para o HTML |
| `safe(u)` | Devolve o link só se começar com `https://`, senão devolve vazio |
| `uid()` | Gera um id único para uma vaga |
| `iso(d)` / `hoje()` | Data local no formato `AAAA-MM-DD` (corrige o fuso) |
| `addDias(s,n)` | Soma dias a uma data |
| `br(s)` | `2026-12-08` → `08/12` |
| `semanaIni()` | Segunda-feira da semana atual |
| `norm(s)` | Minúsculas e sem acentos, para comparar textos |
| `toast(t)` | Mostra um aviso por 2,6s |
| `copiar(t)` | Copia para a área de transferência, com aviso de sucesso ou falha |

### 1. Estado e dados padrão
- `ST`: lista de status `[chave, nome]`.
- `PERFIL_PADRAO`: dados do currículo, **sem telefone**.
- `EXPERIENCIAS`, `FORMACAO`, `COMPETENCIAS`: tiradas do PDF oficial, mais a experiência de freelancer.
- Variáveis de estado: `vagas`, `cfg`, `perfil`, `db`, `mcp`, filtros, `res` (resultados do Indeed), `emails`.

### 2. Persistência
| Função | O que faz |
|---|---|
| `loadLocal()` / `saveLocal()` | Lê e grava `{vagas, cfg, perfil}` no `localStorage`, dentro de `try/catch` (pode não existir) |
| `putVaga(v)` | Atualiza `atualizado`, insere ou substitui na lista, salva local, redesenha e grava `vagas/<id>` no banco |
| `delVaga(id)` | Remove da lista e do banco |
| `putDoc(nome,obj)` | Salva local na hora e grava `app/<nome>` no banco **800ms depois da última mudança** (agrupa digitação rápida em uma gravação só) |
| `putCfg()` / `putPerfil()` | Atalhos de `putDoc` |

### 3. Nota de compatibilidade
- `BOM` e `RUIM`: listas de trechos de palavras (sem acento).
- `nota(r)`: se o título tem algo de `RUIM` → 1. Senão, conta os trechos de `BOM`: 2 ou mais → 3; 1 → 2; 0 → 1.

### 4. Aba Hoje (`renderHoje`)
1. Dias até `cfg.saida`.
2. Candidaturas com `candidatadoEm` desde a segunda-feira, comparadas com `cfg.meta`.
3. Estatísticas e taxa de resposta (`entrevista`/`oferta`/`respondeu` ÷ enviadas).
4. Agenda: junta prazos (vagas salvas), entrevistas e próximas ações, ordena por data e mostra 8.
5. Melhores vagas: status `salva`, ordenadas por `fit` e depois por prazo.

### 5. Aba Vagas
- `card(v)`: monta o HTML de um cartão. Os botões aparecem conforme o estado (ex.: **Enviei ✓** só em vaga salva; **Detalhes** só se houver `jobId` ou `descricao`).
- `renderVagas()`: chips com contagem, filtro de texto e ordenação (entrevista → oferta → candidatei → salva → encerrada; empate pela nota).

### 6. Janelas e formulário de vaga
- `abrirOv(id)` / `fecharOv()`. As janelas fecham ao tocar fora, no botão com `data-close` ou com Esc.
- `abrir(id)`: preenche o formulário (`CAMPOS`) com a vaga, ou deixa vazio para uma vaga nova.
- `lerForm()`: monta o objeto da vaga a partir do formulário.
- Excluir pede **dois toques** (`delArm`), já que `confirm()` é bloqueado no ambiente do artifact.

### 7. Conectores
- `ERR` e `msgErro(e, servico)`: mensagem por código de erro.
- `txt(r)`: extrai o texto de um resultado (`payload` em texto ou blocos `content`).
- `semClaude`: aviso exibido quando `mcp` é nulo.

**7a. Indeed** — `parseVagas`, `indeedBusca`, `jaSalva` (mesmo link, ou mesmo cargo + empresa), `renderRes`, `salvarRes`, `buscar`, `varrer` (com `parar`), `info` (abre a janela 2), `parseDetalhe`, `detalhes`, `empresa`, `compararIndeed`. Detalhes de entrada e saída em [CONECTORES.md](CONECTORES.md).

**7b. Gmail** — `Q_GMAIL`, `Q_ENVIADOS`, `CATS` (regras de classificação), `catDe`, `nomeDe` (tira o `<email>` do remetente), `dataBr`, `threadsDe` (aceita payload em texto ou JSON), `lerEmails` (duas buscas em paralelo com `Promise.all`), `renderEmails`, `lerEmail`, `emailParaVaga`.

**7c. Google Agenda** — botão `#feAgenda`: valida data e hora, calcula o fim (+1h), chama `create_event` e marca `naAgenda` e status entrevista.

### 8. Aba Perfil
- `igUrl()` / `ghUrl()`: links do Instagram e do GitHub a partir do perfil.
- `renderPerfil()`: currículo, faixa do Instagram, checklist (não redesenha enquanto um checkbox está em foco) e textos.
- `cvTexto()`: currículo em texto puro, com Instagram e GitHub no topo.
- `CHECK`: itens do checklist `[chave, texto]`.
- `textos()`: textos prontos, montados na hora com o Instagram, nome, telefone e e-mail atuais.
- Formulário `#fp`: limpa o Instagram (aceita `@riquelme.dev`, `riquelme.dev` ou o link inteiro).

### 9. Cliques
Um único `document.addEventListener('click')` olha os atributos `data-*` do botão tocado:

| Atributo | Ação |
|---|---|
| `data-ed` | Editar vaga |
| `data-f` / `data-ef` | Filtro de vagas / de e-mails |
| `data-go="varrer"` / `"emails"` | Atalhos do painel Hoje |
| `data-env` | Enviei ✓ |
| `data-ent` | Fui chamado |
| `data-p` (+ `data-l`) | Atalho de busca |
| `data-sv` | Salvar resultado do Indeed |
| `data-det` / `data-det-v` | Detalhes (resultado / vaga salva) |
| `data-emp` (+ `data-cargo`) | Dados da empresa |
| `data-em` / `data-emv` | Ler e-mail / virar vaga |
| `data-cp` | Copiar texto pronto |

Essa “delegação de eventos” funciona mesmo para botões criados depois, porque o ouvinte fica no `document`.

### 10. Rotas e inicialização
- `rota()`: lê o `#hash`, mostra a `.view` correspondente e marca a aba ativa (`aria-current="page"`).
- `render()`: redesenha tudo.
- Inicialização:
  1. `loadLocal()` → `render()` → `rota()` (a tela aparece na hora com a cópia local);
  2. pede `mcp` (conectores);
  3. pede `db`. Se vier nulo, mostra “Salvo só neste aparelho”. Se vier, assina **uma vez** `vagas`, `app/config` e `app/perfil` com `onSnapshot`. Um cronômetro de 10s avisa se o banco não responder.

---

## Acessibilidade e celular
- Alvos de toque de pelo menos 44px e campos com fonte de 16px.
- Foco visível (contorno esmeralda) em botões, links e campos.
- Navegação com `aria-label` e `aria-current`.
- Animações desligadas com `prefers-reduced-motion`.
- Nada passa da largura da tela (`min-width:0`, grids com `minmax(0,1fr)`).
