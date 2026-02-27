import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ControlService } from '../../../service/control.service';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { Registro } from '../../../model/Registro';
import { RegistroService } from '../../../service/registro.service';
import { registroAListaPreview } from '../../../../../shared/encuesta-detalle';


@Component({
  selector: 'app-enviados',
  standalone: true,
  imports: [
    CommonModule, 
    ButtonModule, 
    DialogModule
  ],
  templateUrl: './enviados.component.html',
  styleUrl: './enviados.component.css'
})
export class EnviadosComponent {
  enviados:Registro[]=[];
  cargando=true;
  previewVisible=false;
  preview:Registro|null=null;

  previewFotosUrls: string[] = [];
  previewDniUrl: string | null = null;
  cargandoMedia = false;

  audioPreviewUrl: string | null = null;
  loadingAudio = false;
  
  private audioObjectUrl?: string;

  constructor(
    private registroService: RegistroService, 
    private controlService: ControlService,
    private router: Router) {}

  async ngOnInit(){
    await this.cargar();
  }

  async cargar(){
    this.cargando=true;
    const regs=await this.registroService.listarRegistros();
    this.enviados=regs
     .filter(r=>r.estado==='ENVIADO')
     .sort((a,b)=>(b.actualizadoEn??'').localeCompare(a.actualizadoEn??''));
    this.cargando=false;

  }

  volver() {
    this.router.navigate(['/registros']);
  }

  async ver(r: Registro) {
    this.preview = r;
    this.previewVisible = true;

    this.previewFotosUrls = [];
    this.previewDniUrl = null;

    if (this.audioPreviewUrl) URL.revokeObjectURL(this.audioPreviewUrl);
    this.audioPreviewUrl = null;
    this.loadingAudio = false;
    
    if (!r.idFicha) return;
    this.cargandoMedia = true;
    
    try {
      const fotos = await this.registroService.listarFotosPorFicha(r.idFicha);
      
      // DNI
      const dni = (fotos ?? []).find(f => (f?.tipo_foto ?? '').toLowerCase() === 'dni');
      this.previewDniUrl = dni ? this.fotoSrcFromApi(dni) : null;

      // FOTOS
      this.previewFotosUrls = (fotos ?? [])
      .filter(f => {
        const t = (f?.tipo_foto ?? '').toLowerCase();
        return t !== 'dni' && t !== 'firma'; // excluye firma
        })

        /*
      .map(f => f?.url_foto)
      .filter(Boolean);
      */
     .map(f => this.fotoSrcFromApi(f))
    .filter((u): u is string => !!u);

      /*this.previewDniUrl =
      fotos.find(f => (f?.tipo_foto ?? '').toLowerCase() === 'dni')?.url_foto ?? null;
*/
      await this.cargarAudioPreview(r.idFicha);

    } catch (e) {
      console.error('No se pudo cargar fotos:', e);
    } finally {
      this.cargandoMedia = false;
    }
  }

  cerrarPreview() {
    this.previewVisible = false;
    this.preview = null;
  }

  mostrarFecha(iso?: string) {
    if (!iso) return '';
    return new Date(iso).toLocaleString();
  }

  datosComoLista() {
    return registroAListaPreview(this.preview, 'enviados')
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


 getFirmaPreview(value?: string | null) {
  if (!value) return null;
  if (value.startsWith('data:image/')) return value;

  const isPng = value.startsWith('iVBOR');// PNG
  const isJpg = value.startsWith('/9j/'); // JPEG

  const mime = isPng ? 'image/png' : isJpg ? 'image/jpeg' : 'image/png';
  return `data:${mime};base64,${value}`;
}


 async cargarAudioPreview(idFicha: number) {
  if (this.audioPreviewUrl) URL.revokeObjectURL(this.audioPreviewUrl);
  this.audioPreviewUrl = null;
  this.loadingAudio = true;

  try {
    const blob = await this.controlService.obtenerAudioFichaBlob(idFicha);
    this.audioPreviewUrl = URL.createObjectURL(blob);
  } catch (e) {
    console.error('No se pudo cargar audio:', e);
    this.audioPreviewUrl = null;
  } finally {
    this.loadingAudio = false;
  }
}

private fotoSrcFromApi(f: any): string | null {
  const raw = f?.url_foto;
  if (!raw) return null;

  if (typeof raw === 'string' && raw.startsWith('data:image/')) return raw;

  // PNG
  const isPng = typeof raw === 'string' && raw.startsWith('iVBOR');

  // JPEG
  const isJpg = typeof raw === 'string' && raw.startsWith('/9j/');
  const mime = isPng ? 'image/png' : isJpg ? 'image/jpeg' : 'image/jpeg';

  return `data:${mime};base64,${raw}`;
}

}
