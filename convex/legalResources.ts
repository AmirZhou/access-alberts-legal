import { query, mutation } from './_generated/server';
import { v } from 'convex/values';

export const getAll = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("legalResources").collect();
  }
});

export const getByCategory = query({
  args: { category: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db.query("legalResources")
      .filter(q => q.eq(q.field("category"), args.category))
      .collect();
  }
});

export const getEmergency = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("legalResources")
      .filter(q => q.eq(q.field("isEmergency"), true))
      .collect();
  }
});

export const seedData = mutation({
  args: {},
  handler: async (ctx) => {
    // Clear existing data
    const existing = await ctx.db.query("legalResources").collect();
    for (const item of existing) {
      await ctx.db.delete(item._id);
    }

    // Insert sample emergency data
    const sampleResources = [
      {
        title: "Family Violence Info Line",
        description: "24/7 confidential support for family violence situations. Free, anonymous, and available in multiple languages.",
        category: "Emergency Support",
        type: "hotline",
        phone: "310-1818",
        tags: ["family", "violence", "emergency", "24/7"],
        isEmergency: true,
        isFree: true,
        createdAt: Date.now(),
      },
      {
        title: "Duty Counsel Services",
        description: "Free legal advice for people appearing in court without a lawyer. Available at most courthouses.",
        category: "Legal Aid",
        type: "service",
        phone: "Check with local courthouse",
        tags: ["criminal", "court", "free", "counsel"],
        isEmergency: true,
        isFree: true,
        createdAt: Date.now(),
      },
      {
        title: "Legal Aid Alberta Emergency Line",
        description: "Emergency legal assistance for urgent matters that cannot wait for regular business hours.",
        category: "Emergency Support",
        type: "hotline",
        phone: "1-866-845-3425",
        email: "info@legalaid.ab.ca",
        url: "https://www.legalaid.ab.ca",
        tags: ["emergency", "legal aid", "urgent"],
        isEmergency: true,
        isFree: true,
        createdAt: Date.now(),
      },
    ];

    for (const resource of sampleResources) {
      await ctx.db.insert("legalResources", resource);
    }
  }
});