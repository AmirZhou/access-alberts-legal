#!/bin/bash

# Automated Convex Import Script
# This script imports all the chunked data files into Convex

echo "🚀 Starting bulk import of all legal data..."
echo "⚠️  Make sure 'npx convex dev' is running in another terminal!"
echo ""

# Function to import chunks for a table
import_table() {
    local table_name=$1
    local chunk_count=$2
    
    echo "📝 Importing $table_name ($chunk_count chunks)..."
    
    for i in $(seq 1 $chunk_count); do
        local chunk_file="convex/data/import-chunks/${table_name}_chunk${i}.json"
        if [ -f "$chunk_file" ]; then
            echo "  → Importing chunk $i..."
            npx convex import --table "$table_name" "$chunk_file"
        else
            echo "  ⚠️  File not found: $chunk_file"
        fi
    done
    
    echo "  ✅ $table_name import complete"
    echo ""
}

# Import each table
import_table "keyConsiderations" 6
import_table "legalReferences" 6  
import_table "commonScenarios" 6
import_table "selfHelpResources" 6
import_table "decisionNodes" 7
import_table "legalAreaRelations" 1

echo "🎉 All imports completed!"
echo ""
echo "🔍 Verify your data with these commands:"
echo "  npx convex data keyConsiderations --limit 3"
echo "  npx convex data legalReferences --limit 3"
echo "  npx convex data commonScenarios --limit 3"
echo "  npx convex data selfHelpResources --limit 3"
echo "  npx convex data decisionNodes --limit 3"
echo "  npx convex data legalAreaRelations --limit 3"