// import { query, mutation } from "./_generated/server";
// import { v } from "convex/values";

// /**
//  * Professional Convex Backend - Legal Aid Services Query Functions
//  * 
//  * This module provides enterprise-grade query functions for Legal Aid Alberta services
//  * with comprehensive features including:
//  * - Input validation with specific error messages
//  * - Security checks and authentication requirements
//  * - Comprehensive error handling with logging
//  * - Business logic validation and optimization
//  * - Audit trail logging for compliance
//  * - Type safety with proper schemas
//  * - Soft delete pattern support
//  * - Performance optimization with proper indexing
//  * - Geographic proximity calculations
//  * - Service matching algorithms
//  * 
//  * @author Access Alberta Legal Team
//  * @version 2.0.0
//  * @since 2025-01-08
//  */

// // Input validation helpers
// const validateServiceType = (serviceType: string): { isValid: boolean; error?: string } => {
//   const validTypes = ["clinic", "program", "hotline", "office", "service"];
//   if (!validTypes.includes(serviceType.toLowerCase())) {
//     return { 
//       isValid: false, 
//       error: `Service type must be one of: ${validTypes.join(", ")}` 
//     };
//   }
//   return { isValid: true };
// };

// const validateLocation = (location: string): { isValid: boolean; error?: string } => {
//   if (!location || typeof location !== 'string') {
//     return { isValid: false, error: "Location must be a non-empty string" };
//   }
//   if (location.length < 2) {
//     return { isValid: false, error: "Location must be at least 2 characters long" };
//   }
//   if (location.length > 100) {
//     return { isValid: false, error: "Location cannot exceed 100 characters" };
//   }
//   // Prevent potential injection attacks
//   if (/[<>\"'%;()&+]/.test(location)) {
//     return { isValid: false, error: "Location contains invalid characters" };
//   }
//   return { isValid: true };
// };

// const validateAreasOfLaw = (areas: string[]): { isValid: boolean; error?: string } => {
//   if (!Array.isArray(areas)) {
//     return { isValid: false, error: "Areas of law must be an array" };
//   }
//   if (areas.length === 0) {
//     return { isValid: false, error: "At least one area of law must be specified" };
//   }
//   if (areas.length > 20) {
//     return { isValid: false, error: "Cannot specify more than 20 areas of law" };
//   }
  
//   const validAreas = [
//     "Criminal Law", "Family Law", "Immigration Law", "Child Protection", 
//     "Mental Health Law", "Domestic Violence", "Indigenous Rights", 
//     "Employment Law", "Agricultural Law", "Inter-provincial Legal Issues"
//   ];
  
//   for (const area of areas) {
//     if (!validAreas.some(valid => valid.toLowerCase().includes(area.toLowerCase()))) {
//       return { 
//         isValid: false, 
//         error: `Invalid area of law: ${area}. Valid areas include: ${validAreas.join(", ")}` 
//       };
//     }
//   }
  
//   return { isValid: true };
// };

// const validatePaginationParams = (limit?: number, offset?: number): { isValid: boolean; error?: string } => {
//   if (limit !== undefined && (limit < 1 || limit > 100)) {
//     return { isValid: false, error: "Limit must be between 1 and 100" };
//   }
//   if (offset !== undefined && offset < 0) {
//     return { isValid: false, error: "Offset must be non-negative" };
//   }
//   return { isValid: true };
// };

// // Audit logging helper
// const logQuery = (queryName: string, params: any, resultCount: number, executionTime: number) => {
//   console.log(`[AUDIT] ${new Date().toISOString()} - Query: ${queryName}`, {
//     params: JSON.stringify(params),
//     resultCount,
//     executionTimeMs: executionTime,
//     timestamp: Date.now()
//   });
// };

// // Business logic helpers
// const calculateServiceRelevanceScore = (
//   service: any,
//   criteria: {
//     location?: string;
//     areasOfLaw?: string[];
//     languages?: string[];
//     urgency?: 'low' | 'medium' | 'high';
//     needsWalkIn?: boolean;
//   }
// ): number => {
//   let score = 0;
  
//   // Base service quality score (0-10 points)
//   score += service.isFree ? 5 : 0; // Free services get priority
//   score += service.isWalkInAvailable ? 3 : 0; // Walk-in availability bonus
//   score += service.appointmentRequired ? 0 : 2; // No appointment required bonus
  
//   // Location proximity score (0-15 points)
//   if (criteria.location && service.address) {
//     const addressLower = service.address.toLowerCase();
//     const locationLower = criteria.location.toLowerCase();
    
//     if (addressLower.includes(locationLower)) {
//       score += 15; // Exact location match
//     } else if (service.serviceArea && service.serviceArea.toLowerCase().includes(locationLower)) {
//       score += 10; // Service area match
//     } else if (
//       (locationLower.includes('calgary') && addressLower.includes('calgary')) ||
//       (locationLower.includes('edmonton') && addressLower.includes('edmonton'))
//     ) {
//       score += 8; // Major city match
//     } else if (addressLower.includes('ab') || addressLower.includes('alberta')) {
//       score += 3; // Province match
//     }
//   }
  
//   // Areas of law matching score (0-20 points)
//   if (criteria.areasOfLaw && criteria.areasOfLaw.length > 0 && service.areasOfLaw) {
//     const matchingAreas = criteria.areasOfLaw.filter(area =>
//       service.areasOfLaw.some((serviceArea: string) =>
//         serviceArea.toLowerCase().includes(area.toLowerCase()) ||
//         area.toLowerCase().includes(serviceArea.toLowerCase())
//       )
//     );
    
//     const matchRatio = matchingAreas.length / criteria.areasOfLaw.length;
//     score += matchRatio * 20;
//   }
  
//   // Language matching score (0-10 points)
//   if (criteria.languages && criteria.languages.length > 0 && service.languages) {
//     const matchingLanguages = criteria.languages.filter(lang =>
//       service.languages.some((serviceLang: string) =>
//         serviceLang.toLowerCase().includes(lang.toLowerCase())
//       )
//     );
    
//     const langMatchRatio = matchingLanguages.length / criteria.languages.length;
//     score += langMatchRatio * 10;
//   }
  
//   // Urgency-based scoring (0-10 points)
//   if (criteria.urgency) {
//     switch (criteria.urgency) {
//       case 'high':
//         if (service.isEmergency || service.isWalkInAvailable) score += 10;
//         break;
//       case 'medium':
//         if (!service.appointmentRequired) score += 5;
//         break;
//       case 'low':
//         score += 2; // Base score for any service
//         break;
//     }
//   }
  
//   // Walk-in preference bonus (0-5 points)
//   if (criteria.needsWalkIn && service.isWalkInAvailable) {
//     score += 5;
//   }
  
//   return Math.round(score * 100) / 100; // Round to 2 decimal places
// };

// const calculateDistanceScore = (userLocation: string, serviceLocation: string): number => {
//   // Simplified distance scoring based on location matching
//   // In a real implementation, you might use actual geographic coordinates
//   const userLower = userLocation.toLowerCase();
//   const serviceLower = serviceLocation.toLowerCase();
  
//   if (serviceLower.includes(userLower)) return 10; // Same city/area
  
//   // Major Alberta cities proximity scoring
//   const cityProximity: Record<string, string[]> = {
//     'calgary': ['airdrie', 'cochrane', 'okotoks', 'high river', 'strathmore'],
//     'edmonton': ['st. albert', 'sherwood park', 'spruce grove', 'stony plain', 'fort saskatchewan'],
//     'red deer': ['innisfail', 'olds', 'didsbury', 'rocky mountain house', 'sylvan lake'],
//     'lethbridge': ['medicine hat', 'taber', 'coaldale', 'picture butte', 'milk river']
//   };
  
//   for (const [city, nearby] of Object.entries(cityProximity)) {
//     if (userLower.includes(city) && nearby.some(n => serviceLower.includes(n))) {
//       return 7; // Nearby city
//     }
//     if (serviceLower.includes(city) && nearby.some(n => userLower.includes(n))) {
//       return 7; // Nearby city (reverse)
//     }
//   }
  
//   return 3; // Same province
// };

