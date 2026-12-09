/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CampanaMeta, Tratamiento } from '../types/database';
import { Megaphone, Plus, Sparkles, CheckCircle2, PauseCircle, PlayCircle, BarChart3 } from 'lucide-react';

interface MetaCampaignsViewProps {
  campanas: CampanaMeta[];
  tratamientos: Tratamiento[];
  onToggleCampana: (id: string) => void;
  onAddCampana: (nova: Omit<CampanaMeta, 'id' | 'creado_en'>) => void;
}

export const MetaCampaignsView: React.FC<MetaCampaignsViewProps> = ({
  campanas,
  tratamientos,
  onToggleCampana,
  onAddCampana,
}) => {
  const [showModal, setShowModal] = useState<boolean>(false);
  const [adPostId, setAdPostId] = useState<string>('');
  const [nombre, setNombre] = useState<string>('');
  const [canalOrigen, setCanalOrigen] = useState<string>('facebook');
  const [tratamientoId, setTratamientoId] = useState<string>(tratamientos[0]?.id || '');
  const [guion, setGuion] = useState<string>('Promoción especial. Derivar consultas económicas a valoración sin dar montos.');
  const [descripcion, setDescripcion] = useState<string>('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adPostId || !nombre || !guion) return;

    onAddCampana({
      ad_o_post_id: adPostId,
      nombre_campana: nombre,
      canal_origen: canalOrigen,
      tratamiento_id: tratamientoId || undefined,
      descripcion_campana: descripcion,
      guion_contexto: guion,
      activa: true,
    });

    setAdPostId('');
    setNombre('');
    setDescripcion('');
    setShowModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Megaphone className="w-6 h-6 text-teal-700" />
            Supervisión y Gestión de Campañas Meta Ads (Sec. 2 & 4.1)
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Atribución de anuncios (Instagram & Facebook Messenger) mediante `ad_o_post_id` para adaptar saludos y triaje clínico automatizado.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center justify-center space-x-2 bg-teal-700 hover:bg-teal-800 text-white font-semibold px-4 py-2.5 rounded-xl transition-all shadow-xs cursor-pointer"
        >
          <Plus className="w-5 h-5" />
          <span>Nueva Campaña Meta</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {campanas.map((camp) => (
          <div key={camp.id} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-teal-700" />

            <div className="flex items-center justify-between">
              <span className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md font-mono font-semibold border border-slate-200">
                Ad/Post ID: {camp.ad_o_post_id}
              </span>
              <button
                onClick={() => onToggleCampana(camp.id)}
                className={`flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full cursor-pointer ${
                  camp.activa ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-slate-100 text-slate-600 border border-slate-200'
                }`}
              >
                {camp.activa ? <PlayCircle className="w-3.5 h-3.5 text-emerald-600" /> : <PauseCircle className="w-3.5 h-3.5 text-slate-500" />}
                {camp.activa ? 'Campaña Activa' : 'Pausada'}
              </button>
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900">{camp.nombre_campana}</h3>
              <p className="text-sm text-slate-600 mt-1">{camp.descripcion_campana || 'Sin descripción.'}</p>
            </div>

            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 text-xs space-y-1.5 text-slate-700">
              <div className="flex justify-between">
                <span className="text-slate-500">Canal de Origen:</span>
                <span className="font-semibold text-slate-900 capitalize">{camp.canal_origen}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Tratamiento Promocionado:</span>
                <span className="font-semibold text-teal-800">{camp.tratamiento?.nombre || 'General'}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 text-xs text-slate-500 space-y-1">
              <p className="font-semibold text-slate-700">Guion de Contexto para el Bot IA:</p>
              <p className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-slate-600 italic">
                "{camp.guion_contexto}"
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Nova Campaña */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-xl text-slate-900">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Registrar Campaña Meta Ads</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Ad ID o Post ID (Único)</label>
                <input
                  type="text"
                  value={adPostId}
                  onChange={(e) => setAdPostId(e.target.value)}
                  placeholder="Ej. FB_AD_993821"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-teal-700"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nombre de la Campaña</label>
                <input
                  type="text"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej. Promo Implantes Mayo"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-teal-700"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Canal Origen</label>
                  <select
                    value={canalOrigen}
                    onChange={(e) => setCanalOrigen(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-teal-700"
                  >
                    <option value="facebook">Facebook Ads</option>
                    <option value="instagram">Instagram DM</option>
                    <option value="ambos">Ambos Canales</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Tratamiento Asociado</label>
                  <select
                    value={tratamientoId}
                    onChange={(e) => setTratamientoId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-teal-700"
                  >
                    {tratamientos.map(t => (
                      <option key={t.id} value={t.id}>{t.nombre}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Guion de Contexto para el Asistente IA</label>
                <textarea
                  value={guion}
                  onChange={(e) => setGuion(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-800 focus:outline-none focus:border-teal-700 h-24"
                  required
                />
              </div>

              <div className="flex justify-end space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-sm font-semibold bg-teal-700 hover:bg-teal-800 text-white cursor-pointer shadow-xs"
                >
                  Guardar Campaña
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
