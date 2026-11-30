# Conectores: Indeed, Gmail e Google Agenda

Como o app conversa com cada serviço: o que envia, o que recebe, como interpreta a resposta e como trata erros.

← [Voltar ao README](../README.md)

---

## Como funciona por baixo

Quando o app está aberto no Claude, ele recebe a capacidade `mcp`, que chama os **conectores da sua conta** (os mesmos que você usa no chat). O app nunca vê senha nem token: o Claude faz a chamada com a sua credencial e devolve só o resultado.

```js
const mcp = await window.claude.use('mcp');                // null fora do Claude
const r   = await mcp.callTool('Indeed', 'search_jobs', {...});
r.payload   // conteúdo da resposta (texto ou JSON)
```

### Manifesto (o que o app pode chamar)

```json
{
  "mcp": { "servers": [
    { "server": "Indeed",          "tools": ["search_jobs", "get_job_details", "get_company_data", "get_resume"] },
    { "server": "Gmail",           "tools": ["search_threads", "get_thread"] },
    { "server": "Google Calendar", "tools": ["create_event"] }
  ]}
}
```

Só essas ferramentas podem ser chamadas. Qualquer outra é recusada pelo próprio Claude.

---

## Indeed

### `search_jobs` (busca e varredura)
**Envia:**
```json
{ "search": "Auxiliar administrativo", "location": "Recife, PE", "country_code": "BR", "job_type": "internship" }
```
`job_type` é opcional (`fulltime`, `parttime`, `contract`, `internship`, `temporary`). Para vagas remotas, `location: "remote"`.

**Recebe:** texto em Markdown, com um bloco por vaga:
```
**Job Title:** Auxiliar Administrativo
**Job Id:** JOBSEARCH_23
**Company:** UP CONSULTORIA EM RH
**Location:** Recife, PE
**Posted on:** November 05, 2026
**Job Type:** Permanent
**Compensation:** N/A
**View Job URL:** https://to.indeed.com/aa2hlg4kx2f6
```
**Interpretação** (`parseVagas`): quebra o texto em `**Job Title:**`, extrai cada campo com expressão regular, troca `N/A`/`None` por vazio, valida o link com `safe()` e calcula a nota com `nota()`.

**Varredura** (`varrer`): chama `search_jobs` para cada item de `TERMOS`, **uma por vez** (não sobrecarrega o conector), junta tudo num `Map` usando o link como chave (sem repetidas), marca `novo` quando o link não está em `config.vistos` nem nas vagas salvas, e atualiza a tela a cada busca. Se o erro for de permissão (conexão expirada, conector ausente, sem aprovação), a varredura para na hora, porque as próximas buscas falhariam igual.

### `get_job_details` (detalhes)
**Envia:** `{ "job_id": "JOBSEARCH_30" }`
**Recebe:** Markdown com título, empresa, salário e a descrição completa.
**Interpretação** (`parseDetalhe`): pega tudo que vem depois da linha `**Compensation:**` como descrição. Se o campo de salário vier vazio, procura um valor `R$ ...` no texto. Guarda `descricao` e `salario` na vaga salva.
**Atenção:** o `job_id` é temporário. Se expirar, o app avisa e oferece o link da vaga.

### `get_company_data` (empresa)
**Envia:**
```json
{
  "companyName": "MV Sistemas", "jobTitle": "Analista Suporte Junior", "language": "pt",
  "location": { "country": "BR", "usState": null, "usStateCode": null, "usCity": null },
  "knowledgeCategories": { "metadata": true, "ratings": true, "salaries": true }
}
```
**Recebe:** texto com avaliações (cultura, salário, gestão), salários médios e dados da empresa. O app limpa a formatação Markdown, mostra o texto e oferece o link da página da empresa no Indeed.

### `get_resume` (perfil)
**Envia:** `{}`
**Recebe:** o currículo cadastrado no Indeed e as preferências (cargos desejados, salário mínimo).
**Interpretação** (`compararIndeed`): procura no texto se aparecem `riquelme.dev`/`instagram`, `github`, `S1`/`seção de pessoal`, `html`/`javascript`, e se o campo de certificações está com o texto misturado. Cada ausência vira um item de “O que corrigir”.

