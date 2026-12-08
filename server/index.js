import http from 'http';
import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPORTS_FILE = path.join(__dirname, 'reports_data.json');
const USERS_FILE = path.join(__dirname, 'users_data.json');

const PORT = process.env.PORT || 3001;

let reports = [];
let users = [];

function loadJsonFile(filePath, fallback = []) {
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf-8');
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : fallback;
    }
  } catch (err) {
    console.warn(`[UrbanFix Server] No se pudo leer ${path.basename(filePath)}:`, err.message);
  }
  return fallback;
}

function saveJsonFile(filePath, data) {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error(`[UrbanFix Server] Error guardando ${path.basename(filePath)}:`, err.message);
  }
}

function loadData() {
  reports = loadJsonFile(REPORTS_FILE, []);
  users = loadJsonFile(USERS_FILE, []);
  saveJsonFile(REPORTS_FILE, reports);
  saveJsonFile(USERS_FILE, users);
  console.log(`[UrbanFix Server] Cargados ${reports.length} reportes y ${users.length} ciudadanos registrados.`);
}

// Utilidades de cifrado seguro para contraseñas (scrypt nativo de Node)
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function sanitizeUser(u) {
  return {
    id: u.id,
    fullName: u.fullName,
    email: u.email,
    phone: u.phone || '',
    neighborhood: u.neighborhood || 'Morelia, Michoacán',
    createdAt: u.createdAt
  };
}

function getLocalLanIps() {
  const nets = os.networkInterfaces();
  const ips = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal && !net.address.startsWith('169.254.')) {
        ips.push({ interface: name, address: net.address });
      }
    }
  }
  return ips;
}

// Suscriptores de Server-Sent Events (SSE)
const sseClients = new Set();

function broadcastEvent(eventType, payload) {
  const data = JSON.stringify({ type: eventType, data: payload, timestamp: new Date().toISOString() });
  for (const client of sseClients) {
    try {
      client.write(`data: ${data}\n\n`);
    } catch (_) {
      sseClients.delete(client);
    }
  }
}

