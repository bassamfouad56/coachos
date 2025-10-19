/**
 * Global TypeScript type definitions for CoachOS
 */

import type { Prisma } from "@prisma/client";

// ============================================
// DATABASE TYPES (from Prisma)
// ============================================

// Include relations for common queries
export type CoachWithRelations = Prisma.CoachGetPayload<{
  include: {
    user: true;
    clients: {
      include: {
        client: true;
      };
    };
    _count: {
      select: {
        clients: true;
        sessions: true;
        insights: true;
      };
    };
  };
}>;

export type ClientWithRelations = Prisma.ClientGetPayload<{
  include: {
    user: true;
    coaches: {
      include: {
        coach: true;
      };
    };
    metrics: {
      orderBy: {
        date: "desc";
      };
      take: 1;
    };
    photos: {
      orderBy: {
        date: "desc";
      };
      take: 1;
    };
    _count: {
      select: {
        sessions: true;
        metrics: true;
        photos: true;
      };
    };
  };
}>;

export type CoachClientWithRelations = Prisma.CoachClientGetPayload<{
  include: {
    client: true;
    coach: true;
  };
}>;

export type SessionWithRelations = Prisma.TrainingSessionGetPayload<{
  include: {
    coach: true;
    client: true;
  };
}>;

export type MetricWithClient = Prisma.ClientMetricGetPayload<{
  include: {
    client: true;
  };
}>;

// ============================================
// AUTH TYPES
// ============================================

export type UserRole = "SUPER_ADMIN" | "COACH" | "CLIENT";

export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  role: UserRole;
  coachId?: string;
  clientId?: string;
}

export interface Session {
  user: AuthUser;
  expires: string;
}

// ============================================
// SUBSCRIPTION TYPES
// ============================================

export type SubscriptionTier = "FREE" | "PRO" | "ENTERPRISE";

export interface SubscriptionLimits {
  clientLimit: number;
  features: string[];
}

export interface SubscriptionInfo {
  tier: SubscriptionTier;
  status: "active" | "canceled" | "past_due" | "trialing";
  currentPeriodEnd?: Date;
  trialEndsAt?: Date;
  limits: SubscriptionLimits;
}

// ============================================
// CLIENT TYPES
// ============================================

export interface ClientDemographics {
  age?: number;
  gender?: "male" | "female" | "other" | "prefer-not-to-say";
  height?: number; // cm
  startWeight?: number; // kg or lbs
  unit?: "metric" | "imperial";
}

export interface ClientGoals {
  type:
    | "weight-loss"
    | "muscle-gain"
    | "performance"
    | "wellness"
    | "rehabilitation"
    | "other";
  target?: number;
  timeline?: string;
  description?: string;
}

export interface MedicalHistory {
  injuries?: string[];
  conditions?: string[];
  medications?: string[];
  notes?: string;
}

export interface ClientProfile {
  demographics?: ClientDemographics;
  goals?: ClientGoals;
  medicalHistory?: MedicalHistory;
  notes?: string;
  tags?: string[];
}

// ============================================
// SESSION TYPES
// ============================================

export type SessionType =
  | "strength"
  | "cardio"
  | "nutrition"
  | "check-in"
  | "assessment"
  | "other";

export interface Exercise {
  name: string;
  sets?: number;
  reps?: number;
  weight?: number;
  unit?: "lbs" | "kg";
  duration?: number; // seconds or minutes
  distance?: number; // km or miles
  notes?: string;
}

export interface TrainingSessionData {
  date: Date;
  type: SessionType;
  duration?: number; // minutes
  exercises?: Exercise[];
  notes?: string;
  tags?: string[];
}

// ============================================
// METRICS TYPES
// ============================================

export interface BodyMetrics {
  weight?: number;
  bodyFat?: number; // percentage
  muscleMass?: number;
}

export interface Measurements {
  chest?: number;
  waist?: number;
  hips?: number;
  leftArm?: number;
  rightArm?: number;
  leftThigh?: number;
  rightThigh?: number;
  unit?: "cm" | "in";
}

export interface CustomMetrics {
  energy?: number; // 1-10
  sleep?: number; // 1-10
  stress?: number; // 1-10
  adherence?: number; // percentage
  [key: string]: number | undefined;
}

export interface ClientMetricData {
  date: Date;
  bodyMetrics?: BodyMetrics;
  measurements?: Measurements;
  custom?: CustomMetrics;
  inBodyData?: Record<string, any>;
  inBodyScanUrl?: string;
  notes?: string;
}

// ============================================
// PROGRESS PHOTO TYPES
// ============================================

export type PhotoType = "front" | "side" | "back" | "other";