---

## Gmail (só leitura)

### `search_threads`
O app faz **duas buscas em paralelo**:

1. **Recebidos de vagas** (`Q_GMAIL`):
```
newer_than:120d (from:(indeed OR gupy OR linkedin OR catho OR infojobs OR vagas.com OR ciee OR iel OR solides
OR kenoby OR recrutei OR pandape OR jobbol OR trabalhabrasil) OR subject:(vaga OR candidatura OR entrevista
OR "processo seletivo" OR curriculo OR currículo OR seleção OR recrutamento OR estágio OR admissão))
```
2. **Enviados por você** (`Q_ENVIADOS`):
```
newer_than:120d in:sent (currículo OR curriculo OR vaga OR candidatura)
```
Parâmetros: `pageSize` 50 e 30, `view: "THREAD_VIEW_SUMMARY"` (só a mensagem mais recente de cada conversa, para ser rápido).

**Recebe:** JSON com `threads[]`, cada uma com `id`, `viewUrl`, `messageCount` e `messages[0]` (`subject`, `sender`, `date`, `snippet`, `labelIds`).

**Classificação** (`catDe`): junta assunto + trecho, tira acentos e testa, nesta ordem:

| Categoria | Palavras |
|---|---|
| Enviei | etiqueta `SENT` |
| Entrevista | entrevista, agendad, convite, dinâmica, bate-papo, conversa |
| Retorno | infelizmente, não seguiremos, outro candidato, aprovad, parabéns, próxima etapa, selecionad, feedback |
| Candidatura | candidatura, inscrição, recebemos, aplicou, enviada com sucesso |
| Alerta de vagas | vagas para você, novas vagas, alerta, recomendad, empregos |
| Outros | o resto |

### `get_thread`
**Envia:** `{ "threadId": "...", "messageFormat": "PLAIN_TEXT" }`
**Recebe:** todas as mensagens da conversa em texto puro. O app mostra até 4000 caracteres de cada uma.

---

## Google Calendar

### `create_event`
Chamado **só** pelo botão *Pôr entrevista na Google Agenda*.

**Envia:**
```json
{
  "summary": "💼 Entrevista — Assistente de DP (Hospital Albert Sabin)",
  "startTime": "2026-12-10T14:00:00",
  "endTime":   "2026-12-10T15:00:00",
  "description": "link da vaga<br>notas<br>Leve: currículo impresso, documento com foto…",
  "overrideReminders": [ { "method": "popup", "minutes": 1440 }, { "method": "popup", "minutes": 120 } ]
}
```
O horário vai sem fuso: a Google Agenda usa o fuso da sua conta (Recife). Lembretes: 1 dia e 2 horas antes.

**Por que não tenta de novo sozinho:** se a resposta não chegar (`server_unavailable`/`upstream_error`), o evento **pode ter sido criado**. O app pede para conferir a agenda antes de tocar de novo, para não duplicar.

---

## Tratamento de erros

Cada código de erro tem uma mensagem própria (função `msgErro`):

| Código | O que aparece | O que fazer |
|---|---|---|
| `needs_reauth` | “Sua conexão com o X expirou…” | Reconectar em claude.ai → Configurações → Conectores |
| `server_not_connected` | “O X não está conectado…” | Adicionar o conector |
| `selection_required` | “Escolha qual conexão do X usar…” | Escolher quando o Claude perguntar |
| `not_in_manifest` / `approval_required` | “Precisa da sua aprovação…” | Tentar de novo e tocar em Permitir |
| `server_unavailable` | “O X não respondeu agora…” | Esperar e tentar de novo |
| `blocked_by_policy` | “O X está bloqueado nesta conta.” | — |
| `tool_error` | “O X respondeu com erro: …” | Depende da mensagem |

Fora do Claude (`mcp` nulo), qualquer recurso de conector mostra o aviso de modo local e, no caso do Indeed, um link para fazer a mesma busca no site.
