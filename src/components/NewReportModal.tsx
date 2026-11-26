import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  Code2,
  Loader2,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CATEGORIA_OPTIONS,
  CULTIVO_OPTIONS,
  PARCELA_OPTIONS,
} from '../data/initialReports';
import type {
  AiAnalysisResult,
  CategoriaAgricola,
  EstadoReporte,
  IncidentReport,
  Prioridad,
} from '../types/incident';

interface NewReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddReport: (report: Omit<IncidentReport, 'id' | 'fecha'>) => void;
}

export function NewReportModal({ isOpen, onClose, onAddReport }: NewReportModalProps) {
  const [titulo, setTitulo] = useState('');
  const [parcela, setParcela] = useState(PARCELA_OPTIONS[0]);
  const [cultivo, setCultivo] = useState(CULTIVO_OPTIONS[0]);
  const [categoria, setCategoria] = useState<CategoriaAgricola>(CATEGORIA_OPTIONS[0]);
  const [superficieAfectadaHa, setSuperficieAfectadaHa] = useState('2.5');
  const [responsable, setResponsable] = useState('Ing. Carlos Mendoza');
  const [descripcion, setDescripcion] = useState('');
  const [prioridad, setPrioridad] = useState<Prioridad>('Media');
  const [estado, setEstado] = useState<EstadoReporte>('Pendiente');
  const [accionCorrectiva, setAccionCorrectiva] = useState('');

  const [descriptionError, setDescriptionError] = useState<string | null>(null);
  const [titleError, setTitleError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<AiAnalysisResult | null>(null);
  const [showRawJson, setShowRawJson] = useState(false);

  const descriptionRef = useRef<HTMLTextAreaElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      setTitulo('');
      setParcela(PARCELA_OPTIONS[0]);
      setCultivo(CULTIVO_OPTIONS[0]);
      setCategoria(CATEGORIA_OPTIONS[0]);
      setSuperficieAfectadaHa('2.5');
      setResponsable('Ing. Carlos Mendoza');
      setDescripcion('');
      setPrioridad('Media');
      setEstado('Pendiente');
      setAccionCorrectiva('');
      setDescriptionError(null);
      setTitleError(null);
      setIsAnalyzing(false);
      setAiError(null);
      setAiResult(null);
      setShowRawJson(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const trimmedDescription = descripcion.trim();
  const isDescriptionValid = trimmedDescription.length >= 10;

  const handleAnalyzeWithAi = async () => {
    setAiError(null);

    if (!isDescriptionValid) {
      setDescriptionError(
        'La descripción debe tener al menos 10 caracteres para poder analizarla con IA.'
      );
      descriptionRef.current?.focus();
      return;
    }

    setDescriptionError(null);
    setIsAnalyzing(true);

    try {
      const response = await fetch('/api/analyze-incident', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          descripcion: trimmedDescription,
          parcela,
          cultivo,
          categoria,
        }),
      });

      const payload = (await response.json()) as Partial<AiAnalysisResult> & { error?: string };

      if (!response.ok) {
        throw new Error(
          payload.error || 'No se pudo obtener el diagnóstico agronómico desde Gemini.'
        );
      }

      if (!payload.prioridad || !payload.accionCorrectiva) {
        throw new Error('La respuesta estructurada de la IA está incompleta.');
      }

      const structured: AiAnalysisResult = {
        prioridad: payload.prioridad,
        accionCorrectiva: payload.accionCorrectiva,
        justificacion:
          payload.justificacion ||
          'Prioridad clasificada según el nivel de riesgo agronómico descrito.',
      };

      setAiResult(structured);
      setPrioridad(structured.prioridad);
      setAccionCorrectiva(structured.accionCorrectiva);
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : 'Error inesperado al analizar la descripción con IA.';
      setAiError(message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    let hasError = false;
    const trimmedTitle = titulo.trim();

    if (trimmedTitle.length === 0) {
      setTitleError('Ingresa un título breve para identificar el reporte.');
      hasError = true;
    } else {
      setTitleError(null);
    }

    if (!isDescriptionValid) {
      setDescriptionError(
        'La descripción debe tener al menos 10 caracteres para poder guardar el reporte.'
      );
      hasError = true;
    } else {
      setDescriptionError(null);
    }

    if (hasError) {
      if (trimmedTitle.length === 0) {
        titleRef.current?.focus();
      } else {
        descriptionRef.current?.focus();
      }
      return;
    }

    const parsedHectares = Number.parseFloat(superficieAfectadaHa);
    const validHectares =
      Number.isFinite(parsedHectares) && parsedHectares > 0 ? parsedHectares : 1.0;

    onAddReport({
      titulo: trimmedTitle,
      parcela,
      cultivo,
      categoria,
      descripcion: trimmedDescription,
      prioridad,
      estado,
      accionCorrectiva:
        accionCorrectiva.trim() ||
        'Realizar inspección presencial en campo y documentar evolución en el siguiente turno.',
      responsable: responsable.trim() || 'Equipo Agronómico',
      superficieAfectadaHa: Number(validHectares.toFixed(1)),
      analizadoPorIA: aiResult !== null,
    });

    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#1F1B17]/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-new-report-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-white border border-[#EFECE6] rounded-3xl shadow-[0_8px_30px_rgba(68,56,44,0.14),0_1px_3px_rgba(68,56,44,0.06)]">
        {/* Header del Modal */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 px-6 py-5 bg-white border-b border-[#F1EADF]">
          <div>
            <h2
              id="modal-new-report-title"
              className="font-editorial text-2xl font-medium text-[#1F1B17]"
            >
              Nuevo Reporte de Campo
            </h2>
            <p className="mt-1 text-sm text-[#78716C]">
              Registra una anomalía en parcela y utiliza IA para clasificar prioridad y acción correctiva.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-[#78716C] hover:text-[#1F1B17] hover:bg-[#F8F4EC] transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-5">
          {/* Título */}
          <div>
            <label htmlFor="report-title" className="block text-sm font-medium text-[#1F1B17] mb-1.5">
              Título del incidente
            </label>
            <input
              ref={titleRef}
              id="report-title"
              type="text"
              value={titulo}
              onChange={(e) => {
                setTitulo(e.target.value);
                if (titleError && e.target.value.trim().length > 0) {
                  setTitleError(null);
                }
              }}
              placeholder="Ej. Fuga en válvula lateral del sector 4"
              aria-invalid={Boolean(titleError)}
              className={`w-full h-10 px-3.5 bg-white border rounded-lg text-sm text-[#1F1B17] placeholder:text-[#A8A29E] focus:outline-none focus:ring-3 transition-shadow ${
                titleError
                  ? 'border-[#BA1A1A] focus:border-[#BA1A1A] focus:ring-[#BA1A1A]/15'
                  : 'border-[#DDD6CE] focus:border-[#D97706] focus:ring-[#D97706]/15'
              }`}
            />
            {titleError && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#991B1B]">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {titleError}
              </p>
            )}
          </div>

          {/* Grid de Contexto Agronómico */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="report-parcela" className="block text-sm font-medium text-[#1F1B17] mb-1.5">
                Parcela / Lote
              </label>
              <select
                id="report-parcela"
                value={parcela}
                onChange={(e) => setParcela(e.target.value)}
                className="w-full h-10 px-3.5 bg-white border border-[#DDD6CE] rounded-lg text-sm text-[#1F1B17] focus:outline-none focus:border-[#D97706] focus:ring-3 focus:ring-[#D97706]/15"
              >
                {PARCELA_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="report-cultivo" className="block text-sm font-medium text-[#1F1B17] mb-1.5">
                Cultivo
              </label>
              <select
                id="report-cultivo"
                value={cultivo}
                onChange={(e) => setCultivo(e.target.value)}
                className="w-full h-10 px-3.5 bg-white border border-[#DDD6CE] rounded-lg text-sm text-[#1F1B17] focus:outline-none focus:border-[#D97706] focus:ring-3 focus:ring-[#D97706]/15"
              >
                {CULTIVO_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="report-categoria" className="block text-sm font-medium text-[#1F1B17] mb-1.5">
                Categoría
              </label>
              <select
                id="report-categoria"
                value={categoria}
                onChange={(e) => setCategoria(e.target.value as CategoriaAgricola)}
                className="w-full h-10 px-3.5 bg-white border border-[#DDD6CE] rounded-lg text-sm text-[#1F1B17] focus:outline-none focus:border-[#D97706] focus:ring-3 focus:ring-[#D97706]/15"
              >
                {CATEGORIA_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="report-hectareas" className="block text-sm font-medium text-[#1F1B17] mb-1.5">
                  Superficie (ha)
                </label>
                <input
                  id="report-hectareas"
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={superficieAfectadaHa}
                  onChange={(e) => setSuperficieAfectadaHa(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-[#DDD6CE] rounded-lg text-sm text-[#1F1B17] tabular-nums focus:outline-none focus:border-[#D97706] focus:ring-3 focus:ring-[#D97706]/15"
                />
              </div>

              <div>
                <label htmlFor="report-responsable" className="block text-sm font-medium text-[#1F1B17] mb-1.5">
                  Responsable
                </label>
                <input
                  id="report-responsable"
                  type="text"
                  value={responsable}
                  onChange={(e) => setResponsable(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-[#DDD6CE] rounded-lg text-sm text-[#1F1B17] focus:outline-none focus:border-[#D97706] focus:ring-3 focus:ring-[#D97706]/15"
                />
              </div>
            </div>
          </div>

          {/* Descripción + Validación >= 10 caracteres + Botón Analizar con IA */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label htmlFor="report-description" className="text-sm font-medium text-[#1F1B17]">
                Descripción de campo
              </label>
              <span
                className={`text-xs font-medium tabular-nums ${
                  isDescriptionValid ? 'text-[#065F46]' : 'text-[#78716C]'
                }`}
              >
                {trimmedDescription.length} / 10 caracteres mínimos
              </span>
            </div>

            <textarea
              ref={descriptionRef}
              id="report-description"
              rows={3}
              value={descripcion}
              onChange={(e) => {
                setDescripcion(e.target.value);
                if (descriptionError && e.target.value.trim().length >= 10) {
                  setDescriptionError(null);
                }
              }}
              placeholder="Describe los síntomas observados, lecturas de sensores o daños en el cultivo..."
              aria-invalid={Boolean(descriptionError)}
              className={`w-full p-3.5 bg-white border rounded-lg text-sm text-[#1F1B17] placeholder:text-[#A8A29E] focus:outline-none focus:ring-3 transition-shadow ${
                descriptionError
                  ? 'border-[#BA1A1A] focus:border-[#BA1A1A] focus:ring-[#BA1A1A]/15'
                  : 'border-[#DDD6CE] focus:border-[#D97706] focus:ring-[#D97706]/15'
              }`}
            />

            {descriptionError && (
              <p
                role="alert"
                className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#991B1B]"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {descriptionError}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#78716C]">
                Gemini evaluará la descripción para asignar prioridad y sugerir una acción correctiva.
              </p>
              <button
                type="button"
                onClick={handleAnalyzeWithAi}
                disabled={isAnalyzing}
                className="inline-flex items-center gap-2 h-10 px-4 text-sm font-semibold text-[#92400E] bg-[#FEF3C7] hover:bg-[#FDE68A] disabled:opacity-60 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    Analizando...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                    Analizar con IA
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Error de API Gemini */}
          {aiError && (
            <div
              role="alert"
              className="p-3.5 bg-[#FEF2F2] border border-[#FECACA] rounded-xl text-xs text-[#991B1B] flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{aiError}</span>
            </div>
          )}

          {/* Módulo de Diagnóstico IA (Tier 3) */}
          {aiResult && (
            <div className="p-4 bg-gradient-to-b from-[#FFFDF7] to-[#FEF9EC] border border-[#FDE68A] rounded-xl space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#92400E]">
                  <Sparkles className="w-4 h-4 text-[#D97706]" aria-hidden="true" />
                  Diagnóstico estructurado por IA
                </div>
                <button
                  type="button"
                  onClick={() => setShowRawJson((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#6E3900] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
                  {showRawJson ? 'Ocultar JSON' : 'Ver JSON estructurado'}
                </button>
              </div>

              <p className="text-xs text-[#554336] leading-relaxed">
                <span className="font-semibold text-[#1F1B17]">Criterio de prioridad ({aiResult.prioridad}):</span>{' '}
                {aiResult.justificacion}
              </p>

              {showRawJson && (
                <pre className="p-3 bg-[#1F1B17] text-[#F9EFE8] rounded-lg text-[11px] font-mono overflow-x-auto leading-relaxed">
                  {JSON.stringify(aiResult, null, 2)}
                </pre>
              )}
            </div>
          )}

          {/* Prioridad y Estado */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="block text-sm font-medium text-[#1F1B17] mb-1.5">
                Prioridad asignada
              </span>
              <div
                role="group"
                aria-label="Seleccionar prioridad"
                className="grid grid-cols-3 gap-1.5 p-1 bg-[#F8F4EC] border border-[#EFECE6] rounded-lg"
              >
                {(['Alta', 'Media', 'Baja'] as const).map((level) => {
                  const selected = prioridad === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setPrioridad(level)}
                      className={`h-8 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        selected
                          ? level === 'Alta'
                            ? 'bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]'
                            : level === 'Media'
                              ? 'bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]'
                              : 'bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]'
                          : 'text-[#554336] hover:text-[#1F1B17]'
                      }`}
                    >
                      {level}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="report-estado" className="block text-sm font-medium text-[#1F1B17] mb-1.5">
                Estado inicial
              </label>
              <select
                id="report-estado"
                value={estado}
                onChange={(e) => setEstado(e.target.value as EstadoReporte)}
                className="w-full h-10 px-3.5 bg-white border border-[#DDD6CE] rounded-lg text-sm text-[#1F1B17] focus:outline-none focus:border-[#D97706] focus:ring-3 focus:ring-[#D97706]/15"
              >
                <option value="Pendiente">Pendiente</option>
                <option value="En Proceso">En Proceso</option>
                <option value="Resuelto">Resuelto</option>
              </select>
            </div>
          </div>

          {/* Acción Correctiva */}
          <div>
            <label htmlFor="report-action" className="block text-sm font-medium text-[#1F1B17] mb-1.5">
              Acción correctiva recomendada
            </label>
            <textarea
              id="report-action"
              rows={2}
              value={accionCorrectiva}
              onChange={(e) => setAccionCorrectiva(e.target.value)}
              placeholder="Se completará automáticamente al analizar con IA o puedes redactarla manualmente..."
              className="w-full p-3.5 bg-white border border-[#DDD6CE] rounded-lg text-sm text-[#1F1B17] placeholder:text-[#A8A29E] focus:outline-none focus:border-[#D97706] focus:ring-3 focus:ring-[#D97706]/15"
            />
          </div>

          {/* Botones de acción */}
          <div className="pt-3 border-t border-[#F1EADF] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 text-sm font-medium text-[#23201D] border border-[#E7E0D3] rounded-lg hover:bg-[#F8F4EC] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 h-10 px-5 text-sm font-semibold text-white bg-[#D97706] hover:bg-[#B45309] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#D97706]"
            >
              <Check className="w-4 h-4" aria-hidden="true" />
              Guardar Reporte
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
