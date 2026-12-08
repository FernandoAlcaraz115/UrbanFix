import React, { useState, useMemo } from 'react';
import { Eye, ArrowUpDown, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';

const STATUS_LABELS = {
  pending: 'Recibido',
  in_review: 'Validado',
  assigned: 'Asignado',
  in_progress: 'En atención',
  resolved: 'Resuelto'
};

const PRIORITY_LABELS = {
  critical: 'Crítica',
  high: 'Alta',
  medium: 'Media',
  low: 'Baja'
};

const PRIORITY_WEIGHT = { critical: 4, high: 3, medium: 2, low: 1 };

export default function IncidentsTable({
  reports = [],
  categories = [],
  onSelectIncident
}) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortField, setSortField] = useState('createdAt');
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const getCategory = (catId) =>
    categories.find(c => c.id === catId) || { name: 'General', color: '#69756F', department: 'Ayuntamiento de Morelia' };

  const filtered = useMemo(() => {
    return reports
      .filter((r) => {
        if (statusFilter !== 'all' && r.status !== statusFilter) return false;
        if (priorityFilter !== 'all' && r.priority !== priorityFilter) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortField === 'createdAt') {
          const dA = new Date(a.createdAt).getTime();
          const dB = new Date(b.createdAt).getTime();
          return sortAsc ? dA - dB : dB - dA;
        }
        if (sortField === 'priority') {
          const pA = PRIORITY_WEIGHT[a.priority] || 0;
          const pB = PRIORITY_WEIGHT[b.priority] || 0;
          return sortAsc ? pA - pB : pB - pA;
        }
        if (sortField === 'upvotes') {
          return sortAsc
            ? (a.upvotesCount || 0) - (b.upvotesCount || 0)
            : (b.upvotesCount || 0) - (a.upvotesCount || 0);
        }
        return 0;
      });
  }, [reports, statusFilter, priorityFilter, sortField, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleSort = (field) => {
    if (sortField === field) setSortAsc(!sortAsc);
    else {
      setSortField(field);
      setSortAsc(false);
    }
    setPage(1);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div>
        <h1 style={{ fontSize: '1.3rem', fontWeight: 700 }}>Gestión de incidencias</h1>
        <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
          Consulta, filtrado, ordenamiento y canalización administrativa de reportes ciudadanos.
        </p>
      </div>

      <div className="uf-card" style={{ overflow: 'hidden' }}>
        {/* Filter Bar */}
        <div
          style={{
            padding: '14px 18px',
            borderBottom: '1px solid var(--border-default)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '10px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <select
              className="uf-select"
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              aria-label="Filtrar por estado"
            >
              <option value="all">Todos los estados</option>
              <option value="pending">Recibidos</option>
              <option value="in_review">Validados</option>
              <option value="assigned">Asignados</option>
              <option value="in_progress">En atención</option>
              <option value="resolved">Resueltos</option>
            </select>

            <select
              className="uf-select"
              value={priorityFilter}
              onChange={(e) => { setPriorityFilter(e.target.value); setPage(1); }}
              aria-label="Filtrar por prioridad"
            >
              <option value="all">Todas las prioridades</option>
              <option value="critical">Crítica</option>
              <option value="high">Alta</option>
              <option value="medium">Media</option>
              <option value="low">Baja</option>
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => toggleSort('createdAt')}>
              <ArrowUpDown size={13} /> Fecha {sortField === 'createdAt' ? (sortAsc ? '↑' : '↓') : ''}
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => toggleSort('priority')}>
              <ArrowUpDown size={13} /> Prioridad {sortField === 'priority' ? (sortAsc ? '↑' : '↓') : ''}
            </button>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginLeft: '6px' }}>
              {filtered.length} registros
            </span>
          </div>
        </div>

        {/* Table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.82rem' }}>
            <thead>
              <tr style={{ background: 'var(--bg-canvas)', borderBottom: '1px solid var(--border-default)' }}>
                {['Folio', 'Categoría', 'Descripción', 'Reportado por', 'Colonia / Ubicación', 'Fecha', 'Prioridad', 'Estado', 'Dependencia', 'Acciones'].map((h) => (
                  <th
                    key={h}
                    style={{
                      padding: '10px 14px',
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      color: 'var(--text-secondary)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={10} style={{ padding: '32px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    No hay incidencias registradas todavía. Los nuevos reportes enviados desde la app aparecerán aquí automáticamente.
                  </td>
                </tr>
              ) : (
                paginated.map((rep) => {
                  const cat = getCategory(rep.categoryId);
                  return (
                    <tr
                      key={rep.id}
                      style={{ borderBottom: '1px solid var(--border-default)' }}
                    >
                      <td style={{ padding: '12px 14px', fontWeight: 600, color: 'var(--brand-petrol)', whiteSpace: 'nowrap' }}>
                        {rep.ticketNumber}
                      </td>
                      <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--text-main)' }}>
                          <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: cat.color }} />
                          {cat.name.split('/')[0].trim()}
                        </span>
                      </td>
                      <td style={{ padding: '12px 14px', maxWidth: '220px' }}>
                        <div style={{ fontWeight: 600, color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {rep.title}
                        </div>
                        <div style={{ fontSize: '0.73rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {rep.description}
                        </div>
                      </td>
                      <td style={{ padding: '12px 14px', maxWidth: '170px' }}>
                        <div style={{ fontWeight: 600, color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {rep.citizenName || 'Ciudadano'}
                        </div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {rep.citizenEmail || rep.citizenPhone || 'Sin contacto'}
                        </div>
                      </td>
                      <td style={{ padding: '12px 14px', maxWidth: '190px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-main)', fontWeight: 500 }}>
                          <MapPin size={12} color="var(--text-dim)" />
                          <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {rep.neighborhood || 'Morelia'}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {rep.address}
                        </div>
                      </td>
                      <td style={{ padding: '12px 14px', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                        {new Date(rep.createdAt).toLocaleDateString('es-MX')}
                      </td>
                      <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}>
                        <span className={`badge badge-${rep.priority}`}>
                          {PRIORITY_LABELS[rep.priority] || rep.priority}
                        </span>
                      </td>
                      <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}>
                        <span className={`badge badge-${rep.status}`}>
                          {STATUS_LABELS[rep.status] || rep.status}
                        </span>
                      </td>
                      <td style={{ padding: '12px 14px', fontSize: '0.76rem', color: 'var(--text-secondary)', maxWidth: '180px' }}>
                        <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {cat.department}
                        </div>
                      </td>
                      <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => onSelectIncident(rep)}
                        >
                          <Eye size={13} /> Detalle
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div
          style={{
            padding: '12px 18px',
            borderTop: '1px solid var(--border-default)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '0.78rem',
            color: 'var(--text-secondary)'
          }}
        >
          <span>
            Página <strong>{safePage}</strong> de <strong>{totalPages}</strong>
          </span>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={safePage <= 1}
              onClick={() => setPage(p => Math.max(1, p - 1))}
            >
              <ChevronLeft size={14} /> Anterior
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={safePage >= totalPages}
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            >
              Siguiente <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
