import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

// --- ENUMS for Type Safety ---

const UserRole = v.union(
  v.literal("client"),
  v.literal("legal_professional"),
  v.literal("admin"),
  v.literal("support_staff")
);

const UrgencyLevel = v.union(
  v.literal("low"),
  v.literal("medium"),
  v.literal("high"),
  v.literal("emergency")
);

const ComplexityLevel = v.union(
  v.literal("simple"),
  v.literal("moderate"),
  v.literal("complex")
);

const ImportanceLevel = v.union(
  v.literal("critical"),
  v.literal("important"),
  v.literal("helpful")
);

const LegalReferenceType = v.union(
  v.literal("federal_act"),
  v.literal("provincial_act"),
  v.literal("regulation"),
  v.literal("court_rule")
);

const Jurisdiction = v.union(
  v.literal("federal"),
  v.literal("alberta")
);

const ResourceType = v.union(
  v.literal("guide"),
  v.literal("form"),
  v.literal("calculator"),
  v.literal("checklist"),
  v.literal("template")
);

const DifficultyLevel = v.union(
  v.literal("beginner"),
  v.literal("intermediate"),
  v.literal("advanced")
);

const DecisionNodeType = v.union(
  v.literal("question"),
  v.literal("outcome")
);

const Recommendation = v.union(
  v.literal("self_help"),
  v.literal("lawyer_consultation"),
  v.literal("urgent_lawyer"),
  v.literal("legal_aid")
);

const GeneralResourceType = v.union(
  v.literal("article"),
  v.literal("video"),
  v.literal("podcast"),
  v.literal("tool"),
  v.literal("external_site"),
  v.literal("government_resource")
);

// --- MAIN SCHEMA DEFINITION ---

