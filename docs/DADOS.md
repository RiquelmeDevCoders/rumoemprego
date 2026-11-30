# Modelo de dados, persistência e privacidade

← [Voltar ao README](../README.md)

---

## Onde os dados ficam

| Modo | Armazenamento | Alcance |
|---|---|---|
| Dentro do Claude | Banco de documentos do artifact (capacidade `db`) | Sincroniza entre celular e PC, em tempo real |
| Fora do Claude | `localStorage`, chave `rumo-emprego-v1` | Só aquele navegador, naquele aparelho |

Nos dois modos, o app também grava uma **cópia local** no `localStorage`. Assim a tela abre na hora, mesmo antes do banco responder.

### Regras de acesso do banco

```json
{ "db": { "rules": [ { "path": "", "read": "view", "write": "owner" } ] } }
```

- `read: "view"`: quem consegue abrir o artifact consegue ler os dados (o artifact é privado, então só o dono abre);
- `write: "owner"`: **só o dono** grava. Mesmo que um dia o link seja compartilhado, ninguém mais altera suas vagas.

---

## Coleção `vagas/` (um documento por vaga)

Caminho: `vagas/<id>`. O `id` é gerado pelo app (`v` + data em base 36 + 4 caracteres aleatórios) ou é um nome legível nas vagas iniciais (ex.: `vagas/albert-sabin`).

| Campo | Tipo | Exemplo | Significado |
|---|---|---|---|
| `titulo` | texto | `Assistente de Departamento Pessoal` | Cargo |
| `empresa` | texto | `Hospital Albert Sabin` | Empresa ou recrutadora |
| `local` | texto | `Ilha do Leite, Recife` | Cidade/bairro ou “Remoto” |
| `link` | texto (https) | `https://to.indeed.com/...` | Link da vaga ou do e-mail |
| `jobId` | texto | `JOBSEARCH_30` | Código do Indeed para buscar detalhes (temporário) |
| `salario` | texto | `R$ 2.510,96` | Salário, se informado |
| `status` | texto | `salva` · `candidatei` · `entrevista` · `oferta` · `encerrada` | Etapa |
| `fit` | número 1–3 | `3` | Nota de compatibilidade |
| `porque` | texto | `CLT, acima do seu mínimo…` | Justificativa da nota |
| `prazo` | data `AAAA-MM-DD` | `2026-11-30` | Último dia para enviar |
| `candidatadoEm` | data | `2026-12-01` | Quando você enviou |
| `proxAcao` | texto | `Cobrar retorno` | Próxima ação |
| `proxData` | data | `2026-12-08` | Data da próxima ação |
| `entrevistaData` | data | `2026-12-10` | Dia da entrevista |
| `entrevistaHora` | `HH:MM` | `14:00` | Hora da entrevista |
| `naAgenda` | booleano | `true` | Já foi posta na Google Agenda |
| `respondeu` | booleano | `true` | A empresa deu retorno (conta na taxa de resposta) |
| `descricao` | texto (até 6000 caracteres) | — | Descrição completa puxada do Indeed |
| `notas` | texto | `Currículo por e-mail: …` | Anotações livres |
| `fonte` | texto | `Indeed` · `Gmail` · `manual` | De onde veio |
| `criado` / `atualizado` | data-hora ISO | `2026-11-30T16:00:00Z` | Controle |

**Regras automáticas:**
- **Enviei ✓** → `status=candidatei`, `candidatadoEm=hoje`, `proxAcao="Cobrar retorno"`, `proxData=hoje+7`.
- **Fui chamado** → `status=entrevista`, `respondeu=true`.
- Salvar o formulário com status diferente de Salva/Encerrada e sem `candidatadoEm` → preenche com hoje.

---

## Documento `app/config`

| Campo | Exemplo | Significado |
|---|---|---|
| `saida` | `2027-01-31` | Data de saída do Exército (contagem regressiva) |
| `meta` | `10` | Meta de candidaturas por semana |
| `check` | `{ "indeed": true, "docs": false }` | Itens marcados no checklist |
| `vistos` | `["https://to.indeed.com/..."]` | Links já vistos em varreduras (até 800), usados para marcar **Nova** |
| `ultimaVarredura` | data-hora ISO | Última varredura do Indeed |
| `ultimaLeituraEmail` | data-hora ISO | Última leitura do Gmail |

## Documento `app/perfil`

| Campo | Significado |
|---|---|
| `nome`, `titulo`, `cidade`, `email` | Cabeçalho do currículo |
| `telefone` | **Só no banco/aparelho, nunca no código público** |
| `instagram` | Usuário do Instagram profissional, sem `@` (`riquelme.dev`) |
| `github` | Usuário do GitHub (`RiquelmeDevCoders`) |
| `resumo`, `objetivo` | Textos do currículo (se vazios, usa o padrão do código) |

As experiências, a formação e as competências ficam no código (`EXPERIENCIAS`, `FORMACAO`, `COMPETENCIAS`), porque mudam pouco e são informações profissionais públicas.

---

## Privacidade

- **Repositório público, dados privados.** O código não tem telefone, data de nascimento nem idade. Esses dados só existem no banco do artifact (privado) ou no aparelho.
- **Gmail só leitura.** As ferramentas declaradas são `search_threads` e `get_thread`. O app não tem permissão para enviar, apagar ou etiquetar e-mails.
- **Agenda só com toque.** O evento só é criado quando você toca em *Pôr entrevista na Google Agenda*, uma vez por toque. O app não tenta de novo sozinho, para evitar evento duplicado.
- **Texto de fora nunca vira código.** Tudo que vem do Indeed, do Gmail ou do banco passa por `esc()` antes de aparecer na tela, e só links `https://` são clicáveis (`safe()`).
- **Limites:** até 25.000 documentos por artifact. Se o limite estourar, o app avisa para excluir vagas antigas.
