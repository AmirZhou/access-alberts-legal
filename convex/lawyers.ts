import { query } from "./_generated/server";
import { v } from "convex/values";

/**
 * Get all lawyers with optional filtering
 */
export const getAllLawyers = query({
  args: {
    limit: v.optional(v.number()),
    offset: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { limit = 50, offset = 0 } = args;
    
    const lawyers = await ctx.db
      .query("lawyers")
      .order("desc")
      .paginate({ numItems: limit, cursor: null });
    
    return lawyers;
  },
});

/**
 * Find lawyers by specialty using indexed fields
 */
export const getLawyersBySpecialty = query({
  args: {
    specialty: v.string(),
    limit: v.optional(v.number()),
    sortBy: v.optional(v.union(v.literal("rating"), v.literal("experience"), v.literal("name"))),
    sortOrder: v.optional(v.union(v.literal("asc"), v.literal("desc"))),
  },
  handler: async (ctx, args) => {
    const { specialty, limit = 50, sortBy = "rating", sortOrder = "desc" } = args;
    
    // Get all lawyers and filter by specialty (since we can't index array contains)
    let query = ctx.db.query("lawyers");
    
    // Apply sorting based on sortBy parameter
    if (sortBy === "rating") {
      query = sortOrder === "desc" ? query.order("desc") : query.order("asc");
    }
    
    const allLawyers = await query.collect();
    
    // Filter by specialty
    const filteredLawyers = allLawyers.filter(lawyer => 
      lawyer.specialties.some(s => 
        s.toLowerCase().includes(specialty.toLowerCase())
      )
    );
    
    // Apply additional sorting if needed
    if (sortBy === "experience") {
      filteredLawyers.sort((a, b) => {
        const aExp = a.yearsOfExperience || 0;
        const bExp = b.yearsOfExperience || 0;
        return sortOrder === "desc" ? bExp - aExp : aExp - bExp;
      });
    } else if (sortBy === "name") {
      filteredLawyers.sort((a, b) => {
        const comparison = a.name.localeCompare(b.name);
        return sortOrder === "desc" ? -comparison : comparison;
      });
    } else if (sortBy === "rating") {
      filteredLawyers.sort((a, b) => {
        const aRating = a.rating || 0;
        const bRating = b.rating || 0;
        return sortOrder === "desc" ? bRating - aRating : aRating - bRating;
      });
    }
    
    return filteredLawyers.slice(0, limit);
  },
});

/**
 * Location-based lawyer search for Alberta cities and regions
 */
export const getLawyersByLocation = query({
  args: {
    location: v.string(),
    radius: v.optional(v.number()), // Not implemented yet, placeholder for future
    limit: v.optional(v.number()),
    sortBy: v.optional(v.union(v.literal("rating"), v.literal("experience"), v.literal("name"))),
  },
  handler: async (ctx, args) => {
    const { location, limit = 50, sortBy = "rating" } = args;
    
    const allLawyers = await ctx.db.query("lawyers").collect();
    
    // Filter by location (check address field for city/region)
    const filteredLawyers = allLawyers.filter(lawyer => {
      if (!lawyer.address) return false;
      
      const address = lawyer.address.toLowerCase();
      const searchLocation = location.toLowerCase();
      
      // Check for exact city match or region match
      return address.includes(searchLocation) ||
             address.includes(searchLocation.replace(" ", "")) ||
             (searchLocation === "calgary" && address.includes("calgary")) ||
             (searchLocation === "edmonton" && address.includes("edmonton")) ||
             (searchLocation === "alberta" && address.includes("ab"));
    });
    
    // Apply sorting
    if (sortBy === "rating") {
      filteredLawyers.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortBy === "experience") {
      filteredLawyers.sort((a, b) => (b.yearsOfExperience || 0) - (a.yearsOfExperience || 0));
    } else if (sortBy === "name") {
      filteredLawyers.sort((a, b) => a.name.localeCompare(b.name));
    }
    
    return filteredLawyers.slice(0, limit);
  },
});

/**
 * Filter lawyers by Legal Aid acceptance
 */
export const getLawyersByLegalAid = query({
  args: {
    acceptsLegalAid: v.boolean(),
    limit: v.optional(v.number()),
    sortBy: v.optional(v.union(v.literal("rating"), v.literal("experience"), v.literal("name"))),
  },
  handler: async (ctx, args) => {
    const { acceptsLegalAid, limit = 50, sortBy = "rating" } = args;
    
    // Use the indexed field for efficient querying
    let query = ctx.db.query("lawyers").withIndex("by_legal_aid", (q) => 
      q.eq("acceptsLegalAid", acceptsLegalAid)
    );
    
    const lawyers = await query.collect();
    
    // Apply sorting
    if (sortBy === "rating") {
      lawyers.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortBy === "experience") {
      lawyers.sort((a, b) => (b.yearsOfExperience || 0) - (a.yearsOfExperience || 0));
    } else if (sortBy === "name") {
      lawyers.sort((a, b) => a.name.localeCompare(b.name));
    }
    
    return lawyers.slice(0, limit);
  },
});

