import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { Registro } from '../../../model/Registro';
import { RegistroService } from '../../../service/registro.service';
import { registroAListaPreview } from '../../../../../shared/encuesta-detalle';


@Component({
  selector: 'app-pendientes',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    DialogModule
  ],
  templateUrl: './pendientes.component.html',
  styleUrl: './pendientes.component.css'
})
export class PendientesComponent {
  pendientes:Registro[]=[];
  cargando=true;
  previewVisible=false;
  preview:Registro|null=null;
  isOnline=navigator.onLine;
  enviando=false;

  

  constructor(private registroSrevice:RegistroService, private router:Router ){}

  async ngOnInit() {
    window.addEventListener('online', this.onOnline);
    window.addEventListener('offline', this.onOffline);
    await this.cargar();
  }

  ngOnDestroy() {
    window.removeEventListener('online', this.onOnline);
    window.removeEventListener('offline', this.onOffline);
  }

  private onOnline=()=>(this.isOnline=true);
  private onOffline=()=>(this.isOnline=false);

  async cargar() {
    this.cargando=true;
    const regs=await this.registroSrevice.listarRegistros();
    this.pendientes=regs
     .filter(r=>r.estado==='PENDIENTE')
     .sort((a,b)=>(b.actualizadoEn??'').localeCompare(a.actualizadoEn??''));
     this.cargando=false;
  }

  volver() {
    this.router.navigate(['/registros']);
  }

  ver(r:Registro){
    this.preview=r;
    this.previewVisible=true;
  }

  cerrarPreview() {
    this.previewVisible=false;
    this.preview=null;
  }

  mostrarFecha(iso?: string){
    if(!iso)return'';
    return new Date(iso).toLocaleString();
  }

  async enviarUno(r: Registro) {
    if(!this.isOnline||this.enviando) return;

    this.enviando=true;

    try{
      await this.registroSrevice.actualizarEstado(r.id,'ENVIADO');
      await this.cargar();
    }finally{
      this.enviando=false;
    }
  }

  async enviarTodos() {
    if(!this.isOnline||this.enviando||this.pendientes.length===0) return;

    this.enviando=true;

    try{
      for(const r of this.pendientes){
        await this.registroSrevice.actualizarEstado(r.id,'ENVIADO');
      }
      await this.cargar();
    }finally{
      this.enviando=false;
    }
  }

  /*
  datosComoLista(): Array<{ key: string; value: any }> {
    const datos=this.preview?.datos??{};
    return Object.keys(datos).map(key=>({
      key,
      value:datos[key],
    }));
  }
    */

  datosComoLista() {
    return registroAListaPreview(this.preview,'pendientes');
  }



/*
private formatearValor(
  v: any,
  field?: { type?: FieldType; options?: OptionSource }
): string {
  if (v === null || v === undefined || v === '') return '';

  // Hora/Minutos
  if (field?.type === 'timeunit') {
    return v === true ? 'Hora' : v === false ? 'Minutos' : '';
  }

  // Sí/No
  if (field?.type === 'boolean') {
    return v === true ? 'Sí' : v === false ? 'No' : '';
  }

  // Valores con catálogo
  if (field?.options) {
    const map = this.optionMaps[field.options];
    if (!map) return String(v);

    if (field.type === 'array') {
      if (!Array.isArray(v)) return '';
      return v.map((id: any) => map.get(Number(id)) ?? String(id)).join(', ');
    }

    return map.get(Number(v)) ?? String(v);
  }

  // Arrays sin catálogo
  if (Array.isArray(v)) return v.join(', ');

  return String(v);
}

*/

}
