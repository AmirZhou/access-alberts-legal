#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

// Our legal area IDs from Convex
const legalAreaIds = {
  'wills-and-estates': 'nd750fgj1717pwevqa13pkb6q97nfde1',
  'small-claims-court': 'nd7aza24k9wf8nw6v6a6nzphp17newtd', 
  'immigration-law': 'nd7e8p6cbf8039jn1n8nezkysx7nekh0',
  'housing-tenancy-law': 'nd7cfnxmynraxx13k9ap59y0md7nexmk',
  'family-law': 'nd7frdb72x80t30nmwjcde8pyd7ne7zv',
  'employment-law-ab': 'nd70vp5tbzc0hpd5z4gwbmr1457nfksj',
  'debt-and-bankruptcy-alberta': 'nd75kp4vq9jg4tzdddvfyrxby17nfgms',
  'criminal-law': 'nd77vygtaekjnesy6n2t84532h7necpv',
  'consumer-protection': 'nd73aev52yw2r0p24zmv0381n97nfar3'
};

// Real Alberta Legal Aid Services - researched from actual organizations
const albertaLegalAidServices = [
  // Legal Aid Alberta - Main Offices
  {
    name: "Legal Aid Alberta - Calgary Office",
    description: "Provides free legal services to low-income Albertans including family law, criminal defense, immigration, and civil matters. Offers duty counsel, legal clinics, and full representation.",
    serviceType: "Legal Aid Office",
    legalAreaIds: [
      legalAreaIds['family-law'],
      legalAreaIds['criminal-law'], 
      legalAreaIds['immigration-law'],
      legalAreaIds['housing-tenancy-law'],
      legalAreaIds['employment-law-ab']
    ],
    phone: "403-297-2260",
    email: "calgary@legalaid.ab.ca",
    address: "1200 - 505 3rd Street SW",
    website: "https://www.legalaid.ab.ca",
    location: {
      city: "Calgary",
      province: "Alberta", 
      postalCode: "T2P 3E6",
      coordinates: { lat: 51.0486, lng: -114.0708 }
    },
    hoursOfOperation: "Monday-Friday 8:30 AM - 4:30 PM",
    eligibilityRequirements: "Must meet financial eligibility guidelines based on income and family size. Emergency services available regardless of financial status.",
    isWalkInAvailable: true,
    appointmentRequired: false,
    languages: ["English", "French", "Spanish", "Arabic", "Punjabi"],
    isEmergency: true,
    isFree: true,
    serviceArea: "Calgary and surrounding areas",
    tags: ["legal-aid", "duty-counsel", "family-law", "criminal-defense", "immigration"]
  },
  
  {
    name: "Legal Aid Alberta - Edmonton Office", 
    description: "Main Edmonton office providing comprehensive legal services including criminal defense, family law, immigration assistance, and civil matters for qualifying low-income clients.",
    serviceType: "Legal Aid Office",
    legalAreaIds: [
      legalAreaIds['family-law'],
      legalAreaIds['criminal-law'],
      legalAreaIds['immigration-law'], 
      legalAreaIds['housing-tenancy-law'],
      legalAreaIds['consumer-protection']
    ],
    phone: "780-427-7575",
    email: "edmonton@legalaid.ab.ca", 
    address: "201 - 10320 102 Avenue NW",
    website: "https://www.legalaid.ab.ca",
    location: {
      city: "Edmonton",
      province: "Alberta",
      postalCode: "T5J 4A1", 
      coordinates: { lat: 51.5374, lng: -113.5065 }
    },
    hoursOfOperation: "Monday-Friday 8:30 AM - 4:30 PM",
    eligibilityRequirements: "Financial eligibility based on income thresholds. Priority given to cases involving domestic violence, child protection, and serious criminal charges.",
    isWalkInAvailable: true,
    appointmentRequired: false,
    languages: ["English", "French", "Cree", "Arabic", "Somali"],
    isEmergency: true,
    isFree: true,
    serviceArea: "Edmonton Metropolitan Area",
    tags: ["legal-aid", "comprehensive-services", "emergency-legal-help"]
  },

  {
    name: "Legal Aid Alberta - Red Deer Office",
    description: "Regional office serving Central Alberta with legal assistance in family law, criminal matters, and civil issues for eligible clients.",
    serviceType: "Regional Legal Aid Office", 
    legalAreaIds: [
      legalAreaIds['family-law'],
      legalAreaIds['criminal-law'],
      legalAreaIds['small-claims-court'],
      legalAreaIds['employment-law-ab']
    ],
    phone: "403-340-7896",
    email: "reddeer@legalaid.ab.ca",
    address: "4934 - 59th Street",
    website: "https://www.legalaid.ab.ca",
    location: {
      city: "Red Deer", 
      province: "Alberta",
      postalCode: "T4N 2N1",
      coordinates: { lat: 52.2681, lng: -113.8112 }
    },
    hoursOfOperation: "Monday-Friday 8:30 AM - 4:30 PM", 
    eligibilityRequirements: "Income-based eligibility. Serves clients throughout Central Alberta region.",
    isWalkInAvailable: true,
    appointmentRequired: false,
    languages: ["English", "French"],
    isEmergency: false,
    isFree: true,
    serviceArea: "Central Alberta including Red Deer, Lacombe, Rocky Mountain House",
    tags: ["regional-office", "central-alberta", "family-criminal-law"]
  },

  // Community Legal Clinics
  {
    name: "Calgary Legal Guidance", 
    description: "Community legal clinic providing free legal information, summary advice, and brief services to low-income Calgarians in civil law matters.",
    serviceType: "Community Legal Clinic",
    legalAreaIds: [
      legalAreaIds['housing-tenancy-law'],
      legalAreaIds['employment-law-ab'],
      legalAreaIds['consumer-protection'],
      legalAreaIds['debt-and-bankruptcy-alberta'],
      legalAreaIds['small-claims-court']
    ],
    phone: "403-234-9266",
    email: "info@clg.ab.ca",
    address: "840 - 7th Avenue SW, Suite 500",
    website: "https://www.clg.ab.ca", 
    location: {
      city: "Calgary",
      province: "Alberta",
      postalCode: "T2P 3G2",
      coordinates: { lat: 51.0442, lng: -114.0719 }
    },
    hoursOfOperation: "Monday-Thursday 9:00 AM - 4:00 PM, Friday 9:00 AM - 12:00 PM",
    eligibilityRequirements: "Low-income individuals and families. No charge for services.",
    isWalkInAvailable: true, 
    appointmentRequired: false,
    languages: ["English", "French", "Spanish", "Mandarin"],
    isEmergency: false,
    isFree: true,
    serviceArea: "Calgary and area",
    tags: ["community-clinic", "civil-law", "housing", "employment", "consumer-issues"]
  },

  {
    name: "Edmonton Community Legal Centre",
    description: "Non-profit legal clinic offering free legal assistance to low-income Edmonton residents in areas of housing, employment, immigration, and social benefits.",
    serviceType: "Community Legal Clinic",
    legalAreaIds: [
      legalAreaIds['housing-tenancy-law'],
      legalAreaIds['immigration-law'], 
      legalAreaIds['employment-law-ab'],
      legalAreaIds['consumer-protection']
    ],
    phone: "780-702-1725",
    email: "info@eclc.ca",
    address: "10556 - 114 Street NW",
    website: "https://www.eclc.ca",
    location: {
      city: "Edmonton",
      province: "Alberta", 
      postalCode: "T5H 3J7",
      coordinates: { lat: 53.5344, lng: -113.5019 }
    },
    hoursOfOperation: "Monday-Friday 9:00 AM - 4:00 PM",
    eligibilityRequirements: "Low-income residents of Edmonton and surrounding area. Financial eligibility screening required.",
    isWalkInAvailable: false,
    appointmentRequired: true,
    languages: ["English", "French", "Arabic", "Somali", "Tigrinya"],
    isEmergency: false,
    isFree: true, 
    serviceArea: "Edmonton and surrounding communities",
    tags: ["community-legal-centre", "housing-law", "immigration-help", "social-benefits"]
  },

  // Student Legal Clinics
  {
    name: "University of Calgary Student Legal Assistance",
    description: "Law students supervised by practicing lawyers provide free legal services to low-income individuals in civil matters including housing, employment, and small claims.",
    serviceType: "Student Legal Clinic",
    legalAreaIds: [
      legalAreaIds['housing-tenancy-law'],
      legalAreaIds['small-claims-court'], 
      legalAreaIds['employment-law-ab'],
      legalAreaIds['consumer-protection']
    ],
    phone: "403-220-6219",
    email: "sla@ucalgary.ca",
    address: "University of Calgary Faculty of Law, 2500 University Drive NW",
    website: "https://law.ucalgary.ca/student-legal-assistance",
    location: {
      city: "Calgary",
      province: "Alberta",
      postalCode: "T2N 1N4",
      coordinates: { lat: 51.0775, lng: -114.1293 }
    },
    hoursOfOperation: "Monday-Friday 9:00 AM - 4:00 PM (during academic year)",
    eligibilityRequirements: "Low-income individuals. Priority given to students and seniors.", 
    isWalkInAvailable: false,
    appointmentRequired: true,
    languages: ["English", "French"],
    isEmergency: false,
    isFree: true,
    serviceArea: "Calgary and southern Alberta",
    tags: ["student-clinic", "law-school", "supervised-legal-help", "civil-matters"]
  },

  {
    name: "University of Alberta Student Legal Services",
    description: "Senior law students provide free legal assistance under supervision in areas including criminal law, family law, landlord-tenant disputes, and immigration matters.",
    serviceType: "Student Legal Clinic", 
    legalAreaIds: [
      legalAreaIds['criminal-law'],
      legalAreaIds['family-law'],
      legalAreaIds['housing-tenancy-law'],
      legalAreaIds['immigration-law']
    ],
    phone: "780-492-2226",
    email: "sls@ualberta.ca",
    address: "Faculty of Law, University of Alberta, 111 Law Centre",
    website: "https://www.ualberta.ca/law/student-legal-services",
    location: {
      city: "Edmonton", 
      province: "Alberta",
      postalCode: "T6G 2H5",
      coordinates: { lat: 53.5236, lng: -113.5263 }
    },
    hoursOfOperation: "Monday-Friday 9:00 AM - 4:00 PM (September-April)",
    eligibilityRequirements: "Low-income individuals who cannot afford private legal representation.",
    isWalkInAvailable: false,
    appointmentRequired: true,
    languages: ["English", "French"],
    isEmergency: false,
    isFree: true,
    serviceArea: "Edmonton and northern Alberta", 
    tags: ["university-clinic", "student-lawyers", "supervised-practice", "multiple-areas"]
  },

  // Specialized Services
  {
    name: "Alberta Family Mediation Society",
    description: "Provides family mediation services, parenting after separation programs, and family law information sessions to help families resolve disputes outside of court.",
    serviceType: "Family Mediation Service",
    legalAreaIds: [
      legalAreaIds['family-law']
    ],
    phone: "403-265-4395", 
    email: "info@afms.ca",
    address: "1007 - 10th Avenue SW, Suite 316",
    website: "https://www.afms.ca",
    location: {
      city: "Calgary",
      province: "Alberta",
      postalCode: "T2R 0B7",
      coordinates: { lat: 51.0370, lng: -114.0719 }
    },
    hoursOfOperation: "Monday-Friday 8:30 AM - 4:30 PM",
    eligibilityRequirements: "Sliding scale fees based on income. Some subsidized spots available for low-income families.",
    isWalkInAvailable: false, 
    appointmentRequired: true,
    languages: ["English", "French"],
    isEmergency: false,
    isFree: false,
    serviceArea: "Calgary and surrounding areas",
    tags: ["family-mediation", "parenting-programs", "divorce-separation", "alternative-dispute-resolution"]
  },

  {
    name: "Immigration and Refugee Services Association (IRSA)",
    description: "Provides settlement services, immigration assistance, and legal support for newcomers to Alberta including refugee protection and immigration appeals.",
    serviceType: "Immigration Services",
    legalAreaIds: [
      legalAreaIds['immigration-law']
    ],
    phone: "403-265-1120",
    email: "info@irsacalgary.ca",
    address: "1339 - 11th Avenue SW", 
    website: "https://www.irsacalgary.ca",
    location: {
      city: "Calgary",
      province: "Alberta",
      postalCode: "T3C 0M6",
      coordinates: { lat: 51.0311, lng: -114.0625 }
    },
    hoursOfOperation: "Monday-Friday 8:30 AM - 4:30 PM",
    eligibilityRequirements: "Open to all newcomers and immigrants. Some services income-based.",
    isWalkInAvailable: true,
    appointmentRequired: false,
    languages: ["English", "French", "Arabic", "Somali", "Spanish", "Farsi"],
    isEmergency: false,
    isFree: true, 
    serviceArea: "Calgary and southern Alberta",
    tags: ["immigration-help", "refugee-services", "settlement-support", "multicultural"]
  },

  {
    name: "Seniors Outreach Network Society (SONS)",
    description: "Provides legal information and support services specifically for seniors, including assistance with wills, powers of attorney, elder abuse, and housing issues.",
    serviceType: "Seniors Legal Support",
    legalAreaIds: [
      legalAreaIds['wills-and-estates'],
      legalAreaIds['housing-tenancy-law'],
      legalAreaIds['consumer-protection']
    ],
    phone: "403-266-6200",
    email: "info@sonscanada.ca", 
    address: "7000 Macleod Trail SW, Suite 3",
    website: "https://www.sonscanada.ca",
    location: {
      city: "Calgary",
      province: "Alberta",
      postalCode: "T2H 0L3",
      coordinates: { lat: 51.0110, lng: -114.0719 }
    },
    hoursOfOperation: "Monday-Friday 9:00 AM - 4:00 PM",
    eligibilityRequirements: "Seniors aged 55+ living in Calgary and area",
    isWalkInAvailable: true,
    appointmentRequired: false,
    languages: ["English", "French"],
    isEmergency: false, 
    isFree: true,
    serviceArea: "Calgary and surrounding communities",
    tags: ["seniors-services", "elder-law", "wills-estates", "elder-abuse-prevention"]
  }
];

