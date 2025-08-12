/**
 * LAWYERS CONVEX QUERIES AND MUTATIONS
 * 
 * Features:
 * - Paginated queries optimized for the LegalAreaDetailSheet component
 * - Type-safe implementation with generated Convex types
 * - Professional error handling and validation
 * - Optimized indexes for efficient querying
 */

import { query, mutation } from "./_generated/server";
import { paginationOptsValidator } from "convex/server";
import { v } from "convex/values";
import { auth } from "./auth";
import type { Doc, Id } from "./_generated/dataModel";

// --- QUERIES ---

/**
 * Get lawyers by legal area ID with pagination
 * Used by LegalAreaDetailSheet component for displaying related lawyers
 */
export const getLawyersByLegalArea = query({
  args: {
    legalAreaId: v.id("legalAreaDetails"),
    paginationOpts: paginationOptsValidator,
  },
  handler: async (ctx, args) => {
    // Query all lawyers and filter in JavaScript for array membership
    // This is necessary because Convex doesn't have native array contains for filters
    const allLawyers = await ctx.db
      .query("lawyers")
      .filter((q) => q.eq(q.field("isActive"), true))
      .collect();

    // Filter lawyers who have this legal area in their specialization array
    const matchingLawyers = allLawyers.filter(lawyer => 
      lawyer.specializationAreaIds.includes(args.legalAreaId)
    );

    // Manual pagination since we had to do client-side filtering
    const startIndex = args.paginationOpts.cursor ? 
      parseInt(args.paginationOpts.cursor) : 0;
    const numItems = args.paginationOpts.numItems;
    const endIndex = startIndex + numItems;
    
    const page = matchingLawyers.slice(startIndex, endIndex);
    const hasMore = endIndex < matchingLawyers.length;
    
    return {
      page,
      isDone: !hasMore,
      continueCursor: hasMore ? endIndex.toString() : "",
    };
  },
});

/**
 * Get all lawyers with optional filtering
 * For lawyer directory pages - OPTIMIZED with proper indexing
 */
export const getAllLawyers = query({
  args: {
    paginationOpts: paginationOptsValidator,
    filters: v.optional(v.object({
      acceptsLegalAid: v.optional(v.boolean()),
      city: v.optional(v.string()),
      province: v.optional(v.string()),
      minRating: v.optional(v.number()),
      languages: v.optional(v.array(v.string())),
    })),
  },
  handler: async (ctx, args) => {
    // BEST PRACTICE: Use the most selective index, then apply filters
    if (args.filters?.acceptsLegalAid !== undefined) {
      // Use legal aid + active compound index for best performance
      let query = ctx.db
        .query("lawyers")
        .withIndex("by_legal_aid_and_active", (q) => 
          q.eq("acceptsLegalAid", args.filters!.acceptsLegalAid!).eq("isActive", true)
        );

      // Add filters only if needed
      if (args.filters?.city) {
        query = query.filter((q) => q.eq(q.field("location.city"), args.filters!.city!));
      }
      
      if (args.filters?.province) {
        query = query.filter((q) => q.eq(q.field("location.province"), args.filters!.province!));
      }
      
      if (args.filters?.minRating !== undefined) {
        query = query.filter((q) => q.gte(q.field("rating"), args.filters!.minRating!));
      }

      const results = await query.order("desc").paginate(args.paginationOpts);

      // Handle language filtering in JavaScript
      if (args.filters?.languages && args.filters.languages.length > 0) {
        const filteredPage = results.page.filter(lawyer => 
          args.filters!.languages!.some(lang => lawyer.languages.includes(lang))
        );
        return { ...results, page: filteredPage };
      }

      return results;
    } else {
      // Use active index when legal aid is not specified
      let query = ctx.db
        .query("lawyers")
        .withIndex("by_active", (q) => q.eq("isActive", true));

      // Add filters only if needed
      if (args.filters?.city) {
        query = query.filter((q) => q.eq(q.field("location.city"), args.filters!.city!));
      }
      
      if (args.filters?.province) {
        query = query.filter((q) => q.eq(q.field("location.province"), args.filters!.province!));
      }
      
      if (args.filters?.minRating !== undefined) {
        query = query.filter((q) => q.gte(q.field("rating"), args.filters!.minRating!));
      }

      const results = await query.order("desc").paginate(args.paginationOpts);

      // Handle language filtering in JavaScript
      if (args.filters?.languages && args.filters.languages.length > 0) {
        const filteredPage = results.page.filter(lawyer => 
          args.filters!.languages!.some(lang => lawyer.languages.includes(lang))
        );
        return { ...results, page: filteredPage };
      }

      return results;
    }
  },
});

/**
 * Search lawyers by name, firm, or specialization - OPTIMIZED with proper indexing
 */
