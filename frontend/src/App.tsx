import React from 'react';
import { SafetyProvider, useSafety } from './context/SafetyContext';
import { Navbar } from './components/layout/Navbar';
import { BottomNav } from './components/layout/BottomNav';
import { DashboardView } from './components/dashboard/DashboardView';
import { RoutePlannerView } from './components/journey/RoutePlannerView';
import { LiveJourneyView } from './components/journey/LiveJourneyView';
import { EmergencySOSView } from './components/sos/EmergencySOSView';
import { HeatmapView } from './components/community/HeatmapView';
import { ContactsView } from './components/contacts/ContactsView';
import { DemoController } from './components/demo/DemoController';
import { VoiceDistressModal } from './components/common/VoiceDistressModal';
import { ArchitectureModal } from './components/common/ArchitectureModal';
import { ReportIncidentModal } from './components/common/ReportIncidentModal';

const AppContent: React.FC = () => {
  const { activeTab, activeIncident, isLoading } = useSafety();

  const renderActiveView = () => {
    // If active emergency SOS is engaged, prioritize emergency screen unless navigated away
    if (activeIncident && activeTab === 'sos') {
      return <EmergencySOSView />;
    }

    switch (activeTab) {
      case 'dashboard':
        return <DashboardView />;
      case 'planner':
        return <RoutePlannerView />;
      case 'journey':
        return <LiveJourneyView />;
      case 'heatmap':
        return <HeatmapView />;
      case 'contacts':
        return <ContactsView />;
      case 'sos':
        return <EmergencySOSView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 flex flex-col selection:bg-indigo-500 selection:text-white">
      {/* Top Navbar */}
      <Navbar />

      {/* Main Content Area */}
      <main className="flex-1 px-4 lg:px-8 py-6 max-w-7xl mx-auto w-full">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-3">
            <div className="w-12 h-12 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin"></div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Initializing SafeRoute AI Sentinel & Risk Models...
            </p>
          </div>
        ) : (
          renderActiveView()
        )}
      </main>

      {/* Floating 2-Minute Hackathon Demo Bar */}
      <DemoController />

      {/* Mobile Bottom Navigation */}
      <BottomNav />

      {/* Modals */}
      <VoiceDistressModal />
      <ArchitectureModal />
      <ReportIncidentModal />
    </div>
  );
};

export function App() {
  return (
    <SafetyProvider>
      <AppContent />
    </SafetyProvider>
  );
}

export default App;
