/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  PerfilStaff, Sillon, Tratamiento, Paciente, Cita, 
  ConversacionIA, MensajeIA, NotaClinica, BitacoraAuditoria, CampanaMeta, ListaEsperaUrgencias 
} from '../types/database';
import { supabase } from '../lib/supabase';

const INITIAL_STAFF: PerfilStaff[] = [
  { id: 'staff-1', nombre_completo: 'Dra. Sofía Valenzuela', correo: 'sofia@clinicadental.com', rol: 'especialista', google_calendar_id: 'primary', activo: true, creado_en: new Date().toISOString(), actualizado_en: new Date().toISOString() },
  { id: 'staff-2', nombre_completo: 'Dr. Alejandro Morales', correo: 'alejandro@clinicadental.com', rol: 'especialista', google_calendar_id: 'primary', activo: true, creado_en: new Date().toISOString(), actualizado_en: new Date().toISOString() },
  { id: 'staff-3', nombre_completo: 'Lic. Mariana Garza (Recepción)', correo: 'recepcion@clinicadental.com', rol: 'recepcion', activo: true, creado_en: new Date().toISOString(), actualizado_en: new Date().toISOString() },
  { id: 'staff-4', nombre_completo: 'Admin General', correo: 'admin@clinicadental.com', rol: 'administrador', activo: true, creado_en: new Date().toISOString(), actualizado_en: new Date().toISOString() },
];

const INITIAL_SILLONES: Sillon[] = [
  { id: 'silllon-1', codigo: 'S-01', nombre: 'Sillón Principal A (Odontología General)', activo: true, creado_en: new Date().toISOString() },
  { id: 'silllon-2', codigo: 'S-02', nombre: 'Sillón Quirúrgico B (Implantes / Cirugía)', activo: true, creado_en: new Date().toISOString() },
  { id: 'silllon-3', codigo: 'S-03', nombre: 'Sillón Ortodoncia C', activo: true, creado_en: new Date().toISOString() },
];

const INITIAL_TRATAMIENTOS: Tratamiento[] = [
  { id: 'trat-1', nombre: 'Resina Estética Fotopolimerizable', descripcion: 'Restauración estética con luz halógena', duracion_clinica_min: 45, tiempo_buffer_min: 15, color_hex: '#0891B2', google_color_id: '1', requiere_valoracion_previa: false, activo: true, creado_en: new Date().toISOString() },
  { id: 'trat-2', nombre: 'Extracción Simple / Quirúrgica', descripcion: 'Exodoncia dental con anestesia local', duracion_clinica_min: 60, tiempo_buffer_min: 20, color_hex: '#7C3AED', google_color_id: '3', requiere_valoracion_previa: false, activo: true, creado_en: new Date().toISOString() },
  { id: 'trat-3', nombre: 'Limpieza / Profilaxis con Ultrasonido', descripcion: 'Eliminación de sarro y pulido coronal', duracion_clinica_min: 30, tiempo_buffer_min: 10, color_hex: '#0F766E', google_color_id: '2', requiere_valoracion_previa: false, activo: true, creado_en: new Date().toISOString() },
  { id: 'trat-4', nombre: 'Valoración / Diagnóstico Integral', descripcion: 'Consulta inicial y plan de tratamiento', duracion_clinica_min: 30, tiempo_buffer_min: 10, color_hex: '#D97706', google_color_id: '5', requiere_valoracion_previa: false, activo: true, creado_en: new Date().toISOString() },
];