export const searchLawyers = query({
  args: {
    searchQuery: v.string(),
    paginationOpts: paginationOptsValidator,
    filters: v.optional(v.object({
      acceptsLegalAid: v.optional(v.boolean()),
      city: v.optional(v.string()),
    })),
  },
  handler: async (ctx, args) => {
    const searchTerm = args.searchQuery.toLowerCase().trim();
    
    if (searchTerm.length < 2) {
      return { page: [], isDone: true, continueCursor: "" };
    }

    // BEST PRACTICE: Use the most selective index first
    let allLawyers;
    
    if (args.filters?.acceptsLegalAid !== undefined) {
      // Use legal aid + active compound index
      let query = ctx.db
        .query("lawyers")
        .withIndex("by_legal_aid_and_active", (q) => 
          q.eq("acceptsLegalAid", args.filters!.acceptsLegalAid!).eq("isActive", true)
        );

      if (args.filters?.city) {
        query = query.filter((q) => q.eq(q.field("location.city"), args.filters!.city!));
      }

      allLawyers = await query.collect();
    } else {
      // Use active index when legal aid not specified
      let query = ctx.db
        .query("lawyers")
        .withIndex("by_active", (q) => q.eq("isActive", true));

      if (args.filters?.city) {
        query = query.filter((q) => q.eq(q.field("location.city"), args.filters!.city!));
      }

      allLawyers = await query.collect();
    }

    // Filter by search term in JavaScript (since Convex doesn't have full-text search)
    const matchingLawyers = allLawyers.filter(lawyer => {
      const name = lawyer.name?.toLowerCase() || '';
      const firm = lawyer.firm?.toLowerCase() || '';
      
      return name.includes(searchTerm) || firm.includes(searchTerm);
    });

    // Manual pagination (required since we filter in JavaScript)
    const startIndex = args.paginationOpts.cursor ? 
      parseInt(args.paginationOpts.cursor) : 0;
    const numItems = args.paginationOpts.numItems;
    const endIndex = startIndex + numItems;
    
    const page = matchingLawyers.slice(startIndex, endIndex);
    const hasMore = endIndex < matchingLawyers.length;
    
    return {
      page,
      isDone: !hasMore,
      continueCursor: hasMore ? endIndex.toString() : "",
    };
  },
});

/**
 * Get a single lawyer by ID
 * For lawyer detail pages
 */
export const getLawyerById = query({
  args: { lawyerId: v.id("lawyers") },
  handler: async (ctx, args) => {
    const lawyer = await ctx.db.get(args.lawyerId);
    
    if (!lawyer || !lawyer.isActive) {
      return null;
    }

    return lawyer;
  },
});

/**
 * Get lawyers by their primary specialization
 */
export const getLawyersByPrimarySpecialization = query({
  args: {
    specializationId: v.id("legalAreaDetails"),
    paginationOpts: paginationOptsValidator,
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("lawyers")
      .withIndex("by_primary_specialization", (q) => 
        q.eq("primarySpecializationId", args.specializationId)
      )
      .filter((q) => q.eq(q.field("isActive"), true))
      .order("desc")
      .paginate(args.paginationOpts);
  },
});

/**
 * Get lawyers who accept legal aid - OPTIMIZED with proper indexing
 */
export const getLegalAidLawyers = query({
  args: { 
    paginationOpts: paginationOptsValidator,
    location: v.optional(v.object({
      city: v.optional(v.string()),
      province: v.optional(v.string()),
    }))
  },
  handler: async (ctx, args) => {
    // BEST PRACTICE: Use the legal aid + active compound index first
    let query = ctx.db
      .query("lawyers")
      .withIndex("by_legal_aid_and_active", (q) => 
        q.eq("acceptsLegalAid", true).eq("isActive", true)
      );

    // Add location filters if provided
    if (args.location?.city) {
      query = query.filter((q) => q.eq(q.field("location.city"), args.location!.city!));
    }
    
    if (args.location?.province) {
      query = query.filter((q) => q.eq(q.field("location.province"), args.location!.province!));
    }

    return await query.order("desc").paginate(args.paginationOpts);
  },
});

/**
 * Get top-rated lawyers - OPTIMIZED with proper indexing
 */
export const getTopRatedLawyers = query({
  args: { 
    paginationOpts: paginationOptsValidator,
    minReviewCount: v.optional(v.number())
  },
  handler: async (ctx, args) => {
    // BEST PRACTICE: Use compound index for active + rating
    let query = ctx.db
      .query("lawyers")
      .withIndex("by_active_and_rating", (q) => 
        q.eq("isActive", true).gte("rating", 4.0)
      );

    // Add review count filter if specified
    if (args.minReviewCount !== undefined) {
      query = query.filter((q) => q.gte(q.field("reviewCount"), args.minReviewCount!));
    }

    return await query.order("desc").paginate(args.paginationOpts);
  },
});

