
export type Opcion = { id: number; nombre: string };

export const CENTROS_POBLADOS: Opcion[] = [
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

export const USOS_AREA: Opcion[] = [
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

export const TENENCIAS: Opcion[] = [
  { id: 1, nombre: 'Edificación Propia' },
    { id: 2, nombre: 'Edificación Alquilada'},
    { id: 3, nombre: 'Edificación Prestada' },
    { id: 4, nombre: 'Otro especificar' },
];

export const NECESIDADES: Opcion[] = [
  { id: 1, nombre: 'Baño' },
    { id: 2, nombre: 'Letrina'},
    { id: 3, nombre: 'Libre' },
    { id: 9, nombre: 'Otro' },
];

export const ALUMBRADO: Opcion[] = [
  { id: 1, nombre: 'Eléctrico'},
    { id: 2, nombre: 'Mechero' },
    { id: 3, nombre: 'Vela' },
    { id: 4, nombre: 'Ninguno' },
    { id: 5, nombre: 'Otro' },
];

export const SERVICIOS_EDIFICACION: Opcion[] = [
  { id: 1, nombre: 'Teléfono fijo' },
    { id: 2, nombre: 'Teléfono celular' },
    { id: 3, nombre: 'TV'  },
    { id: 4, nombre: 'Cable'  },
    { id: 5, nombre: 'Internet'  },
];

export const NIVELES_ESTUDIO: Opcion[] = [
  { id: 1, nombre: 'Primaria incompleta' },
    { id: 2, nombre: 'Primaria completa' },
    { id: 3, nombre: 'Secundaria incompleta' },
    { id: 4, nombre: 'Secundaria completa' },
    { id: 5, nombre: 'Técnica' },
    { id: 6, nombre: 'Superior incompleta' },
    { id: 7, nombre: 'Superior completa' },
    { id: 8, nombre: 'Otro' },
];

export const ATENCION_EMERGENCIA: Opcion[] = [
  { id: 1, nombre: 'Hospital' },
    { id: 2, nombre: 'Centro de salud' },
    { id: 3, nombre: 'Puesto de salud' },
    { id: 4, nombre: 'Otro' },
];

export const OCUPACION_PRINCIPAL: Opcion[] = [
  { id: 1, nombre: 'Agricultor' },
    { id: 2, nombre: 'Comerciante' },
    { id: 3, nombre: 'Empleado' },
    { id: 4, nombre: 'Otros' },
];

export const FRECUENCIA_INGRESO: Opcion[] = [
  { id: 1, nombre: 'Diario' },
    { id: 2, nombre: 'Semanal' },
    { id: 3, nombre: 'Quincenal'},
    { id: 4, nombre: 'Mensual'},
];

export const RIEGO: Opcion[] = [
  { id: 1, nombre: 'Secano' },
    { id: 2, nombre: 'Canal de riego' },
    { id: 3, nombre: 'Otro' },
];

export const AGUA: Opcion[] = [
  { id: 1, nombre: 'Red pública'},
    { id: 2, nombre: 'Acequia' },
    { id: 3, nombre: 'Pozo'},
    { id: 4, nombre: 'Río' },
    { id: 5, nombre: 'Otro' },
];