const INITIAL_PACIENTES: Paciente[] = [
  { id: 'pac-1', nombre_completo: 'Carlos Eduardo Ramírez', telefono_e164: '+525512345678', correo: 'carlos.ramirez@example.com', whatsapp_opt_in: true, whatsapp_opt_in_at: new Date().toISOString(), contador_no_shows: 0, requiere_validacion_manual: false, ultimo_especialista_id: 'staff-1', creado_en: new Date().toISOString(), actualizado_en: new Date().toISOString() },
  { id: 'pac-2', nombre_completo: 'María Fernanda Cárdenas', telefono_e164: '+525598765432', correo: 'mafer.cardenas@example.com', whatsapp_opt_in: true, whatsapp_opt_in_at: new Date().toISOString(), contador_no_shows: 1, requiere_validacion_manual: false, ultimo_especialista_id: 'staff-2', creado_en: new Date().toISOString(), actualizado_en: new Date().toISOString() },
  { id: 'pac-3', nombre_completo: 'Roberto Sada Garza', telefono_e164: '+528187654321', correo: 'roberto.sada@example.com', whatsapp_opt_in: false, contador_no_shows: 2, requiere_validacion_manual: true, ultimo_especialista_id: 'staff-1', creado_en: new Date().toISOString(), actualizado_en: new Date().toISOString() },
];

const getTodayAt = (hour: number, minute: number = 0) => {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
};

const INITIAL_CITAS: Cita[] = [
  {
    id: 'cita-1',
    paciente_id: 'pac-1',
    especialista_id: 'staff-1',
    sillon_id: 'silllon-1',
    tratamiento_id: 'trat-1',
    origen: 'web',
    estado: 'confirmado',
    estado_sync: 'sincronizado',
    inicio_en: getTodayAt(10, 0),
    duracion_clinica_min: 45,
    tiempo_buffer_min: 15,
    fin_bloqueo_en: getTodayAt(11, 0),
    confirmada_en: new Date().toISOString(),
    google_event_id: 'gcal_ev_101',
    sync_version: 1,
    creado_en: new Date().toISOString(),
    actualizado_en: new Date().toISOString(),
  },
  {
    id: 'cita-2',
    paciente_id: 'pac-2',
    especialista_id: 'staff-2',
    sillon_id: 'silllon-2',
    tratamiento_id: 'trat-2',
    origen: 'ia_meta',
    estado: 'pendiente',
    estado_sync: 'pendiente_sync',
    inicio_en: getTodayAt(12, 0),
    duracion_clinica_min: 60,
    tiempo_buffer_min: 20,
    fin_bloqueo_en: getTodayAt(13, 20),
    google_event_id: 'gcal_ev_102',
    sync_version: 1,
    creado_en: new Date().toISOString(),
    actualizado_en: new Date().toISOString(),
  },
];

const INITIAL_CAMPANAS: CampanaMeta[] = [
  { id: 'camp-1', ad_o_post_id: 'FB_AD_889231', nombre_campana: 'Campaña Sonrisa Brillante - Resinas 2x1', canal_origen: 'facebook', tratamiento_id: 'trat-1', descripcion_campana: 'Promoción de resinas estéticas en Facebook Ads', guion_contexto: 'Promoción de resinas estéticas. Atender dudas sobre procedimiento sin dar precios exactos.', activa: true, creado_en: new Date().toISOString() },
  { id: 'camp-2', ad_o_post_id: 'IG_REEL_441290', nombre_campana: 'Implantes y Extracciones Seguras', canal_origen: 'instagram', tratamiento_id: 'trat-2', descripcion_campana: 'Reel promocional de cirugías e implantes', guion_contexto: 'Promoción de cirugías bucales y extracciones. Derivar tarifas a valoración clínica.', activa: true, creado_en: new Date().toISOString() },
];

const INITIAL_ESPERA: ListaEsperaUrgencias[] = [
  {
    id: 'esp-1',
    especialista_id: 'staff-1',
    sillon_id: 'silllon-1',
    inicio_en: getTodayAt(16, 0),
    fin_bloqueo_en: getTodayAt(17, 0),
    prioridad_hasta: new Date(Date.now() + 45 * 60000).toISOString(),
    liberado_a_bot: false,
    creado_en: new Date().toISOString(),
  }
];

