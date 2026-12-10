import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { isoLocal, limitesMes, nomeMes, somarDias } from '../lib/paineis'
import { PROPOSTAS_ATIVAS } from '../lib/acessos'
import { ORDEM_TIPOS, TIPOS_PLANTAO, tipoDe } from '../lib/tiposPlantao'

// Status em que a proposta já saiu da esteira.
const ENCERRADAS = ['sincronizada', 'concluida', 'rejeitada', 'descartada', 'expirada']

async function dados(consulta) {
  const { data, error } = await consulta
  if (error) throw error
  return data ?? []
}

const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`

/** Posts do blog esperando revisão (RF35.3): Gestão e Marketing. Sem rascunho, nada. */
async function pendenciaBlog() {
  const { count, error } = await supabase.from('blog_posts').select('id', { count: 'exact', head: true }).eq('status', 'rascunho')
  if (error) throw error
  return count ? [{ tom: 'atencao', n: count, texto: plural(count, 'post do blog para revisar', 'posts do blog para revisar'), to: '/blog/revisar', acao: 'Revisar' }] : []
}

/** Pendências da Gestão: pedidos de nível, CRM parado e leads sem contato (via kpis_tv). */
async function pendenciasGestao(hoje) {
  const out = []
  const [pedidos, kpis] = await Promise.all([
    dados(supabase.from('solicitacoes_acesso').select('id').eq('status', 'pendente')),
    supabase.rpc('kpis_tv').then(({ data }) => data),
  ])
  if (pedidos.length) out.push({ tom: 'atencao', n: pedidos.length, texto: plural(pedidos.length, 'pedido de nível aguardando você', 'pedidos de nível aguardando você'), to: '/configuracoes?aba=usuarios', acao: 'Decidir' })
  if (kpis?.crm_atualizado_ate) {
    const [a, m, d] = kpis.crm_atualizado_ate.split('-').map(Number)
    const dias = Math.round((new Date(`${hoje}T12:00:00`) - new Date(a, m - 1, d, 12)) / 86400000)
    if (dias > 1) out.push({ tom: 'ruim', n: dias, texto: `O CRM está sem leads novos há ${dias} dias: os números podem estar incompletos`, to: '/dashboard/gestao', acao: 'Ver' })
  }
  const semContato = kpis?.operacao?.sem_contato
  if (semContato) out.push({ tom: 'atencao', n: semContato, texto: plural(semContato, 'lead ativo sem nenhum contato', 'leads ativos sem nenhum contato'), to: '/dashboard/gestao', acao: 'Ver quem' })
  out.push(...await pendenciaBlog())
  return out
}

/** Pendências do Admin: documentos esperando decisão e correções pedidas pelo locatário. */
async function pendenciasAdm() {
  if (!PROPOSTAS_ATIVAS) return []
  const propostas = await dados(supabase.from('propostas_locacao').select('id, status'))
  const abertas = propostas.filter((p) => !ENCERRADAS.includes(p.status))
  const out = []
  if (abertas.length) {
    const docs = await dados(supabase.from('documentos_enviados').select('id, proposta_id').eq('status', 'enviado').in('proposta_id', abertas.map((p) => p.id)))
    if (docs.length) out.push({ tom: 'atencao', n: docs.length, texto: plural(docs.length, 'documento esperando sua decisão', 'documentos esperando sua decisão'), to: '/admin/esteiras', acao: 'Revisar' })
  }
  const correcoes = abertas.filter((p) => p.status === 'correcao_solicitada').length
  if (correcoes) out.push({ tom: 'atencao', n: correcoes, texto: plural(correcoes, 'proposta com correção pedida pelo locatário', 'propostas com correção pedida pelo locatário'), to: '/admin/propostas', acao: 'Corrigir' })
  return out
}

/**
 * Pendências do Corretor: as propostas de locação dele (leitura em Minhas
 * propostas, 10/12; a RLS só devolve as dele) e os leads dele sem contato.
 * Na Gestão em "Ver como", filtra pelo perfil do corretor escolhido.
 */
async function pendenciasCorretor(perfil, hoje) {
  const email = perfil.email
  const out = []
  const idCorretor = perfil.previa
    ? (await dados(supabase.from('perfis').select('id').ilike('email', email).limit(1)))[0]?.id
    : perfil.id
  const propostas = idCorretor
    ? await dados(supabase.from('propostas_locacao').select('id, status, link_expira_em, updated_at').eq('criado_por', idCorretor))
    : []
  const abertas = propostas.filter((p) => !ENCERRADAS.includes(p.status))
  const correcoes = abertas.filter((p) => p.status === 'correcao_solicitada').length
  if (correcoes) out.push({ tom: 'ruim', n: correcoes, texto: plural(correcoes, 'locatário pediu correção na sua proposta', 'locatários pediram correção nas suas propostas'), to: '/minhas-propostas', acao: 'Ver' })
  const vencendo = abertas.filter((p) => p.link_expira_em && p.link_expira_em.slice(0, 10) <= somarDias(hoje, 3)).length
  if (vencendo) out.push({ tom: 'ruim', n: vencendo, texto: plural(vencendo, 'proposta com link vencendo em até 3 dias', 'propostas com link vencendo em até 3 dias'), to: '/minhas-propostas', acao: 'Ver' })
  const paradas = abertas.filter((p) => p.updated_at && p.updated_at.slice(0, 10) < somarDias(hoje, -7)).length
  if (paradas) out.push({ tom: 'atencao', n: paradas, texto: plural(paradas, 'proposta sua parada há mais de 7 dias', 'propostas suas paradas há mais de 7 dias'), to: '/minhas-propostas', acao: 'Ver' })

  // login ↔ corretor do CRM pelo e-mail oficial
  const [colab] = await dados(supabase.from('colaboradores_raw').select('nome_completo').ilike('email_oficial', email).limit(1))
  if (colab?.nome_completo) {
    const [ativos, semAtividade] = await Promise.all([
      dados(supabase.from('vw_atendimentos_base').select('codigo').eq('corretor', colab.nome_completo).eq('is_ativo', true)),
      dados(supabase.from('vw_tempo_resposta').select('codigo').eq('corretor', colab.nome_completo).eq('periodo_confiavel', true).eq('tem_atividade', false)),
    ])
    const codigos = new Set(ativos.map((a) => a.codigo))
    const semContato = semAtividade.filter((t) => codigos.has(t.codigo)).length
    if (semContato) out.push({ tom: 'atencao', n: semContato, texto: plural(semContato, 'lead seu sem nenhum contato registrado', 'leads seus sem nenhum contato registrado'), to: '/dashboard/comercial', acao: 'Ver' })
  }
  return out
}

/** Pendências do Marketing: orçamento do mês e dias sem plantão na próxima semana. */
async function pendenciasMarketing(hoje) {
  const out = []
  const mes = hoje.slice(0, 7)
  const [orcamentos, plantoes] = await Promise.all([
    dados(supabase.from('metas_campanhas').select('id').gte('periodo_inicio', limitesMes(mes).inicio).lte('periodo_inicio', limitesMes(mes).fim)),
    dados(supabase.from('plantao').select('data, tipo').gte('data', hoje).lte('data', somarDias(hoje, 6)).neq('status', 'cancelado')),
  ])
  if (!orcamentos.length) out.push({ tom: 'atencao', n: null, texto: `O orçamento de mídia de ${nomeMes(mes).split(' ')[0]} não está cadastrado`, to: '/dashboard/performance', acao: 'Ver' })
  // conta por plantão: um dia com vendas e sem locação ainda é um buraco na escala de locação
  const proximos7 = Array.from({ length: 7 }, (_, i) => somarDias(hoje, i))
  for (const tipo of ORDEM_TIPOS) {
    const comPlantao = new Set(plantoes.filter((p) => tipoDe(p) === tipo).map((p) => p.data))
    const semPlantao = proximos7.filter((d) => !comPlantao.has(d)).length
    const nome = TIPOS_PLANTAO[tipo].rotulo.toLowerCase()
    if (semPlantao) out.push({ tom: 'atencao', n: semPlantao, texto: plural(semPlantao, `dia sem plantão de ${nome} nos próximos 7 dias`, `dias sem plantão de ${nome} nos próximos 7 dias`), to: '/configuracoes?aba=plantao', acao: 'Importar escala' })
  }
  out.push(...await pendenciaBlog())
  return out
}

/** Sem nível: pedir acesso (se ainda não pediu). */
async function pendenciasSemNivel(perfilId) {
  const pedidos = await dados(supabase.from('solicitacoes_acesso').select('id').eq('perfil_id', perfilId).eq('status', 'pendente'))
  if (pedidos.length) return [{ tom: 'neutro', n: null, texto: 'Seu pedido de acesso está com a Gestão', to: '/perfil', acao: 'Ver' }]
  return [{ tom: 'atencao', n: null, texto: 'Você ainda não tem um nível de acesso: peça o seu', to: '/perfil', acao: 'Pedir' }]
}

/**
 * Pendências da Home para o nível `papel` (docs/01-prd.md §5.4). Cada item:
 * { tom, n, texto, to, acao }. Falhas de uma consulta não derrubam a Home:
 * o bloco só mostra o que conseguiu carregar.
 */
export function usePendenciasHome(papel, perfil) {
  const [itens, setItens] = useState(null)
  const [erro, setErro] = useState(null)

  useEffect(() => {
    if (!papel || !perfil) return
    let ativo = true
    const hoje = isoLocal()
    const carregar = {
      gestao: () => pendenciasGestao(hoje),
      adm: () => pendenciasAdm(),
      corretor: () => pendenciasCorretor(perfil, hoje),
      marketing: () => pendenciasMarketing(hoje),
      user: () => pendenciasSemNivel(perfil.id),
    }[papel]
    setItens(null)
    setErro(null)
    ;(carregar ? carregar() : Promise.resolve([]))
      .then((r) => ativo && setItens(r))
      .catch((e) => {
        if (!ativo) return
        setErro(e.message)
        setItens([])
      })
    return () => { ativo = false }
  }, [papel, perfil])

  return { itens, erro }
}
