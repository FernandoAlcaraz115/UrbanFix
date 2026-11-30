// Dataset de prueba para UrbanFix Admin — H. Ayuntamiento de Morelia, Michoacán
export const INITIAL_CATEGORIES = [
  {
    id: 'cat_bache',
    name: 'Bache / Asfalto Dañado',
    slug: 'bache',
    icon: 'Hammer',
    color: '#f97316',
    department: 'Secretaría de Obras Públicas de Morelia (Mantenimiento Vial)',
    slaHours: 72
  },
  {
    id: 'cat_luminaria',
    name: 'Luminaria Fundida / Apagada',
    slug: 'luminaria',
    icon: 'Lightbulb',
    color: '#eab308',
    department: 'Dirección de Alumbrado Público de Morelia',
    slaHours: 48
  },
  {
    id: 'cat_fuga',
    name: 'Fuga de Agua Potable / Drenaje',
    slug: 'fuga',
    icon: 'Droplets',
    color: '#06b6d4',
    department: 'OOAPAS Morelia (Agua Potable y Alcantarillado)',
    slaHours: 24
  },
  {
    id: 'cat_semaforo',
    name: 'Semáforo Averiado',
    slug: 'semaforo',
    icon: 'AlertTriangle',
    color: '#ef4444',
    department: 'Secretaría de Movilidad y Orden Urbano (SEMOV Morelia)',
    slaHours: 12
  },
  {
    id: 'cat_basura',
    name: 'Basura Acumulada / Escombros',
    slug: 'basura',
    icon: 'Trash2',
    color: '#10b981',
    department: 'Secretaría de Servicios Públicos (Residuos Sólidos)',
    slaHours: 36
  },
  {
    id: 'cat_otro',
    name: 'Otro Problema / Incidencia Urbana',
    slug: 'otro',
    icon: 'MoreHorizontal',
    color: '#8b5cf6',
    department: 'Atención Ciudadana y Canalización C4 Morelia',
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
    status: 'busy',
    activeTasks: 2
  },
  {
    id: 'crew-02',
    name: 'Alumbrado Morelia — Brigada Camelinas y Acueducto',
    department: 'Alumbrado Público',
    leadTechnician: 'Téc. Roberto Gómez Pantoja',
    phone: '+52 443 324-1188',
    status: 'available',
    activeTasks: 1
  },
  {
    id: 'crew-03',
    name: 'OOAPAS Morelia — Brigada Hidráulica 24/7',
    department: 'OOAPAS Morelia',
    leadTechnician: 'Ing. Sofía Valdés Cárdenas',
    phone: '+52 443 113-2200',
    status: 'busy',
    activeTasks: 2
  },
  {
    id: 'crew-04',
    name: 'SEMOV Morelia — Control Semafórico Poniente',
    department: 'Movilidad Urbana Morelia',
    leadTechnician: 'Téc. Fernando Ruiz Bedolla',
    phone: '+52 443 317-9022',
    status: 'available',
    activeTasks: 1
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

export const INITIAL_REPORTS = [
  {
    id: 'rep-001',
    ticketNumber: 'UF-MOR-0101',
    title: 'Bache profundo en carril derecho frente a Plaza de Armas',
    description: 'Bache de aproximadamente 45cm de diámetro que causa ponchaduras y frenazos bruscos sobre Av. Madero Poniente.',
    categoryId: 'cat_bache',
    status: 'in_progress',
    priority: 'high',
    latitude: 19.702750,
    longitude: -101.194100,
    address: 'Av. Francisco I. Madero Poniente #250, casi esq. Galeana',
    neighborhood: 'Centro Histórico',
    photoUrl: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80',
    citizenName: 'Alejandro Silva',
    citizenPhone: '443 145 8821',
    assignedCrewId: 'crew-01',
    upvotesCount: 18,
    createdAt: '2026-11-11T10:30:00Z',
    history: [
      { status: 'pending', date: '2026-11-11T10:30:00Z', note: 'Reporte registrado por ciudadano vía App Móvil UrbanFix' },
      { status: 'in_review', date: '2026-11-11T11:15:00Z', note: 'Validado por central de despacho C4 Morelia' },
      { status: 'assigned', date: '2026-11-12T08:00:00Z', note: 'Asignado a Brigada Bacheo Centro Histórico' },
      { status: 'in_progress', date: '2026-11-13T09:15:00Z', note: 'Cuadrilla en sitio aplicando mezcla asfáltica en caliente' }
    ]
  },
  {
    id: 'rep-002',
    ticketNumber: 'UF-MOR-0102',
    title: 'Fuga abundante de agua potable en banqueta rumbo a salida Pátzcuaro',
    description: 'Tubería rota bajo la banqueta. Brote de agua potable a presión inundando carril lateral de Calzada La Huerta.',
    categoryId: 'cat_fuga',
    status: 'assigned',
    priority: 'critical',
    latitude: 19.679200,
    longitude: -101.207800,
    address: 'Calzada La Huerta #840, frente a centro comercial',
    neighborhood: 'Col. Los Pinos',
    photoUrl: 'https://images.unsplash.com/photo-1541888946425-d0fbb18615f3?w=800&auto=format&fit=crop&q=80',
    citizenName: 'Mariana López Tinoco',
    citizenPhone: '443 982 3410',
    assignedCrewId: 'crew-03',
    upvotesCount: 34,
    createdAt: '2026-11-13T06:15:00Z',
    history: [
      { status: 'pending', date: '2026-11-13T06:15:00Z', note: 'Reporte prioritario recibido con coordenadas GPS' },
      { status: 'assigned', date: '2026-11-13T07:10:00Z', note: 'Despachado a cuadrilla de emergencia OOAPAS 24/7' }
    ]
  },
  {
    id: 'rep-003',
    ticketNumber: 'UF-MOR-0103',
    title: 'Luminaria apagada en Calzada San Diego / Las Tarascas',
    description: 'Poste colonial con foco fundido desde hace varios días. El andador peatonal queda a oscuras al caer la noche.',
    categoryId: 'cat_luminaria',
    status: 'pending',
    priority: 'medium',
    latitude: 19.701500,
    longitude: -101.177200,
    address: 'Calzada Fray Antonio de San Miguel esq. Av. Acueducto',
    neighborhood: 'Centro / San Diego',
    photoUrl: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=800&auto=format&fit=crop&q=80',
    citizenName: 'Esteban Morales Hinojosa',
    citizenPhone: '443 456 7891',
    assignedCrewId: null,
    upvotesCount: 9,
    createdAt: '2026-11-12T19:40:00Z',
    history: [
      { status: 'pending', date: '2026-11-12T19:40:00Z', note: 'En espera de programación de Alumbrado Público' }
    ]
  },
  {
    id: 'rep-004',
    ticketNumber: 'UF-MOR-0104',
    title: 'Semáforo intermitente en cruce de alto flujo Camelinas y Ventura Puente',
    description: 'Luces ámbar y roja parpadeando al mismo tiempo frente a Ceconexpo. Caos vial y peligro inminente de choque.',
    categoryId: 'cat_semaforo',
    status: 'in_review',
    priority: 'critical',
    latitude: 19.684500,
    longitude: -101.183400,
    address: 'Av. Camelinas esq. Av. Ventura Puente',
    neighborhood: 'Col. Félix Ireta / Ceconexpo',
    photoUrl: 'https://images.unsplash.com/photo-1572970725354-93ff912a208c?w=800&auto=format&fit=crop&q=80',
    citizenName: 'Rodrigo Casas Medina',
    citizenPhone: '443 318 9044',
    assignedCrewId: null,
    upvotesCount: 42,
    createdAt: '2026-11-13T08:00:00Z',
    history: [
      { status: 'pending', date: '2026-11-13T08:00:00Z', note: 'Múltiples alertas ciudadanas recibidas en 15 minutos' },
      { status: 'in_review', date: '2026-11-13T08:15:00Z', note: 'C4 Morelia verificando cámaras de videovigilancia vial' }
    ]
  },
  {
    id: 'rep-005',
    ticketNumber: 'UF-MOR-0105',
    title: 'Ramas de poda y cascajo acumulado obstruyendo banqueta',
    description: 'Costales de escombros y ramas secas sobre la acera peatonal impidiendo el libre paso rumbo a Plaza Las Américas.',
    categoryId: 'cat_basura',
    status: 'assigned',
    priority: 'low',
    latitude: 19.688500,
    longitude: -101.162800,
    address: 'Av. Enrique Ramírez Miguel #310',
    neighborhood: 'Col. Chapultepec Oriente / Las Américas',
    photoUrl: 'https://images.unsplash.com/photo-1611288875685-147054941d42?w=800&auto=format&fit=crop&q=80',
    citizenName: 'Lucía Herrera Orozco',
    citizenPhone: '443 667 8899',
    assignedCrewId: 'crew-05',
    upvotesCount: 5,
    createdAt: '2026-11-10T12:00:00Z',
    history: [
      { status: 'pending', date: '2026-11-10T12:00:00Z', note: 'Reporte ingresado' },
      { status: 'assigned', date: '2026-11-12T11:00:00Z', note: 'Asignado a Cuadrilla de Limpia y Parques' }
    ]
  },
  {
    id: 'rep-006',
    ticketNumber: 'UF-MOR-0106',
    title: 'Bache reparado y sellado sobre Av. Acueducto',
    description: 'Trabajo de bacheo profundo completado con asfalto AC-20 y compactación con rodillo mecánico.',
    categoryId: 'cat_bache',
    status: 'resolved',
    priority: 'high',
    latitude: 19.700800,
    longitude: -101.171200,
    address: 'Av. Acueducto #1050, pasando el Bosque Cuauhtémoc',
    neighborhood: 'Col. Chapultepec Norte',
    photoUrl: 'https://images.unsplash.com/photo-1584463699043-4b684cb3501a?w=800&auto=format&fit=crop&q=80',
    resolutionPhotoUrl: 'https://images.unsplash.com/photo-1541888946425-d0fbb18615f3?w=800&auto=format&fit=crop&q=80',
    resolutionNotes: 'Se realizó corte perimetral de 2.5m2, aplicación de liga asfáltica y rodillado.',
    citizenName: 'Patricio Vega Ruiz',
    citizenPhone: '443 443 2211',
    assignedCrewId: 'crew-01',
    upvotesCount: 11,
    createdAt: '2026-11-08T09:00:00Z',
    resolvedAt: '2026-11-11T16:30:00Z',
    history: [
      { status: 'pending', date: '2026-11-08T09:00:00Z', note: 'Reporte ciudadano' },
      { status: 'assigned', date: '2026-11-09T08:30:00Z', note: 'Asignado a Brigada Bacheo Centro' },
      { status: 'in_progress', date: '2026-11-10T10:00:00Z', note: 'Trabajos de fresado y preparación' },
      { status: 'resolved', date: '2026-11-11T16:30:00Z', note: 'Obra concluida y verificada con fotografía posterior' }
    ]
  },
  {
    id: 'rep-007',
    ticketNumber: 'UF-MOR-0107',
    title: 'Fuga de agua en medidor sobre camellón de García de León',
    description: 'Fuga constante con desperdicio de agua hacia el arroyo vehicular sobre el Boulevard.',
    categoryId: 'cat_fuga',
    status: 'pending',
    priority: 'medium',
    latitude: 19.691200,
    longitude: -101.174500,
    address: 'Boulevard García de León #920',
    neighborhood: 'Col. Chapultepec Sur',
    photoUrl: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&auto=format&fit=crop&q=80',
    citizenName: 'Diana Rivas Solórzano',
    citizenPhone: '443 889 0012',
    assignedCrewId: null,
    upvotesCount: 6,
    createdAt: '2026-11-13T09:00:00Z',
    history: [
      { status: 'pending', date: '2026-11-13T09:00:00Z', note: 'Nuevo reporte capturado con GPS' }
    ]
  },
  {
    id: 'rep-008',
    ticketNumber: 'UF-MOR-0108',
    title: 'Dos luminarias LED sin encender en Calzada Juárez frente al Zoológico',
    description: 'Tramo de 60 metros sobre la banqueta del Zoológico queda en penumbra total por la noche.',
    categoryId: 'cat_luminaria',
    status: 'in_progress',
    priority: 'high',
    latitude: 19.682800,
    longitude: -101.196500,
    address: 'Calzada Juárez #340, frente al Zoológico de Morelia',
    neighborhood: 'Col. Villa Universidad',
    photoUrl: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?w=800&auto=format&fit=crop&q=80',
    citizenName: 'Gabriel Navarro Soto',
    citizenPhone: '443 112 3344',
    assignedCrewId: 'crew-02',
    upvotesCount: 26,
    createdAt: '2026-11-12T20:00:00Z',
    history: [
      { status: 'pending', date: '2026-11-12T20:00:00Z', note: 'Reporte ingresado' },
      { status: 'assigned', date: '2026-11-13T07:45:00Z', note: 'Asignado a Brigada Alumbrado' },
      { status: 'in_progress', date: '2026-11-13T09:30:00Z', note: 'Grúa de alumbrado en sitio sustituyendo luminarias suburbanas a LED' }
    ]
  },
  {
    id: 'rep-009',
    ticketNumber: 'UF-MOR-0109',
    title: 'Desgaste severo en Periférico Norte cerca de Estadio Morelos',
    description: 'Zanja y bache sobre carril de alta velocidad en Periférico Paseo de la República.',
    categoryId: 'cat_bache',
    status: 'pending',
    priority: 'critical',
    latitude: 19.728500,
    longitude: -101.231000,
    address: 'Periférico Paseo de la República Norte km 14',
    neighborhood: 'Sector Revolución / Estadio Morelos',
    photoUrl: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80',
    citizenName: 'Jorge Bucio Calderón',
    citizenPhone: '443 778 9911',
    assignedCrewId: null,
    upvotesCount: 31,
    createdAt: '2026-11-13T10:10:00Z',
    history: [
      { status: 'pending', date: '2026-11-13T10:10:00Z', note: 'Alerta ciudadana de alta velocidad' }
    ]
  }
];
