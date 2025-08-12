# 📦 Convex Data Import Guide

This guide provides step-by-step instructions for importing all the legal area data into your Convex database using pre-generated chunk files.

## ✅ Prerequisites

1. **Main table imported**: `legalAreaDetails` should already be imported successfully
2. **Convex dev running**: Make sure `npx convex dev` is running in your project
3. **Chunk files generated**: Run the chunk creation script if you haven't already:
   ```bash
   node scripts/data-import/create-import-chunks.js
   ```

## 📊 Import Summary

- **32 chunk files** ready for import
- **225 records** across 6 tables
- **6 valid relationships** between legal areas

## 🚀 Import Instructions

### Step 1: Navigate to Import Directory
```bash
cd convex/data/import-chunks
```

### Step 2: Import Each Table (Copy & Paste Commands)

#### **Key Considerations** (48 records, 6 chunks)
```bash
npx convex import --table keyConsiderations keyConsiderations_chunk1.json
npx convex import --table keyConsiderations keyConsiderations_chunk2.json
npx convex import --table keyConsiderations keyConsiderations_chunk3.json
npx convex import --table keyConsiderations keyConsiderations_chunk4.json
npx convex import --table keyConsiderations keyConsiderations_chunk5.json
npx convex import --table keyConsiderations keyConsiderations_chunk6.json
```

#### **Legal References** (35 records, 6 chunks)
```bash
npx convex import --table legalReferences legalReferences_chunk1.json
npx convex import --table legalReferences legalReferences_chunk2.json
npx convex import --table legalReferences legalReferences_chunk3.json
npx convex import --table legalReferences legalReferences_chunk4.json
npx convex import --table legalReferences legalReferences_chunk5.json
npx convex import --table legalReferences legalReferences_chunk6.json
```

#### **Common Scenarios** (57 records, 6 chunks)
```bash
npx convex import --table commonScenarios commonScenarios_chunk1.json
npx convex import --table commonScenarios commonScenarios_chunk2.json
npx convex import --table commonScenarios commonScenarios_chunk3.json
npx convex import --table commonScenarios commonScenarios_chunk4.json
npx convex import --table commonScenarios commonScenarios_chunk5.json
npx convex import --table commonScenarios commonScenarios_chunk6.json
```

#### **Self Help Resources** (41 records, 6 chunks)  
```bash
npx convex import --table selfHelpResources selfHelpResources_chunk1.json
npx convex import --table selfHelpResources selfHelpResources_chunk2.json
npx convex import --table selfHelpResources selfHelpResources_chunk3.json
npx convex import --table selfHelpResources selfHelpResources_chunk4.json
npx convex import --table selfHelpResources selfHelpResources_chunk5.json
npx convex import --table selfHelpResources selfHelpResources_chunk6.json
```

#### **Decision Nodes** (38 records, 7 chunks)
```bash
npx convex import --table decisionNodes decisionNodes_chunk1.json
npx convex import --table decisionNodes decisionNodes_chunk2.json
npx convex import --table decisionNodes decisionNodes_chunk3.json
npx convex import --table decisionNodes decisionNodes_chunk4.json
npx convex import --table decisionNodes decisionNodes_chunk5.json
npx convex import --table decisionNodes decisionNodes_chunk6.json
npx convex import --table decisionNodes decisionNodes_chunk7.json
```

#### **Legal Area Relations** (6 records, 1 chunk)
```bash
npx convex import --table legalAreaRelations legalAreaRelations_chunk1.json
```

## ⚡ Quick Import Script

If you want to import everything at once, you can copy and paste this entire block:

```bash
# Navigate to import directory
cd convex/data/import-chunks

# Import all chunks
echo "🚀 Starting bulk import..."

echo "📝 Importing keyConsiderations..."
npx convex import --table keyConsiderations keyConsiderations_chunk1.json
npx convex import --table keyConsiderations keyConsiderations_chunk2.json
npx convex import --table keyConsiderations keyConsiderations_chunk3.json
npx convex import --table keyConsiderations keyConsiderations_chunk4.json
npx convex import --table keyConsiderations keyConsiderations_chunk5.json
npx convex import --table keyConsiderations keyConsiderations_chunk6.json

echo "📚 Importing legalReferences..."
npx convex import --table legalReferences legalReferences_chunk1.json
npx convex import --table legalReferences legalReferences_chunk2.json
npx convex import --table legalReferences legalReferences_chunk3.json
npx convex import --table legalReferences legalReferences_chunk4.json
npx convex import --table legalReferences legalReferences_chunk5.json
npx convex import --table legalReferences legalReferences_chunk6.json

echo "📋 Importing commonScenarios..."
npx convex import --table commonScenarios commonScenarios_chunk1.json
npx convex import --table commonScenarios commonScenarios_chunk2.json
npx convex import --table commonScenarios commonScenarios_chunk3.json
npx convex import --table commonScenarios commonScenarios_chunk4.json
npx convex import --table commonScenarios commonScenarios_chunk5.json
npx convex import --table commonScenarios commonScenarios_chunk6.json

echo "🔧 Importing selfHelpResources..."
npx convex import --table selfHelpResources selfHelpResources_chunk1.json
npx convex import --table selfHelpResources selfHelpResources_chunk2.json
npx convex import --table selfHelpResources selfHelpResources_chunk3.json
npx convex import --table selfHelpResources selfHelpResources_chunk4.json
npx convex import --table selfHelpResources selfHelpResources_chunk5.json
npx convex import --table selfHelpResources selfHelpResources_chunk6.json

echo "🤔 Importing decisionNodes..."
npx convex import --table decisionNodes decisionNodes_chunk1.json
npx convex import --table decisionNodes decisionNodes_chunk2.json
npx convex import --table decisionNodes decisionNodes_chunk3.json
npx convex import --table decisionNodes decisionNodes_chunk4.json
npx convex import --table decisionNodes decisionNodes_chunk5.json
npx convex import --table decisionNodes decisionNodes_chunk6.json
npx convex import --table decisionNodes decisionNodes_chunk7.json

echo "🔗 Importing legalAreaRelations..."
npx convex import --table legalAreaRelations legalAreaRelations_chunk1.json

echo "✅ Import complete! Check your Convex dashboard to verify the data."
```

