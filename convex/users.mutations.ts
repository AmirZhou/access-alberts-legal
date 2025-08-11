// /**
//  * USER MUTATIONS - PRODUCTION-GRADE IMPLEMENTATION
//  * 
//  * This file demonstrates professional-level:
//  * - Input validation with detailed error messages
//  * - Security checks and authorization
//  * - Comprehensive error handling
//  * - Business logic separation
//  * - Audit trail implementation
//  * - Type safety with proper schemas
//  * 
//  * @author Professional Development Standards
//  * @version 1.0.0
//  */

// import { mutation } from "./_generated/server";
// import { auth } from "./auth";
// import { v } from "convex/values";
// import { ConvexError } from "convex/values";

// // PROFESSIONAL VALIDATION SCHEMAS
// const ProfileUpdateSchema = v.object({
//   firstName: v.optional(v.string()),
//   lastName: v.optional(v.string()),
//   phoneNumber: v.optional(v.string()),
//   location: v.optional(v.object({
//     city: v.string(),
//     province: v.string(),
//     postalCode: v.optional(v.string()),
//   })),
//   legalInterests: v.optional(v.array(v.string())),
//   searchRadius: v.optional(v.number()),
// });

// const NotificationPreferencesSchema = v.object({
//   email: v.boolean(),
//   push: v.boolean(),
//   sms: v.boolean(),
//   legalUpdates: v.boolean(),
//   emergencyAlerts: v.boolean(),
// });

// // PROFESSIONAL VALIDATION FUNCTIONS
// const validatePhoneNumber = (phone: string): boolean => {
//   // Canadian phone number validation
//   const phoneRegex = /^(\+1)?[\s\-]?\(?([0-9]{3})\)?[\s\-]?([0-9]{3})[\s\-]?([0-9]{4})$/;
//   return phoneRegex.test(phone);
// };

// const validatePostalCode = (postalCode: string): boolean => {
//   // Canadian postal code validation
//   const postalRegex = /^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/;
//   return postalRegex.test(postalCode);
// };

// const validateStringLength = (str: string, fieldName: string, maxLength: number): void => {
//   if (str.length > maxLength) {
//     throw new ConvexError(`${fieldName} must be ${maxLength} characters or less`);
//   }
//   if (str.trim().length === 0) {
//     throw new ConvexError(`${fieldName} cannot be empty`);
//   }
// };

// const sanitizeString = (str: string): string => {
//   // Remove potential XSS and clean up input
//   return str.trim().replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
// };

// // PROFESSIONAL MUTATION IMPLEMENTATIONS
// export const updateProfile = mutation({
//   args: ProfileUpdateSchema,
//   handler: async (ctx, args) => {
//     try {
//       // SECURITY: Authenticate user
//       const userId = await auth.getUserId(ctx);
//       if (!userId) {
//         throw new ConvexError("Authentication required");
//       }

//       // VALIDATION: Input sanitization and validation
//       const updates: any = { updatedAt: Date.now() };
      
//       if (args.firstName !== undefined) {
//         validateStringLength(args.firstName, "First name", 50);
//         updates.firstName = sanitizeString(args.firstName);
//       }
      
//       if (args.lastName !== undefined) {
//         validateStringLength(args.lastName, "Last name", 50);
//         updates.lastName = sanitizeString(args.lastName);
//       }
      
//       if (args.phoneNumber !== undefined) {
//         if (!validatePhoneNumber(args.phoneNumber)) {
//           throw new ConvexError("Invalid phone number format");
//         }
//         updates.phoneNumber = args.phoneNumber;
//       }
      
//       if (args.location !== undefined) {
//         validateStringLength(args.location.city, "City", 100);
//         validateStringLength(args.location.province, "Province", 50);
        
//         if (args.location.postalCode && !validatePostalCode(args.location.postalCode)) {
//           throw new ConvexError("Invalid postal code format");
//         }
        
//         updates.location = {
//           city: sanitizeString(args.location.city),
//           province: sanitizeString(args.location.province),
//           postalCode: args.location.postalCode?.toUpperCase(),
//         };
//       }
      
