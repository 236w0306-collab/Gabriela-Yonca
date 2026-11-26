import {
  AlertTriangle,
  ArrowDownRight,
  CheckCircle2,
  Clock,
  Eye,
  Minus,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react';
import type { CategoriaAgricola, EstadoReporte, IncidentReport, Prioridad } from '../types/incident';
import { CATEGORIA_OPTIONS } from '../data/initialReports';

interface ReportTableProps {
  reports: IncidentReport[];
  totalCount: number;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  priorityFilter: Prioridad | 'Todas';
  onPriorityFilterChange: (value: Prioridad | 'Todas') => void;
  statusFilter: EstadoReporte | 'Todos';
  onStatusFilterChange: (value: EstadoReporte | 'Todos') => void;
  categoryFilter: CategoriaAgricola | 'Todas';
  onCategoryFilterChange: (value: CategoriaAgricola | 'Todas') => void;
  onResetFilters: () => void;
  onStatusChange: (id: string, nextStatus: EstadoReporte) => void;
  onSelectReport: (report: IncidentReport) => void;
  onOpenNewModal: () => void;
}

const PRIORITY_STYLES: Record<
  Prioridad,
  { container: string; label: string; Icon: typeof AlertTriangle }
> = {
  Alta: {
    container: 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]',
    label: 'Alta',
    Icon: AlertTriangle,
  },
  Media: {
    container: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]',
    label: 'Media',
    Icon: Minus,
  },
  Baja: {
    container: 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]',
    label: 'Baja',
    Icon: ArrowDownRight,
  },
};

const STATUS_SELECT_STYLES: Record<EstadoReporte, string> = {
  Pendiente: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]',
  'En Proceso': 'bg-[#EFF6FF] text-[#1E40AF] border-[#BFDBFE]',
  Resuelto: 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]',
};

