import { Link } from 'react-router-dom'
import { Icone } from './BlocosHome'
import TagPlantao from '../plantao/TagPlantao'
import { useEventosCalendario } from '../../hooks/useEventosCalendario'
import { somarDias } from '../../lib/paineis'

// "Meu dia" do corretor, v2 (docs/ux/meu-dia-corretor.md, revisão de 10/12):
// placar → Agir agora → Minha agenda. Só classes que o Hub já usa:
// .stat-card, .home-pendencia, .home-tudo-em-dia, .home-plantao, .home-agenda-item.

const TURNO = { manha: 'Manhã', tarde: 'Tarde', dia_inteiro: 'Dia inteiro' }
const DIA_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
const hora = (iso) => iso?.slice(11, 16) ?? ''

function rotuloDia(d, hoje) {
  const semana = DIA_SEMANA[new Date(`${d}T12:00:00`).getDay()]
  return <>{d === hoje ? 'Hoje' : semana} <span>{d.slice(8, 10)}/{d.slice(5, 7)}</span></>
}

// ---------------------------------------------------------------------------
// Placar: 3 cartões lado a lado (também no celular)
// ---------------------------------------------------------------------------

function Cartao({ bloco, n, rotulo, to }) {
  const valor = bloco.carregando ? '…' : bloco.erro ? '—' : n
  return (
    <Link to={to} className="stat-card" style={{ padding: 'var(--space-3)', textDecoration: 'none', color: 'inherit' }} title={bloco.erro ? 'Não consegui buscar agora. Recarregue em instantes.' : undefined}>
      <div className="stat-label" style={{ letterSpacing: '.04em' }}>{rotulo}</div>
      <div className="stat-value" style={n === 0 && !bloco.carregando && !bloco.erro ? { color: 'var(--grafite-soft)' } : undefined}>{valor}</div>
    </Link>
  )
}

export function Placar({ dados, corretor, carregandoCorretor }) {
  if (carregandoCorretor) return <div className="home-pendencias-carregando">Carregando…</div>
  if (!corretor) return <div className="home-pendencias-erro">Seu usuário não está ligado a um corretor do CRM. Avise a gestão.</div>
  const { leads, visitas, visitasSemana, propostas } = dados
  const abertas = (propostas.dados ?? []).filter((p) => p.aberta).length
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 'var(--space-2)' }}>
      <Cartao bloco={leads} n={leads.dados?.length ?? 0} rotulo="Leads qualificados" to="/kanban" />
      <Cartao bloco={visitas} n={visitasSemana.length} rotulo="Visitas · 7 dias" to="/kanban" />
      <Cartao bloco={propostas} n={abertas} rotulo="Propostas em aberto" to="/minhas-propostas" />
    </div>
  )
}

// ---------------------------------------------------------------------------
// Agir agora: até 3 itens, por urgência
// ---------------------------------------------------------------------------

