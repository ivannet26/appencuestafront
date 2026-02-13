import { Component, ElementRef, ViewChild, AfterViewInit, OnInit  } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { ButtonModule } from 'primeng/button';
import { ListboxModule } from 'primeng/listbox';
import { MultiSelectModule } from 'primeng/multiselect';
import { CheckboxModule } from 'primeng/checkbox';
import { CommonModule } from '@angular/common';
import { RadioButtonModule } from 'primeng/radiobutton';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { RegistroService } from '../../../service/registro.service';
import { Registro } from '../../../model/Registro';
import { EstadoRegistro } from '../../../model/EstadoRegistro';
import { DialogModule } from 'primeng/dialog';
import { ActivatedRoute } from '@angular/router';
import { Router } from '@angular/router';
import { EncuestaApiService } from '../../../service/encuesta-api.service';
import { 
  CENTROS_POBLADOS,
  USOS_AREA,
  TENENCIAS,
  NECESIDADES,
  ALUMBRADO,
  SERVICIOS_EDIFICACION,
  NIVELES_ESTUDIO,
  ATENCION_EMERGENCIA,
  OCUPACION_PRINCIPAL,
  FRECUENCIA_INGRESO,
  RIEGO,
  AGUA,
 } from '../../../../../shared/encuesta-opciones';
import { ConfigService } from '../../../service/config.service';

type OpcionCheck = { id: number; nombre: string; selected: boolean };

@Component({
  selector: 'app-encuesta',
  standalone: true,
  imports: [
    FormsModule,
    InputTextModule,
    DropdownModule,
    ButtonModule,
    ListboxModule,
    MultiSelectModule,
    CheckboxModule,
    CommonModule,
    RadioButtonModule,
    ToastModule,
    DialogModule,

  ],
  providers: [MessageService],
  templateUrl: './encuesta.html',
  styleUrl: './encuesta.css',
})

export class EncuestaComponent implements AfterViewInit,OnInit {
  @ViewChild('signatureCanvas') signatureCanvas!: ElementRef<HTMLCanvasElement>;

  constructor(
    private messageService: MessageService,
    private registroService: RegistroService,
    private route: ActivatedRoute,
    private router: Router,
    private api: EncuestaApiService,
    private configService: ConfigService,
  ) {}



  
  tenenciaSeleccionada: number | null = null;
  totalAmbientes: number | null = null;
  aniosConstruccion: number | null = null;
  centrosSeleccionados: number[] = [];
  jefeHogarNombres: string = '';
  dni: string = '';
  usosAreaSeleccionados: number[] = [];
  nivelEstudioSeleccionado: number | null = null;
  produccionAgricolaTotal: number | null = null;
  produccionPecuariaTotalSeleccionada: number | null = null;
  alumbradoSeleccionados: number[] = [];


  desague: boolean | null = null;
  centrosEducativosCercanos: boolean | null = null;
  sintomaUltimas4Semanas: boolean | null = null;
  saludCercanos: boolean | null = null;
  ocupacionSecundaria: boolean | null = null;
  vendeCultivos: boolean | null = null;
  tiempoAcceso: boolean | null = null;
  trasladoPie: boolean | null = null;
  necesidadSeleccionada: number | null = null;
  atencionEmergenciaSeleccionada: number[] = [];
  ocupacionPrincipalSeleccionada: number | null = null;
  latitud: number | null = null;
  longitud: number | null = null;
  ubicacionError: string = '';
  
  aguaSeleccionados: number[] = [];
serviciosSeleccionados: number[] = [];
frecuenciaIngresoSeleccionada: number | null = null;
riegoSeleccionado: number | null = null;

  supportsRecording = typeof window !== 'undefined' && 'MediaRecorder' in window;
  isRecording = false;
  isUploading = false;
  private stream: MediaStream | null = null
  private mediaRecorder: MediaRecorder | null = null
  private chunks: BlobPart[] = [];
  audioBlob: Blob | null = null;
  audioFile: File | null = null;
  audioUrl: string | null = null;



  private ctx!: CanvasRenderingContext2D;
  
  private drawing = false;
  private lastX = 0;
  private lastY = 0;

  dniFileName = '';
  //fotoFileName = '';
  dniFile: File | null = null;
  //fotoFile: File | null = null;
  dniPreview: string | null = null;
  //fotoPreview: string | null = null;
  fotoFiles: File[] = [];
  fotoPreviews: string[] = [];
  registroIdActual: string | null = null;
  creadoEnActual: string | null = null;


