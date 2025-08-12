# Database Schema

This document provides a comprehensive overview of the Convex database schema, including table relationships, indexing strategies, and data modeling patterns for the legal aid application.

## Schema Overview

The database is designed to support a comprehensive legal aid application with user management, legal resources, lawyer directories, and personalized recommendations.

### Core Architecture Principles
- **Type Safety**: All schemas use TypeScript validators for compile-time safety
- **Performance**: Strategic indexing for optimized queries
- **Scalability**: Designed for 1000+ records per table
- **Relationships**: Foreign keys with proper referential integrity
- **User-Centric**: Separate tables for user-specific data (favorites, history, recommendations)

## Core Tables

### Users Table
Extended Convex Auth users table with custom fields for the legal application.

```typescript
users: defineTable({
  // Convex Auth fields (automatically managed)
  // _id, email, emailVerified, name, image, etc.
  
  // Custom application fields
  role: v.optional(v.union(v.literal("user"), v.literal("admin"), v.literal("lawyer"))),
  location: v.optional(v.string()), // City or province
  preferredLanguage: v.optional(v.union(v.literal("en"), v.literal("fr"))),
  phoneNumber: v.optional(v.string()),
  isPhoneVerified: v.optional(v.boolean()),
  notificationPreferences: v.optional(v.object({
    email: v.boolean(),
    push: v.boolean(),
    sms: v.boolean(),
  })),
  profileCompleted: v.optional(v.boolean()),
  lastActiveAt: v.optional(v.number()),
  createdAt: v.number(),
  updatedAt: v.number(),
})
  .index("by_email", ["email"])
  .index("by_location", ["location"])
  .index("by_role", ["role"])
  .index("by_last_active", ["lastActiveAt"]),
```

#### Usage Patterns
- **Authentication**: Integration with Convex Auth for OAuth, email/phone OTP
- **Profile Management**: Extended user data for personalization
- **Location-Based Services**: Location field for regional legal resources
- **Role-Based Access**: Different permissions for users, admins, and verified lawyers

### Legal Area Details
Main legal information with urgency levels and complexity ratings.

```typescript
legalAreaDetails: defineTable({
  title: v.string(),
  description: v.string(),
  urgencyLevel: v.union(
    v.literal("low"),      // General information, no time pressure
    v.literal("medium"),   // Important but not urgent
    v.literal("high"),     // Time-sensitive legal matter
    v.literal("critical")  // Emergency legal situation
  ),
  complexity: v.union(
    v.literal("simple"),    // Self-help resources available
    v.literal("moderate"),  // May need professional guidance
    v.literal("complex")    // Requires legal representation
  ),
  category: v.string(), // e.g., "Criminal", "Family", "Employment"
  subcategory: v.optional(v.string()), // e.g., "DUI", "Divorce", "Wrongful Termination"
  selfHelpResources: v.array(v.object({
    title: v.string(),
    description: v.string(),
    url: v.optional(v.string()),
    resourceType: v.union(v.literal("form"), v.literal("guide"), v.literal("checklist")),
  })),
  whenToSeekHelp: v.array(v.string()), // List of warning signs
  averageCosts: v.optional(v.object({
    low: v.number(),
    high: v.number(),
    currency: v.string(),
  })),
  timeToResolution: v.optional(v.string()), // e.g., "2-6 months"
  tags: v.array(v.string()), // Searchable tags
  relatedAreas: v.array(v.id("legalAreaDetails")), // Related legal topics
  isActive: v.boolean(),
  viewCount: v.optional(v.number()),
  createdAt: v.number(),
  updatedAt: v.number(),
})
  .index("by_category", ["category"])
  .index("by_urgency", ["urgencyLevel"])
  .index("by_complexity", ["complexity"])
  .index("by_active", ["isActive"])
  .index("by_subcategory", ["subcategory"])
  .index("by_category_urgency", ["category", "urgencyLevel"])
  .index("by_view_count", ["viewCount"]),
```

#### Usage Patterns
- **Content Management**: Comprehensive legal area information
- **Search & Discovery**: Multi-field search with urgency/complexity filters
- **User Guidance**: Self-help resources and professional referral triggers
- **Analytics**: View counting for popular legal areas

