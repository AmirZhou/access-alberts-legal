// import { query, mutation } from './_generated/server';
// import { v } from 'convex/values';
// import { requireDevelopmentMode } from './lib/auth';

// // Basic query functions
// export const getAll = query({
//   args: {},
//   handler: async (ctx) => {
//     return await ctx.db.query("legalResources").collect();
//   }
// });

// export const getByCategory = query({
//   args: { category: v.string() },
//   handler: async (ctx, args) => {
//     return await ctx.db.query("legalResources")
//       .withIndex("by_category", q => q.eq("category", args.category))
//       .collect();
//   }
// });

// export const getEmergency = query({
//   args: {},
//   handler: async (ctx) => {
//     return await ctx.db.query("legalResources")
//       .withIndex("by_emergency", q => q.eq("isEmergency", true))
//       .collect();
//   }
// });

// // Enhanced query functions for comprehensive legal resource retrieval

// export const getByType = query({
//   args: { type: v.string() },
//   handler: async (ctx, args) => {
//     return await ctx.db.query("legalResources")
//       .withIndex("by_type", q => q.eq("type", args.type))
//       .collect();
//   }
// });

// export const getFreeResources = query({
//   args: {},
//   handler: async (ctx) => {
//     return await ctx.db.query("legalResources")
//       .withIndex("by_free", q => q.eq("isFree", true))
//       .collect();
//   }
// });

// export const getByServiceArea = query({
//   args: { serviceArea: v.string() },
//   handler: async (ctx, args) => {
//     return await ctx.db.query("legalResources")
//       .withIndex("by_service_area", q => q.eq("serviceArea", args.serviceArea))
//       .collect();
//   }
// });

// // Combined filtering functions
// export const getByCategoryAndEmergency = query({
//   args: {
//     category: v.string(),
//     isEmergency: v.boolean()
//   },
//   handler: async (ctx, args) => {
//     return await ctx.db.query("legalResources")
//       .withIndex("by_category_and_emergency", q =>
//         q.eq("category", args.category).eq("isEmergency", args.isEmergency)
//       )
//       .collect();
//   }
// });

// export const getByCategoryAndFree = query({
//   args: {
//     category: v.string(),
//     isFree: v.boolean()
//   },
//   handler: async (ctx, args) => {
//     return await ctx.db.query("legalResources")
//       .withIndex("by_category_and_free", q =>
//         q.eq("category", args.category).eq("isFree", args.isFree)
//       )
//       .collect();
//   }
// });

// export const getEmergencyAndFree = query({
//   args: {},
//   handler: async (ctx) => {
//     return await ctx.db.query("legalResources")
//       .withIndex("by_emergency_and_free", q =>
//         q.eq("isEmergency", true).eq("isFree", true)
//       )
//       .collect();
//   }
// });

// export const getByCategoryAndServiceArea = query({
//   args: {
//     category: v.string(),
//     serviceArea: v.string()
//   },
//   handler: async (ctx, args) => {
//     return await ctx.db.query("legalResources")
//       .withIndex("by_category_and_service_area", q =>
//         q.eq("category", args.category).eq("serviceArea", args.serviceArea)
//       )
//       .collect();
//   }
// });

// export const getEmergencyByServiceArea = query({
//   args: { serviceArea: v.string() },
//   handler: async (ctx, args) => {
//     return await ctx.db.query("legalResources")
//       .withIndex("by_emergency_and_service_area", q =>
//         q.eq("isEmergency", true).eq("serviceArea", args.serviceArea)
//       )
//       .collect();
//   }
// });

// // Search functionality across title, description, and tags
// export const searchResources = query({
//   args: {
//     searchTerm: v.string(),
//     category: v.optional(v.string()),
//     isEmergency: v.optional(v.boolean()),
//     isFree: v.optional(v.boolean()),
//     serviceArea: v.optional(v.string()),
//     type: v.optional(v.string())
//   },
//   handler: async (ctx, args) => {
//     let resources = await ctx.db.query("legalResources").collect();

//     // Filter by search term across title, description, and tags
//     if (args.searchTerm) {
//       const searchLower = args.searchTerm.toLowerCase();
//       resources = resources.filter(resource =>
//         resource.title.toLowerCase().includes(searchLower) ||
//         resource.description.toLowerCase().includes(searchLower) ||
//         resource.tags.some(tag => tag.toLowerCase().includes(searchLower))
//       );
//     }

