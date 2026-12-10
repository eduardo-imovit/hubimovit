import { useMemo } from 'react'
import { Navigate } from 'react-router-dom'
import { useSession } from '../hooks/useSession'
import { usePerfil } from '../hooks/usePerfil'
import { pode } from '../lib/acessos'
import { useAvisos } from '../hooks/useAvisos'
import { useBibliotecaLinks } from '../hooks/useBibliotecaLinks'
import { usePendenciasHome } from '../hooks/usePendenciasHome'
import { useColaboradores } from '../hooks/useColaboradores'
import { definirVerComo } from '../lib/verComo'
import { formatarDataLonga, saudacao } from '../lib/dateUtils'
import { isoLocal } from '../lib/paineis'
import { ATALHOS, NIVEIS_PREVIA, paginasDoNivel } from '../lib/homeNiveis'
import { AgendaSemana, Atalhos, AvisosResumo, BuscaHome, FerramentasHub, HojeNoEscritorio, LinksUteis, Pendencias } from '../components/home/BlocosHome'
import { TrilhaKm32 } from '../components/home/TrilhaKm32'
import { MeusAtendimentos, MeusPlantoes } from '../components/home/MeuDia'
import { useMeuCorretor } from '../hooks/useMeuCorretor'

/**
 * Home: a porta de entrada de todo mundo (docs/01-prd.md §5.4). Responde "o que
 * eu faço agora?": busca, atalhos e pendências do nível de acesso, o plantão e
 * os compromissos de hoje, avisos e links. Nada aqui é só para ler.
 */
export default function Home() {
  const { session } = useSession()
  const { perfil, carregando: carregandoPerfil } = usePerfil()
  const { avisos } = useAvisos()
  const { links } = useBibliotecaLinks()

  // "Ver como" (só Gestão) troca o nível no Hub inteiro: ver usePerfil/verComo
  const papelReal = perfil?.papelReal ?? perfil?.role
  const papel = perfil?.role
  const { colaboradores } = useColaboradores()
  const corretores = useMemo(
    () => (colaboradores ?? []).filter((c) => c.equipe === 'comercial' && c.ativo && c.email_oficial).sort((a, b) => a.nome_completo.localeCompare(b.nome_completo, 'pt-BR')),
    [colaboradores]
  )
  const valorPrevia = !perfil?.previa ? 'gestao' : perfil.previa.role === 'corretor' ? `corretor:${perfil.previa.email}` : perfil.previa.role
  function trocarPrevia(valor) {
    if (valor === 'gestao') return definirVerComo(null)
    if (valor.startsWith('corretor:')) {
      const c = corretores.find((x) => x.email_oficial === valor.slice('corretor:'.length))
      return c && definirVerComo({ role: 'corretor', nome: c.nome_completo, email: c.email_oficial })
    }
    return definirVerComo({ role: valor })
  }
  const { itens: pendencias, erro: erroPendencias } = usePendenciasHome(papel, perfil)
  const { corretor, carregando: carregandoCorretor } = useMeuCorretor()

  // Conta de acesso da TV: nunca fica na Home, vai direto pra tela de exibição.
  if (papelReal === 'tvaccess') return <Navigate to="/tv-display" replace />

  // Sessão autenticada sem linha em `perfis` = cliente externo da esteira de
  // locação (locatário/proprietário, logado via magic link) -- nunca deve
  // cair na Home interna, mesmo que a rota "/" não exija nenhum papel.
  if (session && !carregandoPerfil && !perfil) return <Navigate to="/portal" replace />

  const nome = perfil?.nome?.split(' ')[0] || session?.user?.email?.split('@')[0] || ''
  const primeiroNome = nome.charAt(0).toUpperCase() + nome.slice(1)
  const hoje = isoLocal()

  return (
    <div className="home">
      <header className="home-cabeca">
        <div>
          <div className="page-title">{saudacao()}, <em>{primeiroNome}.</em></div>
          <div className="page-sub">{formatarDataLonga()}</div>
        </div>
        {papelReal === 'gestao' && (
          <label className="home-previa">
            <span>Ver o Hub como</span>
            <select value={valorPrevia} onChange={(e) => trocarPrevia(e.target.value)}>
              {NIVEIS_PREVIA.filter((n) => n.valor !== 'corretor').map((n) => (
                <option key={n.valor} value={n.valor}>{n.valor === 'gestao' ? 'Gestão (eu)' : n.label}</option>
              ))}
              <optgroup label="Corretor">
                {corretores.map((c) => (
                  <option key={c.email_oficial} value={`corretor:${c.email_oficial}`}>{c.nome_completo}</option>
                ))}
              </optgroup>
            </select>
          </label>
        )}
      </header>


      {papel === 'corretor'
        ? <MeuDiaCorretor {...{ corretor, carregandoCorretor, perfil, hoje, pendencias, erroPendencias, links, avisos, papel }} />
        : <HomePadrao {...{ perfil, papel, hoje, pendencias, erroPendencias, links, avisos }} />}
    </div>
  )
}