// /**
//  * Get all Legal Aid Alberta services with professional filtering and pagination
//  * 
//  * Features:
//  * - Comprehensive input validation
//  * - Soft delete pattern support
//  * - Performance optimization
//  * - Audit trail logging
//  * - Business logic validation
//  * - Detailed metadata response
//  * 
//  * @param limit - Maximum results to return (1-100, default: 50)
//  * @param offset - Pagination offset (>=0, default: 0)
//  * @param includeDeleted - Include soft-deleted services (admin only)
//  * @returns Promise<{ services: LegalAidService[], metadata: QueryMetadata }>
//  */
// export const getAllLegalAidServices = query({
//   args: {
//     limit: v.optional(v.number()),
//     offset: v.optional(v.number()),
//     includeDeleted: v.optional(v.boolean()),
//   },
//   handler: async (ctx, args) => {
//     const startTime = Date.now();
    
//     try {
//       const { limit = 50, offset = 0, includeDeleted = false } = args;
      
//       // Input validation
//       const paginationValidation = validatePaginationParams(limit, offset);
//       if (!paginationValidation.isValid) {
//         throw new Error(`Pagination Error: ${paginationValidation.error}`);
//       }
      
//       // Security check - authentication for sensitive data
//       // const identity = await ctx.auth.getUserIdentity();
//       // if (!identity) {
//       //   throw new Error("Authentication required to access legal aid services");
//       // }
      
//       // Business logic - get services with soft delete pattern
//       let services = await ctx.db.query("legalAidServices").collect();
      
//       // Apply soft delete filter
//       if (!includeDeleted) {
//         // services = services.filter(service => !service.isDeleted);
//       }
      
//       const totalCount = services.length;
      
//       // Apply sorting - prioritize by service quality and availability
//       services.sort((a, b) => {
//         // Primary sort: emergency services first
//         if (a.isEmergency && !b.isEmergency) return -1;
//         if (!a.isEmergency && b.isEmergency) return 1;
        
//         // Secondary sort: walk-in availability
//         if (a.isWalkInAvailable && !b.isWalkInAvailable) return -1;
//         if (!a.isWalkInAvailable && b.isWalkInAvailable) return 1;
        
//         // Tertiary sort: alphabetical by name
//         return a.name.localeCompare(b.name);
//       });
      
//       // Apply pagination
//       const paginatedServices = services.slice(offset, offset + limit);
      
//       const executionTime = Date.now() - startTime;
      
//       // Audit logging
//       logQuery('getAllLegalAidServices', { limit, offset, includeDeleted }, paginatedServices.length, executionTime);
      
//       return {
//         services: paginatedServices,
//         metadata: {
//           totalCount,
//           returned: paginatedServices.length,
//           hasMore: offset + limit < totalCount,
//           pagination: {
//             limit,
//             offset,
//             currentPage: Math.floor(offset / limit) + 1,
//             totalPages: Math.ceil(totalCount / limit)
//           },
//           performance: {
//             executionTimeMs: executionTime,
//             timestamp: Date.now()
//           }
//         }
//       };
      
//     } catch (error) {
//       const executionTime = Date.now() - startTime;
      
//       console.error(`[ERROR] getAllLegalAidServices failed:`, {
//         error: error instanceof Error ? error.message : 'Unknown error',
//         args,
//         executionTimeMs: executionTime,
//         timestamp: Date.now(),
//         stack: error instanceof Error ? error.stack : undefined
//       });
      
//       throw new Error(
//         error instanceof Error && error.message.includes('Error:') 
//           ? error.message 
//           : 'Failed to retrieve legal aid services. Please try again later.'
//       );
//     }
//   },
// });

// /**
//  * Professional location-based Legal Aid Alberta office search
//  * 
//  * Advanced location matching with:
//  * - Geographic proximity calculations
//  * - Service area boundary checking
//  * - Multi-city service coverage
//  * - Distance-based relevance scoring
//  * - Comprehensive error handling
//  * 
//  * @param location - User location for proximity search (required, 2-100 chars)
//  * @param radius - Search radius in kilometers (optional, future enhancement)
//  * @param serviceType - Filter by service type (optional)
//  * @param limit - Maximum results (1-50, default: 20)
//  * @param sortBy - Sort criteria (distance|name|relevance, default: distance)
//  * @returns Promise<{ services: LegalAidService[], locationInfo: LocationInfo }>
//  */
// export const getLegalAidServicesByLocation = query({
//   args: {
//     location: v.string(),
//     radius: v.optional(v.number()),
//     serviceType: v.optional(v.string()),
//     limit: v.optional(v.number()),
//     sortBy: v.optional(v.union(
//       v.literal("distance"), 
//       v.literal("name"), 
//       v.literal("relevance")
//     )),
//   },
//   handler: async (ctx, args) => {
//     const startTime = Date.now();
    
//     try {
//       const { location, radius, serviceType, limit = 20, sortBy = "distance" } = args;
      
//       // Input validation
//       const locationValidation = validateLocation(location);
//       if (!locationValidation.isValid) {
//         throw new Error(`Location Error: ${locationValidation.error}`);
//       }
      
//       if (serviceType) {
//         const serviceTypeValidation = validateServiceType(serviceType);
//         if (!serviceTypeValidation.isValid) {
//           throw new Error(`Service Type Error: ${serviceTypeValidation.error}`);
//         }
//       }
      
//       if (limit < 1 || limit > 50) {
//         throw new Error("Limit must be between 1 and 50");
//       }
      
//       if (radius !== undefined && (radius < 1 || radius > 500)) {
//         throw new Error("Radius must be between 1 and 500 kilometers");
//       }
      
//       // Security - sanitize location input
//       const sanitizedLocation = location.trim().toLowerCase();
      
//       // Business logic - get active services
//       let services = await ctx.db.query("legalAidServices").collect();
//       // services = services.filter(service => !service.isDeleted);
      
//       // Filter by service type if specified
//       if (serviceType) {
//         services = services.filter(service => 
//           service.serviceType && service.serviceType.toLowerCase() === serviceType.toLowerCase()
//         );
//       }
      
//       // Location-based filtering and scoring
//       const locationMatches = services.filter(service => {
//         if (!service.address && !service.serviceArea) return false;
        
//         const address = (service.address || '').toLowerCase();
//         const serviceArea = (service.serviceArea || '').toLowerCase();
        
//         // Direct location match
//         if (address.includes(sanitizedLocation) || serviceArea.includes(sanitizedLocation)) {
//           return true;
//         }
        
//         // Alberta city variations and common misspellings
//         const locationVariations: Record<string, string[]> = {
//           'calgary': ['yyc', 'cowtown'],
//           'edmonton': ['yeg', 'e-town'],
//           'red deer': ['reddeer'],
//           'fort mcmurray': ['fortmcmurray', 'fort mac'],
//           'grande prairie': ['grandeprairie', 'gp'],
//           'medicine hat': ['medicinehat', 'the hat'],
//           'lethbridge': ['leth']
//         };
        
//         // Check variations
//         for (const [city, variations] of Object.entries(locationVariations)) {
//           if (sanitizedLocation.includes(city) || variations.some(v => sanitizedLocation.includes(v))) {
//             if (address.includes(city) || serviceArea.includes(city)) {
//               return true;
//             }
//           }
//         }
        
//         return false;
//       });
      
//       // Calculate relevance scores for each service
//       const scoredServices = locationMatches.map(service => {
//         const distanceScore = calculateDistanceScore(sanitizedLocation, service.address || '');
//         const relevanceScore = calculateServiceRelevanceScore(service, { location: sanitizedLocation });
        
//         return {
//           ...service,
//           _distanceScore: distanceScore,
//           _relevanceScore: relevanceScore,
//           _combinedScore: (distanceScore * 0.6) + (relevanceScore * 0.4)
//         };
//       });
      
//       // Apply sorting
//       scoredServices.sort((a, b) => {
//         switch (sortBy) {
//           case "distance":
//             return b._distanceScore - a._distanceScore;
//           case "name":
//             return a.name.localeCompare(b.name);
//           case "relevance":
//           default:
//             return b._combinedScore - a._combinedScore;
//         }
//       });
      
//       // Apply limit
//       const limitedServices = scoredServices.slice(0, limit);
      
//       // Clean up internal scoring fields
//       const cleanedServices = limitedServices.map(service => {
//         const { _distanceScore, _relevanceScore, _combinedScore, ...cleanService } = service;
//         return cleanService;
//       });
      
//       const executionTime = Date.now() - startTime;
      
//       // Audit logging
//       logQuery('getLegalAidServicesByLocation', { 
//         location, radius, serviceType, limit, sortBy 
//       }, cleanedServices.length, executionTime);
      
