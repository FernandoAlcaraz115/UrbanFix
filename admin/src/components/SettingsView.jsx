import React from 'react';
import { Sun, Moon, Server, Database, Info, Wifi } from 'lucide-react';

export default function SettingsView({
  theme = 'light',
  onToggleTheme,
  isLiveConnected = false,
  isSupabaseConfigured = false,
  serverInfo = null
}) {
  const lanIps = serverInfo?.lanIps || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', maxWidth: '820px' }}>
      <div>
        <h1 style={{ fontSize: '1.3rem', fontWeight: 700 }}>Configuración</h1>
        <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
          Preferencias de interfaz y estado técnico de la plataforma UrbanFix · Civic Technology.
        </p>
      </div>

      {/* Appearance */}
      <div className="uf-card" style={{ padding: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
        <div>
          <h3 style={{ fontSize: '0.92rem', fontWeight: 600 }}>Apariencia de la interfaz</h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
            Tema claro institucional predeterminado (Marfil y Verde petróleo) con opción de tema oscuro.
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={onToggleTheme}>
          {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
          <span>{theme === 'light' ? 'Activar tema oscuro' : 'Activar tema claro'}</span>
        </button>
      </div>

      {/* LAN IP Connection Card for Mobile App */}
      <div className="uf-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Wifi size={17} color="var(--brand-petrol)" />
          <h3 style={{ fontSize: '0.92rem', fontWeight: 600 }}>Dirección para conectar la App Móvil por Wi-Fi</h3>
        </div>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          En tu celular Android (conectado al mismo Wi-Fi que esta PC), ingresa alguna de estas direcciones en el botón de servidor:
        </p>
        {lanIps.length > 0 ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {lanIps.map((ip) => (
              <code
                key={ip.address}
                style={{
                  padding: '6px 12px',
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-default)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  color: 'var(--brand-petrol)'
                }}
              >
                {ip.address}:{serverInfo?.port || 3001}
              </code>
            ))}
          </div>
        ) : (
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            Inicia el servidor local (`iniciar.bat`) para detectar las direcciones IP de tu red.
          </div>
        )}
      </div>

      {/* System Status */}
      <div className="uf-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <h3 style={{ fontSize: '0.92rem', fontWeight: 600 }}>Estado de servicios y entorno</h3>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid var(--border-default)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Server size={17} color="var(--brand-petrol)" />
            <div>
              <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>Servidor local de sincronización (SSE / REST)</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>http://localhost:3001/api</div>
            </div>
          </div>
          <span className={`badge ${isLiveConnected ? 'badge-resolved' : 'badge-pending'}`}>
            {isLiveConnected ? 'Conectado' : 'Sin conexión'}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid var(--border-default)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Database size={17} color="var(--brand-petrol)" />
            <div>
              <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>Base de datos Supabase (PostGIS)</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Configurada mediante variables de entorno VITE_SUPABASE_*</div>
            </div>
          </div>
          <span className={`badge ${isSupabaseConfigured ? 'badge-resolved' : 'badge-low'}`}>
            {isSupabaseConfigured ? 'Configurada' : 'Pendiente de configurar'}
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '10px',
            padding: '12px',
            background: 'var(--bg-canvas)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-default)',
            fontSize: '0.78rem',
            color: 'var(--text-secondary)'
          }}
        >
          <Info size={16} color="var(--brand-cantera)" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            Esta instancia opera como un <strong>entorno demostrativo</strong> para el Ayuntamiento de Morelia, Michoacán. Las integraciones oficiales con dependencias municipales externas aún no se encuentran vinculadas en producción.
          </div>
        </div>
      </div>
    </div>
  );
}