  USO_AREA_OTRO_ID = 9;
  usosAreaOtroTexto = '';
  TENENCIA_OTRO_ID = 4;
  tenenciaOtroTexto = '';
  NECESIDAD_OTRO_ID = 9;
  necesidadOtroTexto = '';
  ALUMBRADO_OTRO_ID = 5; 
  alumbradoOtroTexto = '';
  NIVEL_ESTUDIO_OTRO_ID = 8;
  nivelEstudioOtroTexto = '';
  ATENCION_EMERGENCIA_OTRO_ID = 4;
  atencionEmergenciaOtroTexto = ''
  OCUPACION_PRINCIPAL_OTRO_ID = 4; 
  ocupacionPrincipalOtroTexto = '';

  mostrarDialogoDraft = false;
  nombreDraft = '';
  guardandoDraft = false;
  codigo: string = '';
  telefono: string = '';
  firmaDataUrl: string | null = null;

  fechaBorrador?: string | null;
  horaBorrador?: string | null;
  fechaFinalizado?: string | null;
  horaFinalizado?: string | null;
  fechaEnviado?: string | null;
  horaEnviado?: string | null;

  centrosPoblados = CENTROS_POBLADOS;
  usosArea = USOS_AREA;

  // dropdown (single)
  tenencias = TENENCIAS;
  nivelesEstudio = NIVELES_ESTUDIO;

  // checkbox/multiselect 
  aguaOpciones = AGUA;
  necesidadesOpciones = NECESIDADES;
  alumbradoOpciones = ALUMBRADO;
  serviciosEdificacion = SERVICIOS_EDIFICACION;
  atencionEmergenciaOpciones = ATENCION_EMERGENCIA;
  ocupacionPrincipalOpciones = OCUPACION_PRINCIPAL;
  frecuenciaIngresoOpciones = FRECUENCIA_INGRESO;
  riegoOpciones = RIEGO;

  //fotoFiles1: File[] = [];
  //fotoPreviews1: string[] = [];
  //fotoFiles2: File[] = [];
  //fotoPreviews2: string[] = [];


  isSubmitting = false;

  ngAfterViewInit() {
    this.initCanvas();
    
    /*
    if (this.firmaDataUrl) {
      this.pintarFirmaDesdeDataUrl(this.firmaDataUrl);
    }
      */

    setTimeout(() => this.resizeCanvas(), 0);
    window.addEventListener('resize', () => this.resizeCanvas());
  }


  async ngOnInit() {

    const id = this.route.snapshot.paramMap.get('id');

    // si no hay id en ruta, intenta cargar el último borrador
    if (!id) {
      this.registroIdActual = null;
      this.creadoEnActual = null;
      this.nombreDraft = '';
      return;
    }

    // abriendo registro existente
    const reg = await this.registroService.obtenerPorId(id);
    if (!reg) return;
    
    this.registroIdActual = reg.id;
    this.creadoEnActual = reg.creadoEn;
    this.nombreDraft = reg.nombreRegistro;
    
    this.cargarDatosFormulario(reg.datos);

    this.messageService.add({
      severity: 'info',
      summary: 'Borrador cargado',
      detail: 'Puedes continuar editando tu registro',
    });

  }


  toggleSingle(list: OpcionCheck[], clicked: OpcionCheck) {
    if (clicked.selected) {
      // Deja solo 1 marcado
      for (const item of list) {
        if (item.id !== clicked.id) item.selected = false;
      }
    }
  }

  private initCanvas(){
    const canvas=this.signatureCanvas.nativeElement;
    const ctx=canvas.getContext('2d');
    if(!ctx) return;

    this.ctx=ctx;
    this.resizeCanvas();

    //estilo de trazo
    this.ctx.lineWidth=2.5;
    this.ctx.lineCap='round';
    this.ctx.lineJoin='round';
    this.ctx.strokeStyle='#111827';
  }


  private resizeCanvas(){
    const canvas=this.signatureCanvas.nativeElement;

    const parent=canvas.parentElement;
    if(!parent) return;

    const rect=parent.getBoundingClientRect();
    const ratio=window.devicePixelRatio||1;

    if (rect.width <= 0) return;

    const prevW = canvas.width;
    const prevH = canvas.height;

    // guarda lo que había dibujado antes
    /*
    const temp=document.createElement('canvas');
    temp.width=canvas.width;
    temp.height=canvas.height;
    const tctx=temp.getContext('2d');
    if(tctx) tctx.drawImage(canvas,0,0);
    */
   let temp: HTMLCanvasElement | null = null;
  if (prevW > 0 && prevH > 0) {
    temp = document.createElement('canvas');
    temp.width = prevW;
    temp.height = prevH;
    const tctx = temp.getContext('2d');
    if (tctx) tctx.drawImage(canvas, 0, 0);
  }

    canvas.width=Math.floor(rect.width*ratio);
    canvas.height=Math.floor(220*ratio);
    canvas.style.width=`${rect.width}px`;
    canvas.style.height=`220px`;

    this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    // restaura lo previo
    if (temp && temp.width > 0 && temp.height > 0) {
      this.ctx.drawImage(temp, 0, 0, temp.width / ratio, temp.height / ratio);
    }

  }

