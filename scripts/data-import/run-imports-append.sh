#!/bin/bash

# Automated Convex Import Script with Append Mode
# This script imports all the chunked data files into Convex using append mode

echo "🚀 Starting bulk import of all legal data (append mode)..."
echo "⚠️  Make sure 'npx convex dev' is running in another terminal!"
echo ""

# Function to import chunks for a table with append mode
import_table_append() {
    local table_name=$1
    local chunk_count=$2
    
    echo "📝 Importing $table_name ($chunk_count chunks)..."
    
    for i in $(seq 1 $chunk_count); do
        local chunk_file="convex/data/import-chunks/${table_name}_chunk${i}.json"
        if [ -f "$chunk_file" ]; then
            echo "  → Importing chunk $i (append mode)..."
            npx convex import --table "$table_name" --append "$chunk_file"
            
            # Small delay between imports to avoid overwhelming the system
            sleep 1
        else
            echo "  ⚠️  File not found: $chunk_file"
        fi
    done
    
    echo "  ✅ $table_name import complete"
    echo ""
}

# Import each table with append mode
import_table_append "keyConsiderations" 6
import_table_append "legalReferences" 6  
import_table_append "commonScenarios" 6
import_table_append "selfHelpResources" 6
import_table_append "decisionNodes" 7
import_table_append "legalAreaRelations" 1

echo "🎉 All imports completed!"
echo ""
echo "🔍 Verify your data with these commands:"
echo "  npx convex data keyConsiderations --limit 3"
echo "  npx convex data legalReferences --limit 3"
echo "  npx convex data commonScenarios --limit 3"
echo "  npx convex data selfHelpResources --limit 3"
echo "  npx convex data decisionNodes --limit 3"
echo "  npx convex data legalAreaRelations --limit 3"

echo ""
echo "📊 Count records in each table:"
echo "  echo 'keyConsiderations:' && npx convex data keyConsiderations | wc -l"
echo "  echo 'legalReferences:' && npx convex data legalReferences | wc -l"
echo "  echo 'commonScenarios:' && npx convex data commonScenarios | wc -l"
echo "  echo 'selfHelpResources:' && npx convex data selfHelpResources | wc -l"
echo "  echo 'decisionNodes:' && npx convex data decisionNodes | wc -l"
echo "  echo 'legalAreaRelations:' && npx convex data legalAreaRelations | wc -l"