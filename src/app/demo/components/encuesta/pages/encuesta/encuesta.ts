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

/*
  centrosPoblados = [
    { nombre: 'ANEXO MUYQUE', id: 1 },
    { nombre: 'ANEXO SHIGUES', id: 2 },
    { nombre: 'CASERIO BACAS', id: 3 },
    { nombre: 'OTROS LA TUNA', id: 4 },
    { nombre: 'PUEBLO CHUGAY', id: 5 },
    { nombre: 'ANEXO CHAGUAL', id: 6 },
    { nombre: 'ANEXO EL USHNO', id: 7 },
    { nombre: 'OTROS LA CHIRA', id: 8 },
    { nombre: 'ANEXO YANASARA', id: 9 },
    { nombre: 'CASERIO SHALAR', id: 10 },
    { nombre: 'ANEXO CORRALES', id: 11 },
    { nombre: 'ANEXO PILANCON', id: 12 },
    { nombre: 'ANEXO TRAPICHE', id: 13 },
    { nombre: 'OTROS CONTADERA', id: 14 },
    { nombre: 'ANEXO CACHURBAL', id: 15 },
    { nombre: 'ANEXO TAYAPAMPA', id: 16 },
    { nombre: 'CASERIO CHUSGON', id: 17 },
    { nombre: 'ANEXO SARGOLLPA', id: 18 },
    { nombre: 'ANEXO MANZANITO', id: 19 },
    { nombre: 'CASERIO GUALANGA', id: 20 },
    { nombre: 'ANEXO PURGATORIO', id: 21 },
    { nombre: 'ANEXO SAN ISIDRO', id: 22 },
    { nombre: 'CASERIO COCHORCO', id: 23 },
    { nombre: 'OTROS LLUYALLACO', id: 24 },
    { nombre: 'ANEXO PAUCAPAMPA', id: 25 },
    { nombre: 'OTROS CEBADAPAMPA', id: 26 },
    { nombre: 'PUEBLO ARICAPAMPA', id: 27 },
    { nombre: 'OTROS PALLAR BAJO', id: 28 },
    { nombre: 'OTROS PUQUIO AZUL', id: 29 },
    { nombre: 'OTROS LOS ESPINOS', id: 30 },
    { nombre: 'CASERIO COCHABAMBA', id: 31 },
    { nombre: 'CASERIO SHIRACPATA', id: 32 },
    { nombre: 'ANEXO PIEDRA CHICA', id: 33 },
    { nombre: 'CASERIO PAMPAMARCA', id: 34 },
    { nombre: 'ANEXO FALSO CORRAL', id: 35 },
    { nombre: 'ANEXO CHAMANACUCHO', id: 36 },
    { nombre: 'CASERIO CHAGUALITO', id: 37 },
    { nombre: 'CASERIO CHINACPAMPA', id: 38 },
    { nombre: 'ANEXO PIEDRA GRANDE', id: 39 },
    { nombre: 'ANEXO ACEQUIA PUNTA', id: 40 },
    { nombre: 'CASERIO HUAMANMARCA', id: 41 },
    { nombre: 'OTROS PAN DE AZUCAR', id: 42 },
    { nombre: 'CASERIO SITABAMBITA', id: 43 },
    { nombre: 'OTROS NUEVO SOQUIAN', id: 44 },
    { nombre: 'CASERIO MOLINO VIEJO', id: 45 },
    { nombre: 'CASERIO CHUGOLLPAQUE', id: 46 },
    { nombre: 'CASERIO SAN SALVADOR', id: 47 },
    { nombre: 'CASERIO LA ACHUPALLA', id: 48 },
    { nombre: 'OTROS PAMPA DEL CHINO', id: 49 },
    { nombre: 'CASERIO SAN JUAN BAJO', id: 50 },
    { nombre: 'OTROS COLPA YANASARINA', id: 51 },
    { nombre: 'CASERIO QUEBRADA HONDA', id: 52 },
    { nombre: 'CASERIO PAMPA DEL CONDOR', id: 53 },
    { nombre: 'UNIDAD AGROPECUARIA CALQUICHE', id: 54 },
    { nombre: 'UNIDAD AGROPECUARIA LOS JARDINES', id: 55 },
  ];


  usosArea = [
    { nombre: 'Agrícola', id: 1 },
    { nombre: 'Pecuario', id: 2 },
    { nombre: 'Forestal', id: 3 },
    { nombre: 'Vivienda', id: 4 },
    { nombre: 'Establecimiento comercial', id: 5 },
    { nombre: 'Vivienda agrícola', id: 6 },
    { nombre: 'Vivienda pecuaria', id: 7 },
    { nombre: 'Vivienda comercio', id: 8 },
    { nombre: 'Otro', id: 9 },
  ];

  tenencias = [
    { id: 1, nombre: 'Edificación Propia', selected: false },
    { id: 2, nombre: 'Edificación Alquilada', selected: false },
    { id: 3, nombre: 'Edificación Prestada', selected: false },
    { id: 4, nombre: 'Otro especificar', selected: false },
  ];

  aguaOpciones:  OpcionCheck[] = [
    { id: 1, nombre: 'Red pública', selected: false},
    { id: 2, nombre: 'Acequia', selected: false },
    { id: 3, nombre: 'Pozo' , selected: false},
    { id: 4, nombre: 'Río' , selected: false},
    { id: 5, nombre: 'Otro', selected: false },
  ];


  
  necesidadesOpciones: OpcionCheck[] = [
    { id: 1, nombre: 'Baño', selected: false },
    { id: 2, nombre: 'Letrina', selected: false },
    { id: 3, nombre: 'Libre', selected: false },
    { id: 9, nombre: 'Otro', selected: false },
  ];
  
  alumbradoOpciones = [
    { id: 1, nombre: 'Eléctrico'},
    { id: 2, nombre: 'Mechero' },
    { id: 3, nombre: 'Vela' },
    { id: 4, nombre: 'Ninguno' },
    { id: 5, nombre: 'Otro' },
  ];



  serviciosEdificacion: OpcionCheck[] = [
    { id: 1, nombre: 'Teléfono fijo' , selected: false },
    { id: 2, nombre: 'Teléfono celular' , selected: false },
    { id: 3, nombre: 'TV' , selected: false },
    { id: 4, nombre: 'Cable' , selected: false },
    { id: 5, nombre: 'Internet' , selected: false },
  ];
  
  nivelesEstudio = [
    { id: 1, nombre: 'Primaria incompleta' },
    { id: 2, nombre: 'Primaria completa' },
    { id: 3, nombre: 'Secundaria incompleta' },
    { id: 4, nombre: 'Secundaria completa' },
    { id: 5, nombre: 'Técnica' },
    { id: 6, nombre: 'Superior incompleta' },
    { id: 7, nombre: 'Superior completa' },
    { id: 8, nombre: 'Otro' },
  ];



  atencionEmergenciaOpciones: OpcionCheck[] = [
    { id: 1, nombre: 'Hospital', selected: false },
    { id: 2, nombre: 'Centro de salud', selected: false },
    { id: 3, nombre: 'Puesto de salud', selected: false },
    { id: 4, nombre: 'Otro', selected: false },
  ];
  
  ocupacionPrincipalOpciones: OpcionCheck[] = [
    { id: 1, nombre: 'Agricultor', selected: false },
    { id: 2, nombre: 'Comerciante', selected: false },
    { id: 3, nombre: 'Empleado', selected: false },
    { id: 4, nombre: 'Otros', selected: false },
  ];
  
  
  frecuenciaIngresoOpciones: OpcionCheck[] = [
    { id: 1, nombre: 'Diario', selected: false },
    { id: 2, nombre: 'Semanal', selected: false },
    { id: 3, nombre: 'Quincenal', selected: false },
    { id: 4, nombre: 'Mensual', selected: false },
  ];

  riegoOpciones: OpcionCheck[] = [
    { id: 1, nombre: 'Secano', selected: false },
    { id: 2, nombre: 'Canal de riego', selected: false },
    { id: 3, nombre: 'Otro', selected: false },
  ];

*/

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

  removeFotoAt(index: number, input: HTMLInputElement) {
    const url = this.fotoPreviews[index];
    if (url) URL.revokeObjectURL(url); 
    this.fotoFiles.splice(index, 1);
    this.fotoPreviews.splice(index, 1);
    input.value = '';

    this.messageService.add({ severity: 'info', summary: 'Foto eliminada', detail: 'Se eliminó la foto seleccionada' });
  }

  clearAllFoto(input: HTMLInputElement) {
    for (const url of this.fotoPreviews) {
      URL.revokeObjectURL(url); 
    }
    
    this.fotoFiles = [];
    this.fotoPreviews = [];
    input.value = '';
    this.messageService.add({ severity: 'warn', summary: 'Fotos eliminadas', detail: 'Se eliminaron todas las fotos' });
  }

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
  const dataUrl = canvas.toDataURL('image/jpeg', 0.6);


  return dataUrl.split(',')[1] ?? null;
}

  async onSubmit() {
    /*
  if (this.fotoFiles.length < 1) {
    this.messageService.add({
      severity: 'error',
      summary: 'Faltan fotos',
      detail: 'Adjunta mínimo 1 foto',
    });
    return;
  }
    */

  const online = navigator.onLine;
  if (!online) {
    const registroPendiente = await this.construirRegistro('PENDIENTE');
    const { fecha, hora } = this.FechaHora();
    registroPendiente.fechaFinalizado = fecha;
    registroPendiente.horaFinalizado = hora;
    await this.registroService.guardarRegistro(registroPendiente);

    this.router.navigate(['/registros'], {
      state: {
        toast: { 
          severity: 'warn', 
          summary: 'Pendiente',
          detail: 'Sin conexión. Se guardó como PENDIENTE para enviar luego', }
      }
    });

    return;
  }

  // intenta enviar al backend cuando hay internet
  const registro = await this.construirRegistro('PENDIENTE');

  const { fecha, hora } = this.FechaHora();
  registro.fechaFinalizado = fecha;
  registro.horaFinalizado = hora;
  await this.registroService.guardarRegistro(registro);

  try {
    /*
    const resp = await this.api.enviar(registro, {
      dni: this.dniFile,
      fotos: this.fotoFiles,
      audio: this.audioFile,
    });

    if (!resp?.ok) {
      throw new Error('Respuesta del backend sin ok');
    }
      */

    const controlRes = await this.api.crearControl({
      codigo: String(registro.datos?.codigo ?? ''),
      telefono_contacto: String(registro.datos?.telefono ?? ''),
      estado: 'PENDIENTE',
    });


    const idControl = controlRes?.id_control ?? controlRes?.idControl;
    if (!idControl) throw new Error('Backend no devolvió id_control');

    /*
    const fichaRes = await this.api.crearFicha({
      id_control: idControl,
      ...registro.datos,
    });
    */


   const firmaDataUrl = registro.datos?.firmaDataUrl ?? null;
//const firmaBase64 = firmaDataUrl ? firmaDataUrl.split(',')[1] : null;
const firmaBase64 = this.getFirmaBase64Reducida();    
const fichaPayload = {
      agua_utilizada: registro.datos?.aguaSeleccionados ?? [],
tipo_alumbrado: registro.datos?.alumbradoSeleccionados ?? [],
servicios_edificacion: registro.datos?.serviciosSeleccionados ?? [],

  id_control: idControl,
  codigo: String(registro.datos?.codigo ?? ''),
  telefono_contacto: String(registro.datos?.telefono ?? ''),
  centro_poblado: String((registro.datos?.centrosSeleccionados?.[0] ?? '') ?? ''), // temporal
  nombres_apellidos: String(registro.datos?.jefeHogarNombres ?? ''),
  dni: String(registro.datos?.dni ?? ''),
  audio: null,
  total_ambientes: registro.datos?.totalAmbientes ?? null,
  anios_construccion: registro.datos?.aniosConstruccion ?? null,
  //agua_utilizada: JSON.stringify(registro.datos?.aguaSeleccionados ?? []),
  tiene_desague: registro.datos?.desague ?? null,
  necesidades_fisiologicas: registro.datos?.necesidadSeleccionada ?? null,
  //tipo_alumbrado: JSON.stringify(registro.datos?.alumbradoSeleccionados ?? []),
  //servicios_edificacion: JSON.stringify(registro.datos?.serviciosSeleccionados ?? []),
  nivel_estudio: registro.datos?.nivelEstudioSeleccionado ?? null,
  centros_educativos: registro.datos?.centrosEducativosCercanos ?? null,
  tiempo_acceso: registro.datos?.tiempoAcceso ?? null,
  sintomas_recientes: registro.datos?.sintomaUltimas4Semanas ?? null,
  centro_salud_cercano: registro.datos?.saludCercanos ?? null,
  ocupacion_principal: registro.datos?.ocupacionPrincipalSeleccionada ?? null,
  ocupacion_secundaria: registro.datos?.ocupacionSecundaria ?? null,
  frecuencia_ingreso: registro.datos?.frecuenciaIngresoSeleccionada ?? null,
  tipo_riego: registro.datos?.riegoSeleccionado ?? null,
  produccion_agricola: registro.datos?.produccionAgricolaTotal ?? null,
  produccion_pecuaria: registro.datos?.produccionPecuariaTotalSeleccionada ?? null,
  vende_cultivos: registro.datos?.vendeCultivos ?? null,
  latitud: registro.datos?.latitud ?? null,
  longitud: registro.datos?.longitud ?? null,
  altitud: null,
  precision_gps: null,

  registro_digital_dni: firmaBase64
  //registro_digital_dni: firmaBase64,
  //registro_digital_dni: registro.datos?.firmaDataUrl ?? null, // si eso es lo que quieren guardar
};

const fichaRes = await this.api.crearFicha(fichaPayload);
const idFicha = fichaRes.id_ficha;

    registro.idControl = idControl;
    registro.idFicha = idFicha ?? null;

    // Se guarda OK -> marcar ENVIADO en localStorage
    registro.estado = 'ENVIADO';
    const { fecha, hora } = this.FechaHora();
    registro.fechaEnviado = fecha;
    registro.horaEnviado = hora;
    await this.registroService.guardarRegistro(registro);

    //Limpiar formulario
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

  } catch (err) {
    // Cuando falla el envío -> guardarlo como PENDIENTE
    registro.estado = 'PENDIENTE';
    await this.registroService.guardarRegistro(registro);

    this.limpiarFormulario();
    this.router.navigate(['/registros'], {
      state: {
        toast: {
          severity: 'error',
          summary: 'Error al enviar',
          detail: 'No se pudo enviar al servidor. Se guardó como PENDIENTE.',
        }
      }
    });
    return;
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

 

}
