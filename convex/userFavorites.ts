// /**
//  * USER FAVORITES FUNCTIONALITY - PRODUCTION-GRADE IMPLEMENTATION
//  * 
//  * This file implements comprehensive user favorites functionality including:
//  * - Add/remove favorites with validation
//  * - Categorization by resource type
//  * - Notes and tags functionality
//  * - Favorites-based recommendations
//  * 
//  * @author Professional Development Standards
//  * @version 1.0.0
//  */

// import { mutation, query } from "./_generated/server";
// import { auth } from "./auth";
// import { v } from "convex/values";
// import { ConvexError } from "convex/values";

// // VALIDATION SCHEMAS
// const AddFavoriteSchema = v.object({
//   itemType: v.union(v.literal("lawyer"), v.literal("legalAidService"), v.literal("legalResource")),
//   itemId: v.string(),
//   notes: v.optional(v.string()),
//   tags: v.optional(v.array(v.string())),
// });

// const UpdateFavoriteSchema = v.object({
//   favoriteId: v.id("userFavorites"),
//   notes: v.optional(v.string()),
//   tags: v.optional(v.array(v.string())),
// });

// // VALIDATION FUNCTIONS
// const validateItemExists = async (ctx: any, itemType: string, itemId: string): Promise<boolean> => {
//   let item;
  
//   switch (itemType) {
//     case "lawyer":
//       item = await ctx.db.get(itemId);
//       break;
//     case "legalAidService":
//       item = await ctx.db.get(itemId);
//       break;
//     case "legalResource":
//       item = await ctx.db.get(itemId);
//       break;
//     default:
//       return false;
//   }
  
//   return item !== null;
// };

// const sanitizeNotes = (notes: string): string => {
//   if (notes.length > 500) {
//     throw new ConvexError("Notes must be 500 characters or less");
//   }
//   return notes.trim().replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
// };

// const validateTags = (tags: string[]): string[] => {
//   if (tags.length > 10) {
//     throw new ConvexError("Maximum 10 tags allowed");
//   }
  
//   return tags.map(tag => {
//     if (tag.length > 50) {
//       throw new ConvexError("Each tag must be 50 characters or less");
//     }
//     return tag.trim().toLowerCase();
//   }).filter(tag => tag.length > 0);
// };

// // MUTATION FUNCTIONS
// export const addFavorite = mutation({
//   args: AddFavoriteSchema,
//   handler: async (ctx, args) => {
//     try {
//       const userId = await auth.getUserId(ctx);
//       if (!userId) {
//         throw new ConvexError("Authentication required");
//       }

//       // Validate item exists
//       const itemExists = await validateItemExists(ctx, args.itemType, args.itemId);
//       if (!itemExists) {
//         throw new ConvexError("Item not found");
//       }

//       // Check if already favorited
//       const existingFavorite = await ctx.db
//         .query("userFavorites")
//         .withIndex("by_user_and_item", (q) => 
//           q.eq("userId", userId).eq("itemId", args.itemId)
//         )
//         .unique();

//       if (existingFavorite) {
//         throw new ConvexError("Item is already in favorites");
//       }

//       // Validate and sanitize optional fields
//       let sanitizedNotes: string | undefined;
//       let validatedTags: string[] | undefined;

//       if (args.notes) {
//         sanitizedNotes = sanitizeNotes(args.notes);
//       }

//       if (args.tags) {
//         validatedTags = validateTags(args.tags);
//       }

//       // Insert favorite
//       const favoriteId = await ctx.db.insert("userFavorites", {
//         userId,
//         itemType: args.itemType,
//         itemId: args.itemId,
//         addedAt: Date.now(),
//         notes: sanitizedNotes,
//         tags: validatedTags,
//       });

//       return { success: true, favoriteId };

//     } catch (error) {
//       console.error("Add favorite failed:", error);
      
//       if (error instanceof ConvexError) {
//         throw error;
//       }
      
//       throw new ConvexError("Failed to add favorite. Please try again.");
//     }
//   },
// });

// export const removeFavorite = mutation({
//   args: { favoriteId: v.id("userFavorites") },
//   handler: async (ctx, args) => {
//     try {
//       const userId = await auth.getUserId(ctx);
//       if (!userId) {
//         throw new ConvexError("Authentication required");
//       }

//       const favorite = await ctx.db.get(args.favoriteId);
//       if (!favorite) {
//         throw new ConvexError("Favorite not found");
//       }