//     // Apply additional filters
//     if (args.category) {
//       resources = resources.filter(resource => resource.category === args.category);
//     }

//     if (args.isEmergency !== undefined) {
//       resources = resources.filter(resource => resource.isEmergency === args.isEmergency);
//     }

//     if (args.isFree !== undefined) {
//       resources = resources.filter(resource => resource.isFree === args.isFree);
//     }

//     if (args.serviceArea) {
//       resources = resources.filter(resource =>
//         resource.serviceArea === args.serviceArea ||
//         resource.serviceArea === "Province-wide Alberta"
//       );
//     }

//     if (args.type) {
//       resources = resources.filter(resource => resource.type === args.type);
//     }

//     return resources;
//   }
// });

// // Location-based filtering for Alberta regions and cities
// export const getByLocation = query({
//   args: {
//     location: v.string(),
//     includeProvinceWide: v.optional(v.boolean())
//   },
//   handler: async (ctx, args) => {
//     const resources = await ctx.db.query("legalResources").collect();

//     return resources.filter(resource => {
//       if (!resource.serviceArea) return false;

//       const serviceAreaLower = resource.serviceArea.toLowerCase();
//       const locationLower = args.location.toLowerCase();

//       // Check if service area matches the requested location
//       const matchesLocation = serviceAreaLower.includes(locationLower);

//       // Include province-wide services if requested (default true)
//       const includeProvinceWide = args.includeProvinceWide !== false;
//       const isProvinceWide = serviceAreaLower.includes("province-wide");

//       return matchesLocation || (includeProvinceWide && isProvinceWide);
//     });
//   }
// });

// // Advanced filtering with multiple criteria
// export const getResourcesWithFilters = query({
//   args: {
//     category: v.optional(v.string()),
//     type: v.optional(v.string()),
//     isEmergency: v.optional(v.boolean()),
//     isFree: v.optional(v.boolean()),
//     serviceArea: v.optional(v.string()),
//     languages: v.optional(v.array(v.string())),
//     hasPhone: v.optional(v.boolean()),
//     hasEmail: v.optional(v.boolean()),
//     hasAddress: v.optional(v.boolean()),
//     tags: v.optional(v.array(v.string()))
//   },
//   handler: async (ctx, args) => {
//     let resources = await ctx.db.query("legalResources").collect();

//     // Apply filters
//     if (args.category) {
//       resources = resources.filter(r => r.category === args.category);
//     }

//     if (args.type) {
//       resources = resources.filter(r => r.type === args.type);
//     }

//     if (args.isEmergency !== undefined) {
//       resources = resources.filter(r => r.isEmergency === args.isEmergency);
//     }

//     if (args.isFree !== undefined) {
//       resources = resources.filter(r => r.isFree === args.isFree);
//     }

//     if (args.serviceArea) {
//       resources = resources.filter(r =>
//         r.serviceArea === args.serviceArea ||
//         r.serviceArea === "Province-wide Alberta"
//       );
//     }

//     if (args.languages && args.languages.length > 0) {
//       resources = resources.filter(r =>
//         r.languages && r.languages.some(lang =>
//           args.languages!.includes(lang)
//         )
//       );
//     }

//     if (args.hasPhone !== undefined) {
//       resources = resources.filter(r =>
//         args.hasPhone ? !!r.phone : !r.phone
//       );
//     }

//     if (args.hasEmail !== undefined) {
//       resources = resources.filter(r =>
//         args.hasEmail ? !!r.email : !r.email
//       );
//     }

//     if (args.hasAddress !== undefined) {
//       resources = resources.filter(r =>
//         args.hasAddress ? !!r.address : !r.address
//       );
//     }

//     if (args.tags && args.tags.length > 0) {
//       resources = resources.filter(r =>
//         args.tags!.some(tag => r.tags.includes(tag))
//       );
//     }

//     return resources;
//   }
// });

// // Seed data function (keeping existing for backward compatibility)
// export const seedData = mutation({
//   args: {},
//   handler: async (ctx) => {
//     // SECURITY: Require admin authentication and development mode for seeding operations
//     await requireDevelopmentMode(ctx);
    
