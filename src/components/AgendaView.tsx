/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Cita, PerfilStaff, Sillon, Tratamiento, EstadoCita, EstadoSyncExterna } from '../types/database';
import { 
  Calendar as CalendarIcon, Clock, Stethoscope, Armchair, 
  CheckCircle2, XCircle, Play, Plus, RefreshCw, AlertTriangle, Filter
} from 'lucide-react';

interface AgendaViewProps {
  citas: Cita[];
  staff: PerfilStaff[];
  sillones: Sillon[];
  tratamientos: Tratamiento[];
  onNewAppointment: () => void;
  onUpdateCitaStatus: (citaId: string, newEstado: EstadoCita) => void;
  onSimulateSyncConflict: (citaId: string) => void;
}

export const AgendaView: React.FC<AgendaViewProps> = ({
  citas,
  staff,
  sillones,
  tratamientos,
  onNewAppointment,
  onUpdateCitaStatus,
  onSimulateSyncConflict,
}) => {
  const [selectedStaffId, setSelectedStaffId] = useState<string>('all');
  const [selectedSillonId, setSelectedSillonId] = useState<string>('all');
  const [selectedEstado, setSelectedEstado] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'lista' | 'horario'>('lista');

  const filteredCitas = citas.filter((c) => {
    if (selectedStaffId !== 'all' && c.especialista_id !== selectedStaffId) return false;
    if (selectedSillonId !== 'all' && c.sillon_id !== selectedSillonId) return false;
    if (selectedEstado !== 'all' && c.estado !== selectedEstado) return false;
    return true;
  });

  const getEstadoBadge = (estado: EstadoCita) => {
    switch (estado) {
      case 'confirmado':
        return <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-0.5 rounded-full text-xs font-semibold flex items-center gap-1"><CheckCircle2 className="w-3 h-3 text-emerald-600" /> Confirmado</span>;
      case 'pendiente':
        return <span className="bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-0.5 rounded-full text-xs font-semibold flex items-center gap-1"><Clock className="w-3 h-3 text-amber-600" /> Pendiente</span>;
      case 'en_sala':
        return <span className="bg-sky-50 text-sky-800 border border-sky-200 px-2.5 py-0.5 rounded-full text-xs font-semibold flex items-center gap-1"><Play className="w-3 h-3 text-sky-600" /> En Sala</span>;
      case 'asistio':
        return <span className="bg-teal-50 text-teal-800 border border-teal-200 px-2.5 py-0.5 rounded-full text-xs font-semibold flex items-center gap-1"><CheckCircle2 className="w-3 h-3 text-teal-700" /> Asistió</span>;
      case 'no_asistio':
        return <span className="bg-rose-50 text-rose-800 border border-rose-200 px-2.5 py-0.5 rounded-full text-xs font-semibold flex items-center gap-1"><XCircle className="w-3 h-3 text-rose-600" /> No Asistió (No-Show)</span>;
      case 'cancelado':
        return <span className="bg-slate-100 text-slate-600 border border-slate-200 px-2.5 py-0.5 rounded-full text-xs font-semibold flex items-center gap-1"><XCircle className="w-3 h-3 text-slate-500" /> Cancelado</span>;
      default:
        return null;
    }
  };

  const getSyncBadge = (sync: EstadoSyncExterna, detalle?: string) => {
    switch (sync) {
      case 'sincronizado':
        return <span className="text-emerald-700 text-xs font-medium flex items-center gap-1" title="Sincronizado con Google Calendar & iOS"><RefreshCw className="w-3 h-3" /> GCal Sync</span>;
      case 'pendiente_sync':
        return <span className="text-amber-700 text-xs font-medium flex items-center gap-1" title="En cola de reintentos con exponential backoff"><Clock className="w-3 h-3" /> Sync Pendiente</span>;
      case 'conflicto_externo':
        return <span className="text-rose-700 font-bold text-xs flex items-center gap-1 bg-rose-50 px-2 py-0.5 rounded border border-rose-200" title={detalle || 'Conflicto de horario con Google/iOS'}><AlertTriangle className="w-3 h-3" /> Conflicto Externo</span>;
      default:
        return <span className="text-slate-500 text-xs">Error Sync</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Filters Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <CalendarIcon className="w-6 h-6 text-teal-700" />
              Agenda Clínica Multi-recurso
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Control simultáneo de Especialistas y Sillones con prevención anti-traslape (GIST) y buffer clínico (RN-01 a RN-03).
            </p>
          </div>
          <button
            onClick={onNewAppointment}
            className="flex items-center justify-center space-x-2 bg-teal-700 hover:bg-teal-800 text-white font-semibold px-4 py-2.5 rounded-xl transition-all shadow-xs cursor-pointer"
          >
            <Plus className="w-5 h-5" />
            <span>Nueva Cita</span>
          </button>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-5 pt-4 border-t border-slate-100">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
              <Stethoscope className="w-3.5 h-3.5 text-teal-700" /> Especialista
            </label>
            <select
              value={selectedStaffId}
              onChange={(e) => setSelectedStaffId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-teal-700"
            >
              <option value="all">Todos los especialistas</option>
              {staff.filter(s => s.rol === 'especialista').map((s) => (
                <option key={s.id} value={s.id}>{s.nombre_completo}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
              <Armchair className="w-3.5 h-3.5 text-teal-700" /> Sillón / Consultorio
            </label>
            <select
              value={selectedSillonId}
              onChange={(e) => setSelectedSillonId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-teal-700"
            >
              <option value="all">Todos los sillones</option>
              {sillones.map((s) => (
                <option key={s.id} value={s.id}>{s.codigo} - {s.nombre}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5 text-teal-700" /> Estatus Cita
            </label>
            <select
              value={selectedEstado}
              onChange={(e) => setSelectedEstado(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-teal-700"
            >
              <option value="all">Todos los estatus</option>
              <option value="pendiente">Pendiente</option>
              <option value="confirmado">Confirmado</option>
              <option value="en_sala">En Sala</option>
              <option value="asistio">Asistió</option>
              <option value="no_asistio">No Asistió (No-Show)</option>
              <option value="cancelado">Cancelado</option>
            </select>
          </div>

          <div className="flex items-end">
            <div className="flex w-full bg-slate-100 p-1 rounded-lg border border-slate-200">
              <button
                onClick={() => setViewMode('lista')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  viewMode === 'lista' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Vista Lista
              </button>
              <button
                onClick={() => setViewMode('horario')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  viewMode === 'horario' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Matriz Horaria
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Appointments List / Matrix */}
      {filteredCitas.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500 shadow-xs">
          <CalendarIcon className="w-12 h-12 mx-auto text-slate-400 mb-3" />
          <p className="text-lg font-semibold text-slate-800">No hay citas registradas con los filtros seleccionados.</p>
          <p className="text-sm mt-1 text-slate-500">Crea una nueva cita o ajusta los criterios de filtrado.</p>
        </div>
      ) : viewMode === 'lista' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCitas.map((cita) => {
            const inicio = new Date(cita.inicio_en);
            const finBloqueo = new Date(cita.fin_bloqueo_en);
            const colorTratamiento = cita.tratamiento?.color_hex || '#0891B2';

            return (
              <div
                key={cita.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs relative overflow-hidden flex flex-col justify-between transition-all hover:border-slate-300"
              >
                {/* Left Color Border per instructions */}
                <div
                  className="absolute top-0 bottom-0 left-0 w-1.5"
                  style={{ backgroundColor: colorTratamiento }}
                />

                <div className="pl-2">
                  {/* Top row: Time & Sync */}
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                    <span className="font-semibold text-teal-800 flex items-center gap-1 bg-teal-50 px-2.5 py-1 rounded-md border border-teal-100">
                      <Clock className="w-3.5 h-3.5 text-teal-700" />
                      {inicio.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {finBloqueo.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {getSyncBadge(cita.estado_sync, cita.detalle_conflicto)}
                  </div>

                  {/* Patient & Treatment */}
                  <div className="mb-3">
                    <h3 className="font-bold text-slate-900 text-base">
                      {cita.paciente?.nombre_completo || 'Paciente Desconocido'}
                    </h3>
                    <p className="text-sm font-medium text-teal-700 mt-0.5">
                      {cita.tratamiento?.nombre || 'Tratamiento General'}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Tel: {cita.paciente?.telefono_e164 || 'Sin tel.'} {cita.paciente?.requiere_validacion_manual && <span className="text-rose-600 font-bold ml-1">[Validación Manual Requerida]</span>}
                    </p>
                  </div>

                  {/* Staff & Sillon */}
                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/80 space-y-1.5 text-xs text-slate-700 mb-4">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 flex items-center gap-1">
                        <Stethoscope className="w-3.5 h-3.5 text-teal-700" /> Especialista:
                      </span>
                      <span className="font-semibold text-slate-900">{cita.especialista?.nombre_completo || 'N/A'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 flex items-center gap-1">
                        <Armchair className="w-3.5 h-3.5 text-teal-700" /> Sillón:
                      </span>
                      <span className="font-semibold text-slate-900">{cita.sillon?.codigo} ({cita.sillon?.nombre})</span>
                    </div>
                    <div className="flex items-center justify-between pt-1 border-t border-slate-200">
                      <span className="text-slate-500">Bloque Real (Clínico + Buffer):</span>
                      <span className="text-teal-800 font-semibold">{cita.duracion_clinica_min + cita.tiempo_buffer_min} min</span>
                    </div>
                  </div>
                </div>

                {/* Bottom Status & Actions */}
                <div className="space-y-3 pt-3 border-t border-slate-100 pl-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500 font-medium">Estatus:</span>
                    {getEstadoBadge(cita.estado)}
                  </div>

                  {/* Action buttons */}
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {cita.estado !== 'confirmado' && cita.estado !== 'asistio' && cita.estado !== 'cancelado' && (
                      <button
                        onClick={() => onUpdateCitaStatus(cita.id, 'confirmado')}
                        className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 py-1.5 px-2 rounded-lg font-semibold transition-colors cursor-pointer"
                      >
                        Confirmar
                      </button>
                    )}
                    {cita.estado !== 'en_sala' && cita.estado !== 'cancelado' && cita.estado !== 'asistio' && (
                      <button
                        onClick={() => onUpdateCitaStatus(cita.id, 'en_sala')}
                        className="bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 py-1.5 px-2 rounded-lg font-semibold transition-colors cursor-pointer"
                      >
                        En Sala
                      </button>
                    )}
                    {cita.estado !== 'asistio' && cita.estado !== 'cancelado' && (
                      <button
                        onClick={() => onUpdateCitaStatus(cita.id, 'asistio')}
                        className="bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 py-1.5 px-2 rounded-lg font-semibold transition-colors cursor-pointer"
                      >
                        Asistió (Cerrar)
                      </button>
                    )}
                    {cita.estado !== 'no_asistio' && cita.estado !== 'cancelado' && cita.estado !== 'asistio' && (
                      <button
                        onClick={() => onUpdateCitaStatus(cita.id, 'no_asistio')}
                        className="bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 py-1.5 px-2 rounded-lg font-semibold transition-colors cursor-pointer"
                        title="Activa contador de inasistencias (RN-05)"
                      >
                        No Asistió
                      </button>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <button
                      onClick={() => onSimulateSyncConflict(cita.id)}
                      className="text-[11px] text-amber-700 hover:text-amber-800 font-medium underline cursor-pointer"
                    >
                      Simular Conflicto Externo (GCal/iOS)
                    </button>
                    {cita.estado !== 'cancelado' && (
                      <button
                        onClick={() => onUpdateCitaStatus(cita.id, 'cancelado')}
                        className="text-[11px] text-rose-600 hover:text-rose-700 font-medium underline cursor-pointer"
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Matrix View */
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs overflow-x-auto">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Matriz de Ocupación por Sillón y Especialista</h2>
          <div className="min-w-[700px] space-y-4">
            {sillones.map((sillon) => {
              const citasSillon = filteredCitas.filter(c => c.sillon_id === sillon.id);
              return (
                <div key={sillon.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-3 border-b border-slate-200 pb-2">
                    <div className="flex items-center gap-2">
                      <Armchair className="w-5 h-5 text-teal-700" />
                      <span className="font-bold text-slate-900">{sillon.codigo} - {sillon.nombre}</span>
                    </div>
                    <span className="text-xs bg-white text-slate-600 px-2.5 py-1 rounded-md border border-slate-200 font-medium">
                      {citasSillon.length} citas programadas
                    </span>
                  </div>

                  {citasSillon.length === 0 ? (
                    <p className="text-xs text-slate-400 italic py-2">Sin citas en este sillón para los filtros actuales.</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {citasSillon.map(c => {
                        const inicio = new Date(c.inicio_en);
                        return (
                          <div key={c.id} className="bg-white border border-slate-200 rounded-lg p-3 text-xs space-y-1 shadow-xs">
                            <div className="flex justify-between font-semibold text-teal-800">
                              <span>{inicio.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              {getEstadoBadge(c.estado)}
                            </div>
                            <p className="font-bold text-slate-900 truncate">{c.paciente?.nombre_completo}</p>
                            <p className="text-slate-600 truncate">{c.tratamiento?.nombre}</p>
                            <p className="text-teal-700 font-medium">Dr(a). {c.especialista?.nombre_completo}</p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
