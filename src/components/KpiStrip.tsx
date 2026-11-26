import type { IncidentReport } from '../types/incident';

interface KpiStripProps {
  reports: IncidentReport[];
}

export function KpiStrip({ reports }: KpiStripProps) {
  const total = reports.length;
  const altaCount = reports.filter((r) => r.prioridad === 'Alta').length;
  const altaActivos = reports.filter((r) => r.prioridad === 'Alta' && r.estado !== 'Resuelto').length;
  const pendientesCount = reports.filter((r) => r.estado === 'Pendiente').length;
  const enProcesoCount = reports.filter((r) => r.estado === 'En Proceso').length;
  const resueltosCount = reports.filter((r) => r.estado === 'Resuelto').length;
  const totalHectareas = reports.reduce((acc, r) => acc + r.superficieAfectadaHa, 0);
  const tasaResolucion = total > 0 ? Math.round((resueltosCount / total) * 100) : 0;

  const kpis = [
    {
      label: 'Total de reportes',
      value: total,
      detail: `${totalHectareas.toFixed(1)} ha monitoreadas`,
      accentClass: 'text-[#1F1B17]',
    },
    {
      label: 'Prioridad alta',
      value: altaCount,
      detail: `${altaActivos} activos sin cierre`,
      accentClass: altaActivos > 0 ? 'text-[#991B1B]' : 'text-[#1F1B17]',
    },
    {
      label: 'En atención',
      value: pendientesCount + enProcesoCount,
      detail: `${pendientesCount} pendientes · ${enProcesoCount} en proceso`,
      accentClass: 'text-[#92400E]',
    },
    {
      label: 'Casos resueltos',
      value: resueltosCount,
      detail: `${tasaResolucion}% tasa de cierre`,
      accentClass: 'text-[#065F46]',
    },
  ];

  return (
    <section
      aria-label="Indicadores clave de reportes"
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-6"
    >
      {kpis.map((kpi) => (
        <div
          key={kpi.label}
          className="bg-white border border-[#EFECE6] rounded-2xl p-6 transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(68,56,44,0.06)]"
        >
          <p className="text-[13px] font-medium text-[#78716C]">{kpi.label}</p>
          <p
            className={`mt-2 text-[32px] leading-none font-bold tracking-tight tabular-nums ${kpi.accentClass}`}
          >
            {kpi.value}
          </p>
          <p className="mt-3 text-xs text-[#78716C] tabular-nums">{kpi.detail}</p>
        </div>
      ))}
    </section>
  );
}