//     // Clear existing data
//     const existing = await ctx.db.query("legalResources").collect();
//     for (const item of existing) {
//       await ctx.db.delete(item._id);
//     }

//     // Insert enhanced sample data with new fields
//     const sampleResources = [
//       {
//         title: "Legal Aid Alberta",
//         description: "Free legal services for low-income Albertans",
//         category: "Legal Aid",
//         type: "resource",
//         phone: "1-866-845-3425",
//         email: "info@legalaid.ab.ca",
//         address: "Edmonton, Calgary, and other locations",
//         url: "https://www.legalaid.ab.ca",
//         tags: ["free", "low-income", "general"],
//         isEmergency: false,
//         isFree: true,
//         eligibilityRequirements: "Must meet financial eligibility guidelines",
//         hoursOfOperation: "Monday-Friday 8:30 AM - 4:30 PM",
//         languages: ["English", "French", "Spanish", "Mandarin"],
//         serviceArea: "Province-wide Alberta",
//         createdAt: Date.now(),
//       },
//       {
//         title: "Family Violence Info Line",
//         description: "24/7 confidential support for family violence",
//         category: "Family Law",
//         type: "service",
//         phone: "310-1818",
//         tags: ["family", "violence", "emergency", "24/7"],
//         isEmergency: true,
//         isFree: true,
//         eligibilityRequirements: "Available to anyone affected by family violence",
//         hoursOfOperation: "24 hours a day, 7 days a week",
//         languages: ["English", "French", "Cree", "Arabic", "Mandarin"],
//         serviceArea: "Province-wide Alberta",
//         createdAt: Date.now(),
//       },
//       {
//         title: "Alberta Human Rights Commission",
//         description: "Information and complaint process for human rights violations",
//         category: "Human Rights",
//         type: "resource",
//         phone: "780-427-7661",
//         email: "humanrights@gov.ab.ca",
//         address: "800 6th Avenue SW, Calgary",
//         url: "https://www.albertahumanrights.ab.ca",
//         tags: ["discrimination", "human rights", "complaints"],
//         isEmergency: false,
//         isFree: true,
//         hoursOfOperation: "Monday-Friday 8:15 AM - 4:30 PM",
//         languages: ["English", "French"],
//         serviceArea: "Province-wide Alberta",
//         createdAt: Date.now(),
//       },
//       {
//         title: "Landlord and Tenant Advisory Board",
//         description: "Information about rental housing rights and responsibilities",
//         category: "Housing",
//         type: "resource",
//         phone: "780-644-3000",
//         address: "Edmonton and Calgary offices",
//         url: "https://www.alberta.ca/landlord-tenant-advisory-board.aspx",
//         tags: ["rental", "housing", "landlord", "tenant"],
//         isEmergency: false,
//         isFree: true,
//         hoursOfOperation: "Monday-Friday 8:15 AM - 4:30 PM",
//         languages: ["English", "French"],
//         serviceArea: "Calgary, Edmonton",
//         createdAt: Date.now(),
//       },
//       {
//         title: "Employment Standards Information",
//         description: "Workplace rights and employment law information",
//         category: "Employment",
//         type: "resource",
//         phone: "780-427-3731",
//         email: "employmentstandards@gov.ab.ca",
//         url: "https://www.alberta.ca/employment-standards.aspx",
//         tags: ["employment", "workplace", "rights"],
//         isEmergency: false,
//         isFree: true,
//         hoursOfOperation: "Monday-Friday 8:15 AM - 4:30 PM",
//         languages: ["English", "French"],
//         serviceArea: "Province-wide Alberta",
//         createdAt: Date.now(),
//       },
//       {
//         title: "Alberta Motor Vehicle Accident Claims",
//         description: "Information about motor vehicle accident claims and insurance",
//         category: "Motor Vehicle",
//         type: "resource",
//         phone: "780-427-7013",
//         url: "https://www.alberta.ca/motor-vehicle-accident-claims.aspx",
//         tags: ["motor vehicle", "accident", "insurance", "claims"],
//         isEmergency: false,
//         isFree: true,
//         hoursOfOperation: "Monday-Friday 8:15 AM - 4:30 PM",
//         languages: ["English", "French"],
//         serviceArea: "Province-wide Alberta",
//         createdAt: Date.now(),
//       },
//       {
//         title: "Criminal Law Self-Help Guide",
//         description: "Understanding criminal law processes and your rights",
//         category: "Criminal Law",
//         type: "guide",
//         url: "https://www.cplea.ca/criminal-law/",
//         tags: ["criminal", "self-help", "guide"],
//         isEmergency: false,
//         isFree: true,
//         languages: ["English", "French"],
//         serviceArea: "Province-wide Alberta",
//         createdAt: Date.now(),
//       },
//       {
//         title: "Duty Counsel Services",
//         description: "Free legal advice for people appearing in court without a lawyer",
//         category: "Criminal Law",
//         type: "service",
//         phone: "Check with local courthouse",
//         tags: ["criminal", "court", "free", "counsel"],
//         isEmergency: true,
//         isFree: true,
//         eligibilityRequirements: "Available to anyone appearing in court without representation",
//         hoursOfOperation: "Court hours - varies by location",
//         languages: ["English", "French", "Translation services available"],
//         serviceArea: "Province-wide Alberta",
//         createdAt: Date.now(),
//       },
//     ];

