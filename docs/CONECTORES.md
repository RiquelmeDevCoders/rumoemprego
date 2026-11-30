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

## Gmail (só leitura)

| Ferramenta | Usada para |
|---|---|
| `search_threads` | Encontrar conversas de processos seletivos dos últimos 3 dias (consultas em [ROBO.md](ROBO.md#passo-3--gmail-ler)) |
| `get_thread` | Ler a conversa inteira, extrair empresa, cargo, o que pediram e o endereço do remetente |

- O robô **não tem permissão de uso** para enviar, apagar, arquivar ou etiquetar e-mails (regra em [ROBO.md](ROBO.md#regras-de-segurança)).
- O e-mail para **Responder** (`deEmail`) é copiado do remetente que o `get_thread` devolve, nunca do resumo da busca, porque o resumo pode vir com o endereço alterado.
- **Conta conectada hoje:** krowmobile@gmail.com. Para ler os e-mails do Indeed (que vão para o iagoriquelme418@gmail.com), conecte essa conta ou encaminhe os e-mails de vagas.

---

## GitHub

O robô usa acesso de **push** a `RiquelmeDevCoders/rumoemprego` apenas para gravar `dados/feed.enc.json` na `main`. A Vercel vê o commit e publica.

---

## Avisos no celular

A tarefa agendada tem **notificação push** ligada. Ao fim de cada rodada, a resposta final do robô (2 a 4 linhas) chega como aviso do app do Claude no iPhone.