### Lawyers Directory
Legal professionals with specializations, ratings, and comprehensive contact information.

```typescript
lawyers: defineTable({
  name: v.string(),
  email: v.string(),
  phone: v.optional(v.string()),
  firm: v.optional(v.string()),
  firmWebsite: v.optional(v.string()),
  specialization: v.string(), // Primary specialization
  secondarySpecializations: v.array(v.string()), // Additional areas of practice
  location: v.string(), // City, Province format
  address: v.optional(v.object({
    street: v.string(),
    city: v.string(),
    province: v.string(),
    postalCode: v.string(),
  })),
  bio: v.optional(v.string()),
  education: v.array(v.object({
    institution: v.string(),
    degree: v.string(),
    year: v.optional(v.number()),
  })),
  barAdmission: v.object({
    province: v.string(),
    year: v.number(),
    number: v.optional(v.string()),
  }),
  languages: v.array(v.string()), // Languages spoken
  rating: v.optional(v.number()), // Average rating out of 5
  reviewCount: v.optional(v.number()),
  yearsExperience: v.optional(v.number()),
  feeStructure: v.optional(v.object({
    hourlyRate: v.optional(v.object({
      min: v.number(),
      max: v.number(),
    })),
    consultationFee: v.optional(v.number()),
    contingencyAvailable: v.optional(v.boolean()),
    paymentPlansAvailable: v.optional(v.boolean()),
  })),
  availability: v.optional(v.object({
    acceptingNewClients: v.boolean(),
    consultationWaitTime: v.optional(v.string()), // e.g., "1-2 weeks"
  })),
  contactPreferences: v.object({
    email: v.boolean(),
    phone: v.boolean(),
    inPerson: v.boolean(),
    videoCall: v.boolean(),
  }),
  badges: v.array(v.string()), // e.g., "Top Rated", "Quick Response"
  isVerified: v.boolean(),
  isActive: v.boolean(),
  profileViews: v.optional(v.number()),
  lastUpdated: v.number(),
  createdAt: v.number(),
})
  .index("by_specialization", ["specialization"])
  .index("by_location", ["location"])
  .index("by_rating", ["rating"])
  .index("by_active", ["isActive"])
  .index("by_verified", ["isVerified"])
  .index("by_accepting_clients", ["availability.acceptingNewClients"])
  .index("by_specialization_location", ["specialization", "location"])
  .index("by_location_rating", ["location", "rating"])
  .index("by_profile_views", ["profileViews"]),
```

#### Performance Optimization Features
- **Strategic Indexing**: Compound indexes for common query patterns
- **Efficient Filtering**: Location and specialization-first queries
- **Production Scale**: Validated for 1000+ lawyer profiles

### Legal Aid Services
Service providers with location data, availability, and service details.

```typescript
legalAidServices: defineTable({
  name: v.string(),
  description: v.string(),
  serviceType: v.union(
    v.literal("legal_aid"),      // Free legal representation
    v.literal("clinic"),         // Legal clinic services  
    v.literal("helpline"),       // Phone/email support
    v.literal("mediation"),      // Alternative dispute resolution
    v.literal("self_help"),      // Self-help resources
    v.literal("advocacy")        // Rights advocacy organization
  ),
  servicesOffered: v.array(v.string()), // Specific services provided
  eligibilityCriteria: v.array(v.string()), // Who qualifies for services
  location: v.string(), // City, Province
  address: v.optional(v.object({
    street: v.string(),
    city: v.string(),
    province: v.string(),
    postalCode: v.string(),
  })),
  contactInfo: v.object({
    phone: v.optional(v.string()),
    email: v.optional(v.string()),
    website: v.optional(v.string()),
    fax: v.optional(v.string()),
  }),
  hours: v.optional(v.object({
    monday: v.optional(v.string()),
    tuesday: v.optional(v.string()),
    wednesday: v.optional(v.string()),
    thursday: v.optional(v.string()),
    friday: v.optional(v.string()),
    saturday: v.optional(v.string()),
    sunday: v.optional(v.string()),
  })),
  languages: v.array(v.string()), // Languages supported
  specializations: v.array(v.string()), // Legal areas covered
  fees: v.optional(v.object({
    isFree: v.boolean(),
    slidingScale: v.optional(v.boolean()),
    description: v.optional(v.string()),
  })),
  accessibility: v.optional(v.object({
    wheelchairAccessible: v.optional(v.boolean()),
    assistiveDevices: v.optional(v.boolean()),
    interpreterServices: v.optional(v.boolean()),
  })),
  applicationProcess: v.optional(v.string()), // How to apply for services
  waitTime: v.optional(v.string()), // Expected wait time
  rating: v.optional(v.number()),
  reviewCount: v.optional(v.number()),
  isActive: v.boolean(),
  lastVerified: v.optional(v.number()), // When information was last verified
  createdAt: v.number(),
  updatedAt: v.number(),
})
  .index("by_service_type", ["serviceType"])
  .index("by_location", ["location"])
  .index("by_specialization", ["specializations"])
  .index("by_free_services", ["fees.isFree"])
  .index("by_active", ["isActive"])
  .index("by_location_type", ["location", "serviceType"])
  .index("by_rating", ["rating"]),
```

