/**
 * LEGAL AREA FAVORITES - CONVEX MUTATIONS AND QUERIES
 * 
 * Handles favoriting legal areas for the LegalAreaDetailSheet component
 */

import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { auth } from "./auth";

/**
 * Toggle legal area favorite
 */
export const toggleAreaFavorite = mutation({
  args: {
    areaId: v.id("legalAreaDetails"),
  },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) {
      throw new Error("Authentication required");
    }

    const existingFavorite = await ctx.db
      .query("userFavoriteAreas")
      .withIndex("by_user_and_area", (q) => 
        q.eq("userId", userId).eq("legalAreaId", args.areaId)
      )
      .first();

    if (existingFavorite) {
      await ctx.db.delete(existingFavorite._id);
      return { action: "removed", timestamp: Date.now() };
    } else {
      await ctx.db.insert("userFavoriteAreas", {
        userId,
        legalAreaId: args.areaId,
        addedAt: Date.now(),
      });
      return { action: "added", timestamp: Date.now() };
    }
  },
});

/**
 * Check if a legal area is favorited by the current user
 */
export const isAreaFavorited = query({
  args: { areaId: v.id("legalAreaDetails") },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    
    if (!userId) {
      return false;
    }

    const favorite = await ctx.db
      .query("userFavoriteAreas")
      .withIndex("by_user_and_area", (q) => 
        q.eq("userId", userId).eq("legalAreaId", args.areaId)
      )
      .first();

    return favorite !== null;
  },
});

/**
 * Get all favorite legal area IDs for the current user (for efficient UI state management)
 */
export const getUserFavoriteAreaIds = query({
  args: {},
  handler: async (ctx) => {
    const userId = await auth.getUserId(ctx);
    
    if (!userId) {
      return [];
    }

    const favorites = await ctx.db
      .query("userFavoriteAreas")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    return favorites.map(fav => fav.legalAreaId);
  },
});