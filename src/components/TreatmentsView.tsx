/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Tratamiento } from '../types/database';
import { Sparkles, Clock } from 'lucide-react';

interface TreatmentsViewProps {
  tratamientos: Tratamiento[];
}

export const TreatmentsView: React.FC<TreatmentsViewProps> = ({ tratamientos }) => {
  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-teal-700" />
              Catálogo de Tratamientos y Clasificación Cromática (Sec. 3.2)
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Cada procedimiento define su duración clínica, tiempo de buffer obligatorio para desinfección y color mapeado con Google Calendar.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {tratamientos.map((trat) => (
          <div
            key={trat.id}
            className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs relative overflow-hidden flex flex-col justify-between"
          >
            <div
              className="absolute top-0 left-0 right-0 h-2"
              style={{ backgroundColor: trat.color_hex }}
            />

            <div>
              <div className="flex items-center justify-between mb-3">
                <span
                  className="w-4 h-4 rounded-full shadow-xs border border-slate-200"
                  style={{ backgroundColor: trat.color_hex }}
                  title={`Color Hex: ${trat.color_hex}`}
                />
                <span className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded-md border border-slate-200 font-semibold">
                  Google Color ID: {trat.google_color_id || 'N/A'}
                </span>
              </div>

              <h3 className="text-lg font-bold text-slate-900 mb-1">{trat.nombre}</h3>
              <p className="text-sm text-slate-600 mb-4">{trat.descripcion || 'Sin descripción detallada.'}</p>

              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 space-y-2 text-xs text-slate-700">
                <div className="flex justify-between">
                  <span className="text-slate-500 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-teal-700" /> Duración Clínica:
                  </span>
                  <span className="font-bold text-teal-800">{trat.duracion_clinica_min} min</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Tiempo Buffer (Desinfección):</span>
                  <span className="font-bold text-teal-800">{trat.tiempo_buffer_min} min</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-slate-200">
                  <span className="text-slate-500">Bloque Real en Agenda:</span>
                  <span className="font-bold text-slate-900">{trat.duracion_clinica_min + trat.tiempo_buffer_min} min</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Valoración previa: {trat.requiere_valoracion_previa ? 'Sí (Exigida)' : 'No necesaria'}</span>
              <span className="text-emerald-700 font-semibold">Activo</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
