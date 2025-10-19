/**
 * Application-wide constants and configuration
 */

// ============================================
// SUBSCRIPTION TIERS
// ============================================

export const SUBSCRIPTION_TIERS = {
  FREE: {
    name: "Free",
    price: 0,
    clientLimit: 5,
    features: [
      "Up to 5 clients",
      "Basic progress tracking",
      "Session logging",
      "Progress photos",
      "Basic metrics",
      "Public coach profile",
    ],
  },
  PRO: {
    name: "Pro",
    price: 49,
    priceYearly: 490, // ~$41/month
    clientLimit: Infinity,
    features: [
      "Everything in Free",
      "Unlimited clients",
      "AI-powered insights",
      "Semantic search",
      "Auto-generated reports",
      "Voice-to-text logging",
      "Advanced analytics",
      "Email campaigns",
      "Priority support",
    ],
  },
  ENTERPRISE: {
    name: "Enterprise",
    price: 199,
    priceYearly: 1990, // ~$166/month
    clientLimit: Infinity,
    features: [
      "Everything in Pro",
      "White-label branding",
      "Custom domain",
      "API access",
      "Multi-coach teams",
      "Advanced security",
      "Dedicated support",
      "Custom integrations",
    ],
  },
} as const;

// ============================================
// SPECIALTIES (Coach types)
// ============================================

export const COACH_SPECIALTIES = [
  { value: "fitness", label: "Fitness Training" },
  { value: "strength", label: "Strength & Conditioning" },
  { value: "nutrition", label: "Nutrition Coaching" },
  { value: "weight-loss", label: "Weight Loss" },
  { value: "muscle-gain", label: "Muscle Building" },
  { value: "wellness", label: "Wellness & Lifestyle" },
  { value: "sports-performance", label: "Sports Performance" },
  { value: "rehabilitation", label: "Rehabilitation" },
  { value: "yoga", label: "Yoga" },
  { value: "pilates", label: "Pilates" },
  { value: "crossfit", label: "CrossFit" },
  { value: "bodybuilding", label: "Bodybuilding" },
  { value: "powerlifting", label: "Powerlifting" },
  { value: "olympic-lifting", label: "Olympic Lifting" },
  { value: "calisthenics", label: "Calisthenics" },
  { value: "running", label: "Running & Endurance" },
  { value: "cycling", label: "Cycling" },
  { value: "swimming", label: "Swimming" },
  { value: "mobility", label: "Mobility & Flexibility" },
  { value: "mindfulness", label: "Mindfulness & Mental Health" },
] as const;

// ============================================
// CLIENT GOALS
// ============================================

export const CLIENT_GOALS = [
  { value: "weight-loss", label: "Weight Loss", emoji: "⬇️" },
  { value: "muscle-gain", label: "Muscle Gain", emoji: "💪" },
  { value: "performance", label: "Athletic Performance", emoji: "🏃" },
  { value: "wellness", label: "General Wellness", emoji: "🧘" },
  { value: "rehabilitation", label: "Injury Rehabilitation", emoji: "🩺" },
  { value: "maintenance", label: "Maintenance", emoji: "✅" },
  { value: "other", label: "Other", emoji: "🎯" },
] as const;

// ============================================
// SESSION TYPES
// ============================================

export const SESSION_TYPES = [
  { value: "strength", label: "Strength Training", icon: "💪" },
  { value: "cardio", label: "Cardio", icon: "🏃" },
  { value: "nutrition", label: "Nutrition Consultation", icon: "🥗" },
  { value: "check-in", label: "Check-in", icon: "📋" },
  { value: "assessment", label: "Assessment", icon: "📊" },
  { value: "other", label: "Other", icon: "📝" },
] as const;

// ============================================
// PROGRESS PHOTO TYPES
// ============================================

export const PHOTO_TYPES = [
  { value: "front", label: "Front View" },
  { value: "side", label: "Side View" },
  { value: "back", label: "Back View" },
  { value: "other", label: "Other" },
] as const;

// ============================================
// MEASUREMENT UNITS
// ============================================

export const UNITS = {
  weight: [
    { value: "kg", label: "Kilograms (kg)" },
    { value: "lbs", label: "Pounds (lbs)" },
  ],
  height: [
    { value: "cm", label: "Centimeters (cm)" },
    { value: "in", label: "Inches (in)" },
  ],
  distance: [
    { value: "km", label: "Kilometers (km)" },
    { value: "mi", label: "Miles (mi)" },
  ],
} as const;

