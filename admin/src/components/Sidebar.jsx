import React from 'react';
import {
  LayoutDashboard,
  Map,
  ClipboardList,
  Columns3,
  HardHat,
  Building2,
  BarChart3,
  Users,
  Settings,
  X
} from 'lucide-react';

export default function Sidebar({
  currentTab,
  setCurrentTab,
  categories = [],
  selectedCategory,
  setSelectedCategory,
  reports = [],
  isOpen = false,
  onClose
}) {
  const activeCount = reports.filter(r => r.status !== 'resolved').length;

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'map', label: 'Mapa operativo', icon: Map, badge: activeCount },
    { id: 'table', label: 'Incidencias', icon: ClipboardList, badge: reports.length },
    { id: 'kanban', label: 'Tablero de despacho', icon: Columns3 },
    { id: 'crews', label: 'Cuadrillas de campo', icon: HardHat },
    { id: 'departments', label: 'Dependencias municipales', icon: Building2 },
    { id: 'stats', label: 'Métricas y analíticas', icon: BarChart3 },
    { id: 'citizens', label: 'Ciudadanos', icon: Users },
    { id: 'settings', label: 'Configuración', icon: Settings }
  ];

  const handleSelectTab = (id) => {
    setCurrentTab(id);
    if (onClose) onClose();
  };

  return (
    <aside className={`uf-sidebar ${isOpen ? 'is-open' : ''}`} aria-label="Menú principal">
      <div
        style={{
          padding: '16px 12px 12px 12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '2px',
          overflowY: 'auto',
          flex: 1
        }}
      >
        {/* Main Navigation */}
        <div
          style={{
            fontSize: '0.68rem',
            fontWeight: 600,
            color: 'var(--text-dim)',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            padding: '0 10px 8px 10px'
          }}
        >
          Gestión Municipal
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                id={`nav-tab-${item.id}`}
                onClick={() => handleSelectTab(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 10px',
                  borderRadius: 'var(--radius-sm)',
                  border: 'none',
                  background: isActive ? 'var(--brand-petrol-soft)' : 'transparent',
                  color: isActive ? 'var(--brand-petrol)' : 'var(--text-secondary)',
                  fontWeight: isActive ? 600 : 500,
                  fontSize: '0.83rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'background-color 140ms ease, color 140ms ease',
                  width: '100%'
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '9px', minWidth: 0 }}>
                  <Icon size={16} strokeWidth={isActive ? 2.2 : 1.8} />
                  <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {item.label}
                  </span>
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    style={{
                      fontSize: '0.7rem',
                      fontWeight: 600,
                      padding: '1px 7px',
                      borderRadius: 'var(--radius-full)',
                      background: isActive ? 'var(--brand-petrol)' : 'var(--bg-subtle)',
                      color: isActive ? '#FFFFFF' : 'var(--text-secondary)'
                    }}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Category Filter */}
        <div
          style={{
            marginTop: '20px',
            paddingTop: '16px',
            borderTop: '1px solid var(--border-default)'
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0 10px 8px 10px'
            }}
          >
            <span
              style={{
                fontSize: '0.68rem',
                fontWeight: 600,
                color: 'var(--text-dim)',
                textTransform: 'uppercase',
                letterSpacing: '0.06em'
              }}
            >
              Filtrar por categoría
            </span>
            {selectedCategory && (
              <button
                type="button"
                onClick={() => setSelectedCategory(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--accent-blue)',
                  fontSize: '0.72rem',
                  fontWeight: 500,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '2px'
                }}
              >
                <X size={12} /> Limpiar
              </button>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              const count = reports.filter(r => r.categoryId === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(isSelected ? null : cat.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '6px 10px',
                    borderRadius: 'var(--radius-sm)',
                    border: 'none',
                    background: isSelected ? 'var(--bg-subtle)' : 'transparent',
                    color: isSelected ? 'var(--text-main)' : 'var(--text-secondary)',
                    fontWeight: isSelected ? 600 : 400,
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    textAlign: 'left',
                    width: '100%'
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                    <span
                      style={{
                        width: '7px',
                        height: '7px',
                        borderRadius: '50%',
                        backgroundColor: cat.color,
                        flexShrink: 0
                      }}
                    />
                    <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {cat.name.split('/')[0].trim()}
                    </span>
                  </span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>{count}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Institutional Footer */}
      <div
        style={{
          padding: '12px 16px',
          borderTop: '1px solid var(--border-default)',
          fontSize: '0.72rem',
          color: 'var(--text-secondary)',
          background: 'var(--bg-canvas)'
        }}
      >
        <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>UrbanFix · Civic Technology</div>
        <div>Morelia, Michoacán · v1.2</div>
      </div>
    </aside>
  );
}
