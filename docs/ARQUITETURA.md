# Arquitetura do app (`index.html`)

← [Voltar ao README](../README.md)

---

## Visão geral

```
index.html
├── <head>     metadados de PWA (ícone, tela cheia no iPhone), fonte, <style> em 9 blocos
├── <main>     5 telas (.view): #v-hoje, #v-vagas, #v-caixa, #v-buscar, #v-perfil
├── <nav>      barra inferior com contadores (vagas novas e caixa não lida)
├── #ov        janela: editar vaga
├── #ov2       janela: análise completa
├── #ov3       janela: meus dados
├── #ov4       janela: colar texto (notificações do Indeed ou backup)
└── <script>   12 seções numeradas (0 a 11)
```

**Princípio:** o estado (`vagas`, `notifsLocal`, `cfg`, `perfil`, `feed`) é a fonte da verdade. Toda ação muda o estado, chama `saveLocal()` e `render()`, e `render()` redesenha as telas. O script inteiro fica dentro de `{ }`, para nada vazar para o escopo global.

```
 abrir o app ─► loadLocal() ─► juntarFeed() com a cópia salva ─► render()
            └─► baixarFeed() ─► fetch dados/feed.enc.json ─► decifrar(chave) ─► juntarFeed() ─► render()
 voltar ao app depois de 10 min ─► baixarFeed()
 tocar num botão ─► muda o estado ─► saveLocal() ─► render()
```

---

## CSS

| Bloco | O que define |
|---|---|
| 1. Cores | Variáveis com `light-dark()`; `--am` (amarelo) para a chave e para “Vale tentar” |
| 2. Base | Fonte, áreas seguras do iPhone no `body` (`env(safe-area-inset-*)`) |
| 3. Hoje | Faixa do robô, blocos esmeralda/rosa, 5 números, caixa da chave |
| 4. Controles | `.btn`, `.chip`, campos de 44px/16px |
| 5. Cartões | `.card`, borda por status (`.st-nova`, `.st-candidatei`…), `.tag` (`ok`, `hot`, `am`, `ink`), `.agenda`, `.feedl` (lista da Caixa) |
| 6. Análise e perfil | Listas ✓/✗ (`.an .ok`, `.an .no`), barra de nota, currículo, faixa do Instagram |
| 7. Navegação | Barra fixa com `.badge` vermelho |
| 8. Janelas | `.ov` + `.sheet` (sobe de baixo), `.toast` |
| 9. Responsivo | Até 600px: uma coluna e números em 3 colunas; acima de 900px: `.two` em duas colunas |

---

## JavaScript

### 0. Utilitários
`$`, `esc` (escapa HTML), `safe` (só https), `norm` (sem acento, minúsculas, espaços únicos), **`hash`/`idVaga`/`idNotif` (idênticos ao `scripts/feed.mjs`)**, datas (`iso`, `hoje`, `addDias`, `br`, `semanaIni`, `diasDesde`, `atras` → “há 2 h”), `toast`, `copiar`, `mailto`.

### 1. Estado e dados padrão
Status (`ST`), recomendações (`REC`), chaves do localStorage, currículo padrão (sem telefone), experiências, formação e competências.

### 2. Persistência local
`loadLocal`, `saveLocal`, `getChave`, `putVaga`, `delVaga`, `putCfg`. Tudo com `try/catch`, porque o `localStorage` pode falhar.

