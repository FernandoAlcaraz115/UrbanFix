import React from 'react';
import { User, Phone, FileText, ThumbsUp } from 'lucide-react';

export default function CitizensView({ reports = [] }) {
  // Agrupar ciudadanos reales presentes en los reportes registrados
  const citizenMap = {};
  reports.forEach((r) => {
    const name = r.citizenName || 'Ciudadano';
    if (!citizenMap[name]) {
      citizenMap[name] = {
        name,
        phone: r.citizenPhone || 'No proporcionado',
        reportsCount: 0,
        upvotesTotal: 0,
        lastReportDate: r.createdAt
      };
    }
    citizenMap[name].reportsCount += 1;
    citizenMap[name].upvotesTotal += r.upvotesCount || 1;
    if (new Date(r.createdAt) > new Date(citizenMap[name].lastReportDate)) {
      citizenMap[name].lastReportDate = r.createdAt;
    }
  });

  const citizens = Object.values(citizenMap).sort((a, b) => b.reportsCount - a.reportsCount);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div>
        <h1 style={{ fontSize: '1.3rem', fontWeight: 700 }}>Participación ciudadana</h1>
        <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
          Ciudadanos de Morelia con reportes activos registrados en la plataforma.
        </p>
      </div>

      <div className="uf-card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.83rem' }}>
            <thead>
              <tr style={{ background: 'var(--bg-canvas)', borderBottom: '1px solid var(--border-default)' }}>
                {['Ciudadano', 'Contacto', 'Reportes enviados', 'Apoyos recibidos', 'Última actividad'].map((h) => (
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
              {citizens.map((c) => (
                <tr key={c.name} style={{ borderBottom: '1px solid var(--border-default)' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--text-main)' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                      <User size={15} color="var(--brand-petrol)" />
                      {c.name}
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
                    {new Date(c.lastReportDate).toLocaleDateString('es-MX')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
