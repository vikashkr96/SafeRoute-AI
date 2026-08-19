import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  DashboardData,
  Journey,
  RouteOption,
  TrustedContact,
  SafetyZone,
  EmergingZone,
  SafetyReport,
  SOSIncident,
  DeviationResult,
  VoiceAnalysisResponse
} from '../types';
import { api } from '../services/api';

interface SafetyContextType {
  // Navigation
  activeTab: string;
  setActiveTab: (tab: string) => void;

  // Data State
  dashboardData: DashboardData | null;
  routes: RouteOption[];
  selectedRoute: RouteOption | null;
  activeJourney: Journey | null;
  trustedContacts: TrustedContact[];
  safetyZones: SafetyZone[];
  emergingZones: EmergingZone[];
  reports: SafetyReport[];
  activeIncident: SOSIncident | null;
  isLoading: boolean;
  isOffline: boolean;
  setIsOffline: (val: boolean) => void;

  // Live Location & Simulation
  userLocation: [number, number];
  isSimulating: boolean;
  simulationMode: 'SAFE' | 'DEVIATION' | 'IDLE';
  currentSafetyScore: number;
  deviationResult: DeviationResult | null;
  countdownSeconds: number | null;

  // Actions
  refreshDashboard: () => Promise<void>;
  fetchRouteOptions: () => Promise<RouteOption[]>;
  setSelectedRoute: (route: RouteOption | null) => void;
  startSafeJourney: (route: RouteOption) => Promise<void>;
  updateLocation: (lat: number, lng: number) => Promise<void>;
  startSimulation: (mode: 'SAFE' | 'DEVIATION') => void;
  stopSimulation: () => void;
  acknowledgeSafe: () => void;
  recalculateRoute: () => Promise<void>;
  triggerEmergencySOS: (type?: string, transcript?: string) => Promise<void>;
  cancelEmergencySOS: (pin?: string) => Promise<boolean>;
  submitCommunityReport: (report: any) => Promise<void>;
  analyzeVoiceCommand: (transcript: string) => Promise<VoiceAnalysisResponse>;
  sendContactTestAlert: (contactId: number) => Promise<string>;
  
  // 2-Minute Demo Presets
  runDemoScene: (sceneNumber: number) => Promise<void>;
  isVoiceModalOpen: boolean;
  setIsVoiceModalOpen: (open: boolean) => void;
  isArchitectureModalOpen: boolean;
  setIsArchitectureModalOpen: (open: boolean) => void;
  isReportModalOpen: boolean;
  setIsReportModalOpen: (open: boolean) => void;
}

const SafetyContext = createContext<SafetyContextType | null>(null);

