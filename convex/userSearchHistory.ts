// /**
//  * USER SEARCH HISTORY TRACKING - PRODUCTION-GRADE IMPLEMENTATION
//  * 
//  * This file implements comprehensive search history tracking including:
//  * - Recording search queries and filters with privacy controls
//  * - Search history retrieval with user consent
//  * - Search analytics for improving recommendations
//  * - Search history-based suggestions
//  * 
//  * @author Professional Development Standards
//  * @version 1.0.0
//  */

// import { mutation, query } from "./_generated/server";
// import { auth } from "./auth";
// import { v } from "convex/values";
// import { ConvexError } from "convex/values";

// // VALIDATION SCHEMAS
// const RecordSearchSchema = v.object({
//   searchType: v.union(v.literal("lawyer"), v.literal("legalAid"), v.literal("resource")),
//   searchQuery: v.optional(v.string()),
//   filters: v.object({
//     specialty: v.optional(v.array(v.string())),
//     location: v.optional(v.string()),
//     acceptsLegalAid: v.optional(v.boolean()),
//     languages: v.optional(v.array(v.string())),
//     rating: v.optional(v.number()),
//     category: v.optional(v.string()),
//     isEmergency: v.optional(v.boolean()),
//     isFree: v.optional(v.boolean()),
//     serviceType: v.optional(v.string()),
//   }),
//   resultsCount: v.number(),
//   clickedResults: v.optional(v.array(v.string())),
// });

// const UpdateSearchInteractionSchema = v.object({
//   searchHistoryId: v.id("userSearchHistory"),
//   clickedResultId: v.string(),
// });

// // VALIDATION FUNCTIONS
// const sanitizeSearchQuery = (query: string): string => {
//   if (query.length > 200) {
//     throw new ConvexError("Search query must be 200 characters or less");
//   }
//   return query.trim().replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
// };

// const validateFilters = (filters: any): any => {
//   const sanitizedFilters: any = {};
  
//   if (filters.specialty && Array.isArray(filters.specialty)) {
//     sanitizedFilters.specialty = filters.specialty.slice(0, 10); // Limit to 10 specialties
//   }
  
//   if (filters.location && typeof filters.location === 'string') {
//     if (filters.location.length > 100) {
//       throw new ConvexError("Location filter must be 100 characters or less");
//     }
//     sanitizedFilters.location = filters.location.trim();
//   }
  
//   if (typeof filters.acceptsLegalAid === 'boolean') {
//     sanitizedFilters.acceptsLegalAid = filters.acceptsLegalAid;
//   }
  
//   if (filters.languages && Array.isArray(filters.languages)) {
//     sanitizedFilters.languages = filters.languages.slice(0, 5); // Limit to 5 languages
//   }
  
//   if (typeof filters.rating === 'number' && filters.rating >= 0 && filters.rating <= 5) {
//     sanitizedFilters.rating = filters.rating;
//   }
  
//   if (filters.category && typeof filters.category === 'string') {
//     sanitizedFilters.category = filters.category.trim();
//   }
  
//   if (typeof filters.isEmergency === 'boolean') {
//     sanitizedFilters.isEmergency = filters.isEmergency;
//   }
  
//   if (typeof filters.isFree === 'boolean') {
//     sanitizedFilters.isFree = filters.isFree;
//   }
  
//   if (filters.serviceType && typeof filters.serviceType === 'string') {
//     sanitizedFilters.serviceType = filters.serviceType.trim();
//   }
  
//   return sanitizedFilters;
// };

// const checkUserConsent = async (ctx: any, userId: string): Promise<boolean> => {
//   const profile = await ctx.db
//     .query("userProfiles")
//     .withIndex("by_user", (q: any) => q.eq("userId", userId))
//     .unique();
  
//   // Only track search history if user has given privacy consent
//   return profile?.privacyConsent === true;
// };

// // MUTATION FUNCTIONS
// export const recordSearch = mutation({
//   args: RecordSearchSchema,
//   handler: async (ctx, args) => {
//     try {
//       const userId = await auth.getUserId(ctx);
//       if (!userId) {
//         // Allow anonymous search tracking with limited data
//         return { success: true, searchHistoryId: null };
//       }