### 3. Feed do robô
| Função | O que faz |
|---|---|
| `decifrar(env, senha)` | PBKDF2 → AES-GCM com `crypto.subtle` |
| `baixarFeed(manual)` | Baixa com `?t=` e `cache: 'no-store'`, decifra, guarda cópia, junta. Chave errada → mostra o aviso |
| `juntarFeed()` | Vaga nova do feed entra como **Nova**; vaga existente só recebe os `CAMPOS_ROBO` |
| `todasNotifs()` | Junta as notificações do feed e as coladas, sem repetir (por id) |
| `mesmaEmpresa(a,b)` | Compara nomes ignorando acentos, “Ltda”, “Confidencial”, “Empresa”… |
| `aplicarNotifs()` | Transforma notificações em informação nas vagas (ver [DADOS.md](DADOS.md#o-que-as-notificações-fazem-nas-vagas-aplicarnotifs)) |

### 4. Análise rápida
`MAPA` (palavras da vaga → ponto real do currículo), `FALTAS` (palavras → lacuna), `analiseRapida(vaga, texto)` (nota = 35 + 12 por ponto a favor − 22 por lacuna, limitada entre 5 e 90), `notaDe`, `msgPadrao` (mensagem com o Instagram). Usada em convites colados, vagas coladas e vagas criadas à mão. As vagas do robô já vêm com a análise completa.

### 5. Hoje
`renderHoje()`: contagem, meta, números (taxa de resposta = entrevistas/ofertas/respostas ÷ enviadas), faixa do robô, 5 melhores novas (nível ≥ 2), “Quem viu você” e agenda.

### 6. Vagas
`statusVisto(v)` (👀 / “ainda não viu”), `cobrar(v)` (texto de cobrança), `gcal(v)` (link da Google Agenda com data, hora e fuso de Recife), `card(v)` (botões mudam conforme o status), `renderVagas()`, `mostrarAnalise(id)` (janela com todas as seções da análise e botões Abrir vaga / Enviar e-mail / Copiar mensagem / Quero).

### 7. Caixa
`itensCaixa()` (notificações + e-mails, por data), `renderCaixa()` (filtros, “nova/lida”, botões Responder / Abrir no Gmail / Ver análise / Ver candidatura), **`lerNotificacoesIndeed(texto)`**:
1. quebra o texto em linhas, tira marcadores e cabeçalhos (“Notificações”, “Todas”, “Não lidas”);
2. separa em blocos quando acha uma linha de tempo (“33 min”, “2 dias”, “ontem”) **ou** o começo de outra notificação;
3. classifica cada bloco: *“A empresa X viu sua candidatura”* / *“X viewed your application”* → `visualizou`; *“convite para se candidatar”* → `convite` (pula o “Olá, Iago…” e pega vaga, empresa e local); *entrevista*, *mensagem* ou outro;
4. converte o tempo relativo em data.

### 8. Buscar
Termos do robô, links de busca do Indeed, formulário **Achei uma vaga** (analisa o texto colado, pega e-mail e `R$` e abre a análise).

### 9. Perfil
Currículo, faixa do Instagram, `CHECK` (checklist), `textos()` e `cvTexto()`.

### 10. Janelas, formulários e cliques
Abrir/fechar janelas, formulário de vaga (inclui “Empresa viu em”), colar notificações/backup, chave, meus dados. Um único `click` no `document` trata os botões dinâmicos pelos atributos `data-*`:

| Atributo | Ação |
|---|---|
| `data-ed` | Editar vaga |
| `data-an` | Abrir análise |
| `data-f` / `data-cf` | Filtro de vagas / da Caixa |
| `data-quero` / `data-pula` | Nova → Quero / Descartar |
| `data-env` / `data-ent` | Enviei ✓ / Fui chamado |
| `data-cp` / `data-cpmsg` | Copiar texto pronto / mensagem da vaga |
| `data-lida` | Marca item da Caixa como lido |

### 11. Rotas e inicialização
Rotas por `#hash` (`#hoje`, `#vagas`, `#caixa`, `#buscar`, `#perfil`). Ao abrir a Caixa, os itens viram “lidos” depois de 2,5 s. Ao voltar ao app (`visibilitychange`) depois de 10 minutos, o feed é baixado de novo.

---

## `scripts/feed.mjs`

Comandos `decrypt`, `encrypt`, `merge`, `resumo` e `id`. A função `juntar()` mescla as novidades (por id), preserva `encontradaEm` e a primeira data das notificações, ordena e limita (250 vagas, 300 notificações, 200 e-mails). A chave vem só de `RUMO_CHAVE`.