/**
 * Filter lawyers by languages spoken
 */
export const getLawyersByLanguage = query({
  args: {
    language: v.string(),
    limit: v.optional(v.number()),
    sortBy: v.optional(v.union(v.literal("rating"), v.literal("experience"), v.literal("name"))),
  },
  handler: async (ctx, args) => {
    const { language, limit = 50, sortBy = "rating" } = args;
    
    const allLawyers = await ctx.db.query("lawyers").collect();
    
    // Filter by language
    const filteredLawyers = allLawyers.filter(lawyer => 
      lawyer.languages.some(lang => 
        lang.toLowerCase().includes(language.toLowerCase())
      )
    );
    
    // Apply sorting
    if (sortBy === "rating") {
      filteredLawyers.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortBy === "experience") {
      filteredLawyers.sort((a, b) => (b.yearsOfExperience || 0) - (a.yearsOfExperience || 0));
    } else if (sortBy === "name") {
      filteredLawyers.sort((a, b) => a.name.localeCompare(b.name));
    }
    
    return filteredLawyers.slice(0, limit);
  },
});

/**
 * Filter lawyers by experience level
 */
export const getLawyersByExperience = query({
  args: {
    minExperience: v.optional(v.number()),
    maxExperience: v.optional(v.number()),
    limit: v.optional(v.number()),
    sortBy: v.optional(v.union(v.literal("rating"), v.literal("experience"), v.literal("name"))),
  },
  handler: async (ctx, args) => {
    const { minExperience = 0, maxExperience = 50, limit = 50, sortBy = "experience" } = args;
    
    const allLawyers = await ctx.db.query("lawyers").collect();
    
    // Filter by experience range
    const filteredLawyers = allLawyers.filter(lawyer => {
      const experience = lawyer.yearsOfExperience || 0;
      return experience >= minExperience && experience <= maxExperience;
    });
    
    // Apply sorting
    if (sortBy === "rating") {
      filteredLawyers.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortBy === "experience") {
      filteredLawyers.sort((a, b) => (b.yearsOfExperience || 0) - (a.yearsOfExperience || 0));
    } else if (sortBy === "name") {
      filteredLawyers.sort((a, b) => a.name.localeCompare(b.name));
    }
    
    return filteredLawyers.slice(0, limit);
  },
});

/**
 * Get lawyers sorted by rating and review count
 */
