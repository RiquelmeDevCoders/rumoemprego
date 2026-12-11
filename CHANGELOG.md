# Changelog

Todas as mudanças visíveis do Rumo ao Emprego. Formato: [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/).

## [3.2.0] — 2026-12-11

### Adicionado
- **Gmail organizado**: 5 etiquetas (`Vagas/Ação necessária`, `Retornos`, `Candidaturas`, `Convites`, `Alertas`). Na primeira arrumação, 94 conversas foram etiquetadas (12 ação, 5 retornos, 50 candidaturas, 31 convites) e as 12 que pedem ação ganharam ⭐. Os alertas antigos o robô arruma aos poucos.
- O robô agora **etiqueta** as conversas novas a cada rodada e vai arrumando os alertas antigos em lotes de 40.
- O robô escreve **rascunhos** (até 3 por rodada) para recrutadores humanos: respostas a pedidos e cobranças de retorno depois de 7 dias. **Nunca envia.**
- **Zapier**: workflow que etiqueta cada e-mail de vaga **no minuto em que chega**, sem esperar o robô.
- Caixa do app: filtro **Rascunhos**, cartão “Rascunho pronto” com **Revisar no Gmail** e atalhos para cada etiqueta.

### Mudado
- `docs/ROBO.md`: novas regras de segurança (etiquetar e rascunhar sim; enviar, arquivar e apagar nunca), Passos 3b e 3c e commits **sem** `Co-Authored-By`, que travava o deploy na Vercel.

## [3.1.0] — 2026-11-30

### Adicionado
- Leitura do **Gmail iagoriquelme418** (reconectado): o robô transforma os e-mails “Inscrição via Indeed” em **candidaturas reais** (cargo, empresa, local e data), as mensagens de empregadores em notificações e os testes e formulários pendentes em **pendências**.
- Tipos de notificação `candidatura` e `pendencia`; filtros **Pendências** e **Enviadas** na Caixa.
- Pendências em **Próximos passos**, com botões **Resolver** e **Feito ✓**.
- Primeira carga: 29 candidaturas, 4 pendências (Segsat, Magalu, BairesDev, Jobbol), mensagem da Shauna Hernandez, convites e e-mails resumidos.

### Mudado
- `docs/ROBO.md`: padrões reais dos e-mails do Indeed e regra de nunca copiar senhas ou logins para o feed.

## [3.0.0] — 2026-11-30

### Adicionado
- **Robô automático** (tarefa agendada do Claude, 7h40 e 18h40): busca no Indeed, lê a descrição, **analisa cada vaga contra o currículo**, lê o Gmail e publica tudo no app, com aviso no celular. Procedimento em `docs/ROBO.md`.
- **Feed criptografado** `dados/feed.enc.json` (AES-GCM 256 + PBKDF2) e `scripts/feed.mjs` para cifrar, decifrar e juntar.
- **Análise completa** por vaga: nota de 0 a 100, recomendação, por que combina, o que falta, requisitos, benefícios, jornada, salário, como se candidatar, dicas e mensagem pronta.
- **Caixa**: notificações do Indeed e e-mails de processos seletivos, com contador de não lidos.
- **Colar notificações do Indeed**: entende “viu sua candidatura”, convites, entrevistas e mensagens.
- **Viu / não viu** em cada candidatura (👀 Empresa viu · há X / Ainda não viu · N dias).
- Candidaturas criadas sozinhas quando uma empresa vê uma candidatura que não estava no app.
- **Enviar e-mail**, **Cobrar retorno** e **Responder** pelo Mail do iPhone, com texto pronto.
- **Pôr na agenda** (link da Google Agenda com data, hora e fuso).
- **Achei uma vaga: analisar**: cole qualquer vaga e receba a análise rápida.
- **App de iPhone (PWA)**: ícone, tela cheia, áreas seguras e `manifest.webmanifest`.
- Backup e restauração; troca de chave.
- `dados/curriculo.md`: currículo base para as análises.
- `vercel.json`: sem cache para o feed e para a página.

### Mudado
- Etapa **Nova** (vaga analisada aguardando decisão) e **Quero** (antes “Salva”).
- Abas: Hoje, Vagas, Caixa, Buscar, Perfil.
- Dados do app no `localStorage` (`rumo-emprego-v3`), feitos para o app na tela de início do iPhone.

### Removido
- Chamadas diretas aos conectores de dentro do app: o robô faz isso agora, e o app no iPhone não tem acesso a conectores.

## [2.0.0] — 2026-11-30

### Adicionado
- **Varredura completa do Indeed**: 12 buscas de uma vez, sem repetidas, com etiqueta **Nova** e botão **Salvar todas ●●●**.
- **Detalhes da vaga** (`get_job_details`): descrição completa, requisitos e salário, guardados na vaga.
- **Dados da empresa** (`get_company_data`): avaliações e salários médios.
- **Comparar com meu perfil do Indeed** (`get_resume`): aponta o que falta no currículo cadastrado.
- **Aba E-mails** (Gmail, só leitura): busca de processos seletivos e de currículos enviados, classificação automática, leitura dentro do app e **Virar vaga**.
- **Pôr entrevista na Google Agenda**, com lembretes de 1 dia e 2 horas.
- **Aba Perfil**: currículo completo do PDF oficial, faixa de destaque do **Instagram @riquelme.dev**, GitHub, **Copiar currículo em texto** e **Editar meus dados**.
- Experiência **Desenvolvedor web freelancer (riquelme.dev)** no currículo.
- Novos textos prontos: bio do Instagram, mensagem curta, “Por que devemos contratar você?”.
- **Taxa de resposta** no painel Hoje.
- Campos de **data e hora da entrevista** na vaga.
- Documentação completa (`README.md` e `docs/`).

### Mudado
- Navegação com 5 abas: Hoje, Vagas, Indeed, E-mails, Perfil (o antigo “Kit” virou parte do Perfil).
- Checklist atualizado com itens de Instagram, PDF com portfólio e eSocial.

## [1.0.0] — 2026-11-30

### Adicionado
- Painel **Hoje** com contagem até a saída do Exército e meta semanal.
- Controle de vagas por status, com **Enviei ✓** e cobrança automática de retorno em 7 dias.
- Busca avulsa no Indeed.
- Kit de transição: checklist e textos prontos.
- 17 vagas iniciais de Recife e remotas, com nota e justificativa.
