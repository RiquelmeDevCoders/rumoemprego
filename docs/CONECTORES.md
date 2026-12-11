# Conectores usados pelo robô

O robô roda dentro do Claude e usa os conectores da conta do Iago. O app no iPhone **não** acessa nenhum conector: ele só lê o arquivo criptografado que o robô publica.

← [Voltar ao README](../README.md)

---

## Indeed

| Ferramenta | Usada para | Entrada | Saída |
|---|---|---|---|
| `search_jobs` | As 12 buscas da rodada | `{ search, location, country_code: "BR", job_type? }` (`location: "remote"` para remoto) | Markdown com blocos `**Job Title:** … **Job Id:** … **Company:** … **Location:** … **Posted on:** … **Job Type:** … **Compensation:** … **View Job URL:** …` |
| `get_job_details` | Ler a descrição das 15 vagas novas mais promissoras | `{ job_id: "JOBSEARCH_30" }` | Markdown com título, empresa, salário e a descrição inteira |
| `get_company_data` | (opcional) Avaliações e salários médios quando a vaga for forte | `{ companyName, jobTitle, language: "pt", location: { country: "BR", usState: null, usStateCode: null, usCity: null }, knowledgeCategories: { metadata, ratings, salaries } }` | Texto com notas de funcionários e salários |
| `get_resume` | (opcional) Conferir o currículo cadastrado | `{}` | Currículo e preferências do Indeed |

**O que o Indeed não oferece:** a lista de notificações (“viu sua candidatura”, convites) e as mensagens com empregadores. O robô só as vê quando chegam por **e-mail**. No app, o botão **Colar notificações do Indeed** cobre o resto.

**Cuidado:** o `job_id` (`JOBSEARCH_n`) vale só por pouco tempo. Por isso o feed guarda o **link** (`to.indeed.com/…`), que continua funcionando.

---

## Gmail (lê, etiqueta e escreve rascunhos, **nunca envia**)

| Ferramenta | Usada para |
|---|---|
| `search_threads` | Encontrar conversas de processos seletivos dos últimos 3 dias (consultas em [ROBO.md](ROBO.md#passo-3--gmail-ler)) |
| `get_thread` | Ler a conversa inteira, extrair empresa, cargo, o que pediram e o endereço do remetente |
| `label_thread` | Pôr as etiquetas `Vagas/*` e a estrela nas conversas de vaga ([Passo 3b](ROBO.md#passo-3b--gmail-organizar-com-etiquetas)) |
| `list_drafts` / `create_draft` | Escrever até 3 rascunhos por rodada para recrutadores humanos, sem repetir ([Passo 3c](ROBO.md#passo-3c--gmail-rascunhos-prontos-nunca-enviar)) |

### As etiquetas (criadas em 11/12/2026)

| Etiqueta | id | Para quê |
|---|---|---|
| 🔴 Vagas/Ação necessária | `Label_2` | Algo que **você** precisa fazer (teste, formulário, clicar em “Continue”, próximo passo). Também ganha ⭐ |
| 🔵 Vagas/Retornos | `Label_3` | A empresa respondeu (atualização, recusa, mensagem) |
| 🟢 Vagas/Candidaturas | `Label_4` | Confirmações de que a candidatura foi enviada |
| 🟣 Vagas/Convites | `Label_5` | Convites do Indeed para se candidatar |
| ⚪ Vagas/Alertas | `Label_6` | Boletins de vagas (Indeed, InfoJobs, BNE, Jobbol…) |

- O robô **não pode** enviar, responder, arquivar, marcar como lido, apagar ou mandar para o spam. Os e-mails **continuam na caixa de entrada**; a etiqueta só organiza.
- Rascunho é só rascunho: aparece em **Rascunhos** no Gmail e na Caixa do app. **Quem revisa e envia é você.**
- **Etiqueta na hora (Zapier):** o workflow privado **“Rumo ao Emprego — etiquetar e-mails de vagas”** ([editor](https://zapier.com/workflow/01a2654e-f0a9-718d-922e-86bb628313a0)) vigia a caixa de entrada da iagoriquelme418 e, quando chega um e-mail de vaga, aplica a mesma etiqueta das regras do Passo 3b (e ⭐ no que pede ação). Ele só usa a ação **Add Label** e nunca envia, arquiva ou apaga. As ações de enviar, responder, encaminhar, arquivar e apagar do Gmail foram **desligadas** no Zapier. O robô continua etiquetando também, como reforço.
- O e-mail para **Responder** (`deEmail`) é copiado do remetente que o `get_thread` devolve, nunca do resumo da busca, porque o resumo pode vir com o endereço alterado.
- **Conta conectada:** iagoriquelme418@gmail.com. Padrões dos e-mails do Indeed em [ROBO.md](ROBO.md#passo-3--gmail-ler).

---|---|
| `search_threads` | Encontrar conversas de processos seletivos dos últimos 3 dias (consultas em [ROBO.md](ROBO.md#passo-3--gmail-ler)) |
| `get_thread` | Ler a conversa inteira, extrair empresa, cargo, o que pediram e o endereço do remetente |

- O robô **não tem permissão de uso** para enviar, apagar, arquivar ou etiquetar e-mails (regra em [ROBO.md](ROBO.md#regras-de-segurança)).
- O e-mail para **Responder** (`deEmail`) é copiado do remetente que o `get_thread` devolve, nunca do resumo da busca, porque o resumo pode vir com o endereço alterado.
- **Conta conectada:** iagoriquelme418@gmail.com. Padrões dos e-mails do Indeed em [ROBO.md](ROBO.md#passo-3--gmail-ler).

---

## GitHub

O robô usa acesso de **push** a `RiquelmeDevCoders/rumoemprego` apenas para gravar `dados/feed.enc.json` na `main`. A Vercel vê o commit e publica.

---

## Avisos no celular

A tarefa agendada tem **notificação push** ligada. Ao fim de cada rodada, a resposta final do robô (2 a 4 linhas) chega como aviso do app do Claude no iPhone.
