import React from 'react';
import { ArrowRight, MapPin, Clock, Building2, User } from 'lucide-react';
import StatsCards from './StatsCards';
import IncidentsMap from './IncidentsMap';

const STATUS_LABELS = {
  pending: 'Recibido',
  in_review: 'Validado',
  assigned: 'Asignado',
  in_progress: 'En atención',
  resolved: 'Resuelto'
};

export default function DashboardView({
  reports = [],
  filteredReports = [],
  categories = [],
  onSelectIncident,
  onNavigate,
  statusFilter,
  setStatusFilter,
  focusedIncident
}) {
  const recentReports = [...filteredReports]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 6);

  const categoryBreakdown = categories
    .map(cat => {
      const count = reports.filter(r => r.categoryId === cat.id).length;
      const pct = reports.length > 0 ? Math.round((count / reports.length) * 100) : 0;
      return { ...cat, count, pct };
    })
    .sort((a, b) => b.count - a.count);

  const getCategory = (id) =>
    categories.find(c => c.id === id) || { name: 'General', color: '#69756F' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--text-main)' }}>
            Panel de Gestión Urbana — Morelia
          </h1>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
            Resumen operativo de reportes ciudadanos, distribución territorial y seguimiento por dependencia.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('table')}>
            Ver listado completo
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => onNavigate('map')}>
            Abrir mapa operativo <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <StatsCards reports={reports} />

      {/* Main Executive Grid: Map + Recent Incidents */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: '20px',
          alignItems: 'start'
        }}
      >
        {/* Left: Embedded Operational Map */}
        <div style={{ gridColumn: 'span 1', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <IncidentsMap
            reports={filteredReports}
            categories={categories}
            onSelectIncident={onSelectIncident}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            focusedIncident={focusedIncident}
            compactHeight="440px"
          />

          {/* Activity by Category */}
          <div className="uf-card" style={{ padding: '18px 20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
              <h3 style={{ fontSize: '0.92rem', fontWeight: 600 }}>Actividad por categoría</h3>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => onNavigate('stats')}
              >
                Ver analíticas <ArrowRight size={13} />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '11px' }}>
              {categoryBreakdown.map((item) => (
                <div key={item.id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '4px' }}>
                    <span style={{ color: 'var(--text-main)', fontWeight: 500 }}>
                      {item.name.split('/')[0].trim()}
                    </span>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.76rem' }}>
                      <strong>{item.count}</strong> ({item.pct}%)
                    </span>
                  </div>
                  <div
                    style={{
                      height: '6px',
                      background: 'var(--bg-subtle)',
                      borderRadius: 'var(--radius-full)',
                      overflow: 'hidden'
                    }}
                  >
                    <div
                      style={{
                        width: `${item.pct}%`,
                        height: '100%',
                        background: item.color,
                        borderRadius: 'var(--radius-full)'
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Recent Reports + Municipal Departments Summary */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="uf-card" style={{ padding: '18px 20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '0.92rem', fontWeight: 600 }}>Incidencias recientes</h3>
              <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                Últimos {recentReports.length} registros
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {recentReports.length === 0 ? (
                <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.84rem' }}>
                  No hay incidencias que coincidan con los filtros actuales.
                </div>
              ) : (
                recentReports.map((rep) => {
                  const cat = getCategory(rep.categoryId);
                  return (
                    <button
                      key={rep.id}
                      type="button"
                      onClick={() => onSelectIncident(rep)}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                        gap: '12px',
                        padding: '11px 12px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border-default)',
                        background: 'var(--bg-surface)',
                        textAlign: 'left',
                        cursor: 'pointer',
                        width: '100%',
                        transition: 'border-color 140ms ease, background-color 140ms ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'var(--bg-hover)';
                        e.currentTarget.style.borderColor = 'var(--border-strong)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'var(--bg-surface)';
                        e.currentTarget.style.borderColor = 'var(--border-default)';
                      }}
                    >
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '3px' }}>
                          <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: cat.color }} />
                          <span style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--brand-petrol)' }}>
                            {rep.ticketNumber}
                          </span>
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                            · {cat.name.split('/')[0].trim()}
                          </span>
                        </div>
                        <div
                          style={{
                            fontSize: '0.84rem',
                            fontWeight: 600,
                            color: 'var(--text-main)',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            marginBottom: '4px'
                          }}
                        >
                          {rep.title}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', fontSize: '0.73rem', color: 'var(--text-secondary)' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', color: 'var(--text-main)', fontWeight: 500 }}>
                            <User size={12} color="var(--brand-petrol)" /> {rep.citizenName || 'Ciudadano'}
                          </span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                            <MapPin size={12} /> {rep.neighborhood || 'Morelia'}
                          </span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                            <Clock size={12} /> {new Date(rep.createdAt).toLocaleDateString('es-MX')}
                          </span>
                        </div>
                      </div>

                      <span className={`badge badge-${rep.status}`}>
                        {STATUS_LABELS[rep.status] || rep.status}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Departments Quick Card */}
          <div className="uf-card" style={{ padding: '16px 20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Building2 size={16} color="var(--brand-petrol)" />
                <h3 style={{ fontSize: '0.9rem', fontWeight: 600 }}>Áreas municipales cubiertas</h3>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => onNavigate('departments')}
              >
                Administrar
              </button>
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              Obras Públicas, Alumbrado Público, OOAPAS, Secretaría de Movilidad (SEMOV), Servicios Públicos y Atención Ciudadana.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
