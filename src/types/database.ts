/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type RolUsuario = 'administrador' | 'especialista' | 'recepcion';

export type EstadoCita = 
  | 'pendiente' 
  | 'confirmado' 
  | 'en_sala' 
  | 'asistio' 
  | 'no_asistio' 
  | 'cancelado';

export type EstadoSyncExterna = 
  | 'sincronizado' 
  | 'pendiente_sync' 
  | 'error_sync' 
  | 'conflicto_externo';

export type OrigenCita = 'web' | 'ia_meta' | 'recepcion' | 'google_sync';

export type CanalMensajeria = 'instagram' | 'messenger' | 'whatsapp' | 'web';

export type EstadoConversacion = 
  | 'activa_ia' 
  | 'requiere_atencion_humana' 
  | 'escalada_sla_15' 
  | 'escalada_sla_30' 
  | 'resuelta';

export type TipoBloqueo = 
  | 'comida' 
  | 'descanso' 
  | 'vacaciones' 
  | 'festivo' 
  | 'emergencia_doctor' 
  | 'mantenimiento_sillon';

export interface PerfilStaff {
  id: string;
  nombre_completo: string;
  correo: string;
  rol: RolUsuario;
  google_calendar_id?: string;
  activo: boolean;
  creado_en: string;
  actualizado_en: string;
}

export interface Sillon {
  id: string;
  codigo: string;
  nombre: string;
  activo: boolean;
  creado_en: string;
}

export interface Tratamiento {
  id: string;
  nombre: string;
  descripcion?: string;
  duracion_clinica_min: number;
  tiempo_buffer_min: number;
  color_hex: string;
  google_color_id?: string;
  requiere_valoracion_previa: boolean;
  activo: boolean;
  creado_en: string;
}

export interface Paciente {
  id: string;
  nombre_completo: string;
  telefono_e164?: string;
  correo?: string;
  fecha_nacimiento?: string;
  whatsapp_opt_in: boolean;
  whatsapp_opt_in_at?: string;
  contador_no_shows: number;
  requiere_validacion_manual: boolean;
  ultimo_especialista_id?: string;
  anonimizado_en?: string;
  creado_en: string;
  actualizado_en: string;
}

export interface Cita {
  id: string;
  paciente_id: string;
  especialista_id: string;
  sillon_id: string;
  tratamiento_id: string;
  origen: OrigenCita;
  estado: EstadoCita;
  estado_sync: EstadoSyncExterna;
  inicio_en: string;
  duracion_clinica_min: number;
  tiempo_buffer_min: number;
  fin_bloqueo_en: string;
  confirmada_en?: string;
  llegada_en?: string;
  cancelada_en?: string;
  motivo_cancelacion?: string;
  google_event_id?: string;
  sync_version: number;
  detalle_conflicto?: string;
  creado_por?: string;
  creado_en: string;
  actualizado_en: string;

  paciente?: Paciente;
  especialista?: PerfilStaff;
  sillon?: Sillon;
  tratamiento?: Tratamiento;
}

export interface ListaEsperaUrgencias {
  id: string;
  cita_liberada_id?: string;
  especialista_id: string;
  sillon_id: string;
  inicio_en: string;
  fin_bloqueo_en: string;
  prioridad_hasta: string; // 60 min priority
  liberado_a_bot: boolean;
  asignado_a_cita_id?: string;
  creado_en: string;

  especialista?: PerfilStaff;
  sillon?: Sillon;
}

export interface CampanaMeta {
  id: string;
  ad_o_post_id: string;
  nombre_campana: string;
  canal_origen: string;
  tratamiento_id?: string;
  descripcion_campana?: string;
  guion_contexto: string;
  activa: boolean;
  creado_en: string;

  tratamiento?: Tratamiento;
}

export interface ConversacionIA {
  id: string;
  paciente_id?: string;
  canal: CanalMensajeria;
  identificador_externo: string;
  campana_id?: string;
  estado: EstadoConversacion;
  etiqueta_intencion: string;
  cita_generada_id?: string;
  ultima_interaccion_usuario_en: string;
  ventana_24h_expira_en: string;
  escalada_en?: string;
  alerta_sla_15_en?: string;
  cortesia_sla_30_enviada_en?: string;
  auto_reactivacion_en?: string;
  asignada_a?: string;
  motivo_cierre_escalacion?: string;
  resuelta_en?: string;
  creado_en: string;
  actualizado_en: string;

  paciente?: Paciente;
  campana?: CampanaMeta;
  asesor?: PerfilStaff;
}

export interface MensajeIA {
  id: string;
  conversacion_id: string;
  remitente: 'usuario' | 'bot_ia' | 'asesor' | 'sistema';
  contenido: string;
  bloqueado_filtro_precios: boolean;
  es_plantilla_wa: boolean;
  nombre_plantilla_wa?: string;
  meta_message_id?: string;
  metadata?: Record<string, any>;
  creado_en: string;
}

export interface NotaClinica {
  id: string;
  cita_id: string;
  paciente_id: string;
  especialista_id: string;
  motivo_consulta?: string;
  diagnostico_clinico?: string;
  notas_privadas?: string;
  evolucion?: string;
  conservar_hasta: string;
  creado_en: string;
  actualizado_en: string;
}

export interface BitacoraAuditoria {
  id: string;
  usuario_id?: string;
  rol_actor?: string;
  accion: string;
  entidad: string;
  entidad_id?: string;
  valores_anteriores?: Record<string, any>;
  valores_nuevos?: Record<string, any>;
  creado_en: string;
}
