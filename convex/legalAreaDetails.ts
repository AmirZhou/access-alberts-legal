/**
 * LEGAL AREA DETAILS QUERIES - CONVEX BEST PRACTICES
 * 
 * Following Convex recommendations:
 * - Use .withIndex() efficiently over .filter
 * - Apply pagination with .paginate() instead of .collect() for scalability
 * - Parallel data fetching with Promise.all
 * - Proper type safety with generated types
 * - Only use .collect() when result sets are guaranteed to be small
 */

import { query } from "./_generated/server";
import { paginationOptsValidator } from "convex/server";
import { v } from "convex/values";
import type { Doc } from "./_generated/dataModel";

/**
 * Get paginated legal areas for home page display
 */
export const getLegalAreasPaginated = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("legalAreaDetails")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .order("desc")
      .paginate(args.paginationOpts);
  },
});

/**
 * Get small set of active legal areas for home page carousel/grid
 * Using .take() instead of .collect() with a reasonable limit
 */
export const getActiveLegalAreas = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("legalAreaDetails")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .order("desc")
      .take(args.limit || 20); // Small, controlled limit
  },
});

/**
 * Get a specific legal area by slug (for URL routing)
 */
export const getLegalAreaBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const area = await ctx.db
      .query("legalAreaDetails")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
    
    return area?.isActive ? area : null;
  },
});

/**
 * Get a legal area with paginated related information
 * Following best practices: use pagination for all related data that could grow large
 */
export const getLegalAreaWithDetails = query({
  args: { 
    areaId: v.id("legalAreaDetails"),
    considerationsPagination: paginationOptsValidator,
    scenariosPagination: paginationOptsValidator,
    referencesPagination: paginationOptsValidator,
    resourcesPagination: paginationOptsValidator,
  },
  handler: async (ctx, args) => {
    // Get the main legal area
    const area = await ctx.db.get(args.areaId);
    if (!area?.isActive) {
      return null;
    }

    // Fetch all related data in parallel with pagination - Convex best practice
    const [
      keyConsiderations,
      commonScenarios,
      legalReferences,
      selfHelpResources,
      relatedAreaRelations
    ] = await Promise.all([
      // Use pagination instead of .collect() for scalability
      ctx.db
        .query("keyConsiderations")
        .withIndex("by_legalAreaId", (q) => q.eq("legalAreaId", args.areaId))
        .paginate(args.considerationsPagination),
      
      ctx.db
        .query("commonScenarios")
        .withIndex("by_legalAreaId", (q) => q.eq("legalAreaId", args.areaId))
        .paginate(args.scenariosPagination),
      
      ctx.db
        .query("legalReferences")
        .withIndex("by_legalAreaId", (q) => q.eq("legalAreaId", args.areaId))
        .paginate(args.referencesPagination),
      
      ctx.db
        .query("selfHelpResources")
        .withIndex("by_legalAreaId", (q) => q.eq("legalAreaId", args.areaId))
        .paginate(args.resourcesPagination),
      
      // Small set - using .take() instead of .collect()
      ctx.db
        .query("legalAreaRelations")
        .withIndex("by_from_area", (q) => q.eq("fromAreaId", args.areaId))
        .take(5) // Limited to 5 related areas
    ]);

    // Deduplicate related areas by ID
    const seenAreaIds = new Set<string>();
    const uniqueRelatedAreas = [];
    
    for (const relation of relatedAreaRelations) {
      if (!seenAreaIds.has(relation.toAreaId)) {
        seenAreaIds.add(relation.toAreaId);
        const relatedArea = await ctx.db.get(relation.toAreaId);
        if (relatedArea?.isActive) {
          uniqueRelatedAreas.push(relatedArea);
        }
      }
    }

    return {
      area,
      keyConsiderations,
      commonScenarios,
      legalReferences,
      selfHelpResources,
      relatedAreas: uniqueRelatedAreas,
    };
  },
});

/**
 * Simplified version for initial detail page load - gets basic info + first page of each type
 */
