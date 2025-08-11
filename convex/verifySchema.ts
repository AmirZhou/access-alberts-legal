// import { query } from "./_generated/server";

// // Simple verification query to test the new schema tables
// export const verifyLegalAreaTables = query({
//   args: {},
//   handler: async (ctx) => {
//     try {
//       // Test that we can query each new table
//       const legalAreaDetails = await ctx.db.query("legalAreaDetails").collect();
//       const keyConsiderations = await ctx.db.query("keyConsiderations").collect();
//       const legalReferences = await ctx.db.query("legalReferences").collect();
//       const commonScenarios = await ctx.db.query("commonScenarios").collect();
//       const selfHelpResources = await ctx.db.query("selfHelpResources").collect();
//       const decisionNodes = await ctx.db.query("decisionNodes").collect();

//       return {
//         success: true,
//         tables: {
//           legalAreaDetails: legalAreaDetails.length,
//           keyConsiderations: keyConsiderations.length,
//           legalReferences: legalReferences.length,
//           commonScenarios: commonScenarios.length,
//           selfHelpResources: selfHelpResources.length,
//           decisionNodes: decisionNodes.length,
//         },
//         message: "All legal area tables are accessible and ready for data import"
//       };
//     } catch (error) {
//       return {
//         success: false,
//         error: error instanceof Error ? error.message : "Unknown error",
//         message: "Schema verification failed"
//       };
//     }
//   },
// });