## User Management Tables

### Favorites System
Separate tables for each resource type to ensure type safety and optimal performance.

#### User Favorite Areas
```typescript
userFavoriteAreas: defineTable({
  userId: v.id("users"),
  legalAreaId: v.id("legalAreaDetails"),
  createdAt: v.number(),
})
  .index("by_user", ["userId"])
  .index("by_legal_area", ["legalAreaId"])
  .index("by_user_area", ["userId", "legalAreaId"]),
```

#### User Favorite Lawyers
```typescript
userFavoriteLawyers: defineTable({
  userId: v.id("users"),
  lawyerId: v.id("lawyers"),
  notes: v.optional(v.string()), // User's private notes
  createdAt: v.number(),
})
  .index("by_user", ["userId"])
  .index("by_lawyer", ["lawyerId"])
  .index("by_user_lawyer", ["userId", "lawyerId"]),
```

#### User Favorite Services  
```typescript
userFavoriteServices: defineTable({
  userId: v.id("users"),
  serviceId: v.id("legalAidServices"),
  createdAt: v.number(),
})
  .index("by_user", ["userId"])
  .index("by_service", ["serviceId"])
  .index("by_user_service", ["userId", "serviceId"]),
```

### User Activity Tracking

#### Search History
```typescript
userSearchHistory: defineTable({
  userId: v.id("users"),
  searchTerm: v.string(),
  searchType: v.union(v.literal("lawyers"), v.literal("services"), v.literal("areas")),
  filters: v.optional(v.object({
    location: v.optional(v.string()),
    specialization: v.optional(v.string()),
    serviceType: v.optional(v.string()),
  })),
  resultCount: v.number(),
  clickedResultId: v.optional(v.string()), // ID of clicked result
  searchedAt: v.number(),
})
  .index("by_user", ["userId"])
  .index("by_user_type", ["userId", "searchType"])
  .index("by_search_term", ["searchTerm"])
  .index("by_searched_at", ["searchedAt"]),
```

### Recommendation System

#### User Recommendation Areas
```typescript
userRecommendationAreas: defineTable({
  userId: v.id("users"),
  legalAreaId: v.id("legalAreaDetails"),
  score: v.number(), // Recommendation confidence score (0-1)
  reasons: v.array(v.string()), // Why this was recommended
  basedOn: v.union(
    v.literal("search_history"),
    v.literal("favorites"),
    v.literal("location"),
    v.literal("similar_users")
  ),
  createdAt: v.number(),
  viewedAt: v.optional(v.number()),
  dismissedAt: v.optional(v.number()),
})
  .index("by_user", ["userId"])
  .index("by_user_score", ["userId", "score"])
  .index("by_legal_area", ["legalAreaId"])
  .index("by_created_at", ["createdAt"]),
```

#### User Recommendation Lawyers
```typescript
userRecommendationLawyers: defineTable({
  userId: v.id("users"),
  lawyerId: v.id("lawyers"),
  score: v.number(),
  reasons: v.array(v.string()),
  basedOn: v.union(
    v.literal("specialization_match"),
    v.literal("location_proximity"),
    v.literal("rating"),
    v.literal("availability")
  ),
  createdAt: v.number(),
  viewedAt: v.optional(v.number()),
  contactedAt: v.optional(v.number()),
})
  .index("by_user", ["userId"])
  .index("by_user_score", ["userId", "score"])
  .index("by_lawyer", ["lawyerId"]),
```

