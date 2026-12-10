# App Flow — Hub Imovit
**Base:** PRD v0.1 · **Data:** 2026-09-24 · retroativo (reflete `src/App.jsx`, `src/lib/acessos.js` e `Navbar.jsx`)

> **10/12 — Navegação nova (Fase 33, em teste):** a Home do corretor virou "Meu dia" (`docs/ux/meu-dia-corretor.md`) e existe a rota `/minhas-propostas` (corretor, só leitura). A árvore de menu nova ainda será desenhada pelo Norman e substituirá as navegações de 15/10, 12/11 e 23/11 descritas abaixo.

## 1. Mapa de telas
```
/login ─┬─> / (Home) ── todos com perfil
        │     ├─ Navbar ─┬─ Propostas ▾ ─> /propostas (escolher)             (gestao, adm, corretor)
        │     │          │   ├─ Locação ▸  Propostas · Esteira · Processos
        │     │          │   └─ Venda ▸    Propostas · Processos            — áreas separadas (28/09)
        │     │          ├─ Dash ▾      Negócio ▸ Visão Geral · Leads        (gestao, marketing)
        │     │          │              Performance ▸ Performance · Campanhas
        │     │          │              Funil
        │     │          │              Adm locação  (gestao) — RF26
        │     │          │              Estoque  (gestao) — proposta RF27
        │     │          │              Kanban ▸ Quadro · Dados · Atividades (gestao, adm)
        │     │          ├─ TV Display                                         (gestao, adm, marketing, tvaccess)
        │     │          └─ Configurações                                      (gestao, marketing)
        │     └─ rodapé da navbar: foto + nome + nível ─> /perfil (todos)
        └─> /redefinir-senha

/portal/entrar (magic link) ─> /portal  ── locatário, sem Navbar do Hub
/venda/entrar (magic link) ─> /venda    ── proponente da compra, sem Navbar do Hub
/tv-display ── NavbarTV própria, sem padding, sem rolagem
/spotify-callback ── só gestao (conexão única do Spotify)
```

