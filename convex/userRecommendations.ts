// /**
//  * USER RECOMMENDATION SYSTEM - PRODUCTION-GRADE IMPLEMENTATION
//  * 
//  * This file implements a comprehensive recommendation system including:
//  * - Recommendation algorithms based on user search history and favorites
//  * - Location-based recommendations using user profile data
//  * - Legal interest-based recommendations using user preferences
//  * - Trending and popular resource recommendations
//  * 
//  * @author Professional Development Standards
//  * @version 1.0.0
//  */

// import { mutation, query } from "./_generated/server";
// import { auth } from "./auth";
// import { v } from "convex/values";
// import { ConvexError } from "convex/values";

// // TYPES AND INTERFACES
// interface RecommendationItem {
//   itemType: "lawyer" | "legalAidService" | "legalResource";
//   itemId: string;
//   itemData: any;
//   relevanceScore: number;
//   reasons: string[];
//   generatedAt: number;
// }

// interface UserPreferences {
//   favoriteSpecialties: string[];
//   favoriteCategories: string[];
//   preferredLocation: string | null;
//   searchPatterns: {
//     mostSearchedType: string;
//     commonFilters: any;
//   };
// }

// // VALIDATION SCHEMAS
// const GenerateRecommendationsSchema = v.object({
//   itemType: v.optional(v.union(v.literal("lawyer"), v.literal("legalAidService"), v.literal("legalResource"))),
//   limit: v.optional(v.number()),
//   includePopular: v.optional(v.boolean()),
//   includeTrending: v.optional(v.boolean()),
// });

// const RecordRecommendationInteractionSchema = v.object({
//   recommendationId: v.id("userRecommendations"),
//   interactionType: v.union(v.literal("click"), v.literal("favorite"), v.literal("dismiss")),
// });

// // HELPER FUNCTIONS
// const getUserPreferences = async (ctx: any, userId: string): Promise<UserPreferences> => {
//   // Get user profile
//   const profile = await ctx.db
//     .query("userProfiles")
//     .withIndex("by_user", (q: any) => q.eq("userId", userId))
//     .unique();

//   // Get user favorites
//   const favorites = await ctx.db
//     .query("userFavorites")
//     .withIndex("by_user", (q: any) => q.eq("userId", userId))
//     .collect();

//   // Get recent search history
//   const recentSearches = await ctx.db
//     .query("userSearchHistory")
//     .withIndex("by_user", (q: any) => q.eq("userId", userId))
//     .order("desc")
//     .take(20);

//   // Analyze favorites for specialties and categories
//   const favoriteSpecialties = new Set<string>();
//   const favoriteCategories = new Set<string>();

//   for (const favorite of favorites) {
//     try {
//       const item = await ctx.db.get(favorite.itemId as any); // Cast string to ID
//       if (item) {
//         if (favorite.itemType === "lawyer" && item.specialties) {
//           item.specialties.forEach((s: string) => favoriteSpecialties.add(s));
//         } else if (favorite.itemType === "legalResource" && item.category) {
//           favoriteCategories.add(item.category);
//         }
//       }
//     } catch (error) {
//       console.warn(`Failed to fetch favorite item ${favorite.itemId}:`, error);
//     }
//   }

//   // Analyze search patterns
//   const searchTypeCounts = new Map<string, number>();
//   const commonFilters: any = {
//     specialties: new Map<string, number>(),
//     locations: new Map<string, number>(),
//     categories: new Map<string, number>(),
//   };

//   recentSearches.forEach((search: any) => {
//     // Count search types
//     const count = searchTypeCounts.get(search.searchType) || 0;
//     searchTypeCounts.set(search.searchType, count + 1);

