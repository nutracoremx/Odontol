/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BitacoraAuditoria, Cita, ConversacionIA } from '../types/database';
import { ShieldAlert, BarChart3, Database } from 'lucide-react';

interface AuditMetricsViewProps {
  auditoria: BitacoraAuditoria[];
  citas: Cita[];
  conversaciones: ConversacionIA[];
  onOpenConfig: () => void;
}

export const AuditMetricsView: React.FC<AuditMetricsViewProps> = ({
  auditoria,
  citas,
  conversaciones,
  onOpenConfig,
}) => {
  const totalCitas = citas.length;
  const confirmadas = citas.filter(c => c.estado === 'confirmado' || c.estado === 'asistio').length;
  const noShows = citas.filter(c => c.estado === 'no_asistio').length;
  const escaladas = conversaciones.filter(c => c.estado === 'requiere_atencion_humana' || c.estado === 'escalada_sla_15').length;

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
        <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-teal-700" />
          Métricas Operativas, Auditoría Inmutable y Seguridad (Sec. 5)
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Trazabilidad completa con registros inmutables protegidos mediante triggers anti-mutación y métricas de conversión clínica y de IA.
        </p>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <p className="text-xs text-slate-500 font-semibold">Citas Totales Registradas</p>
          <p className="text-3xl font-bold text-slate-900 mt-2">{totalCitas}</p>
          <span className="text-xs text-teal-700 mt-2 inline-block font-medium">Protegidas con Exclusión GIST (RN-01)</span>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <p className="text-xs text-slate-500 font-semibold">Tasa de Confirmación & Asistencia</p>
          <p className="text-3xl font-bold text-emerald-700 mt-2">
            {totalCitas > 0 ? Math.round((confirmadas / totalCitas) * 100) : 0}%
          </p>
          <span className="text-xs text-emerald-800 mt-2 inline-block font-medium">{confirmadas} citas confirmadas / asistidas</span>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <p className="text-xs text-slate-500 font-semibold">Inasistencias (No-Shows / RN-05)</p>
          <p className="text-3xl font-bold text-rose-600 mt-2">{noShows}</p>
          <span className="text-xs text-rose-700 mt-2 inline-block font-medium">Activación automática de validación</span>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <p className="text-xs text-slate-500 font-semibold">Chats Escalados a Asesor</p>
          <p className="text-3xl font-bold text-amber-600 mt-2">{escaladas}</p>
          <span className="text-xs text-amber-700 mt-2 inline-block font-medium">Bajo protocolo human-in-the-loop (RN-11)</span>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-teal-700" />
            Bitácora de Auditoría Inmutable (Triggers UPDATE/DELETE bloqueados)
          </h2>
          <button
            onClick={onOpenConfig}
            className="flex items-center space-x-1.5 bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold px-3.5 py-2 rounded-xl transition-all cursor-pointer shadow-xs"
          >
            <Database className="w-4 h-4" />
            <span>Ver Script SQL Supabase</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-3 font-semibold">Timestamp (UTC)</th>
                <th className="p-3 font-semibold">Acción Registrada</th>
                <th className="p-3 font-semibold">Entidad Afectada</th>
                <th className="p-3 font-semibold">Detalles / Contexto de Seguridad</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {auditoria.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/50">
                  <td className="p-3 whitespace-nowrap">{new Date(item.creado_en).toLocaleString()}</td>
                  <td className="p-3 font-bold text-teal-800">{item.accion}</td>
                  <td className="p-3 font-mono text-slate-600">{item.entidad}</td>
                  <td className="p-3 text-slate-600">{JSON.stringify(item.valores_nuevos || {})}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
