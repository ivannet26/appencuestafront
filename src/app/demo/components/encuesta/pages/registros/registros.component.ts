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

  constructor(
    private registroService: RegistroService,
    private sync: ServicioSincronizacion,
    private router: Router
  ) {}

  async ngOnInit() {
    await this.cargarListas();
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
  // ejemplo: ir al formulario nuevo
  this.router.navigate(['/encuesta']);
}

irBorradores() {
  // ejemplo: mostrar lista borradores (si tu vista ya existe, navega)
  this.router.navigate(['/registros/borradores']); // o abre un panel/modal
}

irPendientes() {
  this.router.navigate(['/registros/pendientes']);
}

irEnviados() {
  this.router.navigate(['/registros/enviados']);
}

descargarFormulario() {
  // placeholder (cuando se tenga backend o url del json)
  console.log('Descargar formulario');
}

borrarFormulario() {
  // placeholder: borrar local storage / indexeddb
  console.log('Borrar formulario');
}

get enviadosCount(): number {
  return this.enviados?.length ?? 0;
}



}
