import { EstadoRegistro } from './EstadoRegistro';
import { DatosAdjunto } from './DatosAdjunto';

export interface Registro {
  id: string;
  nombreRegistro: string;
  creadoEn: string;
  actualizadoEn: string;
  fechaBorrador?: string;
  horaBorrador?: string;
  fechaFinalizado?: string;
  horaFinalizado?: string;
  fechaEnviado?: string;
  horaEnviado?: string;
  estado: EstadoRegistro;
  datos: any;
  adjuntos: {
    dni?: DatosAdjunto | null;
    fotos: DatosAdjunto[];
    audio?: DatosAdjunto | null;
  };
  idControl?: number | null;
  idFicha?: number | null;
}