//     // Collect common filters
//     if (search.filters.specialty) {
//       search.filters.specialty.forEach((s: string) => {
//         const count = commonFilters.specialties.get(s) || 0;
//         commonFilters.specialties.set(s, count + 1);
//       });
//     }
//     if (search.filters.location) {
//       const count = commonFilters.locations.get(search.filters.location) || 0;
//       commonFilters.locations.set(search.filters.location, count + 1);
//     }
//     if (search.filters.category) {
//       const count = commonFilters.categories.get(search.filters.category) || 0;
//       commonFilters.categories.set(search.filters.category, count + 1);
//     }
//   });

//   const mostSearchedType = Array.from(searchTypeCounts.entries())
//     .sort(([,a], [,b]) => b - a)[0]?.[0] || "resource";

//   return {
//     favoriteSpecialties: Array.from(favoriteSpecialties),
//     favoriteCategories: Array.from(favoriteCategories),
//     preferredLocation: profile?.location?.city || null,
//     searchPatterns: {
//       mostSearchedType,
//       commonFilters: {
//         specialties: Array.from(commonFilters.specialties.entries())
//           .sort((a: any, b: any) => b[1] - a[1])
//           .slice(0, 5)
//           .map((item: any) => item[0]),
//         locations: Array.from(commonFilters.locations.entries())
//           .sort((a: any, b: any) => b[1] - a[1])
//           .slice(0, 3)
//           .map((item: any) => item[0]),
//         categories: Array.from(commonFilters.categories.entries())
//           .sort((a: any, b: any) => b[1] - a[1])
//           .slice(0, 5)
//           .map((item: any) => item[0]),
//       },
//     },
//   };
// };

// const generateLawyerRecommendations = async (
//   ctx: any, 
//   userId: string, 
//   preferences: UserPreferences, 
//   limit: number
// ): Promise<RecommendationItem[]> => {
//   const recommendations: RecommendationItem[] = [];

//   // Get user's favorited lawyers to exclude from recommendations
//   const favoriteLawyers = await ctx.db
//     .query("userFavorites")
//     .withIndex("by_user_and_type", (q: any) => 
//       q.eq("userId", userId).eq("itemType", "lawyer")
//     )
//     .collect();
  
//   const excludeIds = favoriteLawyers.map((f: any) => f.itemId);

//   // 1. Recommend lawyers with similar specialties to favorites
//   if (preferences.favoriteSpecialties.length > 0) {
//     const similarLawyers = await ctx.db
//       .query("lawyers")
//       .filter((q: any) => 
//         q.and(
//           q.not(q.or(...excludeIds.map((id: any) => q.eq(q.field("_id"), id)))),
//           q.or(...preferences.favoriteSpecialties.map(specialty => 
//             q.eq(q.field("specialties"), specialty)
//           ))
//         )
//       )
//       .take(Math.ceil(limit * 0.4));

//     recommendations.push(...similarLawyers.map((lawyer: any) => ({
//       itemType: "lawyer" as const,
//       itemId: lawyer._id,
//       itemData: lawyer,
//       relevanceScore: 0.9,
//       reasons: ["Similar specialties to your favorites"],
//       generatedAt: Date.now(),
//     })));
//   }

//   // 2. Recommend lawyers based on search history specialties
//   if (preferences.searchPatterns.commonFilters.specialties.length > 0) {
//     const searchBasedLawyers = await ctx.db
//       .query("lawyers")
//       .filter((q: any) => 
//         q.and(
//           q.not(q.or(...excludeIds.map((id: any) => q.eq(q.field("_id"), id)))),
//           q.or(...preferences.searchPatterns.commonFilters.specialties.map((specialty: any) => 
//             q.eq(q.field("specialties"), specialty)
//           ))
//         )
//       )
//       .take(Math.ceil(limit * 0.3));

//     recommendations.push(...searchBasedLawyers.map((lawyer: any) => ({
//       itemType: "lawyer" as const,
//       itemId: lawyer._id,
//       itemData: lawyer,
//       relevanceScore: 0.8,
//       reasons: ["Based on your search history"],
//       generatedAt: Date.now(),
//     })));
//   }

