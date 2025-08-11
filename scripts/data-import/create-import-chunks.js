#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

// Directory paths
const outputDir = path.join(__dirname, '../../convex/data/output');
const chunksDir = path.join(__dirname, '../../convex/data/import-chunks');

// Mapping from slug to actual Convex ID (from npx convex data legalAreaDetails)
const slugToIdMap = {
  'consumer-protection': 'nd73aev52yw2r0p24zmv0381n97nfar3',
  'criminal-law': 'nd77vygtaekjnesy6n2t84532h7necpv',
  'debt-and-bankruptcy-alberta': 'nd75kp4vq9jg4tzdddvfyrxby17nfgms',
  'employment-law-ab': 'nd70vp5tbzc0hpd5z4gwbmr1457nfksj',
  'family-law': 'nd7frdb72x80t30nmwjcde8pyd7ne7zv',
  'housing-tenancy-law': 'nd7cfnxmynraxx13k9ap59y0md7nexmk',
  'immigration-law': 'nd7e8p6cbf8039jn1n8nezkysx7nekh0',
  'small-claims-court': 'nd7aza24k9wf8nw6v6a6nzphp17newtd',
  'wills-and-estates': 'nd750fgj1717pwevqa13pkb6q97nfde1'
};

// Function to create chunks from an array
function createChunks(array, chunkSize) {
  const chunks = [];
  for (let i = 0; i < array.length; i += chunkSize) {
    chunks.push(array.slice(i, i + chunkSize));
  }
  return chunks;
}

// Function to transform a record by replacing legalAreaSlug with legalAreaId
function transformRecord(record) {
  if (!record.legalAreaSlug) {
    console.warn('Record missing legalAreaSlug:', record);
    return null;
  }
  
  const legalAreaId = slugToIdMap[record.legalAreaSlug];
  if (!legalAreaId) {
    console.warn(`No ID found for slug: ${record.legalAreaSlug}`);
    return null;
  }
  
  // Create new record with legalAreaId instead of legalAreaSlug
  const { legalAreaSlug, ...rest } = record;
  return {
    ...rest,
    legalAreaId: legalAreaId
  };
}

// Function to process a table and create chunk files
function processTable(tableName, chunkSize = 10) {
  console.log(`\n📋 Processing ${tableName}...`);
  
  const inputPath = path.join(outputDir, `${tableName}.json`);
  
  if (!fs.existsSync(inputPath)) {
    console.log(`   ⚠️  File not found: ${inputPath}`);
    return { success: false, chunks: 0, records: 0, validRecords: 0 };
  }
  
  try {
    // Read the input data
    const rawData = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
    console.log(`   📊 Found ${rawData.length} records`);
    
    // Transform records (replace slug with ID)
    const transformedRecords = rawData
      .map(transformRecord)
      .filter(record => record !== null);
    
    console.log(`   ✅ ${transformedRecords.length} valid records (${rawData.length - transformedRecords.length} skipped due to missing references)`);
    
    if (transformedRecords.length === 0) {
      console.log(`   ⚠️  No valid records to process`);
      return { success: false, chunks: 0, records: rawData.length, validRecords: 0 };
    }
    
    // Create chunks
    const chunks = createChunks(transformedRecords, chunkSize);
    console.log(`   📦 Created ${chunks.length} chunks (max ${chunkSize} records each)`);
    
    // Write chunk files
    let chunkCount = 0;
    chunks.forEach((chunk, index) => {
      const chunkFilename = `${tableName}_chunk${index + 1}.json`;
      const chunkPath = path.join(chunksDir, chunkFilename);
      
      fs.writeFileSync(chunkPath, JSON.stringify(chunk, null, 2));
      chunkCount++;
      console.log(`   💾 ${chunkFilename}: ${chunk.length} records`);
    });
    
    return { 
      success: true, 
      chunks: chunkCount, 
      records: rawData.length, 
      validRecords: transformedRecords.length 
    };
    
  } catch (error) {
    console.error(`   ❌ Error processing ${tableName}:`, error.message);
    return { success: false, chunks: 0, records: 0, validRecords: 0 };
  }
}

