import React, { useState, useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents, ZoomControl } from 'react-leaflet';
import L from 'leaflet';
import {
  MapPin,
  Clock,
  ThumbsUp,
  Layers,
  Compass,
  ExternalLink,
  Eye,
  X
} from 'lucide-react';

const STATUS_LABELS = {
  pending: 'Recibido',
  in_review: 'Validado',
  assigned: 'Asignado',
  in_progress: 'En atención',
  resolved: 'Resuelto'
};

function createCategoryPin(categoryColor, isCritical) {
  const ring = isCritical
    ? `<div style="position:absolute;inset:-4px;border-radius:50%;border:2px solid #D64D4D;opacity:0.65;"></div>`
    : '';
  return L.divIcon({
    className: 'uf-map-marker',
    html: `
      <div style="position:relative;width:24px;height:24px;">
        ${ring}
        <div style="
          width:24px;height:24px;border-radius:50%;
          background:${categoryColor};
          border:2.5px solid #FFFFFF;
          box-shadow:0 2px 6px rgba(32,41,35,0.32);
          display:flex;align-items:center;justify-content:center;
        ">
          <div style="width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,0.92);"></div>
        </div>
      </div>
    `,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -14]
  });
}

function createClusterPin(count) {
  const size = count >= 10 ? 38 : 34;
  return L.divIcon({
    className: 'uf-cluster-marker',
    html: `
      <div style="
        width:${size}px;height:${size}px;border-radius:50%;
        background:#253B36;color:#FFFFFF;
        border:2.5px solid #FFFFFF;
        box-shadow:0 3px 10px rgba(32,41,35,0.35);
        display:flex;align-items:center;justify-content:center;
        font-family:Inter,sans-serif;font-size:12px;font-weight:700;
      ">${count}</div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2]
  });
}

function MapController({ centerTrigger, defaultCenter, focusedIncident, onZoomChange, zoomTarget }) {
  const map = useMap();

  useMapEvents({
    zoomend: () => onZoomChange(map.getZoom())
  });

  useEffect(() => {
    const t1 = setTimeout(() => map.invalidateSize(), 150);
    const t2 = setTimeout(() => map.invalidateSize(), 450);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [map]);

  useEffect(() => {
    if (focusedIncident?.latitude && focusedIncident?.longitude) {
      map.flyTo([focusedIncident.latitude, focusedIncident.longitude], 16, { duration: 1.0 });
    }
  }, [focusedIncident, map]);

  useEffect(() => {
    if (zoomTarget) {
      map.flyTo([zoomTarget.lat, zoomTarget.lon], Math.min(map.getZoom() + 2, 17), { duration: 0.7 });
    }
  }, [zoomTarget, map]);

  useEffect(() => {
    if (centerTrigger > 0) {
      map.flyTo(defaultCenter, 13, { duration: 1.0 });
    }
  }, [centerTrigger, defaultCenter, map]);

  return null;
}

export default function IncidentsMap({
  reports = [],
  categories = [],
  onSelectIncident,
  statusFilter = 'all',
  setStatusFilter,
  focusedIncident,
  compactHeight
}) {
  const [mapStyle, setMapStyle] = useState('light'); // 'light' | 'streets' | 'satellite'
  const [centerTrigger, setCenterTrigger] = useState(0);
  const [zoom, setZoom] = useState(13);
  const [zoomTarget, setZoomTarget] = useState(null);
  const [previewIncident, setPreviewIncident] = useState(null);

  const moreliaCenter = [19.7024, -101.1923];

  const getCategory = (catId) =>
    categories.find(c => c.id === catId) || { color: '#253B36', name: 'General', slug: 'general', department: 'Ayuntamiento de Morelia' };

  // Agrupación espacial ligera de marcadores cercanos según nivel de zoom
  const clusteredItems = useMemo(() => {
    const valid = reports.filter(r => r.latitude && r.longitude);
    if (zoom >= 15) {
      return valid.map(r => ({ type: 'single', report: r }));
    }

    // Distancia en grados según zoom (a menor zoom, mayor radio de agrupación)
    const threshold = zoom <= 12 ? 0.018 : zoom === 13 ? 0.009 : 0.004;
    const used = new Set();
    const result = [];

    for (let i = 0; i < valid.length; i++) {
      if (used.has(i)) continue;
      const base = valid[i];
      const group = [base];
      used.add(i);

      for (let j = i + 1; j < valid.length; j++) {
        if (used.has(j)) continue;
        const other = valid[j];
        const dLat = Math.abs(base.latitude - other.latitude);
        const dLon = Math.abs(base.longitude - other.longitude);
        if (dLat <= threshold && dLon <= threshold) {
          group.push(other);
          used.add(j);
        }
      }

      if (group.length === 1) {
        result.push({ type: 'single', report: base });
      } else {
        const avgLat = group.reduce((s, r) => s + r.latitude, 0) / group.length;
        const avgLon = group.reduce((s, r) => s + r.longitude, 0) / group.length;
        result.push({ type: 'cluster', lat: avgLat, lon: avgLon, reports: group });
      }
    }
    return result;
  }, [reports, zoom]);

  const statusTabs = [
    { id: 'all', label: 'Todos' },
    { id: 'pending', label: 'Recibidos' },
    { id: 'assigned', label: 'Asignados' },
    { id: 'in_progress', label: 'En atención' },
    { id: 'resolved', label: 'Resueltos' }
  ];

  const styleOptions = [
    { id: 'light', label: 'Claro' },
    { id: 'streets', label: 'Calles' },
    { id: 'satellite', label: 'Satélite' }
  ];

  return (
    <div className="uf-card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      {/* Clean Integrated Toolbar */}
      <div
        style={{
          padding: '12px 16px',
          borderBottom: '1px solid var(--border-default)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px',
          background: 'var(--bg-surface)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
          {statusTabs.map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter && setStatusFilter(tab.id)}
                style={{
                  padding: '5px 11px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid',
                  borderColor: active ? 'var(--brand-petrol)' : 'transparent',
                  background: active ? 'var(--brand-petrol)' : 'transparent',
                  color: active ? '#FFFFFF' : 'var(--text-secondary)',
                  fontSize: '0.77rem',
                  fontWeight: active ? 600 : 500,
                  cursor: 'pointer',
                  transition: 'all 140ms ease'
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              background: 'var(--bg-canvas)',
              border: '1px solid var(--border-default)',
              borderRadius: 'var(--radius-sm)',
              padding: '2px'
            }}
          >
            {styleOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMapStyle(opt.id)}
                style={{
                  padding: '4px 9px',
                  border: 'none',
                  borderRadius: '4px',
                  background: mapStyle === opt.id ? 'var(--bg-surface)' : 'transparent',
                  color: mapStyle === opt.id ? 'var(--text-main)' : 'var(--text-secondary)',
                  fontSize: '0.74rem',
                  fontWeight: mapStyle === opt.id ? 600 : 400,
                  cursor: 'pointer',
                  boxShadow: mapStyle === opt.id ? 'var(--shadow-xs)' : 'none'
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setCenterTrigger(c => c + 1)}
          >
            <Compass size={13} /> Morelia
          </button>
        </div>
      </div>

      {/* Map Viewport */}
      <div style={{ position: 'relative', height: compactHeight || 'calc(100vh - 220px)', minHeight: '420px', width: '100%' }}>
        <MapContainer
          center={moreliaCenter}
          zoom={13}
          zoomControl={false}
          style={{ width: '100%', height: '100%', zIndex: 1 }}
        >
          <ZoomControl position="bottomright" />
          <MapController
            centerTrigger={centerTrigger}
            defaultCenter={moreliaCenter}
            focusedIncident={focusedIncident}
            onZoomChange={setZoom}
            zoomTarget={zoomTarget}
          />

          {mapStyle === 'light' && (
            <>
              <TileLayer
                attribution='Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ'
                url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}"
                maxZoom={16}
              />
              <TileLayer
                url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}"
                maxZoom={16}
              />
            </>
          )}

          {mapStyle === 'streets' && (
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
              maxZoom={19}
            />
          )}

          {mapStyle === 'satellite' && (
            <>
              <TileLayer
                attribution='Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics'
                url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                maxZoom={18}
              />
              <TileLayer
                url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"
                maxZoom={18}
              />
            </>
          )}

          {clusteredItems.map((item, idx) => {
            if (item.type === 'cluster') {
              return (
                <Marker
                  key={`cluster-${idx}-${item.reports.length}`}
                  position={[item.lat, item.lon]}
                  icon={createClusterPin(item.reports.length)}
                  eventHandlers={{
                    click: () => setZoomTarget({ lat: item.lat, lon: item.lon, ts: Date.now() })
                  }}
                />
              );
            }

            const rep = item.report;
            const cat = getCategory(rep.categoryId);
            const isCrit = rep.priority === 'critical' && rep.status !== 'resolved';

            return (
              <Marker
                key={rep.id}
                position={[rep.latitude, rep.longitude]}
                icon={createCategoryPin(cat.color, isCrit)}
                eventHandlers={{
                  click: () => setPreviewIncident(rep)
                }}
              >
                <Popup maxWidth={260}>
                  <div style={{ padding: '4px 2px', fontFamily: 'var(--font-main)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '4px' }}>
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: cat.color }}>
                        {rep.ticketNumber}
                      </span>
                      <span className={`badge badge-${rep.status}`}>
                        {STATUS_LABELS[rep.status] || rep.status}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '4px' }}>
                      {rep.title}
                    </div>
                    <div style={{ fontSize: '0.73rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                      {rep.address}
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      style={{ width: '100%' }}
                      onClick={() => onSelectIncident && onSelectIncident(rep)}
                    >
                      <Eye size={13} /> Abrir expediente
                    </button>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>

        {/* Compact Legend (Bottom-Left) */}
        <div
          style={{
            position: 'absolute',
            bottom: '14px',
            left: '14px',
            zIndex: 400,
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-default)',
            borderRadius: 'var(--radius-sm)',
            padding: '8px 12px',
            boxShadow: 'var(--shadow-sm)',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '10px',
            maxWidth: '420px'
          }}
        >
          {categories.map((cat) => (
            <span
              key={cat.id}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '0.71rem',
                color: 'var(--text-secondary)',
                fontWeight: 500
              }}
            >
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: cat.color }} />
              {cat.name.split('/')[0].trim()}
            </span>
          ))}
        </div>

        {/* Selected Incident Quick Side Panel */}
        {previewIncident && (
          <div
            style={{
              position: 'absolute',
              top: '14px',
              right: '14px',
              width: '300px',
              zIndex: 450,
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-default)',
              borderRadius: 'var(--radius-md)',
              boxShadow: 'var(--shadow-md)',
              overflow: 'hidden'
            }}
          >
            {previewIncident.photoUrl && (
              <div style={{ height: '120px', position: 'relative', background: 'var(--bg-subtle)' }}>
                <img
                  src={previewIncident.photoUrl}
                  alt={previewIncident.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <button
                  type="button"
                  onClick={() => setPreviewIncident(null)}
                  aria-label="Cerrar panel"
                  style={{
                    position: 'absolute',
                    top: '8px',
                    right: '8px',
                    width: '26px',
                    height: '26px',
                    borderRadius: '50%',
                    border: '1px solid var(--border-default)',
                    background: 'var(--bg-surface)',
                    color: 'var(--text-main)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer'
                  }}
                >
                  <X size={14} />
                </button>
              </div>
            )}
            <div style={{ padding: '12px 14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--brand-petrol)' }}>
                  {previewIncident.ticketNumber}
                </span>
                <span className={`badge badge-${previewIncident.status}`}>
                  {STATUS_LABELS[previewIncident.status] || previewIncident.status}
                </span>
              </div>
              <div style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '6px' }}>
                {previewIncident.title}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.74rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <MapPin size={12} /> {previewIncident.address}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <Clock size={12} /> {new Date(previewIncident.createdAt).toLocaleDateString('es-MX')}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <ThumbsUp size={12} /> {previewIncident.upvotesCount || 1} apoyos
                  </span>
                </span>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  style={{ flex: 1 }}
                  onClick={() => onSelectIncident && onSelectIncident(previewIncident)}
                >
                  Ver detalle
                </button>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${previewIncident.latitude},${previewIncident.longitude}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary btn-sm"
                  title="Abrir en Google Maps"
                  style={{ textDecoration: 'none' }}
                >
                  <ExternalLink size={13} />
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
