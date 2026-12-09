/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Calendar, Users, Stethoscope, MessageSquare, Database, ShieldAlert, Sparkles, Megaphone, Clock } from 'lucide-react';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  escalatedCount: number;
  onOpenConfig: () => void;
  userRole: string;
  setUserRole: (role: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  escalatedCount,
  onOpenConfig,
  userRole,
  setUserRole,
}) => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Title */}
          <div className="flex items-center space-x-3">
            <div className="bg-teal-700 p-2 rounded-xl text-white shadow-sm">
              <Stethoscope className="w-5 h-5 font-bold" />
            </div>
            <div>
              <span className="font-bold text-base tracking-tight text-slate-900">
                ClínicaPro <span className="text-teal-700 font-semibold">& IA</span>
              </span>
              <span className="hidden sm:inline-block ml-2 text-[11px] bg-slate-100 text-teal-800 px-2 py-0.5 rounded-full border border-teal-200 font-medium">
                SRS v3.0 Supabase
              </span>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="hidden xl:flex items-center space-x-1">
            <button
              onClick={() => setCurrentTab('agenda')}
              className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                currentTab === 'agenda'
                  ? 'bg-teal-50 text-teal-800 border border-teal-200/60'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Calendar className="w-4 h-4 text-teal-700" />
              <span>Agenda</span>
            </button>

            <button
              onClick={() => setCurrentTab('campanas')}
              className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                currentTab === 'campanas'
                  ? 'bg-teal-50 text-teal-800 border border-teal-200/60'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Megaphone className="w-4 h-4 text-teal-700" />
              <span>Campañas Meta</span>
            </button>

            <button
              onClick={() => setCurrentTab('ia_chat')}
              className={`relative flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                currentTab === 'ia_chat'
                  ? 'bg-teal-50 text-teal-800 border border-teal-200/60'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <MessageSquare className="w-4 h-4 text-teal-700" />
              <span>Bandeja Omnichannel</span>
              {escalatedCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-rose-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full animate-pulse shadow-xs">
                  {escalatedCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setCurrentTab('espera')}
              className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                currentTab === 'espera'
                  ? 'bg-teal-50 text-teal-800 border border-teal-200/60'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Clock className="w-4 h-4 text-teal-700" />
              <span>Lista de Espera</span>
            </button>

            <button
              onClick={() => setCurrentTab('pacientes')}
              className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                currentTab === 'pacientes'
                  ? 'bg-teal-50 text-teal-800 border border-teal-200/60'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Users className="w-4 h-4 text-teal-700" />
              <span>Pacientes</span>
            </button>

            <button
              onClick={() => setCurrentTab('auditoria')}
              className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                currentTab === 'auditoria'
                  ? 'bg-teal-50 text-teal-800 border border-teal-200/60'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <ShieldAlert className="w-4 h-4 text-teal-700" />
              <span>Auditoría & Métricas</span>
            </button>
          </nav>

          {/* Right Actions: Role Selector & Supabase Config */}
          <div className="flex items-center space-x-3">
            <div className="hidden lg:flex items-center space-x-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200 text-xs">
              <span className="text-slate-500 font-medium">Rol RBAC:</span>
              <select
                value={userRole}
                onChange={(e) => setUserRole(e.target.value)}
                className="bg-white text-slate-800 font-semibold focus:outline-none cursor-pointer border border-slate-200 rounded px-2 py-0.5"
              >
                <option value="administrador">Administrador</option>
                <option value="recepcion">Recepción</option>
                <option value="especialista">Especialista (Dra. Sofía)</option>
              </select>
            </div>

            <button
              onClick={onOpenConfig}
              className="flex items-center space-x-1.5 bg-teal-700 hover:bg-teal-800 text-white px-3.5 py-2 rounded-xl text-sm font-medium transition-all shadow-xs cursor-pointer"
              title="Configurar Supabase y Ver Esquema SQL"
            >
              <Database className="w-4 h-4" />
              <span className="hidden sm:inline">Supabase & SQL</span>
            </button>
          </div>
        </div>

        {/* Mobile Nav Bar */}
        <div className="flex xl:hidden overflow-x-auto py-2 space-x-2 border-t border-slate-100 text-xs">
          <button
            onClick={() => setCurrentTab('agenda')}
            className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap ${
              currentTab === 'agenda' ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            Agenda
          </button>
          <button
            onClick={() => setCurrentTab('campanas')}
            className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap ${
              currentTab === 'campanas' ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            Campañas
          </button>
          <button
            onClick={() => setCurrentTab('ia_chat')}
            className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap relative ${
              currentTab === 'ia_chat' ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            Bandeja {escalatedCount > 0 && `(${escalatedCount})`}
          </button>
          <button
            onClick={() => setCurrentTab('espera')}
            className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap ${
              currentTab === 'espera' ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            Lista Espera
          </button>
          <button
            onClick={() => setCurrentTab('pacientes')}
            className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap ${
              currentTab === 'pacientes' ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            Pacientes
          </button>
          <button
            onClick={() => setCurrentTab('auditoria')}
            className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap ${
              currentTab === 'auditoria' ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            Auditoría
          </button>
        </div>
      </div>
    </header>
  );
};
