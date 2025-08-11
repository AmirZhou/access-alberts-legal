import { mutation } from "./_generated/server";
import { v } from "convex/values";

// Mutation to import key considerations
export const importKeyConsiderations = mutation({
  args: {
    data: v.array(v.object({
      title: v.string(),
      description: v.string(),
      importance: v.union(v.literal("critical"), v.literal("important"), v.literal("helpful")),
      icon: v.optional(v.string()),
      expandedContent: v.optional(v.string()),
      order: v.number(),
      isActive: v.boolean(),
      legalAreaSlug: v.string(),
    }))
  },
  handler: async (ctx, args) => {
    const results = [];
    
    for (const item of args.data) {
      // Look up the legal area by slug
      const legalArea = await ctx.db
        .query("legalAreaDetails")
        .filter(q => q.eq(q.field("slug"), item.legalAreaSlug))
        .first();
      
      if (!legalArea) {
        console.error(`Legal area not found for slug: ${item.legalAreaSlug}`);
        continue;
      }
      
      // Remove the slug and add the proper ID
      const { legalAreaSlug, ...rest } = item;
      const recordToInsert = {
        ...rest,
        legalAreaId: legalArea._id
      };
      
      const id = await ctx.db.insert("keyConsiderations", recordToInsert);
      results.push(id);
    }
    
    return { inserted: results.length, total: args.data.length };
  }
});

// Mutation to import legal references
export const importLegalReferences = mutation({
  args: {
    data: v.array(v.object({
      title: v.string(),
      type: v.union(v.literal("federal_act"), v.literal("provincial_act"), v.literal("regulation"), v.literal("court_rule")),
      jurisdiction: v.union(v.literal("federal"), v.literal("alberta")),
      url: v.optional(v.string()),
      summary: v.optional(v.string()),
      relevantSections: v.optional(v.array(v.string())),
      lastVerified: v.optional(v.string()),
      order: v.number(),
      isActive: v.boolean(),
      legalAreaSlug: v.string(),
    }))
  },
  handler: async (ctx, args) => {
    const results = [];
    
    for (const item of args.data) {
      const legalArea = await ctx.db
        .query("legalAreaDetails")
        .filter(q => q.eq(q.field("slug"), item.legalAreaSlug))
        .first();
      
      if (!legalArea) {
        console.error(`Legal area not found for slug: ${item.legalAreaSlug}`);
        continue;
      }
      
      const { legalAreaSlug, ...rest } = item;
      const recordToInsert = {
        ...rest,
        legalAreaId: legalArea._id
      };
      
      const id = await ctx.db.insert("legalReferences", recordToInsert);
      results.push(id);
    }
    
    return { inserted: results.length, total: args.data.length };
  }
});

// Mutation to import common scenarios
export const importCommonScenarios = mutation({
  args: {
    data: v.array(v.object({
      title: v.string(),
      description: v.string(),
      complexity: v.union(v.literal("simple"), v.literal("moderate"), v.literal("complex")),
      urgency: v.union(v.literal("low"), v.literal("medium"), v.literal("high"), v.literal("emergency")),
      selfHelpPossible: v.boolean(),
      estimatedCost: v.optional(v.string()),
      timeframe: v.optional(v.string()),
      order: v.number(),
      isActive: v.boolean(),
      legalAreaSlug: v.string(),
    }))
  },
  handler: async (ctx, args) => {
    const results = [];
    
    for (const item of args.data) {
      const legalArea = await ctx.db
        .query("legalAreaDetails")
        .filter(q => q.eq(q.field("slug"), item.legalAreaSlug))
        .first();
      
      if (!legalArea) {
        console.error(`Legal area not found for slug: ${item.legalAreaSlug}`);
        continue;
      }
      
      const { legalAreaSlug, ...rest } = item;
      const recordToInsert = {
        ...rest,
        legalAreaId: legalArea._id
      };
      
      const id = await ctx.db.insert("commonScenarios", recordToInsert);
      results.push(id);
    }
    
    return { inserted: results.length, total: args.data.length };
  }
});

