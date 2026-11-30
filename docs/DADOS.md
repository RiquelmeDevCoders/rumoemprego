# Dados: feed do robô, dados do iPhone, ids e criptografia

← [Voltar ao README](../README.md)

---

## Dois lugares, dois donos

| Onde | Quem escreve | O que tem |
|---|---|---|
| `dados/feed.enc.json` (repositório/Vercel) | **Robô** | Vagas analisadas, notificações, e-mails, resumo da rodada |
| `localStorage` do iPhone | **Você (app)** | Status das vagas, datas, notas, notificações coladas, checklist, perfil, cópia do feed |

O app **junta** os dois: as vagas do feed entram como **Nova**, e a partir daí o status é seu. Quando o robô atualiza uma vaga, só os campos dele mudam (`titulo, empresa, local, link, salario, tipo, publicada, fonte, nota, nivel, recomendacao, analise, contato, encontradaEm`). Status, datas e notas **nunca** são sobrescritos.

---

## Criptografia do feed

```json
{
  "v": 1,
  "alg": "AES-GCM-256/PBKDF2-SHA256",
  "iter": 200000,
  "salt": "base64 (16 bytes aleatórios)",
  "iv":   "base64 (12 bytes aleatórios)",
  "dados": "base64 (JSON do feed cifrado + etiqueta de autenticação)",
  "atualizado": "2026-11-30T21:40:00Z"
}
```

1. **PBKDF2-SHA256** transforma a senha numa chave de 256 bits, usando o `salt` e 200.000 repetições (torna ataques de adivinhação muito lentos).
2. **AES-GCM** cifra o JSON e ainda **autentica**: se alguém mudar um byte, a abertura falha. É por isso que uma chave errada dá erro em vez de mostrar lixo.
3. `salt` e `iv` são novos a cada gravação.

O robô cifra com `scripts/feed.mjs` (Node, `webcrypto`); o app decifra com `crypto.subtle` (navegador). É o mesmo algoritmo nos dois lados.

---

## Formato do feed (depois de decifrado)

```json
{
  "versao": 1,
  "atualizado": "ISO",
  "resumo": { "texto": "…", "destaques": ["…"], "em": "ISO" },
  "vagas": [ /* até 250, mais novas primeiro */ ],
  "notificacoes": [ /* até 300 */ ],
  "emails": [ /* até 200 */ ]
}
```

### Vaga (campos do robô)
| Campo | Exemplo | Significado |
|---|---|---|
| `id` | `v-1x2y3z` | `"v-" + hash(norm(titulo) + "|" + norm(empresa))` |
| `titulo`, `empresa`, `local` | | Identificação |
| `link` | `https://to.indeed.com/…` | Link da vaga |
| `salario`, `tipo`, `publicada`, `prazo` | | Dados da vaga |
| `fonte` | `Indeed` · `Convite Indeed` · `Alerta por e-mail` · `Gmail` | Origem |
| `nota` | `82` | Compatibilidade de 0 a 100 |
| `nivel` | `3` | 3 (≥70), 2 (45–69), 1 (<45) |
| `recomendacao` | `candidatar` · `tentar` · `pular` | Conselho |
| `contato` | `{ "email": "…", "whatsapp": "…" }` | Só se a vaga informar |
| `analise` | objeto | `tipo, resumo, combina[], falta[], requisitos[], beneficios[], jornada, salarioComentario, comoCandidatar, dicas[], mensagem` |
| `encontradaEm` | ISO | Primeira vez que o robô viu |

### Notificação
| Campo | Valores |
|---|---|
| `id` | `"n-" + hash(tipo + "|" + norm(empresa) + "|" + norm(vaga))` (sem a data, para não duplicar quando “33 min” vira “1 h”) |
| `tipo` | `candidatura` · `visualizou` · `convite` · `pendencia` · `entrevista` · `mensagem` · `retorno` · `status` · `outro` |
| `link`, `acao`, `prazo` | Opcionais: botão para resolver, o que fazer (pendência) e data-limite |
| `empresa`, `vaga`, `local`, `texto` | |
| `quando` | ISO (calculado de “33 min”, “2 dias”…) |
| `fonte` | `Indeed` · `Indeed (e-mail)` · `Indeed (colado)` |

### E-mail
`id` (conversa do Gmail), `assunto`, `de`, `deEmail`, `data`, `cat` (`entrevista|retorno|candidatura|alerta|indeed|outro`), `categoria` (rótulo), `url` (Gmail), `resumo`, `acao`, `vagaId` (opcional).

---

## O que as notificações fazem nas vagas (`aplicarNotifs`)

| Notificação | Efeito |
|---|---|
| `candidatura` | Processada **primeiro**. Cria a vaga (id de cargo + empresa) como **Candidatei** com a data de envio, ou atualiza a existente. Se havia uma “Candidatura pelo Indeed” criada sozinha para a mesma empresa, ela ganha o cargo certo |
| `pendencia` | Aparece em **Próximos passos** (com **Resolver** e **Feito ✓**) e na Caixa; se achar a vaga pelo id, marca a próxima ação |
| `visualizou` | Procura uma vaga da mesma empresa (comparação sem acentos, ignorando “Ltda”, “Confidencial”…). Se acha: marca `visualizadaEm` e o status vai para Candidatei. Se não acha: **cria** “Candidatura pelo Indeed” com 👀 |
| `convite` | Cria a vaga (id da vaga + empresa) como **Nova**, com análise rápida, e marca `convite: true`. Se o robô já analisou, usa a análise dele |
| `entrevista` | Marca `respondeu` e muda o status para Entrevista |
| `mensagem` / `retorno` | Marca `respondeu` (entra na taxa de resposta) |

---

## Dados do iPhone (`localStorage`)

| Chave | Conteúdo |
|---|---|
| `rumo-emprego-v3` | `{ vagas, notifsLocal, cfg, perfil }` |
| `rumo-chave` | A chave do robô (só neste aparelho) |
| `rumo-feed` | Última cópia decifrada do feed (para abrir sem internet) |

`cfg`: `saida` (data), `meta`, `check` (checklist), `lidas` (itens da Caixa já vistos).
Campos que **você** controla na vaga: `status`, `candidatadoEm`, `visualizadaEm`, `prazo`, `email`, `proxAcao`, `proxData`, `entrevistaData`, `entrevistaHora`, `notas`, `respondeu`, `convite`.

**Backup:** *Perfil → Copiar backup* gera o JSON de `rumo-emprego-v3`. *Restaurar backup* substitui tudo.

> O iOS pode limpar os dados de sites que ficam muito tempo sem uso. No app instalado na tela de início isso é raro, mas faça backup semanal.
