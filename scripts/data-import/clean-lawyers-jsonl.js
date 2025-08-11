#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

// Function to clean null values from an object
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

// Main function
function main() {
  const inputPath = path.join(__dirname, '../../convex/data/lawyers.jsonl');
  
  if (!fs.existsSync(inputPath)) {
    console.error('❌ lawyers.jsonl file not found');
    process.exit(1);
  }
  
  console.log('🧹 Cleaning null values from lawyers.jsonl...');
  
  try {
    // Read JSONL file line by line
    const content = fs.readFileSync(inputPath, 'utf8');
    const lines = content.trim().split('\n');
    
    console.log(`📊 Processing ${lines.length} lawyer records...`);
    
    // Process each line
    const cleanedLines = lines.map((line, index) => {
      try {
        const lawyer = JSON.parse(line);
        const cleanedLawyer = cleanNullValues(lawyer);
        return JSON.stringify(cleanedLawyer);
      } catch (error) {
        console.error(`❌ Error processing line ${index + 1}:`, error.message);
        return line; // Return original line if parsing fails
      }
    });
    
    // Write cleaned content back
    fs.writeFileSync(inputPath, cleanedLines.join('\n'));
    
    console.log('✅ Successfully cleaned lawyers.jsonl');
    console.log('🚀 Ready to import with: npx convex import --table lawyers convex/data/lawyers.jsonl');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

// Run the script
main();