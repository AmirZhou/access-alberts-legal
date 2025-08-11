import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

// Professional-grade enums for type safety and consistency
const LegalCategory = v.union(
  v.literal("family_law"),
  v.literal("criminal_law"),
  v.literal("immigration"),
  v.literal("employment"),
  v.literal("housing"),
  v.literal("civil_rights"),
  v.literal("consumer_protection"),
  v.literal("small_claims"),
  v.literal("emergency_legal_help")
);

const UserRole = v.union(
  v.literal("client"),
  v.literal("legal_professional"),
  v.literal("admin"),
  v.literal("support_staff")
);

export default defineSchema({
  // Authentication tables
  ...authTables,
  
  // PROFESSIONAL USER MANAGEMENT TABLES WITH PROPER VALIDATION
  userProfiles: defineTable({
    userId: v.id("users"),
    role: UserRole,
    // PROPER STRING VALIDATION - Critical for production
    firstName: v.optional(v.string()), // Max 50 chars - validate in mutations
    lastName: v.optional(v.string()),  // Max 50 chars - validate in mutations
    phoneNumber: v.optional(v.string()), // Regex validation in mutations
    
    // Location with proper constraints
    location: v.optional(v.object({
      city: v.string(),           // Max 100 chars
      province: v.string(),       // Max 50 chars - should be enum in production
      postalCode: v.optional(v.string()), // Canadian postal code format
      coordinates: v.optional(v.object({
        lat: v.number(),
        lng: v.number(),
      })),
    })),
    
    // Using enums for type safety
    legalInterests: v.array(LegalCategory),
    preferredLanguages: v.array(v.string()), // ISO language codes
    
    notificationPreferences: v.object({
      email: v.boolean(),
      push: v.boolean(),
      sms: v.boolean(),
      legalUpdates: v.boolean(),
      emergencyAlerts: v.boolean(),
    }),
    
    searchRadius: v.optional(v.number()), // 1-100 km, validate in mutations
    
    // PROFESSIONAL AUDIT FIELDS - CRITICAL
    createdAt: v.number(),
    updatedAt: v.number(),
    lastLoginAt: v.optional(v.number()),
    isActive: v.boolean(),
    deletedAt: v.optional(v.number()), // Soft delete pattern
    
    // Privacy and compliance
    privacyConsent: v.boolean(),
    termsAcceptedAt: v.optional(v.number()),
    marketingConsent: v.boolean(),
  })
    .index("by_user", ["userId"])
    .index("by_role", ["role"])
    .index("by_active", ["isActive"])
    .index("by_location", ["location.city", "location.province"]), // Optimized for location search
  
  userFavorites: defineTable({
    userId: v.id("users"),
    itemType: v.union(v.literal("lawyer"), v.literal("legalAidService"), v.literal("legalResource")),
    itemId: v.string(),
    addedAt: v.number(),
    notes: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
  }).index("by_user", ["userId"])
    .index("by_user_and_type", ["userId", "itemType"])
    .index("by_user_and_item", ["userId", "itemId"]),
  
  userSearchHistory: defineTable({
    userId: v.id("users"),
    searchType: v.string(), // "lawyer", "legalAid", "resource"
    searchQuery: v.optional(v.string()),
    filters: v.object({
      specialty: v.optional(v.array(v.string())),
      location: v.optional(v.string()),
      acceptsLegalAid: v.optional(v.boolean()),
      languages: v.optional(v.array(v.string())),
      rating: v.optional(v.number()),
      category: v.optional(v.string()),
    }),
    resultsCount: v.number(),
    clickedResults: v.array(v.string()),
    searchedAt: v.number(),
  }).index("by_user", ["userId"])
    .index("by_user_and_type", ["userId", "searchType"]),
  
  userRecommendations: defineTable({
    userId: v.id("users"),
    itemType: v.union(v.literal("lawyer"), v.literal("legalAidService"), v.literal("legalResource")),
    itemId: v.string(), // Keep as string for flexibility, but handle conversion in queries
    relevanceScore: v.number(),
    reasons: v.array(v.string()),
    generatedAt: v.number(),
    clicked: v.boolean(),
  }).index("by_user", ["userId"])
    .index("by_user_and_type", ["userId", "itemType"]),

  // Legal content tables
  legalResources: defineTable({
    title: v.string(),
    description: v.string(),
    category: v.string(),
    type: v.string(), // "resource", "guide", "form", "service"
    url: v.optional(v.string()),
    phone: v.optional(v.string()),
    email: v.optional(v.string()),
    address: v.optional(v.string()),
    tags: v.array(v.string()),
    isEmergency: v.boolean(),
    isFree: v.boolean(),
    eligibilityRequirements: v.optional(v.string()),
    hoursOfOperation: v.optional(v.string()),
    languages: v.optional(v.array(v.string())),
    serviceArea: v.optional(v.string()), // Calgary, Edmonton, Province-wide, etc.
    lastUpdated: v.optional(v.number()),
    createdAt: v.number(),
  }).index("by_category", ["category"])
    .index("by_emergency", ["isEmergency"])
    .index("by_free", ["isFree"])
    .index("by_type", ["type"])
    .index("by_service_area", ["serviceArea"])
    .index("by_category_and_emergency", ["category", "isEmergency"])
    .index("by_category_and_free", ["category", "isFree"])
    .index("by_emergency_and_free", ["isEmergency", "isFree"])
    .index("by_category_and_service_area", ["category", "serviceArea"])
    .index("by_emergency_and_service_area", ["isEmergency", "serviceArea"]),
  
  lawyers: defineTable({
    name: v.string(),
    firm: v.optional(v.string()),
    specialties: v.array(v.string()),
    phone: v.string(),
    email: v.optional(v.string()),
    address: v.optional(v.string()),
    website: v.optional(v.string()),
    rating: v.optional(v.number()),
    reviewCount: v.optional(v.number()),
    acceptsLegalAid: v.boolean(),
    languages: v.array(v.string()),
    yearsOfExperience: v.optional(v.number()),
    createdAt: v.number(),
  }).index("by_legal_aid", ["acceptsLegalAid"])
    .index("by_rating", ["rating"])
    .index("by_name", ["name"])
    .index("by_legal_aid_and_rating", ["acceptsLegalAid", "rating"])
    .index("by_experience", ["yearsOfExperience"]),
  
  legalAidServices: defineTable({
    name: v.string(),
    description: v.string(),
    serviceType: v.string(), // "clinic", "program", "hotline"
    phone: v.string(),
    email: v.optional(v.string()),
    address: v.optional(v.string()),
    website: v.optional(v.string()),
    hoursOfOperation: v.optional(v.string()),
    eligibilityRequirements: v.optional(v.string()),
    areasOfLaw: v.array(v.string()),
    isWalkInAvailable: v.boolean(),
    appointmentRequired: v.boolean(),
    languages: v.array(v.string()),
    // Missing fields that code expects
    isEmergency: v.optional(v.boolean()),
    isFree: v.optional(v.boolean()),
    serviceArea: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
    isDeleted: v.optional(v.boolean()),
    createdAt: v.number(),
  }).index("by_service_type", ["serviceType"])
    .index("by_walk_in", ["isWalkInAvailable"])
    .index("by_appointment", ["appointmentRequired"])
    .index("by_service_type_and_walk_in", ["serviceType", "isWalkInAvailable"])
    .index("by_name", ["name"])
    .index("by_emergency", ["isEmergency"])
    .index("by_free", ["isFree"]),
  
  categories: defineTable({
    name: v.string(),
    description: v.string(),
    icon: v.string(),
    color: v.string(),
    isEmergency: v.boolean(),
    albertaSpecificInfo: v.optional(v.string()),
    commonIssues: v.array(v.string()),
    relatedStatutes: v.optional(v.array(v.string())),
    governmentResources: v.optional(v.array(v.string())),
    priorityLevel: v.optional(v.number()), // 1-5, with 1 being highest priority
    createdAt: v.number(),
  }).index("by_emergency", ["isEmergency"])
    .index("by_name", ["name"])
    .index("by_priority", ["priorityLevel"]),
});
