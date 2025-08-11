# Legal Area Data Import - Design Document

## Overview

Transform legal area JSON files into Convex-compatible format and use Convex's native import functionality to populate database tables. Focus on proper schema definition and data transformation rather than building custom import infrastructure.

## Architecture

### System Components

```
JSON Files → Data Transformer → Convex Import → Database Tables
     ↓              ↓              ↓              ↓
law_details/   flattenData()   npx convex import   Populated Tables
```

### Data Flow

1. **Data Transformation**: Convert nested JSON structure to flat table records
2. **File Generation**: Create separate JSONL files for each Convex table
3. **Schema Validation**: Ensure data matches Convex schema definitions
4. **Native Import**: Use `npx convex import` for reliable data loading
5. **Verification**: Confirm successful import and data integrity

## Components and Interfaces

### Data Transformer Interface

```typescript
interface TransformResult {
  success: boolean;
  files: {
    legalAreaDetails: string;
    keyConsiderations: string;
    legalReferences: string;
    commonScenarios: string;
    selfHelpResources: string;
    decisionNodes: string;
  };
  summary: {
    sourceFiles: number;
    recordsGenerated: number;
    errors: TransformError[];
  };
}

interface TransformError {
  sourceFile: string;
  record?: string;
  field?: string;
  message: string;
  severity: 'warning' | 'error';
}
```

### Schema Definitions

```typescript
// Convex schema-compliant interfaces
interface ConvexLegalAreaDetail {
  slug: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  urgencyLevel: "low" | "medium" | "high" | "emergency";
  complexity: "simple" | "moderate" | "complex";
  estimatedReadTime: number;
  lastUpdated: number; // Unix timestamp
  reviewedBy: string;
  tags: string[];
  relatedAreas: string[];
  isActive: boolean;
  createdAt: number; // Unix timestamp
}

interface ConvexKeyConsideration {
  legalAreaSlug: string; // Reference to legal area
  title: string;
  description: string;
  importance: "critical" | "important" | "helpful";
  icon: string;
  expandedContent?: string;
  order: number;
  isActive: boolean;
}
```

### Import Commands

```bash
# Import each table separately using Convex CLI
npx convex import --table legalAreaDetails convex/data/import/legal_area_details.jsonl
npx convex import --table keyConsiderations convex/data/import/key_considerations.jsonl
npx convex import --table legalReferences convex/data/import/legal_references.jsonl
npx convex import --table commonScenarios convex/data/import/common_scenarios.jsonl
npx convex import --table selfHelpResources convex/data/import/self_help_resources.jsonl
npx convex import --table decisionNodes convex/data/import/decision_nodes.jsonl
```

## Data Models

### Transform Configuration

```typescript
interface TransformConfig {
  sourceDirectory: string; // convex/data/law_details/
  outputDirectory: string; // convex/data/import/
  validateUrls: boolean;
  generateIds: boolean; // Generate Convex-compatible IDs
  timestampFields: boolean; // Convert ISO dates to Unix timestamps
}
```

### Schema Mapping

```typescript
interface SchemaMapping {
  // Map nested JSON structure to flat Convex tables
  legalAreaDetails: {
    source: 'legalAreaDetail';
    transforms: {
      lastUpdated: 'isoToUnix';
      createdAt: 'generateTimestamp';
    };
  };
  keyConsiderations: {
    source: 'keyConsiderations[]';
    transforms: {
      legalAreaSlug: 'parentSlug';
    };
  };
  // ... other table mappings
}
```

## Error Handling

### Error Categories

1. **File System Errors**
   - File not found
   - Permission denied
   - Corrupted JSON

2. **Data Validation Errors**
   - Missing required fields
   - Invalid data types
   - Schema violations

3. **Database Errors**
   - Connection failures
   - Constraint violations
   - Transaction timeouts

### Error Recovery Strategies

```typescript
class ImportErrorHandler {
  handleFileError(error: Error, filename: string): void;
  handleValidationError(error: ValidationError, record: any): void;
  handleDatabaseError(error: Error, operation: string): Promise<boolean>; // returns retry flag
  generateErrorReport(errors: ImportError[]): string;
}
```

## Testing Strategy

### Unit Tests
- Data validation functions
- JSON parsing logic
- Error handling mechanisms
- Database operation mocks

### Integration Tests
- End-to-end import process
- Database transaction handling
- File system operations
- Error recovery scenarios

### Performance Tests
- Large dataset import timing
- Memory usage monitoring
- Concurrent operation handling
- Database connection pooling

## Implementation Details

### Data Transformation Algorithm

```typescript
async function transformLegalAreaFiles(config: TransformConfig): Promise<TransformResult> {
  const sourceFiles = await fs.readdir(config.sourceDirectory);
  const jsonFiles = sourceFiles.filter(f => f.endsWith('.json'));
  
  const tables = {
    legalAreaDetails: [],
    keyConsiderations: [],
    legalReferences: [],
    commonScenarios: [],
    selfHelpResources: [],
    decisionNodes: []
  };
  
  for (const file of jsonFiles) {
    const data = await fs.readFile(path.join(config.sourceDirectory, file), 'utf8');
    const parsed = JSON.parse(data);
    
    // Transform and flatten data
    const transformed = await transformLegalAreaData(parsed, file);
    
    // Add to appropriate tables
    tables.legalAreaDetails.push(transformed.legalAreaDetail);
    tables.keyConsiderations.push(...transformed.keyConsiderations);
    tables.legalReferences.push(...transformed.legalReferences);
    tables.commonScenarios.push(...transformed.commonScenarios);
    tables.selfHelpResources.push(...transformed.selfHelpResources);
    tables.decisionNodes.push(...transformed.decisionNodes);
  }
  
  // Write JSONL files for Convex import
  await writeJsonlFiles(tables, config.outputDirectory);
  
  return generateTransformResult(tables);
}
```

