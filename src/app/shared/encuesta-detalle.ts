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
} from './encuesta-opciones';

import { Registro } from '../demo/components/model/Registro';

export type FieldType = 'boolean' | 'array' | 'single' | 'timeunit';
export type OptionSource =
  | 'centrosPoblados'
  | 'usosArea'
  | 'tenencias'
  | 'necesidades'
  | 'alumbrado'
  | 'servicios'
  | 'nivelesEstudio'
  | 'atencionEmergencia'
  | 'ocupacionPrincipal'
  | 'frecuenciaIngreso'
  | 'riego'
  | 'agua';

  const MEDIA_KEYS = new Set(['__audio', '__dniFile', '__fotos', 'firmaEstado']);


  export const ORDEN_DETALLE: Array<{
  key: string;
  label: string;
  type?: FieldType;
  options?: OptionSource;
}> = [
  { key: 'dni', label: 'DNI' },
  { key: 'telefono', label: 'Teléfono de contacto' },
  { key: 'codigo', label: 'Código' },

  { key: 'jefeHogarNombres', label: 'Jefe/a de hogar' },

  { key: 'centrosSeleccionados', label: 'Centros poblados', type: 'array', options: 'centrosPoblados' },

  { key: 'usosAreaSeleccionados', label: 'Uso del área afectada', type: 'array', options: 'usosArea' },
  { key: 'usosAreaOtroTexto', label: 'Uso del área (otro)' },
  { key: '__audio', label: 'Audio (archivo)' },

  { key: 'tenenciaSeleccionada', label: 'Tenencia de edificación', type: 'single', options: 'tenencias' },
  { key: 'tenenciaOtroTexto', label: 'Tenencia (otro)' },

  { key: 'totalAmbientes', label: 'N° total de ambientes' },
  { key: 'aniosConstruccion', label: 'Años de construcción' },

  { key: 'aguaSeleccionados', label: 'Agua proviene de', type: 'array', options: 'agua' },
  { key: 'desague', label: 'Tiene desagüe', type: 'boolean' },

  { key: 'necesidadSeleccionada', label: 'Necesidades fisiológicas', type: 'single', options: 'necesidades' },
  { key: 'necesidadOtroTexto', label: 'Necesidades (otro)' },

  { key: 'alumbradoSeleccionados', label: 'Tipo de alumbrado', type: 'array', options: 'alumbrado' },
  { key: 'alumbradoOtroTexto', label: 'Alumbrado (otro)' },

  { key: 'serviciosSeleccionados', label: 'Servicios de la edificación', type: 'array', options: 'servicios' },

  { key: 'nivelEstudioSeleccionado', label: 'Nivel de estudios', type: 'single', options: 'nivelesEstudio' },
  { key: 'nivelEstudioOtroTexto', label: 'Nivel de estudios (otro)' },

  { key: 'centrosEducativosCercanos', label: 'Centros educativos cercanos', type: 'boolean' },
  { key: 'tiempoAcceso', label: 'Tiempo de acceso (hora/min)', type: 'timeunit' },
  { key: 'trasladoPie', label: 'Traslado a pie (hora/min)', type: 'timeunit' },

  { key: 'sintomaUltimas4Semanas', label: 'Síntoma/accidente últimas 4 semanas', type: 'boolean' },
  { key: 'saludCercanos', label: 'Establecimientos de salud cercanos', type: 'boolean' },

  { key: 'atencionEmergenciaSeleccionada', label: 'Dónde se atiende (emergencia)', type: 'array', options: 'atencionEmergencia' },
  { key: 'atencionEmergenciaOtroTexto', label: 'Emergencia (otro)' },

  { key: 'ocupacionPrincipalSeleccionada', label: 'Ocupación principal', type: 'single', options: 'ocupacionPrincipal' },
  { key: 'ocupacionPrincipalOtroTexto', label: 'Ocupación principal (otro)' },

  { key: 'ocupacionSecundaria', label: 'Tiene ocupación secundaria', type: 'boolean' },

  { key: 'frecuenciaIngresoSeleccionada', label: 'Frecuencia de ingreso', type: 'single', options: 'frecuenciaIngreso' },
  { key: 'riegoSeleccionado', label: 'Tipo de riego', type: 'single', options: 'riego' },

  { key: 'produccionAgricolaTotal', label: 'Total producción agrícola' },
  { key: 'vendeCultivos', label: 'Vende cultivos', type: 'boolean' },

  { key: 'latitud', label: 'Latitud' },
  { key: 'longitud', label: 'Longitud' },

  { key: '__dniFile', label: 'Archivo DNI' },
  { key: '__fotos', label: 'Fotos (archivos)' },

  { key: 'firmaEstado', label: 'Firma' },
]as const;


