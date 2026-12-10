import { Link } from 'react-router-dom'
import { Icone } from './BlocosHome'
import TagPlantao from '../plantao/TagPlantao'
import { useLeadsQualificados, useMeusPlantoes, useMinhasPropostas, useMinhasVisitas } from '../../hooks/useMeuDia'

// Blocos do "Meu dia" do corretor (docs/ux/meu-dia-corretor.md). Só classes
// que a Home já usa: .home-pendencia, .home-plantao, .home-pendencias-*.

const TURNO = { manha: 'Manhã', tarde: 'Tarde', dia_inteiro: 'Dia inteiro' }
const DIA_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
const plural = (n, um, varios) => (n === 1 ? um : varios)

function diaCurto(iso, hoje) {
  const d = iso.slice(0, 10)
  const semana = DIA_SEMANA[new Date(`${d}T12:00:00`).getDay()]
  return `${d === hoje ? 'Hoje' : semana} ${d.slice(8, 10)}/${d.slice(5, 7)}`
}

/** Uma linha-contador. Com erro, não mostra número (0 falso seria pior que nada). */
function Contador({ bloco, n, um, varios, to, acao }) {
  if (bloco.carregando) return <li className="home-pendencias-carregando">Carregando…</li>
  if (bloco.erro) return <li className="home-pendencias-erro">Não consegui buscar {varios} agora. Recarregue em instantes.</li>
  return (
    <li>
      <Link to={to} className={`home-pendencia${n > 0 ? ' home-pendencia--atencao' : ''}`}>
        <span className={`home-pendencia-n${n === 0 ? ' is-muted' : ''}`}>{n}</span>
        <span className="home-pendencia-texto">{plural(n, um, varios)}</span>
        <span className="home-pendencia-acao">{acao} <Icone nome="seta" tamanho={14} /></span>
      </Link>
    </li>
  )
}

/** Bloco 1: leads qualificados, visitas agendadas (3 próximas) e propostas em aberto. */
export function MeusAtendimentos({ corretor, carregandoCorretor, perfil, hoje }) {
  const leads = useLeadsQualificados(corretor)
  const visitas = useMinhasVisitas(corretor)
  const propostas = useMinhasPropostas(perfil)

  if (carregandoCorretor) return <div className="home-pendencias-carregando">Carregando…</div>
  if (!corretor) {
    return <div className="home-pendencias-erro">Seu usuário não está ligado a um corretor do CRM. Avise a gestão.</div>
  }

  const abertas = (propostas.dados ?? []).filter((p) => p.aberta).length
  const proximas = (visitas.dados ?? []).slice(0, 3)

  return (
    <>
      <ul className="home-pendencias">
        <Contador bloco={leads} n={leads.dados ?? 0} um="lead qualificado em atendimento" varios="leads qualificados em atendimento" to="/kanban" acao="Kanban" />
        <Contador bloco={visitas} n={visitas.dados?.length ?? 0} um="visita agendada" varios="visitas agendadas" to="/kanban" acao="Kanban" />
        <Contador bloco={propostas} n={abertas} um="proposta em aberto" varios="propostas em aberto" to="/minhas-propostas" acao="Ver" />
      </ul>
      {proximas.length > 0 && (
        <ul className="home-plantao" style={{ marginTop: 'var(--space-3)' }} aria-label="Próximas visitas">
          {proximas.map((v) => (
            <li key={v.codigo} className={v.datahorainicio.slice(0, 10) === hoje ? 'is-hoje' : undefined}>
              <span className="home-plantao-dia">{diaCurto(v.datahorainicio, hoje)} <span>{v.datahorainicio.slice(11, 16)}</span></span>
              <span className="home-plantao-nomes">
                <span>{v.resumoimovel || 'Imóvel não informado'}{v.nomepessoa && <span className="is-muted"> · {v.nomepessoa}</span>}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

/** Bloco 2 (parte 1): os plantões dele nos próximos 7 dias. */
export function MeusPlantoes({ corretor, hoje }) {
  const plantoes = useMeusPlantoes(corretor)
  if (!corretor || plantoes.carregando) return <p className="is-muted home-vazio">Carregando o plantão…</p>
  if (plantoes.erro) return <div className="home-pendencias-erro">Não consegui buscar os seus plantões agora. Recarregue em instantes.</div>
  if (!plantoes.dados.length) return <p className="is-muted home-vazio">Nenhum plantão seu nesta semana.</p>
  return (
    <ul className="home-plantao">
      {plantoes.dados.map((p) => (
        <li key={p.id} className={p.data === hoje ? 'is-hoje' : undefined}>
          <span className="home-plantao-dia">{diaCurto(p.data, hoje)}</span>
          <span className="home-plantao-nomes">
            <TagPlantao tipo={p.tipo ?? 'venda'} compacta /> <span>{TURNO[p.turno] ?? p.turno}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}
