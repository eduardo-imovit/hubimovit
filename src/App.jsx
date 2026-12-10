import { BrowserRouter, Navigate, Routes, Route, useLocation } from 'react-router-dom'
import ProtectedRoute from './components/layout/ProtectedRoute'
import NavbarTV from './components/layout/NavbarTV'
import Login from './pages/Login'
import RedefinirSenha from './pages/RedefinirSenha'
import Home from './pages/Home'
import Agenda from './pages/Agenda'
import TVDisplay from './pages/TVDisplay'
import SpotifyCallback from './pages/SpotifyCallback'
import Kanban from './pages/Kanban'
import DadosAtendimento from './pages/DadosAtendimento'
import RelatorioAtividades from './pages/RelatorioAtividades'
import PainelGestao from './pages/PainelGestao'
import PainelComercial from './pages/PainelComercial'
import PainelPerformance from './pages/PainelPerformance'
import PainelAdmLocacao from './pages/PainelAdmLocacao'
import SaudeImovit from './pages/SaudeImovit'
import EstoqueBusca from './pages/EstoqueBusca'
import Configuracoes from './pages/Configuracoes'
import Propostas from './pages/admin/Propostas'
import Vendas from './pages/admin/Vendas'
import PropostasInicio from './pages/PropostasInicio'
import Captacoes from './pages/admin/Captacoes'
import FeedbackVisita from './pages/FeedbackVisita'
import CaptacaoPublica from './pages/publico/CaptacaoPublica'
import CadastroLocador from './pages/publico/CadastroLocador'
import CadastroLocadorPJ from './pages/publico/CadastroLocadorPJ'
import Cadastros from './pages/publico/Cadastros'
import CadastrosLinks from './pages/CadastrosLinks'
import MinhasPropostas from './pages/MinhasPropostas'
import ApresentacaoImovit from './pages/publico/ApresentacaoImovit'
import MateriaisClientes from './pages/MateriaisClientes'
import Esteiras from './pages/admin/Esteiras'
import Processos from './pages/admin/Processos'
import CadastrosAdmin from './pages/admin/Cadastros'
import Distratos from './pages/admin/Distratos'
import ProcessoLocacao from './pages/admin/ProcessoLocacao'
import DistratoPublico from './pages/publico/DistratoPublico'
import OnboardingPublico from './pages/publico/OnboardingPublico'
import PortalLogin from './pages/portal/PortalLogin'
import PortalStatus from './pages/portal/PortalStatus'
import PortalVendaLogin from './pages/portal/PortalVendaLogin'
import PortalVenda from './pages/portal/PortalVenda'
import Perfil from './pages/Perfil'
import Ajuda from './pages/Ajuda'
import BlogRevisar from './pages/BlogRevisar'
import { ACESSO } from './lib/acessos'

