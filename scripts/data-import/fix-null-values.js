#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const glob = require('glob');

// Directory with chunk files
const chunksDir = path.join(__dirname, '../../convex/data/import-chunks');

// Function to clean null values from an object (convert null to undefined, which gets removed in JSON)
function cleanNullValues(obj) {
  if (obj === null) {
    return undefined;
  }
  
  if (Array.isArray(obj)) {
    return obj.map(cleanNullValues).filter(item => item !== undefined);
  }
  
  if (typeof obj === 'object' && obj !== null) {
    const cleaned = {};
    for (const [key, value] of Object.entries(obj)) {
      const cleanedValue = cleanNullValues(value);
      if (cleanedValue !== undefined) {
        cleaned[key] = cleanedValue;
      }
    }
    return cleaned;
  }
  
  return obj;
}

// Function to process a file
function processFile(filePath) {
  try {
    console.log(`Processing: ${path.basename(filePath)}`);
    
    const rawData = fs.readFileSync(filePath, 'utf8');
    const data = JSON.parse(rawData);
    
    // Clean null values
    const cleanedData = cleanNullValues(data);
    
    // Write back to file
    fs.writeFileSync(filePath, JSON.stringify(cleanedData, null, 2));
    
    console.log(`  ✅ Cleaned`);
    return true;
  } catch (error) {
    console.error(`  ❌ Error: ${error.message}`);
    return false;
  }
}

// Main function
function main() {
  console.log('🧹 Cleaning null values from chunk files...\n');
  
  // Find all JSON files in chunks directory
  const pattern = path.join(chunksDir, '*.json');
  const files = glob.sync(pattern);
  
  if (files.length === 0) {
    console.log('❌ No JSON files found in chunks directory');
    return;
  }
  
  console.log(`Found ${files.length} files to process:\n`);
  
  let successCount = 0;
  let failCount = 0;
  
  files.forEach(file => {
    if (processFile(file)) {
      successCount++;
    } else {
      failCount++;
    }
  });
  
  console.log('\n' + '='.repeat(50));
  console.log('🧹 Cleanup Summary:');
  console.log(`✅ Successfully cleaned: ${successCount} files`);
  if (failCount > 0) {
    console.log(`❌ Failed to clean: ${failCount} files`);
  }
  console.log('\nAll null values have been removed. Files are now ready for import!');
}

// Check if glob is available, if not provide fallback
try {
  require.resolve('glob');
} catch (e) {
  // Fallback implementation without glob
  const glob = {
    sync: (pattern) => {
      const dir = path.dirname(pattern);
      const ext = path.extname(pattern);
      return fs.readdirSync(dir)
        .filter(file => file.endsWith(ext))
        .map(file => path.join(dir, file));
    }
  };
  
  // Replace the require at the top
  module.exports = { glob };
}

// Run the script
main();