export type SafetyStatus = 'SAFE' | 'ELEVATED_RISK' | 'CRITICAL';
export type RiskLevel = 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
export type JourneyStatus = 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'DEVIATED' | 'EMERGENCY' | 'CANCELLED';

export interface RiskFactor {
  name: string;
  impact: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
  weight: number;
  description: string;
}

export interface RiskScoreResponse {
  risk_score: number;
  safety_score: number;
  risk_level: RiskLevel;
  confidence: number;
  factors: RiskFactor[];
  recommendation: string;
}

export interface RouteOption {
  id: string;
  name: string;
  distance_km: number;
  estimated_minutes: number;
  safety_score: number;
  risk_level: RiskLevel;
  incident_count: number;
  lighting_score: number;
  crowd_score: number;
  high_risk_zones_count: number;
  is_recommended: boolean;
  ai_recommendation_reason: string;
  path_coordinates: [number, number][];
}

export interface Journey {
  id: number;
  user_id: number;
  origin_name: string;
  origin_lat: number;
  origin_lng: number;
  destination_name: string;
  destination_lat: number;
  destination_lng: number;
  status: JourneyStatus;
  chosen_route_id: string;
  route_name: string;
  distance_km: number;
  estimated_minutes: number;
  current_safety_score: number;
  risk_level: RiskLevel;
  planned_route_geojson?: string;
  started_at: string;
  completed_at?: string;
  created_at: string;
}

export interface DeviationResult {
  is_deviated: boolean;
  deviation_meters: number;
  threshold_meters: number;
  current_safety_score: number;
  original_safety_score: number;
  warning_message?: string;
  severity: 'NONE' | 'WARNING' | 'CRITICAL';
  suggested_action: string;
}

export interface TrustedContact {
  id: number;
  user_id: number;
  name: string;
  relationship_type: string;
  phone: string;
  email?: string;
  priority: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SafetyReport {
  id: number;
  user_id?: number;
  category: string;
  title: string;
  description?: string;
  latitude: number;
  longitude: number;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  severity_score: number;
  is_verified: boolean;
  upvotes: number;
  status: string;
  created_at: string;
}

export interface SafetyZone {
  id: number;
  name: string;
  zone_type: 'POLICE_STATION' | 'HOSPITAL' | 'WELL_LIT_HUB' | 'HIGH_RISK_ZONE' | 'DANGER_CLUSTER';
  description?: string;
  latitude: number;
  longitude: number;
  radius_meters: number;
  safety_rating: number;
  is_safe_haven: boolean;
  contact_phone?: string;
  open_hours: string;
}

export interface EmergingZone {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radius_meters: number;
  report_count: number;
  recent_increase_pct: number;
  dominant_category: string;
  risk_level: string;
  recommendation: string;
  ai_insight: string;
}

export interface ContactNotificationStatus {
  contact_id: number;
  name: string;
  phone: string;
  relationship: string;
  priority: number;
  status: string;
  channel: string;
  payload_preview?: string;
}

export interface SOSIncident {
  id: number;
  user_id: number;
  journey_id?: number;
  trigger_type: string;
  status: string;
  latitude: number;
  longitude: number;
  safety_score_at_trigger: number;
  risk_level: string;
  audio_transcript?: string;
  escalation_level: number;
  notifications_sent: ContactNotificationStatus[];
  created_at: string;
  updated_at: string;
}

export interface QuickStats {
  overall_safety_score: number;
  active_journeys_count: number;
  trusted_contacts_count: number;
  nearby_reports_count: number;
  safe_havens_count: number;
  emerging_risk_zones_count: number;
}

export interface RecentAlert {
  id: string;
  type: string;
  title: string;
  message: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  timestamp: string;
  location_name?: string;
}

export interface DashboardData {
  user_name: string;
  current_safety_score: number;
  safety_status: SafetyStatus;
  stats: QuickStats;
  active_journey?: Journey | null;
  trusted_contacts: TrustedContact[];
  recent_alerts: RecentAlert[];
  emerging_zones: EmergingZone[];
  nearby_safe_zones: SafetyZone[];
}

export interface VoiceAnalysisResponse {
  transcript: string;
  classification: 'NORMAL' | 'WARNING' | 'DISTRESS';
  confidence: number;
  detected_keywords: string[];
  is_emergency: boolean;
  ai_rationale: string;
}
