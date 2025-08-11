#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);

async function runImport() {
  console.log('📦 Starting Convex data import process...\n');
  
  const outputDir = path.join(__dirname, '../../convex/data/output');
  
  // Step 1: Import main legalAreaDetails table
  console.log('1️⃣ Importing legalAreaDetails...');
  try {
    const { stdout, stderr } = await execPromise(`npx convex import --table legalAreaDetails ${outputDir}/legalAreaDetails.json`);
    console.log(stdout);
    if (stderr) console.error(stderr);
    console.log('✅ legalAreaDetails imported successfully\n');
  } catch (error) {
    console.error('❌ Failed to import legalAreaDetails:', error.message);
    console.log('Please fix the error and try again.');
    process.exit(1);
  }
  
  // Wait a bit for the import to complete
  console.log('⏳ Waiting for import to complete...');
  await new Promise(resolve => setTimeout(resolve, 5000));
  
  // Step 2: Import child tables using mutations
  console.log('\n2️⃣ Importing child tables using mutations...\n');
  
  const childTables = [
    'keyConsiderations',
    'legalReferences', 
    'commonScenarios',
    'selfHelpResources',
    'decisionNodes',
    'legalAreaRelations'
  ];
  
  for (const table of childTables) {
    console.log(`Importing ${table}...`);
    
    try {
      const dataPath = path.join(outputDir, `${table}.json`);
      const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
      
      // The mutation function name follows the pattern: import{TableName}
      const mutationName = `importChildTables:import${table.charAt(0).toUpperCase() + table.slice(1)}`;
      
      // Run the mutation
      const { stdout, stderr } = await execPromise(`npx convex run ${mutationName} '{"data": ${JSON.stringify(data)}}'`);
      console.log(stdout);
      if (stderr) console.error(stderr);
      console.log(`✅ ${table} imported\n`);
      
    } catch (error) {
      console.error(`❌ Failed to import ${table}:`, error.message);
      // Continue with other tables even if one fails
    }
  }
  
  console.log('🎉 Import process complete!');
  console.log('\nNote: Some child table imports may have failed if:');
  console.log('- The referenced legal areas don\'t exist (check for slug mismatches)');
  console.log('- The mutation hasn\'t been deployed yet (run npx convex dev)');
}

// Run the import
runImport().catch(console.error);