export function AgirAgora({ dados, corretor, hoje }) {
  if (!corretor) return null
  const { leads, visitas, propostas } = dados
  if (leads.carregando || visitas.carregando || propostas.carregando) {
    return <div className="home-pendencias-carregando">Vendo o que precisa da sua atenção…</div>
  }

  const itens = []
  // 1. visitas de hoje
  for (const v of (visitas.dados ?? []).filter((x) => x.datahorainicio.slice(0, 10) === hoje)) {
    itens.push({ chave: `v-${v.codigo}`, tom: 'atencao', n: hora(v.datahorainicio), texto: `Visita hoje · ${v.resumoimovel || 'imóvel não informado'}${v.nomepessoa ? ` · ${v.nomepessoa}` : ''}`, to: '/kanban', acao: 'Kanban' })
  }
  // 2. propostas com correção pedida ou link vencendo em até 3 dias
  const limite = somarDias(hoje, 3)
  for (const p of (propostas.dados ?? []).filter((x) => x.aberta)) {
    const imovel = p.imovel_titulo || (p.codigo_imovel ? `imóvel ${p.codigo_imovel}` : 'proposta')
    if (p.status === 'correcao_solicitada') itens.push({ chave: `p-${p.id}`, tom: 'ruim', n: null, texto: `Correção pedida pelo cliente · ${imovel}`, to: '/minhas-propostas', acao: 'Ver' })
    else if (p.link_expira_em && p.link_expira_em.slice(0, 10) <= limite) itens.push({ chave: `p-${p.id}`, tom: 'ruim', n: null, texto: `Link vencendo em até 3 dias · ${imovel}`, to: '/minhas-propostas', acao: 'Ver' })
  }
  // 3. o lead qualificado parado há mais tempo
  const parado = (leads.dados ?? [])[0]
  if (parado?.dias_parado > 0) {
    itens.push({ chave: `l-${parado.codigo}`, tom: 'atencao', n: parado.dias_parado, texto: `${parado.dias_parado === 1 ? 'dia' : 'dias'} sem movimento · atendimento ${parado.codigo} (${parado.fase_label})`, to: '/kanban', acao: 'Kanban' })
  }

  const falhou = leads.erro || visitas.erro || propostas.erro
  if (!itens.length && falhou) return <div className="home-pendencias-erro">Não consegui ver as suas pendências agora. Recarregue em instantes.</div>
  if (!itens.length) {
    return (
      <div className="home-tudo-em-dia">
        <span aria-hidden="true">✓</span>
        <div><strong>Tudo em dia.</strong><div>Nada urgente agora.</div></div>
      </div>
    )
  }
  return (
    <ul className="home-pendencias">
      {itens.slice(0, 3).map((p) => (
        <li key={p.chave}>
          <Link to={p.to} className={`home-pendencia home-pendencia--${p.tom}`}>
            {p.n != null && <span className="home-pendencia-n" style={{ fontSize: typeof p.n === 'string' ? 'var(--text-sm)' : undefined }}>{p.n}</span>}
            <span className="home-pendencia-texto">{p.texto}</span>
            <span className="home-pendencia-acao">{p.acao} <Icone nome="seta" tamanho={14} /></span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

// ---------------------------------------------------------------------------
// Minha agenda: lista por dia (hoje + 6), com plantão, visitas, fotógrafo e equipe
// ---------------------------------------------------------------------------

const CLASSE_EVENTO = { reuniao: 'reuniao', aviso: 'aviso', 'data-comemorativa': 'data', fotografo: 'fotografo' }

export function MinhaAgenda({ dados, hoje }) {
  const { plantoes, visitasSemana, fim } = dados
  const { eventosPorDia } = useEventosCalendario(hoje, fim)
  const dias = Array.from({ length: 7 }, (_, i) => somarDias(hoje, i))

  const itensDoDia = (d) => [
    ...(plantoes.dados ?? []).filter((p) => p.data === d).map((p) => ({
      chave: `pl-${p.id}`, ordem: '00:00', conteudo: <><TagPlantao tipo={p.tipo ?? 'venda'} compacta /> Plantão · {TURNO[p.turno] ?? p.turno}</>,
    })),
    ...visitasSemana.filter((v) => v.datahorainicio.slice(0, 10) === d).map((v) => ({
      chave: `vi-${v.codigo}`, ordem: hora(v.datahorainicio), classe: 'reuniao',
      conteudo: <><span className="home-agenda-hora">{hora(v.datahorainicio)}</span> <span className="home-agenda-titulo">Visita · {v.resumoimovel || 'imóvel não informado'}</span></>,
    })),
    ...(eventosPorDia[d] ?? []).map((e) => {
      const h = e.tipo === 'reuniao' ? e.hora?.slice(11, 16) : e.tipo === 'fotografo' ? e.sub : null
      return {
        chave: `ev-${e.tipo}-${e.id}`, ordem: h || '99', classe: CLASSE_EVENTO[e.tipo] ?? 'aviso',
        conteudo: <>{h && <span className="home-agenda-hora">{h}</span>} <span className="home-agenda-titulo">{e.titulo.replace(/^📷\s*/, '')}</span></>,
      }
    }),
  ].sort((a, b) => a.ordem.localeCompare(b.ordem))

  const carregando = plantoes.carregando || dados.visitas.carregando
  const comAlgo = dias.filter((d) => d === hoje || itensDoDia(d).length > 0)

  return (
    <div>
      {(plantoes.erro || dados.visitas.erro) && (
        <div className="home-pendencias-erro" style={{ marginBottom: 'var(--space-2)' }}>Parte da agenda não carregou (plantões ou visitas). Recarregue em instantes.</div>
      )}
      <ul className="home-plantao">
        {comAlgo.map((d) => {
          const itens = itensDoDia(d)
          return (
            <li key={d} className={d === hoje ? 'is-hoje' : undefined}>
              <span className="home-plantao-dia">{rotuloDia(d, hoje)}</span>
              <span style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
                {itens.length === 0 && <span className="is-muted">{carregando ? 'Carregando…' : 'Livre'}</span>}
                {itens.map((it) => (
                  <span key={it.chave} className={it.classe ? `home-agenda-item home-agenda-item--${it.classe}` : undefined}>{it.conteudo}</span>
                ))}
              </span>
            </li>
          )
        })}
      </ul>
      <Link to="/agenda" className="home-link-mais">Agenda completa <Icone nome="seta" tamanho={14} /></Link>
    </div>
  )
}