//   // 3. Location-based recommendations
//   if (preferences.preferredLocation) {
//     const locationBasedLawyers = await ctx.db
//       .query("lawyers")
//       .filter((q: any) => 
//         q.and(
//           q.not(q.or(...excludeIds.map((id: any) => q.eq(q.field("_id"), id)))),
//           q.or(
//             q.eq(q.field("address"), preferences.preferredLocation),
//             // Simple location matching - in production, use proper geo-search
//             q.gte(q.field("address"), preferences.preferredLocation!)
//           )
//         )
//       )
//       .take(Math.ceil(limit * 0.2));

//     recommendations.push(...locationBasedLawyers.map((lawyer: any) => ({
//       itemType: "lawyer" as const,
//       itemId: lawyer._id,
//       itemData: lawyer,
//       relevanceScore: 0.7,
//       reasons: [`Located in ${preferences.preferredLocation}`],
//       generatedAt: Date.now(),
//     })));
//   }

//   // 4. High-rated lawyers accepting Legal Aid
//   const highRatedLawyers = await ctx.db
//     .query("lawyers")
//     .withIndex("by_legal_aid_and_rating", (q: any) => 
//       q.eq("acceptsLegalAid", true).gte("rating", 4.0)
//     )
//     .filter((q: any) => 
//       q.not(q.or(...excludeIds.map((id: any) => q.eq(q.field("_id"), id))))
//     )
//     .take(Math.ceil(limit * 0.1));

//   recommendations.push(...highRatedLawyers.map((lawyer: any) => ({
//     itemType: "lawyer" as const,
//     itemId: lawyer._id,
//     itemData: lawyer,
//     relevanceScore: 0.6,
//     reasons: ["Highly rated and accepts Legal Aid"],
//     generatedAt: Date.now(),
//   })));

//   return recommendations;
// };

// const generateResourceRecommendations = async (
//   ctx: any, 
//   userId: string, 
//   preferences: UserPreferences, 
//   limit: number
// ): Promise<RecommendationItem[]> => {
//   const recommendations: RecommendationItem[] = [];

//   // Get user's favorited resources to exclude
//   const favoriteResources = await ctx.db
//     .query("userFavorites")
//     .withIndex("by_user_and_type", (q: any) => 
//       q.eq("userId", userId).eq("itemType", "legalResource")
//     )
//     .collect();
  
//   const excludeIds = favoriteResources.map((f: any) => f.itemId);

//   // 1. Recommend resources in favorite categories
//   if (preferences.favoriteCategories.length > 0) {
//     const categoryBasedResources = await ctx.db
//       .query("legalResources")
//       .filter((q: any) => 
//         q.and(
//           q.not(q.or(...excludeIds.map((id: any) => q.eq(q.field("_id"), id)))),
//           q.or(...preferences.favoriteCategories.map(category => 
//             q.eq(q.field("category"), category)
//           ))
//         )
//       )
//       .take(Math.ceil(limit * 0.4));

//     recommendations.push(...categoryBasedResources.map((resource: any) => ({
//       itemType: "legalResource" as const,
//       itemId: resource._id,
//       itemData: resource,
//       relevanceScore: 0.9,
//       reasons: ["Similar to your favorite resources"],
//       generatedAt: Date.now(),
//     })));
//   }

//   // 2. Recommend resources based on search categories
//   if (preferences.searchPatterns.commonFilters.categories.length > 0) {
//     const searchBasedResources = await ctx.db
//       .query("legalResources")
//       .filter((q: any) => 
//         q.and(
//           q.not(q.or(...excludeIds.map((id: any) => q.eq(q.field("_id"), id)))),
//           q.or(...preferences.searchPatterns.commonFilters.categories.map((category: any) => 
//             q.eq(q.field("category"), category)
//           ))
//         )
//       )
//       .take(Math.ceil(limit * 0.3));

//     recommendations.push(...searchBasedResources.map((resource: any) => ({
//       itemType: "legalResource" as const,
//       itemId: resource._id,
//       itemData: resource,
//       relevanceScore: 0.8,
//       reasons: ["Based on your search interests"],
//       generatedAt: Date.now(),
//     })));
//   }

