import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import IncidentsMap from './components/IncidentsMap';
import KanbanBoard from './components/KanbanBoard';
import IncidentsTable from './components/IncidentsTable';
import CrewsView from './components/CrewsView';
import DepartmentsView from './components/DepartmentsView';
import AnalyticsView from './components/AnalyticsView';
import CitizensView from './components/CitizensView';
import SettingsView from './components/SettingsView';
import IncidentDetailModal from './components/IncidentDetailModal';
import LiveToast from './components/LiveToast';
import { INITIAL_CATEGORIES, INITIAL_CREWS, INITIAL_REPORTS } from './data/mockData';
import { isSupabaseConfigured } from './services/supabaseClient';
import {
  fetchLiveReports,
  fetchRegisteredUsers,
  fetchServerInfo,
  subscribeToLiveEvents,
  updateReportOnServer,
  playChime
} from './services/liveService';

export default function App() {
  const [reports, setReports] = useState(INITIAL_REPORTS);
  const [registeredUsers, setRegisteredUsers] = useState([]);
  const [serverInfo, setServerInfo] = useState(null);
  const [categories] = useState(INITIAL_CATEGORIES);
  const [crews] = useState(INITIAL_CREWS);

  // Navigation & Filter State
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Theme State (light institutional default, optional dark)
  const [theme, setTheme] = useState('light');
  const [isLiveConnected, setIsLiveConnected] = useState(false);

  // Selected report for inspection modal & map focus
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [focusedIncident, setFocusedIncident] = useState(null);
  const [liveToast, setLiveToast] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Sincronización en vivo con servidor local (SSE)
  useEffect(() => {
    fetchLiveReports().then((data) => {
      if (Array.isArray(data)) setReports(data);
    });
    fetchRegisteredUsers().then((data) => {
      if (Array.isArray(data)) setRegisteredUsers(data);
    });
    fetchServerInfo().then((info) => {
      if (info) setServerInfo(info);
    });

    const unsubscribe = subscribeToLiveEvents((event) => {
      if (event.type === 'CONNECTED') {
        setIsLiveConnected(true);
        fetchLiveReports().then((data) => { if (Array.isArray(data)) setReports(data); });
        fetchRegisteredUsers().then((data) => { if (Array.isArray(data)) setRegisteredUsers(data); });
      } else if (event.type === 'DISCONNECTED') {
        setIsLiveConnected(false);
      } else if (event.type === 'REPORT_CREATED') {
        const newRep = event.data;
        setReports((prev) => {
          if (prev.some(r => r.id === newRep.id || r.ticketNumber === newRep.ticketNumber)) return prev;
          return [newRep, ...prev];
        });
        playChime();
        setLiveToast({ report: newRep });
      } else if (event.type === 'REPORT_UPVOTED') {
        const updated = event.data;
        setReports((prev) => prev.map(r => (r.id === updated.id ? { ...r, upvotesCount: updated.upvotesCount } : r)));
      } else if (event.type === 'REPORT_STATUS_CHANGED') {
        const updated = event.data;
        setReports((prev) =>
          prev.map(r => (r.id === updated.id ? { ...r, status: updated.status, assignedCrewId: updated.assignedCrewId } : r))
        );
      } else if (event.type === 'REPORT_DELETED') {
        setReports((prev) => prev.filter(r => r.id !== event.data?.id));
      } else if (event.type === 'USER_REGISTERED') {
        const newUser = event.data;
        setRegisteredUsers((prev) => (prev.some(u => u.id === newUser.id) ? prev : [newUser, ...prev]));
      }
    });

    return () => unsubscribe();
  }, []);

  const handleStatusChange = (reportId, newStatus) => {
    updateReportOnServer(reportId, { status: newStatus });
    setReports((prev) =>
      prev.map((rep) => {
        if (rep.id === reportId) {
          const historyEntry = {
            status: newStatus,
            date: new Date().toISOString(),
            note: `Estado actualizado a ${newStatus} por Supervisión Municipal`
          };
          const updated = {
            ...rep,
            status: newStatus,
            history: [...(rep.history || []), historyEntry]
          };
          if (newStatus === 'resolved') {
            updated.resolvedAt = new Date().toISOString();
          }
          return updated;
        }
        return rep;
      })
    );

    if (selectedIncident && selectedIncident.id === reportId) {
      setSelectedIncident((prev) => ({ ...prev, status: newStatus }));
    }
  };

  const handleAssignCrew = (reportId, crewId) => {
    updateReportOnServer(reportId, { assignedCrewId: crewId });
    setReports((prev) =>
      prev.map((rep) => {
        if (rep.id === reportId) {
          const newStatus = rep.status === 'pending' || rep.status === 'in_review' ? 'assigned' : rep.status;
          return { ...rep, assignedCrewId: crewId, status: newStatus };
        }
        return rep;
      })
    );

    if (selectedIncident && selectedIncident.id === reportId) {
      setSelectedIncident((prev) => ({
        ...prev,
        assignedCrewId: crewId,
        status: prev.status === 'pending' || prev.status === 'in_review' ? 'assigned' : prev.status
      }));
    }
  };

  const filteredReports = reports.filter((r) => {
    if (selectedCategory && r.categoryId !== selectedCategory) return false;
    if (statusFilter !== 'all' && r.status !== statusFilter) return false;
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const matchTicket = (r.ticketNumber || '').toLowerCase().includes(q);
      const matchTitle = (r.title || '').toLowerCase().includes(q);
      const matchAddress = (r.address || '').toLowerCase().includes(q);
      const matchNeighborhood = (r.neighborhood || '').toLowerCase().includes(q);
      if (!matchTicket && !matchTitle && !matchAddress && !matchNeighborhood) return false;
    }
    return true;
  });

  const criticalCount = reports.filter(r => r.priority === 'critical' && r.status !== 'resolved').length;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-canvas)' }}>
      <Navbar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        criticalCount={criticalCount}
        isLiveConnected={isLiveConnected}
        theme={theme}
        onToggleTheme={() => setTheme(t => (t === 'light' ? 'dark' : 'light'))}
        onToggleSidebar={() => setSidebarOpen(o => !o)}
      />

      <div className="uf-layout">
        <Sidebar
          currentTab={currentTab}
          setCurrentTab={setCurrentTab}
          categories={categories}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          reports={reports}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <main className="uf-main">
          {currentTab === 'dashboard' && (
            <DashboardView
              reports={reports}
              filteredReports={filteredReports}
              categories={categories}
              onSelectIncident={setSelectedIncident}
              onNavigate={setCurrentTab}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              focusedIncident={focusedIncident}
            />
          )}

          {currentTab === 'map' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <h1 style={{ fontSize: '1.3rem', fontWeight: 700 }}>Mapa operativo de Morelia</h1>
                <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  Supervisión geográfica de incidencias urbanas con agrupación por proximidad y filtros en tiempo real.
                </p>
              </div>
              <IncidentsMap
                reports={filteredReports}
                categories={categories}
                onSelectIncident={setSelectedIncident}
                statusFilter={statusFilter}
                setStatusFilter={setStatusFilter}
                focusedIncident={focusedIncident}
              />
            </div>
          )}

          {currentTab === 'table' && (
            <IncidentsTable
              reports={filteredReports}
              categories={categories}
              onSelectIncident={setSelectedIncident}
            />
          )}

          {currentTab === 'kanban' && (
            <KanbanBoard
              reports={filteredReports}
              categories={categories}
              crews={crews}
              onSelectIncident={setSelectedIncident}
              onStatusChange={handleStatusChange}
            />
          )}

          {currentTab === 'crews' && (
            <CrewsView
              crews={crews}
              reports={reports}
              onSelectIncident={setSelectedIncident}
            />
          )}

          {currentTab === 'departments' && (
            <DepartmentsView
              categories={categories}
              reports={reports}
              crews={crews}
            />
          )}

          {currentTab === 'stats' && (
            <AnalyticsView
              reports={reports}
              categories={categories}
            />
          )}

          {currentTab === 'citizens' && (
            <CitizensView reports={reports} registeredUsers={registeredUsers} />
          )}

          {currentTab === 'settings' && (
            <SettingsView
              theme={theme}
              onToggleTheme={() => setTheme(t => (t === 'light' ? 'dark' : 'light'))}
              isLiveConnected={isLiveConnected}
              isSupabaseConfigured={isSupabaseConfigured}
              serverInfo={serverInfo}
            />
          )}
        </main>
      </div>

      {selectedIncident && (
        <IncidentDetailModal
          report={selectedIncident}
          categories={categories}
          crews={crews}
          onClose={() => setSelectedIncident(null)}
          onStatusChange={handleStatusChange}
          onAssignCrew={handleAssignCrew}
        />
      )}

      <LiveToast
        toast={liveToast}
        onDismiss={() => setLiveToast(null)}
        onViewReport={(rep) => {
          setCurrentTab('map');
          setFocusedIncident(rep);
          setSelectedIncident(rep);
        }}
      />
    </div>
  );
}