  startSign(ev: PointerEvent) {
    this.drawing = true;
    const { x, y } = this.getPos(ev);
    this.lastX = x;
    this.lastY = y;
  }

  moveSign(ev: PointerEvent) {
    if (!this.drawing) return;

    const { x, y } = this.getPos(ev);
    this.ctx.beginPath();
    this.ctx.moveTo(this.lastX, this.lastY);
    this.ctx.lineTo(x, y);
    this.ctx.stroke();

    this.lastX = x;
    this.lastY = y;
  }

  endSign() {

    /*
    this.drawing = false;
    const canvas = this.signatureCanvas.nativeElement;
    const dataUrl = canvas.toDataURL('image/png');
     this.firmaDataUrl = dataUrl.split(',')[1]; 
     */
    //this.firmaDataUrl = canvas.toDataURL('image/png');


    const canvas = this.signatureCanvas?.nativeElement;
const dataUrl = canvas ? canvas.toDataURL('image/png') : null;

if (dataUrl && dataUrl.length > 100) {
  this.firmaDataUrl = dataUrl;
}
  }

  clearSignature() {
    if (!this.signatureCanvas) {
      this.firmaDataUrl = null;
      return;
    }

    const canvas = this.signatureCanvas.nativeElement;

    if (!this.ctx) {
      this.firmaDataUrl = null;
      return;
    }

    this.ctx.clearRect(0, 0, canvas.width, canvas.height);
    this.firmaDataUrl = null;
  }

  downloadSignature() {
    const canvas = this.signatureCanvas.nativeElement;
    const url = canvas.toDataURL('image/png');

    const a = document.createElement('a');
    a.href = url;
    a.download = 'firma.png';
    a.click();
  }

  private getPos(ev: PointerEvent) {
    const canvas = this.signatureCanvas.nativeElement;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ev.clientX - rect.left,
      y: ev.clientY - rect.top,
    };
  }

  obtenerUbicacion(){
    this.ubicacionError='';

    if(!navigator.geolocation){
      this.ubicacionError='Este dispositivo no soporta geolocalización';
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos)=>{
        // redondeo
        this.latitud=Number(pos.coords.latitude.toFixed(6));
        this.longitud=Number(pos.coords.longitude.toFixed(6));
      },
      (err)=>{
        if(err.code==err.PERMISSION_DENIED) this.ubicacionError='Permiso de ubicación denegado';
        else if (err.code === err.POSITION_UNAVAILABLE) this.ubicacionError = 'No se pudo obtener la ubicación.';
        else if (err.code === err.TIMEOUT) this.ubicacionError = 'La solicitud de ubicación expiró.';
        else this.ubicacionError = 'Error obteniendo ubicación.';
      },

      {
        enableHighAccuracy:true,
        timeout:10000,
        maximumAge:0
      }
    );
  }

  limpiarUbicacion(){
    this.latitud=null;
    this.longitud=null;
    this.ubicacionError='';
  }

  onDniFile(event:Event){
    const input=event.target as HTMLInputElement;
    const file=input.files?.[0]??null;
    this.dniFile = file;
    this.dniFileName = file ? file.name : '';

    if(file){
      this.dniPreview=URL.createObjectURL(file);
    }else{
      this.dniPreview=null;
    }
  }

  clearDni(input:HTMLInputElement){
    this.dniFileName='';
    this.dniPreview=null;
    input.value='';
  }

  private isImage(file: File) {
    return file.type.startsWith('image/');
  }

  private filesToPreviews(files: File[]): Promise<string[]> {
    const toDataUrl = (file: File) =>
      new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      
      return Promise.all(files.map(toDataUrl));
    }

    /*
    async onFotoFilesSelected(event: Event, input: HTMLInputElement) {
      const fileList = (event.target as HTMLInputElement).files;
      if (!fileList) return;
      
      const selected = Array.from(fileList).filter(f => this.isImage(f));
      const remaining = 10 - this.fotoFiles.length;
      const toAdd = selected.slice(0, Math.max(0, remaining));
      this.fotoFiles = [...this.fotoFiles, ...toAdd];
      this.fotoPreviews = await this.filesToPreviews(this.fotoFiles);
      
      // permite seleccionar de nuevo el mismo archivo
      input.value = '';
    }
      

    async onFotoFilesSelected(
  event: Event,
  input: HTMLInputElement,
  slot: 1 | 2
) {
  const fileList = (event.target as HTMLInputElement).files;
  if (!fileList) return;

  const selected = Array.from(fileList).filter(f => this.isImage(f));

  const currentFiles = slot === 1 ? this.fotoFiles1 : this.fotoFiles2;
  const remaining = 10 - currentFiles.length;
  const toAdd = selected.slice(0, Math.max(0, remaining));

  const nextFiles = [...currentFiles, ...toAdd];

  if (slot === 1) {
    this.fotoFiles1 = nextFiles;
    this.fotoPreviews1 = await this.filesToPreviews(this.fotoFiles1);
  } else {
    this.fotoFiles2 = nextFiles;
    this.fotoPreviews2 = await this.filesToPreviews(this.fotoFiles2);
  }

  input.value = '';
}*/