## 2. Telas
| Tela | Rota | Papéis | Objetivo | Ações principais |
|---|---|---|---|---|
| Login | `/login` | público | Entrar | Entrar, criar conta, esqueci a senha; explica quando o bloqueio é suspensão. Depois do cadastro (ou login sem confirmar) mostra **"Confirme seu e-mail"** com reenvio do link |
| Redefinir senha | `/redefinir-senha` | público (link do e-mail) | Nova senha | Salvar |
| Home | `/` | todos com perfil | Porta de entrada por nível (PRD §5.4) | Buscar; atalhos; pendências que levam à tela certa; plantão e compromissos; avisos e links |
| Agenda | `/agenda` | todos com perfil | Calendário completo (saiu da Home) | Navegar mês/semana/dia |
| Perfil | `/perfil` | todos com perfil | Dados pessoais | Editar nome, telefone, cargo, foto; pedir troca de nível; cancelar o pedido |
| Ajuda | `/ajuda` | todos com perfil | Manual de uso (PRD §5.21) | Ler; sumário leva à seção, com selo "seu nível" |
| TV Display | `/tv-display` | gestao, adm, tvaccess | Tela fixa do escritório | Nenhuma (carrossel automático); no rodapé, clicar numa barrinha vai direto ao painel (16/10) |
| Kanban | `/kanban` | gestao, adm | Pipeline de atendimentos | Filtrar |
| Dados de Atendimento | `/kanban/dados` | gestao, adm | Análise da carteira | Filtrar |
| Relatório de Atividades | `/kanban/atividades` | gestao, adm | Atividades × meta diária | Filtrar período |
| Dash · Painel da Gestão | `/dashboard/gestao` (e `/dashboard`, que redireciona) | gestao, marketing | História em cascata (PRD §5.0): manchete, ritmo, funil, custo da perda, canais, pessoas, saúde dos dados | Filtros na URL: `periodo`, `finalidade`, `canal`, `corretor` |
| Dash · Painel de Performance | `/dashboard/performance` | gestao, marketing | História do dinheiro (PRD §5.0b): ritmo de gasto × orçamento, atenção, campanhas, cascata até o negócio, onde investir | Filtros na URL: `periodo`, `plataforma`, `etapa`, `finalidade`, `campanha` |
| Endereços antigos do Dash | `/dashboard/leads`, `/funil`, `/campanhas`, `/performance-v2`, `/comercial`, `/operacional` | — | Redirecionam para os painéis novos, mantendo os filtros da URL (removidos em 24/09) | — |
| Configurações | `/configuracoes` | gestao, marketing | Conteúdo da Home | Abas: Avisos & Links, Banners, Plantão (seletor **Vendas | Locação**; cada um com **Importar escala (PDF)** → prévia → Importar e cadastro à mão, PRD §5.3), Fotógrafo, Datas; **Usuários & Acessos só gestao** |
| Propostas | `/admin/propostas` | gestao, adm, corretor | Criar e acompanhar propostas | Nova proposta; aprovar/descartar/pedir correção (**gestao, adm**) |
| Esteiras | `/admin/esteiras` | gestao, adm, corretor | Documentos por proposta | Aprovar/reprovar documento, Solicitar ajustes, Finalizar (**gestao, adm**) |
| Processos | `/admin/processos` | gestao, adm, corretor | Histórico e concluídos | Ver detalhe |
| Portal · entrar | `/portal/entrar` | locatário | Receber magic link | Enviar link |
| Portal · status | `/portal` | locatário | Jornada da proposta | Confirmar dados, completar cadastro, enviar documentos, definir senha |
| Central de cadastros | `/cadastros` (seletor) + `/cadastro/:tipo` (form) | público (quem preenche, sem login) | Cadastros Locador/Locatário/Fiador × PF/PJ no visual do Hub (PRD §5.17); `/cadastro-locador` redireciona para `/cadastro/locador-pf` | Preencher blocos por tipo; enviar (grava + e-mails) |
| Cadastros (lista) | `/admin/cadastros` (`/admin/cadastros-locador` redireciona) | gestao, adm | Respostas dos cadastros com filtro por tipo e origem | Filtrar; copiar link do cadastro |
| Cadastros (links) | Ferramentas ▸ Cadastros | gestao, adm, corretor | Links copiáveis de cada tipo para mandar ao cliente | Copiar link; abrir |

Corretor: em Propostas/Esteiras/Processos a RLS só devolve as propostas que ele criou, e os botões de decisão ficam escondidos (`ACESSO.esteiraDecidir`).

## 3. Fluxos por papel

### Novo colaborador: do cadastro ao nível
1. Cria a conta com e-mail `@imovit.com.br` → tela "Confirme seu e-mail" → clica no link do e-mail → entra → perfil `user` ("Sem nível").
2. Vê só Home e Perfil. Em Perfil, pede um nível com motivo.
3. A Gestão vê o pedido em Configurações → Usuários & Acessos e aprova ou recusa (`decidir_solicitacao_acesso`).
4. O menu se monta de novo pelo novo nível (evento `hub:perfil-atualizado`).

### Formulários no Hub (PRD §5.7) — proposta
**Captação (proprietário, público):** corretor copia o link fixo `/captacao/<id>` → proprietário abre (sem login) → preenche em etapas (contato → natureza → endereço → valores → atributos → lazer) → lê a declaração e assina → "Enviar" → tela de sucesso com **Baixar PDF da autorização** → e-mail para o corretor e a equipe → aparece em `/captacoes`.
Estados: link de corretor inexistente/inativo → formulário sem corretor pré-escolhido; envio com erro → mensagem e dados preservados na tela.
**Captações (equipe):** `/captacoes` lista (data, proprietário, imóvel, finalidade, corretor, status "nova / cadastrada no Imoview"); detalhe com todos os dados e **Baixar PDF**; botão para copiar o link fixo de cada corretor.
**Feedback de visita (corretor):** Ferramentas → Feedback de visita → formulário → "Gerar PDF" (download) → salvo no histórico (`/feedbacks`, o corretor vê os dele).
**Home:** bloco "Ferramentas" (forms do Hub + links externos restantes) no lugar de "Links úteis".

