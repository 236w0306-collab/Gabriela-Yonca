export type Prioridad = 'Alta' | 'Media' | 'Baja';

export type EstadoReporte = 'Pendiente' | 'En Proceso' | 'Resuelto';

export type CategoriaAgricola =
  | 'Riego'
  | 'Plagas y Enfermedades'
  | 'Suelo y Nutrición'
  | 'Maquinaria y Sensores'
  | 'Clima';

export interface IncidentReport {
  id: string;
  titulo: string;
  parcela: string;
  cultivo: string;
  categoria: CategoriaAgricola;
  descripcion: string;
  prioridad: Prioridad;
  estado: EstadoReporte;
  accionCorrectiva: string;
  responsable: string;
  fecha: string;
  superficieAfectadaHa: number;
  analizadoPorIA: boolean;
}

export interface AiAnalysisResult {
  prioridad: Prioridad;
  accionCorrectiva: string;
  justificacion: string;
}