//       // Check user consent for search history tracking
//       const hasConsent = await checkUserConsent(ctx, userId);
//       if (!hasConsent) {
//         return { success: true, searchHistoryId: null };
//       }

//       // Validate and sanitize inputs
//       let sanitizedQuery: string | undefined;
//       if (args.searchQuery) {
//         sanitizedQuery = sanitizeSearchQuery(args.searchQuery);
//       }

//       const sanitizedFilters = validateFilters(args.filters);

//       // Validate results count
//       if (args.resultsCount < 0 || args.resultsCount > 10000) {
//         throw new ConvexError("Invalid results count");
//       }

//       // Validate clicked results
//       const clickedResults = args.clickedResults || [];
//       if (clickedResults.length > 50) {
//         throw new ConvexError("Too many clicked results");
//       }

//       // Insert search history record
//       const searchHistoryId = await ctx.db.insert("userSearchHistory", {
//         userId,
//         searchType: args.searchType,
//         searchQuery: sanitizedQuery,
//         filters: sanitizedFilters,
//         resultsCount: args.resultsCount,
//         clickedResults,
//         searchedAt: Date.now(),
//       });

//       // Clean up old search history (keep only last 100 searches per user)
//       const oldSearches = await ctx.db
//         .query("userSearchHistory")
//         .withIndex("by_user", (q) => q.eq("userId", userId))
//         .order("desc")
//         .take(150); // Get more than we need to identify old ones

//       if (oldSearches.length > 100) {
//         const searchesToDelete = oldSearches.slice(100);
//         await Promise.all(
//           searchesToDelete.map(search => ctx.db.delete(search._id))
//         );
//       }

//       return { success: true, searchHistoryId };

//     } catch (error) {
//       console.error("Record search failed:", error);
      
//       if (error instanceof ConvexError) {
//         throw error;
//       }
      
//       throw new ConvexError("Failed to record search. Please try again.");
//     }
//   },
// });

// export const updateSearchInteraction = mutation({
//   args: UpdateSearchInteractionSchema,
//   handler: async (ctx, args) => {
//     try {
//       const userId = await auth.getUserId(ctx);
//       if (!userId) {
//         throw new ConvexError("Authentication required");
//       }

//       const searchHistory = await ctx.db.get(args.searchHistoryId);
//       if (!searchHistory) {
//         throw new ConvexError("Search history record not found");
//       }

//       // Security check
//       if (searchHistory.userId !== userId) {
//         throw new ConvexError("Unauthorized access");
//       }

//       // Add clicked result if not already present
//       const updatedClickedResults = [...searchHistory.clickedResults];
//       if (!updatedClickedResults.includes(args.clickedResultId)) {
//         updatedClickedResults.push(args.clickedResultId);
//       }

//       await ctx.db.patch(args.searchHistoryId, {
//         clickedResults: updatedClickedResults,
//       });

//       return { success: true };

//     } catch (error) {
//       console.error("Update search interaction failed:", error);
      
//       if (error instanceof ConvexError) {
//         throw error;
//       }
      
//       throw new ConvexError("Failed to update search interaction.");
//     }
//   },
// });

// export const clearSearchHistory = mutation({
//   args: { 
//     searchType: v.optional(v.union(v.literal("lawyer"), v.literal("legalAid"), v.literal("resource"))),
//     olderThanDays: v.optional(v.number()),
//   },
//   handler: async (ctx, args) => {
//     try {
//       const userId = await auth.getUserId(ctx);
//       if (!userId) {
//         throw new ConvexError("Authentication required");
//       }

//       let query;
      
//       if (args.searchType) {
//         query = ctx.db.query("userSearchHistory").withIndex("by_user_and_type", (q: any) => 
//           q.eq("userId", userId).eq("searchType", args.searchType)
//         );
//       } else {
//         query = ctx.db.query("userSearchHistory").withIndex("by_user", (q: any) => q.eq("userId", userId));
//       }

//       const searches = await query.collect();
      
//       let searchesToDelete = searches;
      
//       if (args.olderThanDays) {
//         const cutoffDate = Date.now() - (args.olderThanDays * 24 * 60 * 60 * 1000);
//         searchesToDelete = searches.filter(search => search.searchedAt < cutoffDate);
//       }

//       await Promise.all(
//         searchesToDelete.map(search => ctx.db.delete(search._id))
//       );

