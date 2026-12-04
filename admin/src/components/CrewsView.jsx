import React from 'react';
import { Phone, HardHat, Eye } from 'lucide-react';

export default function CrewsView({ crews = [], reports = [], onSelectIncident }) {
  const availableCount = crews.filter(c => c.status === 'available').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '1.3rem', fontWeight: 700 }}>Cuadrillas de campo</h1>
          <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
            Supervisión de brigadas técnicas, jefes responsables y órdenes de trabajo activas en Morelia.
          </p>
        </div>
        <span className="badge badge-resolved">
          {availableCount} de {crews.length} disponibles
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
        {crews.map((crew) => {
          const assignedReports = reports.filter(r => r.assignedCrewId === crew.id && r.status !== 'resolved');
          const isAvailable = crew.status === 'available';

          return (
            <div key={crew.id} className="uf-card" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px' }}>
                <div>
                  <h3 style={{ fontSize: '0.94rem', fontWeight: 600, color: 'var(--text-main)' }}>
                    {crew.name}
                  </h3>
                  <div style={{ fontSize: '0.76rem', color: 'var(--brand-cantera)', fontWeight: 500, marginTop: '2px' }}>
                    {crew.department}
                  </div>
                </div>
                <span className={`badge ${isAvailable ? 'badge-resolved' : 'badge-pending'}`}>
                  {isAvailable ? 'Disponible' : 'En campo'}
                </span>
              </div>

              <div
                style={{
                  background: 'var(--bg-canvas)',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-default)',
                  fontSize: '0.8rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-main)', fontWeight: 500 }}>
                  <HardHat size={14} color="var(--brand-petrol)" />
                  <span>{crew.leadTechnician}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', fontSize: '0.76rem' }}>
                  <Phone size={13} />
                  <span>{crew.phone}</span>
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '8px' }}>
                  Incidencias asignadas ({assignedReports.length})
                </div>
                {assignedReports.length === 0 ? (
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', padding: '10px', border: '1px dashed var(--border-strong)', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
                    Sin órdenes activas en este momento
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {assignedReports.map((rep) => (
                      <button
                        key={rep.id}
                        type="button"
                        onClick={() => onSelectIncident(rep)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '8px',
                          padding: '8px 10px',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--border-default)',
                          background: 'var(--bg-surface)',
                          cursor: 'pointer',
                          textAlign: 'left',
                          width: '100%'
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--brand-petrol)' }}>{rep.ticketNumber}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {rep.title}
                          </div>
                        </div>
                        <Eye size={14} color="var(--text-secondary)" style={{ flexShrink: 0 }} />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