// Function to handle legalAreaRelations (different structure)
function processLegalAreaRelations() {
  console.log(`\n📋 Processing legalAreaRelations...`);
  
  const inputPath = path.join(outputDir, 'legalAreaRelations.json');
  
  if (!fs.existsSync(inputPath)) {
    console.log(`   ⚠️  File not found: ${inputPath}`);
    return { success: false, chunks: 0, records: 0, validRecords: 0 };
  }
  
  try {
    // Read the input data
    const rawData = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
    console.log(`   📊 Found ${rawData.length} relationship records`);
    
    // Transform records (replace fromSlug and toSlug with IDs)
    const transformedRecords = rawData
      .map(record => {
        const fromAreaId = slugToIdMap[record.fromSlug];
        const toAreaId = slugToIdMap[record.toSlug];
        
        if (!fromAreaId || !toAreaId) {
          console.warn(`Missing ID for relation: ${record.fromSlug} -> ${record.toSlug}`);
          return null;
        }
        
        return {
          fromAreaId: fromAreaId,
          toAreaId: toAreaId,
          relationType: record.relationType || "related"
        };
      })
      .filter(record => record !== null);
    
    console.log(`   ✅ ${transformedRecords.length} valid relationships (${rawData.length - transformedRecords.length} skipped due to missing references)`);
    
    if (transformedRecords.length === 0) {
      console.log(`   ⚠️  No valid relationships to process`);
      return { success: false, chunks: 0, records: rawData.length, validRecords: 0 };
    }
    
    // Create chunks (smaller for relations)
    const chunks = createChunks(transformedRecords, 15);
    console.log(`   📦 Created ${chunks.length} chunks (max 15 records each)`);
    
    // Write chunk files
    let chunkCount = 0;
    chunks.forEach((chunk, index) => {
      const chunkFilename = `legalAreaRelations_chunk${index + 1}.json`;
      const chunkPath = path.join(chunksDir, chunkFilename);
      
      fs.writeFileSync(chunkPath, JSON.stringify(chunk, null, 2));
      chunkCount++;
      console.log(`   💾 ${chunkFilename}: ${chunk.length} records`);
    });
    
    return { 
      success: true, 
      chunks: chunkCount, 
      records: rawData.length, 
      validRecords: transformedRecords.length 
    };
    
  } catch (error) {
    console.error(`   ❌ Error processing legalAreaRelations:`, error.message);
    return { success: false, chunks: 0, records: 0, validRecords: 0 };
  }
}

// Main execution
function main() {
  console.log('🚀 Creating import chunks from table data...\n');
  
  // Create chunks directory
  if (!fs.existsSync(chunksDir)) {
    fs.mkdirSync(chunksDir, { recursive: true });
  }
  
  console.log(`📂 Output directory: ${chunksDir}\n`);
  
  // Tables to process with their chunk sizes
  const tables = [
    { name: 'keyConsiderations', chunkSize: 8 },
    { name: 'legalReferences', chunkSize: 6 },
    { name: 'commonScenarios', chunkSize: 10 },
    { name: 'selfHelpResources', chunkSize: 8 },
    { name: 'decisionNodes', chunkSize: 6 }
  ];
  
  const results = [];
  
  // Process each table
  for (const table of tables) {
    const result = processTable(table.name, table.chunkSize);
    results.push({ table: table.name, ...result });
  }
  
  // Process relations separately
  const relationsResult = processLegalAreaRelations();
  results.push({ table: 'legalAreaRelations', ...relationsResult });
  
  // Summary
  console.log('\n' + '='.repeat(70));
  console.log('📊 CHUNK CREATION SUMMARY:');
  console.log('='.repeat(70));
  
  let totalChunks = 0;
  let totalValidRecords = 0;
  let successfulTables = 0;
  
  for (const result of results) {
    const status = result.success ? '✅' : '❌';
    const validPercent = result.records > 0 ? Math.round((result.validRecords / result.records) * 100) : 0;
    console.log(`${status} ${result.table}: ${result.chunks} chunks, ${result.validRecords}/${result.records} valid records (${validPercent}%)`);
    
    if (result.success) {
      totalChunks += result.chunks;
      totalValidRecords += result.validRecords;
      successfulTables++;
    }
  }
  
  console.log('\n' + '='.repeat(70));
  console.log(`🎯 TOTAL: ${totalChunks} chunk files created`);
  console.log(`📝 ${totalValidRecords} records ready for import`);
  console.log(`✅ ${successfulTables}/${results.length} tables processed successfully`);
  console.log('\nNext steps:');
  console.log(`1. Review the files in: ${chunksDir}`);
  console.log(`2. Import each chunk using: npx convex import --table <tableName> <chunkFile>`);
  console.log(`3. Check the import guide for detailed instructions`);
}

// Run the script
main();