/**
 * Meu dia: a entrada do corretor (docs/ux/meu-dia-corretor.md, 10/12). Só muda
 * a ordem e o recorte; os blocos são os da Home. Ordem do Eduardo:
 * 1 Meus atendimentos · 2 Minha agenda · 3 Biblioteca Imovit; depois busca,
 * Km 32 e avisos (pergunta aberta 1: ficam, abaixo da Biblioteca).
 */
function MeuDiaCorretor({ corretor, carregandoCorretor, perfil, hoje, pendencias, erroPendencias, links, avisos, papel }) {
  return (
    <>
      <div className="home-duas">
        <section className="home-bloco" aria-labelledby="home-atendimentos">
          <h2 id="home-atendimentos" className="home-bloco-titulo">Meus atendimentos</h2>
          <MeusAtendimentos corretor={corretor} carregandoCorretor={carregandoCorretor} perfil={perfil} hoje={hoje} />
          {pendencias?.length > 0 && (
            <div style={{ marginTop: 'var(--space-3)' }}>
              <Pendencias itens={pendencias} erro={erroPendencias} />
            </div>
          )}
        </section>
        <section className="home-bloco" aria-labelledby="home-meus-plantoes">
          <h2 id="home-meus-plantoes" className="home-bloco-titulo">Meus plantões</h2>
          <MeusPlantoes corretor={corretor} hoje={hoje} />
        </section>
      </div>

      <section className="home-bloco home-bloco--largo" aria-labelledby="home-agenda">
        <h2 id="home-agenda" className="home-bloco-titulo">Minha agenda</h2>
        <AgendaSemana hoje={hoje} />
      </section>

      <section className="home-bloco home-bloco--largo" id="links" aria-labelledby="home-links">
        <h2 id="home-links" className="home-bloco-titulo">Biblioteca Imovit</h2>
        <FerramentasHub />
        <LinksUteis links={links} />
      </section>

      <BuscaHome paginas={paginasDoNivel(papel)} links={links} />

      {pode(perfil, 'campanha') && <TrilhaKm32 />}

      <section className="home-bloco home-bloco--largo" aria-labelledby="home-avisos">
        <h2 id="home-avisos" className="home-bloco-titulo">Avisos</h2>
        <AvisosResumo avisos={avisos} />
      </section>
    </>
  )
}

/** Home dos outros níveis: igual a antes do Meu dia. */
function HomePadrao({ perfil, papel, hoje, pendencias, erroPendencias, links, avisos }) {
  return (
    <>
      <BuscaHome paginas={paginasDoNivel(papel)} links={links} />

      <Atalhos itens={ATALHOS[papel] ?? ATALHOS.user} />

      {pode(perfil, 'campanha') && <TrilhaKm32 />}

      <div className="home-duas">
        <section className="home-bloco" aria-labelledby="home-para-voce">
          <h2 id="home-para-voce" className="home-bloco-titulo">Para você hoje</h2>
          <Pendencias itens={pendencias} erro={erroPendencias} />
        </section>
        <section className="home-bloco" aria-labelledby="home-escritorio">
          <h2 id="home-escritorio" className="home-bloco-titulo">Plantão</h2>
          <HojeNoEscritorio hoje={hoje} />
        </section>
      </div>

      <section className="home-bloco home-bloco--largo" aria-labelledby="home-agenda">
        <h2 id="home-agenda" className="home-bloco-titulo">Agenda da semana</h2>
        <AgendaSemana hoje={hoje} />
      </section>

      <div className="home-duas">
        <section className="home-bloco" aria-labelledby="home-avisos">
          <h2 id="home-avisos" className="home-bloco-titulo">Avisos</h2>
          <AvisosResumo avisos={avisos} />
        </section>
        <section className="home-bloco" id="links" aria-labelledby="home-links">
          <h2 id="home-links" className="home-bloco-titulo">Ferramentas</h2>
          {pode(perfil, 'formularios') && <FerramentasHub />}
          <LinksUteis links={links} />
        </section>
      </div>
    </>
  )
}
