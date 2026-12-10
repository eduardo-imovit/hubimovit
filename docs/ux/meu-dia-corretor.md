# Meu dia — entrada do corretor (spec de UX)

> ## ▶ v2 — revisão do preview (10/12, Eduardo) · **vale sobre a v1 abaixo**
> Preview `ced25ed` na `teste`: "leads e atendimentos empilhados, sem importância; plantão solto ao lado, sem sentido".
>
> **Bloco 1 — Meus atendimentos (com hierarquia)**
> 1. **Placar** no topo: 3 `.stat-card` lado a lado (também no celular, compactos): **Leads qualificados · Visitas (próx. 7 dias) · Propostas em aberto**. Cada cartão é um link para a lista dele (mesmos destinos da v1). Zero em cinza, sem sumir.
> 2. **"Agir agora"** abaixo: até 3 linhas `.home-pendencia`, misturando os tipos, nesta ordem de urgência:
>    1. visita **hoje** (hora + imóvel);
>    2. proposta com **correção pedida** ou **link vencendo em até 3 dias**;
>    3. lead qualificado **há mais tempo sem contato** (dias sem contato).
>    Sem nada urgente: "Tudo em dia." (`.home-tudo-em-dia`). Sai a lista "Próximas visitas" deste bloco.
>
> **Bloco 2 — Minha agenda (um calendário só)**
> - Some o bloco "Meus plantões". Plantão, fotógrafo e **visitas** entram **dentro** da agenda como itens do dia.
> - Celular: **lista por dia** (não grade), **Hoje** destacado + próximos 6 dias. Cada dia: plantão dele (`TagPlantao` + turno), visitas dele (hora + imóvel), fotógrafo, compromissos da equipe. Dia sem nada: some (ou "Livre" se for hoje).
> - Desktop: a mesma lista, ao lado do bloco 1.
> - No fim: "Agenda completa →" `/agenda`.
>
> **Bloco 3 — Biblioteca Imovit:** sem mudança.
> **Ordem final:** placar → Agir agora → Minha agenda → Biblioteca → (busca, Km 32, avisos, como na v1).
> Mesmas regras: só componentes existentes, cada bloco com carregando/erro próprios, nada de cor ou layout novo.

---

**Data:** 2026-12-10 · **Autor:** Eduardo · **Status:** rascunho para implementar na branch `teste` (preview `hubimovit-git-teste-imovit.vercel.app`), não vai para `main` sem OK.
**Base:** `docs/ux/inventario-navegacao.md` §6 (ordem definida pelo Eduardo em 10/12).

## Tarefa
O corretor abre o Hub no celular e, sem rolar muito nem tocar em nada, sabe **com quem falar hoje, onde precisa estar e o que está em aberto**.

## Onde
- Substitui a Home `/` **só para o papel `corretor`** (os outros papéis continuam com a Home atual nesta versão).
- Celular primeiro (≤ 480px): uma coluna, nesta ordem. Desktop: blocos 1 e 2 lado a lado, 3 embaixo.
- Só componentes que já existem: `.home-bloco`, `.home-bloco-titulo`, `.home-pendencia(--atencao|--ruim)`, `.home-agenda-item`, `.home-plantao`, `.badge`, `.btn`. Nada de cor ou layout novo.

## Blocos (ordem do Eduardo)

### 1. Meus atendimentos
Três linhas-contador no formato de `.home-pendencia` (número grande + texto + ação), cada uma abre a lista:

| Linha | Regra | Fonte (a confirmar pelo Asimov) | Toque leva a |
|---|---|---|---|
| **N leads qualificados em atendimento** | atendimentos dele, em aberto, na fase "Lead qualificado" ou depois, sem negócio fechado | `atendimentos` (fase 7 em `src/lib/atendimentos.js`; RLS já filtra o corretor) | Kanban filtrado nos dele, a partir de qualificado |
| **N visitas agendadas** | atividades dele com `nometipo = 'Visita'`, `realizada = false`, `datahorainicio` ≥ hoje; mostrar as 3 próximas com dia/hora e imóvel (`resumoimovel`) | `atividades` | lista expandida no próprio bloco |
| **N propostas em aberto** | propostas de locação e venda criadas por ele que não foram finalizadas nem descartadas | `propostas` / vendas (**exige liberar leitura ao corretor**, ver abaixo) | lista das propostas dele (leitura) |

Linha com 0 não some: mostra "0" em cinza, para ele confiar que o número foi conferido.

### 2. Minha agenda
- **Hoje** em destaque, depois os próximos 6 dias, numa lista só por dia:
  - meus plantões (só os dele, com turno), com `TagPlantao`;
  - agenda do fotógrafo (todos os agendamentos, porque o corretor marca fotos do imóvel dele);
  - eventos do calendário da equipe que já aparecem na Home.
- Link "Agenda completa →" para `/agenda`.
- Tarefas agendadas: **fora desta versão**.

### 3. Biblioteca Imovit
Um bloco com os itens do dia a dia, sem duplicar:
- **Mandar para o cliente:** meu link de captação (copiar), links de cadastro (copiar), materiais para clientes (abrir).
- **Consultar:** Guia do processo de locação, manuais e links úteis (os da Biblioteca de links que já existe em Configurações).
- Botão "copiar" com feedback "Link copiado." (padrão do Distratos).

## Fica de fora da página (por enquanto)
- Busca da Home, trilha Km 32, banners, avisos: **decidir depois** se entram abaixo da Biblioteca (pergunta aberta 1).
- Demanda: sessão nova, fica junto do Estoque (área "Imóveis"); **não** entra no Meu dia.

## Estados
- **Carregando:** cada bloco com o próprio "Carregando…" (um bloco lento não trava os outros).
- **Erro:** "Não consegui buscar os seus atendimentos agora. Recarregue em instantes." Nunca mostrar 0 quando a consulta falhou.
- **Corretor sem código no CRM** (`useMeuCorretor` sem resultado): aviso "Seu usuário não está ligado a um corretor do CRM. Avise a gestão." no bloco 1.
- **Vazio:** "Nenhuma visita agendada nos próximos dias." / "Nenhum plantão seu nesta semana."

## Acesso (muda)
- Corretor passa a **ler** as propostas que ele criou (locação e venda). Decidir, aprovar e descartar continuam só G/A. A RLS do corretor já devolve só as dele (`03-app-flow.md` §2); o que muda é o `ACESSO` da tela de leitura.
- As pendências atuais do corretor que apontam para `/admin/propostas` e `/admin/esteiras` passam a apontar para essa lista.

## Como testar (preview)
Entrar como corretor (ou Gestão com "ver como" → corretor), no celular:
1. Sem rolar, dá para ver os três números do bloco 1?
2. Os números batem com o Kanban e com o Imoview do corretor?
3. Em até 2 toques: abrir a próxima visita, copiar o link de captação.

## Perguntas abertas
1. Busca, Km 32 e avisos entram abaixo da Biblioteca ou somem da entrada do corretor?
2. "Proposta em aberto" inclui as de venda já assinadas que aguardam processo?
3. Agenda do fotógrafo: toda a agenda ou só os imóveis dele?
