import type { CategoriaAgricola, IncidentReport } from '../types/incident';

export const PARCELA_OPTIONS: string[] = [
  'Parcela Norte · Lote A-12',
  'Parcela Sur · Lote B-04',
  'Valle Poniente · Lote C-08',
  'Ladera Alta · Lote D-02',
  'Invernadero Este · Nave 03',
];

export const CULTIVO_OPTIONS: string[] = [
  'Aguacate Hass',
  'Vid Cabernet',
  'Olivo Arbequina',
  'Maíz Híbrido',
  'Cítricos Valencia',
  'Tomate Saladette',
];

export const CATEGORIA_OPTIONS: CategoriaAgricola[] = [
  'Riego',
  'Plagas y Enfermedades',
  'Suelo y Nutrición',
  'Maquinaria y Sensores',
  'Clima',
];

export const INITIAL_REPORTS: IncidentReport[] = [
  {
    id: 'REP-1045',
    titulo: 'Caída de presión en línea principal de goteo',
    parcela: 'Parcela Norte · Lote A-12',
    cultivo: 'Aguacate Hass',
    categoria: 'Riego',
    descripcion:
      'Los manómetros del sector 3 registran una caída de 1.8 a 0.7 bar durante el turno matutino. Se observa encharcamiento junto a la válvula de purga lateral y estrés hídrico incipiente en 40 árboles jóvenes.',
    prioridad: 'Alta',
    estado: 'Pendiente',
    accionCorrectiva:
      'Cerrar la válvula de sectorización Norte-3, inspeccionar y reemplazar el tramo de tubería PEAD fisurado junto al cabezal de purga y restablecer el pulso de riego en 4 horas.',
    responsable: 'Ing. Carlos Mendoza',
    fecha: '26 Nov 2026',
    superficieAfectadaHa: 4.5,
    analizadoPorIA: true,
  },
  {
    id: 'REP-1044',
    titulo: 'Presencia de araña roja en brotes tiernos',
    parcela: 'Invernadero Este · Nave 03',
    cultivo: 'Tomate Saladette',
    categoria: 'Plagas y Enfermedades',
    descripcion:
      'Muestreo foliar semanal detecta punteado clorótico y colonias activas de Tetranychus urticae en el envés de hojas jóvenes a lo largo de los surcos 7 al 11 cerca de la cortina sur.',
    prioridad: 'Alta',
    estado: 'En Proceso',
    accionCorrectiva:
      'Aplicar control biológico localizado mediante liberación de Phytoseiulus persimilis en los surcos 6 al 12 y elevar la humedad relativa ambiental por encima del 60%.',
    responsable: 'Dra. Elena Ríos',
    fecha: '25 Nov 2026',
    superficieAfectadaHa: 1.8,
    analizadoPorIA: true,
  },
  {
    id: 'REP-1043',
    titulo: 'Clorosis férrica leve en hileras de cabecera',
    parcela: 'Valle Poniente · Lote C-08',
    cultivo: 'Vid Cabernet',
    categoria: 'Suelo y Nutrición',
    descripcion:
      'Amarillamiento intervenal moderado en hojas nuevas de las hileras 1 a 5. Análisis rápido de pasta saturada indica pH en 7.9 tras las últimas lluvias.',
    prioridad: 'Media',
    estado: 'En Proceso',
    accionCorrectiva:
      'Incorporar quelato de hierro EDDHA al 6% vía fertirriego en la próxima lámina programada y ajustar la inyección de ácido nítrico para estabilizar el pH en 6.5.',
    responsable: 'Ing. Sofía Navarro',
    fecha: '24 Nov 2026',
    superficieAfectadaHa: 3.2,
    analizadoPorIA: false,
  },
  {
    id: 'REP-1042',
    titulo: 'Descalibración de sonda de humedad a 40 cm',
    parcela: 'Parcela Sur · Lote B-04',
    cultivo: 'Olivo Arbequina',
    categoria: 'Maquinaria y Sensores',
    descripcion:
      'El nodo telemétrico S-04 reporta lecturas constantes de 98% de humedad volumétrica desde ayer a las 16:00 h, lo cual no coincide con la medición gravimétrica manual.',
    prioridad: 'Baja',
    estado: 'Pendiente',
    accionCorrectiva:
      'Programar visita técnica de mantenimiento para limpiar contactos del sensor capacitivo S-04, verificar sellado dieléctrico y recalibrar curva de suelo franco-arcilloso.',
    responsable: 'Téc. Miguel Ortega',
    fecha: '23 Nov 2026',
    superficieAfectadaHa: 2.0,
    analizadoPorIA: true,
  },
  {
    id: 'REP-1041',
    titulo: 'Daño ligero por ráfagas de viento en malla sombra',
    parcela: 'Ladera Alta · Lote D-02',
    cultivo: 'Cítricos Valencia',
    categoria: 'Clima',
    descripcion:
      'Ráfagas nocturnas de 52 km/h soltaron tres tensores perimetrales del cortavientos en el lindero oeste sin afectar el follaje ni la carga frutal de los árboles.',
    prioridad: 'Baja',
    estado: 'Resuelto',
    accionCorrectiva:
      'Retensar los cables de acero galvanizado en los postes 14 al 18 y sustituir los grilletes fatigados antes del próximo frente frío.',
    responsable: 'Ing. Carlos Mendoza',
    fecha: '21 Nov 2026',
    superficieAfectadaHa: 1.2,
    analizadoPorIA: false,
  },
];
