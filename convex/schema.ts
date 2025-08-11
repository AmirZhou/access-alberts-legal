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

  // LEGAL AREA DATA TABLES FOR DETAILED CONTENT
  legalAreaDetails: defineTable({
    slug: v.string(),
    title: v.string(),
    shortDescription: v.string(),
    fullDescription: v.string(),
    urgencyLevel: v.union(v.literal("low"), v.literal("medium"), v.literal("high"), v.literal("emergency")),
    complexity: v.union(v.literal("simple"), v.literal("moderate"), v.literal("complex")),
    estimatedReadTime: v.number(),
    lastUpdated: v.number(), // Unix timestamp
    reviewedBy: v.string(),
    tags: v.array(v.string()),
    relatedAreas: v.array(v.string()),
    isActive: v.boolean(),
    createdAt: v.number(), // Unix timestamp
  })
    .index("by_slug", ["slug"])
    .index("by_urgency", ["urgencyLevel"])
    .index("by_complexity", ["complexity"])
    .index("by_active", ["isActive"])
    .index("by_urgency_and_complexity", ["urgencyLevel", "complexity"])
    .index("by_active_and_urgency", ["isActive", "urgencyLevel"]),

  keyConsiderations: defineTable({
    legalAreaSlug: v.string(), // Reference to legal area slug
    title: v.string(),
    description: v.string(),
    importance: v.union(v.literal("critical"), v.literal("important"), v.literal("helpful")),
    icon: v.string(),
    expandedContent: v.optional(v.string()),
    order: v.number(),
    isActive: v.boolean(),
  })
    .index("by_legal_area", ["legalAreaSlug"])
    .index("by_importance", ["importance"])
    .index("by_order", ["legalAreaSlug", "order"])
    .index("by_legal_area_and_active", ["legalAreaSlug", "isActive"]),

  legalReferences: defineTable({
    legalAreaSlug: v.string(), // Reference to legal area slug
    title: v.string(),
    type: v.union(v.literal("federal_act"), v.literal("provincial_act"), v.literal("regulation"), v.literal("case_law"), v.literal("other")),
    jurisdiction: v.union(v.literal("federal"), v.literal("alberta"), v.literal("municipal"), v.literal("other")),
    url: v.string(),
    summary: v.string(),
    relevantSections: v.array(v.string()),
    lastVerified: v.number(), // Unix timestamp
    order: v.number(),
    isActive: v.boolean(),
  })
    .index("by_legal_area", ["legalAreaSlug"])
    .index("by_type", ["type"])
    .index("by_jurisdiction", ["jurisdiction"])
    .index("by_order", ["legalAreaSlug", "order"])
    .index("by_legal_area_and_active", ["legalAreaSlug", "isActive"]),

  commonScenarios: defineTable({
    legalAreaSlug: v.string(), // Reference to legal area slug
    title: v.string(),
    description: v.string(),
    complexity: v.union(v.literal("simple"), v.literal("moderate"), v.literal("complex")),
    urgency: v.union(v.literal("low"), v.literal("medium"), v.literal("high"), v.literal("emergency")),
    selfHelpPossible: v.boolean(),
    estimatedCost: v.string(),
    timeframe: v.string(),
    order: v.number(),
    isActive: v.boolean(),
  })
    .index("by_legal_area", ["legalAreaSlug"])
    .index("by_complexity", ["complexity"])
    .index("by_urgency", ["urgency"])
    .index("by_self_help", ["selfHelpPossible"])
    .index("by_order", ["legalAreaSlug", "order"])
    .index("by_legal_area_and_active", ["legalAreaSlug", "isActive"]),

  selfHelpResources: defineTable({
    legalAreaSlug: v.string(), // Reference to legal area slug
    title: v.string(),
    type: v.union(v.literal("guide"), v.literal("form"), v.literal("calculator"), v.literal("checklist"), v.literal("other")),
    description: v.string(),
    downloadUrl: v.optional(v.string()),
    externalUrl: v.optional(v.string()),
    prerequisites: v.array(v.string()),
    difficulty: v.union(v.literal("beginner"), v.literal("intermediate"), v.literal("advanced")),
    order: v.number(),
    isActive: v.boolean(),
  })
    .index("by_legal_area", ["legalAreaSlug"])
    .index("by_type", ["type"])
    .index("by_difficulty", ["difficulty"])
    .index("by_order", ["legalAreaSlug", "order"])
    .index("by_legal_area_and_active", ["legalAreaSlug", "isActive"]),

  decisionNodes: defineTable({
    legalAreaSlug: v.string(), // Reference to legal area slug
    nodeId: v.string(), // Unique identifier for this node (e.g., "q1", "q2")
    question: v.string(),
    type: v.union(v.literal("question"), v.literal("outcome")),
    options: v.optional(v.array(v.object({
      text: v.string(),
      nextNodeId: v.optional(v.string()),
      outcome: v.optional(v.object({
        recommendation: v.union(v.literal("self_help"), v.literal("lawyer_consultation"), v.literal("urgent_lawyer"), v.literal("mediation"), v.literal("other")),
        explanation: v.string(),
        nextSteps: v.array(v.string()),
      })),
    }))),
    outcome: v.optional(v.object({
      recommendation: v.union(v.literal("self_help"), v.literal("lawyer_consultation"), v.literal("urgent_lawyer"), v.literal("mediation"), v.literal("other")),
      explanation: v.string(),
      nextSteps: v.array(v.string()),
    })),
    order: v.number(),
    isActive: v.boolean(),
  })
    .index("by_legal_area", ["legalAreaSlug"])
    .index("by_node_id", ["legalAreaSlug", "nodeId"])
    .index("by_order", ["legalAreaSlug", "order"])
    .index("by_legal_area_and_active", ["legalAreaSlug", "isActive"]),
});
