import React, { useState } from 'react';
import {
  X,
  MapPin,
  Calendar,
  User,
  Phone,
  ThumbsUp,
  Building2,
  HardHat,
  ExternalLink,
  Clock
} from 'lucide-react';

const STATUSES = [
  { id: 'pending', label: 'Recibido' },
  { id: 'in_review', label: 'Validado' },
  { id: 'assigned', label: 'Asignado' },
  { id: 'in_progress', label: 'En atención' },
  { id: 'resolved', label: 'Resuelto' }
];

export default function IncidentDetailModal({
  report,
  categories = [],
  crews = [],
  onClose,
  onStatusChange,
  onAssignCrew
}) {
  if (!report) return null;

  const category = categories.find(c => c.id === report.categoryId) || {
    name: 'General',
    color: '#69756F',
    department: 'Ayuntamiento de Morelia'
  };
  const [selectedCrewId, setSelectedCrewId] = useState(report.assignedCrewId || '');

  const handleAssignSubmit = (e) => {
    e.preventDefault();
    onAssignCrew(report.id, selectedCrewId || null);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Expediente ${report.ticketNumber}`}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(32, 41, 35, 0.48)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
      }}
      onClick={onClose}
    >
      <div
        className="uf-card"
        style={{
          width: '100%',
          maxWidth: '860px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: 'var(--shadow-md)'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '16px 22px',
            borderBottom: '1px solid var(--border-default)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--brand-petrol)' }}>
              {report.ticketNumber}
            </span>
            <span className={`badge badge-${report.status}`}>
              {STATUSES.find(s => s.id === report.status)?.label || report.status}
            </span>
            <span className={`badge badge-${report.priority}`}>
              Prioridad: {report.priority === 'critical' ? 'Crítica' : report.priority === 'high' ? 'Alta' : report.priority === 'medium' ? 'Media' : 'Baja'}
            </span>
          </div>

          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onClose}
            aria-label="Cerrar expediente"
            style={{ padding: '6px' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div
          style={{
            padding: '22px',
            overflowY: 'auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
            gap: '22px'
          }}
        >
          {/* Left Column: Photo, Description, Location */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: category.color }} />
                <span>{category.name}</span>
              </div>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 700, lineHeight: 1.3 }}>{report.title}</h2>
            </div>

            {/* Photos */}
            <div style={{ display: 'grid', gridTemplateColumns: report.resolutionPhotoUrl ? '1fr 1fr' : '1fr', gap: '10px' }}>
              <div style={{ borderRadius: 'var(--radius-sm)', overflow: 'hidden', border: '1px solid var(--border-default)' }}>
                <img
                  src={report.photoUrl}
                  alt="Evidencia inicial"
                  style={{ width: '100%', height: '200px', objectFit: 'cover', display: 'block' }}
                />
                <div style={{ padding: '6px 10px', fontSize: '0.72rem', color: 'var(--text-secondary)', background: 'var(--bg-canvas)' }}>
                  Evidencia ciudadana
                </div>
              </div>
              {report.resolutionPhotoUrl && (
                <div style={{ borderRadius: 'var(--radius-sm)', overflow: 'hidden', border: '1px solid var(--border-default)' }}>
                  <img
                    src={report.resolutionPhotoUrl}
                    alt="Evidencia de resolución"
                    style={{ width: '100%', height: '200px', objectFit: 'cover', display: 'block' }}
                  />
                  <div style={{ padding: '6px 10px', fontSize: '0.72rem', color: 'var(--status-success)', background: 'var(--bg-canvas)', fontWeight: 600 }}>
                    Evidencia de resolución
                  </div>
                </div>
              )}
            </div>

            {/* Description */}
            <div style={{ padding: '14px', background: 'var(--bg-canvas)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-default)' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '6px' }}>
                Descripción del reporte
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-main)', lineHeight: 1.55 }}>
                {report.description || 'Sin descripción adicional.'}
              </p>
            </div>

            {/* Location & Citizen */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                <MapPin size={15} style={{ marginTop: '2px', flexShrink: 0, color: 'var(--brand-petrol)' }} />
                <div>
                  <div style={{ color: 'var(--text-main)', fontWeight: 500 }}>{report.address}</div>
                  <div style={{ fontSize: '0.75rem' }}>
                    {report.neighborhood} · ({Number(report.latitude).toFixed(5)}, {Number(report.longitude).toFixed(5)})
                  </div>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${report.latitude},${report.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: 'var(--accent-blue)', fontSize: '0.75rem', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: '4px', marginTop: '4px', textDecoration: 'none' }}
                  >
                    Abrir ubicación en Google Maps <ExternalLink size={12} />
                  </a>
                </div>
              </div>

              <div style={{ padding: '12px', background: 'var(--bg-canvas)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-default)', display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <div style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                  Reportado por
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap', color: 'var(--text-main)' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: 600 }}>
                    <User size={14} color="var(--brand-petrol)" /> {report.citizenName || 'Ciudadano'}
                  </span>
                  {report.citizenEmail && (
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                      {report.citizenEmail}
                    </span>
                  )}
                  {report.citizenPhone && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                      <Phone size={13} /> {report.citizenPhone}
                    </span>
                  )}
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    <ThumbsUp size={13} /> {report.upvotesCount || 1} apoyos
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Administrative Actions & History */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Department */}
            <div style={{ padding: '14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-default)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '6px' }}>
                <Building2 size={13} /> Dependencia responsable
              </div>
              <div style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--text-main)' }}>
                {category.department}
              </div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Calendar size={12} /> Registrado el {new Date(report.createdAt).toLocaleString('es-MX')}
              </div>
            </div>

            {/* Assign Crew */}
            <form
              onSubmit={handleAssignSubmit}
              style={{ padding: '14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-default)', display: 'flex', flexDirection: 'column', gap: '10px' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                <HardHat size={13} /> Cuadrilla asignada
              </div>
              <select
                className="uf-select"
                value={selectedCrewId}
                onChange={(e) => setSelectedCrewId(e.target.value)}
                style={{ width: '100%' }}
              >
                <option value="">Sin cuadrilla asignada</option>
                {crews.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} — {c.leadTechnician}
                  </option>
                ))}
              </select>
              <button type="submit" className="btn btn-primary btn-sm">
                Guardar asignación
              </button>
            </form>

            {/* Change Status */}
            <div style={{ padding: '14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-default)' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '10px' }}>
                Actualizar estado administrativo
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {STATUSES.map((s) => {
                  const isCurrent = report.status === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => onStatusChange(report.id, s.id)}
                      className={isCurrent ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* History Timeline */}
            <div style={{ padding: '14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-default)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '10px' }}>
                <Clock size={13} /> Historial de seguimiento
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {(report.history || []).map((h, i) => (
                  <div
                    key={i}
                    style={{
                      paddingLeft: '12px',
                      borderLeft: '2px solid var(--border-strong)',
                      fontSize: '0.78rem'
                    }}
                  >
                    <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>
                      {STATUSES.find(s => s.id === h.status)?.label || h.status}
                    </div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{h.note}</div>
                    <div style={{ color: 'var(--text-dim)', fontSize: '0.7rem', marginTop: '2px' }}>
                      {new Date(h.date).toLocaleString('es-MX')}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
