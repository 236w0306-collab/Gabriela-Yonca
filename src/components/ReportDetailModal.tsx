import { useEffect } from 'react';
import { Sparkles, X } from 'lucide-react';
import type { EstadoReporte, IncidentReport } from '../types/incident';

interface ReportDetailModalProps {
  report: IncidentReport | null;
  onClose: () => void;
  onStatusChange: (id: string, nextStatus: EstadoReporte) => void;
}

export function ReportDetailModal({
  report,
  onClose,
  onStatusChange,
}: ReportDetailModalProps) {
  useEffect(() => {
    if (!report) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [report, onClose]);

  if (!report) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#1F1B17]/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-xl bg-white border border-[#EFECE6] rounded-3xl shadow-[0_8px_30px_rgba(68,56,44,0.14)] overflow-hidden">
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[#F1EADF]">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#78716C] tabular-nums">
              <span className="font-mono font-medium text-[#1F1B17]">{report.id}</span>
              <span aria-hidden="true">·</span>
              <span>{report.fecha}</span>
              <span aria-hidden="true">·</span>
              <span>{report.superficieAfectadaHa} ha</span>
            </div>
            <h2
              id="detail-modal-title"
              className="mt-1 font-editorial text-2xl font-medium text-[#1F1B17]"
            >
              {report.titulo}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar detalle"
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-[#78716C] hover:text-[#1F1B17] hover:bg-[#F8F4EC] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-[#78716C]">Parcela</p>
              <p className="mt-0.5 font-semibold text-[#1F1B17]">{report.parcela}</p>
            </div>
            <div>
              <p className="text-xs text-[#78716C]">Cultivo y categoría</p>
              <p className="mt-0.5 font-semibold text-[#1F1B17]">
                {report.cultivo} · {report.categoria}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#78716C]">Responsable</p>
              <p className="mt-0.5 font-medium text-[#1F1B17]">{report.responsable}</p>
            </div>
            <div>
              <p className="text-xs text-[#78716C]">Prioridad</p>
              <p className="mt-0.5 font-semibold text-[#1F1B17]">{report.prioridad}</p>
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-[#78716C] mb-1">Descripción de campo</p>
            <p className="text-sm text-[#1F1B17] leading-relaxed bg-[#F8F4EC] rounded-xl p-4">
              {report.descripcion}
            </p>
          </div>

          <div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#92400E] mb-1.5">
              {report.analizadoPorIA && (
                <Sparkles className="w-3.5 h-3.5 text-[#D97706]" aria-hidden="true" />
              )}
              <span>
                {report.analizadoPorIA
                  ? 'Acción correctiva sugerida por IA'
                  : 'Acción correctiva asignada'}
              </span>
            </div>
            <p className="text-sm text-[#1F1B17] leading-relaxed bg-gradient-to-b from-[#FFFDF7] to-[#FEF9EC] border border-[#FDE68A] rounded-xl p-4">
              {report.accionCorrectiva}
            </p>
          </div>

          <div className="pt-3 border-t border-[#F1EADF] flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <label htmlFor="detail-status" className="text-xs font-medium text-[#78716C]">
                Actualizar estado:
              </label>
              <select
                id="detail-status"
                value={report.estado}
                onChange={(e) => onStatusChange(report.id, e.target.value as EstadoReporte)}
                className="h-9 px-3 bg-white border border-[#DDD6CE] rounded-lg text-xs font-semibold text-[#1F1B17] focus:outline-none focus:border-[#D97706]"
              >
                <option value="Pendiente">Pendiente</option>
                <option value="En Proceso">En Proceso</option>
                <option value="Resuelto">Resuelto</option>
              </select>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 text-sm font-semibold text-white bg-[#D97706] hover:bg-[#B45309] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Listo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
