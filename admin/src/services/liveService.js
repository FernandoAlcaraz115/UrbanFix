const API_BASE = 'http://localhost:3001/api';

// Generador de tono discreto con Web Audio API
export function playChime() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();

    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(587.33, ctx.currentTime);
    gain1.gain.setValueAtTime(0.12, ctx.currentTime);
    gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start();
    osc1.stop(ctx.currentTime + 0.3);

    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(880.00, ctx.currentTime + 0.1);
    gain2.gain.setValueAtTime(0.1, ctx.currentTime + 0.1);
    gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(ctx.currentTime + 0.1);
    osc2.stop(ctx.currentTime + 0.45);
  } catch (_) {}
}

// Cargar reportes reales desde el servidor (acepta lista vacía [])
export async function fetchLiveReports() {
  try {
    const res = await fetch(`${API_BASE}/reports`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.warn('[UrbanFix Live] Servidor local no disponible:', err.message);
    return [];
  }
}

// Cargar ciudadanos registrados
export async function fetchRegisteredUsers() {
  try {
    const res = await fetch(`${API_BASE}/users`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch (_) {
    return [];
  }
}

// Obtener información de red del servidor (IPs LAN para conectar el celular)
export async function fetchServerInfo() {
  try {
    const res = await fetch(`${API_BASE}/server-info`);
    if (!res.ok) return null;
    return await res.json();
  } catch (_) {
    return null;
  }
}

// Suscripción al stream Server-Sent Events (SSE)
export function subscribeToLiveEvents(onEvent) {
  try {
    const eventSource = new EventSource(`${API_BASE}/events`);

    eventSource.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        onEvent(payload);
      } catch (err) {
        console.error('[UrbanFix SSE] Error parseando evento:', err);
      }
    };

    eventSource.onerror = () => {
      onEvent({ type: 'DISCONNECTED' });
    };

    return () => {
      eventSource.close();
    };
  } catch (err) {
    console.warn('[UrbanFix SSE] No se pudo inicializar EventSource:', err);
    return () => {};
  }
}

// Actualizar estado o cuadrilla en el servidor
export async function updateReportOnServer(reportId, updateData) {
  try {
    const res = await fetch(`${API_BASE}/reports/${reportId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updateData)
    });
    return await res.json();
  } catch (err) {
    console.warn('[UrbanFix Live] No se pudo sincronizar estado:', err.message);
  }
}
