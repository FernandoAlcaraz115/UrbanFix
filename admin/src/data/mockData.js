// Catálogos municipales para UrbanFix · Civic Technology — Ayuntamiento de Morelia, Michoacán
export const INITIAL_CATEGORIES = [
  {
    id: 'cat_bache',
    name: 'Bache / Asfalto Dañado',
    slug: 'bache',
    icon: 'Hammer',
    color: '#C96B3B',
    department: 'Secretaría de Obras Públicas de Morelia (Mantenimiento Vial)',
    slaHours: 72
  },
  {
    id: 'cat_luminaria',
    name: 'Luminaria Fundida / Apagada',
    slug: 'luminaria',
    icon: 'Lightbulb',
    color: '#C28A24',
    department: 'Dirección de Alumbrado Público de Morelia',
    slaHours: 48
  },
  {
    id: 'cat_fuga',
    name: 'Fuga de Agua Potable / Drenaje',
    slug: 'fuga',
    icon: 'Droplets',
    color: '#2E7FA6',
    department: 'OOAPAS Morelia (Agua Potable y Alcantarillado)',
    slaHours: 24
  },
  {
    id: 'cat_semaforo',
    name: 'Semáforo Averiado',
    slug: 'semaforo',
    icon: 'AlertTriangle',
    color: '#C94A4A',
    department: 'Secretaría de Movilidad y Orden Urbano (SEMOV Morelia)',
    slaHours: 12
  },
  {
    id: 'cat_basura',
    name: 'Basura Acumulada / Escombros',
    slug: 'basura',
    icon: 'Trash2',
    color: '#2A8C6A',
    department: 'Secretaría de Servicios Públicos (Residuos Sólidos)',
    slaHours: 36
  },
  {
    id: 'cat_otro',
    name: 'Otro Problema / Incidencia Urbana',
    slug: 'otro',
    icon: 'MoreHorizontal',
    color: '#6C5BA7',
    department: 'Atención Ciudadana y Canalización Municipal',
    slaHours: 48
  }
];

export const INITIAL_CREWS = [
  {
    id: 'crew-01',
    name: 'Obras Públicas — Brigada Bacheo Centro Histórico',
    department: 'Obras Públicas Morelia',
    leadTechnician: 'Ing. Carlos Mendoza Rangel',
    phone: '+52 443 312-4580',
    status: 'available',
    activeTasks: 0
  },
  {
    id: 'crew-02',
    name: 'Alumbrado Morelia — Brigada Camelinas y Acueducto',
    department: 'Alumbrado Público',
    leadTechnician: 'Téc. Roberto Gómez Pantoja',
    phone: '+52 443 324-1188',
    status: 'available',
    activeTasks: 0
  },
  {
    id: 'crew-03',
    name: 'OOAPAS Morelia — Brigada Hidráulica 24/7',
    department: 'OOAPAS Morelia',
    leadTechnician: 'Ing. Sofía Valdés Cárdenas',
    phone: '+52 443 113-2200',
    status: 'available',
    activeTasks: 0
  },
  {
    id: 'crew-04',
    name: 'SEMOV Morelia — Control Semafórico Poniente',
    department: 'Movilidad Urbana Morelia',
    leadTechnician: 'Téc. Fernando Ruiz Bedolla',
    phone: '+52 443 317-9022',
    status: 'available',
    activeTasks: 0
  },
  {
    id: 'crew-05',
    name: 'Limpia Morelia — Cuadrilla La Huerta y Parques',
    department: 'Servicios Públicos Morelia',
    leadTechnician: 'Marcos Peralta Villaseñor',
    phone: '+52 443 322-0600',
    status: 'available',
    activeTasks: 0
  }
];

// Sin reportes ficticios: los reportes reales se cargan desde el servidor en vivo
export const INITIAL_REPORTS = [];
