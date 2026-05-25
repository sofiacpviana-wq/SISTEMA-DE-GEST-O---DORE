import React, { useState } from 'react';
import { Solicitacao, EtapaProcesso, PerfilUsuario } from '../types';
import { 
  Building2, MapPin, User, ChevronRight, AlertCircle, Sparkles, CheckCircle2, 
  HelpCircle, Clock, Undo2, ArrowRightLeft, Shield, Check, Trash2, RefreshCw
} from 'lucide-react';

interface KanbanViewsProps {
  solicitacoes: Solicitacao[];
  onSelect: (sol: Solicitacao) => void;
  perfilUsuario: PerfilUsuario;
  onUpdate: (updated: Solicitacao) => void;
  onDelete: (id: string) => void;
  mode: 'status' | 'usuario';
}

export default function KanbanViews({ 
  solicitacoes, 
  onSelect, 
  perfilUsuario, 
  onUpdate, 
  onDelete,
  mode 
}: KanbanViewsProps) {
  const [busca, setBusca] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Analysts to categorize "Kanban by User"
  const listaAnalistas = [
    'Sem Atribuição',
    'Eng. André Silva',
    'Engª. Paula Rezende',
    'Eng. Marcus Vinícius'
  ];

  // Stages to categorize "Kanban by Status"
  const colunasStatus: { key: EtapaProcesso; label: string; desc: string; color: string; bgHeader: string }[] = [
    { 
      key: 'cadastro', 
      label: 'Cadastro / Checklist', 
      desc: 'Cadastro inicial SRE', 
      color: 'border-t-amber-500 text-amber-900',
      bgHeader: 'bg-amber-50 border-amber-250'
    },
    { 
      key: 'correcao', 
      label: 'Correção na SRE', 
      desc: 'Inadequações na SRE', 
      color: 'border-t-red-500 text-red-950',
      bgHeader: 'bg-red-50 border-red-200'
    },
    { 
      key: 'analise', 
      label: 'Análise Técnica DORE', 
      desc: 'Validação Engenharia', 
      color: 'border-t-indigo-500 text-indigo-950',
      bgHeader: 'bg-indigo-50 border-indigo-200'
    },
    { 
      key: 'paf', 
      label: 'Plano Atendimento Financeiro (PAF)', 
      desc: 'Homologação do PAF', 
      color: 'border-t-cyan-500 text-cyan-950',
      bgHeader: 'bg-cyan-50 border-cyan-200'
    },
    { 
      key: 'ordem_inicio', 
      label: 'Ordem de Início', 
      desc: 'Início, vigência e cronograma', 
      color: 'border-t-blue-500 text-blue-900',
      bgHeader: 'bg-blue-50 border-blue-250'
    },
    { 
      key: 'execucao', 
      label: 'Execução Física de Obra', 
      desc: 'Obra & Medição', 
      color: 'border-t-emerald-500 text-emerald-950',
      bgHeader: 'bg-emerald-50 border-emerald-250'
    }
  ];

  // Apply search query first
  const filtradas = solicitacoes.filter(s => {
    if (!busca.trim()) return true;
    const term = busca.toLowerCase();
    return (
      s.id.toLowerCase().includes(term) ||
      s.nomeEscola.toLowerCase().includes(term) ||
      s.municipio.toLowerCase().includes(term) ||
      s.sre.toLowerCase().includes(term) ||
      s.codesc.toLowerCase().includes(term) ||
      (s.tipo || '').toLowerCase().includes(term) ||
      (s.analistaAtribuido || '').toLowerCase().includes(term)
    );
  });

  // Action: Change analyst quickly from card
  const handleMudarAnalista = (sol: Solicitacao, analista: string) => {
    onUpdate({
      ...sol,
      analistaAtribuido: analista === 'Sem Atribuição' || !analista ? undefined : analista
    });
  };

  // Action: Move status quickly from card
  const handleAvançarStatus = (sol: Solicitacao, proxima: EtapaProcesso) => {
    const responsavelNome = 
      perfilUsuario === 'tecnico_infra' ? 'Téc. Infraestrutura' :
      perfilUsuario === 'gestor_dore' ? 'Dra. Helena Rocha' :
      perfilUsuario === 'analista_dore' ? 'Eng. André Silva' :
      perfilUsuario === 'gestor_paf' ? 'Dr. Fernando Costa' : 'Fiscal de Campo';

    onUpdate({
      ...sol,
      etapaAtual: proxima,
      historicoEtapas: [
        ...sol.historicoEtapas,
        {
          etapa: proxima,
          data: new Date().toISOString().split('T')[0],
          responsavel: `${responsavelNome} (Kanban Quickmove)`
        }
      ]
    });
  };

  const renderCardSolicitacao = (sol: Solicitacao) => {
    const numAnexos = sol.documentos.filter(d => d.fileName).length;
    const numAprovados = sol.documentos.filter(d => d.status === 'aprovado').length;
    const temRecusados = sol.documentos.some(d => d.status === 'recusado');
    const totalDocs = sol.documentos.length;

    return (
      <div 
        key={sol.id}
        onClick={() => onSelect(sol)}
        className="bg-white rounded-xl border border-slate-200 hover:border-blue-400 p-4 shadow-3xs hover:shadow-sm cursor-pointer transition select-none flex flex-col justify-between group space-y-3 shrink-0"
      >
        <div className="space-y-1.5">
          {/* Header of Card */}
          <div className="flex items-center justify-between gap-1.5">
            <span className="font-mono text-[9px] font-bold text-slate-400 bg-slate-50 border border-slate-100 px-1.5 py-0.5 rounded">
              {sol.id}
            </span>

            {/* Delete button option */}
            {confirmDeleteId === sol.id ? (
              <div className="flex items-center gap-1 bg-red-50 px-1 py-0.5 rounded border border-red-200 text-[9px] scale-95 transition-all">
                <span className="text-red-750 font-bold">Apagar?</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(sol.id);
                    setConfirmDeleteId(null);
                  }}
                  className="bg-red-650 text-white font-bold px-1 rounded hover:bg-red-700 text-[8.5px] py-px cursor-pointer"
                >
                  S
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setConfirmDeleteId(null);
                  }}
                  className="bg-slate-200 text-slate-700 font-bold px-1 rounded hover:bg-slate-300 text-[8.5px] py-px cursor-pointer"
                >
                  N
                </button>
              </div>
            ) : (
              <button
                type="button"
                title="Apagar solicitação"
                onClick={(e) => {
                  e.stopPropagation();
                  setConfirmDeleteId(sol.id);
                }}
                className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-100 hover:text-red-650 text-slate-400 rounded transition cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* School and Location info */}
          <h4 className="font-sans font-bold text-xs text-slate-800 leading-tight group-hover:text-blue-600 transition duration-150 text-left">
            {sol.nomeEscola}
          </h4>
          <p className="text-[10px] text-slate-400 flex items-center gap-1 leading-none text-left">
            <MapPin className="w-2.5 h-2.5 shrink-0" />
            {sol.municipio} ({sol.sre})
          </p>

          <div className="bg-slate-50/70 py-1.5 px-2.5 rounded-lg border border-slate-100/80 text-[10px] space-y-0.5 text-left">
            <span className="text-slate-500 font-medium">Obra: </span>
            <span className="text-slate-800 font-bold">{sol.tipoObra || sol.tipo}</span>
          </div>

          {/* Documentation status or warning lights */}
          <div className="flex items-center justify-between text-[10px] pt-1 border-t border-slate-100 text-slate-500">
            <span>Docs do Checklist:</span>
            <span className={`font-semibold ${temRecusados ? 'text-red-600' : 'text-slate-700'}`}>
              {numAnexos}/{totalDocs} {temRecusados && '⚠️'}
            </span>
          </div>

          {/* Special verification flag status */}
          {sol.fichaVerificada === true && (
            <div className="bg-emerald-50/70 border border-emerald-150 text-emerald-800 rounded px-1.5 py-0.5 text-[9px] flex items-center gap-1 font-semibold">
              <span className="text-emerald-600 text-[11px]">✓</span> Ficha Validada por Engenharia
            </div>
          )}
          {sol.fichaVerificada === false && (
            <div className="bg-red-50/70 border border-red-150 text-red-800 rounded px-1.5 py-0.5 text-[9px] flex items-center gap-1 font-semibold animate-pulse">
              <span className="text-red-650 text-[11px]">⚠️</span> Ficha com Inconsistências
            </div>
          )}
        </div>

        {/* Footer actions of Card (e.g. assignment dropdown or moves) */}
        <div className="pt-2 border-t border-slate-100 space-y-1.5 text-left" onClick={(e) => e.stopPropagation()}>
          
          {/* Quick Assign Dropdown for Gestor */}
          {(perfilUsuario === 'gestor_dore' || perfilUsuario === 'gestor_paf') ? (
            <div className="space-y-1">
              <label className="text-[8.5px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1">
                <User className="w-2.5 h-2.5 text-slate-400" /> Atribuição:
              </label>
              <select
                value={sol.analistaAtribuido || ''}
                onChange={(e) => handleMudarAnalista(sol, e.target.value)}
                className="w-full text-[9.5px] p-1 border border-indigo-150 rounded bg-white text-slate-750 cursor-pointer outline-hidden"
              >
                <option value="">Sem Atribuição</option>
                <option value="Eng. André Silva">Eng. André Silva</option>
                <option value="Engª. Paula Rezende">Engª. Paula Rezende</option>
                <option value="Eng. Marcus Vinícius">Eng. Marcus Vinícius</option>
              </select>
            </div>
          ) : (
            <div className="flex items-center gap-1 text-[10px] text-slate-500">
              <User className="w-3 h-3 text-slate-400 shrink-0" />
              <span className="truncate">
                {sol.analistaAtribuido ? (
                  <strong className="text-slate-700 font-semibold">{sol.analistaAtribuido}</strong>
                ) : (
                  <span className="italic text-amber-600">Aguardando Gestor</span>
                )}
              </span>
            </div>
          )}

          {/* Quick return/recall action for SRE technician on the Kanban Card */}
          {perfilUsuario === 'tecnico_infra' && sol.etapaAtual === 'analise' && !sol.analistaAtribuido && (
            <div className="pt-1.5 border-t border-dashed border-slate-100 flex items-center justify-between gap-1.5">
              <span className="text-[8.5px] text-amber-600 font-extrabold uppercase tracking-wide">Esqueceu documento?</span>
              <button
                type="button"
                onClick={() => {
                  const confirmRecall = window.confirm(
                    `Deseja resgatar de volta o processo ${sol.id} de ${sol.nomeEscola} para a etapa de cadastro e checklist?`
                  );
                  if (confirmRecall) {
                    onUpdate({
                      ...sol,
                      etapaAtual: 'cadastro',
                      historicoEtapas: [
                        ...sol.historicoEtapas,
                        {
                          etapa: 'cadastro',
                          data: new Date().toISOString().split('T')[0],
                          responsavel: 'Téc. SRE (Resgate direto do Kanban)'
                        }
                      ]
                    });
                    alert('Processo devolvido para a SRE (Etapa Checklist)!');
                  }
                }}
                className="px-1.5 py-1 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded font-bold text-[8.5px] text-amber-800 transition cursor-pointer flex items-center gap-0.5"
              >
                <RefreshCw className="w-2.5 h-2.5 text-amber-600 animate-spin-slow animate-none shrink-0" />
                <span>Recolher</span>
              </button>
            </div>
          )}

          {/* Quick advancement flow if relevant */}
          <div className="flex items-center justify-between gap-1 pt-1.5">
            <span className="text-[9px] text-neutral-400 font-bold uppercase tracking-wider">Mudar Etapa:</span>
            <div className="flex gap-1">
              {sol.etapaAtual !== 'cadastro' && (
                <button
                  type="button"
                  title="Voltar etapa"
                  onClick={() => {
                    const steps: EtapaProcesso[] = ['cadastro', 'correcao', 'analise', 'paf', 'ordem_inicio', 'execucao'];
                    const idx = steps.indexOf(sol.etapaAtual);
                    if (idx > 0) handleAvançarStatus(sol, steps[idx - 1]);
                  }}
                  className="p-1 border border-slate-200 rounded hover:bg-slate-100 hover:text-slate-800 text-slate-400 cursor-pointer transition"
                >
                  <Undo2 className="w-3 h-3" />
                </button>
              )}
              {sol.etapaAtual !== 'execucao' && (
                <button
                  type="button"
                  title="Avançar etapa"
                  onClick={() => {
                    const steps: EtapaProcesso[] = ['cadastro', 'correcao', 'analise', 'paf', 'ordem_inicio', 'execucao'];
                    const idx = steps.indexOf(sol.etapaAtual);
                    if (idx < steps.length - 1) {
                      // Skip 'correcao' on forward path unless triggered specifically
                      const nextStep = steps[idx + 1] === 'correcao' ? 'analise' : steps[idx + 1];
                      handleAvançarStatus(sol, nextStep);
                    }
                  }}
                  className="px-1.5 py-0.5 border border-blue-250 bg-blue-50 text-blue-800 font-bold rounded hover:bg-blue-100 text-[8.5px] cursor-pointer transition flex items-center gap-0.5"
                >
                  Avançar
                </button>
              )}
            </div>
          </div>
          
          <div className="flex justify-end text-[9.5px] text-blue-650 font-bold hover:underline select-none pt-1">
            <span onClick={() => onSelect(sol)} className="cursor-pointer">Abrir Detalhes →</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      
      {/* Search and context layout */}
      <div className="bg-slate-900 text-white rounded-xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-blue-550/20 px-2 py-0.5 rounded-full text-blue-400 font-mono text-[10px] font-bold">
                KANBAN INTERATIVO
              </span>
              <span className="text-[14px]">⚡</span>
            </div>
            <h2 className="text-slate-200 font-display font-semibold text-lg tracking-tight mt-1 text-left">
              Visualização de Processos SGO — {mode === 'status' ? 'Status e Etapas' : 'Responsáveis Técnicos'}
            </h2>
            <p className="text-slate-400 text-xs mt-0.5 text-left">
              Estruturado em quadros dinâmicos. Você pode verificar informações, mudar atribuição ou avançar etapas de forma ágil.
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs shrink-0">
            <input
              type="text"
              placeholder="Buscar por escola SRE ou analista..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              className="w-full text-xs bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 placeholder-slate-450 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {mode === 'status' ? (
        /* KANBAN BY STATUS CARD GRIDS */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3.5 items-start overflow-x-auto pb-4">
          {colunasStatus.map((col) => {
            const itensNaColuna = filtradas.filter(sol => {
              if (col.key === 'cadastro') {
                return sol.etapaAtual === 'cadastro';
              }
              return sol.etapaAtual === col.key;
            });

            return (
              <div 
                key={col.key}
                className="bg-slate-100/70 border border-slate-200/60 rounded-xl p-3 flex flex-col space-y-3 min-w-[210px] max-h-[800px] overflow-y-auto"
              >
                {/* Column header */}
                <div className={`p-2 rounded-lg border text-left ${col.bgHeader}`}>
                  <div className="flex items-center justify-between font-bold text-slate-850">
                    <span className="text-xs tracking-tight font-display">{col.label}</span>
                    <span className="font-mono text-[9.5px] px-1.5 py-0.5 bg-white border rounded">
                      {itensNaColuna.length}
                    </span>
                  </div>
                  <p className="text-[9.5px] text-slate-450 mt-0.5">{col.desc}</p>
                </div>

                {/* Cards Container */}
                <div className="space-y-2.5">
                  {itensNaColuna.length === 0 ? (
                    <div className="border border-dashed border-slate-250 rounded-xl p-6 text-center text-[10px] text-slate-450">
                      Nenhum processo nesta etapa
                    </div>
                  ) : (
                    itensNaColuna.map(sol => renderCardSolicitacao(sol))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* KANBAN BY USER CARD GRIDS */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start overflow-x-auto pb-4">
          {listaAnalistas.map((nomeAna) => {
            const itensNaColuna = filtradas.filter(sol => {
              if (nomeAna === 'Sem Atribuição') {
                return !sol.analistaAtribuido;
              }
              return sol.analistaAtribuido === nomeAna;
            });

            return (
              <div 
                key={nomeAna}
                className="bg-slate-100/70 border border-slate-200/60 rounded-xl p-3 flex flex-col space-y-3 min-w-[220px] max-h-[800px] overflow-y-auto"
              >
                {/* Column header */}
                <div className={`p-2.5 rounded-lg border text-left bg-white border-slate-205 shadow-3xs`}>
                  <div className="flex items-center justify-between font-bold text-slate-850">
                    <span className="text-xs font-display flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${nomeAna === 'Sem Atribuição' ? 'bg-amber-450 animate-pulse' : 'bg-indigo-500'}`} />
                      {nomeAna}
                    </span>
                    <span className="font-mono text-[9.5px] px-1.5 py-0.5 bg-slate-50 border rounded-md">
                      {itensNaColuna.length}
                    </span>
                  </div>
                  <p className="text-[9.5px] text-slate-400 mt-0.5">
                    {nomeAna === 'Sem Atribuição' ? 'Aguardando ação de Atendimento DORE' : 'Análises sob alçada de Engenharia'}
                  </p>
                </div>

                {/* Cards Container */}
                <div className="space-y-2.5">
                  {itensNaColuna.length === 0 ? (
                    <div className="border border-dashed border-slate-250 rounded-xl p-6 text-center text-[10px] text-slate-450">
                      Nenhum processo atribuído
                    </div>
                  ) : (
                    itensNaColuna.map(sol => renderCardSolicitacao(sol))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