// ============================================
// CLIENT TAGS (Presets)
// ============================================

export const CLIENT_TAG_PRESETS = [
  "beginner",
  "intermediate",
  "advanced",
  "vegan",
  "vegetarian",
  "keto",
  "paleo",
  "home-workout",
  "gym-access",
  "injury-history",
  "pregnant",
  "post-partum",
  "senior",
  "youth",
  "competitive-athlete",
  "weekend-warrior",
] as const;

// ============================================
// AI INSIGHT TYPES
// ============================================

export const INSIGHT_TYPES = [
  {
    value: "PATTERN",
    label: "Pattern",
    description: "Recurring patterns in client data",
    color: "blue",
  },
  {
    value: "RECOMMENDATION",
    label: "Recommendation",
    description: "Suggested actions based on data",
    color: "green",
  },
  {
    value: "PREDICTION",
    label: "Prediction",
    description: "Forecasted outcomes",
    color: "purple",
  },
  {
    value: "WARNING",
    label: "Warning",
    description: "Potential issues to address",
    color: "red",
  },
] as const;

// ============================================
// APP CONFIGURATION
// ============================================

export const APP_CONFIG = {
  name: "CoachOS",
  description: "AI-Powered Coaching Platform",
  url:
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.VERCEL_URL ||
    "http://localhost:3000",
  domain: "coachos.com", // Update with your actual domain
  defaultTheme: "light",
  companyName: "CoachOS Inc.",
  supportEmail: "support@coachos.com",
  social: {
    twitter: "@coachos",
    instagram: "@coachos",
    facebook: "coachos",
    linkedin: "coachos",
  },
} as const;

// ============================================
// API ROUTES
// ============================================

export const API_ROUTES = {
  auth: {
    signIn: "/api/auth/signin",
    signUp: "/api/auth/signup",
    signOut: "/api/auth/signout",
  },
  coach: {
    profile: "/api/coach/profile",
    onboarding: "/api/coach/onboarding",
  },
  clients: {
    list: "/api/clients",
    create: "/api/clients",
    get: (id: string) => `/api/clients/${id}`,
    update: (id: string) => `/api/clients/${id}`,
    delete: (id: string) => `/api/clients/${id}`,
  },
  sessions: {
    list: "/api/sessions",
    create: "/api/sessions",
    get: (id: string) => `/api/sessions/${id}`,
    update: (id: string) => `/api/sessions/${id}`,
    delete: (id: string) => `/api/sessions/${id}`,
  },
  metrics: {
    list: "/api/metrics",
    create: "/api/metrics",
  },
  photos: {
    upload: "/api/photos/upload",
    list: "/api/photos",
  },
  ai: {
    insights: "/api/ai/insights",
    search: "/api/ai/search",
    chat: "/api/ai/chat",
    generate: "/api/ai/generate",
  },
} as const;

// ============================================
// PAGINATION
// ============================================

export const PAGINATION = {
  defaultPageSize: 20,
  pageSizeOptions: [10, 20, 50, 100],
} as const;

// ============================================
// FILE UPLOAD
// ============================================

export const FILE_UPLOAD = {
  maxSize: 10 * 1024 * 1024, // 10MB
  acceptedImageTypes: ["image/jpeg", "image/png", "image/webp", "image/heic"],
  acceptedDocTypes: ["application/pdf"],
} as const;

// ============================================
// DATE FORMATS
// ============================================

export const DATE_FORMATS = {
  display: "MMM d, yyyy",
  displayWithTime: "MMM d, yyyy h:mm a",
  input: "yyyy-MM-dd",
  api: "yyyy-MM-dd'T'HH:mm:ss.SSSxxx",
} as const;

// ============================================
// REGEX PATTERNS
// ============================================

export const REGEX = {
  subdomain: /^[a-z0-9]([a-z0-9-]{1,61}[a-z0-9])?$/,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phone:
    /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/,
  url: /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/,
  hexColor: /^#[0-9A-F]{6}$/i,
} as const;

// ============================================
// RESERVED SUBDOMAINS
// ============================================

export const RESERVED_SUBDOMAINS = [
  "www",
  "app",
  "api",
  "admin",
  "blog",
  "docs",
  "help",
  "support",
  "status",
  "marketplace",
  "dashboard",
  "settings",
  "auth",
  "login",
  "signup",
  "register",
  "about",
  "contact",
  "privacy",
  "terms",
  "pricing",
  "features",
] as const;
