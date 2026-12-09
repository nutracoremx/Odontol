/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Paciente, NotaClinica, PerfilStaff } from '../types/database';
import { Users, Phone, Mail, FileText, Plus, Lock } from 'lucide-react';

interface PatientsViewProps {
  pacientes: Paciente[];
  notasClinicas: NotaClinica[];
  userRole: string;
  staff: PerfilStaff[];
  onToggleValidation: (pacienteId: string) => void;
  onAddNota: (pacienteId: string, contenido: string, diagnostico: string, receta: string, especialistaId: string) => void;
}

export const PatientsView: React.FC<PatientsViewProps> = ({
  pacientes,
  notasClinicas,
  userRole,
  staff,
  onToggleValidation,
  onAddNota,
}) => {
  const [selectedPacienteId, setSelectedPacienteId] = useState<string | null>(pacientes[0]?.id || null);
  const [showNotaModal, setShowNotaModal] = useState<boolean>(false);
  const [contenidoNota, setContenidoNota] = useState<string>('');
  const [diagnostico, setDiagnostico] = useState<string>('');
  const [receta, setReceta] = useState<string>('');

  const selectedPaciente = pacientes.find(p => p.id === selectedPacienteId);
  const patientNotas = notasClinicas.filter(n => n.paciente_id === selectedPacienteId);

  const canViewClinicalNotes = userRole === 'administrador' || userRole === 'especialista';

  const handleSaveNota = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPacienteId) return;
    const currentStaffId = staff[0]?.id || 'staff-1';
    onAddNota(selectedPacienteId, contenidoNota, diagnostico, receta, currentStaffId);
    setContenidoNota('');
    setDiagnostico('');
    setReceta('');
    setShowNotaModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
        <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <Users className="w-6 h-6 text-teal-700" />
          Base de Datos de Pacientes, Control de No-Shows (RN-05) y Expediente NOM-004
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Deduplicación multi-canal, monitoreo de inasistencias y segregación RBAC estricta (Recepción sin acceso a notas clínicas).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Patients List */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3 h-[650px] overflow-y-auto">
          <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider px-2">Listado de Pacientes</h2>
          {pacientes.map((pac) => (
            <div
              key={pac.id}
              onClick={() => setSelectedPacienteId(pac.id)}
              className={`p-4 rounded-xl border transition-all cursor-pointer ${
                selectedPacienteId === pac.id
                  ? 'bg-teal-50 border-teal-300 shadow-xs'
                  : 'bg-slate-50 border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-slate-900 text-sm">{pac.nombre_completo}</span>
                {pac.requiere_validacion_manual ? (
                  <span className="bg-rose-50 text-rose-800 text-[10px] px-2 py-0.5 rounded-full border border-rose-200 font-bold" title="Exige validación de recepción por reincidencia (RN-05)">
                    Validación Req.
                  </span>
                ) : (
                  <span className="bg-emerald-50 text-emerald-800 text-[10px] px-2 py-0.5 rounded-full border border-emerald-200 font-semibold">
                    Normal
                  </span>
                )}
              </div>

              <div className="space-y-1 text-xs text-slate-600">
                <p className="flex items-center gap-1.5">
                  <Phone className="w-3 h-3 text-teal-700" /> {pac.telefono_e164 || 'Sin tel. E.164'}
                </p>
                <p className="flex items-center gap-1.5">
                  <Mail className="w-3 h-3 text-teal-700" /> {pac.correo || 'Sin correo'}
                </p>
                <div className="flex items-center justify-between pt-1 text-[11px]">
                  <span>No-Shows: <strong className="text-rose-600">{pac.contador_no_shows}</strong></span>
                  <span>Opt-in WA: <strong className={pac.whatsapp_opt_in ? 'text-emerald-700' : 'text-slate-400'}>{pac.whatsapp_opt_in ? 'Sí' : 'No'}</strong></span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Patient Detail & Clinical Notes (RBAC protected) */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col h-[650px] overflow-y-auto">
          {selectedPaciente ? (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-slate-100 gap-3">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">{selectedPaciente.nombre_completo}</h2>
                  <p className="text-sm text-teal-700 mt-0.5 font-medium">Teléfono E.164: {selectedPaciente.telefono_e164 || 'N/A'} | Correo: {selectedPaciente.correo || 'N/A'}</p>
                </div>
                <button
                  onClick={() => onToggleValidation(selectedPaciente.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
                    selectedPaciente.requiere_validacion_manual
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                      : 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
                  }`}
                >
                  {selectedPaciente.requiere_validacion_manual ? 'Quitar Validación Manual' : 'Activar Validación Manual (RN-05)'}
                </button>
              </div>

              {/* Clinical Notes Section with RBAC */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                    <FileText className="w-5 h-5 text-teal-700" /> Expediente Clínico y Notas (NOM-004)
                  </h3>
                  {canViewClinicalNotes && (
                    <button
                      onClick={() => setShowNotaModal(true)}
                      className="bg-teal-700 hover:bg-teal-800 text-white font-semibold px-3 py-1.5 rounded-xl text-xs transition-all flex items-center gap-1 cursor-pointer shadow-xs"
                    >
                      <Plus className="w-4 h-4" /> Nueva Nota Clínica
                    </button>
                  )}
                </div>

                {!canViewClinicalNotes ? (
                  <div className="bg-slate-50 border border-rose-200 rounded-2xl p-8 text-center text-rose-800 space-y-2">
                    <Lock className="w-10 h-10 mx-auto text-rose-600 mb-1" />
                    <p className="font-bold text-base">Acceso Restringido por Políticas RLS (RBAC)</p>
                    <p className="text-xs text-slate-600 max-w-md mx-auto">
                      Tu rol actual (<strong>{userRole}</strong>) no tiene permisos para visualizar notas clínicas sensibles de pacientes, conforme al cumplimiento normativo (SRS v3.0 Sec. 5).
                    </p>
                  </div>
                ) : patientNotas.length === 0 ? (
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8 text-center text-slate-500">
                    <p>No hay notas clínicas registradas para este paciente.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {patientNotas.map((nota) => (
                      <div key={nota.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2 text-sm">
                        <div className="flex items-center justify-between text-xs text-slate-500 border-b border-slate-200 pb-2">
                          <span>Fecha: {new Date(nota.creado_en).toLocaleString()}</span>
                          <span className="text-teal-800 font-semibold">Especialista ID: {nota.especialista_id}</span>
                        </div>
                        <p className="text-slate-900 font-bold">Diagnóstico: <span className="text-teal-700 font-semibold">{nota.diagnostico_clinico || 'N/A'}</span></p>
                        <p className="text-slate-700">Evolución: {nota.evolucion}</p>
                        {nota.notas_privadas && (
                          <div className="bg-white p-3 rounded-lg border border-slate-200 text-xs text-teal-800 font-medium">
                            <strong>Receta / Indicaciones:</strong> {nota.notas_privadas}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-400">
              Selecciona un paciente del listado izquierdo.
            </div>
          )}
        </div>
      </div>

      {/* Add Nota Modal */}
      {showNotaModal && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-xl text-slate-900">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Nueva Nota Clínica de Evolución</h3>
            <form onSubmit={handleSaveNota} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Diagnóstico</label>
                <input
                  type="text"
                  value={diagnostico}
                  onChange={(e) => setDiagnostico(e.target.value)}
                  placeholder="Ej. Caries oclusal en pieza 36"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-800 focus:outline-none focus:border-teal-700"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Evolución / Notas Clínicas</label>
                <textarea
                  value={contenidoNota}
                  onChange={(e) => setContenidoNota(e.target.value)}
                  placeholder="Detalle de la intervención, anestesia aplicada, hallazgos..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-800 focus:outline-none focus:border-teal-700 h-24"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Receta / Indicaciones (Opcional)</label>
                <input
                  type="text"
                  value={receta}
                  onChange={(e) => setReceta(e.target.value)}
                  placeholder="Ej. Ibuprofeno 600mg cada 8 horas por 3 días"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-800 focus:outline-none focus:border-teal-700"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowNotaModal(false)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-sm font-semibold bg-teal-700 hover:bg-teal-800 text-white cursor-pointer shadow-xs"
                >
                  Guardar Nota Clínica
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
