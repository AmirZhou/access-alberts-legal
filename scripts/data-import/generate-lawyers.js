#!/usr/bin/env node
const fs = require('fs');
const https = require('https');
const path = require('path');

// Our legal area IDs from Convex
const legalAreaIds = [
  'nd750fgj1717pwevqa13pkb6q97nfde1', // wills-and-estates
  'nd7aza24k9wf8nw6v6a6nzphp17newtd', // small-claims-court
  'nd7e8p6cbf8039jn1n8nezkysx7nekh0', // immigration-law
  'nd7cfnxmynraxx13k9ap59y0md7nexmk', // housing-tenancy-law
  'nd7frdb72x80t30nmwjcde8pyd7ne7zv', // family-law
  'nd70vp5tbzc0hpd5z4gwbmr1457nfksj', // employment-law-ab
  'nd75kp4vq9jg4tzdddvfyrxby17nfgms', // debt-and-bankruptcy-alberta
  'nd77vygtaekjnesy6n2t84532h7necpv', // criminal-law
  'nd73aev52yw2r0p24zmv0381n97nfar3'  // consumer-protection
];

// Alberta cities for realistic locations
const albertaCities = [
  { city: 'Calgary', province: 'Alberta', coords: { lat: 51.0447, lng: -114.0719 } },
  { city: 'Edmonton', province: 'Alberta', coords: { lat: 53.5461, lng: -113.4938 } },
  { city: 'Red Deer', province: 'Alberta', coords: { lat: 52.2681, lng: -113.8112 } },
  { city: 'Lethbridge', province: 'Alberta', coords: { lat: 49.6956, lng: -112.8451 } },
  { city: 'Medicine Hat', province: 'Alberta', coords: { lat: 50.0400, lng: -110.6764 } },
  { city: 'Grande Prairie', province: 'Alberta', coords: { lat: 55.1708, lng: -118.8024 } },
  { city: 'Fort McMurray', province: 'Alberta', coords: { lat: 56.7267, lng: -111.3790 } },
  { city: 'Sherwood Park', province: 'Alberta', coords: { lat: 53.5162, lng: -113.3126 } }
];

// Legal firm names (realistic Alberta-based)
const firmNames = [
  'Jensen Shawa Solomon Duguid Hawkes LLP',
  'Brownlee LLP',
  'McLennan Ross LLP',
  'Bennett Jones LLP',
  'Dentons Canada LLP',
  'McCarthy Tétrault LLP',
  'Borden Ladner Gervais LLP',
  'DLA Piper (Canada) LLP',
  'Norton Rose Fulbright Canada LLP',
  'Duncan & Craig LLP',
  'Miller Thomson LLP',
  'Parlee McLaws LLP',
  'Burnet Duckworth & Palmer LLP',
  'Field LLP',
  'Bryan & Company LLP',
  'Ackroyd LLP',
  'Ogilvie LLP',
  'JSS Barristers',
  'Reynolds Mirth Richards & Farmer LLP',
  'Carbert Waite LLP'
];

// Specialization combinations (realistic for different lawyers)
const specializationPatterns = [
  ['nd7frdb72x80t30nmwjcde8pyd7ne7zv'], // Family law specialist
  ['nd77vygtaekjnesy6n2t84532h7necpv'], // Criminal law specialist
  ['nd7e8p6cbf8039jn1n8nezkysx7nekh0'], // Immigration specialist
  ['nd70vp5tbzc0hpd5z4gwbmr1457nfksj'], // Employment specialist
  ['nd750fgj1717pwevqa13pkb6q97nfde1'], // Wills & estates specialist
  ['nd7frdb72x80t30nmwjcde8pyd7ne7zv', 'nd750fgj1717pwevqa13pkb6q97nfde1'], // Family + estates
  ['nd77vygtaekjnesy6n2t84532h7necpv', 'nd7aza24k9wf8nw6v6a6nzphp17newtd'], // Criminal + small claims
  ['nd70vp5tbzc0hpd5z4gwbmr1457nfksj', 'nd7cfnxmynraxx13k9ap59y0md7nexmk'], // Employment + housing
  ['nd75kp4vq9jg4tzdddvfyrxby17nfgms', 'nd73aev52yw2r0p24zmv0381n97nfar3'], // Debt + consumer
  ['nd7e8p6cbf8039jn1n8nezkysx7nekh0', 'nd7frdb72x80t30nmwjcde8pyd7ne7zv'] // Immigration + family
];

// Helper functions
function randomChoice(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min, max) {
  return Math.random() * (max - min) + min;
}

function generatePhoneNumber() {
  const area = randomChoice(['403', '587', '825', '780']); // Alberta area codes
  const exchange = randomInt(200, 999);
  const number = randomInt(1000, 9999);
  return `${area}-${exchange}-${number}`;
}

function generatePostalCode() {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const digits = '0123456789';
  return `T${randomInt(0, 9)}${letters[randomInt(0, 25)]} ${randomInt(0, 9)}${letters[randomInt(0, 25)]}${randomInt(0, 9)}`;
}