export function ReportTable({
  reports,
  totalCount,
  searchQuery,
  onSearchChange,
  priorityFilter,
  onPriorityFilterChange,
  statusFilter,
  onStatusFilterChange,
  categoryFilter,
  onCategoryFilterChange,
  onResetFilters,
  onStatusChange,
  onSelectReport,
  onOpenNewModal,
}: ReportTableProps) {
  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    priorityFilter !== 'Todas' ||
    statusFilter !== 'Todos' ||
    categoryFilter !== 'Todas';

  return (
    <section className="bg-white border border-[#EFECE6] rounded-2xl overflow-hidden">
      {/* Toolbar de filtros en tiempo real */}
      <div className="p-5 sm:p-6 border-b border-[#F1EADF] space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="font-editorial text-2xl font-medium text-[#1F1B17]">
              Registro de incidencias en campo
            </h2>
            <p className="mt-1 text-sm text-[#78716C] tabular-nums">
              Mostrando <span className="font-semibold text-[#1F1B17]">{reports.length}</span> de{' '}
              <span className="font-semibold text-[#1F1B17]">{totalCount}</span> reportes registrados
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative min-w-[260px] sm:w-[300px]">
              <Search
                className="w-4 h-4 text-[#887364] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Buscar folio, parcela, cultivo..."
                aria-label="Buscar reportes en tiempo real"
                className="w-full h-10 pl-10 pr-3.5 bg-white border border-[#DDD6CE] rounded-lg text-sm text-[#1F1B17] placeholder:text-[#A8A29E] focus:outline-none focus:border-[#D97706] focus:ring-3 focus:ring-[#D97706]/15 transition-shadow"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => onCategoryFilterChange(e.target.value as CategoriaAgricola | 'Todas')}
              aria-label="Filtrar por categoría"
              className="h-10 px-3.5 bg-white border border-[#DDD6CE] rounded-lg text-sm text-[#1F1B17] focus:outline-none focus:border-[#D97706] focus:ring-3 focus:ring-[#D97706]/15 transition-shadow"
            >
              <option value="Todas">Todas las categorías</option>
              {CATEGORIA_OPTIONS.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Filtros segmentados de Prioridad y Estado */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-[#78716C] whitespace-nowrap">Prioridad:</span>
              <div
                role="group"
                aria-label="Filtrar por prioridad"
                className="inline-flex items-center p-1 bg-[#F8F4EC] rounded-lg border border-[#EFECE6]"
              >
                {(['Todas', 'Alta', 'Media', 'Baja'] as const).map((prio) => {
                  const active = priorityFilter === prio;
                  return (
                    <button
                      key={prio}
                      type="button"
                      onClick={() => onPriorityFilterChange(prio)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] ${
                        active
                          ? 'bg-white text-[#1F1B17] shadow-xs'
                          : 'text-[#554336] hover:text-[#1F1B17]'
                      }`}
                    >
                      {prio}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-[#78716C] whitespace-nowrap">Estado:</span>
              <div
                role="group"
                aria-label="Filtrar por estado"
                className="inline-flex items-center p-1 bg-[#F8F4EC] rounded-lg border border-[#EFECE6]"
              >
                {(['Todos', 'Pendiente', 'En Proceso', 'Resuelto'] as const).map((status) => {
                  const active = statusFilter === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() => onStatusFilterChange(status)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] ${
                        active
                          ? 'bg-white text-[#1F1B17] shadow-xs'
                          : 'text-[#554336] hover:text-[#1F1B17]'
                      }`}
                    >
                      {status}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium text-[#92400E] bg-[#FEF3C7] hover:bg-[#FDE68A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Limpiar filtros
            </button>
          )}
        </div>
      </div>

      {/* Tabla de datos */}
      {reports.length === 0 ? (
        <div className="py-16 px-6 text-center">
          <p className="font-editorial text-xl text-[#1F1B17]">
            No hay reportes que coincidan con los filtros actuales
          </p>
          <p className="mt-2 text-sm text-[#78716C] max-w-md mx-auto">
            Ajusta los criterios de búsqueda o registra una nueva incidencia de campo para comenzar el seguimiento.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="h-10 px-4 text-sm font-medium text-[#23201D] border border-[#E7E0D3] rounded-lg hover:bg-[#F8F4EC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Restablecer filtros
              </button>
            )}
            <button
              type="button"
              onClick={onOpenNewModal}
              className="h-10 px-4 text-sm font-semibold text-white bg-[#D97706] hover:bg-[#B45309] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Nuevo Reporte
            </button>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAF6EF] border-b border-[#F1EADF] text-xs font-semibold text-[#554336]">
                <th scope="col" className="py-3.5 pl-6 pr-3 whitespace-nowrap">
                  Folio
                </th>
                <th scope="col" className="py-3.5 px-3 whitespace-nowrap">
                  Parcela y cultivo
                </th>
                <th scope="col" className="py-3.5 px-3 min-w-[280px]">
                  Incidencia y acción correctiva
                </th>
                <th scope="col" className="py-3.5 px-3 whitespace-nowrap">
                  Prioridad
                </th>
                <th scope="col" className="py-3.5 px-3 whitespace-nowrap">
                  Estado
                </th>
                <th scope="col" className="py-3.5 pl-3 pr-6 text-right whitespace-nowrap">
                  Detalle
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1EADF]">
              {reports.map((report) => {
                const priorityMeta = PRIORITY_STYLES[report.prioridad];
                const PriorityIcon = priorityMeta.Icon;

                return (
                  <tr
                    key={report.id}
                    className="group hover:bg-[#FBF9F4] transition-colors align-top"
                  >
                    <td className="py-4 pl-6 pr-3 whitespace-nowrap">
                      <div className="font-mono text-xs font-medium text-[#1F1B17] tabular-nums">
                        {report.id}
                      </div>
                      <div className="mt-1 text-xs text-[#78716C] tabular-nums">{report.fecha}</div>
                    </td>

                    <td className="py-4 px-3 whitespace-nowrap">
                      <div className="text-sm font-semibold text-[#1F1B17]">{report.parcela}</div>
                      <div className="mt-1 flex items-center gap-1.5 text-xs text-[#78716C]">
                        <span>{report.cultivo}</span>
                        <span aria-hidden="true">·</span>
                        <span>{report.categoria}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{report.superficieAfectadaHa} ha</span>
                      </div>
                    </td>

                    <td className="py-4 px-3 max-w-md">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectReport(report)}
                          className="text-left text-sm font-semibold text-[#1F1B17] hover:text-[#8D4B00] transition-colors cursor-pointer"
                        >
                          {report.titulo}
                        </button>
                      </div>
                      <p className="mt-1 text-xs text-[#554336] line-clamp-2 leading-relaxed">
                        {report.descripcion}
                      </p>
                      {report.accionCorrectiva && (
                        <div className="mt-2 flex items-start gap-1.5 text-xs text-[#6E3900] bg-[#FAF6EF] border border-[#F1EADF] rounded-lg px-2.5 py-1.5">
                          {report.analizadoPorIA ? (
                            <Sparkles className="w-3.5 h-3.5 text-[#D97706] shrink-0 mt-0.5" aria-hidden="true" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#516530] shrink-0 mt-0.5" aria-hidden="true" />
                          )}
                          <span className="line-clamp-2">{report.accionCorrectiva}</span>
                        </div>
                      )}
                    </td>

                    <td className="py-4 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 h-7 px-2.5 text-xs font-semibold border rounded-md ${priorityMeta.container}`}
                      >
                        <PriorityIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        {priorityMeta.label}
                      </span>
                    </td>

                    <td className="py-4 px-3 whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {report.estado === 'Pendiente' && (
                          <Clock className="w-3.5 h-3.5 text-[#92400E] shrink-0" aria-hidden="true" />
                        )}
                        <select
                          value={report.estado}
                          onChange={(e) => onStatusChange(report.id, e.target.value as EstadoReporte)}
                          aria-label={`Cambiar estado del reporte ${report.id}`}
                          className={`h-8 pl-2.5 pr-6 text-xs font-semibold border rounded-md cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#D97706] ${STATUS_SELECT_STYLES[report.estado]}`}
                        >
                          <option value="Pendiente">Pendiente</option>
                          <option value="En Proceso">En Proceso</option>
                          <option value="Resuelto">Resuelto</option>
                        </select>
                      </div>
                    </td>

                    <td className="py-4 pl-3 pr-6 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onSelectReport(report)}
                        className="inline-flex items-center gap-1.5 h-8 px-3 text-xs font-medium text-[#554336] border border-[#E7E0D3] rounded-lg hover:bg-[#F8F4EC] hover:text-[#1F1B17] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        Ver
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