/*
  removeFotoAt(index: number, input: HTMLInputElement) {
    const url = this.fotoPreviews[index];
    if (url) URL.revokeObjectURL(url); 
    this.fotoFiles.splice(index, 1);
    this.fotoPreviews.splice(index, 1);
    input.value = '';

    this.messageService.add({ severity: 'info', summary: 'Foto eliminada', detail: 'Se eliminó la foto seleccionada' });
  }


removeFotoAt(i: number, input: HTMLInputElement, slot: 1 | 2) {
  if (slot === 1) {
    this.fotoFiles1.splice(i, 1);
    this.fotoFiles1 = [...this.fotoFiles1];
    this.filesToPreviews(this.fotoFiles1).then(p => this.fotoPreviews1 = p);
  } else {
    this.fotoFiles2.splice(i, 1);
    this.fotoFiles2 = [...this.fotoFiles2];
    this.filesToPreviews(this.fotoFiles2).then(p => this.fotoPreviews2 = p);
  }
  input.value = '';
}
  */

  /*
  clearAllFoto(input: HTMLInputElement) {
    for (const url of this.fotoPreviews) {
      URL.revokeObjectURL(url); 
    }
    
    this.fotoFiles = [];
    this.fotoPreviews = [];
    input.value = '';
    this.messageService.add({ severity: 'warn', summary: 'Fotos eliminadas', detail: 'Se eliminaron todas las fotos' });
  }
    
  clearAllFoto(input: HTMLInputElement, slot: 1 | 2) {
  if (slot === 1) { this.fotoFiles1 = []; this.fotoPreviews1 = []; }
  else { this.fotoFiles2 = []; this.fotoPreviews2 = []; }
  input.value = '';
}
*/

 /* onFotoFile(event:Event){
    const input=event.target as HTMLInputElement;
    const file=input.files?.[0]??null;
    this.fotoFileName = file ? file.name : '';

    if(file){
      this.fotoPreview=URL.createObjectURL(file);
    }else{
      this.fotoPreview=null;
    }
  }

  clearFoto(input:HTMLInputElement){
    this.fotoFileName='';
    this.fotoPreview=null;
    input.value='';
  }
     */


  /*
  async guardarBoton() {
    const registro = await this.construirRegistro('BORRADOR');
    await this.registroService.guardarRegistro(registro);
    
    this.messageService.add({
      severity: 'success',
      summary: 'Guardado',
      detail: 'Borrador guardado correctamente',
    });
  }
    */
   abrirDialogoDraft() {
  this.nombreDraft = `Proyecto_Chagual_v1 - `;
  this.mostrarDialogoDraft = true;
}


async confirmarGuardarDraft() {
  this.guardandoDraft = true;
  try {
    const registro = await this.construirRegistro('BORRADOR');
    const { fecha, hora } = this.FechaHora();

    registro.fechaBorrador = fecha;
    registro.horaBorrador = hora;
    registro.nombreRegistro = this.nombreDraft?.trim() || registro.nombreRegistro;

    const result = await this.registroService.guardarBorradorConSync(registro,{
      dni:this.dniFile,
      fotos:this.fotoFiles,
      audio:this.audioFile,
    });

    this.messageService.add({
      severity:result.modo === 'online' ? 'success' : 'warn',
      summary: 'Guardado',
      detail:
      result.modo === 'online'
      ? 'Borrador guardado en servidor y local'
      : result.tieneMedia
       ? 'Borrador guardado localmente'
       : 'Borrador guardado local (sin internet)',
    });

    this.mostrarDialogoDraft = false;

    /*
    await this.registroService.guardarRegistro(registro);

    this.messageService.add({
      severity: 'success',
      summary: 'Guardado',
      detail: 'Registro almacenado como BORRADOR',
    });

    this.mostrarDialogoDraft = false;
    */

    // guarda "último borrador"
    this.registroService.guardarUltimoBorradorId(registro.id);

    this.router.navigate(['/registros'], {
      state: {
        toast: { severity: 'success', summary: 'Guardado', detail: 'Borrador guardado' }
      }
    });


  } finally {
    this.guardandoDraft = false;
  }
}


