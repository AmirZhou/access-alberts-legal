import { defineSchema, defineTable } from "convex/server";
import { authTables } from "@convex-dev/auth/server";
import { v } from "convex/values";

const schema = defineSchema({
  ...authTables,
  legalResources: defineTable({
    title: v.string(),
    description: v.string(),
    category: v.string(),
    type: v.string(),
    phone: v.optional(v.string()),
    email: v.optional(v.string()),
    address: v.optional(v.string()),
    url: v.optional(v.string()),
    tags: v.array(v.string()),
    isEmergency: v.boolean(),
    isFree: v.boolean(),
    createdAt: v.number(),
  }),
});

export default schema;
