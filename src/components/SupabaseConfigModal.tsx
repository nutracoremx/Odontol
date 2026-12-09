/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { setSupabaseCredentials, getSupabaseConfigStatus } from '../lib/supabase';
import { X, Database, Check, Copy, Key } from 'lucide-react';

interface SupabaseConfigModalProps {
  onClose: () => void;
}

export const SupabaseConfigModal: React.FC<SupabaseConfigModalProps> = ({ onClose }) => {
  const status = getSupabaseConfigStatus();
  const [url, setUrl] = useState(status.url || '');
  const [anonKey, setAnonKey] = useState('');
  const [copied, setCopied] = useState(false);

  const handleConnect = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url || !anonKey) return;
    setSupabaseCredentials(url, anonKey);
  };

  const sqlSchemaScript = `-- ==========================================
-- SUPABASE COMPLETE SQL SCHEMA (SRS v3.0)
-- ==========================================
create extension if not exists "pgcrypto";
create extension if not exists "btree_gist";

create type rol_usuario as enum ('administrador', 'especialista', 'recepcion');
create type estado_cita as enum ('pendiente', 'confirmado', 'en_sala', 'asistio', 'no_asistio', 'cancelado');
create type estado_sync_externa as enum ('sincronizado', 'pendiente_sync', 'error_sync', 'conflicto_externo');
create type origen_cita as enum ('web', 'ia_meta', 'recepcion', 'google_sync');
create type canal_mensajeria as enum ('instagram', 'messenger', 'whatsapp', 'web');
create type estado_conversacion as enum ('activa_ia', 'requiere_atencion_humana', 'escalada_sla_15', 'escalada_sla_30', 'resuelta');
create type tipo_bloqueo as enum ('comida', 'descanso', 'vacaciones', 'festivo', 'emergencia_doctor', 'mantenimiento_sillon');

create table perfiles_staff (
  id uuid primary key references auth.users(id) on delete cascade,
  nombre_completo text not null,
  correo text not null unique,
  rol rol_usuario not null default 'recepcion',
  google_calendar_id text,
  activo boolean not null default true,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create table sillones (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique,
  nombre text not null,
  activo boolean not null default true,
  creado_en timestamptz not null default now()
);

create table tratamientos (
  id uuid primary key default gen_random_uuid(),
  nombre text not null unique,
  descripcion text,
  duracion_clinica_min integer not null check (duracion_clinica_min > 0),
  tiempo_buffer_min integer not null default 15 check (tiempo_buffer_min >= 0),
  color_hex text not null default '#0891B2',
  google_color_id text,
  requiere_valoracion_previa boolean not null default false,
  activo boolean not null default true,
  creado_en timestamptz not null default now()
);

create table pacientes (
  id uuid primary key default gen_random_uuid(),
  nombre_completo text not null,
  telefono_e164 text unique,
  correo text,
  whatsapp_opt_in boolean not null default false,
  contador_no_shows integer not null default 0,
  requiere_validacion_manual boolean not null default false,
  creado_en timestamptz not null default now()
);

create table citas (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid not null references pacientes(id) on delete restrict,
  especialista_id uuid not null references perfiles_staff(id) on delete restrict,
  sillon_id uuid not null references sillones(id) on delete restrict,
  tratamiento_id uuid not null references tratamientos(id) on delete restrict,
  origen origen_cita not null default 'recepcion',
  estado estado_cita not null default 'pendiente',
  estado_sync estado_sync_externa not null default 'pendiente_sync',
  inicio_en timestamptz not null,
  duracion_clinica_min integer not null,
  tiempo_buffer_min integer not null default 0,
  fin_bloqueo_en timestamptz not null,
  sync_version integer not null default 1,
  creado_en timestamptz not null default now()
);

create table bitacora_auditoria (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid,
  accion text not null,
  entidad text not null,
  valores_nuevos jsonb not null default '{}'::jsonb,
  creado_en timestamptz not null default now()
);
`;

  const copySql = () => {
    navigator.clipboard.writeText(sqlSchemaScript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full p-6 shadow-xl text-slate-900 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Database className="w-5 h-5 text-teal-700" />
            Configuración de Supabase & Esquema SQL
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6">
          <form onSubmit={handleConnect} className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Key className="w-4 h-4 text-teal-700" /> Credenciales de Conexión Supabase
            </h3>
            <p className="text-xs text-slate-600">
              Ingresa tu URL de proyecto y API Key Anon para conectar la plataforma a tu base de datos de producción en Supabase.
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Supabase Project URL</label>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://tu-proyecto.supabase.co"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-teal-700"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Supabase Anon Public API Key</label>
                <input
                  type="password"
                  value={anonKey}
                  onChange={(e) => setAnonKey(e.target.value)}
                  placeholder="eyJhbGciOiJIUzI1NiIs..."
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-teal-700"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="bg-teal-700 hover:bg-teal-800 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-all shadow-xs cursor-pointer"
              >
                Conectar y Reiniciar
              </button>
            </div>
          </form>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm">Script SQL Completo (Supabase PostgreSQL)</h3>
              <button
                onClick={copySql}
                className="flex items-center space-x-1 bg-slate-100 hover:bg-slate-200 text-teal-800 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? '¡Copiado!' : 'Copiar SQL'}</span>
              </button>
            </div>
            <pre className="bg-slate-900 text-teal-300 p-4 rounded-xl text-xs font-mono overflow-x-auto max-h-60 border border-slate-800">
              {sqlSchemaScript}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