// Mutation to import self help resources
export const importSelfHelpResources = mutation({
  args: {
    data: v.array(v.object({
      title: v.string(),
      type: v.union(v.literal("guide"), v.literal("form"), v.literal("calculator"), v.literal("checklist"), v.literal("template")),
      description: v.string(),
      downloadUrl: v.optional(v.string()),
      externalUrl: v.optional(v.string()),
      prerequisites: v.optional(v.array(v.string())),
      difficulty: v.union(v.literal("beginner"), v.literal("intermediate"), v.literal("advanced")),
      order: v.number(),
      isActive: v.boolean(),
      legalAreaSlug: v.string(),
    }))
  },
  handler: async (ctx, args) => {
    const results = [];
    
    for (const item of args.data) {
      const legalArea = await ctx.db
        .query("legalAreaDetails")
        .filter(q => q.eq(q.field("slug"), item.legalAreaSlug))
        .first();
      
      if (!legalArea) {
        console.error(`Legal area not found for slug: ${item.legalAreaSlug}`);
        continue;
      }
      
      const { legalAreaSlug, ...rest } = item;
      const recordToInsert = {
        ...rest,
        legalAreaId: legalArea._id
      };
      
      const id = await ctx.db.insert("selfHelpResources", recordToInsert);
      results.push(id);
    }
    
    return { inserted: results.length, total: args.data.length };
  }
});

// Mutation to import decision nodes
export const importDecisionNodes = mutation({
  args: {
    data: v.array(v.object({
      question: v.string(),
      nodeId: v.string(),
      type: v.union(v.literal("question"), v.literal("outcome")),
      options: v.optional(v.array(v.object({
        text: v.string(),
        nextNodeId: v.optional(v.string()),
        outcome: v.optional(v.object({
          recommendation: v.union(v.literal("self_help"), v.literal("lawyer_consultation"), v.literal("urgent_lawyer"), v.literal("legal_aid")),
          explanation: v.string(),
          nextSteps: v.array(v.string()),
        })),
      }))),
      order: v.number(),
      isActive: v.boolean(),
      legalAreaSlug: v.string(),
    }))
  },
  handler: async (ctx, args) => {
    const results = [];
    
    for (const item of args.data) {
      const legalArea = await ctx.db
        .query("legalAreaDetails")
        .filter(q => q.eq(q.field("slug"), item.legalAreaSlug))
        .first();
      
      if (!legalArea) {
        console.error(`Legal area not found for slug: ${item.legalAreaSlug}`);
        continue;
      }
      
      const { legalAreaSlug, ...rest } = item;
      const recordToInsert = {
        ...rest,
        legalAreaId: legalArea._id
      };
      
      const id = await ctx.db.insert("decisionNodes", recordToInsert);
      results.push(id);
    }
    
    return { inserted: results.length, total: args.data.length };
  }
});

// Mutation to import legal area relations
export const importLegalAreaRelations = mutation({
  args: {
    data: v.array(v.object({
      fromSlug: v.string(),
      toSlug: v.string(),
      relationType: v.optional(v.union(
        v.literal("related"),
        v.literal("prerequisite"),
        v.literal("alternative"),
        v.literal("subcategory")
      )),
    }))
  },
  handler: async (ctx, args) => {
    const results = [];
    
    for (const item of args.data) {
      // Look up both areas by slug
      const fromArea = await ctx.db
        .query("legalAreaDetails")
        .filter(q => q.eq(q.field("slug"), item.fromSlug))
        .first();
      
      const toArea = await ctx.db
        .query("legalAreaDetails")
        .filter(q => q.eq(q.field("slug"), item.toSlug))
        .first();
      
      if (!fromArea) {
        console.error(`From area not found for slug: ${item.fromSlug}`);
        continue;
      }
      
      if (!toArea) {
        console.error(`To area not found for slug: ${item.toSlug}`);
        continue;
      }
      
      const recordToInsert = {
        fromAreaId: fromArea._id,
        toAreaId: toArea._id,
        relationType: item.relationType
      };
      
      const id = await ctx.db.insert("legalAreaRelations", recordToInsert);
      results.push(id);
    }
    
    return { inserted: results.length, total: args.data.length };
  }
});