### Menu Dados e entrada por nível (decisão de 23/11, PRD §5.23) — atualiza a linha "Dados" da navegação de 12/11
**Dados ▾:** Saúde Imovit (nova, 1º item) · Aquisição (ex-Performance) · Comercial · Equipe (ex-Painel da Gestão) · Carteira (ex-Adm locação). Cada página responde uma pergunta (ver PRD §5.23); Aquisição vai até o lead qualificado/descartado, Comercial dali em diante.
**Ao entrar:** cada nível vê até 6 cartões (número + comparação + "ver detalhe"), sem trocar de aba: Gestão = receita, Km 32, funil com gargalo, carteira, mídia, quem agir; ADM = carteira em risco; Corretor = minha meta e meus leads; Marketing = mídia × negócio. A Saúde Imovit é a página da reunião semanal (micro ciclo de 1 semana).
Quem vê cada página e as rotas: a definir no fechamento da navegação (pendência do PRD §5.23).
**Saúde Imovit (provisório, 24/11, Fase 29a S3/S4):** rota `/dashboard/saude`, só Gestão, 1º item do menu Painéis até o menu Dados existir. Tela: filtros (finalidade · 7/14/30/60/90 dias até ontem · personalizado com 2 datas; tudo na URL) → aviso "semana revisada" (se houver) → cabeçalho escuro (valor fechado, negócios, investimento, atendimentos em aberto) → blocos recolhíveis 1 Performance, 2 Comercial, 3 Carteira (some em Venda) → mídias sociais e GA4 "aguardando captura" → "Dá para confiar nestes números?". Estados: carregando ("Calculando o período…"), recalculando (mantém os números antigos com aviso), período inválido (aviso, sem chamada), erro/sem acesso (mensagem da função).