//       // Security check - ensure user owns this favorite
//       if (favorite.userId !== userId) {
//         throw new ConvexError("Unauthorized access");
//       }

//       await ctx.db.delete(args.favoriteId);

//       return { success: true };

//     } catch (error) {
//       console.error("Remove favorite failed:", error);
      
//       if (error instanceof ConvexError) {
//         throw error;
//       }
      
//       throw new ConvexError("Failed to remove favorite. Please try again.");
//     }
//   },
// });

// export const removeFavoriteByItem = mutation({
//   args: { itemId: v.string() },
//   handler: async (ctx, args) => {
//     try {
//       const userId = await auth.getUserId(ctx);
//       if (!userId) {
//         throw new ConvexError("Authentication required");
//       }

//       const favorite = await ctx.db
//         .query("userFavorites")
//         .withIndex("by_user_and_item", (q) => 
//           q.eq("userId", userId).eq("itemId", args.itemId)
//         )
//         .unique();

//       if (!favorite) {
//         throw new ConvexError("Favorite not found");
//       }

//       await ctx.db.delete(favorite._id);

//       return { success: true };

//     } catch (error) {
//       console.error("Remove favorite by item failed:", error);
      
//       if (error instanceof ConvexError) {
//         throw error;
//       }
      
//       throw new ConvexError("Failed to remove favorite. Please try again.");
//     }
//   },
// });

// export const updateFavorite = mutation({
//   args: UpdateFavoriteSchema,
//   handler: async (ctx, args) => {
//     try {
//       const userId = await auth.getUserId(ctx);
//       if (!userId) {
//         throw new ConvexError("Authentication required");
//       }

//       const favorite = await ctx.db.get(args.favoriteId);
//       if (!favorite) {
//         throw new ConvexError("Favorite not found");
//       }

//       // Security check
//       if (favorite.userId !== userId) {
//         throw new ConvexError("Unauthorized access");
//       }

//       const updates: any = {};

//       if (args.notes !== undefined) {
//         updates.notes = args.notes ? sanitizeNotes(args.notes) : undefined;
//       }

//       if (args.tags !== undefined) {
//         updates.tags = args.tags.length > 0 ? validateTags(args.tags) : undefined;
//       }

//       await ctx.db.patch(args.favoriteId, updates);

//       return { success: true };

//     } catch (error) {
//       console.error("Update favorite failed:", error);
      
//       if (error instanceof ConvexError) {
//         throw error;
//       }
      
//       throw new ConvexError("Failed to update favorite. Please try again.");
//     }
//   },
// });

// // QUERY FUNCTIONS
// export const getUserFavorites = query({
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
//       query = ctx.db.query("userFavorites").withIndex("by_user_and_type", (q: any) => 
//         q.eq("userId", userId).eq("itemType", args.itemType!)
//       );
//     } else {
//       query = ctx.db.query("userFavorites").withIndex("by_user", (q: any) => q.eq("userId", userId));
//     }

//     const favorites = await query
//       .order("desc")
//       .take(args.limit || 50);

//     // Enrich favorites with actual item data
//     const enrichedFavorites = await Promise.all(
//       favorites.map(async (favorite) => {
//         let itemData = null;
        
//         try {
//           itemData = await ctx.db.get(favorite.itemId as any); // Cast string to ID
//         } catch (error) {
//           console.warn(`Failed to fetch item data for ${favorite.itemId}:`, error);
//         }

//         return {
//           ...favorite,
//           itemData,
//         };
//       })
//     );

//     return enrichedFavorites;
//   },
// });

// export const getFavoritesByCategory = query({
//   args: {},
//   handler: async (ctx) => {
//     const userId = await auth.getUserId(ctx);
//     if (!userId) {
//       return {
//         lawyers: [],
//         legalAidServices: [],
//         legalResources: [],
//       };
//     }

//     const favorites = await ctx.db
//       .query("userFavorites")
//       .withIndex("by_user", (q) => q.eq("userId", userId))
//       .collect();

//     const categorized = {
//       lawyers: favorites.filter(f => f.itemType === "lawyer"),
//       legalAidServices: favorites.filter(f => f.itemType === "legalAidService"),
//       legalResources: favorites.filter(f => f.itemType === "legalResource"),
//     };

//     return categorized;
//   },
// });

// export const isFavorited = query({
//   args: { itemId: v.string() },
//   handler: async (ctx, args) => {
//     const userId = await auth.getUserId(ctx);
//     if (!userId) {
//       return false;
//     }

