/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  PerfilStaff, Sillon, Tratamiento, Paciente, Cita, 
  ConversacionIA, MensajeIA, NotaClinica, BitacoraAuditoria, CampanaMeta, ListaEsperaUrgencias, EstadoCita 
} from './types/database';
import { StorageService } from './services/clinicalService';
import { Navbar } from './components/Navbar';
import { AgendaView } from './components/AgendaView';
import { MetaCampaignsView } from './components/MetaCampaignsView';
import { AiAssistantView } from './components/AiAssistantView';
import { ListaEsperaView } from './components/ListaEsperaView';
import { TreatmentsView } from './components/TreatmentsView';
import { PatientsView } from './components/PatientsView';
import { AuditMetricsView } from './components/AuditMetricsView';
import { AppointmentModal } from './components/AppointmentModal';
import { SupabaseConfigModal } from './components/SupabaseConfigModal';

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>('agenda');
  const [userRole, setUserRole] = useState<string>('administrador');
  const [showConfigModal, setShowConfigModal] = useState<boolean>(false);
  const [showAppointmentModal, setShowAppointmentModal] = useState<boolean>(false);
  const [initialAppointmentPacienteId, setInitialAppointmentPacienteId] = useState<string | undefined>(undefined);

  const [staff, setStaff] = useState<PerfilStaff[]>([]);
  const [sillones, setSillones] = useState<Sillon[]>([]);
  const [tratamientos, setTratamientos] = useState<Tratamiento[]>([]);
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [citas, setCitas] = useState<Cita[]>([]);
  const [campanas, setCampanas] = useState<CampanaMeta[]>([]);
  const [espera, setEspera] = useState<ListaEsperaUrgencias[]>([]);
  const [conversaciones, setConversaciones] = useState<ConversacionIA[]>([]);
  const [mensajes, setMensajes] = useState<MensajeIA[]>([]);
  const [notasClinicas, setNotasClinicas] = useState<NotaClinica[]>([]);
  const [auditoria, setAuditoria] = useState<BitacoraAuditoria[]>([]);

  useEffect(() => {
    setStaff(StorageService.getStaff());
    setSillones(StorageService.getSillones());
    setTratamientos(StorageService.getTratamientos());
    setPacientes(StorageService.getPacientes());
    setCitas(StorageService.getCitas());
    setCampanas(StorageService.getCampanas());
    setEspera(StorageService.getEspera());
    setConversaciones(StorageService.getConversaciones());
    setMensajes(StorageService.getMensajes());
    setAuditoria(StorageService.getAuditoria());
  }, []);

  const handleUpdateCitaStatus = (citaId: string, newEstado: EstadoCita) => {
    const updated = citas.map(c => {
      if (c.id === citaId) {
        const updatedCita = {
          ...c,
          estado: newEstado,
          actualizado_en: new Date().toISOString(),
        };

        if (newEstado === 'no_asistio') {
          const pac = pacientes.find(p => p.id === c.paciente_id);
          if (pac) {
            const newNoShows = pac.contador_no_shows + 1;
            const reqVal = newNoShows >= 2 ? true : pac.requiere_validacion_manual;
            const updatedPacs = pacientes.map(p => p.id === pac.id ? { ...p, contador_no_shows: newNoShows, requiere_validacion_manual: reqVal } : p);
            setPacientes(updatedPacs);
            StorageService.savePacientes(updatedPacs);
          }
        } else if (newEstado === 'cancelado') {
          // RN-07: check cancellation window
          const inicio = new Date(c.inicio_en).getTime();
          const diffHours = (inicio - Date.now()) / (1000 * 3600);
          if (diffHours <= 24 && diffHours > 0) {
            // Add to waiting list (lista_espera_urgencias)
            const nuevaEspera: ListaEsperaUrgencias = {
              id: `esp-${Date.now()}`,
              cita_liberada_id: c.id,
              especialista_id: c.especialista_id,
              sillon_id: c.sillon_id,
              inicio_en: c.inicio_en,
              fin_bloqueo_en: c.fin_bloqueo_en,
              prioridad_hasta: new Date(Date.now() + 60 * 60000).toISOString(),
              liberado_a_bot: false,
              creado_en: new Date().toISOString(),
            };
            const updatedEspera = [nuevaEspera, ...espera];
            setEspera(updatedEspera);
            StorageService.saveEspera(updatedEspera);
          }
        }
        return updatedCita;
      }
      return c;
    });
    setCitas(updated);
    StorageService.saveCitas(updated);
  };

  const handleSimulateSyncConflict = (citaId: string) => {
    const updated = citas.map(c => {
      if (c.id === citaId) {
        return {
          ...c,
          estado_sync: 'conflicto_externo' as const,
          detalle_conflicto: 'Modificación externa detectada en Google Calendar / iOS fuera de jornada o traslapada.',
          actualizado_en: new Date().toISOString(),
        };
      }
      return c;
    });
    setCitas(updated);
    StorageService.saveCitas(updated);
  };

  const handleSaveAppointment = (newCitaData: Omit<Cita, 'id' | 'creado_en' | 'actualizado_en' | 'sync_version' | 'estado_sync'>) => {
    const newCita: Cita = {
      ...newCitaData,
      id: `cita-${Date.now()}`,
      estado_sync: 'sincronizado',
      sync_version: 1,
      creado_en: new Date().toISOString(),
      actualizado_en: new Date().toISOString(),
    };

    const updated = [newCita, ...citas];
    setCitas(updated);
    StorageService.saveCitas(updated);
    setShowAppointmentModal(false);
    setInitialAppointmentPacienteId(undefined);

    const newAudit: BitacoraAuditoria = {
      id: `aud-${Date.now()}`,
      usuario_id: staff[0]?.id,
      rol_actor: userRole,
      accion: 'CREAR_CITA',
      entidad: 'citas',
      entidad_id: newCita.id,
      valores_nuevos: { origen: newCita.origen, inicio: newCita.inicio_en },
      creado_en: new Date().toISOString(),
    };
    const updatedAud = [newAudit, ...auditoria];
    setAuditoria(updatedAud);
    StorageService.saveAuditoria(updatedAud);
  };

  const handleSendMensaje = (conversacionId: string, contenido: string, remitente: 'usuario' | 'asesor', bloqueadoFiltro: boolean) => {
    const newMsg: MensajeIA = {
      id: `msg-${Date.now()}`,
      conversacion_id: conversacionId,
      remitente,
      contenido,
      bloqueado_filtro_precios: bloqueadoFiltro,
      es_plantilla_wa: false,
      creado_en: new Date().toISOString(),
    };

    const updatedMsgs = [...mensajes, newMsg];
    setMensajes(updatedMsgs);
    StorageService.saveMensajes(updatedMsgs);

    if (bloqueadoFiltro) {
      const updatedConvs = conversaciones.map(cv => {
        if (cv.id === conversacionId) {
          return {
            ...cv,
            estado: 'requiere_atencion_humana' as const,
            escalada_en: new Date().toISOString(),
            actualizado_en: new Date().toISOString(),
          };
        }
        return cv;
      });
      setConversaciones(updatedConvs);
      StorageService.saveConversaciones(updatedConvs);

      const newAudit: BitacoraAuditoria = {
        id: `aud-${Date.now()}`,
        usuario_id: staff[0]?.id,
        rol_actor: userRole,
        accion: 'ESCALAMIENTO_IA_PRECIOS',
        entidad: 'conversaciones_ia',
        entidad_id: conversacionId,
        valores_nuevos: { motivo: 'Consulta tarifaria bloqueada por middleware anti-precios (RN-10)' },
        creado_en: new Date().toISOString(),
      };
      const updatedAud = [newAudit, ...auditoria];
      setAuditoria(updatedAud);
      StorageService.saveAuditoria(updatedAud);
    }
  };

  const handleResolverEscalamiento = (conversacionId: string, motivo: string) => {
    const updatedConvs = conversaciones.map(cv => {
      if (cv.id === conversacionId) {
        return {
          ...cv,
          estado: 'activa_ia' as const,
          motivo_cierre_escalacion: motivo,
          resuelta_en: new Date().toISOString(),
          actualizado_en: new Date().toISOString(),
        };
      }
      return cv;
    });
    setConversaciones(updatedConvs);
    StorageService.saveConversaciones(updatedConvs);
  };

  const handleTomarControl = (conversacionId: string) => {
    const updatedConvs = conversaciones.map(cv => {
      if (cv.id === conversacionId) {
        return {
          ...cv,
          estado: 'requiere_atencion_humana' as const,
          asignada_a: staff[0]?.id,
          actualizado_en: new Date().toISOString(),
        };
      }
      return cv;
    });
    setConversaciones(updatedConvs);
    StorageService.saveConversaciones(updatedConvs);
  };

  const handleOpenAppointmentForPatient = (pacienteId: string) => {
    setInitialAppointmentPacienteId(pacienteId);
    setShowAppointmentModal(true);
  };

  const handleToggleValidation = (pacienteId: string) => {
    const updated = pacientes.map(p => {
      if (p.id === pacienteId) {
        return {
          ...p,
          requiere_validacion_manual: !p.requiere_validacion_manual,
          actualizado_en: new Date().toISOString(),
        };
      }
      return p;
    });
    setPacientes(updated);
    StorageService.savePacientes(updated);
  };

  const handleAddNota = (pacienteId: string, contenido: string, diagnostico: string, receta: string, especialistaId: string) => {
    const newNota: NotaClinica = {
      id: `nota-${Date.now()}`,
      cita_id: citas[0]?.id || 'cita-1',
      paciente_id: pacienteId,
      especialista_id: especialistaId,
      evolucion: contenido,
      diagnostico_clinico: diagnostico,
      notas_privadas: receta,
      conservar_hasta: new Date(Date.now() + 5 * 365 * 86400000).toISOString().split('T')[0],
      creado_en: new Date().toISOString(),
      actualizado_en: new Date().toISOString(),
    };
    const updated = [newNota, ...notasClinicas];
    setNotasClinicas(updated);
  };

  const handleToggleCampana = (id: string) => {
    const updated = campanas.map(c => c.id === id ? { ...c, activa: !c.activa } : c);
    setCampanas(updated);
    StorageService.saveCampanas(updated);
  };

  const handleAddCampana = (nova: Omit<CampanaMeta, 'id' | 'creado_en'>) => {
    const nuevaCampana: CampanaMeta = {
      ...nova,
      id: `camp-${Date.now()}`,
      creado_en: new Date().toISOString(),
    };
    const updated = [nuevaCampana, ...campanas];
    setCampanas(updated);
    StorageService.saveCampanas(updated);
  };

  const handleAsignarEspera = (esperaId: string) => {
    const item = espera.find(e => e.id === esperaId);
    if (!item) return;
    setInitialAppointmentPacienteId(pacientes[0]?.id);
    setShowAppointmentModal(true);
    const updated = espera.filter(e => e.id !== esperaId);
    setEspera(updated);
    StorageService.saveEspera(updated);
  };

  const escalatedCount = conversaciones.filter(c => c.estado === 'requiere_atencion_humana' || c.estado === 'escalada_sla_15').length;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col font-sans">
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        escalatedCount={escalatedCount}
        onOpenConfig={() => setShowConfigModal(true)}
        userRole={userRole}
        setUserRole={setUserRole}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {currentTab === 'agenda' && (
          <AgendaView
            citas={citas}
            staff={staff}
            sillones={sillones}
            tratamientos={tratamientos}
            onNewAppointment={() => {
              setInitialAppointmentPacienteId(undefined);
              setShowAppointmentModal(true);
            }}
            onUpdateCitaStatus={handleUpdateCitaStatus}
            onSimulateSyncConflict={handleSimulateSyncConflict}
          />
        )}

        {currentTab === 'campanas' && (
          <MetaCampaignsView
            campanas={campanas}
            tratamientos={tratamientos}
            onToggleCampana={handleToggleCampana}
            onAddCampana={handleAddCampana}
          />
        )}

        {currentTab === 'ia_chat' && (
          <AiAssistantView
            conversaciones={conversaciones}
            mensajes={mensajes}
            campanas={campanas}
            staff={staff}
            onSendMensaje={handleSendMensaje}
            onResolverEscalamiento={handleResolverEscalamiento}
            onTomarControl={handleTomarControl}
            onOpenAppointmentForPatient={handleOpenAppointmentForPatient}
          />
        )}

        {currentTab === 'espera' && (
          <ListaEsperaView
            espera={espera}
            sillones={sillones}
            staff={staff}
            onAsignarEspera={handleAsignarEspera}
          />
        )}

        {currentTab === 'tratamientos' && (
          <TreatmentsView tratamientos={tratamientos} />
        )}

        {currentTab === 'pacientes' && (
          <PatientsView
            pacientes={pacientes}
            notasClinicas={notasClinicas}
            userRole={userRole}
            staff={staff}
            onToggleValidation={handleToggleValidation}
            onAddNota={handleAddNota}
          />
        )}

        {currentTab === 'auditoria' && (
          <AuditMetricsView
            auditoria={auditoria}
            citas={citas}
            conversaciones={conversaciones}
            onOpenConfig={() => setShowConfigModal(true)}
          />
        )}
      </main>

      {showAppointmentModal && (
        <AppointmentModal
          staff={staff}
          sillones={sillones}
          tratamientos={tratamientos}
          pacientes={pacientes}
          existingCitas={citas}
          initialPacienteId={initialAppointmentPacienteId}
          onClose={() => {
            setShowAppointmentModal(false);
            setInitialAppointmentPacienteId(undefined);
          }}
          onSave={handleSaveAppointment}
        />
      )}

      {showConfigModal && (
        <SupabaseConfigModal onClose={() => setShowConfigModal(false)} />
      )}
    </div>
  );
}