// Function to fetch data from randomuser.me API
function fetchRandomUsers(count) {
  return new Promise((resolve, reject) => {
    const url = `https://randomuser.me/api/?results=${count}&inc=name,email,picture&nat=ca`;
    
    https.get(url, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve(json.results);
        } catch (error) {
          reject(error);
        }
      });
    }).on('error', (error) => {
      reject(error);
    });
  });
}

// Function to generate a lawyer record
function generateLawyer(userData, index) {
  const location = randomChoice(albertaCities);
  const specializations = randomChoice(specializationPatterns);
  const primarySpecialization = specializations[0];
  const firm = Math.random() > 0.3 ? randomChoice(firmNames) : null; // 70% have firms
  const acceptsLegalAid = Math.random() > 0.4; // 60% accept legal aid
  
  return {
    name: `${userData.name.first} ${userData.name.last}`,
    firm: firm,
    specializationAreaIds: specializations,
    primarySpecializationId: primarySpecialization,
    phone: generatePhoneNumber(),
    email: userData.email,
    address: firm ? `${randomInt(100, 9999)} ${randomChoice(['Main', 'Centre', '1st', '2nd', '3rd', '4th', '5th'])} St ${randomChoice(['SW', 'SE', 'NW', 'NE'])}` : undefined,
    website: firm && Math.random() > 0.5 ? `https://${firm.toLowerCase().replace(/[^a-z0-9]/g, '')}.com` : undefined,
    profileImage: {
      large: userData.picture.large,
      medium: userData.picture.medium,
      thumbnail: userData.picture.thumbnail
    },
    location: {
      city: location.city,
      province: location.province,
      postalCode: generatePostalCode(),
      coordinates: {
        lat: location.coords.lat + randomFloat(-0.1, 0.1), // Add some variance
        lng: location.coords.lng + randomFloat(-0.1, 0.1)
      }
    },
    rating: randomFloat(3.5, 5.0), // Most lawyers have decent ratings
    reviewCount: randomInt(5, 150),
    acceptsLegalAid: acceptsLegalAid,
    languages: Math.random() > 0.7 ? ['English', randomChoice(['French', 'Spanish', 'Mandarin', 'Arabic', 'Punjabi'])] : ['English'],
    yearsOfExperience: randomInt(2, 35),
    isActive: true,
    isVerified: Math.random() > 0.1, // 90% are verified
    createdAt: Date.now() - randomInt(0, 365 * 24 * 60 * 60 * 1000), // Created within last year
    updatedAt: Date.now() - randomInt(0, 30 * 24 * 60 * 60 * 1000) // Updated within last 30 days
  };
}

// Main function
async function generateLawyersData(count = 100) {
  console.log(`🔄 Generating ${count} lawyers with randomuser.me data...\n`);
  
  try {
    // Fetch random user data
    console.log('📡 Fetching user data from randomuser.me API...');
    const userData = await fetchRandomUsers(count);
    console.log(`✅ Received data for ${userData.length} users\n`);
    
    // Generate lawyer records
    console.log('👩‍💼 Generating lawyer profiles...');
    const lawyers = userData.map((user, index) => {
      const lawyer = generateLawyer(user, index);
      console.log(`  ✅ ${lawyer.name} - ${lawyer.firm || 'Solo Practice'} (${lawyer.location.city})`);
      return lawyer;
    });
    
    // Write to JSONL file
    const outputPath = path.join(__dirname, '../../convex/data/lawyers.jsonl');
    const jsonlContent = lawyers.map(lawyer => JSON.stringify(lawyer)).join('\n');
    
    fs.writeFileSync(outputPath, jsonlContent);
    
    console.log('\n' + '='.repeat(60));
    console.log('🎉 Successfully generated lawyers data!');
    console.log('='.repeat(60));
    console.log(`📁 File: ${outputPath}`);
    console.log(`📊 Records: ${lawyers.length} lawyers`);
    console.log(`🏢 Firms: ${lawyers.filter(l => l.firm).length} with firms, ${lawyers.filter(l => !l.firm).length} solo`);
    console.log(`💼 Legal Aid: ${lawyers.filter(l => l.acceptsLegalAid).length} accept legal aid`);
    console.log(`🌍 Cities: ${[...new Set(lawyers.map(l => l.location.city))].join(', ')}`);
    
    console.log('\n📋 Specialization distribution:');
    const specializationCounts = {};
    lawyers.forEach(lawyer => {
      const count = lawyer.specializationAreaIds.length;
      specializationCounts[count] = (specializationCounts[count] || 0) + 1;
    });
    
    Object.entries(specializationCounts).forEach(([count, num]) => {
      console.log(`  ${count} specialization${count > 1 ? 's' : ''}: ${num} lawyers`);
    });
    
    console.log('\n🚀 Ready to import:');
    console.log('  npx convex import --table lawyers convex/data/lawyers.jsonl');
    
  } catch (error) {
    console.error('❌ Error generating lawyers:', error.message);
    process.exit(1);
  }
}

// Run the script
const count = process.argv[2] ? parseInt(process.argv[2]) : 100;
if (count < 1 || count > 5000) {
  console.error('❌ Count must be between 1 and 5000');
  process.exit(1);
}
generateLawyersData(count);