export const getLegalAreaBasicDetails = query({
  args: { areaId: v.id("legalAreaDetails") },
  handler: async (ctx, args) => {
    const area = await ctx.db.get(args.areaId);
    if (!area?.isActive) {
      return null;
    }

    // Get first few items of each type for initial display
    const [keyConsiderations, commonScenarios, relatedAreaRelations] = await Promise.all([
      ctx.db
        .query("keyConsiderations")
        .withIndex("by_legalAreaId", (q) => q.eq("legalAreaId", args.areaId))
        .order("asc")
        .take(3), // Just first 3 for initial load
      
      ctx.db
        .query("commonScenarios")
        .withIndex("by_legalAreaId", (q) => q.eq("legalAreaId", args.areaId))
        .order("asc") 
        .take(3), // Just first 3 for initial load
      
      ctx.db
        .query("legalAreaRelations")
        .withIndex("by_from_area", (q) => q.eq("fromAreaId", args.areaId))
        .take(3) // Limited set
    ]);

    // Deduplicate related areas by ID
    const seenAreaIds = new Set<string>();
    const uniqueRelatedAreas = [];
    
    for (const relation of relatedAreaRelations) {
      if (!seenAreaIds.has(relation.toAreaId)) {
        seenAreaIds.add(relation.toAreaId);
        const relatedArea = await ctx.db.get(relation.toAreaId);
        if (relatedArea?.isActive) {
          uniqueRelatedAreas.push(relatedArea);
        }
      }
    }

    return {
      area,
      keyConsiderations: keyConsiderations.filter(k => k.isActive),
      commonScenarios: commonScenarios.filter(s => s.isActive),
      relatedAreas: uniqueRelatedAreas,
    };
  },
});

/**
 * Get specific sections with pagination (for "Load More" functionality)
 */
export const getLegalAreaConsiderations = query({
  args: { 
    areaId: v.id("legalAreaDetails"),
    paginationOpts: paginationOptsValidator
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("keyConsiderations")
      .withIndex("by_legalAreaId", (q) => q.eq("legalAreaId", args.areaId))
      .order("asc")
      .paginate(args.paginationOpts);
  },
});

export const getLegalAreaScenarios = query({
  args: { 
    areaId: v.id("legalAreaDetails"),
    paginationOpts: paginationOptsValidator
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("commonScenarios")
      .withIndex("by_legalAreaId", (q) => q.eq("legalAreaId", args.areaId))
      .order("asc")
      .paginate(args.paginationOpts);
  },
});

export const getLegalAreaReferences = query({
  args: { 
    areaId: v.id("legalAreaDetails"),
    paginationOpts: paginationOptsValidator
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("legalReferences")
      .withIndex("by_legalAreaId", (q) => q.eq("legalAreaId", args.areaId))
      .order("asc")
      .paginate(args.paginationOpts);
  },
});

/**
 * Search legal areas with pagination
 */
export const searchLegalAreas = query({
  args: { 
    searchQuery: v.string(),
    paginationOpts: paginationOptsValidator
  },
  handler: async (ctx, args) => {
    // For search, we need to filter - this is acceptable for search use cases
    const allActiveAreas = await ctx.db
      .query("legalAreaDetails")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .take(100); // Limit initial search pool
    
    const searchTerm = args.searchQuery.toLowerCase();
    const filteredAreas = allActiveAreas.filter(area => 
      area.title.toLowerCase().includes(searchTerm) ||
      area.shortDescription.toLowerCase().includes(searchTerm) ||
      area.tags?.some(tag => tag.toLowerCase().includes(searchTerm))
    );

    // Manual pagination for search results
    const { numItems, cursor } = args.paginationOpts;
    const startIndex = cursor ? parseInt(cursor) : 0;
    const endIndex = startIndex + numItems;
    
    const page = filteredAreas.slice(startIndex, endIndex);
    const hasMore = endIndex < filteredAreas.length;

    return {
      page,
      isDone: !hasMore,
      continueCursor: hasMore ? endIndex.toString() : "",
    };
  },
});