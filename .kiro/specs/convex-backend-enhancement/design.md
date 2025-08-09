# Design Document

## Overview

The Convex Backend Enhancement will build upon the existing schema and authentication system to provide comprehensive, realistic legal data for Alberta. The design focuses on populating existing tables with high-quality mock data and real Alberta legal information sourced from publicly available government documents. The enhancement will maintain backward compatibility while significantly improving data quality and coverage.

## Architecture

### Data Sources Strategy
```
Real Alberta Legal Data Sources:
├── Alberta.ca Government Website
│   ├── Legal Aid Alberta Information
│   ├── Court Locations and Contact Info
│   ├── Legal Forms and Procedures
│   └── Employment Standards Information
├── Alberta Law Libraries
│   ├── Statutes and Regulations
│   ├── Legal Guides and Resources
│   └── Self-Help Materials
└── Professional Legal Organizations
    ├── Law Society of Alberta (for lawyer specialties)
    ├── Legal Aid Alberta Office Locations
    └── Community Legal Clinics
```

### Enhanced Data Structure
The existing schema will be populated with:
- 50+ realistic legal resources across all categories
- 20+ lawyer profiles with Alberta-specific specialties
- 15+ Legal Aid Alberta and community legal services
- Real Alberta court locations and contact information
- Actual Alberta legal forms and government resources

## Components and Interfaces

### 1. Enhanced Legal Resources Data
**Purpose:** Provide comprehensive legal resources with real Alberta information

```typescript
interface EnhancedLegalResource {
  title: string;
  description: string;
  category: string;
  type: "resource" | "guide" | "form" | "service";
  url?: string;
  phone?: string;
  email?: string;
  address?: string;
  tags: string[];
  isEmergency: boolean;
  isFree: boolean;
  eligibilityRequirements?: string;
  hoursOfOperation?: string;
  languages?: string[];
  serviceArea?: string; // Calgary, Edmonton, Province-wide, etc.
  lastUpdated: number;
  createdAt: number;
}
```

### 2. Realistic Lawyer Profiles
**Purpose:** Provide believable lawyer data with Alberta-specific information

```typescript
interface AlbertaLawyer {
  name: string;
  firm?: string;
  specialties: string[]; // Alberta-specific legal areas
  phone: string;
  email?: string;
  address?: string;
  website?: string;
  rating?: number;
  reviewCount?: number;
  acceptsLegalAid: boolean;
  languages: string[];
  yearsOfExperience?: number;
  lawSocietyNumber?: string; // Realistic but fictional
  education?: string[];
  certifications?: string[];
  serviceAreas: string[]; // Geographic areas served
  consultationFee?: number;
  createdAt: number;
}
```

### 3. Legal Aid Alberta Services
**Purpose:** Provide accurate Legal Aid Alberta information

```typescript
interface LegalAidService {
  name: string;
  description: string;
  serviceType: "clinic" | "program" | "hotline" | "office";
  phone: string;
  email?: string;
  address?: string;
  website?: string;
  hoursOfOperation?: string;
  eligibilityRequirements?: string;
  areasOfLaw: string[];
  isWalkInAvailable: boolean;
  appointmentRequired: boolean;
  languages: string[];
  serviceArea: string;
  applicationProcess?: string;
  documentsRequired?: string[];
  createdAt: number;
}
```

### 4. Alberta Legal Categories
**Purpose:** Organize legal information by Alberta-specific legal areas

```typescript
interface AlbertaLegalCategory {
  name: string;
  description: string;
  icon: string;
  color: string;
  isEmergency: boolean;
  albertaSpecificInfo?: string;
  commonIssues: string[];
  relatedStatutes?: string[];
  governmentResources?: string[];
  createdAt: number;
}
```

## Data Models

### Legal Resources Data Structure
```typescript
const albertaLegalResources = [
  // Emergency Services
  {
    title: "Family Violence Info Line",
    description: "24/7 confidential support and information for anyone affected by family violence",
    category: "Emergency Legal Help",
    type: "service",
    phone: "310-1818",
    tags: ["family violence", "emergency", "24/7", "confidential"],
    isEmergency: true,
    isFree: true,
    languages: ["English", "French", "Cree", "Arabic", "Mandarin"],
    serviceArea: "Province-wide"
  },
  
  // Legal Aid Alberta Offices
  {
    title: "Legal Aid Alberta - Calgary Office",
    description: "Free legal services for qualifying low-income individuals and families",
    category: "Legal Aid Services",
    type: "service",
    phone: "403-297-2260",
    email: "calgary@legalaid.ab.ca",
    address: "1019 7th Avenue SW, Calgary, AB T2P 1A8",
    url: "https://www.legalaid.ab.ca",
    hoursOfOperation: "Monday-Friday 8:30 AM - 4:30 PM",
    eligibilityRequirements: "Must meet financial eligibility guidelines",
    languages: ["English", "French", "Spanish", "Mandarin", "Arabic"],
    serviceArea: "Calgary and surrounding areas"
  },
  
  // Real Alberta Government Resources
  {
    title: "Alberta Employment Standards",
    description: "Information about workplace rights, minimum wage, overtime, and employment standards",
    category: "Employment Law",
    type: "resource",
    phone: "780-427-3731",
    email: "employmentstandards@gov.ab.ca",
    url: "https://www.alberta.ca/employment-standards.aspx",
    address: "Various locations across Alberta",
    tags: ["employment", "workplace rights", "minimum wage", "overtime"],
    isEmergency: false,
    isFree: true,
    serviceArea: "Province-wide"
  }
];
```

