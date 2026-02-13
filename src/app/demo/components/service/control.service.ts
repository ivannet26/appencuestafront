import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ConfigService } from './config.service';
import { Observable,firstValueFrom  } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ControlService {
  constructor(
    private http: HttpClient,
    private configService: ConfigService
  ) {}

  listarControles(): Observable<any[]> {
    const baseUrl = this.configService.getApiUrl();
    return this.http.get<any[]>(`${baseUrl}/controles`);
  }

  actualizarEstadoControl(idControl: number, body: { estado: string }): Observable<any> {
    const baseUrl = this.configService.getApiUrl();
    return this.http.put<any>(`${baseUrl}/controles/${idControl}`, body);
  }

  obtenerAudioFichaBlob(idFicha: number): Promise<Blob> {
    const baseUrl = this.configService.getApiUrl();
    return firstValueFrom(
      this.http.get(`${baseUrl}/audios/${idFicha}`, { responseType: 'blob' })
    );
  }
}