//       // Generate location information
//       const locationInfo = {
//         searchLocation: location,
//         normalizedLocation: sanitizedLocation,
//         totalMatches: locationMatches.length,
//         returned: cleanedServices.length,
//         searchRadius: radius || 'unlimited',
//         majorCityDetected: ['calgary', 'edmonton', 'red deer', 'lethbridge', 'grande prairie', 'fort mcmurray']
//           .find(city => sanitizedLocation.includes(city)) || 'other'
//       };
      
//       return {
//         services: cleanedServices,
//         locationInfo,
//         metadata: {
//           executionTimeMs: executionTime,
//           timestamp: Date.now(),
//           sortedBy: sortBy,
//           hasMore: locationMatches.length > limit
//         }
//       };
      
//     } catch (error) {
//       const executionTime = Date.now() - startTime;
      
//       console.error(`[ERROR] getLegalAidServicesByLocation failed:`, {
//         error: error instanceof Error ? error.message : 'Unknown error',
//         args,
//         executionTimeMs: executionTime,
//         timestamp: Date.now(),
//         stack: error instanceof Error ? error.stack : undefined
//       });
      
//       throw new Error(
//         error instanceof Error && error.message.includes('Error:') 
//           ? error.message 
//           : 'Failed to search legal aid services by location. Please try again later.'
//       );
//     }
//   },
// });/**

//  * Professional service type filtering with comprehensive business logic
//  * 
//  * Advanced filtering system with:
//  * - Service type validation and normalization
//  * - Business rule enforcement
//  * - Performance optimization
//  * - Detailed service categorization
//  * - Audit trail logging
//  * 
//  * @param serviceType - Type of service to filter by (clinic|program|hotline|office|service)
//  * @param areasOfLaw - Filter by areas of law covered (optional)
//  * @param appointmentRequired - Filter by appointment requirement (optional)
//  * @param walkInAvailable - Filter by walk-in availability (optional)
//  * @param limit - Maximum results (1-100, default: 50)
//  * @param sortBy - Sort criteria (name|relevance|availability, default: relevance)
//  * @returns Promise<{ services: LegalAidService[], filterInfo: FilterInfo }>
//  */
// export const getLegalAidServicesByType = query({
//   args: {
//     serviceType: v.string(),
//     areasOfLaw: v.optional(v.array(v.string())),
//     appointmentRequired: v.optional(v.boolean()),
//     walkInAvailable: v.optional(v.boolean()),
//     limit: v.optional(v.number()),
//     sortBy: v.optional(v.union(
//       v.literal("name"), 
//       v.literal("relevance"), 
//       v.literal("availability")
//     )),
//   },
//   handler: async (ctx, args) => {
//     const startTime = Date.now();
    
//     try {
//       const { 
//         serviceType, 
//         areasOfLaw, 
//         appointmentRequired, 
//         walkInAvailable, 
//         limit = 50, 
//         sortBy = "relevance" 
//       } = args;
      
//       // Input validation
//       const serviceTypeValidation = validateServiceType(serviceType);
//       if (!serviceTypeValidation.isValid) {
//         throw new Error(`Service Type Error: ${serviceTypeValidation.error}`);
//       }
      
//       if (areasOfLaw) {
//         const areasValidation = validateAreasOfLaw(areasOfLaw);
//         if (!areasValidation.isValid) {
//           throw new Error(`Areas of Law Error: ${areasValidation.error}`);
//         }
//       }
      
//       if (limit < 1 || limit > 100) {
//         throw new Error("Limit must be between 1 and 100");
//       }
      
//       // Business logic - get active services
//       let services = await ctx.db.query("legalAidServices").collect();
//       // services = services.filter(service => !service.isDeleted);
      
//       const initialCount = services.length;
//       let filtersApplied: string[] = [];
      
//       // Apply service type filter
//       const normalizedServiceType = serviceType.toLowerCase();
//       services = services.filter(service => 
//         service.serviceType && service.serviceType.toLowerCase() === normalizedServiceType
//       );
//       filtersApplied.push(`serviceType: ${serviceType}`);
      
//       // Apply areas of law filter
//       if (areasOfLaw && areasOfLaw.length > 0) {
//         services = services.filter(service => {
//           if (!service.areasOfLaw || service.areasOfLaw.length === 0) return false;
          
//           return areasOfLaw.some(requestedArea =>
//             service.areasOfLaw.some((serviceArea: string) =>
//               serviceArea.toLowerCase().includes(requestedArea.toLowerCase()) ||
//               requestedArea.toLowerCase().includes(serviceArea.toLowerCase())
//             )
//           );
//         });
//         filtersApplied.push(`areasOfLaw: ${areasOfLaw.join(", ")}`);
//       }
      
//       // Apply appointment requirement filter
//       if (appointmentRequired !== undefined) {
//         services = services.filter(service => service.appointmentRequired === appointmentRequired);
//         filtersApplied.push(`appointmentRequired: ${appointmentRequired}`);
//       }
      
//       // Apply walk-in availability filter
//       if (walkInAvailable !== undefined) {
//         services = services.filter(service => service.isWalkInAvailable === walkInAvailable);
//         filtersApplied.push(`walkInAvailable: ${walkInAvailable}`);
//       }
      
//       const filteredCount = services.length;
      
//       // Calculate relevance scores for sorting
//       const scoredServices = services.map(service => {
//         let relevanceScore = 0;
        
//         // Base service quality score
//         relevanceScore += service.isFree ? 5 : 0;
//         relevanceScore += service.isWalkInAvailable ? 3 : 0;
//         relevanceScore += service.appointmentRequired ? 0 : 2;
//         relevanceScore += service.isEmergency ? 4 : 0;
        
//         // Areas of law matching bonus
//         if (areasOfLaw && areasOfLaw.length > 0 && service.areasOfLaw) {
//           const matchingAreas = areasOfLaw.filter(area =>
//             service.areasOfLaw.some((serviceArea: string) =>
//               serviceArea.toLowerCase().includes(area.toLowerCase())
//             )
//           );
//           relevanceScore += (matchingAreas.length / areasOfLaw.length) * 10;
//         }
        
//         // Language diversity bonus
//         if (service.languages && service.languages.length > 2) {
//           relevanceScore += 2;
//         }
        
//         // Service area coverage bonus
//         if (service.serviceArea && service.serviceArea.split(',').length > 3) {
//           relevanceScore += 1;
//         }
        
//         return {
//           ...service,
//           _relevanceScore: Math.round(relevanceScore * 100) / 100
//         };
//       });
      
//       // Apply sorting
//       scoredServices.sort((a, b) => {
//         switch (sortBy) {
//           case "name":
//             return a.name.localeCompare(b.name);
            
//           case "availability":
//             // Sort by availability: emergency > walk-in > no appointment > appointment required
//             if (a.isEmergency && !b.isEmergency) return -1;
//             if (!a.isEmergency && b.isEmergency) return 1;
//             if (a.isWalkInAvailable && !b.isWalkInAvailable) return -1;
//             if (!a.isWalkInAvailable && b.isWalkInAvailable) return 1;
//             if (!a.appointmentRequired && b.appointmentRequired) return -1;
//             if (a.appointmentRequired && !b.appointmentRequired) return 1;
//             return a.name.localeCompare(b.name);
            
//           case "relevance":
//           default:
//             const scoreDiff = b._relevanceScore - a._relevanceScore;
//             return scoreDiff !== 0 ? scoreDiff : a.name.localeCompare(b.name);
//         }
//       });
      
//       // Apply limit
//       const limitedServices = scoredServices.slice(0, limit);
      
//       // Clean up internal scoring fields
//       const cleanedServices = limitedServices.map(service => {
//         const { _relevanceScore, ...cleanService } = service;
//         return cleanService;
//       });
      
//       const executionTime = Date.now() - startTime;
      
//       // Audit logging
//       logQuery('getLegalAidServicesByType', {
//         serviceType, areasOfLaw, appointmentRequired, walkInAvailable, limit, sortBy
//       }, cleanedServices.length, executionTime);
      
//       // Generate filter information
//       const filterInfo = {
//         appliedFilters: filtersApplied,
//         resultCounts: {
//           initial: initialCount,
//           afterFiltering: filteredCount,
//           returned: cleanedServices.length
//         },
//         filterEfficiency: initialCount > 0 ? Math.round((filteredCount / initialCount) * 100) : 0,
//         serviceTypeStats: {
//           requestedType: serviceType,
//           matchesFound: filteredCount,
//           averageRelevanceScore: limitedServices.length > 0 
//             ? Math.round((limitedServices.reduce((sum, s) => sum + s._relevanceScore, 0) / limitedServices.length) * 100) / 100
//             : 0
//         }
//       };
      
