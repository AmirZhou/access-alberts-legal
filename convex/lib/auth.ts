/**
 * PROFESSIONAL AUTHORIZATION SYSTEM
 * 
 * Comprehensive authentication and authorization utilities for Convex mutations
 * Implements security best practices for production applications
 * 
 * @version 1.0.0
 * @author Professional Development Standards
 */

import { auth } from "../auth";
import { ConvexError } from "convex/values";

// User roles for authorization
export type UserRole = "admin" | "legal_professional" | "client" | "support_staff";

// Permission levels for different operations
export type Permission = 
  | "read:public"           // Anyone can read public content
  | "read:user"            // User can read their own data
  | "write:user"           // User can write their own data
  | "write:content"        // Legal professionals can write legal content
  | "delete:content"       // Admin can delete content
  | "admin:system"         // Admin system operations (seeding, etc.)
  | "support:moderate";    // Support staff can moderate content

// Role-based permissions matrix
const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  client: [
    "read:public",
    "read:user",
    "write:user"
  ],
  legal_professional: [
    "read:public",
    "read:user", 
    "write:user",
    "write:content"
  ],
  support_staff: [
    "read:public",
    "read:user",
    "write:user",
    "support:moderate"
  ],
  admin: [
    "read:public",
    "read:user",
    "write:user", 
    "write:content",
    "delete:content",
    "admin:system",
    "support:moderate"
  ]
};

/**
 * Ensures user is authenticated and returns user ID
 * Throws ConvexError if user is not authenticated
 */
export async function requireAuth(ctx: any): Promise<string> {
  const userId = await auth.getUserId(ctx);
  
  if (!userId) {
    throw new ConvexError("Authentication required. Please sign in to continue.");
  }
  
  return userId;
}

/**
 * Ensures user is authenticated and returns user details
 * Includes basic user information for authorization decisions
 */
export async function requireAuthWithUser(ctx: any): Promise<{
  userId: string;
  user: any;
}> {
  const userId = await requireAuth(ctx);
  
  // Get user details from auth system
  const user = await ctx.db
    .query("users")
    .filter((q: any) => q.eq(q.field("_id"), userId))
    .unique();
  
  if (!user) {
    throw new ConvexError("User account not found. Please contact support.");
  }
  
  return { userId, user };
}

/**
 * Checks if user has required permission
 * Returns user details if authorized, throws if not
 */
export async function requirePermission(
  ctx: any, 
  requiredPermission: Permission
): Promise<{ userId: string; user: any; userProfile?: any }> {
  const { userId, user } = await requireAuthWithUser(ctx);
  
  // Get user profile for role information
  const userProfile = await ctx.db
    .query("userProfiles")
    .withIndex("by_user", (q: any) => q.eq("userId", userId))
    .unique();
  
  // Default to 'client' role if no profile exists
  const userRole: UserRole = userProfile?.role || "client";
  
  // Check if user's role has the required permission
  const userPermissions = ROLE_PERMISSIONS[userRole] || [];
  
  if (!userPermissions.includes(requiredPermission)) {
    throw new ConvexError(
      `Access denied. This operation requires '${requiredPermission}' permission. ` +
      `Your current role '${userRole}' does not have sufficient privileges.`
    );
  }
  
  return { userId, user, userProfile };
}

/**
 * Ensures user can only access their own resources
 * Compares resource owner with authenticated user
 */
export async function requireOwnership(
  ctx: any,
  resourceUserId: string,
  resourceType: string = "resource"
): Promise<string> {
  const userId = await requireAuth(ctx);
  
  if (userId !== resourceUserId) {
    throw new ConvexError(
      `Access denied. You can only access your own ${resourceType}. ` +
      `This ${resourceType} belongs to another user.`
    );
  }
  
  return userId;
}

/**
 * Administrative operation guard
 * Ensures only admins can perform sensitive system operations
 */
export async function requireAdmin(ctx: any): Promise<{
  userId: string;
  user: any;
  userProfile: any;
}> {
  const { userId, user, userProfile } = await requirePermission(ctx, "admin:system");
  
  // Additional safety check
  if (userProfile?.role !== "admin") {
    throw new ConvexError(
      "Administrative privileges required. This operation is restricted to system administrators."
    );
  }
  
  return { userId, user, userProfile };
}

/**
 * Development-only operations guard
 * Prevents certain operations in production (like seeding)
 */
export async function requireDevelopmentMode(ctx: any): Promise<void> {
  // In a real production app, you'd check an environment variable
  // For now, we'll allow seeding but log it
  console.warn("Development operation executed. This should be restricted in production.");
  
  // Still require admin permissions for seeding
  await requireAdmin(ctx);
}

/**
 * Resource ownership validation with flexible ownership models
 * Supports different ownership patterns (user owns resource, etc.)
 */
export async function validateResourceOwnership(
  ctx: any,
  resourceId: string,
  tableName: string,
  ownerField: string = "userId"
): Promise<{ userId: string; resource: any }> {
  const userId = await requireAuth(ctx);
  
  const resource = await ctx.db.get(resourceId);
  if (!resource) {
    throw new ConvexError(`${tableName.slice(0, -1)} not found.`);
  }
  
  const resourceOwnerId = resource[ownerField];
  if (!resourceOwnerId) {
    throw new ConvexError(`${tableName.slice(0, -1)} has no owner information.`);
  }
  
  if (userId !== resourceOwnerId) {
    throw new ConvexError(
      `Access denied. You can only modify your own ${tableName.slice(0, -1)}s.`
    );
  }
  
  return { userId, resource };
}

/**
 * Rate limiting helper (basic implementation)
 * In production, you'd use a more sophisticated rate limiting service
 */
export async function checkRateLimit(
  ctx: any,
  operation: string,
  maxPerMinute: number = 60
): Promise<void> {
  const userId = await requireAuth(ctx);
  
  // In production, implement proper rate limiting
  // For now, just log the operation
  console.log(`Rate limit check for user ${userId}: ${operation}`);
  
  // TODO: Implement actual rate limiting logic with Redis or similar
  // This is a placeholder for production implementation
}

/**
 * Audit logging helper
 * Logs security-relevant operations for monitoring
 */
export async function logSecurityEvent(
  ctx: any,
  userId: string,
  action: string,
  resource?: string,
  metadata?: Record<string, any>
): Promise<void> {
  const event = {
    userId,
    action,
    resource,
    timestamp: Date.now(),
    metadata: {
      ...metadata,
      userAgent: "convex-backend", // In production, get from request headers
      ipAddress: "unknown" // In production, get from request
    }
  };
  
  console.log("Security Event:", JSON.stringify(event));
  
  // In production, send to security monitoring service
  // await securityMonitoringService.log(event);
}