# Legal Area Data Import - Implementation Tasks

## Implementation Plan

Convert the legal area JSON data into a robust Convex database import system that validates, processes, and stores comprehensive legal information for the Alberta Legal app.

- [ ] 1. Update Convex schema for legal area data
  - Update convex/schema.ts with proper table definitions for legal areas
  - Add indexes for efficient querying (by_slug, by_legal_area, etc.)
  - Deploy schema changes to development environment
  - _Requirements: 1.1, 1.2_

- [ ] 2. Create data transformation script
  - [ ] 2.1 Build JSON to JSONL transformer
    - Create script to read JSON files from convex/data/law_details/
    - Transform nested JSON structure to flat table records
    - Generate separate JSONL files for each Convex table
    - _Requirements: 1.1, 1.3_

  - [ ] 2.2 Implement data validation and transformation
    - Convert ISO date strings to Unix timestamps
    - Add legalAreaSlug references to child records
    - Validate required fields and data types
    - Handle URL validation for legal references
    - _Requirements: 2.1, 2.2_

- [ ] 3. Set up Convex import process
  - [ ] 3.1 Create import scripts and commands
    - Write npm scripts for data transformation
    - Create shell scripts for Convex import commands
    - Set up proper import order (legalAreaDetails first, then related tables)
    - _Requirements: 1.3, 4.1_

  - [ ] 3.2 Implement import verification
    - Create queries to verify successful data import
    - Add data integrity checks (record counts, reference validation)
    - Build import summary reporting
    - _Requirements: 2.4, 4.4_

- [ ] 4. Create Convex queries for legal area data
  - [ ] 4.1 Implement basic query functions
    - Create query to get legal area by slug with all related data
    - Implement queries for filtering by urgency, complexity, tags
    - Add search functionality across legal area content
    - _Requirements: 1.4, 1.5_

  - [ ] 4.2 Build relationship queries
    - Create queries to get all data for a legal area (considerations, references, etc.)
    - Implement efficient joins using indexes
    - Add pagination for large result sets
    - _Requirements: 3.1, 3.2_

- [ ] 5. Test import process end-to-end
  - [ ] 5.1 Test data transformation
    - Verify all JSON files transform correctly to JSONL format
    - Check data integrity and field mappings
    - Validate timestamp conversions and reference fields
    - _Requirements: 2.1, 2.2_

  - [ ] 5.2 Test Convex import and queries
    - Import transformed data into development environment
    - Verify all tables populated correctly with proper relationships
    - Test query functions return expected data
    - _Requirements: 1.3, 4.4_

- [ ] 6. Set up production import procedures
  - [ ] 6.1 Create backup and rollback procedures
    - Document export process for creating backups before imports
    - Create rollback scripts using Convex backup/restore functionality
    - Test backup and restore procedures in development
    - _Requirements: 3.3, 4.2_

  - [ ] 6.2 Implement production deployment workflow
    - Create production import scripts with proper error handling
    - Document step-by-step production import procedures
    - Set up monitoring and verification for production imports
    - _Requirements: 3.5, 4.4_

- [ ] 7. Create update and maintenance procedures
  - Build process for updating existing legal area data
  - Create procedures for adding new legal areas
  - Implement data validation for ongoing content updates
  - Document content management workflow for legal professionals
  - _Requirements: 3.1, 3.4_

- [ ] 8. Documentation and training
  - Write comprehensive documentation for import procedures
  - Create troubleshooting guide for common import issues
  - Document query functions and their usage
  - Create training materials for content managers
  - _Requirements: 1.5, 2.5_