//       return { success: true, deletedCount: searchesToDelete.length };

//     } catch (error) {
//       console.error("Clear search history failed:", error);
      
//       if (error instanceof ConvexError) {
//         throw error;
//       }
      
//       throw new ConvexError("Failed to clear search history.");
//     }
//   },
// });

// // QUERY FUNCTIONS
// export const getSearchHistory = query({
//   args: { 
//     searchType: v.optional(v.union(v.literal("lawyer"), v.literal("legalAid"), v.literal("resource"))),
//     limit: v.optional(v.number()),
//   },
//   handler: async (ctx, args) => {
//     const userId = await auth.getUserId(ctx);
//     if (!userId) {
//       return [];
//     }

//     // Check user consent
//     const hasConsent = await checkUserConsent(ctx, userId);
//     if (!hasConsent) {
//       return [];
//     }

//     let query;
    
//     if (args.searchType) {
//       query = ctx.db.query("userSearchHistory").withIndex("by_user_and_type", (q: any) => 
//         q.eq("userId", userId).eq("searchType", args.searchType)
//       );
//     } else {
//       query = ctx.db.query("userSearchHistory").withIndex("by_user", (q: any) => q.eq("userId", userId));
//     }

//     const searches = await query
//       .order("desc")
//       .take(args.limit || 50);

//     return searches;
//   },
// });

// export const getSearchSuggestions = query({
//   args: { 
//     searchType: v.union(v.literal("lawyer"), v.literal("legalAid"), v.literal("resource")),
//     limit: v.optional(v.number()),
//   },
//   handler: async (ctx, args) => {
//     const userId = await auth.getUserId(ctx);
//     if (!userId) {
//       return [];
//     }

//     // Check user consent
//     const hasConsent = await checkUserConsent(ctx, userId);
//     if (!hasConsent) {
//       return [];
//     }

//     const recentSearches = await ctx.db
//       .query("userSearchHistory")
//       .withIndex("by_user_and_type", (q) => 
//         q.eq("userId", userId).eq("searchType", args.searchType)
//       )
//       .order("desc")
//       .take(20);

//     // Extract unique search queries and popular filters
//     const suggestions = {
//       queries: [] as string[],
//       filters: {
//         specialties: [] as string[],
//         locations: [] as string[],
//         languages: [] as string[],
//         categories: [] as string[],
//       },
//     };

//     const querySet = new Set<string>();
//     const specialtySet = new Set<string>();
//     const locationSet = new Set<string>();
//     const languageSet = new Set<string>();
//     const categorySet = new Set<string>();

//     recentSearches.forEach(search => {
//       // Collect unique search queries
//       if (search.searchQuery && !querySet.has(search.searchQuery)) {
//         querySet.add(search.searchQuery);
//         suggestions.queries.push(search.searchQuery);
//       }

//       // Collect popular filters
//       if (search.filters.specialty) {
//         search.filters.specialty.forEach(s => specialtySet.add(s));
//       }
//       if (search.filters.location) {
//         locationSet.add(search.filters.location);
//       }
//       if (search.filters.languages) {
//         search.filters.languages.forEach(l => languageSet.add(l));
//       }
//       if (search.filters.category) {
//         categorySet.add(search.filters.category);
//       }
//     });

//     suggestions.filters.specialties = Array.from(specialtySet).slice(0, 10);
//     suggestions.filters.locations = Array.from(locationSet).slice(0, 10);
//     suggestions.filters.languages = Array.from(languageSet).slice(0, 5);
//     suggestions.filters.categories = Array.from(categorySet).slice(0, 10);

//     return suggestions;
//   },
// });

// export const getSearchAnalytics = query({
//   args: { 
//     searchType: v.optional(v.union(v.literal("lawyer"), v.literal("legalAid"), v.literal("resource"))),
//     days: v.optional(v.number()),
//   },
//   handler: async (ctx, args) => {
//     const userId = await auth.getUserId(ctx);
//     if (!userId) {
//       return null;
//     }

//     // Check user consent
//     const hasConsent = await checkUserConsent(ctx, userId);
//     if (!hasConsent) {
//       return null;
//     }

//     const days = args.days || 30;
//     const cutoffDate = Date.now() - (days * 24 * 60 * 60 * 1000);