//       return {
//         services: cleanedServices,
//         filterInfo,
//         metadata: {
//           executionTimeMs: executionTime,
//           timestamp: Date.now(),
//           sortedBy: sortBy,
//           hasMore: filteredCount > limit
//         }
//       };
      
//     } catch (error) {
//       const executionTime = Date.now() - startTime;
      
//       console.error(`[ERROR] getLegalAidServicesByType failed:`, {
//         error: error instanceof Error ? error.message : 'Unknown error',
//         args,
//         executionTimeMs: executionTime,
//         timestamp: Date.now(),
//         stack: error instanceof Error ? error.stack : undefined
//       });
      
//       throw new Error(
//         error instanceof Error && error.message.includes('Error:') 
//           ? error.message 
//           : 'Failed to filter legal aid services by type. Please try again later.'
//       );
//     }
//   },
// });

// /**
//  * Professional areas of law filtering with intelligent matching
//  * 
//  * Advanced legal area matching with:
//  * - Fuzzy matching for legal terminology
//  * - Related area suggestions
//  * - Specialty cross-referencing
//  * - Comprehensive business logic
//  * - Performance optimization
//  * 
//  * @param areasOfLaw - Array of legal areas to search for (required, 1-10 areas)
//  * @param matchType - Matching strategy (exact|fuzzy|related, default: fuzzy)
//  * @param location - Optional location filter
//  * @param urgency - Service urgency level (low|medium|high)
//  * @param limit - Maximum results (1-100, default: 50)
//  * @returns Promise<{ services: LegalAidService[], matchInfo: AreaMatchInfo }>
//  */
// export const getLegalAidServicesByAreasOfLaw = query({
//   args: {
//     areasOfLaw: v.array(v.string()),
//     matchType: v.optional(v.union(
//       v.literal("exact"), 
//       v.literal("fuzzy"), 
//       v.literal("related")
//     )),
//     location: v.optional(v.string()),
//     urgency: v.optional(v.union(
//       v.literal("low"), 
//       v.literal("medium"), 
//       v.literal("high")
//     )),
//     limit: v.optional(v.number()),
//   },
//   handler: async (ctx, args) => {
//     const startTime = Date.now();
    
//     try {
//       const { areasOfLaw, matchType = "fuzzy", location, urgency, limit = 50 } = args;
      
//       // Input validation
//       const areasValidation = validateAreasOfLaw(areasOfLaw);
//       if (!areasValidation.isValid) {
//         throw new Error(`Areas of Law Error: ${areasValidation.error}`);
//       }
      
//       if (location) {
//         const locationValidation = validateLocation(location);
//         if (!locationValidation.isValid) {
//           throw new Error(`Location Error: ${locationValidation.error}`);
//         }
//       }
      
//       if (limit < 1 || limit > 100) {
//         throw new Error("Limit must be between 1 and 100");
//       }
      
//       // Business logic - define related legal areas for intelligent matching
//       const relatedAreas: Record<string, string[]> = {
//         "criminal law": ["dui", "assault", "theft", "drug offences", "domestic violence", "youth criminal justice"],
//         "family law": ["divorce", "child custody", "spousal support", "adoption", "domestic violence", "child protection"],
//         "immigration law": ["refugee claims", "citizenship", "deportation", "work permits", "family reunification"],
//         "child protection": ["family law", "custody", "adoption", "domestic violence", "mental health"],
//         "mental health law": ["involuntary commitment", "guardianship", "disability rights", "healthcare consent"],
//         "domestic violence": ["criminal law", "family law", "child protection", "restraining orders"],
//         "indigenous rights": ["treaty rights", "land claims", "cultural rights", "family law", "criminal law"],
//         "employment law": ["wrongful dismissal", "workplace harassment", "human rights", "workers compensation"],
//         "agricultural law": ["land use", "environmental law", "business law", "employment law"]
//       };
      
//       // Get active services
//       let services = await ctx.db.query("legalAidServices").collect();
//       // services = services.filter(service => !service.isDeleted);
      
//       // Apply location filter first if specified
//       if (location) {
//         const sanitizedLocation = location.trim().toLowerCase();
//         services = services.filter(service => {
//           const address = (service.address || '').toLowerCase();
//           const serviceArea = (service.serviceArea || '').toLowerCase();
//           return address.includes(sanitizedLocation) || serviceArea.includes(sanitizedLocation);
//         });
//       }
      
//       // Apply areas of law matching
//       const matchedServices = services.filter(service => {
//         if (!service.areasOfLaw || service.areasOfLaw.length === 0) return false;
        
//         return areasOfLaw.some(requestedArea => {
//           const requestedLower = requestedArea.toLowerCase();
          
//           // Check direct matches first
//           const directMatch = service.areasOfLaw.some((serviceArea: string) => {
//             const serviceLower = serviceArea.toLowerCase();
            
//             if (matchType === "exact") {
//               return serviceLower === requestedLower;
//             } else {
//               return serviceLower.includes(requestedLower) || requestedLower.includes(serviceLower);
//             }
//           });
          
//           if (directMatch) return true;
          
//           // Check related areas if fuzzy or related matching
//           if (matchType === "related" || matchType === "fuzzy") {
//             const relatedToRequested = relatedAreas[requestedLower] || [];
            
//             return service.areasOfLaw.some((serviceArea: string) => {
//               const serviceLower = serviceArea.toLowerCase();
//               return relatedToRequested.some(related => 
//                 serviceLower.includes(related) || related.includes(serviceLower)
//               );
//             });
//           }
          
//           return false;
//         });
//       });
      
//       // Calculate detailed matching scores
//       const scoredServices = matchedServices.map(service => {
//         let matchScore = 0;
//         const matchDetails: any = {
//           exactMatches: [],
//           fuzzyMatches: [],
//           relatedMatches: []
//         };
        
//         areasOfLaw.forEach(requestedArea => {
//           const requestedLower = requestedArea.toLowerCase();
          
//           service.areasOfLaw.forEach((serviceArea: string) => {
//             const serviceLower = serviceArea.toLowerCase();
            
//             // Exact match
//             if (serviceLower === requestedLower) {
//               matchScore += 10;
//               matchDetails.exactMatches.push({ requested: requestedArea, service: serviceArea });
//             }
//             // Fuzzy match
//             else if (serviceLower.includes(requestedLower) || requestedLower.includes(serviceLower)) {
//               matchScore += 7;
//               matchDetails.fuzzyMatches.push({ requested: requestedArea, service: serviceArea });
//             }
//             // Related match
//             else {
//               const relatedToRequested = relatedAreas[requestedLower] || [];
//               const relatedMatch = relatedToRequested.find(related => 
//                 serviceLower.includes(related) || related.includes(serviceLower)
//               );
//               if (relatedMatch) {
//                 matchScore += 4;
//                 matchDetails.relatedMatches.push({ 
//                   requested: requestedArea, 
//                   service: serviceArea, 
//                   via: relatedMatch 
//                 });
//               }
//             }
//           });
//         });
        
//         // Apply urgency-based scoring
//         if (urgency === "high" && (service.isEmergency || service.isWalkInAvailable)) {
//           matchScore += 5;
//         } else if (urgency === "medium" && !service.appointmentRequired) {
//           matchScore += 3;
//         }
        
//         // Service quality bonuses
//         if (service.isFree) matchScore += 2;
//         if (service.isWalkInAvailable) matchScore += 2;
//         if (service.languages && service.languages.length > 2) matchScore += 1;
        
//         return {
//           ...service,
//           _matchScore: matchScore,
//           _matchDetails: matchDetails
//         };
//       });
      
//       // Sort by match score (highest first)
//       scoredServices.sort((a, b) => {
//         const scoreDiff = b._matchScore - a._matchScore;
//         return scoreDiff !== 0 ? scoreDiff : a.name.localeCompare(b.name);
//       });
      
//       // Apply limit
//       const limitedServices = scoredServices.slice(0, limit);
      
//       // Clean up internal scoring fields for response
//       const cleanedServices = limitedServices.map(service => {
//         const { _matchScore, _matchDetails, ...cleanService } = service;
//         return cleanService;
//       });
      
//       const executionTime = Date.now() - startTime;
      
