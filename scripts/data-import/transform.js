#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

// Directory paths
const inputDir = path.join(__dirname, '../../convex/data/law_details');
const outputDir = path.join(__dirname, '../../convex/data/output');

// Array to collect all relationship data
const allRelations = [];

// Function to transform decision nodes: rename 'id' to 'nodeId'
function transformDecisionNodes(decisionNodes) {
  if (!Array.isArray(decisionNodes)) {
    return decisionNodes;
  }
  
  return decisionNodes.map(node => {
    const transformedNode = { ...node };
    
    // Rename 'id' field to 'nodeId' if it exists
    if (transformedNode.id !== undefined) {
      transformedNode.nodeId = transformedNode.id;
      delete transformedNode.id;
      console.log(`  → Renamed 'id' to 'nodeId': ${transformedNode.nodeId}`);
    } else if (!transformedNode.nodeId) {
      // If no id and no nodeId exists, generate one based on order
      transformedNode.nodeId = `node_${transformedNode.order || 'unknown'}`;
      console.log(`  → Added missing nodeId: ${transformedNode.nodeId}`);
    }
    
    return transformedNode;
  });
}

// Function to extract related areas and create junction table data
function extractRelatedAreas(legalAreaDetail, allRelations) {
  if (!legalAreaDetail || !legalAreaDetail.relatedAreas) {
    return legalAreaDetail;
  }
  
  const fromSlug = legalAreaDetail.slug;
  const relatedAreas = legalAreaDetail.relatedAreas;
  
  // Create relationship objects for each related area
  relatedAreas.forEach(toSlug => {
    allRelations.push({
      fromSlug: fromSlug,
      toSlug: toSlug,
      relationType: "related"
    });
  });
  
  // Remove the relatedAreas field from the main object
  const cleanedDetail = { ...legalAreaDetail };
  delete cleanedDetail.relatedAreas;
  
  return cleanedDetail;
}

// Function to process a single JSON file
function processJsonFile(filename) {
  const inputPath = path.join(inputDir, filename);
  const outputPath = path.join(outputDir, filename);
  
  try {
    console.log(`Processing: ${filename}`);
    
    // Read the input file
    const rawData = fs.readFileSync(inputPath, 'utf8');
    const data = JSON.parse(rawData);
    
    // Transform the data
    const transformedData = { ...data };
    
    // Step 1: Transform decision nodes (rename 'id' to 'nodeId')
    if (transformedData.decisionNodes) {
      transformedData.decisionNodes = transformDecisionNodes(transformedData.decisionNodes);
    }
    
    // Step 2: Extract related areas and clean the main object
    if (transformedData.legalAreaDetail) {
      transformedData.legalAreaDetail = extractRelatedAreas(transformedData.legalAreaDetail, allRelations);
    }
    
    // Write the transformed data to output
    fs.writeFileSync(outputPath, JSON.stringify(transformedData, null, 2));
    console.log(`✅ Transformed: ${filename}`);
    
  } catch (error) {
    console.error(`❌ Error processing ${filename}:`, error.message);
  }
}

// Main execution
function main() {
  console.log('🔄 Starting JSON transformation...\n');
  
  // Ensure output directory exists
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  
  // Get all JSON files in the input directory
  const jsonFiles = fs.readdirSync(inputDir)
    .filter(file => file.endsWith('.json'));
  
  if (jsonFiles.length === 0) {
    console.log('❌ No JSON files found in input directory');
    return;
  }
  
  console.log(`Found ${jsonFiles.length} JSON files to process:\n`);
  
  // Process each JSON file
  jsonFiles.forEach(filename => {
    processJsonFile(filename);
  });
  
  // Write the relations file
  const relationsPath = path.join(outputDir, 'relations_for_import.json');
  fs.writeFileSync(relationsPath, JSON.stringify(allRelations, null, 2));
  
  console.log(`\n✅ Transformation complete!`);
  console.log(`📂 Output files saved to: ${outputDir}`);
  console.log(`📋 Relations data saved to: ${relationsPath}`);
  console.log(`🔗 Total relationships extracted: ${allRelations.length}`);
}

// Run the script
main();