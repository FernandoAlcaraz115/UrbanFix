import React from 'react';
import { MapPin, ArrowRight, Eye, HardHat } from 'lucide-react';

export default function KanbanBoard({
  reports = [],
  categories = [],
  crews = [],
  onSelectIncident,
  onStatusChange
}) {
  const columns = [
    { id: 'pending', title: 'Recibidos', description: 'Reportes nuevos por validar' },
    { id: 'in_review', title: 'Validados', description: 'Revisión municipal' },
    { id: 'assigned', title: 'Asignados', description: 'Con cuadrilla designada' },
    { id: 'in_progress', title: 'En atención', description: 'Trabajo activo en campo' },
    { id: 'resolved', title: 'Resueltos', description: 'Incidencias concluidas' }
  ];

  const getCategory = (catId) =>
    categories.find(c => c.id === catId) || { name: 'General', color: '#69756F' };
  const getCrew = (crewId) => crews.find(c => c.id === crewId);

  const getNextStatus = (status) => {
    switch (status) {
      case 'pending': return 'in_review';
      case 'in_review': return 'assigned';
      case 'assigned': return 'in_progress';
      case 'in_progress': return 'resolved';
      default: return null;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div>
        <h1 style={{ fontSize: '1.3rem', fontWeight: 700 }}>Tablero de despacho</h1>
        <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
          Seguimiento por etapa operativa del ciclo de atención ciudadana en Morelia.
        </p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, minmax(250px, 1fr))',
          gap: '14px',
          overflowX: 'auto',
          paddingBottom: '12px'
        }}
      >
        {columns.map((col) => {
          const items = reports.filter(r => r.status === col.id);
          return (
            <div
              key={col.id}
              style={{
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border-default)',
                borderRadius: 'var(--radius-md)',
                padding: '12px',
                minHeight: '540px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px'
              }}
            >
              <div style={{ padding: '2px 4px 8px 4px', borderBottom: '1px solid var(--border-default)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <h3 style={{ fontSize: '0.86rem', fontWeight: 600 }}>{col.title}</h3>
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      background: 'var(--bg-surface)',
                      color: 'var(--text-secondary)',
                      border: '1px solid var(--border-default)',
                      padding: '1px 8px',
                      borderRadius: 'var(--radius-full)'
                    }}
                  >
                    {items.length}
                  </span>
                </div>
                <div style={{ fontSize: '0.71rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  {col.description}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
                {items.length === 0 ? (
                  <div
                    style={{
                      padding: '24px 12px',
                      textAlign: 'center',
                      fontSize: '0.78rem',
                      color: 'var(--text-dim)',
                      border: '1px dashed var(--border-strong)',
                      borderRadius: 'var(--radius-sm)'
                    }}
                  >
                    Sin reportes en esta etapa
                  </div>
                ) : (
                  items.map((rep) => {
                    const cat = getCategory(rep.categoryId);
                    const crew = getCrew(rep.assignedCrewId);
                    const next = getNextStatus(rep.status);

                    return (
                      <div
                        key={rep.id}
                        className="uf-card uf-card-interactive"
                        style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                          <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--brand-petrol)' }}>
                            {rep.ticketNumber}
                          </span>
                          <span className={`badge badge-${rep.priority}`}>
                            {rep.priority === 'critical' ? 'Crítica' : rep.priority === 'high' ? 'Alta' : rep.priority === 'medium' ? 'Media' : 'Baja'}
                          </span>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                          <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: cat.color }} />
                          <span>{cat.name.split('/')[0].trim()}</span>
                        </div>

                        <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main)', lineHeight: 1.35 }}>
                          {rep.title}
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.73rem', color: 'var(--text-secondary)' }}>
                          <MapPin size={12} />
                          <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {rep.neighborhood || rep.address}
                          </span>
                        </div>

                        {crew && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.72rem', color: 'var(--brand-petrol)', fontWeight: 500 }}>
                            <HardHat size={12} />
                            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {crew.leadTechnician}
                            </span>
                          </div>
                        )}

                        <div style={{ display: 'flex', gap: '6px', paddingTop: '6px', borderTop: '1px solid var(--border-default)' }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            style={{ flex: 1 }}
                            onClick={() => onSelectIncident(rep)}
                          >
                            <Eye size={12} /> Ver
                          </button>
                          {next && (
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              style={{ flex: 1 }}
                              onClick={() => onStatusChange(rep.id, next)}
                            >
                              Avanzar <ArrowRight size={12} />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
