/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Solicitacao, PerfilUsuario } from './types';
import { SOLICITACOES_INICIAIS } from './initialData';
import Dashboard from './components/Dashboard';
import SolicitacaoDetalhes from './components/SolicitacaoDetalhes';
import NovaSolicitacaoModal from './components/NovaSolicitacaoModal';
import { HardHat, Layers, ShieldCheck, DollarSign, Building2, HelpCircle, ChevronDown, LayoutGrid, Users, Menu } from 'lucide-react';
import KanbanViews from './components/KanbanViews';

export default function App() {
  const [solicitacoes, setSolicitacoes] = useState<Solicitacao[]>([]);
  const [perfilUsuario, setPerfilUsuario] = useState<PerfilUsuario>('tecnico_infra');
  const [idSolicitacaoSelecionada, setIdSolicitacaoSelecionada] = useState<string | null>(null);
  const [abrirModalCadastro, setAbrirModalCadastro] = useState(false);
  const [mostrarMenuPerfil, setMostrarMenuPerfil] = useState(false);
  const [viewMode, setViewMode] = useState<'lista' | 'kanban_status' | 'kanban_usuario'>('lista');

  // Initialize from LocalStorage or the rich pre-defined mock set
  useEffect(() => {
    const saved = localStorage.getItem('gesto_solicitacoes');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Solicitacao[];
        
        // Dynamic clean migration of checklists to use current structural constraints
        // preserving user-uploaded filenames, sizes, and statuses
        const migrado = parsed.map(s => {
          const doc1 = s.documentos?.find(d => d.id === 'doc_1');
          const doc2 = s.documentos?.find(d => d.id === 'doc_2' || d.id === 'doc_3'); // migrate or merge
          const doc3 = s.documentos?.find(d => d.id === 'doc_3');
          const doc4 = s.documentos?.find(d => d.id === 'doc_4' || d.id === 'doc_7'); 
          const doc5 = s.documentos?.find(d => d.id === 'doc_5' || d.id === 'doc_6');

          return {
            ...s,
            documentos: [
              {
                id: 'doc_1',
                nome: 'Planilha Orçamentária',
                obrigatorio: true,
                desc: 'Anexar nos formatos .pdf e .xlsx.',
                fileName: doc1?.fileName,
                fileSize: doc1?.fileSize,
                uploadedAt: doc1?.uploadedAt,
                status: doc1?.status || 'pendente',
                justificativa: doc1?.justificativa
              },
              {
                id: 'doc_2',
                nome: 'Registro do imóvel',
                obrigatorio: true,
                desc: 'Título de propriedade ou certidão de registro correspondente.',
                fileName: doc2?.id === 'doc_2' ? doc2?.fileName : undefined,
                fileSize: doc2?.id === 'doc_2' ? doc2?.fileSize : undefined,
                uploadedAt: doc2?.id === 'doc_2' ? doc2?.uploadedAt : undefined,
                status: doc2?.id === 'doc_2' ? (doc2?.status || 'pendente') : 'pendente',
                justificativa: doc2?.id === 'doc_2' ? doc2?.justificativa : undefined
              },
              {
                id: 'doc_3',
                nome: 'Projeto de Engenharia',
                obrigatorio: true,
                desc: 'Projetos técnicos estruturais e arquitetônicos nos formatos .pdf e .dwg.',
                fileName: doc3?.fileName,
                fileSize: doc3?.fileSize,
                uploadedAt: doc3?.uploadedAt,
                status: doc3?.status || 'pendente',
                justificativa: doc3?.justificativa
              },
              {
                id: 'doc_4',
                nome: 'Parecer técnico',
                obrigatorio: true,
                desc: 'Parecer descritivo emitido pela equipe de engenharia habilitada.',
                fileName: doc4?.id === 'doc_4' ? doc4?.fileName : undefined,
                fileSize: doc4?.id === 'doc_4' ? doc4?.fileSize : undefined,
                uploadedAt: doc4?.id === 'doc_4' ? doc4?.uploadedAt : undefined,
                status: doc4?.id === 'doc_4' ? (doc4?.status || 'pendente') : 'pendente',
                justificativa: doc4?.id === 'doc_4' ? doc4?.justificativa : undefined
              },
              {
                id: 'doc_5',
                nome: 'Imposto ISS',
                obrigatorio: false,
                desc: 'Guia ou comprovante de recolhimento tributário aplicável.',
                fileName: doc5?.id === 'doc_5' ? doc5?.fileName : undefined,
                fileSize: doc5?.id === 'doc_5' ? doc5?.fileSize : undefined,
                uploadedAt: doc5?.id === 'doc_5' ? doc5?.uploadedAt : undefined,
                status: doc5?.id === 'doc_5' ? (doc5?.status || 'pendente') : 'pendente',
                justificativa: doc5?.id === 'doc_5' ? doc5?.justificativa : undefined
              }
            ]
          };
        });

        setSolicitacoes(migrado);
        localStorage.setItem('gesto_solicitacoes', JSON.stringify(migrado));
      } catch (e) {
        console.error('Falha ao parsear localStorage, resetando...', e);
        setSolicitacoes(SOLICITACOES_INICIAIS);
      }
    } else {
      setSolicitacoes(SOLICITACOES_INICIAIS);
      localStorage.setItem('gesto_solicitacoes', JSON.stringify(SOLICITACOES_INICIAIS));
    }
  }, []);

  // Persists updates to localStorage
  const atualizarEGuardarSolicitacoes = (novas: Solicitacao[]) => {
    setSolicitacoes(novas);
    localStorage.setItem('gesto_solicitacoes', JSON.stringify(novas));
  };

  const handleUpdateSolicitacao = (updated: Solicitacao) => {
    const novas = solicitacoes.map(s => s.id === updated.id ? updated : s);
    atualizarEGuardarSolicitacoes(novas);
  };

  const handleDeleteSolicitacao = (id: string) => {
    const novas = solicitacoes.filter(s => s.id !== id);
    atualizarEGuardarSolicitacoes(novas);
  };

  const handleNovaSolicitacao = (nova: Solicitacao) => {
    const novas = [nova, ...solicitacoes];
    atualizarEGuardarSolicitacoes(novas);
  };

  // Find currently open solicitação
  const solicitacaoAberta = solicitacoes.find(s => s.id === idSolicitacaoSelecionada) || null;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      
      {/* CABEÇALHO OFICIAL DO GESTO - PROFISSIONAL POLISH THEME */}
      <header className="h-16 bg-slate-900 flex items-center justify-between px-8 shrink-0 shadow-sm border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center shrink-0">
            <span className="text-white font-bold text-sm">SGO</span>
          </div>
          <div>
            <h1 className="text-slate-100 font-semibold text-base sm:text-lg tracking-tight">
              Sistema de Gestão de Obras
            </h1>
          </div>
        </div>

        {/* Informação do Usuário Simulado com Avatar e Cargo */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <div 
              onClick={() => setMostrarMenuPerfil(!mostrarMenuPerfil)}
              className="flex items-center gap-2 text-xs cursor-pointer select-none p-1.5 hover:bg-slate-800 rounded-lg transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs text-slate-300 font-bold border border-slate-600 shrink-0">
                {perfilUsuario === 'tecnico_infra' && 'JP'}
                {perfilUsuario === 'gestor_dore' && 'HR'}
                {perfilUsuario === 'analista_dore' && 'EA'}
                {perfilUsuario === 'gestor_paf' && 'FC'}
                {perfilUsuario === 'fiscal_obra' && 'MS'}
              </div>
              <div className="text-left hidden sm:block font-sans">
                <p className="text-slate-200 leading-none font-medium flex items-center gap-1">
                  {perfilUsuario === 'tecnico_infra' && 'João Paulo'}
                  {perfilUsuario === 'gestor_dore' && 'Dra. Helena Rocha'}
                  {perfilUsuario === 'analista_dore' && 'Eng. André Silva'}
                  {perfilUsuario === 'gestor_paf' && 'Dr. Fernando Costa'}
                  {perfilUsuario === 'fiscal_obra' && 'Insp. Mariana Souza'}
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </p>
                <p className="text-slate-500 text-[10px] mt-0.5 uppercase tracking-wider font-semibold">
                  {perfilUsuario === 'tecnico_infra' && 'Técnico de Infraestrutura (SRE)'}
                  {perfilUsuario === 'gestor_dore' && 'Gestor Atendimento (DORE)'}
                  {perfilUsuario === 'analista_dore' && 'Analista de Engenharia (DORE)'}
                  {perfilUsuario === 'gestor_paf' && 'Gestor Geral (PAF)'}
                  {perfilUsuario === 'fiscal_obra' && 'Fiscalização de Campo'}
                </p>
              </div>
            </div>

            {mostrarMenuPerfil && (
              <>
                <div 
                  className="fixed inset-0 z-10" 
                  onClick={(e) => {
                    e.stopPropagation();
                    setMostrarMenuPerfil(false);
                  }} 
                />
                <div className="absolute right-0 top-full mt-2 w-64 bg-slate-900 border border-slate-705 rounded-xl shadow-xl py-2 z-20 animate-in fade-in slide-in-from-top-2 duration-150 text-left">
                  <div className="px-3 py-1.5 border-b border-slate-800 mb-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block font-mono">
                      Alternar Usuário Simulado
                    </span>
                  </div>
                  {[
                    { id: 'tecnico_infra', nome: 'João Paulo', cargo: 'Técnico de Infraestrutura SRE', av: 'JP', color: 'bg-amber-600' },
                    { id: 'gestor_dore', nome: 'Dra. Helena Rocha', cargo: 'Gestor Atendimento DORE', av: 'HR', color: 'bg-indigo-600' },
                    { id: 'analista_dore', nome: 'Eng. André Silva', cargo: 'Analista de Engenharia DORE', av: 'EA', color: 'bg-blue-600' },
                    { id: 'gestor_paf', nome: 'Dr. Fernando Costa', cargo: 'Gestor Geral (PAF)', av: 'FC', color: 'bg-cyan-600' },
                    { id: 'fiscal_obra', nome: 'Insp. Mariana Souza', cargo: 'Fiscalização de Campo', av: 'MS', color: 'bg-emerald-600' }
                  ].map((perf) => (
                    <button
                      key={perf.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        setPerfilUsuario(perf.id as PerfilUsuario);
                        setMostrarMenuPerfil(false);
                      }}
                      className={`w-full px-3 py-2 text-left flex items-center gap-2.5 hover:bg-slate-800 transition-colors cursor-pointer ${
                        perfilUsuario === perf.id ? 'bg-slate-850/50' : ''
                      }`}
                    >
                      <div className={`w-7 h-7 rounded-full ${perf.color} text-[10px] text-white font-bold flex items-center justify-center`}>
                        {perf.av}
                      </div>
                      <div>
                        <p className={`text-slate-200 leading-none text-xs font-semibold ${perfilUsuario === perf.id ? 'text-blue-400 font-bold' : ''}`}>
                          {perf.nome}
                        </p>
                        <p className="text-slate-500 text-[9px] mt-0.5 uppercase tracking-wider font-semibold">
                          {perf.cargo}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ÁREA PRINCIPAL DO WORKSPACE COM CONFIGURAÇÃO DE SIDEBAR RESPONSIVO */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {solicitacaoAberta ? (
          <SolicitacaoDetalhes
            solicitacao={solicitacaoAberta}
            perfilUsuario={perfilUsuario}
            onVoltar={() => setIdSolicitacaoSelecionada(null)}
            onUpdate={handleUpdateSolicitacao}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            
            {/* SIDEBAR DE CONTROLADORES DE VISÃO - HIGH-POLISH */}
            <div className="col-span-1 lg:col-span-1 flex flex-col space-y-4">
              <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-3xs text-left">
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">
                  Navegação de Processos
                </h3>
                
                {/* Horizontal tabs on mobile, vertical list on desktop */}
                <nav className="flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0">
                  <button
                    type="button"
                    onClick={() => setViewMode('lista')}
                    className={`flex items-center gap-2.5 px-4 py-3 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap w-full text-left ${
                      viewMode === 'lista'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-slate-50 border border-slate-100/50 hover:bg-slate-100 text-slate-650'
                    }`}
                  >
                    <LayoutGrid className="w-4 h-4" />
                    <span>Lista de Demandas</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setViewMode('kanban_status')}
                    className={`flex items-center gap-2.5 px-4 py-3 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap w-full text-left ${
                      viewMode === 'kanban_status'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-slate-50 border border-slate-100/50 hover:bg-slate-100 text-slate-650'
                    }`}
                  >
                    <Layers className="w-4 h-4" />
                    <span>Kanban por Status</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setViewMode('kanban_usuario')}
                    className={`flex items-center gap-2.5 px-4 py-3 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap w-full text-left ${
                      viewMode === 'kanban_usuario'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-slate-50 border border-slate-100/50 hover:bg-slate-100 text-slate-650'
                    }`}
                  >
                    <Users className="w-4 h-4" />
                    <span>Kanban por Analista</span>
                  </button>
                </nav>

                {/* Info Box inside sidebar (Desktop only) */}
                <div className="hidden lg:block border-t border-slate-100 pt-4 mt-4 space-y-3">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">
                    Visão Geral do Fluxo SGO
                  </span>
                  <p className="text-[11px] text-neutral-500 leading-relaxed">
                    Você está visualizando os processos sob a perspectiva de <strong className="font-semibold text-neutral-700">
                      {perfilUsuario === 'tecnico_infra' && 'Téc. de SRE'}
                      {perfilUsuario === 'gestor_dore' && 'Gestor DORE'}
                      {perfilUsuario === 'analista_dore' && 'Analista de Engenharia'}
                      {perfilUsuario === 'gestor_paf' && 'Gestor PAF'}
                      {perfilUsuario === 'fiscal_obra' && 'Fiscalização'}
                    </strong>. Alterne no menu superior para experimentar outras responsabilidades nas mesmas demandas.
                  </p>
                </div>
              </div>

              {/* Legends card - Professional context */}
              <div className="bg-slate-50 rounded-xl border border-slate-200/50 p-4 text-left hidden lg:block space-y-3 text-xs">
                <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-widest block">
                  Etapas Funcionais
                </span>
                <div className="space-y-2 text-[11px] text-slate-600">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
                    <span>Cadastro / Checklist</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-505 bg-red-500 shrink-0" />
                    <span>Correção na SRE</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 shrink-0" />
                    <span>Análise Técnica DORE</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 shrink-0" />
                    <span>Plano Atendimento Financeiro (PAF)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                    <span>Execução Física de Obra</span>
                  </div>
                </div>
              </div>
            </div>

            {/* ÁREA DE EXIBIÇÃO DA VISÃO SELECIONADA */}
            <div className="col-span-1 lg:col-span-3">
              {viewMode === 'lista' ? (
                <Dashboard
                  solicitacoes={solicitacoes}
                  onSelect={(sol) => setIdSolicitacaoSelecionada(sol.id)}
                  onNovaSolicitacao={() => setAbrirModalCadastro(true)}
                  perfilUsuario={perfilUsuario}
                  onMudarPerfil={(perf) => setPerfilUsuario(perf)}
                  onDelete={handleDeleteSolicitacao}
                  onUpdate={handleUpdateSolicitacao}
                />
              ) : (
                <KanbanViews
                  solicitacoes={solicitacoes}
                  onSelect={(sol) => setIdSolicitacaoSelecionada(sol.id)}
                  perfilUsuario={perfilUsuario}
                  onUpdate={handleUpdateSolicitacao}
                  onDelete={handleDeleteSolicitacao}
                  mode={viewMode === 'kanban_status' ? 'status' : 'usuario'}
                />
              )}
            </div>

          </div>
        )}

      </main>

      {/* RODAPÉ DO PROCESSO */}
      <footer className="bg-slate-900 border-t border-slate-800 py-6 text-xs text-slate-400 text-center font-mono">
        <div className="max-w-7xl mx-auto px-4 space-y-1">
          <p>© 2026 GESTO — Diretoria de Obras da Rede Estadual de Ensino (DORE/MG)</p>
          <p className="text-[10px] text-slate-600">Sistema seguro de simulação com persistência local ativa (LocalStorage).</p>
        </div>
      </footer>

      {/* MODAL CO-CRIADOR DE SOLICITAÇÃO */}
      {abrirModalCadastro && (
        <NovaSolicitacaoModal
          onClose={() => setAbrirModalCadastro(false)}
          onSave={handleNovaSolicitacao}
        />
      )}

    </div>
  );
}
