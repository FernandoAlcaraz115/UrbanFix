import React from 'react';
import {
  FileText,
  Clock,
  Wrench,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

export default function StatsCards({ reports = [] }) {
  const total = reports.length;
  const pending = reports.filter(r => r.status === 'pending' || r.status === 'in_review').length;
  const inAttention = reports.filter(r => r.status === 'assigned' || r.status === 'in_progress').length;
  const resolved = reports.filter(r => r.status === 'resolved').length;
  const critical = reports.filter(r => r.priority === 'critical' && r.status !== 'resolved').length;

  const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;

  const cards = [
    {
      title: 'Total de reportes',
      value: total,
      meta: 'Registrados en Morelia',
      icon: FileText,
      accent: 'var(--text-secondary)'
    },
    {
      title: 'Reportes pendientes',
      value: pending,
      meta: 'En espera o revisión',
      icon: Clock,
      accent: 'var(--status-warning)'
    },
    {
      title: 'Reportes en atención',
      value: inAttention,
      meta: 'Con cuadrilla asignada',
      icon: Wrench,
      accent: 'var(--accent-blue)'
    },
    {
      title: 'Reportes resueltos',
      value: resolved,
      meta: `${resolutionRate}% tasa de resolución`,
      icon: CheckCircle2,
      accent: 'var(--status-success)'
    },
    {
      title: 'Incidencias críticas',
      value: critical,
      meta: 'Atención prioritaria',
      icon: AlertTriangle,
      accent: critical > 0 ? 'var(--status-critical)' : 'var(--text-secondary)'
    }
  ];

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(195px, 1fr))',
        gap: '14px',
        marginBottom: '20px'
      }}
    >
      {cards.map((c, idx) => {
        const Icon = c.icon;
        return (
          <div
            key={idx}
            className="uf-card"
            style={{
              padding: '16px 18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
                {c.title}
              </span>
              <Icon size={16} style={{ color: c.accent }} />
            </div>

            <div
              style={{
                fontSize: '1.65rem',
                fontWeight: 700,
                color: 'var(--text-main)',
                lineHeight: 1.1,
                letterSpacing: '-0.02em'
              }}
            >
              {c.value}
            </div>

            <div style={{ fontSize: '0.73rem', color: 'var(--text-secondary)' }}>
              {c.meta}
            </div>
          </div>
        );
      })}
    </div>
  );
}
