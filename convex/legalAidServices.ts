/**
 * LEGAL AID SERVICES CONVEX QUERIES AND MUTATIONS
 * 
 * Features:
 * - Simple queries optimized for small dataset
 * - Type-safe implementation with generated Convex types
 * - Following lawyers.ts best practices
 */

import { query } from "./_generated/server";
import { paginationOptsValidator } from "convex/server";
import { v } from "convex/values";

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