// Cálculo Haversine de distancia entre coordenadas (metros)
function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = (x) => (x * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => resolve(body));
    req.on('error', reject);
  });
}

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;

  // 1. Salud e información del servidor (incluye IPs LAN)
  if (req.method === 'GET' && (pathname === '/' || pathname === '/health' || pathname === '/api/server-info')) {
    return sendJson(res, 200, {
      status: 'online',
      service: 'UrbanFix · Civic Technology Live Server (Morelia)',
      port: Number(PORT),
      lanIps: getLocalLanIps(),
      connectedClients: sseClients.size,
      totalReports: reports.length,
      totalUsers: users.length,
      time: new Date().toISOString()
    });
  }

  // 2. Canal SSE en vivo
  if (req.method === 'GET' && pathname === '/api/events') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*'
    });
    res.write(`data: ${JSON.stringify({ type: 'CONNECTED', message: 'Conectado a UrbanFix · Civic Technology' })}\n\n`);
    sseClients.add(res);
    req.on('close', () => sseClients.delete(res));
    return;
  }

  // 3. Registro de ciudadano
  if (req.method === 'POST' && pathname === '/api/auth/register') {
    try {
      const { fullName, email, phone, neighborhood, password } = JSON.parse(await readBody(req));
      const cleanName = (fullName || '').trim();
      const cleanEmail = (email || '').trim().toLowerCase();
      const cleanPass = String(password || '');

      if (!cleanName || !cleanEmail || cleanPass.length < 4) {
        return sendJson(res, 400, { error: 'Ingresa tu nombre completo, correo válido y una contraseña de al menos 4 caracteres.' });
      }

      if (users.some(u => u.email.toLowerCase() === cleanEmail)) {
        return sendJson(res, 409, { error: 'Ya existe una cuenta registrada con este correo electrónico.' });
      }

      const newUser = {
        id: `usr-${Date.now()}`,
        fullName: cleanName,
        email: cleanEmail,
        phone: (phone || '').trim(),
        neighborhood: (neighborhood || '').trim() || 'Morelia, Michoacán',
        passwordHash: hashPassword(cleanPass),
        createdAt: new Date().toISOString()
      };

      users.unshift(newUser);
      saveJsonFile(USERS_FILE, users);

      const safeUser = sanitizeUser(newUser);
      broadcastEvent('USER_REGISTERED', safeUser);
      return sendJson(res, 201, { user: safeUser });
    } catch (err) {
      return sendJson(res, 400, { error: 'Datos de registro inválidos', details: err.message });
    }
  }

  // 4. Inicio de sesión de ciudadano
  if (req.method === 'POST' && pathname === '/api/auth/login') {
    try {
      const { email, password } = JSON.parse(await readBody(req));
      const cleanEmail = (email || '').trim().toLowerCase();
      const cleanPass = String(password || '');

      const found = users.find(u => u.email.toLowerCase() === cleanEmail);
      if (!found || !verifyPassword(cleanPass, found.passwordHash)) {
        return sendJson(res, 401, { error: 'Correo electrónico o contraseña incorrectos.' });
      }

      return sendJson(res, 200, { user: sanitizeUser(found) });
    } catch (err) {
      return sendJson(res, 400, { error: 'Datos de inicio de sesión inválidos' });
    }
  }

  // 5. Listar ciudadanos registrados (para Panel Admin)
  if (req.method === 'GET' && pathname === '/api/users') {
    return sendJson(res, 200, users.map(sanitizeUser));
  }

  // 6. Obtener lista de reportes
  if (req.method === 'GET' && pathname === '/api/reports') {
    return sendJson(res, 200, reports);
  }

  // 7. Crear nuevo reporte (desde App Móvil o Web)
  if (req.method === 'POST' && pathname === '/api/reports') {
    try {
      const payload = JSON.parse(await readBody(req));
      const num = reports.length + 1;
      const padded = String(num).padStart(4, '0');
      const ticketNumber = payload.ticketNumber || `UF-MOR-${padded}`;
      const newId = payload.id || `rep-${Date.now()}`;

      const newReport = {
        id: newId,
        ticketNumber,
        title: payload.title || 'Incidencia urbana reportada',
        description: payload.description || '',
        categoryId: payload.categoryId || 'cat_otro',
        status: 'pending',
        priority: payload.priority || 'medium',
        latitude: Number(payload.latitude) || 19.7024,
        longitude: Number(payload.longitude) || -101.1923,
        address: payload.address || 'Ubicación en Morelia, Mich.',
        neighborhood: payload.neighborhood || 'Morelia',
        photoUrl: payload.photoUrl || '',
        citizenId: payload.citizenId || null,
        citizenName: payload.citizenName || 'Ciudadano',
        citizenEmail: payload.citizenEmail || '',
        citizenPhone: payload.citizenPhone || '',
        assignedCrewId: null,
        upvotesCount: 1,
        createdAt: new Date().toISOString(),
        history: Array.isArray(payload.history) && payload.history.length > 0
          ? payload.history
          : [{ status: 'pending', date: new Date().toISOString(), note: 'Reporte ciudadano registrado vía UrbanFix' }]
      };

      reports.unshift(newReport);
      saveJsonFile(REPORTS_FILE, reports);

      console.log(`[UrbanFix Server] Nuevo reporte recibido: ${newReport.ticketNumber} por ${newReport.citizenName}`);
      broadcastEvent('REPORT_CREATED', newReport);

      return sendJson(res, 201, newReport);
    } catch (err) {
      return sendJson(res, 400, { error: 'Payload JSON inválido', details: err.message });
    }
  }

  // 8. Apoyar reporte (+1)
  const upvoteMatch = pathname.match(/^\/api\/reports\/([^/]+)\/upvote$/);
  if (req.method === 'POST' && upvoteMatch) {
    const reportId = upvoteMatch[1];
    const report = reports.find(r => r.id === reportId || r.ticketNumber === reportId);
    if (!report) return sendJson(res, 404, { error: 'Reporte no encontrado' });

    report.upvotesCount = (report.upvotesCount || 0) + 1;
    if (!report.history) report.history = [];
    report.history.push({
      status: report.status,
      date: new Date().toISOString(),
      note: 'Apoyo ciudadano (+1) sumado por vecino en la misma zona'
    });

    saveJsonFile(REPORTS_FILE, reports);
    broadcastEvent('REPORT_UPVOTED', report);
    return sendJson(res, 200, report);
  }

  // 9. Actualizar estado o cuadrilla (desde Panel Admin)
  const statusMatch = pathname.match(/^\/api\/reports\/([^/]+)\/status$/);
  if (req.method === 'PATCH' && statusMatch) {
    const reportId = statusMatch[1];
    try {
      const { status, assignedCrewId, note, resolutionPhotoUrl } = JSON.parse(await readBody(req));
      const report = reports.find(r => r.id === reportId || r.ticketNumber === reportId);
      if (!report) return sendJson(res, 404, { error: 'Reporte no encontrado' });

      if (status) report.status = status;
      if (assignedCrewId !== undefined) report.assignedCrewId = assignedCrewId;
      if (resolutionPhotoUrl) report.resolutionPhotoUrl = resolutionPhotoUrl;
      if (status === 'resolved') report.resolvedAt = new Date().toISOString();

      if (!report.history) report.history = [];
      report.history.push({
        status: report.status,
        date: new Date().toISOString(),
        note: note || `Estado actualizado a ${report.status} por Supervisión Municipal`
      });

      saveJsonFile(REPORTS_FILE, reports);
      broadcastEvent('REPORT_STATUS_CHANGED', report);
      return sendJson(res, 200, report);
    } catch (_) {
      return sendJson(res, 400, { error: 'Payload JSON inválido' });
    }
  }

  // 10. Eliminar reporte (opcional para limpieza administrativa)
  const deleteMatch = pathname.match(/^\/api\/reports\/([^/]+)$/);
  if (req.method === 'DELETE' && deleteMatch) {
    const reportId = deleteMatch[1];
    const idx = reports.findIndex(r => r.id === reportId || r.ticketNumber === reportId);
    if (idx === -1) return sendJson(res, 404, { error: 'Reporte no encontrado' });

    const [removed] = reports.splice(idx, 1);
    saveJsonFile(REPORTS_FILE, reports);
    broadcastEvent('REPORT_DELETED', { id: removed.id });
    return sendJson(res, 200, { deleted: true, id: removed.id });
  }

  // 11. Detector de duplicados
  if (req.method === 'POST' && pathname === '/api/reports/check-duplicate') {
    try {
      const { latitude, longitude, categoryId, radius = 35 } = JSON.parse(await readBody(req));
      const lat = Number(latitude);
      const lon = Number(longitude);

      const candidates = reports.filter(r => {
        if (r.status === 'resolved') return false;
        if (categoryId && r.categoryId !== categoryId) return false;
        return haversineDistance(lat, lon, r.latitude, r.longitude) <= radius;
      });

      if (candidates.length > 0) {
        const nearest = candidates.reduce((prev, curr) => {
          const dPrev = haversineDistance(lat, lon, prev.latitude, prev.longitude);
          const dCurr = haversineDistance(lat, lon, curr.latitude, curr.longitude);
          return dCurr < dPrev ? curr : prev;
        });
        const dist = Math.round(haversineDistance(lat, lon, nearest.latitude, nearest.longitude));
        return sendJson(res, 200, {
          isDuplicate: true,
          distanceMeters: dist,
          existingReport: nearest,
          message: `Ya existe un reporte similar a ${dist}m de tu ubicación.`
        });
      }
      return sendJson(res, 200, { isDuplicate: false });
    } catch (_) {
      return sendJson(res, 400, { error: 'Error al procesar coordenadas' });
    }
  }

  return sendJson(res, 404, { error: 'Endpoint no encontrado' });
});

loadData();

server.listen(PORT, '0.0.0.0', () => {
  const ips = getLocalLanIps();
  console.log('==============================================================');
  console.log(` UrbanFix · Civic Technology — Servidor en Vivo (Puerto ${PORT})`);
  console.log(` API REST local:     http://localhost:${PORT}/api/reports`);
  console.log(` Eventos SSE:        http://localhost:${PORT}/api/events`);
  if (ips.length > 0) {
    console.log('--------------------------------------------------------------');
    console.log(' IPs para conectar la App Móvil por Wi-Fi:');
    ips.forEach(ip => console.log(`   -> ${ip.address}:${PORT}  (${ip.interface})`));
  }
  console.log('==============================================================');
});
