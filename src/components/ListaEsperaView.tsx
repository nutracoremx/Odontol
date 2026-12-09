/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ListaEsperaUrgencias, Sillon, PerfilStaff } from '../types/database';
import { Clock, Armchair, Stethoscope, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface ListaEsperaViewProps {
  espera: ListaEsperaUrgencias[];
  sillones: Sillon[];
  staff: PerfilStaff[];
  onAsignarEspera: (esperaId: string) => void;
}

export const ListaEsperaView: React.FC<ListaEsperaViewProps> = ({
  espera,
  sillones,
  staff,
  onAsignarEspera,
}) => {
  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
        <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <Clock className="w-6 h-6 text-teal-700" />
          Lista de Espera y Urgencias (Regla RN-07)
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Espacios liberados con menos de 24 horas de anticipación cuentan con 60 minutos de prioridad exclusiva en recepción antes de liberarse automáticamente al bot IA.
        </p>
      </div>

      {espera.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500 shadow-xs">
          <Clock className="w-12 h-12 mx-auto text-slate-400 mb-3" />
          <p className="text-lg font-semibold text-slate-800">No hay espacios en lista de espera de urgencias actualmente.</p>
          <p className="text-sm mt-1 text-slate-500">Las cancelaciones con menos de 24h aparecerán aquí automáticamente.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {espera.map((item) => {
            const inicio = new Date(item.inicio_en);
            const finBloqueo = new Date(item.fin_bloqueo_en);
            const prioridadHasta = new Date(item.prioridad_hasta);
            const isPrioridadVencida = Date.now() > prioridadHasta.getTime();

            return (
              <div key={item.id} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs relative overflow-hidden flex flex-col justify-between">
                <div className={`absolute top-0 left-0 right-0 h-1.5 ${isPrioridadVencida ? 'bg-amber-500' : 'bg-teal-700'}`} />

                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-md border border-teal-100">
                      {inicio.toLocaleDateString()} {inicio.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {isPrioridadVencida ? (
                      <span className="bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full font-semibold">
                        Liberado al Bot IA
                      </span>
                    ) : (
                      <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-full font-semibold flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3 text-emerald-600" /> Prioridad Recepción (60m)
                      </span>
                    )}
                  </div>

                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 space-y-2 text-xs text-slate-700">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 flex items-center gap-1">
                        <Stethoscope className="w-3.5 h-3.5 text-teal-700" /> Especialista:
                      </span>
                      <span className="font-semibold text-slate-900">{item.especialista?.nombre_completo || 'N/A'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 flex items-center gap-1">
                        <Armchair className="w-3.5 h-3.5 text-teal-700" /> Sillón:
                      </span>
                      <span className="font-semibold text-slate-900">{item.sillon?.codigo}</span>
                    </div>
                    <div className="flex items-center justify-between pt-1 border-t border-slate-200">
                      <span className="text-slate-500">Prioridad Exclusiva Hasta:</span>
                      <span className="font-semibold text-slate-800">{prioridadHasta.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => onAsignarEspera(item.id)}
                    className="w-full bg-teal-700 hover:bg-teal-800 text-white font-semibold py-2 rounded-xl text-xs transition-all shadow-xs cursor-pointer flex items-center justify-center gap-1"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Asignar Urgencia en Recepción
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