#### User Recommendation Services
```typescript
userRecommendationServices: defineTable({
  userId: v.id("users"),
  serviceId: v.id("legalAidServices"),
  score: v.number(),
  reasons: v.array(v.string()),
  basedOn: v.union(
    v.literal("location_match"),
    v.literal("service_type"),
    v.literal("eligibility"),
    v.literal("similar_needs")
  ),
  createdAt: v.number(),
  viewedAt: v.optional(v.number()),
  appliedAt: v.optional(v.number()),
})
  .index("by_user", ["userId"])
  .index("by_user_score", ["userId", "score"])
  .index("by_service", ["serviceId"]),
```

## Indexing Strategy

### Compound Indexes for Performance
Strategic compound indexes optimize common query patterns:

```typescript
// Examples of optimized compound indexes
.index("by_specialization_location", ["specialization", "location"])
.index("by_category_urgency", ["category", "urgencyLevel"])
.index("by_location_type", ["location", "serviceType"])
.index("by_user_score", ["userId", "score"])
```

### Index Usage Best Practices

#### ✅ DO: Use indexes for filtering
```typescript
// CORRECT: Use indexed fields first
export const searchLawyers = query({
  handler: async (ctx, args) => {
    let query = ctx.db.query("lawyers");
    
    // Use indexed field first
    if (args.specialization) {
      query = query.withIndex("by_specialization", 
        q => q.eq("specialization", args.specialization));
    }
    
    // Apply additional filters
    const results = await query.collect();
    return args.location 
      ? results.filter(lawyer => lawyer.location === args.location)
      : results;
  },
});
```

#### ❌ DON'T: Filter before using indexes
```typescript
// INCORRECT: Inefficient filtering
const lawyers = await ctx.db
  .query("lawyers")
  .filter(q => q.eq(q.field("location"), args.location)) // Not indexed first
  .filter(q => q.eq(q.field("specialization"), args.specialization))
  .collect();
```

## Data Relationships

### Relationship Patterns

#### One-to-Many Relationships
```typescript
// User has many favorite lawyers
userFavoriteLawyers: {
  userId: v.id("users"),     // Foreign key to users
  lawyerId: v.id("lawyers"), // Foreign key to lawyers
}

// Legal area has many related areas
legalAreaDetails: {
  relatedAreas: v.array(v.id("legalAreaDetails")), // Self-referential
}
```

#### Many-to-Many Relationships
```typescript
// Lawyers can have multiple specializations
// Legal areas can have multiple lawyers
// Implemented through query logic and arrays

lawyers: {
  specialization: v.string(),              // Primary
  secondarySpecializations: v.array(v.string()), // Additional
}
```

### Referential Integrity Patterns
```typescript
// Validation in mutations
export const addFavoriteLawyer = mutation({
  args: { lawyerId: v.id("lawyers") },
  handler: async (ctx, args) => {
    // Verify lawyer exists
    const lawyer = await ctx.db.get(args.lawyerId);
    if (!lawyer) {
      throw new Error("Lawyer not found");
    }
    
    // Verify user is authenticated
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Authentication required");
    }
    
    const userId = identity.subject as Id<"users">;
    
    // Check for existing favorite
    const existing = await ctx.db
      .query("userFavoriteLawyers")
      .withIndex("by_user_lawyer", q => 
        q.eq("userId", userId).eq("lawyerId", args.lawyerId))
      .first();
      
    if (existing) {
      throw new Error("Lawyer already in favorites");
    }
    
    // Create favorite
    return await ctx.db.insert("userFavoriteLawyers", {
      userId,
      lawyerId: args.lawyerId,
      createdAt: Date.now(),
    });
  },
});
```

## Data Migration and Seeding

