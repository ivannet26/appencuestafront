import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Registro } from '../model/Registro';
import { ConfigService } from './config.service';

export interface CrearFichaResponse {
  id_ficha: number;
}

@Injectable({ providedIn: 'root' })
export class EncuestaApiService {
  private readonly MOCK_KEY = 'backend_mock_encuestas';

  constructor(private http: HttpClient,private config: ConfigService) {}

  private get baseUrl() {
    return this.config.getApiUrl();
  }

  /*
  async enviar(
    registro: Registro,
    files: { dni?: File | null; fotos: File[]; audio?: File | null }
  ): Promise<{ ok: boolean; id: string }> {

    // (sin backend)
    if (!this.baseUrl?.trim()) {
      const id = crypto.randomUUID();

      // Guardando
      const existing = localStorage.getItem(this.MOCK_KEY);
      const arr: any[] = existing ? JSON.parse(existing) : [];

      // Guardando metadata
      arr.unshift({
        id,
        recibidoEn: new Date().toISOString(),
        registro,
        adjuntos: {
          dni: files.dni ? this.fileMeta(files.dni) : null,
          audio: files.audio ? this.fileMeta(files.audio) : null,
          fotos: (files.fotos ?? []).map(f => this.fileMeta(f)),
        }
      });

      localStorage.setItem(this.MOCK_KEY, JSON.stringify(arr));

      // simula latencia de red
      await new Promise(r => setTimeout(r, 500));

      return { ok: true, id };
    }

    // (con el backend)
    const fd = new FormData();

    fd.append(
      'registro',
      new Blob([JSON.stringify(registro)], { type: 'application/json' })
    );

    if (files.dni) fd.append('dni', files.dni);
    if (files.audio) fd.append('audio', files.audio);
    for (const f of files.fotos) fd.append('fotos', f);

    return firstValueFrom(
      this.http.post<{ ok: boolean; id: string }>(`${this.baseUrl}/encuestas`, fd)
    );
  }
  */

  private fileMeta(file: File) {
    return {
      name: file.name,
      type: file.type,
      size: file.size,
      lastModified: file.lastModified,
    };
  }


  
  crearFicha(payload: any): Promise<CrearFichaResponse>  {
  const b01 = (v: any) => (v ? 1 : 0);
  const numOrNull = (v: any) =>
  (v === null || v === undefined || v === '' ? null : Number(v));

  const n0  = (v: any) => (v === null || v === undefined || v === '' ? 0 : Number(v));

  const payloadFixed = {
    ...payload,
    
   
    uso_area_afectada: payload?.uso_area_afectada ?? null,
    tenencia_edificacion: payload?.tenencia_edificacion ?? null,
    necesidades_fisiologicas: payload?.necesidades_fisiologicas ?? null,
    nivel_estudio: payload?.nivel_estudio ?? null,
    ocupacion_principal: payload?.ocupacion_principal ?? null,
    frecuencia_ingreso: payload?.frecuencia_ingreso ?? null,
    tipo_riego: payload?.tipo_riego ?? null,

    tiempo_demora_establecimiento: n0(payload?.tiempo_demora_establecimiento),
    atencion_enfermedad: n0(payload?.atencion_enfermedad),


    tiene_desague: b01(payload?.tiene_desague),
    vende_cultivos: b01(payload?.vende_cultivos),
    centro_salud_cercano: b01(payload?.centro_salud_cercano),
    sintomas_recientes: b01(payload?.sintomas_recientes),
    tiempo_acceso: b01(payload?.tiempo_acceso),
    centros_educativos: b01(payload?.centros_educativos),
    ocupacion_secundaria: b01(payload?.ocupacion_secundaria),


    registro_digital_dni: null,
    //registro_digital_dni: payload?.registro_digital_dni ?? null,

    latitud: numOrNull(payload?.latitud),
    longitud: numOrNull(payload?.longitud),
    altitud: numOrNull(payload?.altitud),
    precision_gps: numOrNull(payload?.precision_gps),

 
    total_ambientes: n0(payload?.total_ambientes),
    anios_construccion: n0(payload?.anios_construccion),
    produccion_agricola: n0(payload?.produccion_agricola),
    produccion_pecuaria: n0(payload?.produccion_pecuaria),

  };

  console.log('crearFicha payloadFixed FINAL:', JSON.stringify(payloadFixed));
   return firstValueFrom(
    this.http.post<CrearFichaResponse>(this.url('/fichas'), payloadFixed)
  );
}


  actualizarEstadoControl(id_control: number, estado: string) {
    return firstValueFrom(this.http.put<any>(this.url(`/controles/${id_control}`), { estado }));
  }

  crearControl(payload: { codigo: string; telefono_contacto: string; estado: string }) {
      return firstValueFrom(this.http.post<any>(this.url('/controles'), payload));
  }

  subirFoto(payload: { id_ficha: number; url_foto: string; tipo_foto?: string; origen?: string }) {
    return firstValueFrom(this.http.post<any>(this.url('/fotos'), {
      id_ficha: payload.id_ficha,
      url_foto: payload.url_foto,
      tipo_foto: payload.tipo_foto ?? 'imagen',
      origen: payload.origen ?? 'app',
    }));
  }

  private url(path: string) {
    const base = (this.baseUrl ?? '').replace(/\/+$/, ''); 
    const p = path.replace(/^\/+/, '');
    return `${base}/${p}`;
  }

  subirArchivoBase64(body: {archivo_base64: string;id_ficha: number;codigo_ficha?: string;tipo?: string;}): Promise<any> {
    return firstValueFrom(
      this.http.post(this.url('/fotos'), body)
    );
  }

  subirAudio(data:{idFicha:number;file:File}){
    const fd = new FormData();
    fd.append('id_ficha',String(data.idFicha));
    fd.append('file', data.file, data.file.name);
    return firstValueFrom(this.http.post(this.url('/audios'),fd));
  }

  listarFotosPorFicha(idFicha: number): Promise<any[]> {
  return firstValueFrom(this.http.get<any[]>(this.url(`/fotos/${idFicha}`)));
  }

  subirFotoArchivo(data: { idFicha: number; file: File; tipoFoto: 'dni' | 'foto' | 'firma'; origen?: string }) {
  const fd = new FormData();
  fd.append('id_ficha', String(data.idFicha));
  fd.append('tipo_foto', data.tipoFoto);
  fd.append('origen', data.origen ?? 'app');
  fd.append('file', data.file, data.file.name);

  return firstValueFrom(this.http.post<any>(this.url('/fotos'), fd));
}

subirAudioArchivo(data: { idFicha: number; file: File; origen?: string }) {
  const fd = new FormData();
  fd.append('id_ficha', String(data.idFicha));
  fd.append('origen', data.origen ?? 'app');
  fd.append('file', data.file, data.file.name);

  return firstValueFrom(this.http.post<any>(this.url('/audios'), fd));
}

obtenerAudioBlob(idFicha: number) {
  return this.http.get(this.url(`/audios/${idFicha}`), { responseType: 'blob' });
}


}