export default defineSchema({
  // --- AUTHENTICATION ---
  ...authTables,
  
  // --- USER MANAGEMENT ---
  userProfiles: defineTable({
    userId: v.id("users"),
    role: UserRole,
    firstName: v.optional(v.string()),
    lastName: v.optional(v.string()),
    phoneNumber: v.optional(v.string()),
    location: v.optional(v.object({
      city: v.string(),
      province: v.string(),
      postalCode: v.optional(v.string()),
      coordinates: v.optional(v.object({ 
        lat: v.number(), 
        lng: v.number() 
      })),
    })),
    legalInterests: v.optional(v.array(v.id("legalAreaDetails"))),
    preferredLanguages: v.optional(v.array(v.string())),
    notificationPreferences: v.object({
      email: v.boolean(),
      push: v.boolean(),
      sms: v.boolean(),
      legalUpdates: v.boolean(),
      emergencyAlerts: v.boolean(),
    }),
    searchRadius: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
    lastLoginAt: v.optional(v.number()),
    isActive: v.boolean(),
    deletedAt: v.optional(v.number()),
    privacyConsent: v.boolean(),
    termsAcceptedAt: v.optional(v.number()),
    marketingConsent: v.boolean(),
  })
    .index("by_user", ["userId"])
    .index("by_role", ["role"])
    .index("by_active", ["isActive"]),

  // --- SEPARATE FAVORITE TABLES FOR TYPE SAFETY ---
  
  userFavoriteAreas: defineTable({
    userId: v.id("users"),
    legalAreaId: v.id("legalAreaDetails"),
    addedAt: v.number(),
    notes: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
  })
    .index("by_user", ["userId"])
    .index("by_area", ["legalAreaId"])
    .index("by_user_and_area", ["userId", "legalAreaId"]),

  userFavoriteLawyers: defineTable({
    userId: v.id("users"),
    lawyerId: v.id("lawyers"),
    addedAt: v.number(),
    notes: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
  })
    .index("by_user", ["userId"])
    .index("by_lawyer", ["lawyerId"])
    .index("by_user_and_lawyer", ["userId", "lawyerId"]),

  userFavoriteServices: defineTable({
    userId: v.id("users"),
    serviceId: v.id("legalAidServices"),
    addedAt: v.number(),
    notes: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
  })
    .index("by_user", ["userId"])
    .index("by_service", ["serviceId"])
    .index("by_user_and_service", ["userId", "serviceId"]),

  userFavoriteResources: defineTable({
    userId: v.id("users"),
    resourceId: v.id("legalResources"),
    addedAt: v.number(),
    notes: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
  })
    .index("by_user", ["userId"])
    .index("by_resource", ["resourceId"])
    .index("by_user_and_resource", ["userId", "resourceId"]),

  // --- SEARCH HISTORY WITH TYPE-SAFE RELATIONS ---
  
  userSearchHistory: defineTable({
    userId: v.id("users"),
    searchQuery: v.optional(v.string()),
    filters: v.object({
      legalAreaId: v.optional(v.id("legalAreaDetails")),
      location: v.optional(v.string()),
      acceptsLegalAid: v.optional(v.boolean()),
      languages: v.optional(v.array(v.string())),
    }),
    resultsCount: v.number(),
    clickedLawyers: v.optional(v.array(v.id("lawyers"))),
    clickedServices: v.optional(v.array(v.id("legalAidServices"))),
    clickedResources: v.optional(v.array(v.id("legalResources"))),
    clickedAreas: v.optional(v.array(v.id("legalAreaDetails"))),
    searchedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_search_date", ["searchedAt"])
    .index("by_user_recent", ["userId", "searchedAt"]),

  // --- SEPARATE RECOMMENDATION TABLES ---
  
  userRecommendationAreas: defineTable({
    userId: v.id("users"),
    legalAreaId: v.id("legalAreaDetails"),
    relevanceScore: v.number(),
    reasons: v.array(v.string()),
    generatedAt: v.number(),
    clicked: v.boolean(),
    dismissed: v.optional(v.boolean()),
  })
    .index("by_user", ["userId"])
    .index("by_user_and_area", ["userId", "legalAreaId"])
    .index("by_user_relevance", ["userId", "relevanceScore"]),

  userRecommendationLawyers: defineTable({
    userId: v.id("users"),
    lawyerId: v.id("lawyers"),
    relevanceScore: v.number(),
    reasons: v.array(v.string()),
    generatedAt: v.number(),
    clicked: v.boolean(),
    dismissed: v.optional(v.boolean()),
  })
    .index("by_user", ["userId"])
    .index("by_user_and_lawyer", ["userId", "lawyerId"])
    .index("by_user_relevance", ["userId", "relevanceScore"]),

  userRecommendationServices: defineTable({
    userId: v.id("users"),
    serviceId: v.id("legalAidServices"),
    relevanceScore: v.number(),
    reasons: v.array(v.string()),
    generatedAt: v.number(),
    clicked: v.boolean(),
    dismissed: v.optional(v.boolean()),
  })
    .index("by_user", ["userId"])
    .index("by_user_and_service", ["userId", "serviceId"])
    .index("by_user_relevance", ["userId", "relevanceScore"]),

  userRecommendationResources: defineTable({
    userId: v.id("users"),
    resourceId: v.id("legalResources"),
    relevanceScore: v.number(),
    reasons: v.array(v.string()),
    generatedAt: v.number(),
    clicked: v.boolean(),
    dismissed: v.optional(v.boolean()),
  })
    .index("by_user", ["userId"])
    .index("by_user_and_resource", ["userId", "resourceId"])
    .index("by_user_relevance", ["userId", "relevanceScore"]),

  // --- MAIN LEGAL CONTENT ---
  
  legalAreaDetails: defineTable({
    slug: v.string(),
    title: v.string(),
    shortDescription: v.string(),
    fullDescription: v.string(),
    urgencyLevel: UrgencyLevel,
    complexity: ComplexityLevel,
    estimatedReadTime: v.optional(v.number()),
    lastUpdated: v.string(),
    reviewedBy: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
    isActive: v.boolean(),
  })
    .index("by_slug", ["slug"])
    .index("by_active", ["isActive"])
    .index("by_complexity", ["complexity"])
    .index("by_urgency", ["urgencyLevel"]),

  // Junction table for related areas (avoids circular references)
  legalAreaRelations: defineTable({
    fromAreaId: v.id("legalAreaDetails"),
    toAreaId: v.id("legalAreaDetails"),
    relationType: v.optional(v.union(
      v.literal("related"),
      v.literal("prerequisite"),
      v.literal("alternative"),
      v.literal("subcategory")
    )),
    order: v.optional(v.number()),
  })
    .index("by_from_area", ["fromAreaId"])
    .index("by_to_area", ["toAreaId"])
    .index("by_type", ["relationType"]),

  // --- CHILD TABLES WITH PROPER RELATIONS ---
  
  keyConsiderations: defineTable({
    legalAreaId: v.id("legalAreaDetails"),
    title: v.string(),
    description: v.string(),
    importance: ImportanceLevel,
    icon: v.optional(v.string()),
    expandedContent: v.optional(v.string()),
    order: v.number(),
    isActive: v.boolean(),
  })
    .index("by_legalAreaId", ["legalAreaId"])
    .index("by_legalAreaId_and_order", ["legalAreaId", "order"])
    .index("by_active", ["legalAreaId", "isActive"])
    .index("by_importance", ["legalAreaId", "importance"]),

  legalReferences: defineTable({
    legalAreaId: v.id("legalAreaDetails"),
    title: v.string(),
    type: LegalReferenceType,
    jurisdiction: Jurisdiction,
    url: v.optional(v.string()),
    summary: v.optional(v.string()),
    relevantSections: v.optional(v.array(v.string())),
    lastVerified: v.optional(v.string()),
    order: v.number(),
    isActive: v.boolean(),
  })
    .index("by_legalAreaId", ["legalAreaId"])
    .index("by_legalAreaId_and_order", ["legalAreaId", "order"])
    .index("by_jurisdiction", ["jurisdiction"])
    .index("by_type", ["type"]),

  commonScenarios: defineTable({
    legalAreaId: v.id("legalAreaDetails"),
    title: v.string(),
    description: v.string(),
    complexity: ComplexityLevel,
    urgency: UrgencyLevel,
    selfHelpPossible: v.boolean(),
    estimatedCost: v.optional(v.string()),
    timeframe: v.optional(v.string()),
    order: v.number(),
    isActive: v.boolean(),
  })
    .index("by_legalAreaId", ["legalAreaId"])
    .index("by_legalAreaId_and_order", ["legalAreaId", "order"])
    .index("by_complexity", ["legalAreaId", "complexity"])
    .index("by_self_help", ["selfHelpPossible"]),

  selfHelpResources: defineTable({
    legalAreaId: v.id("legalAreaDetails"),
    title: v.string(),
    type: ResourceType,
    description: v.string(),
    downloadUrl: v.optional(v.string()),
    externalUrl: v.optional(v.string()),
    prerequisites: v.optional(v.array(v.string())),
    difficulty: DifficultyLevel,
    order: v.number(),
    isActive: v.boolean(),
  })
    .index("by_legalAreaId", ["legalAreaId"])
    .index("by_legalAreaId_and_order", ["legalAreaId", "order"])
    .index("by_type", ["type"])
    .index("by_difficulty", ["legalAreaId", "difficulty"]),
  
  decisionNodes: defineTable({
    legalAreaId: v.id("legalAreaDetails"),
    question: v.string(),
    nodeId: v.string(),
    type: DecisionNodeType,
    options: v.optional(v.array(v.object({
      text: v.string(),
      nextNodeId: v.optional(v.string()),
      outcome: v.optional(v.object({
        recommendation: Recommendation,
        explanation: v.string(),
        nextSteps: v.array(v.string()),
      })),
    }))),
    order: v.number(),
    isActive: v.boolean(),
  })
    .index("by_legalAreaId", ["legalAreaId"])
    .index("by_legalAreaId_and_order", ["legalAreaId", "order"])
    .index("by_nodeId", ["legalAreaId", "nodeId"]),

  // --- SERVICE PROVIDER TABLES WITH DIRECT RELATIONS ---
  
  lawyers: defineTable({
    name: v.string(),
    firm: v.optional(v.string()),
    
    // DIRECT RELATION: Array of legal area IDs this lawyer practices
    specializationAreaIds: v.array(v.id("legalAreaDetails")),
    
    // Optional: Track primary specialization separately
    primarySpecializationId: v.optional(v.id("legalAreaDetails")),
    
    phone: v.string(),
    email: v.optional(v.string()),
    address: v.optional(v.string()),
    website: v.optional(v.string()),
    
    // Location for geographic filtering
    location: v.optional(v.object({
      city: v.string(),
      province: v.string(),
      postalCode: v.optional(v.string()),
      coordinates: v.optional(v.object({ 
        lat: v.number(), 
        lng: v.number() 
      })),
    })),
    
    rating: v.optional(v.number()),
    reviewCount: v.optional(v.number()),
    acceptsLegalAid: v.boolean(),
    languages: v.array(v.string()),
    yearsOfExperience: v.optional(v.number()),
    
    // Operational fields
    isActive: v.optional(v.boolean()),
    isVerified: v.optional(v.boolean()),
    createdAt: v.number(),
    updatedAt: v.optional(v.number()),
  })
    .index("by_legal_aid", ["acceptsLegalAid"])
    .index("by_rating", ["rating"])
    .index("by_active", ["isActive"])
    .index("by_primary_specialization", ["primarySpecializationId"]),

  legalAidServices: defineTable({
    name: v.string(),
    description: v.string(),
    serviceType: v.string(),
    
    // DIRECT RELATION: Array of legal area IDs this service covers
    legalAreaIds: v.array(v.id("legalAreaDetails")),
    
    phone: v.string(),
    email: v.optional(v.string()),
    address: v.optional(v.string()),
    website: v.optional(v.string()),
    
    // Location for geographic filtering
    location: v.optional(v.object({
      city: v.string(),
      province: v.string(),
      postalCode: v.optional(v.string()),
      coordinates: v.optional(v.object({ 
        lat: v.number(), 
        lng: v.number() 
      })),
    })),
    
    hoursOfOperation: v.optional(v.string()),
    eligibilityRequirements: v.optional(v.string()),
    isWalkInAvailable: v.boolean(),
    appointmentRequired: v.boolean(),
    languages: v.array(v.string()),
    isEmergency: v.optional(v.boolean()),
    isFree: v.optional(v.boolean()),
    
    // Geographic coverage area
    serviceArea: v.optional(v.string()),
    
    tags: v.optional(v.array(v.string())),
    
    // Operational fields
    isActive: v.optional(v.boolean()),
    isDeleted: v.optional(v.boolean()),
    createdAt: v.number(),
    updatedAt: v.optional(v.number()),
  })
    .index("by_service_type", ["serviceType"])
    .index("by_emergency", ["isEmergency"])
    .index("by_free", ["isFree"])
    .index("by_walk_in", ["isWalkInAvailable"])
    .index("by_active", ["isActive"]),

  // General resources that can apply to multiple areas
  legalResources: defineTable({
    title: v.string(),
    description: v.string(),
    type: GeneralResourceType,
    url: v.optional(v.string()),
    
    // Optional: Can be relevant to multiple areas
    legalAreaIds: v.optional(v.array(v.id("legalAreaDetails"))),
    
    tags: v.optional(v.array(v.string())),
    provider: v.optional(v.string()),
    lastUpdated: v.optional(v.string()),
    viewCount: v.optional(v.number()),
    isActive: v.boolean(),
    isFeatured: v.optional(v.boolean()),
    createdAt: v.number(),
    updatedAt: v.optional(v.number()),
  })
    .index("by_type", ["type"])
    .index("by_active", ["isActive"])
    .index("by_featured", ["isFeatured"]),
});