private getFirmaBase64Reducida(): string | null {
  const canvas = this.signatureCanvas?.nativeElement;
  if (!canvas) return null;

  // JPEG reduce el tamaño
  const dataUrl = canvas.toDataURL('image/png', 0.6);


  return dataUrl.split(',')[1] ?? null;
}

 async onSubmit() {
  if (this.isSubmitting) return;
  this.isSubmitting = true;
  let registro: any = null;
  const firmaBase64 = this.isSignatureEmpty() ? null : this.getFirmaBase64Reducida();

  const mediaSnapshot = {
    dni: this.dniFile ?? null,
    fotos: [...this.fotoFiles].slice(0, 10),
    audio: this.audioFile ?? null,
    firmaBase64: firmaBase64 ?? null,
  };
 

  try {
    const online = navigator.onLine;

    if (!online) {
      const registroPendiente = await this.construirRegistro('PENDIENTE');
      const { fecha, hora } = this.FechaHora();
      registroPendiente.fechaFinalizado = fecha;
      registroPendiente.horaFinalizado = hora;
      await this.registroService.guardarRegistro(registroPendiente);

      this.limpiarFormulario(); 
      this.router.navigate(['/registros'], {
        state: {
          toast: {
            severity: 'warn',
            summary: 'Pendiente',
            detail: 'Sin conexión. Se guardó como PENDIENTE',
          }
        }
      });
      return;
    }

    // online
    registro = await this.construirRegistro('PENDIENTE');
    const { fecha, hora } = this.FechaHora();
    registro.fechaFinalizado = fecha;
    registro.horaFinalizado = hora;
    await this.registroService.guardarRegistro(registro);

    const controlRes = await this.api.crearControl({
      codigo: String(registro.datos?.codigo ?? ''),
      telefono_contacto: String(registro.datos?.telefono ?? ''),
      estado: 'PENDIENTE',
    });

    console.log('RESPUESTA crearControl:', controlRes);
    console.log('KEYS crearControl:', controlRes ? Object.keys(controlRes) : null);

    const idControl = controlRes?.id_control ?? controlRes?.idControl;
    if (!idControl) throw new Error('Backend no devolvió id_control');

    registro.datos.firmaBase64Reducida = firmaBase64;
    await this.registroService.guardarRegistro(registro);

    const idFicha = await this.registroService.crearFichaBack(registro, idControl);

    // subir media antes de limpiar
    console.log('firmaBase64 length', mediaSnapshot.firmaBase64?.length);
    console.log('dni:', this.dniFile?.name);
    console.log('fotos:', this.fotoFiles.map(f => f.name));


    const resultadoMedia = await this.registroService.subirMedia(idFicha,mediaSnapshot);
    if(!resultadoMedia.ok) throw resultadoMedia.error;


    registro.idControl = idControl;
    registro.idFicha = idFicha ?? null;

    registro.estado = 'ENVIADO';
    const fh = this.FechaHora();
    registro.fechaEnviado = fh.fecha;
    registro.horaEnviado = fh.hora;
    await this.registroService.guardarRegistro(registro);

    this.limpiarFormulario();

    this.router.navigate(['/registros'], {
      state: {
        toast: {
          severity: 'success',
          summary: 'Enviado',
          detail: 'Formulario enviado correctamente',
        }
      }
    });
    return;

  } catch (err: any) {

    console.error('ERROR onSubmit completo:', err);
  console.log('status:', err?.status);
  console.log('error:', err?.error);
  console.log('detail:', err?.error?.detail);
  console.log('message:', err?.message);
  
    if (registro) {
      registro.estado = 'PENDIENTE';
      await this.registroService.guardarRegistro(registro);
    }

    this.router.navigate(['/registros'], {
      state: {
        toast: {
          severity: 'error',
          summary: 'Error al enviar',
          detail: 'No se pudo enviar al servidor. Se guardó como PENDIENTE',
        }
      }
    });
    return;

  } finally {
    this.isSubmitting = false;
  }
}




  isOtroSelected(selectedIds: any[] | null | undefined, otroId: number): boolean {
    if (!Array.isArray(selectedIds)) return false;
    return selectedIds.includes(otroId);
  }

  handleOtroChange(selectedValue: any, otroId: any, otherTextKey: string) {
    if (selectedValue !== otroId) {
      (this as any)[otherTextKey] = '';
    }
  }

  handleOtroMultiChange(selectedIds: any[] | null | undefined, otroId: number, otherTextKey: string) {
    if (!Array.isArray(selectedIds) || !selectedIds.includes(otroId)) {
      (this as any)[otherTextKey] = '';
    }
  }
  
  async startRecording(): Promise<void> {
    if (!this.supportsRecording) return;
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = this.pickMimeType();

      this.mediaRecorder = mimeType
      ? new MediaRecorder(this.stream, { mimeType })
      : new MediaRecorder(this.stream);
      this.chunks = [];
      
      this.mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) this.chunks.push(e.data);
      };
      
      this.mediaRecorder.onstop = () => {
        const finalMime = this.mediaRecorder?.mimeType || 'audio/webm';
        this.audioBlob = new Blob(this.chunks, { type: finalMime });
        
        const ext =
        finalMime.includes('mp4') ? 'm4a' :
        finalMime.includes('ogg') ? 'ogg' : 'webm';
        
        this.audioFile = new File([this.audioBlob], `audio-${Date.now()}.${ext}`, { type: finalMime });
        this.setAudioUrl(this.audioBlob);
        this.cleanupStream();
      };
      
      this.mediaRecorder.start();
      this.isRecording = true;
    } catch (err) {
      console.error('Micrófono no disponible:', err);
      this.isRecording = false;
      this.cleanupStream();
    }
  }
  
  stopRecording(): void {
    if (!this.mediaRecorder || this.mediaRecorder.state === 'inactive') return;
    this.mediaRecorder.stop();
    this.isRecording = false;
  }
  
  onAudioSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    
    this.clearAudio(); // reemplaza lo anterior si existía


    this.audioFile = file;
    this.audioBlob = file; 
    this.setAudioUrl(file);
    
    // para poder seleccionar el mismo archivo nuevamente
    input.value = '';
    }
    
    clearAudio(): void {
      this.audioBlob = null;
      this.audioFile = null;
      
      if (this.audioUrl) URL.revokeObjectURL(this.audioUrl);
      this.audioUrl = null;
    }
    
    private setAudioUrl(blob: Blob): void {
      if (this.audioUrl) URL.revokeObjectURL(this.audioUrl);
      this.audioUrl = URL.createObjectURL(blob);
    }
    
    private cleanupStream(): void {
      if (this.stream) {
        this.stream.getTracks().forEach((t) => t.stop());
        this.stream = null;
      }
      this.mediaRecorder = null;
    }
    
    private pickMimeType(): string | null {
      const candidates = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/ogg;codecs=opus',
        'audio/ogg',
        'audio/mp4',
      ];
      
      for (const t of candidates) {
        if (window.MediaRecorder?.isTypeSupported?.(t)) return t;
      }
      return null;
    }


  private async construirRegistro(estado: EstadoRegistro): Promise<Registro> {
  const ahora = new Date().toISOString();
  const id = this.registroIdActual ?? crypto.randomUUID();
  const creadoEn = this.creadoEnActual ?? ahora;

  return {
    id,
    nombreRegistro: this.nombreDraft?.trim()
      ? this.nombreDraft.trim()
      : `Proyecto_Chagual_v1 - ${Date.now()}`,
    creadoEn,
    actualizadoEn: ahora,
    estado,
    datos: this.armarDatosFormulario(),

    adjuntos: {
      dni: this.dniFile
        ? {
            campo: 'dni',
            nombre: this.dniFile.name,
            tipo: this.dniFile.type,
            tamano: this.dniFile.size,
            ultimaModificacion: this.dniFile.lastModified,
          }
        : null,

      fotos: this.fotoFiles.map((f) => ({
        campo: 'fotos',
        nombre: f.name,
        tipo: f.type,
        tamano: f.size,
        ultimaModificacion: f.lastModified,
      })),

      audio: this.audioFile
        ? {
            campo: 'audio',
            nombre: this.audioFile.name,
            tipo: this.audioFile.type,
            tamano: this.audioFile.size,
            ultimaModificacion: this.audioFile.lastModified,
          }
        : null,
    },
  };
}


  private cargarDatosFormulario(datos: any) {
  // texto y numeros
  this.jefeHogarNombres = datos?.jefeHogarNombres ?? '';
  this.dni = datos?.dni ?? '';
  this.totalAmbientes = datos?.totalAmbientes ?? null;
  this.aniosConstruccion = datos?.aniosConstruccion ?? null;
  this.produccionAgricolaTotal = datos?.produccionAgricolaTotal ?? null;
  this.produccionPecuariaTotalSeleccionada = datos?.produccionPecuariaTotalSeleccionada ?? null;
  this.telefono=datos?.telefono??'';
  this.codigo=datos?.codigo??'';

  // selects
  this.tenenciaSeleccionada = datos?.tenenciaSeleccionada ?? null;
  this.necesidadSeleccionada = datos?.necesidadSeleccionada ?? null;
  this.nivelEstudioSeleccionado = datos?.nivelEstudioSeleccionado ?? null;
  this.ocupacionPrincipalSeleccionada = datos?.ocupacionPrincipalSeleccionada ?? null;
  this.aguaSeleccionados = datos?.aguaSeleccionados ?? [];
  this.serviciosSeleccionados = datos?.serviciosSeleccionados ?? [];
  this.frecuenciaIngresoSeleccionada = datos?.frecuenciaIngresoSeleccionada ?? null;
  this.riegoSeleccionado = datos?.riegoSeleccionado ?? null;

  // multiselect
  this.centrosSeleccionados = datos?.centrosSeleccionados ?? [];
  this.usosAreaSeleccionados = datos?.usosAreaSeleccionados ?? [];
  this.alumbradoSeleccionados = datos?.alumbradoSeleccionados ?? [];
  this.atencionEmergenciaSeleccionada = datos?.atencionEmergenciaSeleccionada ?? [];

  // booleanos 
  this.desague = datos?.desague ?? null;
  this.centrosEducativosCercanos = datos?.centrosEducativosCercanos ?? null;
  this.sintomaUltimas4Semanas = datos?.sintomaUltimas4Semanas ?? null;
  this.saludCercanos = datos?.saludCercanos ?? null;
  this.ocupacionSecundaria = datos?.ocupacionSecundaria ?? null;
  this.vendeCultivos = datos?.vendeCultivos ?? null;
  this.tiempoAcceso = datos?.tiempoAcceso ?? null;
  this.trasladoPie = datos?.trasladoPie ?? null;

  // textos "otro"
  this.tenenciaOtroTexto = datos?.tenenciaOtroTexto ?? '';
  this.necesidadOtroTexto = datos?.necesidadOtroTexto ?? '';
  this.usosAreaOtroTexto = datos?.usosAreaOtroTexto ?? '';
  this.alumbradoOtroTexto = datos?.alumbradoOtroTexto ?? '';
  this.nivelEstudioOtroTexto = datos?.nivelEstudioOtroTexto ?? '';
  this.ocupacionPrincipalOtroTexto = datos?.ocupacionPrincipalOtroTexto ?? '';
  this.atencionEmergenciaOtroTexto = datos?.atencionEmergenciaOtroTexto ?? '';

  // ubicación
  this.latitud = datos?.latitud ?? null;
  this.longitud = datos?.longitud ?? null;

  this.firmaDataUrl = datos?.firmaDataUrl ?? null;
}

 private armarDatosFormulario() {
  return {
    // texto y numeros
    jefeHogarNombres: this.jefeHogarNombres,
    dni: this.dni,
    totalAmbientes: this.totalAmbientes,
    aniosConstruccion: this.aniosConstruccion,
    produccionAgricolaTotal: this.produccionAgricolaTotal,
    produccionPecuariaTotalSeleccionada: this.produccionPecuariaTotalSeleccionada,
    telefono:this.telefono,
    codigo:this.codigo,

    // selects
    centrosSeleccionados: this.centrosSeleccionados,
    tenenciaSeleccionada: this.tenenciaSeleccionada,
    necesidadSeleccionada: this.necesidadSeleccionada,
    nivelEstudioSeleccionado: this.nivelEstudioSeleccionado,
    ocupacionPrincipalSeleccionada: this.ocupacionPrincipalSeleccionada,
    aguaSeleccionados:this.aguaSeleccionados,
    serviciosSeleccionados:this.serviciosSeleccionados,
    frecuenciaIngresoSeleccionada:this.frecuenciaIngresoSeleccionada,
    riegoSeleccionado:this.riegoSeleccionado,

    // multiselect
    usosAreaSeleccionados: this.usosAreaSeleccionados,
    alumbradoSeleccionados: this.alumbradoSeleccionados,
    atencionEmergenciaSeleccionada: this.atencionEmergenciaSeleccionada,

    // booleanos radio
    desague: this.desague,
    centrosEducativosCercanos: this.centrosEducativosCercanos,
    sintomaUltimas4Semanas: this.sintomaUltimas4Semanas,
    saludCercanos: this.saludCercanos,
    ocupacionSecundaria: this.ocupacionSecundaria,
    vendeCultivos: this.vendeCultivos,
    tiempoAcceso: this.tiempoAcceso,
    trasladoPie: this.trasladoPie,

    // otros textos
    tenenciaOtroTexto: this.tenenciaOtroTexto,
    necesidadOtroTexto: this.necesidadOtroTexto,
    usosAreaOtroTexto: this.usosAreaOtroTexto,
    alumbradoOtroTexto: this.alumbradoOtroTexto,
    nivelEstudioOtroTexto: this.nivelEstudioOtroTexto,
    ocupacionPrincipalOtroTexto: this.ocupacionPrincipalOtroTexto,
    atencionEmergenciaOtroTexto: this.atencionEmergenciaOtroTexto,

    // ubicacion
    latitud: this.latitud,
    longitud: this.longitud,

    firmaDataUrl: this.firmaDataUrl,
    firmaEstado: this.firmaDataUrl ? 'Registrada' : '',
  };
}

