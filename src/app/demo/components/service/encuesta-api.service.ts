import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Registro } from '../model/Registro';

@Injectable({ providedIn: 'root' })
export class EncuestaApiService {
  private baseUrl = ''; // puerto a backend

  private readonly MOCK_KEY = 'backend_mock_encuestas';

  constructor(private http: HttpClient) {}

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

  private fileMeta(file: File) {
    return {
      name: file.name,
      type: file.type,
      size: file.size,
      lastModified: file.lastModified,
    };
  }
}