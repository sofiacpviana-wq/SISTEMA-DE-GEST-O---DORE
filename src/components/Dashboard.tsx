import React, { useState } from 'react';
import { Solicitacao, PerfilUsuario } from '../types';
import { 
  Search, Plus, Layers, ClipboardCheck, DollarSign, Building, 
  MapPin, ChevronRight, User, ShieldCheck, AlertTriangle, Trash2, RefreshCw
} from 'lucide-react';

interface DashboardProps {
  solicitacoes: Solicitacao[];
  onSelect: (sol: Solicitacao) => void;
  onNovaSolicitacao: () => void;
  perfilUsuario: PerfilUsuario;
  onMudarPerfil: (perfil: PerfilUsuario) => void;
  onDelete: (id: string) => void;
  onUpdate?: (updated: Solicitacao) => void;
}

export default function Dashboard({ 
  solicitacoes, 
  onSelect, 
  onNovaSolicitacao, 
  perfilUsuario, 
  onMudarPerfil,
  onDelete,
  onUpdate
}: DashboardProps) {
  const [busca, setBusca] = useState('');
  const [filtroEtapa, setFiltroEtapa] = useState<string>('todos');
  const [filtroAtribuicao, setFiltroAtribuicao] = useState<'todos' | 'minhas'>('minhas');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmDevolverId, setConfirmDevolverId] = useState<string | null>(null);

  // Pre-calculate count stats
  const total = solicitacoes.length;
  const analise = solicitacoes.filter(s => s.etapaAtual === 'analise').length;
  const correcao = solicitacoes.filter(s => s.etapaAtual === 'correcao').length;
  const paf = solicitacoes.filter(s => s.etapaAtual === 'paf').length;
  const ordemInicio = solicitacoes.filter(s => s.etapaAtual === 'ordem_inicio').length;
  const execucao = solicitacoes.filter(s => s.etapaAtual === 'execucao').length;
  const cadastro = solicitacoes.filter(s => s.etapaAtual === 'cadastro').length;

  // Filter solicitations
  const solicitacoesFiltradas = solicitacoes.filter(s => {
    const correspondeBusca = 
      s.id.toLowerCase().includes(busca.toLowerCase()) ||
      s.nomeEscola.toLowerCase().includes(busca.toLowerCase()) ||
      s.municipio.toLowerCase().includes(busca.toLowerCase()) ||
      s.sre.toLowerCase().includes(busca.toLowerCase()) ||
      s.codesc.toLowerCase().includes(busca.toLowerCase()) ||
      s.tipo.toLowerCase().includes(busca.toLowerCase());

    const matchesEtapa = 
      filtroEtapa === 'todos' ||
      (filtroEtapa === 'cadastro_correcao' && (s.etapaAtual === 'cadastro' || s.etapaAtual === 'correcao')) ||
      (s.etapaAtual === filtroEtapa);

    if (!correspondeBusca || !matchesEtapa) return false;

    // Se o usuário logado for Analista DORE e estiver focado nas tarefas dele
    if (perfilUsuario === 'analista_dore' && filtroAtribuicao === 'minhas') {
      return s.etapaAtual === 'analise' && s.analistaAtribuido === 'Eng. André Silva';
    }

    return true;
  });

  // Profiles config
  const perfisConfig = [
    { 
      id: 'tecnico_infra' as PerfilUsuario, 
      label: 'Técnico de Infraestrutura SRE', 
      desc: 'Cadastra escolas, envia documentação oficial e corrige checklists recusados.',
      icon: Layers,
      colorClass: 'border-amber-200 bg-amber-50/70 text-amber-800'
    },
    { 
      id: 'gestor_dore' as PerfilUsuario, 
      label: 'Gestor Atendimento DORE', 
      desc: 'Recebe as análises das SREs, visualiza o cadastro e decide qual analista irá avaliar.',
      icon: User,
      colorClass: 'border-indigo-200 bg-indigo-50/70 text-indigo-800'
    },
    { 
      id: 'analista_dore' as PerfilUsuario, 
      label: 'Analista de Engenharia DORE', 
      desc: 'Avalia checklists documentais de engenharia, emite pareceres técnicos e aprova projetos.', 
      icon: ShieldCheck,
      colorClass: 'border-blue-200 bg-blue-50/70 text-blue-800'
    },
    { 
      id: 'gestor_paf' as PerfilUsuario, 
      label: 'Gestor Financeiro / PAF', 
      desc: 'Visualiza orçamentos aprovados de engenharia e homologa o Plano de Atendimento Financeiro.', 
      icon: DollarSign,
      colorClass: 'border-cyan-200 bg-cyan-50/70 text-cyan-800'
    },
    { 
      id: 'fiscal_obra' as PerfilUsuario, 
      label: 'Fiscalização de Obra', 
      desc: 'Acompanha obras presenciais, registra medições periódicas e gerencia aditivos técnicos.', 
      icon: Building,
      colorClass: 'border-emerald-200 bg-emerald-50/70 text-emerald-800'
    }
  ];

  return (
    <div className="space-y-6">

      {/* CARDS INDICATIVOS DE STATUS DA REDE ESTADUAL */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Total Geral</span>
          <span className="text-2xl font-semibold font-mono text-slate-800 mt-2">{total}</span>
          <span className="text-[10px] text-slate-500 mt-1">Demandas registradas</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest block">Análise Técnica DORE</span>
          <span className="text-2xl font-semibold font-mono text-indigo-600 mt-2">{analise}</span>
          <span className="text-[10px] text-indigo-400 mt-1">Aguardando engenharia</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-orange-500 uppercase tracking-widest block">Correção na SRE</span>
          <span className="text-2xl font-semibold font-mono text-orange-600 mt-2">{correcao}</span>
          <span className="text-[10px] text-orange-400 mt-1">Retornadas ao técnico</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-cyan-500 uppercase tracking-widest block">Plano Atendimento Financeiro (PAF)</span>
          <span className="text-2xl font-semibold font-mono text-cyan-600 mt-2">{paf}</span>
          <span className="text-[10px] text-cyan-400 mt-1">Homologação financeira</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-blue-500 uppercase tracking-widest block">Ordem de Início</span>
          <span className="text-2xl font-semibold font-mono text-blue-600 mt-2">{ordemInicio}</span>
          <span className="text-[10px] text-blue-400 mt-1">Aguardando início obra</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest block">Execução Física de Obra</span>
          <span className="text-2xl font-semibold font-mono text-emerald-600 mt-2">{execucao}</span>
          <span className="text-[10px] text-emerald-400 mt-1">Com medições ativas</span>
        </div>
      </div>

      {/* CONTROLES E BUSCA */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <div className="relative flex-1">
            <span className="absolute left-3 top-2.5 text-slate-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Buscar por escola, CODESC, município, SRE..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white placeholder-slate-450"
            />
          </div>

          <select
            value={filtroEtapa}
            onChange={(e) => setFiltroEtapa(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500 bg-white font-sans text-slate-700 min-w-[200px] cursor-pointer"
          >
            <option value="todos">Todos os status</option>
            <option value="cadastro">Na etapa Cadastro / Checklist</option>
            <option value="correcao">Na etapa Correção na SRE</option>
            <option value="cadastro_correcao">Cadastro / Checklist ou Correção na SRE</option>
            <option value="analise">Na etapa Análise Técnica DORE</option>
            <option value="paf">Na etapa Plano Atendimento Financeiro (PAF)</option>
            <option value="ordem_inicio">Na etapa Ordem de Início</option>
            <option value="execucao">Na etapa Execução Física de Obra</option>
          </select>

          {perfilUsuario === 'analista_dore' && (
            <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200 shrink-0 select-none">
              <button
                type="button"
                onClick={() => setFiltroAtribuicao('minhas')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                  filtroAtribuicao === 'minhas'
                    ? 'bg-blue-600 text-white shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-950 bg-transparent'
                }`}
              >
                Minhas Análises (Eng. André)
              </button>
              <button
                type="button"
                onClick={() => setFiltroAtribuicao('todos')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                  filtroAtribuicao === 'todos'
                    ? 'bg-blue-600 text-white shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-950 bg-transparent'
                }`}
              >
                Todas
              </button>
            </div>
          )}

          {perfilUsuario === 'gestor_dore' && (
            <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200 shrink-0 select-none">
              <button
                type="button"
                onClick={() => setFiltroAtribuicao('minhas')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                  filtroAtribuicao === 'minhas'
                    ? 'bg-indigo-600 text-white shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-950 bg-transparent'
                }`}
              >
                Aguardando Atribuição
              </button>
              <button
                type="button"
                onClick={() => setFiltroAtribuicao('todos')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                  filtroAtribuicao === 'todos'
                    ? 'bg-indigo-600 text-white shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-950 bg-transparent'
                }`}
              >
                Todas
              </button>
            </div>
          )}
        </div>

        <button
          onClick={onNovaSolicitacao}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold flex items-center justify-center gap-1.5 shadow-xs transition-colors shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Registrar Demanda
        </button>
      </div>

      {/* TABELA DE SOLICITAÇÕES */}
      {solicitacoesFiltradas.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-xs">
          <AlertTriangle className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h4 className="font-display font-semibold text-slate-800 text-sm">Nenhuma solicitação encontrada</h4>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Por favor, refine seu termo de pesquisa ou mude o filtro para visualizar outras demandas.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse font-sans text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-550 font-bold uppercase tracking-wider text-[10px] h-11">
                  <th className="py-3 px-4 w-28">Obra ID</th>
                  <th className="py-3 px-4">Escola / Localização</th>
                  <th className="py-3 px-4">Tipo / Demanda</th>
                  <th className="py-3 px-4">Data Criação</th>
                  <th className="py-3 px-4">Responsável / Analista</th>
                  <th className="py-3 px-4 text-center">Checklist Docs</th>
                  <th className="py-3 px-4">Etapa Atual</th>
                  <th className="py-3 px-4 text-right w-36">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {solicitacoesFiltradas.map((sol) => {
                  const numAnexados = sol.documentos.filter((d) => d.fileName).length;
                  const numAprovados = sol.documentos.filter((d) => d.status === 'aprovado').length;
                  const numTotal = sol.documentos.length;
                  const temRecusas = sol.documentos.some((d) => d.status === 'recusado');

                  return (
                    <tr 
                      key={sol.id}
                      onClick={() => onSelect(sol)}
                      className="hover:bg-slate-50/70 transition-colors cursor-pointer group"
                    >
                      {/* Obra ID / CODESC */}
                      <td className="py-4 px-4 font-mono font-bold text-slate-600">
                        <span className="block">{sol.id}</span>
                        <span className="text-[10px] text-slate-400 font-normal">C: {sol.codesc}</span>
                      </td>

                      {/* Escola / Localização */}
                      <td className="py-4 px-4">
                        <div className="font-bold text-slate-850 text-xs leading-snug max-w-xs md:max-w-sm truncate group-hover:text-blue-650 transition-colors text-left">
                          {sol.nomeEscola}
                        </div>
                        <div className="text-[10px] text-slate-450 flex items-center gap-1 mt-0.5 text-left">
                          <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>{sol.municipio} — <strong className="font-semibold text-slate-500">{sol.sre}</strong></span>
                        </div>
                      </td>

                      {/* Tipo / Demanda */}
                      <td className="py-4 px-4">
                        <span className="px-2 py-0.5 bg-indigo-55 text-indigo-900 font-medium rounded border border-indigo-150 text-[10px]">
                          {sol.tipoObra || sol.tipo}
                        </span>
                      </td>

                      {/* Data de Criação */}
                      <td className="py-4 px-4 font-mono text-slate-500 whitespace-nowrap">
                        {sol.dataCriacao}
                      </td>

                      {/* Responsável da Demanda / Analista */}
                      <td className="py-4 px-4 text-slate-650">
                        {sol.etapaAtual === 'analise' || sol.etapaAtual === 'paf' || sol.etapaAtual === 'ordem_inicio' || sol.etapaAtual === 'execucao' ? (
                          sol.analistaAtribuido ? (
                            <span className="font-semibold text-slate-700 bg-slate-100 border border-slate-205 px-1.5 py-0.5 rounded flex items-center gap-1 text-[10px] w-fit">
                              <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                              {sol.analistaAtribuido}
                            </span>
                          ) : (
                            <span className="font-semibold text-amber-700 bg-amber-50 border border-amber-200/50 px-1.5 py-0.5 rounded flex items-center gap-1 text-[10px] w-fit animate-pulse">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                              Aguardando Analista
                            </span>
                          )
                        ) : (
                          <span className="text-slate-500 text-[11px] block truncate max-w-[120px]" title={sol.responsavel || 'SRE Técnico'}>
                            🧑‍💻 {sol.responsavel || 'Infra SRE'}
                          </span>
                        )}
                      </td>

                      {/* Checklist Docs */}
                      <td className="py-4 px-4 text-center">
                        <div className="font-semibold text-slate-700">
                          {numAnexados} / {numTotal}
                        </div>
                        <div className="text-[9px] text-slate-400">
                          {temRecusas ? (
                            <span className="text-red-650 font-bold">⚠️ Correções</span>
                          ) : numAnexados === numTotal ? (
                            <span className="text-emerald-700 font-bold">Completo</span>
                          ) : (
                            <span>Alocado</span>
                          )}
                        </div>
                      </td>

                      {/* Etapa Atual (Status) Badge */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        {sol.statusObra === 'Concluída' ? (
                          <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 border border-emerald-200 rounded text-[10px] font-bold">
                            Concluída (100%)
                          </span>
                        ) : sol.etapaAtual === 'cadastro' ? (
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                            temRecusas ? 'bg-red-50 text-red-750 border-red-200' : 'bg-amber-50 text-amber-750 border-amber-200'
                          }`}>
                            {temRecusas ? 'Cadastro / Checklist (Correção)' : 'Cadastro / Checklist'}
                          </span>
                        ) : sol.etapaAtual === 'correcao' ? (
                          <span className="px-2 py-0.5 bg-red-100 text-red-750 border border-red-200 rounded text-[10px] font-bold animate-pulse">
                            Correção na SRE
                          </span>
                        ) : sol.etapaAtual === 'analise' ? (
                          <span className="px-2 py-0.5 bg-indigo-50 text-indigo-800 border border-indigo-200 rounded text-[10px] font-bold">
                            Análise Técnica DORE
                          </span>
                        ) : sol.etapaAtual === 'paf' ? (
                          <span className="px-2 py-0.5 bg-cyan-50 text-cyan-800 border border-cyan-200 rounded text-[10px] font-bold">
                            Plano Atendimento Financeiro (PAF)
                          </span>
                        ) : sol.etapaAtual === 'ordem_inicio' ? (
                          <span className="px-2 py-0.5 bg-blue-50 text-blue-800 border border-blue-200 rounded text-[10px] font-bold">
                            Ordem de Início
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-250 rounded text-[10px] font-bold">
                            Execução Física de Obra
                          </span>
                        )}
                      </td>

                      {/* Action buttons */}
                      <td className="py-4 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-2">
                          {/* SRE Technician recall action */}
                          {perfilUsuario === 'tecnico_infra' && sol.etapaAtual === 'analise' && !sol.analistaAtribuido && onUpdate && (
                            confirmDevolverId === sol.id ? (
                              <div className="flex items-center gap-1 bg-amber-50 px-2 py-1 rounded border border-amber-250 text-[10px] shrink-0 text-left">
                                <span className="text-amber-800 font-extrabold text-[9px]">Devolver?</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (onUpdate) {
                                      onUpdate({
                                        ...sol,
                                        etapaAtual: 'cadastro',
                                        historicoEtapas: [
                                          ...sol.historicoEtapas,
                                          {
                                            etapa: 'cadastro',
                                            data: new Date().toISOString().split('T')[0],
                                            responsavel: 'Téc. SRE (Resgate direto do painel)'
                                          }
                                        ]
                                      });
                                      setConfirmDevolverId(null);
                                      alert('Processo devolvido com sucesso para a etapa de checklist!');
                                    }
                                  }}
                                  className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-1.5 py-0.5 rounded text-[9px] cursor-pointer"
                                >
                                  Sim
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDevolverId(null)}
                                  className="bg-slate-205 bg-slate-200 hover:bg-slate-350 hover:bg-slate-300 text-slate-700 font-bold px-1.5 py-0.5 rounded text-[9px] cursor-pointer"
                                >
                                  Não
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                title="Solicitar Devolução do Processo (Resgatar)"
                                onClick={() => setConfirmDevolverId(sol.id)}
                                className="px-2 py-1 bg-amber-50 hover:bg-amber-100 hover:text-amber-900 border border-amber-200 rounded font-bold text-[10px] text-amber-800 flex items-center gap-1 transition cursor-pointer"
                              >
                                <RefreshCw className="w-3 h-3 text-amber-600 shrink-0" />
                                <span>Recolher</span>
                              </button>
                            )
                          )}

                          {confirmDeleteId === sol.id ? (
                            <div className="flex items-center gap-1 bg-red-50 px-2 py-1 rounded border border-red-200 text-[10px] shrink-0 text-left">
                              <span className="text-red-700 font-extrabold text-[9px]">Apagar?</span>
                              <button
                                type="button"
                                onClick={() => {
                                  onDelete(sol.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="bg-red-650 hover:bg-red-700 text-white font-bold px-1.5 py-0.5 rounded text-[9px] cursor-pointer"
                              >
                                Sim
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold px-1.5 py-0.5 rounded text-[9px] cursor-pointer"
                              >
                                Não
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              title="Apagar solicitação"
                              onClick={() => setConfirmDeleteId(sol.id)}
                              className="p-1.5 hover:bg-red-50 hover:text-red-750 text-slate-400 rounded-lg transition shrink-0 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => onSelect(sol)}
                            className="px-2.5 py-1 bg-slate-50 border border-slate-200 hover:border-slate-300 hover:bg-slate-100 text-slate-800 rounded font-semibold text-[10.5px] transition flex items-center gap-0.5 shrink-0 cursor-pointer"
                          >
                            <span>Workspace</span>
                            <ChevronRight className="w-3 h-3" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