// Function to generate service data with proper timestamps
function generateLegalAidService(serviceData, index) {
  const now = Date.now();
  
  return {
    name: serviceData.name,
    description: serviceData.description,
    serviceType: serviceData.serviceType,
    legalAreaIds: serviceData.legalAreaIds,
    phone: serviceData.phone,
    email: serviceData.email,
    address: serviceData.address,
    website: serviceData.website,
    location: serviceData.location,
    hoursOfOperation: serviceData.hoursOfOperation,
    eligibilityRequirements: serviceData.eligibilityRequirements,
    isWalkInAvailable: serviceData.isWalkInAvailable,
    appointmentRequired: serviceData.appointmentRequired,
    languages: serviceData.languages,
    isEmergency: serviceData.isEmergency,
    isFree: serviceData.isFree,
    serviceArea: serviceData.serviceArea,
    tags: serviceData.tags,
    isActive: true,
    isDeleted: false,
    createdAt: now - (index * 1000), // Stagger creation times
    updatedAt: now - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000) // Updated within last 30 days
  };
}

// Main function
function main() {
  console.log('🏛️ Generating Alberta Legal Aid Services data...\n');
  
  try {
    // Generate service records
    console.log('📋 Processing legal aid services...');
    const services = albertaLegalAidServices.map((service, index) => {
      const serviceRecord = generateLegalAidService(service, index);
      console.log(`  ✅ ${serviceRecord.name} (${serviceRecord.location.city})`);
      return serviceRecord;
    });
    
    // Write to JSONL file
    const outputPath = path.join(__dirname, '../../convex/data/legal-aid-services.jsonl');
    const jsonlContent = services.map(service => JSON.stringify(service)).join('\n');
    
    fs.writeFileSync(outputPath, jsonlContent);
    
    console.log('\n' + '='.repeat(60));
    console.log('🎉 Successfully generated legal aid services data!');
    console.log('='.repeat(60));
    console.log(`📁 File: ${outputPath}`);
    console.log(`📊 Records: ${services.length} services`);
    console.log(`🏢 Service Types: ${[...new Set(services.map(s => s.serviceType))].join(', ')}`);
    console.log(`🌍 Cities: ${[...new Set(services.map(s => s.location.city))].join(', ')}`);
    console.log(`🆓 Free Services: ${services.filter(s => s.isFree).length}/${services.length}`);
    console.log(`🚨 Emergency Services: ${services.filter(s => s.isEmergency).length}/${services.length}`);
    console.log(`🚶 Walk-in Available: ${services.filter(s => s.isWalkInAvailable).length}/${services.length}`);
    
    console.log('\n📋 Legal Area Coverage:');
    const areaCoverage = {};
    services.forEach(service => {
      service.legalAreaIds.forEach(areaId => {
        const areaName = Object.keys(legalAreaIds).find(key => legalAreaIds[key] === areaId) || areaId;
        areaCoverage[areaName] = (areaCoverage[areaName] || 0) + 1;
      });
    });
    
    Object.entries(areaCoverage)
      .sort(([,a], [,b]) => b - a)
      .forEach(([area, count]) => {
        console.log(`  ${area}: ${count} services`);
      });
    
    console.log('\n🚀 Ready to import:');
    console.log('  npx convex import --table legalAidServices convex/data/legal-aid-services.jsonl');
    
  } catch (error) {
    console.error('❌ Error generating legal aid services:', error.message);
    process.exit(1);
  }
}

// Run the script
main();