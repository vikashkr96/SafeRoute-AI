import axios from 'axios';
import {
  DashboardData,
  RouteOption,
  Journey,
  DeviationResult,
  TrustedContact,
  SafetyReport,
  SafetyZone,
  EmergingZone,
  RiskScoreResponse,
  SOSIncident,
  VoiceAnalysisResponse
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const api = {
  // Dashboard
  async getDashboard(): Promise<DashboardData> {
    const res = await client.get<DashboardData>('/api/dashboard');
    return res.data;
  },

  // AI Risk Score
  async computeRiskScore(payload: {
    latitude: number;
    longitude: number;
    hour?: number;
    incident_count?: number;
    lighting_score?: number;
    crowd_score?: number;
    distance_from_safe_zone?: number;
    route_deviation_meters?: number;
  }): Promise<RiskScoreResponse> {
    const res = await client.post<RiskScoreResponse>('/api/ai/risk-score', payload);
    return res.data;
  },

  // Journey
  async planJourney(payload: {
    origin_name: string;
    origin_lat: number;
    origin_lng: number;
    destination_name: string;
    destination_lat: number;
    destination_lng: number;
  }): Promise<RouteOption[]> {
    const res = await client.post<RouteOption[]>('/api/journey/plan', payload);
    return res.data;
  },

  async startJourney(payload: {
    user_id?: number;
    origin_name: string;
    origin_lat: number;
    origin_lng: number;
    destination_name: string;
    destination_lat: number;
    destination_lng: number;
    chosen_route_id: string;
    route_name: string;
    distance_km: number;
    estimated_minutes: number;
    safety_score: number;
    risk_level: string;
    path_coordinates: [number, number][];
  }): Promise<Journey> {
    const res = await client.post<Journey>('/api/journey/start', payload);
    return res.data;
  },

  async getActiveJourney(): Promise<Journey | null> {
    const res = await client.get<Journey | null>('/api/journey/active');
    return res.data;
  },

  async updateJourneyLocation(
    journeyId: number,
    payload: { latitude: number; longitude: number; speed?: number; heading?: number }
  ): Promise<{ journey_id: number; status: string; current_safety_score: number; risk_level: string; deviation: DeviationResult }> {
    const res = await client.post(`/api/journey/${journeyId}/location`, payload);
    return res.data;
  },

  async completeJourney(journeyId: number): Promise<{ status: string; message: string }> {
    const res = await client.post(`/api/journey/${journeyId}/complete`);
    return res.data;
  },

  // SOS & Emergency
  async triggerSOS(payload: {
    user_id?: number;
    journey_id?: number;
    trigger_type: string;
    latitude: number;
    longitude: number;
    safety_score?: number;
    audio_transcript?: string;
  }): Promise<SOSIncident> {
    const res = await client.post<SOSIncident>('/api/sos', payload);
    return res.data;
  },

  async cancelSOS(payload: {
    incident_id: number;
    emergency_pin?: string;
    reason?: string;
  }): Promise<{ success: boolean; message: string }> {
    const res = await client.post('/api/sos/cancel', payload);
    return res.data;
  },

  async analyzeVoice(payload: {
    transcript: string;
    confidence?: number;
  }): Promise<VoiceAnalysisResponse> {
    const res = await client.post<VoiceAnalysisResponse>('/api/sos/voice-analysis', payload);
    return res.data;
  },

  async getActiveSOS(): Promise<SOSIncident | null> {
    const res = await client.get<SOSIncident | null>('/api/sos/active');
    return res.data;
  },

  // Community & Reports
  async getReports(category?: string): Promise<SafetyReport[]> {
    const params = category ? { category } : {};
    const res = await client.get<SafetyReport[]>('/api/reports', { params });
    return res.data;
  },

  async submitReport(payload: {
    user_id?: number;
    category: string;
    title: string;
    description?: string;
    latitude: number;
    longitude: number;
    severity: string;
  }): Promise<SafetyReport> {
    const res = await client.post<SafetyReport>('/api/reports', payload);
    return res.data;
  },

  async upvoteReport(reportId: number): Promise<{ id: number; upvotes: number; is_verified: boolean }> {
    const res = await client.post(`/api/reports/${reportId}/upvote`);
    return res.data;
  },

  async getSafetyZones(): Promise<SafetyZone[]> {
    const res = await client.get<SafetyZone[]>('/api/safety-zones');
    return res.data;
  },

  async getEmergingZones(): Promise<EmergingZone[]> {
    const res = await client.get<EmergingZone[]>('/api/safety/emerging-zones');
    return res.data;
  },

  // Trusted Contacts
  async getContacts(): Promise<TrustedContact[]> {
    const res = await client.get<TrustedContact[]>('/api/contacts');
    return res.data;
  },

  async addContact(payload: {
    name: string;
    relationship_type: string;
    phone: string;
    email?: string;
    priority: number;
  }): Promise<TrustedContact> {
    const res = await client.post<TrustedContact>('/api/contacts', payload);
    return res.data;
  },

  async deleteContact(contactId: number): Promise<{ message: string }> {
    const res = await client.delete(`/api/contacts/${contactId}`);
    return res.data;
  },

  async testContactAlert(contactId: number): Promise<{ success: boolean; contact_name: string; phone: string; message: string }> {
    const res = await client.post(`/api/contacts/${contactId}/test-alert`);
    return res.data;
  }
};