//   // 3. Emergency resources (always relevant)
//   const emergencyResources = await ctx.db
//     .query("legalResources")
//     .withIndex("by_emergency", (q: any) => q.eq("isEmergency", true))
//     .filter((q: any) => 
//       q.not(q.or(...excludeIds.map((id: any) => q.eq(q.field("_id"), id))))
//     )
//     .take(Math.ceil(limit * 0.2));

//   recommendations.push(...emergencyResources.map((resource: any) => ({
//     itemType: "legalResource" as const,
//     itemId: resource._id,
//     itemData: resource,
//     relevanceScore: 0.7,
//     reasons: ["Emergency legal resources"],
//     generatedAt: Date.now(),
//   })));

//   // 4. Free resources in user's location
//   if (preferences.preferredLocation) {
//     const locationBasedResources = await ctx.db
//       .query("legalResources")
//       .withIndex("by_category_and_free", (q: any) => 
//         q.eq("isFree", true)
//       )
//       .filter((q: any) => 
//         q.and(
//           q.not(q.or(...excludeIds.map((id: any) => q.eq(q.field("_id"), id)))),
//           q.or(
//             q.eq(q.field("serviceArea"), preferences.preferredLocation),
//             q.eq(q.field("serviceArea"), "Province-wide")
//           )
//         )
//       )
//       .take(Math.ceil(limit * 0.1));

//     recommendations.push(...locationBasedResources.map((resource: any) => ({
//       itemType: "legalResource" as const,
//       itemId: resource._id,
//       itemData: resource,
//       relevanceScore: 0.6,
//       reasons: [`Free resources in ${preferences.preferredLocation}`],
//       generatedAt: Date.now(),
//     })));
//   }

//   return recommendations;
// };

// const generateLegalAidRecommendations = async (
//   ctx: any, 
//   userId: string, 
//   preferences: UserPreferences, 
//   limit: number
// ): Promise<RecommendationItem[]> => {
//   const recommendations: RecommendationItem[] = [];

//   // Get user's favorited legal aid services to exclude
//   const favoriteServices = await ctx.db
//     .query("userFavorites")
//     .withIndex("by_user_and_type", (q: any) => 
//       q.eq("userId", userId).eq("itemType", "legalAidService")
//     )
//     .collect();
  
//   const excludeIds = favoriteServices.map((f: any) => f.itemId);

//   // 1. Location-based legal aid services
//   if (preferences.preferredLocation) {
//     const locationBasedServices = await ctx.db
//       .query("legalAidServices")
//       .filter((q: any) => 
//         q.and(
//           q.not(q.or(...excludeIds.map((id: any) => q.eq(q.field("_id"), id)))),
//           q.or(
//             q.gte(q.field("address"), preferences.preferredLocation!),
//             q.eq(q.field("name"), preferences.preferredLocation)
//           )
//         )
//       )
//       .take(Math.ceil(limit * 0.5));

//     recommendations.push(...locationBasedServices.map((service: any) => ({
//       itemType: "legalAidService" as const,
//       itemId: service._id,
//       itemData: service,
//       relevanceScore: 0.8,
//       reasons: [`Legal aid services in ${preferences.preferredLocation}`],
//       generatedAt: Date.now(),
//     })));
//   }

//   // 2. Services covering user's areas of interest
//   if (preferences.favoriteSpecialties.length > 0) {
//     const specialtyBasedServices = await ctx.db
//       .query("legalAidServices")
//       .filter((q: any) => 
//         q.and(
//           q.not(q.or(...excludeIds.map((id: any) => q.eq(q.field("_id"), id)))),
//           q.or(...preferences.favoriteSpecialties.map(specialty => 
//             q.eq(q.field("areasOfLaw"), specialty)
//           ))
//         )
//       )
//       .take(Math.ceil(limit * 0.3));

