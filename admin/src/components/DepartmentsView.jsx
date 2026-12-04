import React from 'react';
import { Building2, Clock, CheckCircle2, AlertCircle } from 'lucide-react';

export default function DepartmentsView({ categories = [], reports = [], crews = [] }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div>
        <h1 style={{ fontSize: '1.3rem', fontWeight: 700 }}>Dependencias municipales</h1>
        <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
          Áreas del Ayuntamiento de Morelia responsables de cada tipo de infraestructura urbana y tiempos de atención objetivo (SLA).
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
        {categories.map((cat) => {
          const catReports = reports.filter(r => r.categoryId === cat.id);
          const resolved = catReports.filter(r => r.status === 'resolved').length;
          const active = catReports.length - resolved;
          const relatedCrews = crews.filter(c =>
            c.department.toLowerCase().includes(cat.slug) ||
            cat.department.toLowerCase().includes(c.department.split(' ')[0].toLowerCase())
          );

          return (
            <div key={cat.id} className="uf-card" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                  <div
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '8px',
                      background: 'var(--bg-canvas)',
                      border: '1px solid var(--border-default)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    <Building2 size={17} color={cat.color} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)', lineHeight: 1.3 }}>
                      {cat.department}
                    </h3>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                      Categoría: {cat.name}
                    </div>
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '8px',
                  padding: '10px',
                  background: 'var(--bg-canvas)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-default)'
                }}
              >
                <div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)' }}>Activos</div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <AlertCircle size={13} color="var(--status-warning)" /> {active}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)' }}>Resueltos</div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <CheckCircle2 size={13} color="var(--status-success)" /> {resolved}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)' }}>SLA objetivo</div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Clock size={13} color="var(--text-secondary)" /> {cat.slaHours}h
                  </div>
                </div>
              </div>

              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                Cuadrillas vinculadas: <strong style={{ color: 'var(--text-main)' }}>{relatedCrews.length}</strong>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