/** Redireciona mantendo os filtros da URL (links de recorte antigos continuam valendo). */
function Redirecionar({ para }) {
  const { search } = useLocation()
  return <Navigate to={`${para}${search}`} replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/redefinir-senha" element={<RedefinirSenha />} />
        <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
        <Route path="/agenda" element={<ProtectedRoute><Agenda /></ProtectedRoute>} />
        <Route path="/tv-display" element={<ProtectedRoute papeis={ACESSO.tv} navbar={<NavbarTV />} semPadding semScroll><TVDisplay /></ProtectedRoute>} />
        <Route path="/spotify-callback" element={<ProtectedRoute papeis={ACESSO.spotify}><SpotifyCallback /></ProtectedRoute>} />
        <Route path="/kanban" element={<ProtectedRoute papeis={ACESSO.kanban}><Kanban /></ProtectedRoute>} />
        <Route path="/kanban/dados" element={<ProtectedRoute papeis={ACESSO.dadosAtendimento}><DadosAtendimento /></ProtectedRoute>} />
        <Route path="/kanban/atividades" element={<ProtectedRoute papeis={ACESSO.kanban}><RelatorioAtividades /></ProtectedRoute>} />
        <Route path="/dashboard/saude" element={<ProtectedRoute papeis={ACESSO.saude}><SaudeImovit /></ProtectedRoute>} />
        <Route path="/dashboard/comercial" element={<ProtectedRoute papeis={ACESSO.dashComercial}><PainelComercial /></ProtectedRoute>} />
        <Route path="/dashboard/gestao" element={<ProtectedRoute papeis={ACESSO.dash}><PainelGestao /></ProtectedRoute>} />
        <Route path="/dashboard/performance" element={<ProtectedRoute papeis={ACESSO.dashPerformance}><PainelPerformance /></ProtectedRoute>} />
        <Route path="/dashboard/estoque" element={<ProtectedRoute papeis={ACESSO.dashEstoque}><EstoqueBusca /></ProtectedRoute>} />
        <Route path="/dashboard/adm-locacao" element={<ProtectedRoute papeis={ACESSO.dashAdmLocacao}><PainelAdmLocacao /></ProtectedRoute>} />
        {/* endereços antigos do Dash: redirecionam para os painéis novos */}
        <Route path="/dashboard" element={<Redirecionar para="/dashboard/gestao" />} />
        <Route path="/dashboard/performance-v2" element={<Redirecionar para="/dashboard/performance" />} />
        <Route path="/dashboard/campanhas" element={<Redirecionar para="/dashboard/performance" />} />
        <Route path="/dashboard/*" element={<Redirecionar para="/dashboard/gestao" />} />
        <Route path="/configuracoes" element={<ProtectedRoute papeis={ACESSO.configuracoes}><Configuracoes /></ProtectedRoute>} />
        <Route path="/admin/propostas" element={<ProtectedRoute papeis={ACESSO.esteira}><Propostas /></ProtectedRoute>} />
        <Route path="/minhas-propostas" element={<ProtectedRoute papeis={ACESSO.minhasPropostas}><MinhasPropostas /></ProtectedRoute>} />
        <Route path="/propostas" element={<ProtectedRoute papeis={ACESSO.propostas}><PropostasInicio /></ProtectedRoute>} />
        <Route path="/admin/vendas" element={<ProtectedRoute papeis={ACESSO.vendas}><Vendas key="propostas" modo="propostas" /></ProtectedRoute>} />
        <Route path="/admin/vendas/processos" element={<ProtectedRoute papeis={ACESSO.vendas}><Vendas key="processos" modo="processos" /></ProtectedRoute>} />
        <Route path="/admin/esteiras" element={<ProtectedRoute papeis={ACESSO.esteira}><Esteiras /></ProtectedRoute>} />
        <Route path="/admin/processos" element={<ProtectedRoute papeis={ACESSO.esteira}><Processos /></ProtectedRoute>} />
        <Route path="/admin/cadastros" element={<ProtectedRoute papeis={ACESSO.esteira}><CadastrosAdmin /></ProtectedRoute>} />
        <Route path="/admin/cadastros-locador" element={<Redirecionar para="/admin/cadastros" />} />
        <Route path="/admin/distratos" element={<ProtectedRoute papeis={ACESSO.distratos}><Distratos /></ProtectedRoute>} />
        <Route path="/admin/processo-locacao" element={<ProtectedRoute papeis={ACESSO.processoLocacao}><ProcessoLocacao /></ProtectedRoute>} />
        <Route path="/captacoes" element={<ProtectedRoute papeis={ACESSO.formularios}><Captacoes /></ProtectedRoute>} />
        <Route path="/feedback-visita" element={<ProtectedRoute papeis={ACESSO.formularios}><FeedbackVisita /></ProtectedRoute>} />
        <Route path="/materiais" element={<ProtectedRoute papeis={ACESSO.formularios}><MateriaisClientes /></ProtectedRoute>} />
        <Route path="/perfil" element={<ProtectedRoute><Perfil /></ProtectedRoute>} />
        <Route path="/ajuda" element={<ProtectedRoute><Ajuda /></ProtectedRoute>} />
        <Route path="/blog/revisar" element={<ProtectedRoute papeis={ACESSO.blog}><BlogRevisar /></ProtectedRoute>} />
        {/* público (proprietário, sem login): link fixo de captação do corretor (código aleatório) */}
        <Route path="/captacao" element={<CaptacaoPublica />} />
        <Route path="/captacao/:token" element={<CaptacaoPublica />} />
        {/* público (sem login): central de cadastros + links diretos por tipo */}
        <Route path="/cadastros" element={<Cadastros />} />
        <Route path="/cadastro/locador-pf" element={<CadastroLocador />} />
        <Route path="/cadastro/locador-pj" element={<CadastroLocadorPJ />} />
        <Route path="/cadastro-locador" element={<Redirecionar para="/cadastro/locador-pf" />} />
        {/* público (locatário, sem login): aviso de desocupação pelo link do contrato (RF29) */}
        <Route path="/distrato/:token" element={<DistratoPublico />} />
        {/* público (colaborador novo, sem login): dados para o onboarding (RF32) */}
        <Route path="/onboarding/:token" element={<OnboardingPublico />} />
        <Route path="/ferramentas/cadastros" element={<ProtectedRoute papeis={ACESSO.formularios}><CadastrosLinks /></ProtectedRoute>} />
        {/* público (leads): Apresentação Imovit, personalizada pelo código do corretor */}
        <Route path="/apresentacao" element={<ApresentacaoImovit />} />
        <Route path="/apresentacao/:token" element={<ApresentacaoImovit />} />
        <Route path="/portal/entrar" element={<PortalLogin />} />
        <Route path="/portal" element={<PortalStatus />} />
        <Route path="/venda/entrar" element={<PortalVendaLogin />} />
        <Route path="/venda" element={<PortalVenda />} />
      </Routes>
    </BrowserRouter>
  )
}