//     const favorite = await ctx.db
//       .query("userFavorites")
//       .withIndex("by_user_and_item", (q) => 
//         q.eq("userId", userId).eq("itemId", args.itemId)
//       )
//       .unique();

//     return favorite !== null;
//   },
// });

// export const getFavoritesCount = query({
//   args: {},
//   handler: async (ctx) => {
//     const userId = await auth.getUserId(ctx);
//     if (!userId) {
//       return {
//         total: 0,
//         lawyers: 0,
//         legalAidServices: 0,
//         legalResources: 0,
//       };
//     }

//     const favorites = await ctx.db
//       .query("userFavorites")
//       .withIndex("by_user", (q) => q.eq("userId", userId))
//       .collect();

//     return {
//       total: favorites.length,
//       lawyers: favorites.filter(f => f.itemType === "lawyer").length,
//       legalAidServices: favorites.filter(f => f.itemType === "legalAidService").length,
//       legalResources: favorites.filter(f => f.itemType === "legalResource").length,
//     };
//   },
// });

// // FAVORITES-BASED RECOMMENDATIONS
// export const getFavoritesBasedRecommendations = query({
//   args: { limit: v.optional(v.number()) },
//   handler: async (ctx, args) => {
//     const userId = await auth.getUserId(ctx);
//     if (!userId) {
//       return [];
//     }

//     const favorites = await ctx.db
//       .query("userFavorites")
//       .withIndex("by_user", (q) => q.eq("userId", userId))
//       .collect();

//     if (favorites.length === 0) {
//       return [];
//     }

//     // Analyze user's favorite patterns
//     const favoriteTypes = favorites.reduce((acc, fav) => {
//       acc[fav.itemType] = (acc[fav.itemType] || 0) + 1;
//       return acc;
//     }, {} as Record<string, number>);

//     const recommendations = [];

//     // Get favorite lawyers to recommend similar lawyers
//     const favoriteLawyers = favorites.filter(f => f.itemType === "lawyer");
//     if (favoriteLawyers.length > 0) {
//       const lawyerIds = favoriteLawyers.map(f => f.itemId);
//       const lawyers = await Promise.all(
//         lawyerIds.map((id: string) => ctx.db.get(id as any))
//       );
      
//       const specialties = lawyers
//         .filter(Boolean)
//         .flatMap((lawyer: any) => lawyer?.specialties || []);
      
//       const uniqueSpecialties = [...new Set(specialties)];
      
//       // Find similar lawyers
//       if (uniqueSpecialties.length > 0) {
//         const similarLawyers = await ctx.db
//           .query("lawyers")
//           .filter((q) => 
//             q.and(
//               q.neq(q.field("_id"), lawyerIds[0]), // Exclude already favorited
//               q.or(...uniqueSpecialties.map(specialty => 
//                 q.eq(q.field("specialties"), specialty)
//               ))
//             )
//           )
//           .take(5);

//         recommendations.push(...similarLawyers.map(lawyer => ({
//           itemType: "lawyer" as const,
//           itemId: lawyer._id,
//           itemData: lawyer,
//           reason: "Similar to your favorite lawyers",
//           relevanceScore: 0.8,
//         })));
//       }
//     }

//     // Get favorite legal resources to recommend similar resources
//     const favoriteResources = favorites.filter(f => f.itemType === "legalResource");
//     if (favoriteResources.length > 0) {
//       const resourceIds = favoriteResources.map(f => f.itemId);
//       const resources = await Promise.all(
//         resourceIds.map((id: string) => ctx.db.get(id as any))
//       );
      
//       const categories = resources
//         .filter(Boolean)
//         .map((resource: any) => resource?.category)
//         .filter(Boolean);
      
//       const uniqueCategories = [...new Set(categories)];
      
//       if (uniqueCategories.length > 0) {
//         const similarResources = await ctx.db
//           .query("legalResources")
//           .filter((q) => 
//             q.and(
//               q.neq(q.field("_id"), resourceIds[0]),
//               q.or(...uniqueCategories.map(category => 
//                 q.eq(q.field("category"), category)
//               ))
//             )
//           )
//           .take(5);

//         recommendations.push(...similarResources.map(resource => ({
//           itemType: "legalResource" as const,
//           itemId: resource._id,
//           itemData: resource,
//           reason: "Similar to your favorite resources",
//           relevanceScore: 0.7,
//         })));
//       }
//     }

//     // Sort by relevance score and limit results
//     return recommendations
//       .sort((a, b) => b.relevanceScore - a.relevanceScore)
//       .slice(0, args.limit || 10);
//   },
// });