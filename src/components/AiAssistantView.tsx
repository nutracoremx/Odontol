/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ConversacionIA, MensajeIA, CampanaMeta, PerfilStaff } from '../types/database';
import { checkAntiPriceFilter } from '../services/clinicalService';
import { MessageSquare, ShieldAlert, Send, Sparkles, CheckCircle2, Clock, AlertTriangle, UserCheck, Phone, Megaphone, Lock } from 'lucide-react';

interface AiAssistantViewProps {
  conversaciones: ConversacionIA[];
  mensajes: MensajeIA[];
  campanas: CampanaMeta[];
  staff: PerfilStaff[];
  onSendMensaje: (conversacionId: string, contenido: string, remitente: 'usuario' | 'asesor', bloqueadoFiltro: boolean) => void;
  onResolverEscalamiento: (conversacionId: string, motivo: string) => void;
  onTomarControl: (conversacionId: string) => void;
  onOpenAppointmentForPatient: (pacienteId: string) => void;
}

export const AiAssistantView: React.FC<AiAssistantViewProps> = ({
  conversaciones,
  mensajes,
  campanas,
  staff,
  onSendMensaje,
  onResolverEscalamiento,
  onTomarControl,
  onOpenAppointmentForPatient,
}) => {
  const [activeConvId, setActiveConvId] = useState<string>(conversaciones[0]?.id || '');
  const [inputText, setInputText] = useState<string>('');
  const [resolvingModal, setResolvingModal] = useState<boolean>(false);
  const [motivoCierre, setMotivoCierre] = useState<string>('Paciente atendido por teléfono y cita agendada con éxito.');
  const [filterCanal, setFilterCanal] = useState<string>('all');
  const [filterEstado, setFilterEstado] = useState<string>('all');

  const filteredConvs = conversaciones.filter(cv => {
    if (filterCanal !== 'all' && cv.canal !== filterCanal) return false;
    if (filterEstado !== 'all' && cv.estado !== filterEstado) return false;
    return true;
  });

  const activeConv = conversaciones.find(c => c.id === activeConvId);
  const currentMessages = mensajes.filter(m => m.conversacion_id === activeConvId);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeConv) return;

    const userText = inputText.trim();
    setInputText('');

    const isPriceViolation = checkAntiPriceFilter(userText);

    if (isPriceViolation) {
      onSendMensaje(activeConv.id, userText, 'usuario', true);
      setTimeout(() => {
        const safeResponse = 'Para brindarte un presupuesto exacto acorde a tu valoración, un asesor de nuestro consultorio te atenderá en un momento.';
        onSendMensaje(activeConv.id, safeResponse, 'asesor', true);
      }, 500);
    } else {
      onSendMensaje(activeConv.id, userText, 'usuario', false);

      if (activeConv.estado === 'activa_ia') {
        setTimeout(() => {
          let botReply = '¡Hola! Gracias por escribirnos a ClínicaPro. ¿En qué tratamiento o duda te podemos ayudar hoy?';
          if (userText.toLowerCase().includes('cita') || userText.toLowerCase().includes('agendar')) {
            botReply = 'Claro que sí, con gusto te ayudamos a programar tu cita. ¿Prefieres turno matutino o vespertino?';
          }
          onSendMensaje(activeConv.id, botReply, 'asesor', false);
        }, 800);
      }
    }
  };

  const getEstadoConvBadge = (estado: string) => {
    switch (estado) {
      case 'activa_ia':
        return <span className="bg-sky-50 text-sky-800 border border-sky-200 px-2.5 py-0.5 rounded-full text-xs font-semibold flex items-center gap-1"><Sparkles className="w-3 h-3 text-sky-600" /> IA Activa</span>;
      case 'requiere_atencion_humana':
        return <span className="bg-rose-50 text-rose-800 border border-rose-200 px-2.5 py-0.5 rounded-full text-xs font-semibold flex items-center gap-1 animate-pulse"><ShieldAlert className="w-3 h-3 text-rose-600" /> Escalado (Atención Humana)</span>;
      case 'escalada_sla_15':
        return <span className="bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-0.5 rounded-full text-xs font-semibold flex items-center gap-1"><Clock className="w-3 h-3 text-amber-600" /> SLA 15m (Prioritario)</span>;
      case 'escalada_sla_30':
        return <span className="bg-orange-50 text-orange-800 border border-orange-200 px-2.5 py-0.5 rounded-full text-xs font-semibold flex items-center gap-1"><AlertTriangle className="w-3 h-3 text-orange-600" /> SLA 30m (Cortés enviada)</span>;
      case 'resuelta':
        return <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-0.5 rounded-full text-xs font-semibold flex items-center gap-1"><CheckCircle2 className="w-3 h-3 text-emerald-600" /> Resuelta</span>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
        <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <MessageSquare className="w-6 h-6 text-teal-700" />
          Bandeja Omnichannel, Asistente IA y Protección Tarifaria (RN-10 / RN-11)
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Supervisión unificada de Instagram, Messenger, WhatsApp y Web con doble capa anti-filtración de precios y control humano.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Conversations List & Filters */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-4 h-[680px] flex flex-col">
          <div className="space-y-2 pb-3 border-b border-slate-100">
            <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Filtros Canal & Estado</h2>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={filterCanal}
                onChange={(e) => setFilterCanal(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-teal-700"
              >
                <option value="all">Todos canales</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="instagram">Instagram</option>
                <option value="messenger">Messenger</option>
                <option value="web">Web</option>
              </select>

              <select
                value={filterEstado}
                onChange={(e) => setFilterEstado(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-teal-700"
              >
                <option value="all">Todos estados</option>
                <option value="activa_ia">IA Activa</option>
                <option value="requiere_atencion_humana">Escalado</option>
                <option value="resuelta">Resuelta</option>
              </select>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3">
            {filteredConvs.map((conv) => (
              <div
                key={conv.id}
                onClick={() => setActiveConvId(conv.id)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                  activeConvId === conv.id
                    ? 'bg-teal-50 border-teal-300 shadow-xs'
                    : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-bold text-slate-900 text-sm">
                    {conv.paciente?.nombre_completo || conv.identificador_externo}
                  </span>
                  <span className="text-[10px] uppercase bg-white text-teal-800 px-2 py-0.5 rounded border border-slate-200 font-bold">
                    {conv.canal}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-2">
                  {getEstadoConvBadge(conv.estado)}
                  <span className="text-[11px] text-slate-400">
                    {new Date(conv.ultima_interaccion_usuario_en).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chat Window & Anti-Price Middleware simulator */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl shadow-xs flex flex-col h-[680px]">
          {activeConv ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50 rounded-t-2xl">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    {activeConv.paciente?.nombre_completo || activeConv.identificador_externo}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Canal: <span className="uppercase text-teal-700 font-semibold">{activeConv.canal}</span> | Campaña Meta: <span className="text-teal-800 font-medium">{activeConv.campana?.nombre_campana || 'Tráfico Orgánico'}</span>
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  {getEstadoConvBadge(activeConv.estado)}
                  {activeConv.estado !== 'resuelta' && (
                    <button
                      onClick={() => setResolvingModal(true)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-all shadow-xs cursor-pointer"
                    >
                      Resolver y Reactivar IA
                    </button>
                  )}
                </div>
              </div>

              {/* Messages Area */}
              <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50/50">
                {currentMessages.map((msg) => {
                  const isUser = msg.remitente === 'usuario';
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isUser ? 'items-start' : 'items-end'}`}
                    >
                      <div
                        className={`max-w-md rounded-2xl p-4 text-sm shadow-xs ${
                          isUser
                            ? 'bg-white text-slate-800 border border-slate-200 rounded-tl-none'
                            : msg.bloqueado_filtro_precios
                            ? 'bg-rose-50 text-rose-900 border border-rose-200 rounded-tr-none'
                            : 'bg-teal-700 text-white rounded-tr-none'
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{msg.contenido}</p>
                        {msg.bloqueado_filtro_precios && (
                          <div className="mt-2 pt-2 border-t border-rose-200 text-[11px] text-rose-700 font-semibold flex items-center gap-1">
                            <ShieldAlert className="w-3.5 h-3.5" /> [Middleware Anti-Filtración de Precios RN-10 activado]
                          </div>
                        )}
                        {msg.es_plantilla_wa && (
                          <div className="mt-1 text-[10px] text-teal-200 font-mono">
                            [Plantilla WhatsApp: {msg.nombre_plantilla_wa}]
                          </div>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400 mt-1 px-1">
                        {msg.remitente.toUpperCase()} • {new Date(msg.creado_en).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Input Box */}
              <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-200 bg-white rounded-b-2xl flex items-center space-x-3">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Escribe un mensaje de prueba (ej. '¿Cuánto cuesta la resina?' para probar el filtro RN-10)..."
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-800 focus:outline-none focus:border-teal-700"
                />
                <button
                  type="submit"
                  className="bg-teal-700 hover:bg-teal-800 text-white font-semibold px-5 py-3 rounded-xl transition-all shadow-xs flex items-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Enviar</span>
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-400">
              Selecciona una conversación de la izquierda.
            </div>
          )}
        </div>

        {/* Right Sidebar: Patient Context & Quick Actions */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-4 h-[680px] overflow-y-auto">
          <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider border-b border-slate-100 pb-2">
            Contexto del Prospecto
          </h2>

          {activeConv && activeConv.paciente ? (
            <div className="space-y-4 text-xs text-slate-700">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
                <p className="font-bold text-slate-900 text-sm">{activeConv.paciente.nombre_completo}</p>
                <p className="flex items-center gap-1.5 text-slate-600">
                  <Phone className="w-3.5 h-3.5 text-teal-700" /> {activeConv.paciente.telefono_e164 || 'Sin E.164'}
                </p>
                <div className="flex items-center justify-between pt-1 border-t border-slate-200">
                  <span>Opt-in WhatsApp:</span>
                  <strong className={activeConv.paciente.whatsapp_opt_in ? 'text-emerald-700' : 'text-slate-500'}>
                    {activeConv.paciente.whatsapp_opt_in ? 'Sí (Activo)' : 'No'}
                  </strong>
                </div>
                <div className="flex items-center justify-between">
                  <span>No-Shows (Inasistencias):</span>
                  <strong className="text-rose-600">{activeConv.paciente.contador_no_shows}</strong>
                </div>
              </div>

              {activeConv.campana && (
                <div className="bg-teal-50/50 p-3 rounded-xl border border-teal-200 space-y-1">
                  <p className="font-semibold text-teal-900 flex items-center gap-1">
                    <Megaphone className="w-3.5 h-3.5 text-teal-700" /> Campaña Atribuida
                  </p>
                  <p className="font-medium text-slate-900">{activeConv.campana.nombre_campana}</p>
                  <p className="text-[11px] text-slate-500">Ad/Post ID: {activeConv.campana.ad_o_post_id}</p>
                </div>
              )}

              <div className="space-y-2 pt-2">
                <button
                  onClick={() => onTomarControl(activeConv.id)}
                  className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold py-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <UserCheck className="w-4 h-4 text-teal-700" /> Tomar Control (Asesor)
                </button>
                <button
                  onClick={() => onOpenAppointmentForPatient(activeConv.paciente_id || '')}
                  className="w-full bg-teal-700 hover:bg-teal-800 text-white font-semibold py-2.5 rounded-xl transition-all shadow-xs cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4" /> Agendar Cita Directa
                </button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400 italic">Selecciona una conversación con paciente vinculado.</p>
          )}
        </div>
      </div>

      {/* Resolve Modal */}
      {resolvingModal && activeConv && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-xl text-slate-900">
            <h3 className="text-lg font-bold text-slate-900 mb-2">Resolver y Reactivar Asistente IA</h3>
            <p className="text-xs text-slate-600 mb-4">
              Al resolver el escalamiento, el bot IA retomará el control automático de la conversación.
            </p>

            <div className="space-y-3 mb-5">
              <label className="block text-xs font-semibold text-slate-700">Motivo de Cierre de Escalamiento</label>
              <textarea
                value={motivoCierre}
                onChange={(e) => setMotivoCierre(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-800 focus:outline-none focus:border-teal-700 h-24"
                required
              />
            </div>

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setResolvingModal(false)}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  onResolverEscalamiento(activeConv.id, motivoCierre);
                  setResolvingModal(false);
                }}
                className="px-5 py-2 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer shadow-xs"
              >
                Confirmar y Reactivar IA
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