const INITIAL_CONVERSACIONES: ConversacionIA[] = [
  {
    id: 'conv-1',
    paciente_id: 'pac-2',
    canal: 'whatsapp',
    identificador_externo: '+525598765432',
    campana_id: 'camp-1',
    estado: 'requiere_atencion_humana',
    etiqueta_intencion: 'precio',
    ultima_interaccion_usuario_en: new Date(Date.now() - 10 * 60000).toISOString(),
    ventana_24h_expira_en: new Date(Date.now() + 14 * 3600000).toISOString(),
    escalada_en: new Date(Date.now() - 10 * 60000).toISOString(),
    creado_en: new Date(Date.now() - 30 * 60000).toISOString(),
    actualizado_en: new Date(Date.now() - 10 * 60000).toISOString(),
  },
  {
    id: 'conv-2',
    paciente_id: 'pac-3',
    canal: 'instagram',
    identificador_externo: 'ig_roberto_sada',
    campana_id: 'camp-2',
    estado: 'activa_ia',
    etiqueta_intencion: 'agendamiento',
    ultima_interaccion_usuario_en: new Date(Date.now() - 5 * 60000).toISOString(),
    ventana_24h_expira_en: new Date(Date.now() + 20 * 3600000).toISOString(),
    creado_en: new Date(Date.now() - 120 * 60000).toISOString(),
    actualizado_en: new Date(Date.now() - 5 * 60000).toISOString(),
  }
];

const INITIAL_MENSAJES: MensajeIA[] = [
  {
    id: 'msg-1',
    conversacion_id: 'conv-1',
    remitente: 'usuario',
    contenido: 'Hola, ¿cuánto cuesta la resina dental con la promoción de la publicidad?',
    bloqueado_filtro_precios: false,
    es_plantilla_wa: false,
    creado_en: new Date(Date.now() - 12 * 60000).toISOString(),
  },
  {
    id: 'msg-2',
    conversacion_id: 'conv-1',
    remitente: 'bot_ia',
    contenido: 'Para brindarte un presupuesto exacto acorde a tu valoración, un asesor de nuestro consultorio te atenderá en un momento.',
    bloqueado_filtro_precios: true,
    es_plantilla_wa: false,
    creado_en: new Date(Date.now() - 11 * 60000).toISOString(),
  },
  {
    id: 'msg-3',
    conversacion_id: 'conv-2',
    remitente: 'usuario',
    contenido: 'Quisiera agendar una cita para limpieza dental esta semana por favor.',
    bloqueado_filtro_precios: false,
    es_plantilla_wa: false,
    creado_en: new Date(Date.now() - 10 * 60000).toISOString(),
  },
  {
    id: 'msg-4',
    conversacion_id: 'conv-2',
    remitente: 'bot_ia',
    contenido: '¡Hola! Claro que sí, con gusto te ayudo a agendar tu profilaxis. ¿Prefieres matutino o vespertino?',
    bloqueado_filtro_precios: false,
    es_plantilla_wa: false,
    creado_en: new Date(Date.now() - 9 * 60000).toISOString(),
  },
];

const INITIAL_AUDITORIA: BitacoraAuditoria[] = [
  {
    id: 'aud-1',
    usuario_id: 'staff-3',
    rol_actor: 'recepcion',
    accion: 'ESCALAMIENTO_IA',
    entidad: 'conversaciones_ia',
    entidad_id: 'conv-1',
    valores_nuevos: { motivo: 'Consulta tarifaria bloqueada por filtro anti-precios (RN-10)' },
    creado_en: new Date(Date.now() - 10 * 60000).toISOString(),
  }
];

function loadStorage<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(`clinic_v3_${key}`);
    if (item) return JSON.parse(item);
  } catch (e) {}
  return fallback;
}

function saveStorage<T>(key: string, data: T) {
  try {
    localStorage.setItem(`clinic_v3_${key}`, JSON.stringify(data));
  } catch (e) {}
}

