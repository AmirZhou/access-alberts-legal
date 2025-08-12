/**
 * LEGAL AID SERVICES CONVEX QUERIES AND MUTATIONS
 * 
 * Features:
 * - Simple queries optimized for small dataset
 * - Type-safe implementation with generated Convex types
 * - Following lawyers.ts best practices
 */

import { query, mutation } from "./_generated/server";
import { paginationOptsValidator } from "convex/server";
import { v } from "convex/values";
import { auth } from "./auth";

// --- QUERIES ---

/**
 * Get services by legal area ID with pagination
 * Used by LegalAreaDetailSheet component for displaying related services
 */
export const getServicesByLegalArea = query({
  args: {
    legalAreaId: v.id("legalAreaDetails"),
    paginationOpts: paginationOptsValidator,
  },
  handler: async (ctx, args) => {
    // Query all services and filter in JavaScript for array membership
    // This is necessary because Convex doesn't have native array contains for filters
    const allServices = await ctx.db
      .query("legalAidServices")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .collect();

    // Filter services who have this legal area in their coverage array
    const matchingServices = allServices.filter(service => 
      service.legalAreaIds.includes(args.legalAreaId)
    );

    // Manual pagination since we had to do client-side filtering
    const startIndex = args.paginationOpts.cursor ? 
      parseInt(args.paginationOpts.cursor) : 0;
    const numItems = args.paginationOpts.numItems;
    const endIndex = startIndex + numItems;
    
    const page = matchingServices.slice(startIndex, endIndex);
    const hasMore = endIndex < matchingServices.length;
    
    return {
      page,
      isDone: !hasMore,
      continueCursor: hasMore ? endIndex.toString() : "",
    };
  },
});

/**
 * Get all services with optional filtering
 * For service directory pages
 */
export const getAllServices = query({
  args: {
    paginationOpts: paginationOptsValidator,
    filters: v.optional(v.object({
      isFree: v.optional(v.boolean()),
      isEmergency: v.optional(v.boolean()),
      city: v.optional(v.string()),
      province: v.optional(v.string()),
    })),
  },
  handler: async (ctx, args) => {
    // Use active index as base
    let query = ctx.db
      .query("legalAidServices")
      .withIndex("by_active", (q) => q.eq("isActive", true));

    // Add filters
    if (args.filters?.isFree !== undefined) {
      query = query.filter((q) => q.eq(q.field("isFree"), args.filters!.isFree!));
    }
    
    if (args.filters?.isEmergency !== undefined) {
      query = query.filter((q) => q.eq(q.field("isEmergency"), args.filters!.isEmergency!));
    }
    
    if (args.filters?.city) {
      query = query.filter((q) => q.eq(q.field("location.city"), args.filters!.city!));
    }
    
    if (args.filters?.province) {
      query = query.filter((q) => q.eq(q.field("location.province"), args.filters!.province!));
    }

    return await query.order("desc").paginate(args.paginationOpts);
  },
});

/**
 * Get a single service by ID
 */
export const getServiceById = query({
  args: { serviceId: v.id("legalAidServices") },
  handler: async (ctx, args) => {
    const service = await ctx.db.get(args.serviceId);
    
    if (!service || !service.isActive) {
      return null;
    }

    return service;
  },
});

/**
 * Get emergency services
 */
export const getEmergencyServices = query({
  args: { 
    paginationOpts: paginationOptsValidator,
    location: v.optional(v.object({
      city: v.optional(v.string()),
      province: v.optional(v.string()),
    }))
  },
  handler: async (ctx, args) => {
    let query = ctx.db
      .query("legalAidServices")
      .withIndex("by_emergency", (q) => q.eq("isEmergency", true));

    // Add location filters if provided
    if (args.location?.city) {
      query = query.filter((q) => q.eq(q.field("location.city"), args.location!.city!));
    }
    
    if (args.location?.province) {
      query = query.filter((q) => q.eq(q.field("location.province"), args.location!.province!));
    }

    return await query
      .filter((q) => q.eq(q.field("isActive"), true))
      .order("desc")
      .paginate(args.paginationOpts);
  },
});

/**
 * Search services - client-side filtering (acceptable for 28 services)
 */
