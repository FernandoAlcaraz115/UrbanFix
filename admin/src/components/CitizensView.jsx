import React from 'react';
import { User, Mail, Phone, FileText, ThumbsUp } from 'lucide-react';

export default function CitizensView({ reports = [], registeredUsers = [] }) {
  const citizenMap = {};

  // 1. Incluir todos los ciudadanos registrados en /api/users
  registeredUsers.forEach((u) => {
    const key = (u.email || u.fullName || u.id).toLowerCase();
    citizenMap[key] = {
      name: u.fullName,
      email: u.email || '—',
      phone: u.phone || 'No proporcionado',
      reportsCount: 0,
      upvotesTotal: 0,
      lastDate: u.createdAt
    };
  });

  // 2. Sumar actividad real de los reportes enviados
  reports.forEach((r) => {
    const key = (r.citizenEmail || r.citizenName || 'ciudadano').toLowerCase();
    if (!citizenMap[key]) {
      citizenMap[key] = {
        name: r.citizenName || 'Ciudadano',
        email: r.citizenEmail || '—',
        phone: r.citizenPhone || 'No proporcionado',
        reportsCount: 0,
        upvotesTotal: 0,
        lastDate: r.createdAt
      };
    }
    citizenMap[key].reportsCount += 1;
    citizenMap[key].upvotesTotal += r.upvotesCount || 1;
    if (new Date(r.createdAt) > new Date(citizenMap[key].lastDate)) {
      citizenMap[key].lastDate = r.createdAt;
    }
  });

  const citizens = Object.values(citizenMap).sort((a, b) => b.reportsCount - a.reportsCount);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div>
        <h1 style={{ fontSize: '1.3rem', fontWeight: 700 }}>Ciudadanos registrados</h1>
        <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
          Directorio de ciudadanos autenticados en UrbanFix · Civic Technology y su actividad de reportes en Morelia.
        </p>
      </div>

      <div className="uf-card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.83rem' }}>
            <thead>
              <tr style={{ background: 'var(--bg-canvas)', borderBottom: '1px solid var(--border-default)' }}>
                {['Ciudadano', 'Correo electrónico', 'Teléfono', 'Reportes enviados', 'Apoyos recibidos', 'Última actividad'].map((h) => (
                  <th
                    key={h}
                    style={{
                      padding: '10px 16px',
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      color: 'var(--text-secondary)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em'
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {citizens.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: '32px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    Aún no hay ciudadanos registrados. Cuando alguien cree su cuenta en la app móvil aparecerá aquí.
                  </td>
                </tr>
              ) : (
                citizens.map((c) => (
                  <tr key={`${c.name}-${c.email}`} style={{ borderBottom: '1px solid var(--border-default)' }}>
                    <td style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--text-main)' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                        <User size={15} color="var(--brand-petrol)" />
                        {c.name}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--text-secondary)' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                        <Mail size={13} /> {c.email}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--text-secondary)' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                        <Phone size={13} /> {c.phone}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: 600 }}>
                        <FileText size={13} color="var(--accent-blue)" /> {c.reportsCount}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: 'var(--text-secondary)' }}>
                        <ThumbsUp size={13} /> {c.upvotesTotal}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--text-secondary)' }}>
                      {new Date(c.lastDate).toLocaleDateString('es-MX')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
