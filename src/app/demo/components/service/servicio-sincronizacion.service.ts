import { Injectable } from '@angular/core';
import { RegistroService } from './registro.service';

@Injectable({ providedIn: 'root' })
export class ServicioSincronizacion {
  constructor(private registroService: RegistroService) {}

  async enviarPendientes(): Promise<void> {
    const registros = await this.registroService.listarRegistros();
    const pendientes = registros.filter(r => r.estado === 'PENDIENTE');

    for (const r of pendientes) {
      try {
        await this.registroService.actualizarEstado(r.id, 'ENVIADO');
      } catch (e) {
        await this.registroService.actualizarEstado(r.id, 'FALLIDO');
      }
    }
  }
}