//     for (const resource of sampleResources) {
//       await ctx.db.insert("legalResources", resource);
//     }
//   }
// });

// // Advanced search functions for complex scenarios

// // Text-based search across multiple fields with ranking
// export const advancedTextSearch = query({
//   args: {
//     searchTerm: v.string(),
//     category: v.optional(v.string()),
//     serviceType: v.optional(v.string()),
//     eligibilityRequirements: v.optional(v.string()),
//     languages: v.optional(v.array(v.string())),
//     isEmergency: v.optional(v.boolean()),
//     isFree: v.optional(v.boolean()),
//     serviceArea: v.optional(v.string()),
//     sortBy: v.optional(v.string()), // "relevance", "title", "createdAt"
//     sortOrder: v.optional(v.string()) // "asc", "desc"
//   },
//   handler: async (ctx, args) => {
//     let resources = await ctx.db.query("legalResources").collect();
//     const searchLower = args.searchTerm.toLowerCase();

//     // Score resources based on search relevance
//     const scoredResources = resources.map(resource => {
//       let score = 0;

//       // Title match gets highest score
//       if (resource.title.toLowerCase().includes(searchLower)) {
//         score += 10;
//         // Exact title match gets bonus
//         if (resource.title.toLowerCase() === searchLower) {
//           score += 20;
//         }
//       }

//       // Description match gets medium score
//       if (resource.description.toLowerCase().includes(searchLower)) {
//         score += 5;
//       }

//       // Tag match gets medium score
//       resource.tags.forEach(tag => {
//         if (tag.toLowerCase().includes(searchLower)) {
//           score += 3;
//           // Exact tag match gets bonus
//           if (tag.toLowerCase() === searchLower) {
//             score += 7;
//           }
//         }
//       });

//       // Category match gets low score
//       if (resource.category.toLowerCase().includes(searchLower)) {
//         score += 2;
//       }

//       // Type match gets low score
//       if (resource.type.toLowerCase().includes(searchLower)) {
//         score += 1;
//       }

//       return { ...resource, relevanceScore: score } as typeof resource & { relevanceScore: number };
//     });

//     // Filter out resources with no relevance
//     let filteredResources = scoredResources.filter(r => r.relevanceScore > 0);

//     // Apply additional filters
//     if (args.category) {
//       filteredResources = filteredResources.filter(r => r.category === args.category);
//     }

//     if (args.serviceType) {
//       filteredResources = filteredResources.filter(r => r.type === args.serviceType);
//     }

//     if (args.eligibilityRequirements) {
//       filteredResources = filteredResources.filter(r =>
//         r.eligibilityRequirements &&
//         r.eligibilityRequirements.toLowerCase().includes(args.eligibilityRequirements!.toLowerCase())
//       );
//     }

//     if (args.languages && args.languages.length > 0) {
//       filteredResources = filteredResources.filter(r =>
//         r.languages && r.languages.some(lang =>
//           args.languages!.some(searchLang =>
//             lang.toLowerCase().includes(searchLang.toLowerCase())
//           )
//         )
//       );
//     }

//     if (args.isEmergency !== undefined) {
//       filteredResources = filteredResources.filter(r => r.isEmergency === args.isEmergency);
//     }

//     if (args.isFree !== undefined) {
//       filteredResources = filteredResources.filter(r => r.isFree === args.isFree);
//     }

