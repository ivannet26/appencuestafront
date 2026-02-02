export interface DatosAdjunto {
  campo: 'dni' | 'fotos' | 'audio';
  nombre: string;
  tipo: string;
  tamano: number;
  ultimaModificacion: number;
}
