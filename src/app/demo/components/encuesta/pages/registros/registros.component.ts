import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { DividerModule } from 'primeng/divider';
import { PanelModule } from 'primeng/panel';
import { Registro } from '../../../model/Registro';
import { RegistroService } from '../../../service/registro.service';
import { ServicioSincronizacion } from '../../../service/servicio-sincronizacion.service';
import { DialogModule } from 'primeng/dialog';
import { SyncPromptService } from '../../../service/sync.service';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-registros',
  standalone: true,
  imports: [
    CommonModule,
     CardModule,
      ButtonModule,
       TagModule, 
       DividerModule,
      PanelModule,
    DialogModule],
  templateUrl: './registros.component.html',
  styleUrl: './registros.component.scss'
})

export class RegistrosComponent {
  borradores: Registro[] = [];
  pendientes: Registro[] = [];
  enviados: Registro[] = [];
  collapsedBorradores = true;
  collapsedPendientes = true;
  collapsedEnviados = true;

  previewVisible = false;
  preview: any = null;

  confirmarSyncVisible = false;
  pendientesCount = 0;

  constructor(
    private registroService: RegistroService,
    private sync: ServicioSincronizacion,
    private router: Router,
    private prompt: SyncPromptService,
    private messageService: MessageService,
  ) {}

  async ngOnInit() {
    //await this.cargarListas();
    this.prompt.showConfirm$.subscribe((n) => {
      this.pendientesCount = n;
      this.confirmarSyncVisible = true;
    });

    const toast = history.state?.toast;
    if (toast) {
      this.messageService.add(toast);
      history.replaceState({}, '');
    }

  this.cargarListas();
  }

  async confirmarEnviarAhora() {
    this.confirmarSyncVisible = false;
    await this.sync.enviarPendientes();
  }

  private async cargarListas() {
    const regs = await this.registroService.listarRegistros();
    this.borradores = regs.filter(r => r.estado === 'BORRADOR');
    this.pendientes = regs.filter(r => r.estado === 'PENDIENTE');
    this.enviados = regs.filter(r => r.estado === 'ENVIADO');
  }

  volverAEncuesta() {
    this.router.navigate(['/encuesta']);
  }

  abrir(id: string) {
    this.router.navigate(['/encuesta', id]);
  }

  /*
  async enviarPendientes() {
    await this.sync.enviarPendientes();
    await this.cargarListas(); // refresca la pantalla
    alert('Pendientes enviados');
  }*/

  verRegistro(r: any) {
    this.preview = r; 
    this.previewVisible = true;
  }
  
  llenarNuevo() {
    this.registroService.limpiarUltimoBorradorId();
    this.router.navigate(['/encuesta']);
  }
  
  irBorradores() {
    this.router.navigate(['/registros/borradores']); 
  }
  
  irPendientes() {
    this.router.navigate(['/registros/pendientes']);
  }
  
  irEnviados() {
    this.router.navigate(['/registros/enviados']);
  }
  
  descargarFormulario() {
    console.log('Descargar formulario');
  }
  
  borrarFormulario() {
    console.log('Borrar formulario');
  }
  
  get enviadosCount(): number {
    return this.enviados?.length ?? 0;
  }

  cancelarEnviarAhora() {
    this.confirmarSyncVisible = false;
  }

}
