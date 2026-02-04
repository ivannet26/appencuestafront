import { Injectable, inject } from '@angular/core';
import { pairwise, filter } from 'rxjs/operators';
import { ConectividadService } from './conectividad.service';
import { RegistroService } from './registro.service';
import { ServicioSincronizacion } from './servicio-sincronizacion.service';
import { SyncPromptService } from './sync.service';

@Injectable({ providedIn: 'root' })
export class OrquestadorSincronizacionService {
  private conectividad = inject(ConectividadService);
  private registroService = inject(RegistroService);
  private servicioSincronizacion = inject(ServicioSincronizacion);
  private sincronizar = inject(SyncPromptService);

  constructor() {
    this.conectividad.isOnline$
      .pipe(
        pairwise(), 
        filter(([prev, curr]) => prev === false && curr === true)
      )
      .subscribe(async() => {
        // preguntar si hay pendientes
        const pendientes = await this.registroService.contarPendientes();
        if (pendientes === 0) return;

        /*
        const ok = window.confirm(
          `Volvió la conexión. Tienes ${pendientes} registro(s) pendiente(s), ¿Deseas enviarlos ahora?`
        );

        
        if (ok) {
          await this.servicioSincronizacion.enviarPendientes();
        }
          */

        this.sincronizar.pedirConfirmacion(pendientes);
      });
  }

}