//     if (args.serviceArea) {
//       filteredResources = filteredResources.filter(r =>
//         r.serviceArea === args.serviceArea ||
//         r.serviceArea === "Province-wide Alberta"
//       );
//     }

//     // Sort results
//     const sortBy = args.sortBy || "relevance";
//     const sortOrder = args.sortOrder || "desc";

//     filteredResources.sort((a, b) => {
//       let comparison = 0;

//       switch (sortBy) {
//         case "relevance":
//           comparison = (a as any).relevanceScore - (b as any).relevanceScore;
//           break;
//         case "title":
//           comparison = a.title.localeCompare(b.title);
//           break;
//         case "createdAt":
//           comparison = a.createdAt - b.createdAt;
//           break;
//         default:
//           comparison = (a as any).relevanceScore - (b as any).relevanceScore;
//       }

//       return sortOrder === "asc" ? comparison : -comparison;
//     });

//     return filteredResources;
//   }
// });

// // Filter by service type with additional criteria
// export const getByServiceTypeWithFilters = query({
//   args: {
//     serviceType: v.string(),
//     languages: v.optional(v.array(v.string())),
//     serviceArea: v.optional(v.string()),
//     isEmergency: v.optional(v.boolean()),
//     isFree: v.optional(v.boolean()),
//     hasPhone: v.optional(v.boolean()),
//     hasEmail: v.optional(v.boolean()),
//     availableNow: v.optional(v.boolean()) // Check if service is available based on hours
//   },
//   handler: async (ctx, args) => {
//     let resources = await ctx.db.query("legalResources")
//       .withIndex("by_type", q => q.eq("type", args.serviceType))
//       .collect();

//     // Apply language filter
//     if (args.languages && args.languages.length > 0) {
//       resources = resources.filter(r =>
//         r.languages && r.languages.some(lang =>
//           args.languages!.some(searchLang =>
//             lang.toLowerCase().includes(searchLang.toLowerCase())
//           )
//         )
//       );
//     }

//     // Apply service area filter
//     if (args.serviceArea) {
//       resources = resources.filter(r =>
//         r.serviceArea === args.serviceArea ||
//         r.serviceArea === "Province-wide Alberta"
//       );
//     }

//     // Apply emergency filter
//     if (args.isEmergency !== undefined) {
//       resources = resources.filter(r => r.isEmergency === args.isEmergency);
//     }

//     // Apply free service filter
//     if (args.isFree !== undefined) {
//       resources = resources.filter(r => r.isFree === args.isFree);
//     }

//     // Apply contact method filters
//     if (args.hasPhone !== undefined) {
//       resources = resources.filter(r =>
//         args.hasPhone ? !!r.phone : !r.phone
//       );
//     }

//     if (args.hasEmail !== undefined) {
//       resources = resources.filter(r =>
//         args.hasEmail ? !!r.email : !r.email
//       );
//     }

//     // Check availability based on hours (simplified - assumes 24/7 services are always available)
//     if (args.availableNow !== undefined && args.availableNow) {
//       resources = resources.filter(r =>
//         r.hoursOfOperation && (
//           r.hoursOfOperation.includes("24") ||
//           r.hoursOfOperation.includes("24/7") ||
//           r.isEmergency
//         )
//       );
//     }

//     return resources;
//   }
// });

// // Combined filters for complex search scenarios
// export const complexSearch = query({
//   args: {
//     // Text search
//     searchTerm: v.optional(v.string()),

//     // Category and type filters
//     categories: v.optional(v.array(v.string())),
//     serviceTypes: v.optional(v.array(v.string())),

//     // Service characteristics
//     isEmergency: v.optional(v.boolean()),
//     isFree: v.optional(v.boolean()),

//     // Location and language
//     serviceAreas: v.optional(v.array(v.string())),
//     languages: v.optional(v.array(v.string())),

//     // Contact and availability
//     requiresPhone: v.optional(v.boolean()),
//     requiresEmail: v.optional(v.boolean()),
//     requiresAddress: v.optional(v.boolean()),
//     availableNow: v.optional(v.boolean()),

//     // Eligibility and requirements
//     eligibilityKeywords: v.optional(v.array(v.string())),

//     // Tags
//     includeTags: v.optional(v.array(v.string())),
//     excludeTags: v.optional(v.array(v.string())),

