#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

// Directory paths
const inputDir = path.join(__dirname, '../../convex/data/law_details');
const outputDir = path.join(__dirname, '../../convex/data/output');

// Collections for each table
const legalAreaDetails = [];
const keyConsiderations = [];
const legalReferences = [];
const commonScenarios = [];
const selfHelpResources = [];
const decisionNodes = [];
const legalAreaRelations = [];

// Map to store slug to ID mappings (will be needed for relations)
const slugToIdMap = new Map();

// Function to generate a deterministic ID based on slug
function generateId(slug) {
  // In real import, Convex will generate IDs, but we need placeholders for now
  return `temp_${slug.replace(/-/g, '_')}`;
}

// Function to process a single JSON file
function processJsonFile(filename) {
  const inputPath = path.join(inputDir, filename);
  
  try {
    console.log(`Processing: ${filename}`);
    
    // Read the input file
    const rawData = fs.readFileSync(inputPath, 'utf8');
    const data = JSON.parse(rawData);
    
    // Process legalAreaDetail
    if (data.legalAreaDetail) {
      const detail = { ...data.legalAreaDetail };
      
      // Extract and remove relatedAreas
      if (detail.relatedAreas) {
        const fromSlug = detail.slug;
        detail.relatedAreas.forEach(toSlug => {
          legalAreaRelations.push({
            fromSlug: fromSlug,
            toSlug: toSlug,
            relationType: "related"
          });
        });
        delete detail.relatedAreas;
      }
      
      // Add to collection
      legalAreaDetails.push(detail);
      const areaId = generateId(detail.slug);
      slugToIdMap.set(detail.slug, areaId);
      
      // Process keyConsiderations
      if (data.keyConsiderations) {
        data.keyConsiderations.forEach(consideration => {
          keyConsiderations.push({
            ...consideration,
            legalAreaSlug: detail.slug // We'll need to map this to ID later
          });
        });
      }
      
      // Process legalReferences
      if (data.legalReferences) {
        data.legalReferences.forEach(reference => {
          legalReferences.push({
            ...reference,
            legalAreaSlug: detail.slug
          });
        });
      }
      
      // Process commonScenarios
      if (data.commonScenarios) {
        data.commonScenarios.forEach(scenario => {
          commonScenarios.push({
            ...scenario,
            legalAreaSlug: detail.slug
          });
        });
      }
      
      // Process selfHelpResources
      if (data.selfHelpResources) {
        data.selfHelpResources.forEach(resource => {
          selfHelpResources.push({
            ...resource,
            legalAreaSlug: detail.slug
          });
        });
      }
      
      // Process decisionNodes
      if (data.decisionNodes) {
        data.decisionNodes.forEach(node => {
          const transformedNode = { ...node };
          
          // Rename 'id' to 'nodeId' if it exists
          if (transformedNode.id !== undefined) {
            transformedNode.nodeId = transformedNode.id;
            delete transformedNode.id;
          } else if (!transformedNode.nodeId) {
            // Generate nodeId if missing
            transformedNode.nodeId = `node_${transformedNode.order || 'unknown'}`;
          }
          
          decisionNodes.push({
            ...transformedNode,
            legalAreaSlug: detail.slug
          });
        });
      }
    }
    
    console.log(`✅ Processed: ${filename}`);
    
  } catch (error) {
    console.error(`❌ Error processing ${filename}:`, error.message);
  }
}

// Main execution
function main() {
  console.log('🔄 Starting JSON transformation for Convex import...\n');
  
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
  
  // Write output files for each table
  const tables = [
    { name: 'legalAreaDetails', data: legalAreaDetails },
    { name: 'keyConsiderations', data: keyConsiderations },
    { name: 'legalReferences', data: legalReferences },
    { name: 'commonScenarios', data: commonScenarios },
    { name: 'selfHelpResources', data: selfHelpResources },
    { name: 'decisionNodes', data: decisionNodes },
    { name: 'legalAreaRelations', data: legalAreaRelations }
  ];
  
  console.log('\n📝 Writing output files:');
  
  tables.forEach(table => {
    const outputPath = path.join(outputDir, `${table.name}.json`);
    fs.writeFileSync(outputPath, JSON.stringify(table.data, null, 2));
    console.log(`✅ ${table.name}.json - ${table.data.length} records`);
  });
  
  // Write a mapping file for reference
  const mappingData = {
    note: "This file shows the slug mappings. After importing legalAreaDetails, you'll need to map these slugs to actual Convex IDs for the child tables.",
    slugs: Array.from(slugToIdMap.keys())
  };
  
  fs.writeFileSync(
    path.join(outputDir, 'slug-mapping.json'),
    JSON.stringify(mappingData, null, 2)
  );
  
  console.log(`\n✅ Transformation complete!`);
  console.log(`📂 Output files saved to: ${outputDir}`);
  console.log('\n📋 Import order:');
  console.log('1. First import: npx convex import --table legalAreaDetails output/legalAreaDetails.json');
  console.log('2. Then create a mutation to import child tables using the legalAreaSlug to map to IDs');
  console.log('\nNote: Child tables contain a "legalAreaSlug" field that needs to be mapped to the actual legalAreaId after the main import.');
}

// Run the script
main();