export const StorageService = {
  getStaff: (): PerfilStaff[] => loadStorage('staff', INITIAL_STAFF),
  saveStaff: (data: PerfilStaff[]) => saveStorage('staff', data),

  getSillones: (): Sillon[] => loadStorage('sillones', INITIAL_SILLONES),
  saveSillones: (data: Sillon[]) => saveStorage('sillones', data),

  getTratamientos: (): Tratamiento[] => loadStorage('tratamientos', INITIAL_TRATAMIENTOS),
  saveTratamientos: (data: Tratamiento[]) => saveStorage('tratamientos', data),

  getPacientes: (): Paciente[] => loadStorage('pacientes', INITIAL_PACIENTES),
  savePacientes: (data: Paciente[]) => saveStorage('pacientes', data),

  getCitas: (): Cita[] => {
    const citas = loadStorage('citas', INITIAL_CITAS);
    const staff = StorageService.getStaff();
    const sillones = StorageService.getSillones();
    const tratamientos = StorageService.getTratamientos();
    const pacientes = StorageService.getPacientes();

    return citas.map(c => ({
      ...c,
      paciente: pacientes.find(p => p.id === c.paciente_id),
      especialista: staff.find(s => s.id === c.especialista_id),
      sillon: sillones.find(s => s.id === c.sillon_id),
      tratamiento: tratamientos.find(t => t.id === c.tratamiento_id),
    }));
  },
  saveCitas: (data: Cita[]) => saveStorage('citas', data),

  getCampanas: (): CampanaMeta[] => {
    const campanas = loadStorage('campanas', INITIAL_CAMPANAS);
    const tratamientos = StorageService.getTratamientos();
    return campanas.map(cp => ({
      ...cp,
      tratamiento: tratamientos.find(t => t.id === cp.tratamiento_id),
    }));
  },
  saveCampanas: (data: CampanaMeta[]) => saveStorage('campanas', data),

  getEspera: (): ListaEsperaUrgencias[] => {
    const espera = loadStorage('espera', INITIAL_ESPERA);
    const staff = StorageService.getStaff();
    const sillones = StorageService.getSillones();
    return espera.map(e => ({
      ...e,
      especialista: staff.find(s => s.id === e.especialista_id),
      sillon: sillones.find(s => s.id === e.sillon_id),
    }));
  },
  saveEspera: (data: ListaEsperaUrgencias[]) => saveStorage('espera', data),

  getConversaciones: (): ConversacionIA[] => {
    const convs = loadStorage('conversaciones', INITIAL_CONVERSACIONES);
    const pacientes = StorageService.getPacientes();
    const campanas = StorageService.getCampanas();
    const staff = StorageService.getStaff();
    return convs.map(cv => ({
      ...cv,
      paciente: pacientes.find(p => p.id === cv.paciente_id),
      campana: campanas.find(c => c.id === cv.campana_id),
      asesor: staff.find(s => s.id === cv.asignada_a),
    }));
  },
  saveConversaciones: (data: ConversacionIA[]) => saveStorage('conversaciones', data),

  getMensajes: (convId?: string): MensajeIA[] => {
    const msgs = loadStorage('mensajes', INITIAL_MENSAJES);
    if (convId) return msgs.filter(m => m.conversacion_id === convId);
    return msgs;
  },
  saveMensajes: (data: MensajeIA[]) => saveStorage('mensajes', data),

  getAuditoria: (): BitacoraAuditoria[] => loadStorage('auditoria', INITIAL_AUDITORIA),
  saveAuditoria: (data: BitacoraAuditoria[]) => saveStorage('auditoria', data),
};

export function checkAntiPriceFilter(text: string): boolean {
  const priceKeywords = [
    '\\$', 'mxn', 'usd', 'pesos', 'precio', 'cuesta', 'tarifa', 
    'costo', 'descuento', 'promocion', 'rebaja', 'cotizacion', 'cuanto vale'
  ];
  const lower = text.toLowerCase();
  for (const kw of priceKeywords) {
    const regex = new RegExp(kw, 'i');
    if (regex.test(lower)) {
      return true;
    }
  }
  if (/\d+/.test(lower) && (lower.includes('cost') || lower.includes('paga') || lower.includes('pesos') || lower.includes('$'))) {
    return true;
  }
  return false;
}