//     // Sorting and pagination
//     sortBy: v.optional(v.string()),
//     sortOrder: v.optional(v.string()),
//     limit: v.optional(v.number()),
//     offset: v.optional(v.number())
//   },
//   handler: async (ctx, args) => {
//     let resources = await ctx.db.query("legalResources").collect();

//     // Text search with scoring
//     if (args.searchTerm) {
//       const searchLower = args.searchTerm.toLowerCase();
//       resources = resources.map(resource => {
//         let score = 0;

//         if (resource.title.toLowerCase().includes(searchLower)) score += 10;
//         if (resource.description.toLowerCase().includes(searchLower)) score += 5;
//         resource.tags.forEach(tag => {
//           if (tag.toLowerCase().includes(searchLower)) score += 3;
//         });
//         if (resource.category.toLowerCase().includes(searchLower)) score += 2;

//         return { ...resource, relevanceScore: score } as typeof resource & { relevanceScore: number };
//       }).filter(r => r.relevanceScore > 0);
//     } else {
//       resources = resources.map(r => ({ ...r, relevanceScore: 1 } as typeof r & { relevanceScore: number }));
//     }

//     // Category filter
//     if (args.categories && args.categories.length > 0) {
//       resources = resources.filter(r => args.categories!.includes(r.category));
//     }

//     // Service type filter
//     if (args.serviceTypes && args.serviceTypes.length > 0) {
//       resources = resources.filter(r => args.serviceTypes!.includes(r.type));
//     }

//     // Emergency filter
//     if (args.isEmergency !== undefined) {
//       resources = resources.filter(r => r.isEmergency === args.isEmergency);
//     }

//     // Free service filter
//     if (args.isFree !== undefined) {
//       resources = resources.filter(r => r.isFree === args.isFree);
//     }

//     // Service area filter
//     if (args.serviceAreas && args.serviceAreas.length > 0) {
//       resources = resources.filter(r =>
//         r.serviceArea && (
//           args.serviceAreas!.includes(r.serviceArea) ||
//           r.serviceArea === "Province-wide Alberta"
//         )
//       );
//     }

//     // Language filter
//     if (args.languages && args.languages.length > 0) {
//       resources = resources.filter(r =>
//         r.languages && r.languages.some(lang =>
//           args.languages!.some(searchLang =>
//             lang.toLowerCase().includes(searchLang.toLowerCase())
//           )
//         )
//       );
//     }

//     // Contact method requirements
//     if (args.requiresPhone) {
//       resources = resources.filter(r => !!r.phone);
//     }

//     if (args.requiresEmail) {
//       resources = resources.filter(r => !!r.email);
//     }

//     if (args.requiresAddress) {
//       resources = resources.filter(r => !!r.address);
//     }

//     // Availability filter
//     if (args.availableNow) {
//       resources = resources.filter(r =>
//         r.hoursOfOperation && (
//           r.hoursOfOperation.includes("24") ||
//           r.hoursOfOperation.includes("24/7") ||
//           r.isEmergency
//         )
//       );
//     }

//     // Eligibility keywords filter
//     if (args.eligibilityKeywords && args.eligibilityKeywords.length > 0) {
//       resources = resources.filter(r =>
//         r.eligibilityRequirements &&
//         args.eligibilityKeywords!.some(keyword =>
//           r.eligibilityRequirements!.toLowerCase().includes(keyword.toLowerCase())
//         )
//       );
//     }

//     // Include tags filter
//     if (args.includeTags && args.includeTags.length > 0) {
//       resources = resources.filter(r =>
//         args.includeTags!.some(tag =>
//           r.tags.some(resourceTag =>
//             resourceTag.toLowerCase().includes(tag.toLowerCase())
//           )
//         )
//       );
//     }

//     // Exclude tags filter
//     if (args.excludeTags && args.excludeTags.length > 0) {
//       resources = resources.filter(r =>
//         !args.excludeTags!.some(tag =>
//           r.tags.some(resourceTag =>
//             resourceTag.toLowerCase().includes(tag.toLowerCase())
//           )
//         )
//       );
//     }

//     // Sort results
//     const sortBy = args.sortBy || "relevance";
//     const sortOrder = args.sortOrder || "desc";