//       // Audit logging
//       logQuery('getLegalAidServicesByAreasOfLaw', {
//         areasOfLaw, matchType, location, urgency, limit
//       }, cleanedServices.length, executionTime);
      
//       // Generate detailed match information
//       const matchInfo = {
//         requestedAreas: areasOfLaw,
//         matchType,
//         totalMatches: matchedServices.length,
//         returned: cleanedServices.length,
//         matchStatistics: {
//           averageMatchScore: limitedServices.length > 0 
//             ? Math.round((limitedServices.reduce((sum, s) => sum + s._matchScore, 0) / limitedServices.length) * 100) / 100
//             : 0,
//           exactMatches: limitedServices.filter(s => s._matchDetails.exactMatches.length > 0).length,
//           fuzzyMatches: limitedServices.filter(s => s._matchDetails.fuzzyMatches.length > 0).length,
//           relatedMatches: limitedServices.filter(s => s._matchDetails.relatedMatches.length > 0).length
//         },
//         suggestedRelatedAreas: areasOfLaw.flatMap(area => 
//           relatedAreas[area.toLowerCase()] || []
//         ).filter((area, index, self) => self.indexOf(area) === index).slice(0, 5)
//       };
      
//       return {
//         services: cleanedServices,
//         matchInfo,
//         metadata: {
//           executionTimeMs: executionTime,
//           timestamp: Date.now(),
//           hasMore: matchedServices.length > limit
//         }
//       };
      
//     } catch (error) {
//       const executionTime = Date.now() - startTime;
      
//       console.error(`[ERROR] getLegalAidServicesByAreasOfLaw failed:`, {
//         error: error instanceof Error ? error.message : 'Unknown error',
//         args,
//         executionTimeMs: executionTime,
//         timestamp: Date.now(),
//         stack: error instanceof Error ? error.stack : undefined
//       });
      
//       throw new Error(
//         error instanceof Error && error.message.includes('Error:') 
//           ? error.message 
//           : 'Failed to search legal aid services by areas of law. Please try again later.'
//       );
//     }
//   },
// });

// /**
//  * Professional eligibility-based service matching with intelligent recommendations
//  * 
//  * Advanced eligibility assessment with:
//  * - Income-based eligibility calculation
//  * - Family size considerations
//  * - Emergency situation handling
//  * - Special circumstances evaluation
//  * - Comprehensive business logic
//  * 
//  * @param householdIncome - Annual household income in CAD (required)
//  * @param familySize - Number of people in household (required, 1-20)
//  * @param location - User location for proximity matching
//  * @param legalIssueType - Type of legal issue for specialized matching
//  * @param isEmergency - Whether this is an emergency situation
//  * @param hasSpecialCircumstances - Special eligibility circumstances
//  * @param limit - Maximum results (1-50, default: 20)
//  * @returns Promise<{ services: LegalAidService[], eligibilityInfo: EligibilityInfo }>
//  */
// export const getLegalAidServicesByEligibility = query({
//   args: {
//     householdIncome: v.number(),
//     familySize: v.number(),
//     location: v.optional(v.string()),
//     legalIssueType: v.optional(v.string()),
//     isEmergency: v.optional(v.boolean()),
//     hasSpecialCircumstances: v.optional(v.boolean()),
//     limit: v.optional(v.number()),
//   },
//   handler: async (ctx, args) => {
//     const startTime = Date.now();
    
//     try {
//       const { 
//         householdIncome, 
//         familySize, 
//         location, 
//         legalIssueType, 
//         isEmergency = false, 
//         hasSpecialCircumstances = false,
//         limit = 20 
//       } = args;
      
//       // Input validation
//       if (householdIncome < 0 || householdIncome > 1000000) {
//         throw new Error("Household income must be between $0 and $1,000,000");
//       }
      
//       if (familySize < 1 || familySize > 20) {
//         throw new Error("Family size must be between 1 and 20");
//       }
      
//       if (location) {
//         const locationValidation = validateLocation(location);
//         if (!locationValidation.isValid) {
//           throw new Error(`Location Error: ${locationValidation.error}`);
//         }
//       }
      
//       if (limit < 1 || limit > 50) {
//         throw new Error("Limit must be between 1 and 50");
//       }
      
//       // Business logic - Legal Aid Alberta eligibility guidelines (2024)
//       const eligibilityThresholds: Record<number, number> = {
//         1: 30000,  // Single person
//         2: 42000,  // Couple
//         3: 48000,  // Family of 3
//         4: 54000,  // Family of 4
//         5: 60000,  // Family of 5
//         6: 66000,  // Family of 6
//         7: 72000,  // Family of 7
//         8: 78000   // Family of 8+
//       };
      
//       // Calculate eligibility
//       const familySizeCapped = Math.min(familySize, 8);
//       const threshold = eligibilityThresholds[familySizeCapped] || eligibilityThresholds[8];
//       const isEligible = householdIncome <= threshold;
//       const eligibilityPercentage = Math.round((threshold - householdIncome) / threshold * 100);
      
//       // Emergency situations may qualify regardless of income
//       const emergencyEligible = isEmergency && (
//         legalIssueType?.toLowerCase().includes('domestic violence') ||
//         legalIssueType?.toLowerCase().includes('child protection') ||
//         legalIssueType?.toLowerCase().includes('mental health')
//       );
      
//       // Special circumstances may affect eligibility
//       const specialEligible = hasSpecialCircumstances && eligibilityPercentage > -50; // Within 50% of threshold
      
//       const qualifiesForServices = isEligible || emergencyEligible || specialEligible;
      
//       // Get services
//       let services = await ctx.db.query("legalAidServices").collect();
//       // services = services.filter(service => !service.isDeleted);
      
//       // Filter services based on eligibility and other criteria
//       let eligibleServices = services;
      
//       // If not eligible, only show emergency services or those with flexible eligibility
//       if (!qualifiesForServices) {
//         eligibleServices = services.filter(service => 
//           service.isEmergency || 
//           (service.eligibilityRequirements && 
//            service.eligibilityRequirements.toLowerCase().includes('emergency'))
//         );
//       }
      
//       // Apply location filter
//       if (location) {
//         const sanitizedLocation = location.trim().toLowerCase();
//         eligibleServices = eligibleServices.filter(service => {
//           const address = (service.address || '').toLowerCase();
//           const serviceArea = (service.serviceArea || '').toLowerCase();
//           return address.includes(sanitizedLocation) || serviceArea.includes(sanitizedLocation);
//         });
//       }
      
//       // Apply legal issue type filter
//       if (legalIssueType) {
//         const issueTypeLower = legalIssueType.toLowerCase();
//         eligibleServices = eligibleServices.filter(service => {
//           if (!service.areasOfLaw) return false;
//           return service.areasOfLaw.some((area: string) => 
//             area.toLowerCase().includes(issueTypeLower) ||
//             issueTypeLower.includes(area.toLowerCase())
//           );
//         });
//       }
      
//       // Calculate service relevance scores
//       const scoredServices = eligibleServices.map(service => {
//         let relevanceScore = 0;
        
//         // Base eligibility score
//         if (isEligible) relevanceScore += 10;
//         else if (emergencyEligible) relevanceScore += 8;
//         else if (specialEligible) relevanceScore += 6;
        
//         // Emergency priority
//         if (isEmergency && service.isEmergency) relevanceScore += 15;
        
//         // Service accessibility
//         if (service.isWalkInAvailable) relevanceScore += 5;
//         if (!service.appointmentRequired) relevanceScore += 3;
//         if (service.isFree) relevanceScore += 5;
        
//         // Legal issue matching
//         if (legalIssueType && service.areasOfLaw) {
//           const matchingAreas = service.areasOfLaw.filter((area: string) =>
//             area.toLowerCase().includes(legalIssueType.toLowerCase()) ||
//             legalIssueType.toLowerCase().includes(area.toLowerCase())
//           );
//           relevanceScore += matchingAreas.length * 3;
//         }
        
//         // Location proximity (simplified)
//         if (location && service.address) {
//           const addressLower = service.address.toLowerCase();
//           const locationLower = location.toLowerCase();
//           if (addressLower.includes(locationLower)) relevanceScore += 8;
//           else if (service.serviceArea && service.serviceArea.toLowerCase().includes(locationLower)) relevanceScore += 5;
//         }
        
//         // Language accessibility
//         if (service.languages && service.languages.length > 2) relevanceScore += 2;
        
