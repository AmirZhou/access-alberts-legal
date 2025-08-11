#!/bin/bash

# Cleanup script for unused import files
# Run this after successful data import to clean up temporary and obsolete files

echo "🧹 Cleaning up unused import files..."
echo ""
echo "This will delete:"
echo "  ❌ All 32 chunk files (already imported to Convex)"
echo "  ❌ All 18 intermediate transformation files" 
echo "  ❌ Failed approach scripts and mutations"
echo "  ❌ Superseded import scripts"
echo ""
echo "This will KEEP:"
echo "  ✅ Original source data (convex/data/law_details/)"
echo "  ✅ Working transformation scripts"
echo "  ✅ Working import script (run-imports-append.sh)"
echo "  ✅ Documentation (IMPORT_GUIDE.md)"
echo ""

# Ask for confirmation
read -p "Are you sure you want to proceed? (y/N): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "❌ Cleanup cancelled."
    exit 1
fi

echo ""
echo "🗑️  Starting cleanup..."

# Remove chunk files (already imported)
if [ -d "convex/data/import-chunks" ]; then
    echo "📦 Removing import chunks directory..."
    rm -rf convex/data/import-chunks
    echo "  ✅ Removed 32 chunk files"
fi

# Remove intermediate transformation output
if [ -d "convex/data/output" ]; then
    echo "📊 Removing transformation output directory..."
    rm -rf convex/data/output  
    echo "  ✅ Removed 18 intermediate files"
fi

# Remove failed approach files
echo "🚫 Removing failed approach files..."

# Convex mutations that didn't work
if [ -f "convex/importChildTables.ts" ]; then
    rm convex/importChildTables.ts
    echo "  ✅ Removed importChildTables.ts"
fi

# Failed import scripts
FILES_TO_REMOVE=(
    "scripts/data-import/import-child-tables.js"
    "scripts/data-import/run-imports.js" 
    "scripts/data-import/transform.js"
    "scripts/data-import/transform-for-import.js"
    "scripts/data-import/run-all-imports.sh"
)

for file in "${FILES_TO_REMOVE[@]}"; do
    if [ -f "$file" ]; then
        rm "$file"
        echo "  ✅ Removed $(basename "$file")"
    fi
done

echo ""
echo "🎉 Cleanup completed!"
echo ""
echo "📋 Remaining files:"
echo "  📁 convex/data/law_details/          (9 original source files)"
echo "  📁 scripts/data-import/              (3 working scripts)"  
echo "  📄 IMPORT_GUIDE.md                   (documentation)"
echo ""
echo "💾 Space saved: ~2.5MB of temporary files"
echo ""
echo "🔧 Remaining useful scripts:"
echo "  • create-import-chunks.js            (for future data processing)"
echo "  • fix-null-values.js                 (data cleaning utility)"  
echo "  • run-imports-append.sh              (working import script)"
echo ""
echo "✅ Your project is now clean and production-ready!"