//     recommendations.push(...specialtyBasedServices.map((service: any) => ({
//       itemType: "legalAidService" as const,
//       itemId: service._id,
//       itemData: service,
//       relevanceScore: 0.7,
//       reasons: ["Covers your areas of legal interest"],
//       generatedAt: Date.now(),
//     })));
//   }

//   // 3. Walk-in available services
//   const walkInServices = await ctx.db
//     .query("legalAidServices")
//     .withIndex("by_walk_in", (q: any) => q.eq("isWalkInAvailable", true))
//     .filter((q: any) => 
//       q.not(q.or(...excludeIds.map((id: any) => q.eq(q.field("_id"), id))))
//     )
//     .take(Math.ceil(limit * 0.2));

//   recommendations.push(...walkInServices.map((service: any) => ({
//     itemType: "legalAidService" as const,
//     itemId: service._id,
//     itemData: service,
//     relevanceScore: 0.6,
//     reasons: ["Walk-in services available"],
//     generatedAt: Date.now(),
//   })));

//   return recommendations;
// };

// const getTrendingItems = async (ctx: any, itemType: string, limit: number): Promise<RecommendationItem[]> => {
//   // Get most favorited items in the last 30 days as "trending"
//   const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
  
//   const recentFavorites = await ctx.db
//     .query("userFavorites")
//     .withIndex("by_user_and_type", (q: any) => q.eq("itemType", itemType))
//     .filter((q: any) => q.gte(q.field("addedAt"), thirtyDaysAgo))
//     .collect();

//   // Count favorites per item
//   const itemCounts = new Map<string, number>();
//   recentFavorites.forEach((fav: any) => {
//     const count = itemCounts.get(fav.itemId) || 0;
//     itemCounts.set(fav.itemId, count + 1);
//   });

//   // Get top trending items
//   const trendingItemIds = Array.from(itemCounts.entries())
//     .sort(([,a], [,b]) => b - a)
//     .slice(0, limit)
//     .map(([itemId]) => itemId);

//   const trendingItems = await Promise.all(
//     trendingItemIds.map(async (itemId) => {
//       try {
//         const item = await ctx.db.get(itemId as any); // Cast string to ID
//         return item ? {
//           itemType: itemType as any,
//           itemId,
//           itemData: item,
//           relevanceScore: 0.5,
//           reasons: ["Trending this month"],
//           generatedAt: Date.now(),
//         } : null;
//       } catch (error) {
//         return null;
//       }
//     })
//   );

//   return trendingItems.filter(Boolean) as RecommendationItem[];
// };

// // MUTATION FUNCTIONS
// export const generateRecommendations = mutation({
//   args: GenerateRecommendationsSchema,
//   handler: async (ctx, args) => {
//     try {
//       const userId = await auth.getUserId(ctx);
//       if (!userId) {
//         throw new ConvexError("Authentication required");
//       }

//       const limit = Math.min(args.limit || 20, 50); // Cap at 50 recommendations
//       const preferences = await getUserPreferences(ctx, userId);

//       let recommendations: RecommendationItem[] = [];

//       // Generate recommendations based on item type
//       if (!args.itemType || args.itemType === "lawyer") {
//         const lawyerRecs = await generateLawyerRecommendations(ctx, userId, preferences, limit);
//         recommendations.push(...lawyerRecs);
//       }

//       if (!args.itemType || args.itemType === "legalResource") {
//         const resourceRecs = await generateResourceRecommendations(ctx, userId, preferences, limit);
//         recommendations.push(...resourceRecs);
//       }

//       if (!args.itemType || args.itemType === "legalAidService") {
//         const legalAidRecs = await generateLegalAidRecommendations(ctx, userId, preferences, limit);
//         recommendations.push(...legalAidRecs);
//       }

//       // Add trending items if requested
//       if (args.includeTrending) {
//         const itemTypes = args.itemType ? [args.itemType] : ["lawyer", "legalResource", "legalAidService"];
//         for (const type of itemTypes) {
//           const trending = await getTrendingItems(ctx, type, 3);
//           recommendations.push(...trending);
//         }
//       }