export interface ProgressPhotoData {
  url: string;
  date: Date;
  type: PhotoType;
  notes?: string;
}

// ============================================
// AI INSIGHT TYPES
// ============================================

export type InsightType = "PATTERN" | "RECOMMENDATION" | "PREDICTION" | "WARNING";

export interface AIInsightData {
  type: InsightType;
  title: string;
  description: string;
  confidence: number; // 0-1
  metadata?: Record<string, any>;
}

export interface AISearchResult {
  id: string;
  content: string;
  similarity: number;
  metadata: {
    clientName?: string;
    date?: string;
    type?: string;
  };
}

// ============================================
// COACH PROFILE TYPES
// ============================================

export interface BrandColors {
  primary: string;
  secondary: string;
  accent: string;
}

export interface SocialLinks {
  instagram?: string;
  facebook?: string;
  youtube?: string;
  twitter?: string;
  linkedin?: string;
  website?: string;
}

export interface CoachProfile {
  name: string;
  bio?: string;
  specialties: string[];
  credentials?: string[];
  phone?: string;
  location?: string;
  website?: string;
  subdomain: string;
  logo?: string;
  coverImage?: string;
  brandColors?: BrandColors;
  socialLinks?: SocialLinks;
  timezone?: string;
}

// ============================================
// DASHBOARD TYPES
// ============================================

export interface DashboardStats {
  totalClients: number;
  activeClients: number;
  sessionsThisWeek: number;
  sessionsThisMonth: number;
  clientsOnTrack: number; // % making progress
  avgClientProgress: number; // average progress toward goals
}

export interface ClientProgress {
  clientId: string;
  clientName: string;
  goalType: string;
  startDate: Date;
  latestMetric?: {
    weight?: number;
    bodyFat?: number;
    date: Date;
  };
  progressPercentage: number; // % toward goal
  onTrack: boolean;
}

export interface RecentActivity {
  id: string;
  type: "session" | "metric" | "photo" | "insight";
  clientName: string;
  description: string;
  timestamp: Date;
}

// ============================================
// ANALYTICS TYPES
// ============================================

export interface AnalyticsData {
  period: "week" | "month" | "year";
  sessions: {
    total: number;
    byType: Record<SessionType, number>;
    trend: number; // percentage change
  };
  clients: {
    total: number;
    active: number;
    new: number;
    churn: number;
  };
  engagement: {
    avgSessionsPerClient: number;
    avgSessionDuration: number;
    checkInRate: number; // percentage
  };
}

// ============================================
// API RESPONSE TYPES
// ============================================

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code?: string;
    details?: Record<string, any>;
  };
  pagination?: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface SearchParams extends PaginationParams {
  query?: string;
  filters?: Record<string, any>;
}

// ============================================
// FORM TYPES
// ============================================

export interface OnboardingFormData {
  // Profile
  name: string;
  bio?: string;
  specialties: string[];
  credentials?: string[];
  phone?: string;
  location?: string;

  // Subdomain
  subdomain: string;

  // Branding
  brandColors?: BrandColors;
  logo?: string;
  coverImage?: string;
}

export interface ClientFormData {
  name: string;
  email: string;
  phone?: string;
  demographics?: ClientDemographics;
  goals?: ClientGoals;
  medicalHistory?: MedicalHistory;
  notes?: string;
  tags?: string[];
}

export interface SessionFormData {
  clientId: string;
  date: Date | string;
  type: SessionType;
  duration?: number;
  exercises?: Exercise[];
  notes?: string;
  tags?: string[];
}

export interface MetricFormData {
  clientId: string;
  date: Date | string;
  weight?: number;
  bodyFat?: number;
  muscleMass?: number;
  measurements?: Measurements;
  custom?: CustomMetrics;
  notes?: string;
}

// ============================================
// COMPONENT PROP TYPES
// ============================================

export interface NavItem {
  title: string;
  href: string;
  icon?: React.ComponentType<{ className?: string }>;
  badge?: string | number;
  disabled?: boolean;
}

export interface TableColumn<T> {
  key: keyof T | string;
  title: string;
  sortable?: boolean;
  render?: (value: any, row: T) => React.ReactNode;
  width?: string;
}

export interface ChartDataPoint {
  date: string;
  value: number;
  label?: string;
}

// ============================================
// UTILITY TYPES
// ============================================

export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;
export type Awaitable<T> = T | Promise<T>;

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

// ============================================
// EXPORT ALL PRISMA TYPES
// ============================================

export type {
  User,
  Coach,
  Client,
  CoachClient,
  TrainingSession,
  ClientMetric,
  ProgressPhoto,
  AIInsight,
  AnalyticsEvent,
  ClientStatus,
} from "@prisma/client";