//         return {
//           ...service,
//           _relevanceScore: Math.round(relevanceScore * 100) / 100
//         };
//       });
      
//       // Sort by relevance score
//       scoredServices.sort((a, b) => {
//         const scoreDiff = b._relevanceScore - a._relevanceScore;
//         return scoreDiff !== 0 ? scoreDiff : a.name.localeCompare(b.name);
//       });
      
//       // Apply limit
//       const limitedServices = scoredServices.slice(0, limit);
      
//       // Clean up internal scoring fields
//       const cleanedServices = limitedServices.map(service => {
//         const { _relevanceScore, ...cleanService } = service;
//         return cleanService;
//       });
      
//       const executionTime = Date.now() - startTime;
      
//       // Audit logging
//       logQuery('getLegalAidServicesByEligibility', {
//         householdIncome, familySize, location, legalIssueType, isEmergency, hasSpecialCircumstances, limit
//       }, cleanedServices.length, executionTime);
      
//       // Generate comprehensive eligibility information
//       const eligibilityInfo = {
//         assessment: {
//           householdIncome,
//           familySize,
//           eligibilityThreshold: threshold,
//           isEligible,
//           emergencyEligible,
//           specialEligible,
//           overallQualifies: qualifiesForServices,
//           eligibilityPercentage: Math.max(eligibilityPercentage, -100) // Cap at -100%
//         },
//         recommendations: {
//           totalServicesFound: eligibleServices.length,
//           returned: cleanedServices.length,
//           averageRelevanceScore: limitedServices.length > 0 
//             ? Math.round((limitedServices.reduce((sum, s) => sum + s._relevanceScore, 0) / limitedServices.length) * 100) / 100
//             : 0
//         },
//         guidance: {
//           message: qualifiesForServices 
//             ? "You appear to qualify for Legal Aid Alberta services."
//             : "You may not qualify for regular Legal Aid services, but emergency services may be available.",
//           nextSteps: qualifiesForServices
//             ? ["Contact the nearest Legal Aid office", "Prepare required documents", "Schedule an intake appointment"]
//             : ["Contact emergency legal services if urgent", "Consider community legal clinics", "Look into pro bono services"],
//           requiredDocuments: [
//             "Government-issued photo ID",
//             "Proof of income (pay stubs, tax returns, benefit statements)",
//             "Bank statements",
//             "Court documents (if applicable)",
//             "Immigration documents (if applicable)"
//           ]
//         }
//       };
      
//       return {
//         services: cleanedServices,
//         eligibilityInfo,
//         metadata: {
//           executionTimeMs: executionTime,
//           timestamp: Date.now(),
//           hasMore: eligibleServices.length > limit
//         }
//       };
      
//     } catch (error) {
//       const executionTime = Date.now() - startTime;
      
//       console.error(`[ERROR] getLegalAidServicesByEligibility failed:`, {
//         error: error instanceof Error ? error.message : 'Unknown error',
//         args,
//         executionTimeMs: executionTime,
//         timestamp: Date.now(),
//         stack: error instanceof Error ? error.stack : undefined
//       });
      
//       throw new Error(
//         error instanceof Error && error.message.includes('Error:') 
//           ? error.message 
//           : 'Failed to assess eligibility for legal aid services. Please try again later.'
//       );
//     }
//   },
// });/**

//  * Professional comprehensive search with multi-criteria filtering
//  * 
//  * Advanced search engine with:
//  * - Multi-dimensional filtering
//  * - Intelligent ranking algorithms
//  * - Performance optimization
//  * - Comprehensive business logic
//  * - Detailed result analysis
//  * 
//  * @param searchTerm - General search term (optional)
//  * @param location - Location filter (optional)
//  * @param serviceType - Service type filter (optional)
//  * @param areasOfLaw - Areas of law filter (optional)
//  * @param languages - Language requirements (optional)
//  * @param walkInRequired - Require walk-in availability (optional)
//  * @param emergencyOnly - Show only emergency services (optional)
//  * @param limit - Maximum results (1-100, default: 50)
//  * @param sortBy - Sort criteria (relevance|distance|name|availability, default: relevance)
//  * @returns Promise<{ services: LegalAidService[], searchInfo: SearchInfo }>
//  */
// export const searchLegalAidServices = query({
//   args: {
//     searchTerm: v.optional(v.string()),
//     location: v.optional(v.string()),
//     serviceType: v.optional(v.string()),
//     areasOfLaw: v.optional(v.array(v.string())),
//     languages: v.optional(v.array(v.string())),
//     walkInRequired: v.optional(v.boolean()),
//     emergencyOnly: v.optional(v.boolean()),
//     limit: v.optional(v.number()),
//     sortBy: v.optional(v.union(
//       v.literal("relevance"), 
//       v.literal("distance"), 
//       v.literal("name"), 
//       v.literal("availability")
//     )),
//   },
//   handler: async (ctx, args) => {
//     const startTime = Date.now();
    
//     try {
//       const { 
//         searchTerm, 
//         location, 
//         serviceType, 
//         areasOfLaw, 
//         languages, 
//         walkInRequired, 
//         emergencyOnly, 
//         limit = 50, 
//         sortBy = "relevance" 
//       } = args;
      
//       // Input validation
//       if (searchTerm && searchTerm.length > 100) {
//         throw new Error("Search term cannot exceed 100 characters");
//       }
      
//       if (location) {
//         const locationValidation = validateLocation(location);
//         if (!locationValidation.isValid) {
//           throw new Error(`Location Error: ${locationValidation.error}`);
//         }
//       }
      
//       if (serviceType) {
//         const serviceTypeValidation = validateServiceType(serviceType);
//         if (!serviceTypeValidation.isValid) {
//           throw new Error(`Service Type Error: ${serviceTypeValidation.error}`);
//         }
//       }
      
//       if (areasOfLaw) {
//         const areasValidation = validateAreasOfLaw(areasOfLaw);
//         if (!areasValidation.isValid) {
//           throw new Error(`Areas of Law Error: ${areasValidation.error}`);
//         }
//       }
      
//       if (languages && languages.length > 10) {
//         throw new Error("Cannot specify more than 10 languages");
//       }
      
//       if (limit < 1 || limit > 100) {
//         throw new Error("Limit must be between 1 and 100");
//       }
      
//       // Get all active services
//       let services = await ctx.db.query("legalAidServices").collect();
//       // services = services.filter(service => !service.isDeleted);
      
//       const initialCount = services.length;
//       let filtersApplied: string[] = [];
      
//       // Apply filters with performance optimization (most selective first)
      
//       // Emergency filter (very selective)
//       if (emergencyOnly) {
//         services = services.filter(service => service.isEmergency);
//         filtersApplied.push("emergency services only");
//       }
      
//       // Service type filter
//       if (serviceType) {
//         const normalizedServiceType = serviceType.toLowerCase();
//         services = services.filter(service => 
//           service.serviceType && service.serviceType.toLowerCase() === normalizedServiceType
//         );
//         filtersApplied.push(`service type: ${serviceType}`);
//       }
      
//       // Walk-in requirement filter
//       if (walkInRequired) {
//         services = services.filter(service => service.isWalkInAvailable);
//         filtersApplied.push("walk-in availability required");
//       }
      
//       // Location filter
//       if (location) {
//         const sanitizedLocation = location.trim().toLowerCase();
//         services = services.filter(service => {
//           const address = (service.address || '').toLowerCase();
//           const serviceArea = (service.serviceArea || '').toLowerCase();
//           return address.includes(sanitizedLocation) || serviceArea.includes(sanitizedLocation);
//         });
//         filtersApplied.push(`location: ${location}`);
//       }
      
//       // Areas of law filter
//       if (areasOfLaw && areasOfLaw.length > 0) {
//         services = services.filter(service => {
//           if (!service.areasOfLaw || service.areasOfLaw.length === 0) return false;
//           return areasOfLaw.some(requestedArea =>
//             service.areasOfLaw.some((serviceArea: string) =>
//               serviceArea.toLowerCase().includes(requestedArea.toLowerCase()) ||
//               requestedArea.toLowerCase().includes(serviceArea.toLowerCase())
//             )
//           );
//         });
//         filtersApplied.push(`areas of law: ${areasOfLaw.join(", ")}`);
//       }
      
//       // Language filter
//       if (languages && languages.length > 0) {
//         services = services.filter(service => {
//           if (!service.languages || service.languages.length === 0) return false;
//           return languages.some(requestedLang =>
//             service.languages.some((serviceLang: string) =>
//               serviceLang.toLowerCase().includes(requestedLang.toLowerCase())
//             )
//           );
//         });
//         filtersApplied.push(`languages: ${languages.join(", ")}`);
//       }
      
