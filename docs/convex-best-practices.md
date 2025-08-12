# Convex Best Practices

This document outlines production-ready patterns for working with Convex in this project, including type safety, indexing strategies, and performance optimization techniques.

## Full-Stack Type Safety

### Schema Definition and Generated Types
1. **Schema Definition**: All data structures defined in `convex/schema.ts` with TypeScript validators
2. **Generated Types**: `npx convex dev` automatically generates `convex/_generated/dataModel.d.ts`
3. **Frontend Integration**: Import and use `Doc<"tablename">` and `Id<"tablename">` types throughout React Native components
4. **Backend Functions**: Use generated types in queries, mutations, and actions for complete type safety

### Type Import Examples
```typescript
// ✅ CORRECT: Import generated types
import { Doc, Id } from "../convex/_generated/dataModel";

// Use in components
type LawyerProps = {
  lawyer: Doc<"lawyers">;
  onPress: (lawyerId: Id<"lawyers">) => void;
};

// Use in Convex functions
export const getLawyer = query({
  args: { lawyerId: v.id("lawyers") },
  handler: async (ctx, args): Promise<Doc<"lawyers"> | null> => {
    return await ctx.db.get(args.lawyerId);
  },
});
```

## Performance Optimization Patterns

### Strategic Index Usage (Officially Validated)
The `lawyers.ts` file demonstrates production-ready optimization patterns validated by Convex experts:

```typescript
// ✅ CORRECT: Use .withIndex() for performance
export const searchLawyers = query({
  args: {
    searchTerm: v.optional(v.string()),
    specialization: v.optional(v.string()),
    location: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    let lawyersQuery = ctx.db.query("lawyers");
    
    // Strategic index usage - prioritize .withIndex() over .filter()
    if (args.specialization) {
      lawyersQuery = lawyersQuery.withIndex("by_specialization", 
        q => q.eq("specialization", args.specialization));
    }
    
    if (args.location) {
      lawyersQuery = lawyersQuery.withIndex("by_location", 
        q => q.eq("location", args.location));
    }
    
    const lawyers = await lawyersQuery.collect();
    
    // Apply text search as final filter for performance
    if (args.searchTerm) {
      return lawyers.filter(lawyer => 
        lawyer.name.toLowerCase().includes(args.searchTerm!.toLowerCase()) ||
        lawyer.firm?.toLowerCase().includes(args.searchTerm!.toLowerCase())
      );
    }
    
    return lawyers;
  },
});
```

### Index Strategy Best Practices

#### ✅ DO:
- **Compound Indexes**: Use compound indexes for frequently queried field combinations
- **Selective Filtering**: Apply `.withIndex()` first, then `.filter()` for text search
- **Production Scale**: Design for 1000+ datasets from the start

```typescript
// Schema index definitions
export default defineSchema({
  lawyers: defineTable({
    // ... fields
  })
    .index("by_specialization", ["specialization"])
    .index("by_location", ["location"])
    .index("by_rating", ["rating"])
    .index("by_specialization_location", ["specialization", "location"]),
});
```

#### ❌ DON'T:
- **Over-filtering**: Avoid multiple `.filter()` calls without indexes
- **Text Search First**: Don't apply text search before indexed queries
- **Missing Indexes**: Don't query frequently used fields without indexes

## Favorites System Architecture

### Separate Tables for Type Safety
```typescript
// ✅ CORRECT: Separate favorite tables
userFavoriteLawyers: defineTable({
  userId: v.id("users"),
  lawyerId: v.id("lawyers"),
  createdAt: v.number(),
}).index("by_user", ["userId"]).index("by_lawyer", ["lawyerId"]),

userFavoriteServices: defineTable({
  userId: v.id("users"),
  serviceId: v.id("legalAidServices"),
  createdAt: v.number(),
}).index("by_user", ["userId"]).index("by_service", ["serviceId"]),
```

### Toggle Mutations Pattern
```typescript
export const toggleFavoriteLawyer = mutation({
  args: { lawyerId: v.id("lawyers") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const userId = identity.subject as Id<"users">;
    
    const existing = await ctx.db
      .query("userFavoriteLawyers")
      .withIndex("by_user", q => q.eq("userId", userId))
      .filter(q => q.eq(q.field("lawyerId"), args.lawyerId))
      .first();

    if (existing) {
      await ctx.db.delete(existing._id);
      return false; // Removed from favorites
    } else {
      await ctx.db.insert("userFavoriteLawyers", {
        userId,
        lawyerId: args.lawyerId,
        createdAt: Date.now(),
      });
      return true; // Added to favorites
    }
  },
});
```

## Query Optimization Techniques

### Batch Favorite ID Queries
```typescript
// ✅ CORRECT: Efficient batch ID loading
export const getUserFavoriteLawyerIds = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const userId = identity.subject as Id<"users">;
    const favorites = await ctx.db
      .query("userFavoriteLawyers")
      .withIndex("by_user", q => q.eq("userId", userId))
      .collect();

    return favorites.map(fav => fav.lawyerId);
  },
});
```

### Pagination Best Practices
```typescript
export const getPaginatedLawyers = query({
  args: {
    cursor: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = Math.min(args.limit ?? 20, 100);
    
    let query = ctx.db.query("lawyers").order("desc");
    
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

## Authentication Security Patterns

### User Validation in Mutations
```typescript
// ✅ CORRECT: Always validate authentication
export const createUserData = mutation({
  args: { /* ... */ },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }
    
    const userId = identity.subject as Id<"users">;
    // Continue with authenticated operations...
  },
});
```

### Optional Authentication in Queries
```typescript
// ✅ CORRECT: Handle optional authentication
export const getPublicLawyers = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    const userId = identity?.subject as Id<"users"> | undefined;
    
    const lawyers = await ctx.db.query("lawyers").collect();
    
    // Add user-specific data if authenticated
    if (userId) {
      const favorites = await ctx.db
        .query("userFavoriteLawyers")
        .withIndex("by_user", q => q.eq("userId", userId))
        .collect();
      
      const favoriteIds = new Set(favorites.map(f => f.lawyerId));
      
      return lawyers.map(lawyer => ({
        ...lawyer,
        isFavorite: favoriteIds.has(lawyer._id),
      }));
    }
    
    return lawyers.map(lawyer => ({
      ...lawyer,
      isFavorite: false,
    }));
  },
});
```

## Common Pitfalls to Avoid

### ❌ DON'T: Direct mutations without validation
```typescript
// BAD: No authentication check
export const badMutation = mutation({
  handler: async (ctx, args) => {
    // Missing authentication validation
    await ctx.db.insert("lawyers", args);
  },
});
```

### ❌ DON'T: Multiple filters without indexes
```typescript
// BAD: Performance issue
const lawyers = await ctx.db
  .query("lawyers")
  .filter(q => q.eq(q.field("location"), "Calgary"))
  .filter(q => q.eq(q.field("specialization"), "Criminal"))
  .collect();
```

### ❌ DON'T: Editing generated files
```typescript
// BAD: Never edit generated files
// File: convex/_generated/dataModel.d.ts
// This file is auto-generated - changes will be lost!
```

## Development Workflow Integration

### Essential Startup Sequence
1. **Always start `npx convex dev` first** - Generates types and watches schema changes
2. **Wait for type generation** - Ensure `_generated/` files exist before starting app
3. **Use generated types everywhere** - Import from `convex/_generated`
4. **Test with real data** - Use Convex dashboard for data management

### Schema Change Protocol
1. Update `convex/schema.ts`
2. Wait for `npx convex dev` to regenerate types
3. Update affected queries/mutations
4. Update frontend components with new types
5. Test thoroughly before committing