//       if (args.searchRadius !== undefined) {
//         if (args.searchRadius < 1 || args.searchRadius > 100) {
//           throw new ConvexError("Search radius must be between 1 and 100 kilometers");
//         }
//         updates.searchRadius = args.searchRadius;
//       }

//       // BUSINESS LOGIC: Check if profile exists
//       const existingProfile = await ctx.db
//         .query("userProfiles")
//         .withIndex("by_user", (q) => q.eq("userId", userId))
//         .unique();

//       let profileId: string;
      
//       if (existingProfile) {
//         // Update existing profile
//         await ctx.db.patch(existingProfile._id, updates);
//         profileId = existingProfile._id;
//       } else {
//         // Create new profile with defaults
//         profileId = await ctx.db.insert("userProfiles", {
//           userId,
//           role: "client" as const,
//           isActive: true,
//           privacyConsent: false,
//           marketingConsent: false,
//           createdAt: Date.now(),
//           notificationPreferences: {
//             email: true,
//             push: true,
//             sms: false,
//             legalUpdates: true,
//             emergencyAlerts: true,
//           },
//           legalInterests: [],
//           preferredLanguages: ["en"],
//           ...updates,
//         });
//       }

//       // AUDIT TRAIL: Log the action (in production, you'd use a separate audit table)
//       console.log(`Profile updated for user ${userId}:`, {
//         profileId,
//         updatedFields: Object.keys(updates),
//         timestamp: new Date().toISOString(),
//       });

//       return { success: true, profileId };
      
//     } catch (error) {
//       // PROPER ERROR HANDLING
//       console.error("Profile update failed:", error);
      
//       if (error instanceof ConvexError) {
//         throw error; // Re-throw validation errors
//       }
      
//       // Log unexpected errors and throw generic message
//       throw new ConvexError("Profile update failed. Please try again.");
//     }
//   },
// });

// export const updateNotificationPreferences = mutation({
//   args: { preferences: NotificationPreferencesSchema },
//   handler: async (ctx, args) => {
//     try {
//       const userId = await auth.getUserId(ctx);
//       if (!userId) {
//         throw new ConvexError("Authentication required");
//       }

//       const profile = await ctx.db
//         .query("userProfiles")
//         .withIndex("by_user", (q) => q.eq("userId", userId))
//         .unique();

//       if (!profile) {
//         throw new ConvexError("User profile not found");
//       }

//       await ctx.db.patch(profile._id, {
//         notificationPreferences: args.preferences,
//         updatedAt: Date.now(),
//       });

//       return { success: true };
      
//     } catch (error) {
//       console.error("Notification preferences update failed:", error);
      
//       if (error instanceof ConvexError) {
//         throw error;
//       }
      
//       throw new ConvexError("Failed to update notification preferences");
//     }
//   },
// });

// // PROFESSIONAL SOFT DELETE IMPLEMENTATION
// export const deactivateProfile = mutation({
//   args: {},
//   handler: async (ctx) => {
//     try {
//       const userId = await auth.getUserId(ctx);
//       if (!userId) {
//         throw new ConvexError("Authentication required");
//       }

//       const profile = await ctx.db
//         .query("userProfiles")
//         .withIndex("by_user", (q) => q.eq("userId", userId))
//         .unique();

//       if (!profile) {
//         throw new ConvexError("User profile not found");
//       }

//       // Soft delete - don't actually remove data
//       await ctx.db.patch(profile._id, {
//         isActive: false,
//         deletedAt: Date.now(),
//         updatedAt: Date.now(),
//       });

//       // BUSINESS LOGIC: Clean up related data
//       // In production, you might want to anonymize favorites, search history, etc.
      
//       return { success: true };
      
//     } catch (error) {
//       console.error("Profile deactivation failed:", error);
      
//       if (error instanceof ConvexError) {
//         throw error;
//       }
      
//       throw new ConvexError("Failed to deactivate profile");
//     }
//   },
// });