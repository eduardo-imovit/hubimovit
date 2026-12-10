import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { isoLocal, somarDias, STATUS_PROPOSTA_CONCLUIDA } from '../lib/paineis'

// "Meu dia" do corretor (docs/ux/meu-dia-corretor.md). Cada bloco busca sozinho:
// um bloco lento ou com erro não trava os outros.

// Fases do Hub a partir de "Lead qualificado", sem o negócio fechado (6):
// 7 Lead qualificado, 8 Agendamento (conta como 7), 4 Visita, 5 Proposta.
const FASES_QUALIFICADO = [7, 8, 4, 5]

// Mesmas regras de "aberta" do Painel Comercial (painelComercial.js, propostasNaMesa).
export const ABERTA_LOCACAO = (s) => !['rejeitada', 'expirada', 'descartada', ...STATUS_PROPOSTA_CONCLUIDA].includes(s)
export const ABERTA_VENDA = (s) => ['aguardando_cliente', 'confirmada'].includes(s)

async function dados(consulta) {
  const { data, error } = await consulta
  if (error) throw error
  return data ?? []
}

/**
 * Busca um bloco e devolve { dados, carregando, erro }. `chave` muda quando
 * a pessoa (ou o "Ver como") muda; `buscar` só roda com chave definida.
 */
function useBloco(chave, buscar) {
  const [estado, setEstado] = useState({ chave: null, dados: null, erro: null })
  useEffect(() => {
    if (!chave) return undefined
    let ativo = true
    buscar()
      .then((d) => ativo && setEstado({ chave, dados: d, erro: null }))
      .catch((e) => ativo && setEstado({ chave, dados: null, erro: e.message }))
    return () => { ativo = false }
    // `buscar` depende só da chave
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chave])
  const atual = estado.chave === chave
  return { dados: atual ? estado.dados : null, erro: atual ? estado.erro : null, carregando: !!chave && !atual }
}

/** Leads dele a partir de "Lead qualificado", ainda ativos (mesma base do Kanban). */
export function useLeadsQualificados(corretor) {
  const nome = corretor?.nome ?? null
  return useBloco(nome, async () => {
    const linhas = await dados(
      supabase
        .from('vw_atendimentos_base')
        .select('codigo, fase_label, dias_parado')
        .eq('corretor', nome)
        .eq('is_ativo', true)
        .in('fase', FASES_QUALIFICADO)
        .not('is_ruido', 'is', true)
        .not('is_interno', 'is', true)
    )
    // o mais parado primeiro: é o candidato do "Agir agora"
    return linhas.sort((a, b) => (b.dias_parado ?? 0) - (a.dias_parado ?? 0))
  })
}

/** Visitas dele ainda não realizadas, de hoje em diante (as mais próximas primeiro). */
export function useMinhasVisitas(corretor) {
  const nome = corretor?.nome ?? null
  return useBloco(nome, () =>
    dados(
      supabase
        .from('atividades')
        .select('codigo, datahorainicio, resumoimovel, nomepessoa')
        .ilike('nomeusuario', nome)
        .eq('nometipo', 'Visita')
        .eq('realizada', false)
        .gte('datahorainicio', `${isoLocal()}T00:00:00`)
        .order('datahorainicio', { ascending: true })
    )
  )
}

/**
 * Propostas (locação e venda) criadas por ele e ainda abertas. A RLS já
 * devolve ao corretor só as dele (pode_ver_proposta / pode_ver_proposta_venda);
 * o filtro por `criado_por` é para a Gestão em "Ver como", que lê todas.
 */
export function useMinhasPropostas(perfil) {
  const email = perfil?.role === 'corretor' ? perfil.email : null
  return useBloco(email, async () => {
    const id = perfil.previa
      ? (await dados(supabase.from('perfis').select('id').ilike('email', email).limit(1)))[0]?.id
      : perfil.id
    if (!id) return []
    const [locacao, venda] = await Promise.all([
      dados(supabase.from('propostas_locacao').select('id, status, imovel_titulo, codigo_imovel, nome_cliente, link_expira_em, timestamp_criacao, updated_at').eq('criado_por', id)),
      dados(supabase.from('propostas_venda').select('id, status, imovel_titulo, codigo_imovel, nome_cliente, link_expira_em, timestamp_criacao, atualizado_em').eq('criado_por', id)),
    ])
    const agora = new Date()
    return [
      ...locacao.map((p) => ({ ...p, finalidade: 'Locação', aberta: ABERTA_LOCACAO(p.status) })),
      // venda com prazo vencido e sem assinatura = expirada (mesma regra de Vendas.jsx)
      ...venda.map((p) => {
        const status = p.status === 'aguardando_cliente' && p.link_expira_em && new Date(p.link_expira_em) < agora ? 'expirada' : p.status
        return { ...p, status, updated_at: p.atualizado_em, finalidade: 'Venda', aberta: ABERTA_VENDA(status) }
      }),
    ].sort((a, b) => (b.timestamp_criacao ?? '').localeCompare(a.timestamp_criacao ?? ''))
  })
}

/** Plantões dele nos próximos 7 dias (plantao.corretor_id = código do corretor no CRM). */
export function useMeusPlantoes(corretor) {
  const codigo = corretor?.codigo ?? null
  const hoje = isoLocal()
  return useBloco(codigo, () =>
    dados(
      supabase
        .from('plantao')
        .select('id, data, turno, tipo, status')
        .eq('corretor_id', codigo)
        .gte('data', hoje)
        .lte('data', somarDias(hoje, 6))
        .neq('status', 'cancelado')
        .order('data', { ascending: true })
    )
  )
}

/** Os dados do Meu dia, buscados uma vez e repartidos entre os blocos. */
export function useDadosMeuDia(corretor, perfil, hoje) {
  const leads = useLeadsQualificados(corretor)
  const visitas = useMinhasVisitas(corretor)
  const propostas = useMinhasPropostas(perfil)
  const plantoes = useMeusPlantoes(corretor)
  const fim = somarDias(hoje, 6)
  const visitasSemana = (visitas.dados ?? []).filter((v) => v.datahorainicio.slice(0, 10) <= fim)
  return { leads, visitas, visitasSemana, propostas, plantoes, fim }
}