// --- MUTATIONS ---

/**
 * Track lawyer interaction for analytics
 * Called when user clicks on lawyer contact info
 */
export const trackLawyerInteraction = mutation({
  args: {
    lawyerId: v.id("lawyers"),
    interactionType: v.union(
      v.literal("phone_call"),
      v.literal("email"),
      v.literal("website"),
      v.literal("profile_view")
    ),
    searchContext: v.optional(v.object({
      searchQuery: v.optional(v.string()),
      legalAreaId: v.optional(v.id("legalAreaDetails")),
      source: v.optional(v.string()), // "detail_sheet", "directory", "search"
    })),
  },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    
    if (!userId) {
      throw new Error("Authentication required to track interactions");
    }

    // Verify lawyer exists
    const lawyer = await ctx.db.get(args.lawyerId);
    if (!lawyer) {
      throw new Error("Lawyer not found");
    }

    // Update user search history with lawyer click
    if (args.searchContext?.searchQuery || args.searchContext?.legalAreaId) {
      // Find recent search history entry to update
      const recentSearch = await ctx.db
        .query("userSearchHistory")
        .withIndex("by_user_recent", (q) => 
          q.eq("userId", userId).gt("searchedAt", Date.now() - 5 * 60 * 1000) // Last 5 minutes
        )
        .first();

      if (recentSearch) {
        const clickedLawyers = recentSearch.clickedLawyers || [];
        if (!clickedLawyers.includes(args.lawyerId)) {
          await ctx.db.patch(recentSearch._id, {
            clickedLawyers: [...clickedLawyers, args.lawyerId],
          });
        }
      }
    }

    return { success: true, timestamp: Date.now() };
  },
});

/**
 * Toggle lawyer favorite status
 * Called when user favorites/unfavorites a lawyer
 */
export const toggleLawyerFavorite = mutation({
  args: {
    lawyerId: v.id("lawyers"),
    notes: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    
    if (!userId) {
      throw new Error("Authentication required to manage favorites");
    }

    // Check if lawyer exists and is active
    const lawyer = await ctx.db.get(args.lawyerId);
    if (!lawyer || !lawyer.isActive) {
      throw new Error("Lawyer not found or inactive");
    }

    // Check if already favorited
    const existingFavorite = await ctx.db
      .query("userFavoriteLawyers")
      .withIndex("by_user_and_lawyer", (q) => 
        q.eq("userId", userId).eq("lawyerId", args.lawyerId)
      )
      .first();

    if (existingFavorite) {
      // Remove from favorites
      await ctx.db.delete(existingFavorite._id);
      return { action: "removed", timestamp: Date.now() };
    } else {
      // Add to favorites
      await ctx.db.insert("userFavoriteLawyers", {
        userId,
        lawyerId: args.lawyerId,
        addedAt: Date.now(),
        notes: args.notes,
        tags: args.tags,
      });
      return { action: "added", timestamp: Date.now() };
    }
  },
});

/**
 * Get user's favorite lawyers
 */
export const getUserFavoriteLawyers = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    
    if (!userId) {
      return { page: [], isDone: true, continueCursor: "" };
    }

    const favorites = await ctx.db
      .query("userFavoriteLawyers")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .paginate(args.paginationOpts);

    // Get lawyer details for each favorite
    const favoritesWithLawyers = await Promise.all(
      favorites.page.map(async (favorite) => {
        const lawyer = await ctx.db.get(favorite.lawyerId);
        return {
          favorite,
          lawyer,
        };
      })
    );

    return {
      ...favorites,
      page: favoritesWithLawyers.filter(item => item.lawyer && item.lawyer.isActive),
    };
  },
});

/**
 * Check if lawyer is favorited by current user
 */
export const isLawyerFavorited = query({
  args: { lawyerId: v.id("lawyers") },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    
    if (!userId) {
      return false;
    }

    const favorite = await ctx.db
      .query("userFavoriteLawyers")
      .withIndex("by_user_and_lawyer", (q) => 
        q.eq("userId", userId).eq("lawyerId", args.lawyerId)
      )
      .first();

    return !!favorite;
  },
});

/**
 * Get all favorite lawyer IDs for the current user (for efficient UI state management)
 */
export const getUserFavoriteLawyerIds = query({
  args: {},
  handler: async (ctx) => {
    const userId = await auth.getUserId(ctx);
    
    if (!userId) {
      return [];
    }

    const favorites = await ctx.db
      .query("userFavoriteLawyers")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    return favorites.map(fav => fav.lawyerId);
  },
});