const optionMaps = {
  centrosPoblados: new Map(CENTROS_POBLADOS.map(o => [o.id, o.nombre])),
  usosArea: new Map(USOS_AREA.map(o => [o.id, o.nombre])),
  tenencias: new Map(TENENCIAS.map(o => [o.id, o.nombre])),
  necesidades: new Map(NECESIDADES.map(o => [o.id, o.nombre])),
  alumbrado: new Map(ALUMBRADO.map(o => [o.id, o.nombre])),
  servicios: new Map(SERVICIOS_EDIFICACION.map(o => [o.id, o.nombre])),
  nivelesEstudio: new Map(NIVELES_ESTUDIO.map(o => [o.id, o.nombre])),
  atencionEmergencia: new Map(ATENCION_EMERGENCIA.map(o => [o.id, o.nombre])),
  ocupacionPrincipal: new Map(OCUPACION_PRINCIPAL.map(o => [o.id, o.nombre])),
  frecuenciaIngreso: new Map(FRECUENCIA_INGRESO.map(o => [o.id, o.nombre])),
  riego: new Map(RIEGO.map(o => [o.id, o.nombre])),
  agua: new Map(AGUA.map(o => [o.id, o.nombre])),
} as const;

function formatearValor(v: any, field?: { type?: FieldType; options?: OptionSource }): string {
  if (v === null || v === undefined || v === '') return '';

  if (field?.type === 'timeunit') return v === true ? 'Hora' : v === false ? 'Minutos' : '';
  if (field?.type === 'boolean') return v === true ? 'Sí' : v === false ? 'No' : '';

  if (field?.options) {
    const map = optionMaps[field.options];
    if (!map) return String(v);

    if (field.type === 'array') {
      if (!Array.isArray(v)) return '';
      return v.map((id: any) => map.get(Number(id)) ?? String(id)).join(', ');
    }
    return map.get(Number(v)) ?? String(v);
  }

  if (Array.isArray(v)) return v.join(', ');
  return String(v);
}

function resolverValor(reg: any, key: string) {
  const datos = reg?.datos ?? reg ?? {};
  const adj = reg?.adjuntos ?? {};

  if (key === '__dniFile') return adj.dni?.nombre ?? '';
  if (key === '__audio') return adj.audio?.nombre ?? '';
  if (key === '__fotos') {
    const fotos = adj.fotos ?? [];
    return fotos.length ? fotos.map((f: any) => f.nombre).join(', ') : '';
  }
  if (key === '__firma') return datos.firmaDataUrl ? 'Registrada' : '';

  return datos[key];
}
export type PreviewMode = 'enviados' | 'pendientes';

export function registroAListaPreview(
  registro: Registro | null,
  mode: PreviewMode = 'enviados'
): Array<{ label: string; value: string }> {
  if (!registro) return [];

  const orden = mode === 'enviados'
    ? ORDEN_DETALLE.filter(f => !MEDIA_KEYS.has(f.key))
    : ORDEN_DETALLE; 

  return orden
    .map(f => ({
      label: f.label,
      value: formatearValor(resolverValor(registro, f.key), f),
    }))
    .filter(x => x.value !== '');
}

export function valorATextoBack (v: any, field?: { type?: FieldType; options?: OptionSource }): string | null{
  if (v == null || v == undefined || v == '') return null;

  if (field?.type == 'boolean') return v == true ? 'Si' : v === false ? 'No' : null;

  if (field?.options) {
    const map = (optionMaps as any)[field.options];
    if (!map) return String(v);

    if (field.type === 'array') {
      const arr = Array.isArray(v) ? v : [];
      return arr.map((id: any) => map.get(Number(id)) ?? String(id)).join(', ');
    }
    return map.get(Number(v)) ?? String(v);
  }

  if (Array.isArray(v)) return v.join(', ');
  return String(v);
}