export const SafetyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [routes, setRoutes] = useState<RouteOption[]>([]);
  const [selectedRoute, setSelectedRoute] = useState<RouteOption | null>(null);
  const [activeJourney, setActiveJourney] = useState<Journey | null>(null);
  const [trustedContacts, setTrustedContacts] = useState<TrustedContact[]>([]);
  const [safetyZones, setSafetyZones] = useState<SafetyZone[]>([]);
  const [emergingZones, setEmergingZones] = useState<EmergingZone[]>([]);
  const [reports, setReports] = useState<SafetyReport[]>([]);
  const [activeIncident, setActiveIncident] = useState<SOSIncident | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isOffline, setIsOffline] = useState<boolean>(false);

  // Live Location defaults to Home (28.6139, 77.2090)
  const [userLocation, setUserLocation] = useState<[number, number]>([28.6139, 77.2090]);
  const [currentSafetyScore, setCurrentSafetyScore] = useState<number>(91);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [simulationMode, setSimulationMode] = useState<'SAFE' | 'DEVIATION' | 'IDLE'>('IDLE');
  const [deviationResult, setDeviationResult] = useState<DeviationResult | null>(null);
  const [countdownSeconds, setCountdownSeconds] = useState<number | null>(null);

  // Modals
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState<boolean>(false);
  const [isArchitectureModalOpen, setIsArchitectureModalOpen] = useState<boolean>(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState<boolean>(false);

  const simulationTimerRef = useRef<any>(null);
  const countdownTimerRef = useRef<any>(null);

  // Initial Load
  const refreshDashboard = async () => {
    try {
      setIsLoading(true);
      const [dash, initialRoutes, zones, emerging, fetchedReports, contacts, activeSos] = await Promise.all([
        api.getDashboard().catch(() => null),
        api.planJourney({
          origin_name: "Home",
          origin_lat: 28.6139,
          origin_lng: 77.2090,
          destination_name: "University Campus",
          destination_lat: 28.6320,
          destination_lng: 77.2230
        }).catch(() => []),
        api.getSafetyZones().catch(() => []),
        api.getEmergingZones().catch(() => []),
        api.getReports().catch(() => []),
        api.getContacts().catch(() => []),
        api.getActiveSOS().catch(() => null),
      ]);

      if (dash) {
        setDashboardData(dash);
        if (dash.active_journey) {
          setActiveJourney(dash.active_journey);
          setCurrentSafetyScore(dash.active_journey.current_safety_score);
        }
      }
      setRoutes(initialRoutes);
      const rec = initialRoutes.find(r => r.is_recommended) || initialRoutes[0] || null;
      setSelectedRoute(rec);
      setSafetyZones(zones);
      setEmergingZones(emerging);
      setReports(fetchedReports);
      setTrustedContacts(contacts);
      setActiveIncident(activeSos);
    } catch (err) {
      console.error("Dashboard refresh error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshDashboard();
  }, []);

  // Fetch Route Options
  const fetchRouteOptions = async (): Promise<RouteOption[]> => {
    try {
      const res = await api.planJourney({
        origin_name: "Home",
        origin_lat: 28.6139,
        origin_lng: 77.2090,
        destination_name: "University Campus",
        destination_lat: 28.6320,
        destination_lng: 77.2230
      });
      setRoutes(res);
      const rec = res.find(r => r.is_recommended) || res[0];
      setSelectedRoute(rec);
      return res;
    } catch (e) {
      console.error("Failed to plan journey:", e);
      return [];
    }
  };

  // Start Safe Journey
  const startSafeJourney = async (route: RouteOption) => {
    try {
      setSelectedRoute(route);
      const newJourney = await api.startJourney({
        origin_name: "Home",
        origin_lat: 28.6139,
        origin_lng: 77.2090,
        destination_name: "University Campus",
        destination_lat: 28.6320,
        destination_lng: 77.2230,
        chosen_route_id: route.id,
        route_name: route.name,
        distance_km: route.distance_km,
        estimated_minutes: route.estimated_minutes,
        safety_score: route.safety_score,
        risk_level: route.risk_level,
        path_coordinates: route.path_coordinates
      });
      setActiveJourney(newJourney);
      setCurrentSafetyScore(route.safety_score);
      setUserLocation(route.path_coordinates[0]);
      setDeviationResult(null);
      setCountdownSeconds(null);
      setActiveTab('journey');
    } catch (err) {
      console.error("Start journey error:", err);
    }
  };

  // Update Location
  const updateLocation = async (lat: number, lng: number) => {
    setUserLocation([lat, lng]);
    if (activeJourney) {
      try {
        const res = await api.updateJourneyLocation(activeJourney.id, {
          latitude: lat,
          longitude: lng,
          speed: 4.8
        });
        setCurrentSafetyScore(res.current_safety_score);
        setDeviationResult(res.deviation);

        if (res.deviation.is_deviated && countdownSeconds === null && !activeIncident) {
          startCountdown(15);
        }
      } catch (err) {
        console.error("Location update failed:", err);
      }
    }
  };

  // Countdown for Auto Escalation
  const startCountdown = (initialSecs: number = 15) => {
    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    setCountdownSeconds(initialSecs);

    countdownTimerRef.current = setInterval(() => {
      setCountdownSeconds(prev => {
        if (prev === null || prev <= 1) {
          clearInterval(countdownTimerRef.current);
          // Auto escalate to emergency SOS!
          triggerEmergencySOS("AUTO_DEVIATION_TIMEOUT");
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const acknowledgeSafe = () => {
    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    setCountdownSeconds(null);
    setDeviationResult(null);
    setCurrentSafetyScore(88);
  };

  const recalculateRoute = async () => {
    acknowledgeSafe();
    if (activeJourney) {
      // Switch to safest route coordinates from current location
      const safest = routes.find(r => r.is_recommended) || routes[0];
      if (safest) {
        setSelectedRoute(safest);
        setCurrentSafetyScore(safest.safety_score);
      }
    }
  };

  // Simulation Controller
  const startSimulation = (mode: 'SAFE' | 'DEVIATION') => {
    if (simulationTimerRef.current) clearInterval(simulationTimerRef.current);
    setIsSimulating(true);
    setSimulationMode(mode);

    let routeCoords = selectedRoute?.path_coordinates || [
      [28.6139, 77.2090],
      [28.6155, 77.2105],
      [28.6180, 77.2125],
      [28.6205, 77.2148],
      [28.6240, 77.2170],
      [28.6275, 77.2195],
      [28.6300, 77.2215],
      [28.6320, 77.2230],
    ];

    let steps = [...routeCoords];
    if (mode === 'DEVIATION') {
      // Divert into dark unmapped alleyway around step 3
      steps = [
        routeCoords[0],
        routeCoords[1],
        routeCoords[2],
        [28.6185, 77.2185], // 380m deviated off corridor
        [28.6192, 77.2210], // 520m deviated
        [28.6205, 77.2240]
      ];
    }

    let currentIndex = 0;
    simulationTimerRef.current = setInterval(() => {
      if (currentIndex < steps.length) {
        const pt = steps[currentIndex];
        updateLocation(pt[0], pt[1]);
        currentIndex++;
      } else {
        clearInterval(simulationTimerRef.current);
        setIsSimulating(false);
      }
    }, 2200);
  };

  const stopSimulation = () => {
    if (simulationTimerRef.current) clearInterval(simulationTimerRef.current);
    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    setIsSimulating(false);
    setSimulationMode('IDLE');
  };

  // Emergency SOS Trigger
  const triggerEmergencySOS = async (type: string = "MANUAL_BUTTON", transcript?: string) => {
    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    setCountdownSeconds(null);
    try {
      const incident = await api.triggerSOS({
        user_id: 1,
        journey_id: activeJourney?.id,
        trigger_type: type,
        latitude: userLocation[0],
        longitude: userLocation[1],
        safety_score: 15,
        audio_transcript: transcript
      });
      setActiveIncident(incident);
      setCurrentSafetyScore(15);
      setActiveTab('sos');
    } catch (err) {
      console.error("SOS trigger error:", err);
    }
  };

  // Cancel Emergency SOS
  const cancelEmergencySOS = async (pin: string = "1234"): Promise<boolean> => {
    if (!activeIncident) return true;
    try {
      const res = await api.cancelSOS({
        incident_id: activeIncident.id,
        emergency_pin: pin,
        reason: "User verified safe via security PIN"
      });
      if (res.success) {
        setActiveIncident(null);
        setCurrentSafetyScore(88);
        setDeviationResult(null);
        setCountdownSeconds(null);
        setActiveTab('dashboard');
        return true;
      }
      return false;
    } catch (err) {
      console.error("Cancel SOS error:", err);
      return false;
    }
  };

  // Submit Community Report
  const submitCommunityReport = async (reportData: any) => {
    try {
      const newReport = await api.submitReport(reportData);
      setReports(prev => [newReport, ...prev]);
      await refreshDashboard();
    } catch (err) {
      console.error("Report submission failed:", err);
    }
  };

  // Voice Command Analysis
  const analyzeVoiceCommand = async (transcript: string): Promise<VoiceAnalysisResponse> => {
    const res = await api.analyzeVoice({ transcript, confidence: 0.96 });
    if (res.is_emergency) {
      triggerEmergencySOS("VOICE_DISTRESS", transcript);
    }
    return res;
  };

  // Test Alert
  const sendContactTestAlert = async (contactId: number): Promise<string> => {
    const res = await api.testContactAlert(contactId);
    return res.message;
  };

  // 2-Minute Demo Scenes Orchestrator
  const runDemoScene = async (sceneNumber: number) => {
    switch (sceneNumber) {
      case 1: // Scene 1: Multi-Route Comparison (Shortest != Safest)
        setActiveTab('planner');
        await fetchRouteOptions();
        break;
      case 2: // Scene 2: Start Safest Journey & Simulate Safe Transit
        const safest = routes.find(r => r.is_recommended) || routes[0];
        if (safest) {
          await startSafeJourney(safest);
          startSimulation('SAFE');
        }
        break;
      case 3: // Scene 3: Simulate Off-Corridor Deviation
        if (!activeJourney && routes.length > 0) {
          await startSafeJourney(routes[0]);
        }
        setActiveTab('journey');
        startSimulation('DEVIATION');
        break;
      case 4: // Scene 4: 15-second Countdown & Auto-Escalation
        setActiveTab('journey');
        setDeviationResult({
          is_deviated: true,
          deviation_meters: 340,
          threshold_meters: 150,
          current_safety_score: 54,
          original_safety_score: 91,
          warning_message: "Critical Route Deviation: You have moved 340m away from your safe corridor.",
          severity: 'CRITICAL',
          suggested_action: "Acknowledge safety check or initiate immediate SOS."
        });
        setCurrentSafetyScore(54);
        startCountdown(15);
        break;
      case 5: // Scene 5: Emergency SOS Mode & Contact Dispatch
        await triggerEmergencySOS("AUTO_DEVIATION_TIMEOUT");
        break;
      case 6: // Scene 6: Community Intelligence & Emerging Risk Zones
        setActiveTab('heatmap');
        break;
      default:
        break;
    }
  };

  return (
    <SafetyContext.Provider
      value={{
        activeTab,
        setActiveTab,
        dashboardData,
        routes,
        selectedRoute,
        activeJourney,
        trustedContacts,
        safetyZones,
        emergingZones,
        reports,
        activeIncident,
        isLoading,
        isOffline,
        setIsOffline,
        userLocation,
        isSimulating,
        simulationMode,
        currentSafetyScore,
        deviationResult,
        countdownSeconds,
        refreshDashboard,
        fetchRouteOptions,
        setSelectedRoute,
        startSafeJourney,
        updateLocation,
        startSimulation,
        stopSimulation,
        acknowledgeSafe,
        recalculateRoute,
        triggerEmergencySOS,
        cancelEmergencySOS,
        submitCommunityReport,
        analyzeVoiceCommand,
        sendContactTestAlert,
        runDemoScene,
        isVoiceModalOpen,
        setIsVoiceModalOpen,
        isArchitectureModalOpen,
        setIsArchitectureModalOpen,
        isReportModalOpen,
        setIsReportModalOpen
      }}
    >
      {children}
    </SafetyContext.Provider>
  );
};

export const useSafety = () => {
  const context = useContext(SafetyContext);
  if (!context) {
    throw new Error('useSafety must be used within a SafetyProvider');
  }
  return context;
};
