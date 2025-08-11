/**
 * USER QUERIES - TYPE-SAFE BEST PRACTICES
 * 
 * Following Convex Auth best practices:
 * - Extended users table (no separate userProfiles)
 * - Full type safety with Doc<"users">
 * - Proper error handling
 * - Efficient queries
 */

import { query } from "./_generated/server";
import { auth } from "./auth";
import type { Doc } from "./_generated/dataModel";

/**
 * Get current authenticated user with extended fields
 * Uses the extended users table following Convex Auth best practices
 */
export const getCurrentUser = query({
  args: {},
  handler: async (ctx): Promise<Doc<"users"> | null> => {
    const userId = await auth.getUserId(ctx);
    if (!userId) return null;
    
    const user = await ctx.db.get(userId);
    return user || null;
  },
});

/**
 * Legacy compatibility - same as getCurrentUser
 * @deprecated Use getCurrentUser instead for better naming
 */
export const viewer = query({
  args: {},
  handler: async (ctx): Promise<Doc<"users"> | null> => {
    const userId = await auth.getUserId(ctx);
    if (!userId) return null;
    
    const user = await ctx.db.get(userId);
    return user || null;
  },
});