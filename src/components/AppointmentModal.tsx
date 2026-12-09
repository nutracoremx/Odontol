/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { PerfilStaff, Sillon, Tratamiento, Paciente, Cita, OrigenCita } from '../types/database';
import { X, Calendar, Stethoscope, Armchair, Sparkles, User, AlertCircle } from 'lucide-react';

interface AppointmentModalProps {
  staff: PerfilStaff[];
  sillones: Sillon[];
  tratamientos: Tratamiento[];
  pacientes: Paciente[];
  existingCitas: Cita[];
  initialPacienteId?: string;
  onClose: () => void;
  onSave: (newCita: Omit<Cita, 'id' | 'creado_en' | 'actualizado_en' | 'sync_version' | 'estado_sync'>) => void;
}

export const AppointmentModal: React.FC<AppointmentModalProps> = ({
  staff,
  sillones,
  tratamientos,
  pacientes,
  existingCitas,
  initialPacienteId,
  onClose,
  onSave,
}) => {
  const [pacienteId, setPacienteId] = useState(initialPacienteId || pacientes[0]?.id || '');
  const [especialistaId, setEspecialistaId] = useState(staff.find(s => s.rol === 'especialista')?.id || '');
  const [sillonId, setSillonId] = useState(sillones[0]?.id || '');
  const [tratamientoId, setTratamientoId] = useState(tratamientos[0]?.id || '');
  const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0]);
  const [horaInicio, setHoraInicio] = useState('10:00');
  const [origen, setOrigen] = useState<OrigenCita>('recepcion');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selectedTratamiento = tratamientos.find(t => t.id === tratamientoId) || tratamientos[0];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!pacienteId || !especialistaId || !sillonId || !tratamientoId || !fecha || !horaInicio) {
      setErrorMsg('Por favor completa todos los campos obligatorios.');
      return;
    }

    const inicioDate = new Date(`${fecha}T${horaInicio}:00`);
    if (isNaN(inicioDate.getTime())) {
      setErrorMsg('Fecha u hora inválida.');
      return;
    }

    const now = new Date();
    const diffHours = (inicioDate.getTime() - now.getTime()) / (1000 * 3600);
    if ((origen === 'web' || origen === 'ia_meta') && diffHours < 2) {
      setErrorMsg('Regla RN-04: No se permiten agendamientos autónomos con menos de 2 horas de anticipación. Solo recepción puede forzar urgencias.');
      return;
    }

    const duracionMin = selectedTratamiento.duracion_clinica_min;
    const bufferMin = selectedTratamiento.tiempo_buffer_min;
    const totalMin = duracionMin + bufferMin;

    const finBloqueoDate = new Date(inicioDate.getTime() + totalMin * 60000);

    for (const cita of existingCitas) {
      if (cita.estado === 'cancelado') continue;
      const cInicio = new Date(cita.inicio_en).getTime();
      const cFin = new Date(cita.fin_bloqueo_en).getTime();

      const newStart = inicioDate.getTime();
      const newEnd = finBloqueoDate.getTime();

      const isOverlap = (newStart < cFin) && (newEnd > cInicio);
      if (isOverlap) {
        if (cita.especialista_id === especialistaId) {
          setErrorMsg(`Conflicto de capacidad (RN-01): El especialista seleccionado ya tiene una cita traslapada en este horario.`);
          return;
        }
        if (cita.sillon_id === sillonId) {
          setErrorMsg(`Conflicto de capacidad (RN-01): El sillón seleccionado ya está ocupado en este horario.`);
          return;
        }
      }
    }

    onSave({
      paciente_id: pacienteId,
      especialista_id: especialistaId,
      sillon_id: sillonId,
      tratamiento_id: tratamientoId,
      origen,
      estado: 'pendiente',
      inicio_en: inicioDate.toISOString(),
      duracion_clinica_min: duracionMin,
      tiempo_buffer_min: bufferMin,
      fin_bloqueo_en: finBloqueoDate.toISOString(),
    });
  };

  return (
    <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-xl relative text-slate-900 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-teal-700" />
            Nueva Cita Clínica (Multi-recurso)
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMsg && (
          <div className="mb-4 bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-xl text-sm flex items-start gap-2">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-teal-700" /> Paciente
            </label>
            <select
              value={pacienteId}
              onChange={(e) => setPacienteId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-teal-700"
              required
            >
              {pacientes.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre_completo} {p.telefono_e164 ? `(${p.telefono_e164})` : ''} {p.requiere_validacion_manual ? '[Validación Manual]' : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-teal-700" /> Tratamiento (Define Duración + Buffer RN-02)
            </label>
            <select
              value={tratamientoId}
              onChange={(e) => setTratamientoId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-teal-700"
              required
            >
              {tratamientos.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.nombre} ({t.duracion_clinica_min} min clí. + {t.tiempo_buffer_min} min buffer)
                </option>
              ))}
            </select>
            {selectedTratamiento && (
              <p className="text-xs text-teal-800 mt-1 font-medium">
                Bloque total en agenda: <span className="font-bold">{selectedTratamiento.duracion_clinica_min + selectedTratamiento.tiempo_buffer_min} minutos</span>
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                <Stethoscope className="w-3.5 h-3.5 text-teal-700" /> Especialista Asignado
              </label>
              <select
                value={especialistaId}
                onChange={(e) => setEspecialistaId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-teal-700"
                required
              >
                {staff.filter(s => s.rol === 'especialista').map((s) => (
                  <option key={s.id} value={s.id}>{s.nombre_completo}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                <Armchair className="w-3.5 h-3.5 text-teal-700" /> Sillón Compatible (RN-01)
              </label>
              <select
                value={sillonId}
                onChange={(e) => setSillonId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-teal-700"
                required
              >
                {sillones.map((s) => (
                  <option key={s.id} value={s.id}>{s.codigo} - {s.nombre}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Fecha de Cita</label>
              <input
                type="date"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-teal-700"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Hora de Inicio</label>
              <input
                type="time"
                value={horaInicio}
                onChange={(e) => setHoraInicio(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-teal-700"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Origen de la Cita</label>
            <select
              value={origen}
              onChange={(e) => setOrigen(e.target.value as OrigenCita)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-teal-700"
            >
              <option value="recepcion">Recepción (Presencial / Teléfono)</option>
              <option value="web">Portal Web Paciente</option>
              <option value="ia_meta">Asistente IA (Instagram / Messenger)</option>
            </select>
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-sm font-semibold bg-teal-700 hover:bg-teal-800 text-white cursor-pointer shadow-xs"
            >
              Guardar y Bloquear en Agenda
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