//     resources.sort((a, b) => {
//       let comparison = 0;

//       switch (sortBy) {
//         case "relevance":
//           comparison = (a as any).relevanceScore - (b as any).relevanceScore;
//           break;
//         case "title":
//           comparison = a.title.localeCompare(b.title);
//           break;
//         case "createdAt":
//           comparison = a.createdAt - b.createdAt;
//           break;
//         case "category":
//           comparison = a.category.localeCompare(b.category);
//           break;
//         default:
//           comparison = (a as any).relevanceScore - (b as any).relevanceScore;
//       }

//       return sortOrder === "asc" ? comparison : -comparison;
//     });

//     // Apply pagination
//     const offset = args.offset || 0;
//     const limit = args.limit || resources.length;

//     return {
//       resources: resources.slice(offset, offset + limit),
//       total: resources.length,
//       hasMore: offset + limit < resources.length
//     };
//   }
// });

// // Get resources sorted by distance (simplified - based on service area priority)
// export const getResourcesByDistance = query({
//   args: {
//     userLocation: v.string(), // City name
//     category: v.optional(v.string()),
//     isEmergency: v.optional(v.boolean()),
//     isFree: v.optional(v.boolean()),
//     maxResults: v.optional(v.number())
//   },
//   handler: async (ctx, args) => {
//     let resources = await ctx.db.query("legalResources").collect();

//     // Apply filters first
//     if (args.category) {
//       resources = resources.filter(r => r.category === args.category);
//     }

//     if (args.isEmergency !== undefined) {
//       resources = resources.filter(r => r.isEmergency === args.isEmergency);
//     }

//     if (args.isFree !== undefined) {
//       resources = resources.filter(r => r.isFree === args.isFree);
//     }

//     // Sort by distance priority (simplified distance calculation)
//     const userLocationLower = args.userLocation.toLowerCase();

//     resources = resources.map(resource => {
//       let distancePriority = 0;

//       if (!resource.serviceArea) {
//         distancePriority = 100; // Lowest priority for unknown service area
//       } else {
//         const serviceAreaLower = resource.serviceArea.toLowerCase();

//         // Exact city match gets highest priority
//         if (serviceAreaLower.includes(userLocationLower)) {
//           distancePriority = 1;
//         }
//         // Province-wide services get medium priority
//         else if (serviceAreaLower.includes("province-wide")) {
//           distancePriority = 2;
//         }
//         // Other specific locations get lower priority
//         else {
//           distancePriority = 3;
//         }
//       }

//       return { ...resource, distancePriority } as typeof resource & { distancePriority: number };
//     });

//     // Sort by distance priority (lower number = closer/higher priority)
//     resources.sort((a, b) => (a as any).distancePriority - (b as any).distancePriority);

//     // Apply result limit
//     const maxResults = args.maxResults || resources.length;
//     return resources.slice(0, maxResults);
//   }
// });

// // Get resources with service availability information
// export const getResourcesWithAvailability = query({
//   args: {
//     category: v.optional(v.string()),
//     serviceArea: v.optional(v.string()),
//     checkAvailability: v.optional(v.boolean())
//   },
//   handler: async (ctx, args) => {
//     let resources = await ctx.db.query("legalResources").collect();

//     // Apply filters
//     if (args.category) {
//       resources = resources.filter(r => r.category === args.category);
//     }

//     if (args.serviceArea) {
//       resources = resources.filter(r =>
//         r.serviceArea === args.serviceArea ||
//         r.serviceArea === "Province-wide Alberta"
//       );
//     }

//     // Add availability information
//     return resources.map(resource => {
//       let availabilityStatus = "unknown";

//       if (resource.hoursOfOperation) {
//         const hours = resource.hoursOfOperation.toLowerCase();
//         if (hours.includes("24") || hours.includes("24/7")) {
//           availabilityStatus = "available_24_7";
//         } else if (resource.isEmergency) {
//           availabilityStatus = "emergency_available";
//         } else {
//           availabilityStatus = "business_hours";
//         }
//       } else if (resource.isEmergency) {
//         availabilityStatus = "emergency_available";
//       }

//       return {
//         ...resource,
//         availabilityStatus,
//         isCurrentlyAvailable: availabilityStatus === "available_24_7" ||
//           availabilityStatus === "emergency_available"
//       };
//     });
//   }
// });