//     let query;
    
//     if (args.searchType) {
//       query = ctx.db.query("userSearchHistory").withIndex("by_user_and_type", (q: any) => 
//         q.eq("userId", userId).eq("searchType", args.searchType)
//       );
//     } else {
//       query = ctx.db.query("userSearchHistory").withIndex("by_user", (q: any) => q.eq("userId", userId));
//     }

//     const searches = await query
//       .filter((q) => q.gte(q.field("searchedAt"), cutoffDate))
//       .collect();

//     // Calculate analytics
//     const analytics = {
//       totalSearches: searches.length,
//       averageResultsPerSearch: searches.length > 0 
//         ? searches.reduce((sum, s) => sum + s.resultsCount, 0) / searches.length 
//         : 0,
//       totalClicks: searches.reduce((sum, s) => sum + s.clickedResults.length, 0),
//       clickThroughRate: 0,
//       mostSearchedTerms: [] as Array<{ term: string; count: number }>,
//       popularFilters: {
//         specialties: [] as Array<{ specialty: string; count: number }>,
//         locations: [] as Array<{ location: string; count: number }>,
//       },
//       searchesByType: {
//         lawyer: searches.filter(s => s.searchType === "lawyer").length,
//         legalAid: searches.filter(s => s.searchType === "legalAid").length,
//         resource: searches.filter(s => s.searchType === "resource").length,
//       },
//     };

//     // Calculate click-through rate
//     const searchesWithResults = searches.filter(s => s.resultsCount > 0);
//     if (searchesWithResults.length > 0) {
//       const searchesWithClicks = searches.filter(s => s.clickedResults.length > 0);
//       analytics.clickThroughRate = searchesWithClicks.length / searchesWithResults.length;
//     }

//     // Most searched terms
//     const termCounts = new Map<string, number>();
//     searches.forEach(search => {
//       if (search.searchQuery) {
//         const count = termCounts.get(search.searchQuery) || 0;
//         termCounts.set(search.searchQuery, count + 1);
//       }
//     });
    
//     analytics.mostSearchedTerms = Array.from(termCounts.entries())
//       .map(([term, count]) => ({ term, count }))
//       .sort((a, b) => b.count - a.count)
//       .slice(0, 10);

//     // Popular specialties
//     const specialtyCounts = new Map<string, number>();
//     searches.forEach(search => {
//       if (search.filters.specialty) {
//         search.filters.specialty.forEach(specialty => {
//           const count = specialtyCounts.get(specialty) || 0;
//           specialtyCounts.set(specialty, count + 1);
//         });
//       }
//     });
    
//     analytics.popularFilters.specialties = Array.from(specialtyCounts.entries())
//       .map(([specialty, count]) => ({ specialty, count }))
//       .sort((a, b) => b.count - a.count)
//       .slice(0, 10);

//     // Popular locations
//     const locationCounts = new Map<string, number>();
//     searches.forEach(search => {
//       if (search.filters.location) {
//         const count = locationCounts.get(search.filters.location) || 0;
//         locationCounts.set(search.filters.location, count + 1);
//       }
//     });
    
//     analytics.popularFilters.locations = Array.from(locationCounts.entries())
//       .map(([location, count]) => ({ location, count }))
//       .sort((a, b) => b.count - a.count)
//       .slice(0, 10);

//     return analytics;
//   },
// });

// export const getRecentSearches = query({
//   args: { limit: v.optional(v.number()) },
//   handler: async (ctx, args) => {
//     const userId = await auth.getUserId(ctx);
//     if (!userId) {
//       return [];
//     }

//     // Check user consent
//     const hasConsent = await checkUserConsent(ctx, userId);
//     if (!hasConsent) {
//       return [];
//     }

//     const searches = await ctx.db
//       .query("userSearchHistory")
//       .withIndex("by_user", (q) => q.eq("userId", userId))
//       .order("desc")
//       .take(args.limit || 10);

//     // Return simplified search data for quick access
//     return searches.map(search => ({
//       _id: search._id,
//       searchType: search.searchType,
//       searchQuery: search.searchQuery,
//       searchedAt: search.searchedAt,
//       resultsCount: search.resultsCount,
//       hasClicks: search.clickedResults.length > 0,
//     }));
//   },
// });