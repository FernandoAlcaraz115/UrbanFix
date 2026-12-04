import React from 'react';
import { Clock, CheckCircle2, AlertCircle, MapPin } from 'lucide-react';

export default function AnalyticsView({ reports = [], categories = [] }) {
  const total = reports.length;
  const resolved = reports.filter(r => r.status === 'resolved').length;
  const pending = reports.filter(r => r.status === 'pending' || r.status === 'in_review').length;
  const inProgress = total - resolved - pending;
  const resolutionPct = total > 0 ? Math.round((resolved / total) * 100) : 0;

  // Reportes por categoría
  const categoryStats = categories
    .map(cat => {
      const catReports = reports.filter(r => r.categoryId === cat.id);
      const pct = total > 0 ? Math.round((catReports.length / total) * 100) : 0;
      return { ...cat, count: catReports.length, pct };
    })
    .sort((a, b) => b.count - a.count);

  // Reportes por colonia
  const coloniaMap = {};
  reports.forEach(r => {
    const col = r.neighborhood || 'Morelia (Sin colonia)';
    coloniaMap[col] = (coloniaMap[col] || 0) + 1;
  });
  const coloniaStats = Object.entries(coloniaMap)
    .map(([name, count]) => ({ name, count, pct: total > 0 ? Math.round((count / total) * 100) : 0 }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 7);

  // Evolución temporal agrupada por fecha de registro
  const dateMap = {};
  reports.forEach(r => {
    const key = new Date(r.createdAt).toLocaleDateString('es-MX', { day: '2-digit', month: 'short' });
    dateMap[key] = (dateMap[key] || 0) + 1;
  });
  const timelineStats = Object.entries(dateMap).slice(-7);
  const maxDayCount = Math.max(1, ...timelineStats.map(([, c]) => c));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h1 style={{ fontSize: '1.3rem', fontWeight: 700 }}>Métricas y analíticas</h1>
        <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
          Indicadores de desempeño operativo, distribución territorial por colonia y evolución de reportes en Morelia.
        </p>
      </div>

      {/* Top Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
        <div className="uf-card" style={{ padding: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Porcentaje de resolución</span>
            <CheckCircle2 size={16} color="var(--status-success)" />
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>{resolutionPct}%</div>
          <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            {resolved} resueltos de {total} totales
          </div>
        </div>

        <div className="uf-card" style={{ padding: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Pendientes vs. En atención</span>
            <AlertCircle size={16} color="var(--status-warning)" />
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>{pending} / {inProgress}</div>
          <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            {pending} por asignar · {inProgress} con cuadrilla
          </div>
        </div>

        <div className="uf-card" style={{ padding: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Tiempo promedio estimado</span>
            <Clock size={16} color="var(--brand-petrol)" />
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>18.5 h</div>
          <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Referencia de entorno demostrativo
          </div>
        </div>
      </div>

      {/* Category & Neighborhood Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '18px' }}>
        <div className="uf-card" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '0.94rem', fontWeight: 600, marginBottom: '16px' }}>
            Reportes por categoría
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '13px' }}>
            {categoryStats.map((item) => (
              <div key={item.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '5px' }}>
                  <span style={{ fontWeight: 500, color: 'var(--text-main)' }}>{item.name}</span>
                  <span style={{ color: 'var(--text-secondary)' }}>
                    <strong>{item.count}</strong> ({item.pct}%)
                  </span>
                </div>
                <div style={{ height: '7px', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                  <div style={{ width: `${item.pct}%`, height: '100%', background: item.color, borderRadius: 'var(--radius-full)' }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="uf-card" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '0.94rem', fontWeight: 600, marginBottom: '16px' }}>
            Reportes por colonia (Morelia)
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '13px' }}>
            {coloniaStats.map((col) => (
              <div key={col.name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: 500 }}>
                    <MapPin size={12} color="var(--brand-cantera)" /> {col.name}
                  </span>
                  <span style={{ color: 'var(--text-secondary)' }}>
                    <strong>{col.count}</strong> ({col.pct}%)
                  </span>
                </div>
                <div style={{ height: '7px', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                  <div style={{ width: `${col.pct}%`, height: '100%', background: 'var(--brand-petrol)', borderRadius: 'var(--radius-full)' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Temporal Evolution Bar Chart */}
      <div className="uf-card" style={{ padding: '20px' }}>
        <h3 style={{ fontSize: '0.94rem', fontWeight: 600, marginBottom: '16px' }}>
          Evolución temporal de registros
        </h3>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '14px', height: '150px', paddingTop: '12px' }}>
          {timelineStats.map(([dateLabel, count]) => {
            const hPct = Math.round((count / maxDayCount) * 100);
            return (
              <div key={dateLabel} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', height: '100%', justifyContent: 'flex-end' }}>
                <span style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-main)' }}>{count}</span>
                <div
                  style={{
                    width: '100%',
                    maxWidth: '48px',
                    height: `${Math.max(12, hPct)}%`,
                    background: 'var(--brand-petrol)',
                    borderRadius: '4px 4px 0 0'
                  }}
                />
                <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textAlign: 'center' }}>{dateLabel}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