onToggleArray(arr: number[], id: number, checked: boolean) {
  const idx = arr.indexOf(id);
  if (checked && idx === -1) arr.push(id);
  if (!checked && idx !== -1) arr.splice(idx, 1);
}

private pintarFirmaDesdeDataUrl(dataUrl: string) {
  if (!this.signatureCanvas || !this.ctx) return;

  const img = new Image();
  img.onload = () => {
    const canvas = this.signatureCanvas.nativeElement;
    this.ctx.clearRect(0, 0, canvas.width, canvas.height);
    this.ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  };
  img.src = dataUrl;
}

private limpiarFormulario() {
  this.codigo = '';
  this.telefono = '';
  this.centrosSeleccionados = [];
  this.jefeHogarNombres = '';
  this.dni = '';

  this.usosAreaSeleccionados = [];
  this.usosAreaOtroTexto = '';

  this.tenenciaSeleccionada = null;
  this.tenenciaOtroTexto = '';

  this.totalAmbientes = null;
  this.aniosConstruccion = null;

  this.aguaSeleccionados = [];
  this.serviciosSeleccionados = [];
  this.frecuenciaIngresoSeleccionada = null;
  this.riegoSeleccionado = null;

  this.desague = null;
  this.necesidadSeleccionada = null;
  this.necesidadOtroTexto = '';

  this.alumbradoSeleccionados = [];
  this.alumbradoOtroTexto = '';

  this.nivelEstudioSeleccionado = null;
  this.nivelEstudioOtroTexto = '';

  this.centrosEducativosCercanos = null;
  this.tiempoAcceso = null;
  this.sintomaUltimas4Semanas = null;
  this.saludCercanos = null;
  this.trasladoPie = null;

  this.atencionEmergenciaSeleccionada = [];
  this.atencionEmergenciaOtroTexto = '';

  this.ocupacionPrincipalSeleccionada = null;
  this.ocupacionPrincipalOtroTexto = '';

  this.ocupacionSecundaria = null;
  this.vendeCultivos = null;

  this.produccionAgricolaTotal = null;

  // ubicación
  this.latitud = null;
  this.longitud = null;

  this.clearAudio();
  this.dniFile = null;
  this.dniFileName = '';
  this.dniPreview = null;


  this.fotoFiles = [];
  this.fotoPreviews = [];




  // Firma 
  this.clearSignature();

  //  draft
  this.registroIdActual = null;
  this.creadoEnActual = null;
  this.nombreDraft = '';
}

 private FechaHora() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');

  const fecha = `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
  const hora  = `${pad(d.getHours())}:${pad(d.getMinutes())}`;

  return { fecha, hora };
 }

 /*
 onFotosSelectedP1(ev: any) {
  const files: File[] = Array.from(ev.target.files || []);
  this.fotoFiles1 = files;
  this.fotoPreviews1 = files.map(f => URL.createObjectURL(f));
}

onFotosSelectedP2(ev: any) {
  const files: File[] = Array.from(ev.target.files || []);
  this.fotoFiles2 = files;
  this.fotoPreviews2 = files.map(f => URL.createObjectURL(f));
}

clearPreviewsP1() {
  this.fotoPreviews1.forEach(u => URL.revokeObjectURL(u));
  this.fotoPreviews1 = [];
}
  */

async onFotosSelected(event: Event, input: HTMLInputElement) {
  const fileList = (event.target as HTMLInputElement).files;
  if (!fileList) return;

  const selected = Array.from(fileList).filter(f => f.type.startsWith('image/'));

  const remaining = 10 - this.fotoFiles.length;
  const toAdd = selected.slice(0, Math.max(0, remaining));

  this.fotoFiles = [...this.fotoFiles, ...toAdd];
  this.fotoPreviews = await this.filesToPreviews(this.fotoFiles);

  input.value = '';
}


clearAllFotos(input: HTMLInputElement) {
  this.fotoFiles = [];
  this.fotoPreviews = [];
  input.value = '';
}

async removeFoto(i: number, input: HTMLInputElement) {
  this.fotoFiles.splice(i, 1);
  this.fotoFiles = [...this.fotoFiles];
  this.fotoPreviews = await this.filesToPreviews(this.fotoFiles);
  input.value = '';
}



isSignatureEmpty(): boolean {
  const canvas = this.signatureCanvas?.nativeElement as HTMLCanvasElement | undefined;
  if (!canvas) return true;

  const ctx = canvas.getContext('2d');
  if (!ctx) return true;

  const { width, height } = canvas;
  const data = ctx.getImageData(0, 0, width, height).data;

  for (let i = 3; i < data.length; i += 4) {
    if (data[i] !== 0) return false;
  }
  return true;
}



}