### Data Transformation Functions

```typescript
function transformLegalAreaData(data: any, sourceFile: string) {
  const slug = data.legalAreaDetail.slug;
  
  return {
    legalAreaDetail: {
      ...data.legalAreaDetail,
      lastUpdated: new Date(data.legalAreaDetail.lastUpdated).getTime(),
      createdAt: Date.now(),
    },
    keyConsiderations: data.keyConsiderations.map((item: any) => ({
      ...item,
      legalAreaSlug: slug,
    })),
    legalReferences: data.legalReferences.map((item: any) => ({
      ...item,
      legalAreaSlug: slug,
      lastVerified: new Date(item.lastVerified).getTime(),
    })),
    // ... transform other arrays
  };
}
```

### JSONL File Generation

```typescript
async function writeJsonlFiles(tables: any, outputDir: string): Promise<void> {
  await fs.ensureDir(outputDir);
  
  for (const [tableName, records] of Object.entries(tables)) {
    const jsonlContent = records
      .map(record => JSON.stringify(record))
      .join('\n');
    
    await fs.writeFile(
      path.join(outputDir, `${tableName}.jsonl`),
      jsonlContent
    );
  }
}
```

## Security Considerations

### Data Sanitization
- Validate all URLs before storage
- Sanitize text content to prevent XSS
- Verify file paths to prevent directory traversal

### Access Control
- Restrict import operations to authorized users
- Log all import activities for audit trail
- Implement rate limiting for import operations

### Data Integrity
- Use database transactions for atomic operations
- Implement checksums for data verification
- Maintain backup before major imports

## Convex Schema Updates

### Required Schema Changes

```typescript
// Update convex/schema.ts to match transformed data structure
export default defineSchema({
  // ... existing tables

  legalAreaDetails: defineTable({
    slug: v.string(),
    title: v.string(),
    shortDescription: v.string(),
    fullDescription: v.string(),
    urgencyLevel: v.union(v.literal("low"), v.literal("medium"), v.literal("high"), v.literal("emergency")),
    complexity: v.union(v.literal("simple"), v.literal("moderate"), v.literal("complex")),
    estimatedReadTime: v.number(),
    lastUpdated: v.number(), // Unix timestamp
    reviewedBy: v.string(),
    tags: v.array(v.string()),
    relatedAreas: v.array(v.string()),
    isActive: v.boolean(),
    createdAt: v.number(), // Unix timestamp
  })
    .index("by_slug", ["slug"])
    .index("by_urgency", ["urgencyLevel"])
    .index("by_complexity", ["complexity"])
    .index("by_active", ["isActive"]),

  keyConsiderations: defineTable({
    legalAreaSlug: v.string(), // Reference to legal area slug
    title: v.string(),
    description: v.string(),
    importance: v.union(v.literal("critical"), v.literal("important"), v.literal("helpful")),
    icon: v.string(),
    expandedContent: v.optional(v.string()),
    order: v.number(),
    isActive: v.boolean(),
  })
    .index("by_legal_area", ["legalAreaSlug"])
    .index("by_importance", ["importance"])
    .index("by_order", ["legalAreaSlug", "order"]),

  // ... other tables with legalAreaSlug references
});
```

### Import Commands

```bash
# Transform data first
npm run transform-legal-data

# Import each table (order matters for references)
npx convex import --table legalAreaDetails convex/data/import/legalAreaDetails.jsonl
npx convex import --table keyConsiderations convex/data/import/keyConsiderations.jsonl
npx convex import --table legalReferences convex/data/import/legalReferences.jsonl
npx convex import --table commonScenarios convex/data/import/commonScenarios.jsonl
npx convex import --table selfHelpResources convex/data/import/selfHelpResources.jsonl
npx convex import --table decisionNodes convex/data/import/decisionNodes.jsonl
```

## Monitoring and Logging

### Metrics Collection
- Import duration and throughput
- Error rates by category
- Database performance metrics
- Memory and CPU usage

### Logging Strategy
```typescript
interface ImportLogger {
  logStart(config: ImportConfig): void;
  logFileProcessing(filename: string, status: string): void;
  logValidationResult(result: ValidationResult): void;
  logDatabaseOperation(operation: string, duration: number): void;
  logError(error: ImportError): void;
  logCompletion(result: ImportResult): void;
}
```

## Import Process

### Step-by-Step Workflow

1. **Schema Preparation**
   ```bash
   # Update convex/schema.ts with proper table definitions
   npx convex dev # Deploy schema changes
   ```

2. **Data Transformation**
   ```bash
   # Run transformation script
   npm run transform-legal-data
   # Generates JSONL files in convex/data/import/
   ```

3. **Data Import**
   ```bash
   # Import in dependency order
   npx convex import --table legalAreaDetails convex/data/import/legalAreaDetails.jsonl
   npx convex import --table keyConsiderations convex/data/import/keyConsiderations.jsonl
   # ... continue with other tables
   ```

4. **Verification**
   ```bash
   # Verify import success
   npx convex dashboard # Check data in dashboard
   npm run verify-import # Run verification queries
   ```

### Production Deployment

```bash
# For production imports
npx convex import --prod --table legalAreaDetails convex/data/import/legalAreaDetails.jsonl

# For updates (replace existing data)
npx convex import --prod --replace --table legalAreaDetails convex/data/import/legalAreaDetails.jsonl
```

### Backup Strategy

```bash
# Export current data before major updates
npx convex export --prod backup_$(date +%Y%m%d).zip

# Restore if needed
npx convex import --prod --replace backup_20241210.zip
```