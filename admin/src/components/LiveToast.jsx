import React, { useEffect } from 'react';
import { MapPin, X, ArrowRight } from 'lucide-react';

export default function LiveToast({ toast, onDismiss, onViewReport }) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => onDismiss(), 8000);
    return () => clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;
  const { report } = toast;

  return (
    <div
      className="uf-card"
      style={{
        position: 'fixed',
        top: '74px',
        right: '20px',
        zIndex: 900,
        width: '350px',
        maxWidth: 'calc(100vw - 32px)',
        padding: '14px 16px',
        boxShadow: 'var(--shadow-md)',
        borderLeft: '3px solid var(--brand-petrol)',
        animation: 'slideInRight 0.25s ease-out'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
          <span className="status-dot" />
          <span style={{ fontSize: '0.73rem', fontWeight: 600, color: 'var(--brand-petrol)' }}>
            Nuevo reporte recibido
          </span>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
            · {report?.ticketNumber}
          </span>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={onDismiss}
          style={{ padding: '2px' }}
          aria-label="Cerrar notificación"
        >
          <X size={15} />
        </button>
      </div>

      <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '4px' }}>
        {report?.title}
      </div>
      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '10px' }}>
        <MapPin size={12} /> {report?.address || 'Morelia, Michoacán'}
      </div>

      <button
        type="button"
        className="btn btn-primary btn-sm"
        style={{ width: '100%' }}
        onClick={() => {
          onViewReport(report);
          onDismiss();
        }}
      >
        <span>Ubicar en el mapa</span>
        <ArrowRight size={13} />
      </button>
    </div>
  );
}