export const getTopRatedLawyers = query({
  args: {
    minRating: v.optional(v.number()),
    minReviews: v.optional(v.number()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { minRating = 0, minReviews = 0, limit = 20 } = args;
    
    // Use the rating index for efficient querying
    const lawyers = await ctx.db.query("lawyers")
      .withIndex("by_rating")
      .order("desc")
      .collect();
    
    // Filter by minimum rating and review count
    const filteredLawyers = lawyers.filter(lawyer => {
      const rating = lawyer.rating || 0;
      const reviewCount = lawyer.reviewCount || 0;
      return rating >= minRating && reviewCount >= minReviews;
    });
    
    return filteredLawyers.slice(0, limit);
  },
});
/
**
 * Combined filtering for multiple criteria
 */
export const searchLawyers = query({
  args: {
    specialty: v.optional(v.string()),
    location: v.optional(v.string()),
    acceptsLegalAid: v.optional(v.boolean()),
    language: v.optional(v.string()),
    minRating: v.optional(v.number()),
    minExperience: v.optional(v.number()),
    maxExperience: v.optional(v.number()),
    limit: v.optional(v.number()),
    sortBy: v.optional(v.union(v.literal("rating"), v.literal("experience"), v.literal("name"), v.literal("relevance"))),
    sortOrder: v.optional(v.union(v.literal("asc"), v.literal("desc"))),
  },
  handler: async (ctx, args) => {
    const { 
      specialty, 
      location, 
      acceptsLegalAid, 
      language, 
      minRating = 0, 
      minExperience = 0, 
      maxExperience = 50,
      limit = 50, 
      sortBy = "rating", 
      sortOrder = "desc" 
    } = args;
    
    let lawyers = await ctx.db.query("lawyers").collect();
    
    // Apply filters
    if (specialty) {
      lawyers = lawyers.filter(lawyer => 
        lawyer.specialties.some(s => 
          s.toLowerCase().includes(specialty.toLowerCase())
        )
      );
    }
    
    if (location) {
      lawyers = lawyers.filter(lawyer => {
        if (!lawyer.address) return false;
        const address = lawyer.address.toLowerCase();
        const searchLocation = location.toLowerCase();
        return address.includes(searchLocation);
      });
    }
    
    if (acceptsLegalAid !== undefined) {
      lawyers = lawyers.filter(lawyer => lawyer.acceptsLegalAid === acceptsLegalAid);
    }
    
    if (language) {
      lawyers = lawyers.filter(lawyer => 
        lawyer.languages.some(lang => 
          lang.toLowerCase().includes(language.toLowerCase())
        )
      );
    }
    
    if (minRating > 0) {
      lawyers = lawyers.filter(lawyer => (lawyer.rating || 0) >= minRating);
    }
    
    // Experience filter
    lawyers = lawyers.filter(lawyer => {
      const experience = lawyer.yearsOfExperience || 0;
      return experience >= minExperience && experience <= maxExperience;
    });
    
    // Apply sorting
    if (sortBy === "rating") {
      lawyers.sort((a, b) => {
        const aRating = a.rating || 0;
        const bRating = b.rating || 0;
        return sortOrder === "desc" ? bRating - aRating : aRating - bRating;
      });
    } else if (sortBy === "experience") {
      lawyers.sort((a, b) => {
        const aExp = a.yearsOfExperience || 0;
        const bExp = b.yearsOfExperience || 0;
        return sortOrder === "desc" ? bExp - aExp : aExp - bExp;
      });
    } else if (sortBy === "name") {
      lawyers.sort((a, b) => {
        const comparison = a.name.localeCompare(b.name);
        return sortOrder === "desc" ? -comparison : comparison;
      });
    } else if (sortBy === "relevance") {
      // Calculate relevance score based on multiple factors
      lawyers.sort((a, b) => {
        let aScore = 0;
        let bScore = 0;
        
        // Rating contributes to relevance
        aScore += (a.rating || 0) * 2;
        bScore += (b.rating || 0) * 2;
        
        // Review count contributes
        aScore += Math.min((a.reviewCount || 0) / 10, 5);
        bScore += Math.min((b.reviewCount || 0) / 10, 5);
        
        // Experience contributes
        aScore += Math.min((a.yearsOfExperience || 0) / 5, 3);
        bScore += Math.min((b.yearsOfExperience || 0) / 5, 3);
        
        // Legal aid acceptance bonus if requested
        if (acceptsLegalAid === true) {
          if (a.acceptsLegalAid) aScore += 2;
          if (b.acceptsLegalAid) bScore += 2;
        }
        
        return sortOrder === "desc" ? bScore - aScore : aScore - bScore;
      });
    }
    
    return lawyers.slice(0, limit);
  },
});

/**
 * Get lawyer by ID
 */
export const getLawyerById = query({
  args: {
    id: v.id("lawyers"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

/**
 * Get lawyers by firm name
 */
export const getLawyersByFirm = query({
  args: {
    firmName: v.string(),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { firmName, limit = 50 } = args;
    
    const allLawyers = await ctx.db.query("lawyers").collect();
    
    const filteredLawyers = allLawyers.filter(lawyer => 
      lawyer.firm && lawyer.firm.toLowerCase().includes(firmName.toLowerCase())
    );
    
    // Sort by rating
    filteredLawyers.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    
    return filteredLawyers.slice(0, limit);
  },
});

/**
 * Get available specialties from all lawyers
 */
export const getLawyerSpecialties = query({
  args: {},
  handler: async (ctx) => {
    const lawyers = await ctx.db.query("lawyers").collect();
    
    const specialties = new Set<string>();
    lawyers.forEach(lawyer => {
      lawyer.specialties.forEach(specialty => {
        specialties.add(specialty);
      });
    });
    
    return Array.from(specialties).sort();
  },
});

/**
 * Get available languages from all lawyers
 */
export const getLawyerLanguages = query({
  args: {},
  handler: async (ctx) => {
    const lawyers = await ctx.db.query("lawyers").collect();
    
    const languages = new Set<string>();
    lawyers.forEach(lawyer => {
      lawyer.languages.forEach(language => {
        languages.add(language);
      });
    });
    
    return Array.from(languages).sort();
  },
});

/**
 * Get lawyers statistics
 */
export const getLawyerStats = query({
  args: {},
  handler: async (ctx) => {
    const lawyers = await ctx.db.query("lawyers").collect();
    
    const totalLawyers = lawyers.length;
    const legalAidLawyers = lawyers.filter(l => l.acceptsLegalAid).length;
    const averageRating = lawyers.reduce((sum, l) => sum + (l.rating || 0), 0) / totalLawyers;
    const averageExperience = lawyers.reduce((sum, l) => sum + (l.yearsOfExperience || 0), 0) / totalLawyers;
    
    const specialtyCount: Record<string, number> = {};
    lawyers.forEach(lawyer => {
      lawyer.specialties.forEach(specialty => {
        specialtyCount[specialty] = (specialtyCount[specialty] || 0) + 1;
      });
    });
    
    const languageCount: Record<string, number> = {};
    lawyers.forEach(lawyer => {
      lawyer.languages.forEach(language => {
        languageCount[language] = (languageCount[language] || 0) + 1;
      });
    });
    
    return {
      totalLawyers,
      legalAidLawyers,
      averageRating: Math.round(averageRating * 100) / 100,
      averageExperience: Math.round(averageExperience * 100) / 100,
      specialtyCount,
      languageCount,
      topSpecialties: Object.entries(specialtyCount)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 10)
        .map(([specialty, count]) => ({ specialty, count })),
      topLanguages: Object.entries(languageCount)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 5)
        .map(([language, count]) => ({ language, count })),
    };
  },
});/**
 *
 Advanced combined filtering for specialty, location, and Legal Aid acceptance
 */
export const advancedLawyerSearch = query({
  args: {
    specialties: v.optional(v.array(v.string())),
    locations: v.optional(v.array(v.string())),
    acceptsLegalAid: v.optional(v.boolean()),
    languages: v.optional(v.array(v.string())),
    minRating: v.optional(v.number()),
    maxRating: v.optional(v.number()),
    minExperience: v.optional(v.number()),
    maxExperience: v.optional(v.number()),
    minReviews: v.optional(v.number()),
    limit: v.optional(v.number()),
    offset: v.optional(v.number()),
    sortBy: v.optional(v.union(
      v.literal("rating"), 
      v.literal("experience"), 
      v.literal("name"), 
      v.literal("relevance"),
      v.literal("reviewCount")
    )),
    sortOrder: v.optional(v.union(v.literal("asc"), v.literal("desc"))),
  },
  handler: async (ctx, args) => {
    const { 
      specialties, 
      locations, 
      acceptsLegalAid, 
      languages,
      minRating = 0, 
      maxRating = 5,
      minExperience = 0, 
      maxExperience = 50,
      minReviews = 0,
      limit = 50, 
      offset = 0,
      sortBy = "relevance", 
      sortOrder = "desc" 
    } = args;
    
    let lawyers = await ctx.db.query("lawyers").collect();
    
    // Filter by specialties (any match)
    if (specialties && specialties.length > 0) {
      lawyers = lawyers.filter(lawyer => 
        specialties.some(specialty =>
          lawyer.specialties.some(s => 
            s.toLowerCase().includes(specialty.toLowerCase())
          )
        )
      );
    }
    
    // Filter by locations (any match)
    if (locations && locations.length > 0) {
      lawyers = lawyers.filter(lawyer => {
        if (!lawyer.address) return false;
        const address = lawyer.address.toLowerCase();
        return locations.some(location => 
          address.includes(location.toLowerCase())
        );
      });
    }
    
    // Filter by Legal Aid acceptance
    if (acceptsLegalAid !== undefined) {
      lawyers = lawyers.filter(lawyer => lawyer.acceptsLegalAid === acceptsLegalAid);
    }
    
    // Filter by languages (any match)
    if (languages && languages.length > 0) {
      lawyers = lawyers.filter(lawyer => 
        languages.some(language =>
          lawyer.languages.some(lang => 
            lang.toLowerCase().includes(language.toLowerCase())
          )
        )
      );
    }
    
    // Filter by rating range
    lawyers = lawyers.filter(lawyer => {
      const rating = lawyer.rating || 0;
      return rating >= minRating && rating <= maxRating;
    });
    
    // Filter by experience range
    lawyers = lawyers.filter(lawyer => {
      const experience = lawyer.yearsOfExperience || 0;
      return experience >= minExperience && experience <= maxExperience;
    });
    
    // Filter by minimum reviews
    if (minReviews > 0) {
      lawyers = lawyers.filter(lawyer => (lawyer.reviewCount || 0) >= minReviews);
    }
    
    // Apply sorting
    if (sortBy === "rating") {
      lawyers.sort((a, b) => {
        const aRating = a.rating || 0;
        const bRating = b.rating || 0;
        return sortOrder === "desc" ? bRating - aRating : aRating - bRating;
      });
    } else if (sortBy === "experience") {
      lawyers.sort((a, b) => {
        const aExp = a.yearsOfExperience || 0;
        const bExp = b.yearsOfExperience || 0;
        return sortOrder === "desc" ? bExp - aExp : aExp - bExp;
      });
    } else if (sortBy === "name") {
      lawyers.sort((a, b) => {
        const comparison = a.name.localeCompare(b.name);
        return sortOrder === "desc" ? -comparison : comparison;
      });
    } else if (sortBy === "reviewCount") {
      lawyers.sort((a, b) => {
        const aReviews = a.reviewCount || 0;
        const bReviews = b.reviewCount || 0;
        return sortOrder === "desc" ? bReviews - aReviews : aReviews - bReviews;
      });
    } else if (sortBy === "relevance") {
      // Advanced relevance scoring
      lawyers.sort((a, b) => {
        let aScore = 0;
        let bScore = 0;
        
        // Base rating score (weighted heavily)
        aScore += (a.rating || 0) * 3;
        bScore += (b.rating || 0) * 3;
        
        // Review count score (logarithmic to prevent dominance)
        aScore += Math.log10((a.reviewCount || 0) + 1) * 2;
        bScore += Math.log10((b.reviewCount || 0) + 1) * 2;
        
        // Experience score (capped to prevent over-weighting)
        aScore += Math.min((a.yearsOfExperience || 0) / 5, 4);
        bScore += Math.min((b.yearsOfExperience || 0) / 5, 4);
        
        // Legal aid bonus if specifically requested
        if (acceptsLegalAid === true) {
          if (a.acceptsLegalAid) aScore += 3;
          if (b.acceptsLegalAid) bScore += 3;
        }
        
        // Specialty match bonus
        if (specialties && specialties.length > 0) {
          const aMatches = specialties.filter(specialty =>
            a.specialties.some(s => s.toLowerCase().includes(specialty.toLowerCase()))
          ).length;
          const bMatches = specialties.filter(specialty =>
            b.specialties.some(s => s.toLowerCase().includes(specialty.toLowerCase()))
          ).length;
          aScore += aMatches * 2;
          bScore += bMatches * 2;
        }
        
        // Language match bonus
        if (languages && languages.length > 0) {
          const aLangMatches = languages.filter(language =>
            a.languages.some(lang => lang.toLowerCase().includes(language.toLowerCase()))
          ).length;
          const bLangMatches = languages.filter(language =>
            b.languages.some(lang => lang.toLowerCase().includes(language.toLowerCase()))
          ).length;
          aScore += aLangMatches * 1.5;
          bScore += bLangMatches * 1.5;
        }
        
        return sortOrder === "desc" ? bScore - aScore : aScore - bScore;
      });
    }
    
    // Apply pagination
    return lawyers.slice(offset, offset + limit);
  },
});

/**
 * Search lawyers by name or firm name
 */
export const searchLawyersByName = query({
  args: {
    searchTerm: v.string(),
    searchType: v.optional(v.union(v.literal("lawyer"), v.literal("firm"), v.literal("both"))),
    limit: v.optional(v.number()),
    sortBy: v.optional(v.union(v.literal("relevance"), v.literal("name"), v.literal("rating"))),
  },
  handler: async (ctx, args) => {
    const { searchTerm, searchType = "both", limit = 50, sortBy = "relevance" } = args;
    
    const allLawyers = await ctx.db.query("lawyers").collect();
    const searchLower = searchTerm.toLowerCase();
    
    let filteredLawyers = allLawyers.filter(lawyer => {
      const nameMatch = lawyer.name.toLowerCase().includes(searchLower);
      const firmMatch = lawyer.firm && lawyer.firm.toLowerCase().includes(searchLower);
      
      if (searchType === "lawyer") return nameMatch;
      if (searchType === "firm") return firmMatch;
      return nameMatch || firmMatch;
    });
    
    // Apply sorting
    if (sortBy === "name") {
      filteredLawyers.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === "rating") {
      filteredLawyers.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortBy === "relevance") {
      // Sort by how well the search term matches
      filteredLawyers.sort((a, b) => {
        let aScore = 0;
        let bScore = 0;
        
        // Exact name match gets highest score
        if (a.name.toLowerCase() === searchLower) aScore += 10;
        if (b.name.toLowerCase() === searchLower) bScore += 10;
        
        // Name starts with search term
        if (a.name.toLowerCase().startsWith(searchLower)) aScore += 5;
        if (b.name.toLowerCase().startsWith(searchLower)) bScore += 5;
        
        // Firm exact match
        if (a.firm && a.firm.toLowerCase() === searchLower) aScore += 8;
        if (b.firm && b.firm.toLowerCase() === searchLower) bScore += 8;
        
        // Firm starts with search term
        if (a.firm && a.firm.toLowerCase().startsWith(searchLower)) aScore += 4;
        if (b.firm && b.firm.toLowerCase().startsWith(searchLower)) bScore += 4;
        
        // Add rating as tiebreaker
        aScore += (a.rating || 0) * 0.5;
        bScore += (b.rating || 0) * 0.5;
        
        return bScore - aScore;
      });
    }
    
    return filteredLawyers.slice(0, limit);
  },
});

/**
 * Search lawyers by practice areas (more flexible than specialty search)
 */
export const searchLawyersByPracticeArea = query({
  args: {
    practiceArea: v.string(),
    includeRelated: v.optional(v.boolean()),
    limit: v.optional(v.number()),
    sortBy: v.optional(v.union(v.literal("relevance"), v.literal("rating"), v.literal("experience"))),
  },
  handler: async (ctx, args) => {
    const { practiceArea, includeRelated = true, limit = 50, sortBy = "relevance" } = args;
    
    const allLawyers = await ctx.db.query("lawyers").collect();
    const searchLower = practiceArea.toLowerCase();
    
    // Define related practice areas for broader matching
    const relatedAreas: Record<string, string[]> = {
      "family": ["divorce", "custody", "child", "spousal", "matrimonial", "domestic"],
      "criminal": ["dui", "assault", "theft", "drug", "defence", "defense"],
      "employment": ["workplace", "wrongful dismissal", "harassment", "labour", "labor"],
      "immigration": ["refugee", "citizenship", "visa", "deportation"],
      "personal injury": ["accident", "motor vehicle", "slip and fall", "medical malpractice"],
      "real estate": ["property", "conveyancing", "landlord", "tenant"],
      "corporate": ["business", "commercial", "contract", "incorporation"],
      "estate": ["wills", "probate", "inheritance", "trust"],
    };
    
    let filteredLawyers = allLawyers.filter(lawyer => {
      // Direct specialty match
      const directMatch = lawyer.specialties.some(specialty => 
        specialty.toLowerCase().includes(searchLower)
      );
      
      if (directMatch) return true;
      
      // Related area matching if enabled
      if (includeRelated) {
        for (const [area, related] of Object.entries(relatedAreas)) {
          if (searchLower.includes(area) || related.some(r => searchLower.includes(r))) {
            return lawyer.specialties.some(specialty => {
              const specialtyLower = specialty.toLowerCase();
              return specialtyLower.includes(area) || 
                     related.some(r => specialtyLower.includes(r));
            });
          }
        }
      }
      
      return false;
    });
    
    // Apply sorting
    if (sortBy === "rating") {
      filteredLawyers.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortBy === "experience") {
      filteredLawyers.sort((a, b) => (b.yearsOfExperience || 0) - (a.yearsOfExperience || 0));
    } else if (sortBy === "relevance") {
      filteredLawyers.sort((a, b) => {
        let aScore = 0;
        let bScore = 0;
        
        // Exact specialty match
        const aExactMatch = a.specialties.some(s => s.toLowerCase() === searchLower);
        const bExactMatch = b.specialties.some(s => s.toLowerCase() === searchLower);
        if (aExactMatch) aScore += 10;
        if (bExactMatch) bScore += 10;
        
        // Partial specialty match
        const aPartialMatches = a.specialties.filter(s => 
          s.toLowerCase().includes(searchLower)
        ).length;
        const bPartialMatches = b.specialties.filter(s => 
          s.toLowerCase().includes(searchLower)
        ).length;
        aScore += aPartialMatches * 3;
        bScore += bPartialMatches * 3;
        
        // Rating and experience as tiebreakers
        aScore += (a.rating || 0) * 0.5;
        bScore += (b.rating || 0) * 0.5;
        aScore += (a.yearsOfExperience || 0) * 0.1;
        bScore += (b.yearsOfExperience || 0) * 0.1;
        
        return bScore - aScore;
      });
    }
    
    return filteredLawyers.slice(0, limit);
  },
});

/**
 * Filter lawyers by consultation fee ranges
 */
export const getLawyersByConsultationFee = query({
  args: {
    minFee: v.optional(v.number()),
    maxFee: v.optional(v.number()),
    includeFreeConsultations: v.optional(v.boolean()),
    limit: v.optional(v.number()),
    sortBy: v.optional(v.union(v.literal("fee"), v.literal("rating"), v.literal("experience"))),
  },
  handler: async (ctx, args) => {
    const { 
      minFee = 0, 
      maxFee = 1000, 
      includeFreeConsultations = true, 
      limit = 50, 
      sortBy = "fee" 
    } = args;
    
    const allLawyers = await ctx.db.query("lawyers").collect();
    
    // Note: consultationFee is not in the current schema, but this is prepared for future enhancement
    // For now, we'll filter based on available data and assume some lawyers offer free consultations
    let filteredLawyers = allLawyers.filter(lawyer => {
      // If lawyer accepts legal aid, assume they might offer free consultations
      if (includeFreeConsultations && lawyer.acceptsLegalAid) {
        return true;
      }
      
      // For now, return all lawyers since we don't have fee data
      // This function is prepared for when consultationFee is added to the schema
      return true;
    });
    
    // Apply sorting
    if (sortBy === "rating") {
      filteredLawyers.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortBy === "experience") {
      filteredLawyers.sort((a, b) => (b.yearsOfExperience || 0) - (a.yearsOfExperience || 0));
    } else if (sortBy === "fee") {
      // Sort by legal aid acceptance as proxy for lower fees
      filteredLawyers.sort((a, b) => {
        if (a.acceptsLegalAid && !b.acceptsLegalAid) return -1;
        if (!a.acceptsLegalAid && b.acceptsLegalAid) return 1;
        return (b.rating || 0) - (a.rating || 0); // Tiebreaker by rating
      });
    }
    
    return filteredLawyers.slice(0, limit);
  },
});/
**
 * Get lawyer recommendations based on user preferences and location
 */
export const getRecommendedLawyers = query({
  args: {
    userLocation: v.optional(v.string()),
    userSpecialtyInterests: v.optional(v.array(v.string())),
    userLanguagePreference: v.optional(v.string()),
    needsLegalAid: v.optional(v.boolean()),
    prioritizeExperience: v.optional(v.boolean()),
    prioritizeRating: v.optional(v.boolean()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { 
      userLocation, 
      userSpecialtyInterests = [], 
      userLanguagePreference,
      needsLegalAid,
      prioritizeExperience = false,
      prioritizeRating = true,
      limit = 20 
    } = args;
    
    let lawyers = await ctx.db.query("lawyers").collect();
    
    // Calculate recommendation scores for each lawyer
    const scoredLawyers = lawyers.map(lawyer => {
      let score = 0;
      const reasons: string[] = [];
      
      // Base rating score
      const rating = lawyer.rating || 0;
      score += rating * (prioritizeRating ? 4 : 2);
      if (rating >= 4.5) reasons.push("Highly rated");
      
      // Experience score
      const experience = lawyer.yearsOfExperience || 0;
      score += experience * (prioritizeExperience ? 0.3 : 0.1);
      if (experience >= 15) reasons.push("Very experienced");
      else if (experience >= 10) reasons.push("Experienced");
      
      // Location matching
      if (userLocation && lawyer.address) {
        const address = lawyer.address.toLowerCase();
        const location = userLocation.toLowerCase();
        if (address.includes(location)) {
          score += 5;
          reasons.push(`Located in ${userLocation}`);
        }
      }
      
      // Specialty matching
      if (userSpecialtyInterests.length > 0) {
        const matchingSpecialties = userSpecialtyInterests.filter(interest =>
          lawyer.specialties.some(specialty => 
            specialty.toLowerCase().includes(interest.toLowerCase())
          )
        );
        score += matchingSpecialties.length * 3;
        if (matchingSpecialties.length > 0) {
          reasons.push(`Specializes in ${matchingSpecialties.join(", ")}`);
        }
      }
      
      // Language preference
      if (userLanguagePreference && 
          lawyer.languages.some(lang => 
            lang.toLowerCase().includes(userLanguagePreference.toLowerCase())
          )) {
        score += 3;
        reasons.push(`Speaks ${userLanguagePreference}`);
      }
      
      // Legal aid requirement
      if (needsLegalAid !== undefined) {
        if (needsLegalAid && lawyer.acceptsLegalAid) {
          score += 4;
          reasons.push("Accepts Legal Aid");
        } else if (!needsLegalAid && !lawyer.acceptsLegalAid) {
          score += 1; // Slight preference for private practice if not needing legal aid
        }
      }
      
      // Review count bonus (more reviews = more established)
      const reviewCount = lawyer.reviewCount || 0;
      score += Math.min(reviewCount / 20, 2); // Cap at 2 points
      if (reviewCount >= 50) reasons.push("Well-reviewed");
      
      return {
        ...lawyer,
        recommendationScore: score,
        recommendationReasons: reasons,
      };
    });
    
    // Sort by recommendation score
    scoredLawyers.sort((a, b) => b.recommendationScore - a.recommendationScore);
    
    return scoredLawyers.slice(0, limit);
  },
});

/**
 * Get similar lawyers based on a reference lawyer
 */
export const getSimilarLawyers = query({
  args: {
    referenceLawyerId: v.id("lawyers"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { referenceLawyerId, limit = 10 } = args;
    
    const referenceLawyer = await ctx.db.get(referenceLawyerId);
    if (!referenceLawyer) {
      return [];
    }
    
    const allLawyers = await ctx.db.query("lawyers").collect();
    
    // Calculate similarity scores
    const similarLawyers = allLawyers
      .filter(lawyer => lawyer._id !== referenceLawyerId)
      .map(lawyer => {
        let similarityScore = 0;
        
        // Specialty overlap
        const commonSpecialties = lawyer.specialties.filter(specialty =>
          referenceLawyer.specialties.some(refSpecialty =>
            refSpecialty.toLowerCase() === specialty.toLowerCase()
          )
        );
        similarityScore += commonSpecialties.length * 3;
        
        // Language overlap
        const commonLanguages = lawyer.languages.filter(language =>
          referenceLawyer.languages.some(refLanguage =>
            refLanguage.toLowerCase() === language.toLowerCase()
          )
        );
        similarityScore += commonLanguages.length * 2;
        
        // Legal aid status match
        if (lawyer.acceptsLegalAid === referenceLawyer.acceptsLegalAid) {
          similarityScore += 2;
        }
        
        // Similar experience level (within 5 years)
        const experienceDiff = Math.abs(
          (lawyer.yearsOfExperience || 0) - (referenceLawyer.yearsOfExperience || 0)
        );
        if (experienceDiff <= 5) {
          similarityScore += 2;
        }
        
        // Similar rating (within 0.5 points)
        const ratingDiff = Math.abs(
          (lawyer.rating || 0) - (referenceLawyer.rating || 0)
        );
        if (ratingDiff <= 0.5) {
          similarityScore += 1;
        }
        
        // Location similarity (same city)
        if (lawyer.address && referenceLawyer.address) {
          const lawyerCity = lawyer.address.toLowerCase();
          const refCity = referenceLawyer.address.toLowerCase();
          if ((lawyerCity.includes("calgary") && refCity.includes("calgary")) ||
              (lawyerCity.includes("edmonton") && refCity.includes("edmonton"))) {
            similarityScore += 2;
          }
        }
        
        return {
          ...lawyer,
          similarityScore,
          commonSpecialties,
          commonLanguages,
        };
      })
      .filter(lawyer => lawyer.similarityScore > 0)
      .sort((a, b) => b.similarityScore - a.similarityScore);
    
    return similarLawyers.slice(0, limit);
  },
});

/**
 * Get trending lawyers (most viewed/searched recently)
 * Note: This is a placeholder implementation since we don't have view tracking yet
 */
export const getTrendingLawyers = query({
  args: {
    timeframe: v.optional(v.union(v.literal("week"), v.literal("month"), v.literal("all"))),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { timeframe = "month", limit = 20 } = args;
    
    // For now, return top-rated lawyers with good review counts as "trending"
    // This would be enhanced with actual view/search tracking in the future
    const lawyers = await ctx.db.query("lawyers").collect();
    
    const trendingLawyers = lawyers
      .filter(lawyer => (lawyer.rating || 0) >= 4.0 && (lawyer.reviewCount || 0) >= 10)
      .map(lawyer => ({
        ...lawyer,
        trendingScore: (lawyer.rating || 0) * (lawyer.reviewCount || 0) * 0.1,
      }))
      .sort((a, b) => b.trendingScore - a.trendingScore);
    
    return trendingLawyers.slice(0, limit);
  },
});

/**
 * Get lawyers with availability indicators
 * Note: This is prepared for future enhancement when availability data is added
 */
export const getLawyersWithAvailability = query({
  args: {
    urgentNeed: v.optional(v.boolean()),
    preferredTimeframe: v.optional(v.union(
      v.literal("immediate"), 
      v.literal("within_week"), 
      v.literal("within_month")
    )),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { urgentNeed = false, preferredTimeframe = "within_month", limit = 50 } = args;
    
    let lawyers = await ctx.db.query("lawyers").collect();
    
    // For now, prioritize lawyers who accept legal aid for urgent needs
    // and those with higher ratings for general availability
    if (urgentNeed) {
      lawyers = lawyers.filter(lawyer => lawyer.acceptsLegalAid);
      lawyers.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else {
      lawyers.sort((a, b) => {
        // Prioritize by rating and review count
        const aScore = (a.rating || 0) + Math.min((a.reviewCount || 0) / 50, 1);
        const bScore = (b.rating || 0) + Math.min((b.reviewCount || 0) / 50, 1);
        return bScore - aScore;
      });
    }
    
    // Add mock availability status (would be real data in production)
    const lawyersWithAvailability = lawyers.map(lawyer => ({
      ...lawyer,
      availabilityStatus: urgentNeed ? "emergency_available" : "accepting_clients",
      estimatedResponseTime: urgentNeed ? "same_day" : "within_3_days",
    }));
    
    return lawyersWithAvailability.slice(0, limit);
  },
});

/**
 * Get lawyer search suggestions based on partial input
 */
export const getLawyerSearchSuggestions = query({
  args: {
    partialInput: v.string(),
    suggestionType: v.optional(v.union(
      v.literal("name"), 
      v.literal("firm"), 
      v.literal("specialty"), 
      v.literal("all")
    )),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { partialInput, suggestionType = "all", limit = 10 } = args;
    
    if (partialInput.length < 2) {
      return [];
    }
    
    const lawyers = await ctx.db.query("lawyers").collect();
    const input = partialInput.toLowerCase();
    const suggestions: Array<{type: string, value: string, count: number}> = [];
    
    if (suggestionType === "name" || suggestionType === "all") {
      // Name suggestions
      const nameMatches = lawyers
        .filter(lawyer => lawyer.name.toLowerCase().includes(input))
        .map(lawyer => lawyer.name)
        .slice(0, 5);
      
      nameMatches.forEach(name => {
        suggestions.push({ type: "name", value: name, count: 1 });
      });
    }
    
    if (suggestionType === "firm" || suggestionType === "all") {
      // Firm suggestions
      const firmMatches = lawyers
        .filter(lawyer => lawyer.firm && lawyer.firm.toLowerCase().includes(input))
        .map(lawyer => lawyer.firm!)
        .filter((firm, index, arr) => arr.indexOf(firm) === index) // Remove duplicates
        .slice(0, 5);
      
      firmMatches.forEach(firm => {
        const count = lawyers.filter(l => l.firm === firm).length;
        suggestions.push({ type: "firm", value: firm, count });
      });
    }
    
    if (suggestionType === "specialty" || suggestionType === "all") {
      // Specialty suggestions
      const specialtyMatches = new Set<string>();
      lawyers.forEach(lawyer => {
        lawyer.specialties.forEach(specialty => {
          if (specialty.toLowerCase().includes(input)) {
            specialtyMatches.add(specialty);
          }
        });
      });
      
      Array.from(specialtyMatches).slice(0, 5).forEach(specialty => {
        const count = lawyers.filter(l => l.specialties.includes(specialty)).length;
        suggestions.push({ type: "specialty", value: specialty, count });
      });
    }
    
    // Sort by relevance (exact matches first, then by count)
    suggestions.sort((a, b) => {
      const aExact = a.value.toLowerCase().startsWith(input) ? 1 : 0;
      const bExact = b.value.toLowerCase().startsWith(input) ? 1 : 0;
      
      if (aExact !== bExact) return bExact - aExact;
      return b.count - a.count;
    });
    
    return suggestions.slice(0, limit);
  },
});