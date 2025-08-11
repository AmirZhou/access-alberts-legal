#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);

async function importTable(tableName, mutationName) {
  const outputDir = path.join(__dirname, '../../convex/data/output');
  const dataPath = path.join(outputDir, `${tableName}.json`);
  
  console.log(`📝 Importing ${tableName}...`);
  
  try {
    // Read the data file
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    console.log(`   Found ${data.length} records to import`);
    
    // Create the argument object
    const args = JSON.stringify({ data: data });
    
    // Run the mutation - need to escape quotes properly for shell
    const command = `npx convex run ${mutationName} '${args}'`;
    
    const { stdout, stderr } = await execPromise(command);
    
    if (stdout) {
      const result = JSON.parse(stdout);
      console.log(`   ✅ Imported ${result.inserted} of ${result.total} records\n`);
    }
    if (stderr) console.error(stderr);
    
    return true;
  } catch (error) {
    console.error(`   ❌ Failed to import ${tableName}:`, error.message);
    return false;
  }
}

async function main() {
  console.log('🚀 Starting child table imports...\n');
  console.log('Note: This assumes legalAreaDetails has already been imported.\n');
  
  const tables = [
    { name: 'keyConsiderations', mutation: 'importChildTables:importKeyConsiderations' },
    { name: 'legalReferences', mutation: 'importChildTables:importLegalReferences' },
    { name: 'commonScenarios', mutation: 'importChildTables:importCommonScenarios' },
    { name: 'selfHelpResources', mutation: 'importChildTables:importSelfHelpResources' },
    { name: 'decisionNodes', mutation: 'importChildTables:importDecisionNodes' },
    { name: 'legalAreaRelations', mutation: 'importChildTables:importLegalAreaRelations' }
  ];
  
  let successCount = 0;
  let failCount = 0;
  
  for (const table of tables) {
    const success = await importTable(table.name, table.mutation);
    if (success) {
      successCount++;
    } else {
      failCount++;
    }
  }
  
  console.log('\n📊 Import Summary:');
  console.log(`   ✅ Successfully imported: ${successCount} tables`);
  if (failCount > 0) {
    console.log(`   ❌ Failed to import: ${failCount} tables`);
    console.log('\nSome imports may have failed due to:');
    console.log('- Missing parent records (check that all referenced slugs exist)');
    console.log('- Data validation errors');
    console.log('- You can check the Convex dashboard for more details');
  } else {
    console.log('\n🎉 All tables imported successfully!');
  }
}

// Run the import
main().catch(console.error);