### Lawyer Profiles Data Structure
```typescript
const albertaLawyers = [
  {
    name: "Sarah Mitchell",
    firm: "Mitchell Family Law",
    specialties: ["Family Law", "Divorce", "Child Custody", "Spousal Support"],
    phone: "403-555-0123",
    email: "sarah@mitchellfamilylaw.ca",
    address: "1234 17th Avenue SW, Calgary, AB T2T 1S5",
    website: "https://www.mitchellfamilylaw.ca",
    rating: 4.8,
    reviewCount: 67,
    acceptsLegalAid: true,
    languages: ["English", "French"],
    yearsOfExperience: 15,
    education: ["University of Calgary Faculty of Law", "University of Alberta BA"],
    serviceAreas: ["Calgary", "Cochrane", "Airdrie"],
    consultationFee: 300
  },
  
  {
    name: "David Chen",
    firm: "Chen & Associates Criminal Defence",
    specialties: ["Criminal Law", "DUI Defence", "Drug Offences", "Assault"],
    phone: "780-555-0456",
    email: "david@chendefence.ca",
    address: "10123 100th Street, Edmonton, AB T5J 0P3",
    rating: 4.6,
    reviewCount: 89,
    acceptsLegalAid: true,
    languages: ["English", "Mandarin", "Cantonese"],
    yearsOfExperience: 12,
    education: ["University of Alberta Faculty of Law"],
    serviceAreas: ["Edmonton", "St. Albert", "Sherwood Park"]
  }
];
```

## Error Handling

### Data Validation
- Validate all phone numbers follow Canadian format
- Ensure email addresses are properly formatted
- Validate Alberta postal codes
- Check that required fields are present

### Query Error Handling
- Handle empty result sets gracefully
- Provide meaningful error messages for failed queries
- Implement retry logic for database operations
- Log errors for debugging and monitoring

### Data Consistency
- Ensure category names match between resources and categories table
- Validate that lawyer specialties align with legal categories
- Check that service areas are valid Alberta locations
- Maintain referential integrity across related data

## Testing Strategy

### Data Quality Tests
- Verify all phone numbers are valid Canadian numbers
- Test that all URLs are accessible and valid
- Validate that addresses are real Alberta locations
- Ensure all required fields are populated

### Query Function Tests
- Test all query functions return expected data structures
- Verify filtering works correctly for all parameters
- Test search functionality across different fields
- Validate that pagination works for large result sets

### Integration Tests
- Test that seeded data integrates properly with existing schema
- Verify that user-related functions work with new data
- Test that frontend queries return expected results
- Validate that all data relationships are maintained

### Performance Tests
- Test query performance with full dataset
- Verify that database operations complete within acceptable time
- Test concurrent access to data
- Monitor memory usage during data operations

## Implementation Approach

### Phase 1: Data Collection and Preparation
1. Research and compile real Alberta legal resources
2. Create realistic lawyer profiles with Alberta-specific information
3. Gather accurate Legal Aid Alberta office information
4. Prepare comprehensive legal categories with Alberta context

### Phase 2: Enhanced Query Functions
1. Create comprehensive query functions for all data types
2. Implement search functionality across multiple fields
3. Add filtering capabilities for location, specialty, and service type
4. Optimize queries for performance

### Phase 3: Data Seeding and Management
1. Create enhanced seed functions for all data types
2. Implement data update and refresh capabilities
3. Add data validation and consistency checks
4. Create administrative functions for data management

### Phase 4: User Personalization Features
1. Enhance user favorites functionality
2. Implement search history tracking
3. Create recommendation engine based on user behavior
4. Add user preference management

## Technical Considerations

### Convex Database Indexing
The existing schema will be enhanced with additional indexes for optimal query performance:

```typescript
// Enhanced indexes for legalResources table
legalResources: defineTable({
  // ... existing fields
}).index("by_category", ["category"])
  .index("by_emergency", ["isEmergency"])
  .index("by_free", ["isFree"])
  .index("by_service_area", ["serviceArea"])
  .index("by_category_and_emergency", ["category", "isEmergency"])
  .index("by_type", ["type"])
  .index("by_tags", ["tags"]),

// Enhanced indexes for lawyers table  
lawyers: defineTable({
  // ... existing fields
}).index("by_specialty", ["specialties"])
  .index("by_legal_aid", ["acceptsLegalAid"])
  .index("by_service_area", ["serviceAreas"])
  .index("by_rating", ["rating"])
  .index("by_languages", ["languages"])
  .index("by_specialty_and_legal_aid", ["specialties", "acceptsLegalAid"]),

// Enhanced indexes for legalAidServices table
legalAidServices: defineTable({
  // ... existing fields  
}).index("by_service_type", ["serviceType"])
  .index("by_service_area", ["serviceArea"])
  .index("by_walk_in", ["isWalkInAvailable"])
  .index("by_areas_of_law", ["areasOfLaw"])
  .index("by_languages", ["languages"]),

// Enhanced indexes for categories table
categories: defineTable({
  // ... existing fields
}).index("by_emergency", ["isEmergency"])
  .index("by_name", ["name"])
```

### Data Sources and Accuracy
- Use only publicly available Alberta government resources
- Ensure all legal information is current and accurate
- Create realistic but fictional personal information for lawyers
- Maintain consistency with Alberta legal terminology

### Performance Optimization
- Utilize Convex's built-in indexing for frequently queried fields
- Implement efficient search algorithms using indexed fields
- Use compound indexes for complex filtering scenarios
- Consider query optimization patterns specific to Convex

### Scalability
- Design data structure to handle growth
- Implement efficient query patterns
- Consider future expansion to other provinces
- Plan for increased user load

### Privacy and Security
- Ensure no real personal information is used inappropriately
- Implement proper data access controls
- Follow privacy best practices for user data
- Secure sensitive information appropriately