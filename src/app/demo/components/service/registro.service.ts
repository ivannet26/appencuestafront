import { Injectable } from '@angular/core';
import { Registro } from '../model/Registro';
import { EstadoRegistro } from '../model/EstadoRegistro';
import { EncuestaApiService } from './encuesta-api.service';
import { valorATextoBack } from '../../../shared/encuesta-detalle';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class RegistroService {
  constructor(private encuestaApi: EncuestaApiService,
    private http: HttpClient
  ) {}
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

    console.log('GUARDAR REGISTRO id=', registro?.id, 'estado=', registro?.estado);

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
  media: { dni: File | null; fotos: File[]; audio: File | null; firmaBase64?: string | null }
 ): Promise<{ modo: 'online' | 'offline'; tieneMedia: boolean}> {
  
  const tieneMedia = !!media.dni || (media.fotos?.length ?? 0) > 0 || !!media.audio || !!media.firmaBase64; 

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

async crearFichaBack(registro: any, idControl: number): Promise<number> {
  
  const b01 = (v: any) => (v ? 1 : 0);
  const n0  = (v: any) => (v === null || v === undefined || v === '' ? 0 : Number(v));

  const fichaPayload = {
    id_control: idControl,

    agua_utilizada: valorATextoBack(registro.datos?.aguaSeleccionados, { type: 'array', options: 'agua' }) ?? '',
    tipo_alumbrado: valorATextoBack(registro.datos?.alumbradoSeleccionados, { type: 'array', options: 'alumbrado' }) ?? '',
    servicios_edificacion: valorATextoBack(registro.datos?.serviciosSeleccionados, { type: 'array', options: 'servicios' }) ?? '',

    codigo: String(registro.datos?.codigo ?? ''),
    telefono_contacto: String(registro.datos?.telefono ?? ''),
    nombres_apellidos: String(registro.datos?.jefeHogarNombres ?? ''),
    dni: String(registro.datos?.dni ?? ''),
    
    centro_poblado: valorATextoBack(registro.datos?.centrosSeleccionados, { type: 'array', options: 'centrosPoblados' }) ?? '',
    audio: null,

    //agua_utilizada: JSON.stringify(registro.datos?.aguaSeleccionados ?? []),
   // tipo_alumbrado: JSON.stringify(registro.datos?.alumbradoSeleccionados ?? []),
    //servicios_edificacion: JSON.stringify(registro.datos?.serviciosSeleccionados ?? []),

    total_ambientes: registro.datos?.totalAmbientes ?? 0,
    anios_construccion: registro.datos?.aniosConstruccion ?? 0,

    necesidades_fisiologicas: valorATextoBack(registro.datos?.necesidadSeleccionada, { type: 'single', options: 'necesidades' }) ?? '',
    nivel_estudio: valorATextoBack(registro.datos?.nivelEstudioSeleccionado, { type: 'single', options: 'nivelesEstudio' }) ?? '',
    ocupacion_principal: valorATextoBack(registro.datos?.ocupacionPrincipalSeleccionada, { type: 'single', options: 'ocupacionPrincipal' }) ?? '',
    frecuencia_ingreso: valorATextoBack(registro.datos?.frecuenciaIngresoSeleccionada, { type: 'single', options: 'frecuenciaIngreso' }) ?? '',
    tipo_riego: valorATextoBack(registro.datos?.riegoSeleccionado, { type: 'single', options: 'riego' }) ?? '',

    uso_area_afectada: valorATextoBack(registro.datos?.usosAreaSeleccionados, { type: 'array', options: 'usosArea' }) ?? '',
    tenencia_edificacion: valorATextoBack(registro.datos?.tenenciaSeleccionada, { type: 'single', options: 'tenencias' }) ?? '',

    produccion_agricola: registro.datos?.produccionAgricolaTotal ?? 0,
    produccion_pecuaria: registro.datos?.produccionPecuariaTotalSeleccionada ?? 0,

    latitud: registro.datos?.latitud ?? 0,
    longitud: registro.datos?.longitud ?? 0,
    altitud: 0,
    precision_gps: 0,
    tiempo_demora_establecimiento: 0,
    atencion_enfermedad: 0,

    tiene_desague: registro.datos?.desague ? 1 : 0,
    vende_cultivos: registro.datos?.vendeCultivos ? 1 : 0,
    centro_salud_cercano: registro.datos?.saludCercanos ? 1 : 0,
    sintomas_recientes: registro.datos?.sintomaUltimas4Semanas ? 1 : 0,
    tiempo_acceso: registro.datos?.tiempoAcceso ? 1 : 0,
    centros_educativos: registro.datos?.centrosEducativosCercanos ? 1 : 0,
    ocupacion_secundaria: registro.datos?.ocupacionSecundaria ? 1 : 0,

    //registro_digital_dni: registro.datos?.firmaBase64Reducida ?? null, 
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

/*
 async subirMedia(
  idFicha: number,
  media: { dni: File | null; fotos: File[]; audio: File | null; firmaBase64?: string | null },
  codigoFicha: string = ''): Promise<{ ok: boolean; error?: any }> {

  try {

    if(media.audio){
      await this.encuestaApi.subirAudio({idFicha,file:media.audio});
    }

    if (media.firmaBase64) {
      const body = {
        archivo_base64: media.firmaBase64,
        id_ficha: idFicha,
        codigo_ficha: codigoFicha ?? '',
        tipo: 'firma',
      };

      await this.encuestaApi.subirArchivoBase64(body);
    }

    return { ok: true };

  } catch (error: any) {
    console.error('ERROR subirMedia:', error);
  console.log('status:', error?.status);
  console.log('error:', error?.error);
  console.log('detail:', error?.error?.detail);
  return { ok: false, error };
   
    return { ok: false, error };
  }
}
*/

async subirMedia(
  idFicha:number,
  media: { dni: File | null; fotos: File[]; audio: File | null; firmaBase64?: string | null },
  codigoFicha: string = ''): Promise<{ ok: boolean; error?: any }>{
    
    try{
      if(media.audio){
        await this.encuestaApi.subirAudio({ idFicha, file: media.audio });
      }

      if(media.dni){
        await this.encuestaApi.subirFotoArchivo({
          idFicha,
          file:media.dni,
          tipoFoto:'dni',
          origen:'app',
        });
      }

      const fotos= (media.fotos ?? []).slice(0,10);
      for (const f of fotos){
        await this.encuestaApi.subirFotoArchivo({
          idFicha,
          file:f,
          tipoFoto:'foto',
          origen:'app',
        });
      }

      if (media.firmaBase64) {
        const body = {
          archivo_base64: media.firmaBase64,
          id_ficha: idFicha,
          codigo_ficha: codigoFicha ?? '',
          tipo: 'firma',
        };
        await this.encuestaApi.subirArchivoBase64(body);
      }

      return {ok:true};
    }catch(error:any){
      console.error('ERROR subirMedia:', error);
      return { ok: false, error };
    }
  }

 private buildFichaPayload(registro: any, idControl: number) {
  const firmaBase64 = registro.datos?.firmaBase64Reducida ?? null; 

  return {
    id_control: idControl,
    codigo: String(registro.datos?.codigo ?? ''),
    telefono_contacto: String(registro.datos?.telefono ?? ''),
    nombres_apellidos: String(registro.datos?.jefeHogarNombres ?? ''),
    dni: String(registro.datos?.dni ?? ''),

   
    centro_poblado: valorATextoBack(registro.datos?.centrosSeleccionados, { type:'array', options:'centrosPoblados' }),
    agua_utilizada: valorATextoBack(registro.datos?.aguaSeleccionados, { type:'array', options:'agua' }),
    tipo_alumbrado: valorATextoBack(registro.datos?.alumbradoSeleccionados, { type:'array', options:'alumbrado' }),
    servicios_edificacion: valorATextoBack(registro.datos?.serviciosSeleccionados, { type:'array', options:'servicios' }),

    
    uso_area_afectada: valorATextoBack(registro.datos?.usosAreaSeleccionados, { type:'array', options:'usosArea' }),
    tenencia_edificacion: valorATextoBack(registro.datos?.tenenciaSeleccionada, { type:'single', options:'tenencias' }),
    necesidades_fisiologicas: valorATextoBack(registro.datos?.necesidadSeleccionada, { type:'single', options:'necesidades' }),
    nivel_estudio: valorATextoBack(registro.datos?.nivelEstudioSeleccionado, { type:'single', options:'nivelesEstudio' }),
    ocupacion_principal: valorATextoBack(registro.datos?.ocupacionPrincipalSeleccionada, { type:'single', options:'ocupacionPrincipal' }),
    frecuencia_ingreso: valorATextoBack(registro.datos?.frecuenciaIngresoSeleccionada, { type:'single', options:'frecuenciaIngreso' }),
    tipo_riego: valorATextoBack(registro.datos?.riegoSeleccionado, { type:'single', options:'riego' }),

    // números reales
    total_ambientes: registro.datos?.totalAmbientes ?? null,
    anios_construccion: registro.datos?.aniosConstruccion ?? null,
    produccion_agricola: registro.datos?.produccionAgricolaTotal ?? null,
    produccion_pecuaria: registro.datos?.produccionPecuariaTotalSeleccionada ?? null,
    latitud: registro.datos?.latitud ?? null,
    longitud: registro.datos?.longitud ?? null,

    // booleanos 
    tiene_desague: registro.datos?.desague ? 1 : 0,
    vende_cultivos: registro.datos?.vendeCultivos ? 1 : 0,
    centro_salud_cercano: registro.datos?.saludCercanos ? 1 : 0,
    sintomas_recientes: registro.datos?.sintomaUltimas4Semanas ? 1 : 0,
    centros_educativos: registro.datos?.centrosEducativosCercanos ? 1 : 0,
    ocupacion_secundaria: registro.datos?.ocupacionSecundaria ? 1 : 0,

    // firma
    registro_digital_dni: registro.datos?.firmaBase64Reducida ?? null, 

    audio: null,
    altitud: null,
    precision_gps: null,
  };
}

 async listarFotosPorFicha(idFicha: number): Promise<any[]> {
  return this.encuestaApi.listarFotosPorFicha(idFicha);
}
 
}