export const searchServices = query({
  args: {
    searchQuery: v.string(),
    paginationOpts: paginationOptsValidator,
    filters: v.optional(v.object({
      isFree: v.optional(v.boolean()),
      isEmergency: v.optional(v.boolean()),
      city: v.optional(v.string()),
    })),
  },
  handler: async (ctx, args) => {
    const searchTerm = args.searchQuery.toLowerCase().trim();
    if (searchTerm.length < 2) {
      return { page: [], isDone: true, continueCursor: "" };
    }

    // Get all active services with filters
    let query = ctx.db
      .query("legalAidServices")
      .withIndex("by_active", (q) => q.eq("isActive", true));

    if (args.filters?.isFree !== undefined) {
      query = query.filter((q) => q.eq(q.field("isFree"), args.filters!.isFree!));
    }
    if (args.filters?.isEmergency !== undefined) {
      query = query.filter((q) => q.eq(q.field("isEmergency"), args.filters!.isEmergency!));
    }
    if (args.filters?.city) {
      query = query.filter((q) => q.eq(q.field("location.city"), args.filters!.city!));
    }

    const allServices = await query.collect();

    // Client-side search filtering (OK for small dataset)
    const matchingServices = allServices.filter(service => {
      const name = service.name?.toLowerCase() || '';
      const description = service.description?.toLowerCase() || '';
      return name.includes(searchTerm) || description.includes(searchTerm);
    });

    // Manual pagination
    const startIndex = args.paginationOpts.cursor ? parseInt(args.paginationOpts.cursor) : 0;
    const endIndex = startIndex + args.paginationOpts.numItems;
    const page = matchingServices.slice(startIndex, endIndex);
    
    return {
      page,
      isDone: endIndex >= matchingServices.length,
      continueCursor: endIndex < matchingServices.length ? endIndex.toString() : "",
    };
  },
});

// --- MUTATIONS ---

/**
 * Track service interaction - stores in userSearchHistory table
 */
export const trackServiceInteraction = mutation({
  args: {
    serviceId: v.id("legalAidServices"),
    interactionType: v.union(v.literal("phone_call"), v.literal("email"), v.literal("website")),
    searchContext: v.optional(v.object({
      searchQuery: v.optional(v.string()),
    })),
  },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) return { success: true, timestamp: Date.now() };

    // Store interaction in search history
    await ctx.db.insert("userSearchHistory", {
      userId,
      searchQuery: args.searchContext?.searchQuery,
      filters: {}, // Empty filters object as required by schema
      searchedAt: Date.now(),
      clickedServices: [args.serviceId],
      resultsCount: 1,
    });

    return { success: true, timestamp: Date.now() };
  },
});

/**
 * Toggle service favorite - uses existing userFavoriteServices table
 */
export const toggleServiceFavorite = mutation({
  args: {
    serviceId: v.id("legalAidServices"),
  },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) {
      throw new Error("Authentication required");
    }

    const existingFavorite = await ctx.db
      .query("userFavoriteServices")
      .withIndex("by_user_and_service", (q) => 
        q.eq("userId", userId).eq("serviceId", args.serviceId)
      )
      .first();

    if (existingFavorite) {
      await ctx.db.delete(existingFavorite._id);
      return { action: "removed", timestamp: Date.now() };
    } else {
      await ctx.db.insert("userFavoriteServices", {
        userId,
        serviceId: args.serviceId,
        addedAt: Date.now(),
      });
      return { action: "added", timestamp: Date.now() };
    }
  },
});

/**
 * Check if a service is favorited by the current user
 */
export const isServiceFavorited = query({
  args: { serviceId: v.id("legalAidServices") },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    
    if (!userId) {
      return false;
    }

    const favorite = await ctx.db
      .query("userFavoriteServices")
      .withIndex("by_user_and_service", (q) => 
        q.eq("userId", userId).eq("serviceId", args.serviceId)
      )
      .first();

    return favorite !== null;
  },
});

/**
 * Get all favorite service IDs for the current user (for efficient UI state management)
 */
export const getUserFavoriteServiceIds = query({
  args: {},
  handler: async (ctx) => {
    const userId = await auth.getUserId(ctx);
    
    if (!userId) {
      return [];
    }

    const favorites = await ctx.db
      .query("userFavoriteServices")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    return favorites.map(fav => fav.serviceId);
  },
});