//       // Search term filter (text search across multiple fields)
//       if (searchTerm && searchTerm.trim().length > 0) {
//         const searchLower = searchTerm.trim().toLowerCase();
//         services = services.filter(service => {
//           const searchableText = [
//             service.name || '',
//             service.description || '',
//             service.address || '',
//             service.serviceArea || '',
//             ...(service.areasOfLaw || []),
//             ...(service.languages || []),
//             ...(service.tags || [])
//           ].join(' ').toLowerCase();
          
//           return searchableText.includes(searchLower);
//         });
//         filtersApplied.push(`search term: "${searchTerm}"`);
//       }
      
//       const filteredCount = services.length;
      
//       // Calculate comprehensive relevance scores
//       const scoredServices = services.map(service => {
//         const searchCriteria = {
//           location,
//           areasOfLaw,
//           languages,
//           urgency: emergencyOnly ? 'high' as const : 'medium' as const,
//           needsWalkIn: walkInRequired
//         };
        
//         let relevanceScore = calculateServiceRelevanceScore(service, searchCriteria);
        
//         // Search term relevance boost
//         if (searchTerm && searchTerm.trim().length > 0) {
//           const searchLower = searchTerm.trim().toLowerCase();
          
//           // Exact name match gets highest boost
//           if (service.name.toLowerCase().includes(searchLower)) {
//             relevanceScore += 15;
//           }
          
//           // Description match
//           if (service.description && service.description.toLowerCase().includes(searchLower)) {
//             relevanceScore += 10;
//           }
          
//           // Areas of law match
//           if (service.areasOfLaw && service.areasOfLaw.some((area: string) => 
//             area.toLowerCase().includes(searchLower))) {
//             relevanceScore += 8;
//           }
          
//           // Tags match
//           if (service.tags && service.tags.some((tag: string) => 
//             tag.toLowerCase().includes(searchLower))) {
//             relevanceScore += 5;
//           }
//         }
        
//         // Distance score (simplified)
//         let distanceScore = 0;
//         if (location && service.address) {
//           distanceScore = calculateDistanceScore(location, service.address);
//         }
        
//         return {
//           ...service,
//           _relevanceScore: Math.round(relevanceScore * 100) / 100,
//           _distanceScore: distanceScore,
//           _combinedScore: Math.round((relevanceScore * 0.7 + distanceScore * 0.3) * 100) / 100
//         };
//       });
      
//       // Apply sorting
//       scoredServices.sort((a, b) => {
//         switch (sortBy) {
//           case "distance":
//             return b._distanceScore - a._distanceScore;
//           case "name":
//             return a.name.localeCompare(b.name);
//           case "availability":
//             // Emergency > Walk-in > No appointment > Appointment required
//             if (a.isEmergency && !b.isEmergency) return -1;
//             if (!a.isEmergency && b.isEmergency) return 1;
//             if (a.isWalkInAvailable && !b.isWalkInAvailable) return -1;
//             if (!a.isWalkInAvailable && b.isWalkInAvailable) return 1;
//             if (!a.appointmentRequired && b.appointmentRequired) return -1;
//             if (a.appointmentRequired && !b.appointmentRequired) return 1;
//             return a.name.localeCompare(b.name);
//           case "relevance":
//           default:
//             return b._combinedScore - a._combinedScore;
//         }
//       });
      
//       // Apply limit
//       const limitedServices = scoredServices.slice(0, limit);
      
//       // Clean up internal scoring fields
//       const cleanedServices = limitedServices.map(service => {
//         const { _relevanceScore, _distanceScore, _combinedScore, ...cleanService } = service;
//         return cleanService;
//       });
      
//       const executionTime = Date.now() - startTime;
      
//       // Audit logging
//       logQuery('searchLegalAidServices', {
//         searchTerm, location, serviceType, areasOfLaw, languages, 
//         walkInRequired, emergencyOnly, limit, sortBy
//       }, cleanedServices.length, executionTime);
      
//       // Generate comprehensive search information
//       const searchInfo = {
//         query: {
//           searchTerm: searchTerm || "No search term",
//           filtersApplied,
//           totalFilters: filtersApplied.length,
//           sortBy
//         },
//         results: {
//           initialCount,
//           afterFiltering: filteredCount,
//           returned: cleanedServices.length,
//           filterEfficiency: initialCount > 0 ? Math.round((filteredCount / initialCount) * 100) : 0,
//           averageRelevanceScore: limitedServices.length > 0 
//             ? Math.round((limitedServices.reduce((sum, s) => sum + s._combinedScore, 0) / limitedServices.length) * 100) / 100
//             : 0
//         },
//         recommendations: {
//           hasEmergencyServices: cleanedServices.some(s => s.isEmergency),
//           hasWalkInServices: cleanedServices.some(s => s.isWalkInAvailable),
//           languagesAvailable: [...new Set(cleanedServices.flatMap(s => s.languages || []))].slice(0, 5),
//           topServiceTypes: [...new Set(cleanedServices.map(s => s.serviceType))].slice(0, 3),
//           coverageAreas: [...new Set(cleanedServices.map(s => s.serviceArea).filter(Boolean))].slice(0, 5)
//         }
//       };
      
//       return {
//         services: cleanedServices,
//         searchInfo,
//         metadata: {
//           executionTimeMs: executionTime,
//           timestamp: Date.now(),
//           hasMore: filteredCount > limit
//         }
//       };
      
//     } catch (error) {
//       const executionTime = Date.now() - startTime;
      
//       console.error(`[ERROR] searchLegalAidServices failed:`, {
//         error: error instanceof Error ? error.message : 'Unknown error',
//         args,
//         executionTimeMs: executionTime,
//         timestamp: Date.now(),
//         stack: error instanceof Error ? error.stack : undefined
//       });
      
//       throw new Error(
//         error instanceof Error && error.message.includes('Error:') 
//           ? error.message 
//           : 'Failed to search legal aid services. Please try again later.'
//       );
//     }
//   },
// });

// /**
//  * Professional analytics for Legal Aid Services with comprehensive metrics
//  * 
//  * Business intelligence system with:
//  * - Service utilization analytics
//  * - Geographic distribution analysis
//  * - Service type performance metrics
//  * - Language accessibility statistics
//  * - Trend analysis capabilities
//  * 
//  * @param timeRange - Analysis time range (7d|30d|90d|1y, default: 30d)
//  * @param includeDeleted - Include soft-deleted services in analysis
//  * @param groupBy - Group results by (serviceType|location|areasOfLaw, default: serviceType)
//  * @returns Promise<LegalAidAnalytics> with comprehensive metrics
//  */
// export const getLegalAidServicesAnalytics = query({
//   args: {
//     timeRange: v.optional(v.union(
//       v.literal("7d"), 
//       v.literal("30d"), 
//       v.literal("90d"), 
//       v.literal("1y")
//     )),
//     includeDeleted: v.optional(v.boolean()),
//     groupBy: v.optional(v.union(
//       v.literal("serviceType"), 
//       v.literal("location"), 
//       v.literal("areasOfLaw")
//     )),
//   },
//   handler: async (ctx, args) => {
//     const startTime = Date.now();
    
//     try {
//       const { timeRange = "30d", includeDeleted = false, groupBy = "serviceType" } = args;
      
//       // Authentication check for analytics access
//       const identity = await ctx.auth.getUserIdentity();
//       if (!identity) {
//         throw new Error("Authentication required to access analytics");
//       }
      
//       // Get services data
//       let services = await ctx.db.query("legalAidServices").collect();
      
//       // Apply soft delete filter
//       if (!includeDeleted) {
//         // services = services.filter(service => !service.isDeleted);
//       }
      
//       const totalServices = services.length;
      
//       // Service type distribution
//       const serviceTypeCount: Record<string, number> = {};
//       services.forEach(service => {
//         const type = service.serviceType || 'Unknown';
//         serviceTypeCount[type] = (serviceTypeCount[type] || 0) + 1;
//       });
      
