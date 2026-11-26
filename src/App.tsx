import { useMemo, useState } from 'react';
import { CheckCircle2, Plus } from 'lucide-react';
import { KpiStrip } from './components/KpiStrip';
import { NewReportModal } from './components/NewReportModal';
import { ReportDetailModal } from './components/ReportDetailModal';
import { ReportTable } from './components/ReportTable';
import { INITIAL_REPORTS } from './data/initialReports';
import type {
  CategoriaAgricola,
  EstadoReporte,
  IncidentReport,
  Prioridad,
} from './types/incident';

type QuickNavView = 'todos' | 'alta' | 'pendientes' | 'resueltos';

function formatCurrentDateEs(): string {
  const now = new Date();
  const months = [
    'Ene',
    'Feb',
    'Mar',
    'Abr',
    'May',
    'Jun',
    'Jul',
    'Ago',
    'Sep',
    'Oct',
    'Nov',
    'Dic',
  ];
  const day = String(now.getDate()).padStart(2, '0');
  const month = months[now.getMonth()] ?? 'Nov';
  const year = now.getFullYear();
  return `${day} ${month} ${year}`;
}

export default function App() {
  const [reports, setReports] = useState<IncidentReport[]>(INITIAL_REPORTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<Prioridad | 'Todas'>('Todas');
  const [statusFilter, setStatusFilter] = useState<EstadoReporte | 'Todos'>('Todos');
  const [categoryFilter, setCategoryFilter] = useState<CategoriaAgricola | 'Todas'>('Todas');

  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [lastCreatedMessage, setLastCreatedMessage] = useState<string | null>(null);

  const activeQuickNav: QuickNavView | null = useMemo(() => {
    if (
      searchQuery === '' &&
      categoryFilter === 'Todas' &&
      priorityFilter === 'Todas' &&
      statusFilter === 'Todos'
    ) {
      return 'todos';
    }
    if (
      searchQuery === '' &&
      categoryFilter === 'Todas' &&
      priorityFilter === 'Alta' &&
      statusFilter === 'Todos'
    ) {
      return 'alta';
    }
    if (
      searchQuery === '' &&
      categoryFilter === 'Todas' &&
      priorityFilter === 'Todas' &&
      statusFilter === 'Pendiente'
    ) {
      return 'pendientes';
    }
    if (
      searchQuery === '' &&
      categoryFilter === 'Todas' &&
      priorityFilter === 'Todas' &&
      statusFilter === 'Resuelto'
    ) {
      return 'resueltos';
    }
    return null;
  }, [searchQuery, categoryFilter, priorityFilter, statusFilter]);

  const handleQuickNav = (view: QuickNavView) => {
    setSearchQuery('');
    setCategoryFilter('Todas');

    if (view === 'todos') {
      setPriorityFilter('Todas');
      setStatusFilter('Todos');
    } else if (view === 'alta') {
      setPriorityFilter('Alta');
      setStatusFilter('Todos');
    } else if (view === 'pendientes') {
      setPriorityFilter('Todas');
      setStatusFilter('Pendiente');
    } else if (view === 'resueltos') {
      setPriorityFilter('Todas');
      setStatusFilter('Resuelto');
    }
  };

  const filteredReports = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return reports.filter((report) => {
      if (priorityFilter !== 'Todas' && report.prioridad !== priorityFilter) {
        return false;
      }
      if (statusFilter !== 'Todos' && report.estado !== statusFilter) {
        return false;
      }
      if (categoryFilter !== 'Todas' && report.categoria !== categoryFilter) {
        return false;
      }
      if (query.length > 0) {
        const haystack = [
          report.id,
          report.titulo,
          report.parcela,
          report.cultivo,
          report.categoria,
          report.descripcion,
          report.accionCorrectiva,
          report.responsable,
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(query);
      }
      return true;
    });
  }, [reports, searchQuery, priorityFilter, statusFilter, categoryFilter]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setPriorityFilter('Todas');
    setStatusFilter('Todos');
    setCategoryFilter('Todas');
  };

  const handleAddReport = (newReportData: Omit<IncidentReport, 'id' | 'fecha'>) => {
    const nextNumber = 1041 + reports.length + 1;
    const newReport: IncidentReport = {
      ...newReportData,
      id: `REP-${nextNumber}`,
      fecha: formatCurrentDateEs(),
    };

    setReports((prev) => [newReport, ...prev]);
    setLastCreatedMessage(
      `Reporte ${newReport.id} registrado con prioridad ${newReport.prioridad}.`
    );
  };

  const handleStatusChange = (id: string, nextStatus: EstadoReporte) => {
    setReports((prev) =>
      prev.map((report) => (report.id === id ? { ...report, estado: nextStatus } : report))
    );
  };

  const selectedReport = useMemo(
    () => reports.find((r) => r.id === selectedReportId) ?? null,
    [reports, selectedReportId]
  );

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#1F1B17]">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-[#FDFBF7]/95 backdrop-blur-sm border-b border-[#EFECE6]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleQuickNav('todos');
            }}
            className="font-editorial text-xl font-medium tracking-tight text-[#1F1B17] whitespace-nowrap shrink-0"
          >
            AgroMonitor Precision
          </a>

          <nav
            aria-label="Vistas rápidas de incidencias"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            <button
              type="button"
              onClick={() => handleQuickNav('todos')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeQuickNav === 'todos'
                  ? 'border-[#D97706] text-[#1F1B17]'
                  : 'border-transparent text-[#554336] hover:text-[#1F1B17]'
              }`}
            >
              Todos
            </button>
            <button
              type="button"
              onClick={() => handleQuickNav('alta')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeQuickNav === 'alta'
                  ? 'border-[#D97706] text-[#1F1B17]'
                  : 'border-transparent text-[#554336] hover:text-[#1F1B17]'
              }`}
            >
              Prioridad Alta
            </button>
            <button
              type="button"
              onClick={() => handleQuickNav('pendientes')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeQuickNav === 'pendientes'
                  ? 'border-[#D97706] text-[#1F1B17]'
                  : 'border-transparent text-[#554336] hover:text-[#1F1B17]'
              }`}
            >
              Pendientes
            </button>
            <button
              type="button"
              onClick={() => handleQuickNav('resueltos')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeQuickNav === 'resueltos'
                  ? 'border-[#D97706] text-[#1F1B17]'
                  : 'border-transparent text-[#554336] hover:text-[#1F1B17]'
              }`}
            >
              Resueltos
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsNewModalOpen(true)}
              className="inline-flex items-center gap-2 h-10 px-4 text-sm font-semibold text-white bg-[#D97706] hover:bg-[#B45309] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#D97706]"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Nuevo Reporte
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Encabezado editorial del tablero */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-[#1F1B17] tracking-tight">
              Control de Incidencias y Diagnóstico Agronómico
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[#554336]">
              Supervisa anomalías de riego, sanidad vegetal y sensores en campo con clasificación asistida por IA.
            </p>
          </div>

          {lastCreatedMessage && (
            <div
              role="status"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] rounded-xl text-xs font-medium shrink-0"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{lastCreatedMessage}</span>
              <button
                type="button"
                onClick={() => setLastCreatedMessage(null)}
                className="ml-2 underline hover:no-underline cursor-pointer"
              >
                Ocultar
              </button>
            </div>
          )}
        </div>

        {/* Contadores KPI superiores */}
        <KpiStrip reports={reports} />

        {/* Tabla con filtros en tiempo real */}
        <ReportTable
          reports={filteredReports}
          totalCount={reports.length}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          priorityFilter={priorityFilter}
          onPriorityFilterChange={setPriorityFilter}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          categoryFilter={categoryFilter}
          onCategoryFilterChange={setCategoryFilter}
          onResetFilters={handleResetFilters}
          onStatusChange={handleStatusChange}
          onSelectReport={(report) => setSelectedReportId(report.id)}
          onOpenNewModal={() => setIsNewModalOpen(true)}
        />
      </main>

      <NewReportModal
        isOpen={isNewModalOpen}
        onClose={() => setIsNewModalOpen(false)}
        onAddReport={handleAddReport}
      />

      <ReportDetailModal
        report={selectedReport}
        onClose={() => setSelectedReportId(null)}
        onStatusChange={handleStatusChange}
      />
    </div>
  );
}