## 🔍 Verification

After importing, verify your data using:

```bash
# Check record counts
npx convex data legalAreaDetails | wc -l  # Should be ~10
npx convex data keyConsiderations | wc -l  # Should be ~49
npx convex data legalReferences | wc -l   # Should be ~36
npx convex data commonScenarios | wc -l   # Should be ~58
npx convex data selfHelpResources | wc -l # Should be ~42
npx convex data decisionNodes | wc -l     # Should be ~39
npx convex data legalAreaRelations | wc -l # Should be ~7

# Check a sample from each table
npx convex data keyConsiderations --limit 2
npx convex data legalReferences --limit 2
npx convex data commonScenarios --limit 2
```

## 🛠️ Troubleshooting

### Import Fails with Schema Validation Error
- **Problem**: Field types don't match the schema
- **Solution**: The chunk files should be pre-validated. Check that `npx convex dev` is running and the schema is up to date.

### Missing legalAreaId References  
- **Problem**: Some records reference legal areas that don't exist
- **Solution**: This is expected for relationships. Only legal areas that exist in the database are included.

### Command Not Found
- **Problem**: `npx convex import` command not found
- **Solution**: Make sure you're in the project directory and have Convex installed (`npm install convex`)

### Import Hangs or Times Out
- **Problem**: Large chunks taking too long
- **Solution**: The chunks are small (6-10 records each), so this shouldn't happen. Check your internet connection and Convex deployment status.

## 📁 File Structure

Your import files are located at:
```
convex/data/import-chunks/
├── keyConsiderations_chunk1.json     (8 records)
├── keyConsiderations_chunk2.json     (8 records)
├── keyConsiderations_chunk3.json     (8 records)
├── keyConsiderations_chunk4.json     (8 records)
├── keyConsiderations_chunk5.json     (8 records)
├── keyConsiderations_chunk6.json     (8 records)
├── legalReferences_chunk1.json       (6 records)
├── legalReferences_chunk2.json       (6 records)
├── legalReferences_chunk3.json       (6 records)
├── legalReferences_chunk4.json       (6 records)
├── legalReferences_chunk5.json       (6 records)
├── legalReferences_chunk6.json       (5 records)
├── commonScenarios_chunk1.json       (10 records)
├── commonScenarios_chunk2.json       (10 records)
├── commonScenarios_chunk3.json       (10 records)
├── commonScenarios_chunk4.json       (10 records)
├── commonScenarios_chunk5.json       (10 records)
├── commonScenarios_chunk6.json       (7 records)
├── selfHelpResources_chunk1.json     (8 records)
├── selfHelpResources_chunk2.json     (8 records)
├── selfHelpResources_chunk3.json     (8 records)
├── selfHelpResources_chunk4.json     (8 records)
├── selfHelpResources_chunk5.json     (8 records)
├── selfHelpResources_chunk6.json     (1 records)
├── decisionNodes_chunk1.json         (6 records)
├── decisionNodes_chunk2.json         (6 records)
├── decisionNodes_chunk3.json         (6 records)
├── decisionNodes_chunk4.json         (6 records)
├── decisionNodes_chunk5.json         (6 records)
├── decisionNodes_chunk6.json         (6 records)
├── decisionNodes_chunk7.json         (2 records)
└── legalAreaRelations_chunk1.json    (6 records)
```

## 🎉 Success!

Once all imports are complete, you'll have a fully populated legal database with:
- ✅ 9 Legal Areas with comprehensive details
- ✅ 48 Key Considerations across all areas
- ✅ 35 Legal References with proper citations
- ✅ 57 Common Scenarios for user guidance
- ✅ 41 Self-Help Resources for DIY legal work
- ✅ 38 Decision Tree Nodes for guided assistance
- ✅ 6 Area Relationships for cross-references

Your Convex-powered legal application is now ready! 🚀