//       // Remove duplicates and sort by relevance score
//       const uniqueRecommendations = recommendations
//         .filter((rec, index, self) => 
//           index === self.findIndex(r => r.itemId === rec.itemId)
//         )
//         .sort((a, b) => b.relevanceScore - a.relevanceScore)
//         .slice(0, limit);

//       // Store recommendations in database for tracking
//       const storedRecommendations = await Promise.all(
//         uniqueRecommendations.map(async (rec) => {
//           const recId = await ctx.db.insert("userRecommendations", {
//             userId,
//             itemType: rec.itemType,
//             itemId: rec.itemId,
//             relevanceScore: rec.relevanceScore,
//             reasons: rec.reasons,
//             generatedAt: rec.generatedAt,
//             clicked: false,
//           });
          
//           return {
//             ...rec,
//             recommendationId: recId,
//           };
//         })
//       );

//       // Clean up old recommendations (keep only last 100 per user)
//       const oldRecommendations = await ctx.db
//         .query("userRecommendations")
//         .withIndex("by_user", (q) => q.eq("userId", userId))
//         .order("desc")
//         .take(150);

//       if (oldRecommendations.length > 100) {
//         const recsToDelete = oldRecommendations.slice(100);
//         await Promise.all(
//           recsToDelete.map(rec => ctx.db.delete(rec._id))
//         );
//       }

//       return { 
//         success: true, 
//         recommendations: storedRecommendations,
//         totalCount: storedRecommendations.length,
//       };

//     } catch (error) {
//       console.error("Generate recommendations failed:", error);
      
//       if (error instanceof ConvexError) {
//         throw error;
//       }
      
//       throw new ConvexError("Failed to generate recommendations. Please try again.");
//     }
//   },
// });

// export const recordRecommendationInteraction = mutation({
//   args: RecordRecommendationInteractionSchema,
//   handler: async (ctx, args) => {
//     try {
//       const userId = await auth.getUserId(ctx);
//       if (!userId) {
//         throw new ConvexError("Authentication required");
//       }

//       const recommendation = await ctx.db.get(args.recommendationId);
//       if (!recommendation) {
//         throw new ConvexError("Recommendation not found");
//       }

//       // Security check
//       if (recommendation.userId !== userId) {
//         throw new ConvexError("Unauthorized access");
//       }

//       // Update recommendation based on interaction type
//       const updates: any = {};
      
//       if (args.interactionType === "click") {
//         updates.clicked = true;
//       }

//       await ctx.db.patch(args.recommendationId, updates);

//       return { success: true };

//     } catch (error) {
//       console.error("Record recommendation interaction failed:", error);
      
//       if (error instanceof ConvexError) {
//         throw error;
//       }
      
//       throw new ConvexError("Failed to record interaction.");
//     }
//   },
// });

// // QUERY FUNCTIONS
// export const getPersonalizedRecommendations = query({
//   args: { 
//     itemType: v.optional(v.union(v.literal("lawyer"), v.literal("legalAidService"), v.literal("legalResource"))),
//     limit: v.optional(v.number()),
//   },
//   handler: async (ctx, args) => {
//     const userId = await auth.getUserId(ctx);
//     if (!userId) {
//       return [];
//     }

//     let query;
    
//     if (args.itemType) {
//       query = ctx.db.query("userRecommendations").withIndex("by_user_and_type", (q: any) => 
//         q.eq("userId", userId).eq("itemType", args.itemType!)
//       );
//     } else {
//       query = ctx.db.query("userRecommendations").withIndex("by_user", (q: any) => q.eq("userId", userId));
//     }

//     const recommendations = await query
//       .order("desc")
//       .take(args.limit || 20);

//     // Enrich with actual item data
//     const enrichedRecommendations = await Promise.all(
//       recommendations.map(async (rec) => {
//         let itemData = null;
        
//         try {
//           itemData = await ctx.db.get(rec.itemId as any); // Cast string to ID
//         } catch (error) {
//           console.warn(`Failed to fetch recommendation item ${rec.itemId}:`, error);
//         }

