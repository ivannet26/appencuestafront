import { Component, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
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

  ],
  providers: [MessageService],
  templateUrl: './encuesta.html',
  styleUrl: './encuesta.css',
})

export class EncuestaComponent implements AfterViewInit {
  @ViewChild('signatureCanvas') signatureCanvas!: ElementRef<HTMLCanvasElement>;

  constructor(private messageService: MessageService) {}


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
  fotoFileName = '';
  dniFile: File | null = null;
  fotoFile: File | null = null;
  dniPreview: string | null = null;
  fotoPreview: string | null = null;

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



  ngAfterViewInit() {
    this.initCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());
  }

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

  desagueOpciones: OpcionCheck[] = [
    { id: 1, nombre: 'Sí', selected: false },
    { id: 2, nombre: 'No', selected: false },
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

  centrosEducativosOpciones: OpcionCheck[] = [
    { id: 1, nombre: 'Sí', selected: false },
    { id: 2, nombre: 'No', selected: false },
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

  tiempoAccesoOpciones: OpcionCheck[] = [
    { id: 1, nombre: 'Hora', selected: false },
    { id: 2, nombre: 'Minutos', selected: false },
  ];
  
  sintomaUltimas4SemanasOpciones: OpcionCheck[] = [
    { id: 1, nombre: 'Sí', selected: false },
    { id: 2, nombre: 'No', selected: false },
  ];
  
  saludCercanosOpciones: OpcionCheck[] = [
    { id: 1, nombre: 'Sí', selected: false },
    { id: 2, nombre: 'No', selected: false },
  ];
  
  tiempoTrasladoSaludOpciones: OpcionCheck[] = [
    { id: 1, nombre: 'Horas', selected: false },
    { id: 2, nombre: 'Minutos', selected: false },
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
  
  ocupacionSecundariaOpciones: OpcionCheck[] = [
    { id: 1, nombre: 'Sí', selected: false },
    { id: 2, nombre: 'No', selected: false },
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

  produccionPecuariaOpciones = [
    { id: 1, nombre: 'Bovino' },
    { id: 2, nombre: 'Ovino' },
    { id: 3, nombre: 'Caprino' },
    { id: 4, nombre: 'Porcino' },
    { id: 5, nombre: 'Aves' },
    { id: 6, nombre: 'Cuyes' },
    { id: 7, nombre: 'Otro' },
  ];

  vendeCultivosOpciones: OpcionCheck[] = [
    { id: 1, nombre: 'Sí', selected: false },
    { id: 2, nombre: 'No', selected: false },
    { id: 3, nombre: 'Otro', selected: false },
  ];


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

    // guarda lo que había dibujado antes
    const temp=document.createElement('canvas');
    temp.width=canvas.width;
    temp.height=canvas.height;
    const tctx=temp.getContext('2d');
    if(tctx) tctx.drawImage(canvas,0,0);

    canvas.width=Math.floor(rect.width*ratio);
    canvas.height=Math.floor(220*ratio);
    canvas.style.width=`${rect.width}px`;
    canvas.style.height=`220px`;

    this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    // restaura lo previo
    if (tctx) this.ctx.drawImage(temp, 0, 0, temp.width / ratio, temp.height / ratio);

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
    this.drawing = false;
  }

  clearSignature() {
    const canvas = this.signatureCanvas.nativeElement;
    this.ctx.clearRect(0, 0, canvas.width, canvas.height);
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

  onFotoFile(event:Event){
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

  guardarBoton(){
    this.messageService.add({
      severity: 'success',
      summary: 'Guardado',
      detail: 'Draft guardado correctamente',
    })
  }

  onSubmit(){
    this.messageService.add({
      severity: 'success',
      summary: 'Enviado',
      detail: 'Formulario enviado correctamente',
    })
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
    // input.value = '';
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

}
