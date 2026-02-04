import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { Registro } from '../../../model/Registro';
import { RegistroService } from '../../../service/registro.service';

@Component({
  selector: 'app-borradores',
  standalone: true,
  imports: [
    CommonModule,
     ButtonModule,
    CardModule
  ],
  templateUrl: './borradores.component.html',
  styleUrl: './borradores.component.css'
})
export class BorradoresComponent {
  borradores:Registro[]=[];
  loading=true;

  constructor(private registroService:RegistroService,private router:Router ){}

  async ngOnInit(){
      await this.cargar();
  }

  private async cargar(){
    this.loading=true;
    const regs=await this.registroService.listarRegistros();
    this.borradores=regs
     .filter(r=>r.estado==='BORRADOR')
     .sort((a,b)=>(b.actualizadoEn??'').localeCompare(a.actualizadoEn??''));
     this.loading=false;
  }

  abrir(r:Registro){
    this.router.navigate(['/encuesta',r.id]);
  }

  volver(){
    this.router.navigate(['/registros']);
  }

  mostrarFecha(iso?: string) {
    if (!iso) return '';
    const d = new Date(iso);
    return d.toLocaleString();
  }

}