//         return {
//           ...rec,
//           itemData,
//         };
//       })
//     );

//     return enrichedRecommendations.filter(rec => rec.itemData !== null);
//   },
// });

// export const getPopularItems = query({
//   args: { 
//     itemType: v.union(v.literal("lawyer"), v.literal("legalAidService"), v.literal("legalResource")),
//     limit: v.optional(v.number()),
//     days: v.optional(v.number()),
//   },
//   handler: async (ctx, args) => {
//     const days = args.days || 7;
//     const cutoffDate = Date.now() - (days * 24 * 60 * 60 * 1000);
    
//     const recentFavorites = await ctx.db
//       .query("userFavorites")
//       .filter((q: any) => 
//         q.and(
//           q.eq(q.field("itemType"), args.itemType),
//           q.gte(q.field("addedAt"), cutoffDate)
//         )
//       )
//       .collect();

//     // Count favorites per item
//     const itemCounts = new Map<string, number>();
//     recentFavorites.forEach((fav: any) => {
//       const count = itemCounts.get(fav.itemId) || 0;
//       itemCounts.set(fav.itemId, count + 1);
//     });

//     // Get top popular items
//     const popularItemIds = Array.from(itemCounts.entries())
//       .sort(([,a], [,b]) => b - a)
//       .slice(0, args.limit || 10)
//       .map(([itemId, count]) => ({ itemId, favoriteCount: count }));

//     const popularItems = await Promise.all(
//       popularItemIds.map(async ({ itemId, favoriteCount }) => {
//         try {
//           const item = await ctx.db.get(itemId as any); // Cast string to ID - in production, use proper ID mapping
//           return item ? {
//             ...item,
//             favoriteCount,
//             popularity: favoriteCount / recentFavorites.length,
//           } : null;
//         } catch (error) {
//           return null;
//         }
//       })
//     );

//     return popularItems.filter(Boolean);
//   },
// });

// export const getRecommendationStats = query({
//   args: { days: v.optional(v.number()) },
//   handler: async (ctx, args) => {
//     const userId = await auth.getUserId(ctx);
//     if (!userId) {
//       return null;
//     }

//     const days = args.days || 30;
//     const cutoffDate = Date.now() - (days * 24 * 60 * 60 * 1000);

//     const recommendations = await ctx.db
//       .query("userRecommendations")
//       .withIndex("by_user", (q) => q.eq("userId", userId))
//       .filter((q: any) => q.gte(q.field("generatedAt"), cutoffDate))
//       .collect();

//     const stats = {
//       totalRecommendations: recommendations.length,
//       clickedRecommendations: recommendations.filter(r => r.clicked).length,
//       clickThroughRate: 0,
//       recommendationsByType: {
//         lawyer: recommendations.filter(r => r.itemType === "lawyer").length,
//         legalAidService: recommendations.filter(r => r.itemType === "legalAidService").length,
//         legalResource: recommendations.filter(r => r.itemType === "legalResource").length,
//       },
//       averageRelevanceScore: 0,
//       topReasons: [] as Array<{ reason: string; count: number }>,
//     };

//     if (recommendations.length > 0) {
//       stats.clickThroughRate = stats.clickedRecommendations / stats.totalRecommendations;
//       stats.averageRelevanceScore = recommendations.reduce((sum, r) => sum + r.relevanceScore, 0) / recommendations.length;

//       // Count reasons
//       const reasonCounts = new Map<string, number>();
//       recommendations.forEach(rec => {
//         rec.reasons.forEach(reason => {
//           const count = reasonCounts.get(reason) || 0;
//           reasonCounts.set(reason, count + 1);
//         });
//       });

//       stats.topReasons = Array.from(reasonCounts.entries())
//         .map(([reason, count]) => ({ reason, count }))
//         .sort((a, b) => b.count - a.count)
//         .slice(0, 5);
//     }

//     return stats;
//   },
// });