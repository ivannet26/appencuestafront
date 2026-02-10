import { Injectable } from '@angular/core';
import { Registro } from '../model/Registro';
import { EstadoRegistro } from '../model/EstadoRegistro';
import { EncuestaApiService } from './encuesta-api.service';
import { CrearFichaResponse } from './encuesta-api.service';

@Injectable({ providedIn: 'root' })
export class RegistroService {
  constructor(private encuestaApi: EncuestaApiService) {}
  private readonly STORAGE_KEY = 'registros';
  

  async listarRegistros(): Promise<Registro[]> {
    const data = localStorage.getItem(this.STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  }

  async guardarRegistro(registro: Registro): Promise<void> {
    const registros = await this.listarRegistros();
    const idx = registros.findIndex(r => r.id === registro.id);

    if (idx >= 0) registros[idx] = registro;
    else registros.unshift(registro);

    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(registros));
  }

  async contarPendientes(): Promise<number> {
    const registros = await this.listarRegistros();
    return registros.filter(r => r.estado === 'PENDIENTE').length;
  }

  async actualizarEstado(id: string, estado: EstadoRegistro): Promise<void> {
    const registros = await this.listarRegistros();
    const idx = registros.findIndex(r => r.id === id);
    if (idx < 0) return;

    registros[idx] = {
      ...registros[idx],
      estado,
      actualizadoEn: new Date().toISOString()
    };

    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(registros));
  }

  async contarBorradores(): Promise<number> {
    const registros = await this.listarRegistros();
    return registros.filter(r => r.estado === 'BORRADOR').length;
  }

  async obtenerPorId(id: string): Promise<Registro | null> {
  const regs = await this.listarRegistros();
  return regs.find(r => r.id === id) ?? null;
}
 
 private readonly LAST_DRAFT_KEY = 'ultimo_borrador_id';
 
 guardarUltimoBorradorId(id: string) {
  localStorage.setItem(this.LAST_DRAFT_KEY, id);
 }
 
 obtenerUltimoBorradorId(): string | null {
  return localStorage.getItem(this.LAST_DRAFT_KEY);
 }
 
 limpiarUltimoBorradorId() {
  localStorage.removeItem(this.LAST_DRAFT_KEY);
 }

 private readonly PENDING_SYNC_KEY = 'pendingSync_v1';
 
 private getPendientesSync(): any[] {
  const raw = localStorage.getItem(this.PENDING_SYNC_KEY);
  if (!raw) return [];
  try { return JSON.parse(raw); } catch { return []; }
 }

 private marcarPendienteSync(registroId: string, meta?: { necesitaMedia?: boolean; error?: string }) {
  const all = this.getPendientesSync();
  const idx = all.findIndex(x => x.registroId === registroId);

  const item = {
    registroId,
    pending: true,
    necesitaMedia: !!meta?.necesitaMedia,
    lastError: meta?.error ?? null,
    updatedAt: new Date().toISOString(),
  };

  if (idx >= 0) all[idx] = { ...all[idx], ...item };
  else all.unshift(item);

  localStorage.setItem(this.PENDING_SYNC_KEY, JSON.stringify(all));
 }

 private desmarcarPendienteSync(registroId: string) {
  const all = this.getPendientesSync().filter(x => x.registroId !== registroId);
  localStorage.setItem(this.PENDING_SYNC_KEY, JSON.stringify(all));
 }

 async guardarBorradorConSync(
  registro: any,
  media: { dni:File | null; fotos:File[]; audio:File | null}
 ): Promise<{ modo: 'online' | 'offline'; tieneMedia: boolean}> {
  
  const tieneMedia = !!media.dni || (media.fotos?.length ?? 0) > 0 || !!media.audio;

  await this.guardarRegistro(registro);
  if (!navigator.onLine){
    this.marcarPendienteSync(registro.id,{necesitaMedia: tieneMedia});
    return {modo:'offline',tieneMedia};
  }

  try{
    const idControl = registro.idControl ?? await this.crearControlBack(registro);
    const idFicha = registro.idFicha ?? await this.crearFichaBack(registro, idControl);

    registro.idControl = idControl;
    registro.idFicha = idFicha;
    await this.guardarRegistro(registro);

    if(tieneMedia){
      await this.subirMedia(idFicha,media);
    }

    this.desmarcarPendienteSync(registro.id);
    return {modo:'online',tieneMedia};
  } catch (e:any){
    this.marcarPendienteSync(registro.id,{error: e?.message ?? 'error sync', necesitaMedia: tieneMedia });
    return {modo: 'offline',tieneMedia};
  }
 }

 private async crearControlBack(registro:any):Promise<number>{
  const payload = {
    codigo: registro.datos?.codigo ?? '',
    telefono_contacto: registro.datos?.telefono ?? '',
    estado: 'BORRADOR',
  };

  const res = await this.encuestaApi.crearControl(payload);
  const id = res?.id_control ?? res?.data?.id_control ?? res?.idControl ?? res?.data?.idControl;
  if (!id) throw new Error('Backend no devolvió id del control');

  return Number(id);
 }

 private async crearFichaBack(registro: any, idControl: number): Promise<number> {
  
  const b01 = (v: any) => (v ? 1 : 0);
  const n0  = (v: any) => (v === null || v === undefined || v === '' ? 0 : Number(v));

  const fichaPayload = {
    id_control: idControl,
    
agua_utilizada: registro.datos?.aguaSeleccionados ?? [],
tipo_alumbrado: registro.datos?.alumbradoSeleccionados ?? [],
servicios_edificacion: registro.datos?.serviciosSeleccionados ?? [],

    codigo: String(registro.datos?.codigo ?? ''),
    telefono_contacto: String(registro.datos?.telefono ?? ''),
    nombres_apellidos: String(registro.datos?.jefeHogarNombres ?? ''),
    dni: String(registro.datos?.dni ?? ''),
    centro_poblado: String(registro.datos?.centrosSeleccionados?.[0] ?? ''),
    audio: null,

    //agua_utilizada: JSON.stringify(registro.datos?.aguaSeleccionados ?? []),
   // tipo_alumbrado: JSON.stringify(registro.datos?.alumbradoSeleccionados ?? []),
    //servicios_edificacion: JSON.stringify(registro.datos?.serviciosSeleccionados ?? []),

    total_ambientes: registro.datos?.totalAmbientes ?? 0,
    anios_construccion: registro.datos?.aniosConstruccion ?? 0,

    necesidades_fisiologicas: registro.datos?.necesidadSeleccionada ?? 0,
    nivel_estudio: registro.datos?.nivelEstudioSeleccionado ?? 0,

    ocupacion_principal: registro.datos?.ocupacionPrincipalSeleccionada ?? 0,
    frecuencia_ingreso: registro.datos?.frecuenciaIngresoSeleccionada ?? 0,

    tipo_riego: registro.datos?.riegoSeleccionado ?? 0,
    produccion_agricola: registro.datos?.produccionAgricolaTotal ?? 0,
    produccion_pecuaria: registro.datos?.produccionPecuariaTotalSeleccionada ?? 0,

    latitud: registro.datos?.latitud ?? 0,
    longitud: registro.datos?.longitud ?? 0,
    altitud: 0,
    precision_gps: 0,
    uso_area_afectada: 0,
    tenencia_edificacion: 0,
    tiempo_demora_establecimiento: 0,
    atencion_enfermedad: 0,

    tiene_desague: registro.datos?.desague ? 1 : 0,
    vende_cultivos: registro.datos?.vendeCultivos ? 1 : 0,
    centro_salud_cercano: registro.datos?.saludCercanos ? 1 : 0,
    sintomas_recientes: registro.datos?.sintomaUltimas4Semanas ? 1 : 0,
    tiempo_acceso: registro.datos?.tiempoAcceso ? 1 : 0,
    centros_educativos: registro.datos?.centrosEducativosCercanos ? 1 : 0,
    ocupacion_secundaria: registro.datos?.ocupacionSecundaria ? 1 : 0,

    registro_digital_dni: null,
  };

  
  console.log('POST /fichas payload:', fichaPayload);

  try {
    const res = await this.encuestaApi.crearFicha(fichaPayload);
    const idFicha = res.id_ficha;
    if (!idFicha) throw new Error('Backend no devolvió id_ficha');
    return Number(idFicha);
  } catch (e: any) {
    console.log('STATUS', e?.status);
  console.log('ERROR', e?.error);
  console.log('DETAIL', e?.error?.detail);
  throw e;
  }
}



 private async subirMedia(idFicha: number, media: { dni: File | null; fotos: File[]; audio: File | null }){
 
 /*
  if(media.fotos?.length){
    for(const f of media.fotos){
      await this.encuestaApi.subirFoto({idFicha, file:f});
    }
  }
  if(media.audio){
    await this.encuestaApi.subirAudio({ idFicha, file: media.audio });
  }

  if(media.dni){
    await this.encuestaApi.subirDni({ idFicha, file: media.dni });
  }
    */
   return;
 }
}