### Schema Migration Pattern
```typescript
// migrations/001_add_lawyer_badges.ts
import { internalMutation } from "../_generated/server";

export const addLawyerBadges = internalMutation({
  handler: async (ctx) => {
    const lawyers = await ctx.db.query("lawyers").collect();
    
    for (const lawyer of lawyers) {
      const badges = [];
      
      // Add badges based on existing data
      if (lawyer.rating && lawyer.rating >= 4.5) {
        badges.push("Top Rated");
      }
      
      if (lawyer.yearsExperience && lawyer.yearsExperience >= 10) {
        badges.push("Experienced");
      }
      
      // Update lawyer with badges
      await ctx.db.patch(lawyer._id, { badges });
    }
  },
});
```

### Data Seeding
```typescript
// seed/lawyers.ts
export const seedLawyers = internalMutation({
  handler: async (ctx) => {
    const lawyersData = [
      {
        name: "Sarah Johnson",
        email: "sarah@johnsonlaw.ca",
        specialization: "Family Law",
        location: "Calgary, AB",
        rating: 4.8,
        isVerified: true,
        isActive: true,
        createdAt: Date.now(),
      },
      // More seed data...
    ];
    
    for (const lawyer of lawyersData) {
      await ctx.db.insert("lawyers", lawyer);
    }
  },
});
```

## Query Optimization Patterns

### Efficient Pagination
```typescript
export const getPaginatedLawyers = query({
  args: {
    cursor: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = Math.min(args.limit ?? 20, 100);
    
    let query = ctx.db
      .query("lawyers")
      .withIndex("by_rating") // Use appropriate index
      .order("desc");
    
    if (args.cursor) {
      query = query.filter(q => q.lt(q.field("_creationTime"), parseInt(args.cursor!)));
    }
    
    const lawyers = await query.take(limit + 1);
    
    const hasMore = lawyers.length > limit;
    const items = hasMore ? lawyers.slice(0, -1) : lawyers;
    const nextCursor = hasMore ? items[items.length - 1]._creationTime.toString() : null;
    
    return { items, nextCursor, hasMore };
  },
});
```

### Batch Operations
```typescript
export const getFavoritesByUser = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return { lawyers: [], services: [], areas: [] };

    const userId = identity.subject as Id<"users">;
    
    // Batch all favorite queries
    const [favoriteLawyers, favoriteServices, favoriteAreas] = await Promise.all([
      ctx.db.query("userFavoriteLawyers")
        .withIndex("by_user", q => q.eq("userId", userId))
        .collect(),
      ctx.db.query("userFavoriteServices")
        .withIndex("by_user", q => q.eq("userId", userId))
        .collect(),
      ctx.db.query("userFavoriteAreas")
        .withIndex("by_user", q => q.eq("userId", userId))
        .collect(),
    ]);
    
    return {
      lawyers: favoriteLawyers.map(f => f.lawyerId),
      services: favoriteServices.map(f => f.serviceId),
      areas: favoriteAreas.map(f => f.legalAreaId),
    };
  },
});
```

## Security and Privacy

### User Data Protection
- **Authentication Required**: All user-specific operations validate authentication
- **Data Isolation**: User data is properly scoped to authenticated user
- **No Sensitive Data**: Personal information is stored securely with appropriate validation

### Query Security Pattern
```typescript
export const getUserData = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return null; // No authentication, no data
    }
    
    const userId = identity.subject as Id<"users">;
    
    // Only return data for authenticated user
    return await ctx.db.get(userId);
  },
});
```

## Analytics and Monitoring

### Usage Tracking
```typescript
export const trackLegalAreaView = mutation({
  args: { legalAreaId: v.id("legalAreaDetails") },
  handler: async (ctx, args) => {
    // Increment view count
    const area = await ctx.db.get(args.legalAreaId);
    if (area) {
      await ctx.db.patch(args.legalAreaId, {
        viewCount: (area.viewCount ?? 0) + 1,
      });
    }
    
    // Track user view if authenticated
    const identity = await ctx.auth.getUserIdentity();
    if (identity) {
      const userId = identity.subject as Id<"users">;
      
      // Update user's last active time
      await ctx.db.patch(userId, {
        lastActiveAt: Date.now(),
      });
    }
  },
});
```

This comprehensive schema provides the foundation for a scalable, type-safe legal aid application with robust user management, efficient search capabilities, and personalized recommendations.