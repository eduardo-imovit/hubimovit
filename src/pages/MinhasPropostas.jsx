import { useState } from 'react'
import { usePerfil } from '../hooks/usePerfil'
import { useMinhasPropostas } from '../hooks/useMeuDia'
import { StatusBadge } from '../components/esteira/StatusBadge'
import { formatarPrazo } from '../lib/esteiraLabels'

// Rótulos da venda: os mesmos de Vendas.jsx (a locação usa o StatusBadge da esteira).
const LABEL_VENDA = {
  aguardando_cliente: { texto: 'Aguardando proponente', variante: 'warning' },
  confirmada: { texto: 'Assinada', variante: 'success' },
  descartada: { texto: 'Descartada', variante: 'gray' },
  expirada: { texto: 'Prazo expirado', variante: 'danger' },
}

function Status({ p }) {
  if (p.finalidade === 'Locação') return <StatusBadge status={p.status} />
  const l = LABEL_VENDA[p.status] ?? { texto: p.status, variante: 'gray' }
  return <span className={`badge badge-${l.variante}`}>{l.texto}</span>
}

const dataBR = (iso) => (iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : '—')

/**
 * Minhas propostas (docs/ux/meu-dia-corretor.md): o corretor LÊ as propostas
 * de locação e venda que ele criou. Decidir, aprovar e descartar continuam
 * com Gestão/ADM. A RLS devolve ao corretor só as dele.
 */
export default function MinhasPropostas() {
  const { perfil } = usePerfil()
  const propostas = useMinhasPropostas(perfil)
  const [verTodas, setVerTodas] = useState(false)
  const lista = (propostas.dados ?? []).filter((p) => verTodas || p.aberta)
  const fechadas = (propostas.dados ?? []).filter((p) => !p.aberta).length

  return (
    <div>
      <header className="page-header">
        <div>
          <div className="page-eyebrow">Atendimento</div>
          <div className="page-title">Minhas propostas</div>
          <div className="page-sub">As propostas de locação e venda que você criou. Para mudar algo, fale com o ADM.</div>
        </div>
      </header>

      {perfil?.role !== 'corretor' && (
        <div className="empty">
          <div className="empty-title">Página do corretor</div>
          <div className="empty-sub">Use "Ver o Hub como" na Home e escolha um corretor para ver as propostas dele.</div>
        </div>
      )}

      {propostas.carregando && <div className="hub-loading">Carregando…</div>}
      {propostas.erro && <div className="hub-error">Não consegui buscar as suas propostas agora. Recarregue em instantes.</div>}

      {propostas.dados && (
        <>
          {lista.length === 0 && (
            <div className="empty">
              <div className="empty-title">{verTodas ? 'Nenhuma proposta criada por você' : 'Nenhuma proposta em aberto'}</div>
              <div className="empty-sub">As propostas que você criar aparecem aqui até o fim do processo.</div>
            </div>
          )}

          {lista.length > 0 && (
            <div style={{ overflowX: 'auto', marginBottom: 'var(--space-4)' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Tipo</th>
                    <th>Cliente</th>
                    <th>Imóvel</th>
                    <th>Status</th>
                    <th>Prazo</th>
                    <th>Criada em</th>
                  </tr>
                </thead>
                <tbody>
                  {lista.map((p) => {
                    const prazo = p.aberta ? formatarPrazo(p.link_expira_em, p.status) : null
                    return (
                      <tr key={`${p.finalidade}-${p.id}`}>
                        <td>{p.finalidade}</td>
                        <td>{p.nome_cliente || '—'}</td>
                        <td>{p.imovel_titulo || (p.codigo_imovel ? `Imóvel ${p.codigo_imovel}` : '—')}</td>
                        <td><Status p={p} /></td>
                        <td>{prazo ? <span className={`esteira-prazo ${prazo.urgente ? 'is-urgente' : 'is-ok'}`}>{prazo.texto}</span> : '—'}</td>
                        <td>{dataBR(p.timestamp_criacao)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}

          {fechadas > 0 && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setVerTodas((v) => !v)}>
              {verTodas ? 'Mostrar só as em aberto' : `Mostrar também as ${fechadas} encerradas`}
            </button>
          )}
        </>
      )}
    </div>
  )
}