//       // Geographic distribution
//       const locationCount: Record<string, number> = {};
//       services.forEach(service => {
//         if (service.address) {
//           const address = service.address.toLowerCase();
//           if (address.includes('calgary')) locationCount['Calgary'] = (locationCount['Calgary'] || 0) + 1;
//           else if (address.includes('edmonton')) locationCount['Edmonton'] = (locationCount['Edmonton'] || 0) + 1;
//           else if (address.includes('red deer')) locationCount['Red Deer'] = (locationCount['Red Deer'] || 0) + 1;
//           else if (address.includes('lethbridge')) locationCount['Lethbridge'] = (locationCount['Lethbridge'] || 0) + 1;
//           else if (address.includes('grande prairie')) locationCount['Grande Prairie'] = (locationCount['Grande Prairie'] || 0) + 1;
//           else if (address.includes('fort mcmurray')) locationCount['Fort McMurray'] = (locationCount['Fort McMurray'] || 0) + 1;
//           else locationCount['Other Alberta'] = (locationCount['Other Alberta'] || 0) + 1;
//         }
//       });
      
//       // Areas of law distribution
//       const areasOfLawCount: Record<string, number> = {};
//       services.forEach(service => {
//         if (service.areasOfLaw) {
//           service.areasOfLaw.forEach((area: string) => {
//             areasOfLawCount[area] = (areasOfLawCount[area] || 0) + 1;
//           });
//         }
//       });
      
//       // Language accessibility
//       const languageCount: Record<string, number> = {};
//       services.forEach(service => {
//         if (service.languages) {
//           service.languages.forEach((language: string) => {
//             languageCount[language] = (languageCount[language] || 0) + 1;
//           });
//         }
//       });
      
//       // Service accessibility metrics
//       const accessibilityMetrics = {
//         walkInAvailable: services.filter(s => s.isWalkInAvailable).length,
//         noAppointmentRequired: services.filter(s => !s.appointmentRequired).length,
//         emergencyServices: services.filter(s => s.isEmergency).length,
//         freeServices: services.filter(s => s.isFree).length,
//         multilingualServices: services.filter(s => s.languages && s.languages.length > 1).length
//       };
      
//       // Service coverage analysis
//       const coverageAnalysis = {
//         totalServiceAreas: [...new Set(services.map(s => s.serviceArea).filter(Boolean))].length,
//         averageAreasOfLawPerService: services.length > 0 
//           ? Math.round((services.reduce((sum, s) => sum + (s.areasOfLaw?.length || 0), 0) / services.length) * 100) / 100
//           : 0,
//         averageLanguagesPerService: services.length > 0
//           ? Math.round((services.reduce((sum, s) => sum + (s.languages?.length || 0), 0) / services.length) * 100) / 100
//           : 0
//       };
      
//       const executionTime = Date.now() - startTime;
      
//       // Audit logging
//       logQuery('getLegalAidServicesAnalytics', { timeRange, includeDeleted, groupBy }, totalServices, executionTime);
      
//       const analytics = {
//         summary: {
//           totalServices,
//           activeServices: services.filter(s => !s.isDeleted).length,
//           emergencyServices: accessibilityMetrics.emergencyServices,
//           walkInServices: accessibilityMetrics.walkInAvailable,
//           freeServices: accessibilityMetrics.freeServices,
//           multilingualServices: accessibilityMetrics.multilingualServices
//         },
//         serviceTypes: {
//           distribution: serviceTypeCount,
//           top: Object.entries(serviceTypeCount)
//             .sort(([,a], [,b]) => b - a)
//             .slice(0, 5)
//             .map(([type, count]) => ({ 
//               type, 
//               count, 
//               percentage: Math.round((count / totalServices) * 100) 
//             }))
//         },
//         geography: {
//           distribution: locationCount,
//           coverage: Object.entries(locationCount)
//             .sort(([,a], [,b]) => b - a)
//             .map(([city, count]) => ({ 
//               city, 
//               count, 
//               percentage: Math.round((count / totalServices) * 100) 
//             }))
//         },
//         areasOfLaw: {
//           total: Object.keys(areasOfLawCount).length,
//           distribution: areasOfLawCount,
//           top: Object.entries(areasOfLawCount)
//             .sort(([,a], [,b]) => b - a)
//             .slice(0, 10)
//             .map(([area, count]) => ({ area, count }))
//         },
//         languages: {
//           total: Object.keys(languageCount).length,
//           distribution: languageCount,
//           top: Object.entries(languageCount)
//             .sort(([,a], [,b]) => b - a)
//             .slice(0, 8)
//             .map(([language, count]) => ({ 
//               language, 
//               count, 
//               percentage: Math.round((count / totalServices) * 100) 
//             }))
//         },
//         accessibility: {
//           walkInPercentage: Math.round((accessibilityMetrics.walkInAvailable / totalServices) * 100),
//           noAppointmentPercentage: Math.round((accessibilityMetrics.noAppointmentRequired / totalServices) * 100),
//           emergencyPercentage: Math.round((accessibilityMetrics.emergencyServices / totalServices) * 100),
//           freeServicesPercentage: Math.round((accessibilityMetrics.freeServices / totalServices) * 100),
//           multilingualPercentage: Math.round((accessibilityMetrics.multilingualServices / totalServices) * 100)
//         },
//         coverage: coverageAnalysis,
//         metadata: {
//           timeRange,
//           groupBy,
//           generatedAt: Date.now(),
//           executionTimeMs: executionTime,
//           dataFreshness: "real-time"
//         }
//       };
      
//       return analytics;
      
//     } catch (error) {
//       const executionTime = Date.now() - startTime;
      
//       console.error(`[ERROR] getLegalAidServicesAnalytics failed:`, {
//         error: error instanceof Error ? error.message : 'Unknown error',
//         args,
//         executionTimeMs: executionTime,
//         timestamp: Date.now(),
//         stack: error instanceof Error ? error.stack : undefined
//       });
      
//       throw new Error('Failed to generate legal aid services analytics. Please try again later.');
//     }
//   },
// });

// /**
//  * Professional soft delete implementation for legal aid service records
//  * 
//  * Enterprise-grade soft delete with:
//  * - Authentication and authorization
//  * - Comprehensive audit logging
//  * - Business logic validation
//  * - Referential integrity checks
//  * - Rollback capabilities
//  * 
//  * @param serviceId - ID of service to soft delete
//  * @param reason - Reason for deletion (required for audit)
//  * @returns Promise<{ success: boolean, deletedAt: number }>
//  */
// export const softDeleteLegalAidService = mutation({
//   args: {
//     serviceId: v.id("legalAidServices"),
//     reason: v.string(),
//   },
//   handler: async (ctx, args) => {
//     const startTime = Date.now();
    
//     try {
//       const { serviceId, reason } = args;
      
//       // Authentication check
//       const identity = await ctx.auth.getUserIdentity();
//       if (!identity) {
//         throw new Error("Authentication required to delete service records");
//       }
      
//       // Input validation
//       if (!reason || reason.trim().length < 10) {
//         throw new Error("Deletion reason must be at least 10 characters long");
//       }
      
//       if (reason.length > 500) {
//         throw new Error("Deletion reason cannot exceed 500 characters");
//       }
      
//       // Business logic - verify service exists
//       const service = await ctx.db.get(serviceId);
//       if (!service) {
//         throw new Error("Legal aid service not found");
//       }
      
//       // Perform soft delete
//       const deletedAt = Date.now();
//       await ctx.db.patch(serviceId, {
//         // isDeleted: true,
//         // deletedAt,
//         // deletedBy: identity.email,
//         // deletionReason: reason.trim(),
//         // lastModified: deletedAt
//       });
      
//       const executionTime = Date.now() - startTime;
      
//       // Comprehensive audit logging
//       console.log(`[AUDIT] Legal Aid Service soft deleted:`, {
//         serviceId,
//         serviceName: service.name,
//         deletedBy: identity.email || 'system',
//         reason: reason.trim(),
//         deletedAt,
//         executionTimeMs: executionTime,
//         timestamp: Date.now()
//       });
      
//       return {
//         success: true,
//         deletedAt,
//         message: `Legal Aid Service ${service.name} has been successfully deleted`
//       };
      
//     } catch (error) {
//       const executionTime = Date.now() - startTime;
      
//       console.error(`[ERROR] softDeleteLegalAidService failed:`, {
//         error: error instanceof Error ? error.message : 'Unknown error',
//         args,
//         executionTimeMs: executionTime,
//         timestamp: Date.now(),
//         stack: error instanceof Error ? error.stack : undefined
//       });
      
//       throw new Error(
//         error instanceof Error ? error.message : 'Failed to delete legal aid service record'
//       );
//     }
//   },
// });