### Navegação por intenção (briefing de 12/11) — PROPOSTA, aguardando aprovação; substitui a de 15/10
Desenhada pelo Eduardo no Miro ("Hub Imovit · Navegação", quadros 5 e 6: https://miro.com/app/board/uXjVEOyf0bU=/). Princípio: o menu responde **"o que vim fazer?"**, não "que tipo de tela é". Motivo: na de 15/10 o menu misturava tipo de tela (Painéis) com área (Locação/Venda), uma tela aparecia em dois lugares e as telas do dia de cada papel ficavam espalhadas.

Navbar: **[logo] · Dados ▾ · Visão geral ▾ · Negócios ▾ · Ferramentas ▾ · Configurações · Ajuda** (+ avatar → Perfil). O item "Home" sai da barra: o **logo leva à Home**, com os blocos reordenados (12/11): **Busca** (só a barra, acima de tudo) → **Trilha Km 32** → **Para você hoje** (essencial) ao lado de **Links e atalhos** (os Atalhos por papel e os Links úteis viram um bloco só; o nome "Ferramentas" sai da Home para não repetir o menu) → **Avisos** → **Plantão** ao lado da **Agenda da semana**.

| Menu | Intenção | Telas (rota de hoje) | Quem vê |
|---|---|---|---|
| **Dados** | analisar a fundo (visão da gestão) | Análise de funil = Painel da Gestão (`/dashboard/gestao`) | Gestão, Mkt |
| | | Análise de performance (`/dashboard/performance`) | Gestão, Mkt, Corretor |
| | | Análise de carteira = Adm locação (`/dashboard/adm-locacao`) | Gestão, ADM |
| | | Análise de jornada — **nova** (performance + funil + redes + GA4) | a definir (PRD) |
| **Visão geral** | acompanhar o meu dia | Comercial = Meus números (`/dashboard/comercial`; a gestão escolhe o corretor) | Gestão, Mkt, Corretor |
| | | Kanban · Relatório de atividades | Gestão, ADM, Corretor |
| | | Dados de atendimento (`/kanban/dados`) · Estoque (`/dashboard/estoque`) | Gestão, Corretor |
| **Negócios** | seguir o processo; **Locação \| Venda** é um seletor dentro da página | Guia de processos (`/admin/processo-locacao`) | todos |
| | | Proposta, com Processos como aba (locação `/admin/propostas` + `/admin/processos`; venda `/admin/vendas` + `/admin/vendas/processos`) | Gestão, ADM |
| | | Esteira (`/admin/esteiras`; só locação, venda não tem esteira) · Distrato (só locação) | Gestão, ADM |
| | | Cadastro, com os links para o cliente (`/admin/cadastros`) | Gestão, ADM; o corretor vê só os links |
| **Ferramentas** | fazer algo pontual | Materiais para clientes · Form de captação · Feedback de visita | Gestão, ADM, Corretor |
| | | Revisar blog | Gestão, Mkt |
| | | TV Display | Gestão, ADM, Mkt |
| **Configurações** | manutenção | abas de hoje, com Onboarding | como hoje |

Regras:
- Dentro de um menu, cada papel vê só as telas liberadas a ele (`acessos.js`); menu sem tela visível não aparece. A RLS não muda: é só onde as telas ficam.
- As URLs atuais ficam (os e-mails das Edge Functions apontam para elas). Se uma rota mudar de nome, a antiga redireciona.
- "Links de cadastro" deixa de existir em Ferramentas: um lugar só, Negócios ▸ Cadastro.

Em aberto: PRD da Análise de jornada; o que muda na Análise de performance ("granular por anúncio, canal, finalidade, ajustar metas, comparar com o período anterior"); links entre telas ("as telas não levam umas às outras", atrito do quadro 2), tratado depois do menu.

### Navegação por trabalho (decisão do Eduardo, 15/10) — substitui Dash / Propostas / Ferramentas
A Navbar ficou: **Home · Painéis ▾ · Atendimento ▾ · Locação ▾ · Venda ▾ · Ferramentas ▾ · Configurações**. Cada item aparece conforme o nível (`acessos.js`), e um menu sem nenhum item visível não aparece. A montagem está em `buildMenus` (`Navbar.jsx`).
- **Painéis:** Comercial (para o corretor, "Meus números"), Painel da Gestão, Performance, Adm locação.
- **Atendimento:** Kanban, Dados de atendimento (Gestão e corretor; o ADM não vê, 15/10), Relatório de atividades, Captações, Feedback de visita.
- **Locação:** Propostas, Esteira, Processos, Cadastros e Distratos. **Venda:** Propostas e Processos. Os dois menus saem de `propostasNav.js`, e cada área virou um menu próprio, sem o nível "Propostas ▸".
- **Ferramentas:** Materiais para clientes, Links de cadastro (só para quem não vê Locação ▸ Cadastros, ou seja, o corretor) e TV Display.
- **Locação ▸ Cadastros** tem, numa página só, a lista de cadastros recebidos (PF e PJ, com filtro) e o bloco "Links para enviar ao cliente". Gestão e ADM.
- O ADM passou a ver também **Painéis ▸ Adm locação** e **Locação ▸ Distratos** (15/10).

### Menu Propostas (pedido do Eduardo, 28/09) — substituído em 15/10 (ver acima)
Locação e venda são processos separados. Navbar **Propostas ▾** → Locação ▸ / Venda ▸; o clique em "Propostas" abre `/propostas`, com um cartão por área. Dentro de cada área, o topo da página tem o caminho "Propostas › Locação" e abas: Locação = Propostas (`/admin/propostas`) · Esteira (`/admin/esteiras`) · Processos (`/admin/processos`); Venda = Propostas (`/admin/vendas`, só as que aguardam assinatura, e o botão de criar) · Processos (`/admin/vendas/processos`, histórico completo com o PDF). As URLs antigas foram mantidas porque os e-mails apontam para elas. Definição única em `src/lib/propostasNav.js`.

### Esteira de locação v4 (gestor, locatário, ADM) — PRD §5.6, 28/09
Status em `propostas_locacao.status`:
```
nova_proposta (gestor registra as condições negociadas) ─> aguardando_locatario
aguardando_locatario ──(locatário) "Validar proposta"──> aguardando_docs  ── e-mail "esteira aberta" à equipe; prazo +30 dias
                     └─(locatário) "Algo está errado" + motivo──> correcao_solicitada ── e-mail a quem registrou
correcao_solicitada ──(gestor) "Corrigir e reenviar"──> aguardando_locatario ── e-mail "proposta corrigida"; prazo +7 dias
aguardando_locatario ──(gestor) "Editar e reenviar"──> aguardando_locatario (mesmo efeito)
aguardando_docs ──(locatário completa cadastro)──> aguardando_docs ──(envia todos)──> docs_em_analise
docs_em_analise ──decisao_adm por documento──┬─ todos aprovados ─> docs_aprovados
                                             └─ algum reprovado ─> aguardando_docs ("Solicitar ajustes" → 1 e-mail)
docs_aprovados ──Finalizar (baixa .zip, limpa Storage) + sincronizar_imoview──> sincronizada
Em qualquer etapa aberta: descartar ─> rejeitada · validação vencida (7 dias) ─> expirada · correção pedida não expira
```
Portal do locatário: 4 etapas com cadeado (Validação → Cadastro → Documentos → Conclusão). Em `correcao_solicitada` mostra o motivo que ele mandou e avisa que o corretor vai reenviar. A tela se atualiza sozinha a cada 20 s.
Condições negociadas (componente `TermosProposta`): no detalhe da proposta, no painel da Esteira e em Processos (equipe, com a taxa de administração, exceto Processos) e no portal (locatário, sem a taxa).
Propostas de locação (gestor): formulário com locatário, imóvel e condições negociadas (corretor responsável, valor, garantia, posse, prazo, vencimento, rescisão, negociação específica, outros combinados, taxa); fila "Correções pedidas pelo locatário" no topo; "Editar"/"Corrigir" na linha e no detalhe enquanto não validou. Home: pendência "correção pedida" para Admin e para o corretor dono.

### Proposta de venda (corretor, ADM, proponente) — RF21, PRD §5.5
Status em `propostas_venda.status`:
```
nova_proposta (corretor/adm/gestao) ─> aguardando_cliente
aguardando_cliente ──(proponente: telefone + valor + descrição + assinatura)──> confirmada
                                                         └─ navegador gera o PDF → documento_path
aguardando_cliente / confirmada ──descartar (adm/gestao)──> descartada
aguardando_cliente com link vencido (7 dias) ─> expirada (calculado na leitura)
```
Ordem no portal ao assinar: envia `assinatura.png` → Edge Function confirma → gera o PDF → envia `documento.pdf` → RPC `registrar_documento_venda`. Se o PDF falhar, a proposta continua confirmada, só sem `documento_path`.
E-mails (Brevo, pela `proposta-venda`): criação → proponente; assinatura → `daniel@`, `gabriela@` (gabriela@ não tem login no Hub; é só caixa de e-mail).

### Gestão: suspender colaborador
Configurações → Usuários & Acessos → Suspender (confirmação) → o acesso cai na hora; a pessoa vê "acesso suspenso" e só tem o botão Sair. Excluir avisa que não tem volta e sugere Suspender.

### Marketing: atualizar a Home
Configurações → aba → criar/editar/desativar item → aparece na Home e na TV (agenda e eventos) na próxima leitura.

### Campanha Km 32 na Home (RF25, PRD §5.9) — 06/10
- **Onde:** Home, logo abaixo dos atalhos. Só para quem tem nível (gestao, adm, marketing, corretor, tvaccess); o "Sem nível" não vê o bloco.
- **Interação:** abas Venda | Locação. Sem filtro e sem navegação para outra tela nesta versão.
- **Conteúdo por aba:**
  - "Km N de 42";
  - a trilha com as paradas Out/Nov/Dez, o marcador "hoje" e o ponto do realizado;
  - 4 números (13/10): valor realizado de R$ meta (%), ticket médio, próxima parada (quanto falta, em quantos dias e por dia), e valor em proposta (propostas em análise com interação nos últimos 30 dias).
- **Rodapé:** "Negócios realizados no CRM desde 06/10/2026 · atualizado em dd/mm às hh:mm".
- **Estados:**
  - **carregando:** a trilha aparece vazia, sem números (sem "pulo" de layout);
  - **vazio (0 negócios):** "A largada foi dada em 06/10. Nenhum negócio realizado ainda." A trilha fica no Km 32 e o ticket mostra "—";
  - **erro:** o bloco mostra "Não foi possível carregar a campanha agora." sem quebrar a Home;
  - **atraso:** se a última leitura do CRM tiver mais de 1 dia, aviso "Dados do CRM de dd/mm";
  - **negócio sem valor:** "N negócios sem valor no CRM", contados no volume e fora do valor e do ticket;
  - **fora do período:** antes do início ou depois do fim, o bloco não aparece.

### Adm locação — carteira de locação (RF26, PRD §5.13) — no localhost, 07/10
Gestão → Dash ▸ Adm locação (`/dashboard/adm-locacao`) → manchete (administração recebida, ativos, inadimplência, novos × encerrados) → 8 capítulos (PRD §5.13). As listas mostram 8 linhas e abrem as demais em "Ver os outros".

Ao abrir, a página chama a função `carteira-locacao`, que lê o Imoview se a última leitura tem mais de 12 h; "Atualizar agora" força a leitura.

Estados:
- carregando;
- lendo o Imoview (aviso);
- falha na leitura (aviso compacto: "os números são da última leitura");
- vazio ("Nenhum contrato lido do Imoview ainda");
- saúde dos dados no rodapé.

Outros níveis não veem o item, e a rota redireciona para a Home.

### Estoque e busca de imóveis (RF27, PRD §5.14) — proposta, 08/10
**Painel** — Gestão → Dash ▸ Estoque (`/dashboard/estoque`):
- manchete + 6 capítulos;
- filtros (finalidade, situação, tipo, bairro, faixa de valor) na URL;
- a "lista de trabalho" dos desatualizados é paginada e ordenada do mais antigo;
- o código abre o imóvel no Imoview.

**Busca** — Gestão (depois o corretor) → Ferramentas ▸ Buscar imóveis (`/imoveis/buscar`):
1. Chips de filtro: finalidade, tipo, bairros, preço mín./máx., quartos/suítes/vagas mín., área mín., características. Ficam na URL, então a busca é compartilhável.
2. Resultado em blocos:
   - "Atendem a tudo" (N);
   - "Quase lá" (N), cada cartão com a etiqueta do motivo (ex.: "8% acima do teto", "1 suíte a menos", "1,4 km do bairro");
   - "O que mais restringe" quando há poucos resultados ("sem 4 suítes, seriam 12").
3. Cartão: foto, tipo, bairro, condomínio, valor, quartos/suítes/vagas, área, situação, captador (quando houver), "atualizado há N dias" com selo de desatualizado acima de 45 d, código.

**Estados:**
- carregando;
- sem resultado exato (mostra "quase lá" e o critério que mais restringe);
- nenhum resultado nem com margem (sugere tirar o filtro mais restritivo);
- estoque desatualizado há mais de 1 dia (aviso + "Atualizar agora" para a Gestão).

### Distratos (RF29, PRD §5.16) — proposta, 14/10
**ADM:**
1. Propostas ▸ Distratos ▸ "Novo distrato".
2. Busca o contrato ativo e confirma.
3. Recebe o link e escolhe: copiar, abrir no WhatsApp com mensagem pronta ou enviar por e-mail.
4. Acompanha o status na lista. O detalhe traz a pesquisa e o botão "Copiar motivo para o Imoview".

**Locatário (`/distrato/<token>`, pensado primeiro para celular):**
1. Procedimento: os itens do PDF e "Li e estou ciente".
2. Aviso:
   - imóvel e nome aparecem só para leitura;
   - informa data prevista, motivo, detalhe e contato. Se o motivo for "Alugou outro imóvel" ou "Comprou outro imóvel", responde "Com quem?" (Imovit · outra imobiliária · direto com o proprietário);
   - se faltarem menos de 30 dias, aparece o alerta de multa e ele confirma.
3. Pesquisa (opcional): NPS, notas por área, "alugaria de novo" e comentário. Pode "Pular e enviar".
4. Comprovante: data do aviso, fim dos 30 dias, próximos passos (agendar vistoria, documentos) e contato do administrativo.

**Estados:**
- Link vencido ou cancelado: "Este link expirou. Fale com o administrativo".
- Link já enviado: só o comprovante.
- Erro de envio: mantém o que foi preenchido e mostra "Tentar de novo".

### Onboarding de colaboradores (RF32, PRD §5.18) — aprovado, 19/10
**Gestão (Configurações ▸ Onboarding):**
1. "Novo colaborador" → recebe o link e escolhe copiar ou abrir no WhatsApp com mensagem pronta.
2. A lista mostra nome, equipe, status e o checklist x/10. "Dados recebidos" aparece em destaque.
3. **Ficha** (abre da lista):
   - os dados enviados, cada um com botão "Copiar", para criar o e-mail e o usuário no Imoview. O CPF aparece mascarado, com "mostrar";
   - **Aprovar**: campos "E-mail @imovit" e "Código no Imoview". Se o código ou o e-mail já forem de outra pessoa, mostra o nome dela e não aprova;
   - **Enviar acesso**: abre o WhatsApp com o e-mail @imovit, o link do Hub e "crie sua conta com este e-mail";
   - **Checklist** com 10 etapas. As automáticas aparecem com selo "automático". "Nível Corretor" tem o botão "Definir nível" quando o login existe. "Fila de repique" mostra a instrução: fluxo, nó "Calcular fila", lista `filaLocacao`/`filaVendas` e código a acrescentar.
4. Cancelar: some da lista ativa, mas fica em "Cancelados".

**Colaborador (`/onboarding/<token>`, pensado primeiro para celular):**
1. Boas-vindas da Imovit e um formulário único: nome completo, WhatsApp, CPF, CRECI (número + UF), equipe (Locação/Venda) e endereço (o CEP preenche rua, bairro e cidade).
2. Aceite de uso dos dados → "Enviar".
3. Tela final: "Recebemos seus dados. A Gestão vai criar seu e-mail e te chamar no WhatsApp."

**Estados:**
- Link vencido ou cancelado: "Este link expirou. Fale com a Gestão".
- Link já enviado: só a tela final.
- CPF ou CEP inválido: erro no campo, sem perder o resto.
- Erro de envio: mantém o preenchido e mostra "Tentar de novo".

### Alerta do lead do Severino (PRD §5.24, Fase 32) — proposta, 27/11 (revista: só WhatsApp)
Fora do Hub (n8n + WhatsApp; canal A = prestador do Severino ou B = número próprio de alertas na Cloud API, a decidir). Quem recebe é o corretor do atendimento e, no atraso, a gestão (Daniel e Gabriel Rosa). E-mail não: o Imoview já manda.

```
Lead fala com o Severino ──▶ wpp_entrada v4 ──▶ Imoview (lead novo ou atividade no atendimento)
                                   │
                                   ├─ corretor tem WhatsApp? ── sim ──▶ WhatsApp AGORA ao corretor (24 h, 7 dias)
                                   │                            └ não / sem corretor ──▶ WhatsApp à gestão com o motivo
                                   └─ alerta_lead_severino: já há entrada aberta deste atendimento?
                                         ├─ não ──▶ linha nova (novo ou retorno), prazos contam de agora
                                         └─ sim ──▶ só atualiza; prazos não recomeçam

Vigia (a cada 5 min) ──▶ alerta_lead_a_vigiar (conta só seg–sáb 9h–18h; feriado conta)
   ├─ venceu algo? não ──▶ nada
   └─ sim ──▶ Imoview: RetornarAtendimentos (datahora1Resposta, interações)
         ├─ respondeu / encerrado ──▶ fecha a linha, sem mensagem
         ├─ 30 min úteis, sem resposta ──▶ WhatsApp de lembrete ao corretor (1× por entrada)
         ├─ 2 h úteis, sem resposta ──▶ WhatsApp à gestão: Daniel + Gabriel Rosa (1× por entrada)
         ├─ 5 dias úteis ──▶ fecha a linha
         └─ [repique] DESLIGADO (desenhado, não transfere)
```

| Mensagem (template) | Para quem | Quando | Conteúdo |
|---|---|---|---|
| `imovit_alerta_lead` (lead novo / voltou) | corretor do atendimento | na hora, qualquer horário | nome, telefone, trecho da mensagem, finalidade, código do atendimento, "a gestão é avisada com 2 h úteis" |
| o mesmo, para a gestão | gestão | na hora, se não há corretor ou WhatsApp | o mesmo + o motivo |
| `imovit_lembrete_30` | corretor atual | 30 min úteis sem resposta | lead, atendimento, tempo útil passado |
| `imovit_gestao_2h` | gestão | 2 h úteis sem resposta | lead, atendimento, corretor, entrada, tempo útil passado |

Lead que voltou: conta como resposta só a interação manual do corretor depois da nova entrada.
Estados: WhatsApp falhou → o lead segue no Imoview, a falha fica na linha (`*_erro`) e o "Alerta n8n · erro" avisa; Imoview fora no vigia → tenta na rodada seguinte (5 min), sem mensagem falsa; corretor responde ao número do alerta → ninguém lê (o texto avisa; na opção A cairia no Severino, ver Fase 32).

## 4. Estados de tela
| Tela | Vazio | Carregando | Erro | Sem permissão |
|---|---|---|---|---|
| Rotas protegidas | — | `ProtectedRoute` segura a tela até o perfil chegar | — | Redireciona para a Home; suspenso vê aviso próprio |
| Home / agenda | Mensagens vazias por bloco (`.empty`) | ⚠ conferir | ⚠ conferir | — |
| TV (KPIs) | "Sem plantão escalado hoje"; sem meta → compara com o mês anterior | Mantém o último valor | Mantém o último valor | — |
| Portal | "Link inválido ou expirado" | Atualização silenciosa não troca a tela | ⚠ conferir | Só a própria proposta (RLS) |
| Dashboards | ⚠ conferir por gráfico | ⚠ conferir | ⚠ conferir | RLS devolve vazio para quem não é gestao/marketing |

⚠ Os estados vazio/erro de cada tela não foram auditados. Vale uma passada tela a tela antes do próximo sprint de UI.

## 5. Notificações e e-mails (Brevo, pela `esteira-locacao`, v4)
| Gatilho | Para quem | Conteúdo |
|---|---|---|
| `nova_proposta` | Locatário | "Sua proposta de locação está pronta para validar", com os termos (valor negociado, observações) |
| `editar_proposta` | Locatário | "Sua proposta foi corrigida: valide de novo", com os termos |
| `pedir_correcao` | Quem registrou (`criado_por`); sem dono: `gabriel@`, `daniele@` | "Locatário pediu correção", com o motivo |
| `validar_proposta` | `gabriel@`, `daniele@`, `administrativo@`, `administrativo3@` | "Nova esteira aberta", com os termos |
| `docs_enviados` (todos enviados) | `gabriel@`, `daniele@` | Documentos para revisar |
| `solicitar_ajustes` | Locatário | E-mail único com os documentos reprovados e os motivos |
| `decisao_adm` (todos aprovados) | Locatário + `gabriel@`, `daniele@` | Documentação aprovada / pronta para o Imoview |
| `sincronizar_imoview` | Locatário | Processo concluído |

Templates em `supabase/functions/esteira-locacao/emails.ts`.
