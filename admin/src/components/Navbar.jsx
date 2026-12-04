import React from 'react';
import {
  Landmark,
  Search,
  Menu,
  Sun,
  Moon,
  AlertCircle
} from 'lucide-react';

export default function Navbar({
  searchQuery,
  setSearchQuery,
  criticalCount = 0,
  isLiveConnected = false,
  theme = 'light',
  onToggleTheme,
  onToggleSidebar
}) {
  return (
    <header
      style={{
        height: '60px',
        background: 'var(--bg-surface)',
        borderBottom: '1px solid var(--border-default)',
        padding: '0 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px',
        position: 'sticky',
        top: 0,
        zIndex: 300
      }}
    >
      {/* Brand & Municipal Context */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={onToggleSidebar}
          aria-label="Alternar menú de navegación"
          style={{ padding: '6px' }}
        >
          <Menu size={18} />
        </button>

        <div
          style={{
            width: '34px',
            height: '34px',
            borderRadius: '8px',
            background: 'var(--brand-petrol)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}
        >
          <Landmark size={18} color="#FFFFFF" />
        </div>

        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'nowrap' }}>
            <span
              style={{
                fontSize: '0.95rem',
                fontWeight: 700,
                color: 'var(--text-main)',
                letterSpacing: '-0.02em',
                whiteSpace: 'nowrap'
              }}
            >
              UrbanFix
            </span>
            <span style={{ color: 'var(--border-strong)', fontSize: '0.85rem' }}>·</span>
            <span
              style={{
                fontSize: '0.8rem',
                fontWeight: 500,
                color: 'var(--brand-cantera)',
                whiteSpace: 'nowrap'
              }}
            >
              Civic Technology
            </span>
          </div>
          <div
            style={{
              fontSize: '0.72rem',
              color: 'var(--text-secondary)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}
          >
            Ayuntamiento de Morelia, Michoacán
          </div>
        </div>
      </div>

      {/* Global Search */}
      <div style={{ flex: 1, maxWidth: '420px', position: 'relative' }}>
        <Search
          size={15}
          style={{
            position: 'absolute',
            left: '12px',
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--text-dim)',
            pointerEvents: 'none'
          }}
        />
        <input
          id="global-search-input"
          type="search"
          className="uf-input"
          placeholder="Buscar por folio, calle, colonia o incidencia..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            width: '100%',
            paddingLeft: '36px',
            background: 'var(--bg-canvas)'
          }}
        />
      </div>

      {/* Right Utilities */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
        {/* Transparent Environment Status */}
        <div
          title={
            isLiveConnected
              ? 'Sincronización activa con servidor local de demostración'
              : 'Datos de demostración cargados localmente'
          }
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 10px',
            borderRadius: 'var(--radius-full)',
            border: '1px solid var(--border-default)',
            background: 'var(--bg-canvas)',
            fontSize: '0.74rem',
            color: 'var(--text-secondary)',
            fontWeight: 500
          }}
        >
          <span
            className="status-dot"
            style={{
              backgroundColor: isLiveConnected ? 'var(--status-success)' : 'var(--status-warning)'
            }}
          />
          <span>{isLiveConnected ? 'Entorno demostrativo · En línea' : 'Entorno demostrativo'}</span>
        </div>

        {/* Critical Counter */}
        {criticalCount > 0 && (
          <span className="badge badge-critical" title="Incidencias activas con prioridad crítica">
            <AlertCircle size={12} />
            {criticalCount} críticas
          </span>
        )}

        {/* Light / Dark Toggle */}
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onToggleTheme}
          title={theme === 'light' ? 'Cambiar a tema oscuro' : 'Cambiar a tema claro'}
          aria-label="Cambiar tema visual"
          style={{ padding: '6px 8px' }}
        >
          {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
        </button>

        {/* Admin User Profile */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '9px',
            paddingLeft: '12px',
            borderLeft: '1px solid var(--border-default)'
          }}
        >
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: 'var(--brand-petrol-soft)',
              color: 'var(--brand-petrol)',
              border: '1px solid var(--border-default)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.76rem',
              fontWeight: 700
            }}
          >
            AM
          </div>
          <div style={{ lineHeight: 1.25 }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-main)' }}>
              Supervisión Municipal
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
              Morelia, Mich.
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
