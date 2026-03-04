# Design Document: Posterly MVP Backend

## Overview

The Posterly MVP backend is a RESTful API service built with Node.js, TypeScript, Express.js, and PostgreSQL. The system provides authentication, AI-powered poster generation, poster management, template management, and administrative capabilities. The architecture follows a layered approach with clear separation between routes, controllers, services, and data access layers.

Key design principles:
- RESTful API design with standard HTTP methods and status codes
- JWT-based stateless authentication
- Role-based access control (User, Admin)
- AI integration with OpenAI DALL-E API
- Local filesystem storage for MVP with migration path to cloud storage
- Comprehensive input validation and error handling
- Performance optimization through pagination and database indexing

## Architecture

### System Architecture

```mermaid
graph TB
    Client[Frontend Client]
    API[Express API Server]
    Auth[Auth Middleware]
    Routes[Route Handlers]
    Controllers[Controllers]
    Services[Business Logic Services]
    DB[(PostgreSQL Database)]
    FS[File System Storage]
    DALLE[OpenAI DALL-E API]
    
    Client -->|HTTP/HTTPS| API
    API --> Auth
    Auth --> Routes
    Routes --> Controllers
    Controllers --> Services
    Services --> DB
    Services --> FS
    Services --> DALLE
```

### Layered Architecture

The system follows a four-layer architecture:

1. **Route Layer**: Defines API endpoints and request routing
2. **Controller Layer**: Handles HTTP request/response, input validation, and error formatting
3. **Service Layer**: Contains business logic, orchestrates operations
4. **Data Access Layer**: Manages database operations and file system interactions

### Technology Stack

- **Runtime**: Node.js (v18+)
- **Language**: TypeScript (v5+)
- **Web Framework**: Express.js (v4+)
- **ORM**: Sequelize (v6+)
- **Database**: PostgreSQL (v14+)
- **Authentication**: jsonwebtoken, bcrypt
- **Validation**: express-validator
- **Security**: helmet, cors
- **Logging**: morgan
- **AI Integration**: OpenAI API (DALL-E)
- **Image Processing**: sharp (for potential image manipulation)

## Components and Interfaces

### Core Components

#### 1. Authentication Service

**Responsibilities:**
- User registration with password hashing
- User login with JWT generation
- Password verification
- Token generation and validation

**Interface:**
```typescript
interface AuthService {
  register(email: string, password: string, name: string): Promise<User>;
  login(email: string, password: string): Promise<{ user: User; token: string }>;
  verifyToken(token: string): Promise<TokenPayload>;
  hashPassword(password: string): Promise<string>;
  comparePassword(password: string, hash: string): Promise<boolean>;
}

interface TokenPayload {
  userId: string;
  role: 'user' | 'admin';
  iat: number;
  exp: number;
}
```

#### 2. Poster Generation Service

**Responsibilities:**
- Extract keywords from prompts
- Select appropriate templates
- Call DALL-E API for image generation
- Store generated images
- Create poster records

**Interface:**
```typescript
interface PosterGenerationService {
  generatePoster(userId: string, prompt: string): Promise<Poster>;
  extractKeywords(prompt: string): string[];
  selectTemplate(keywords: string[]): Promise<Template>;
  callDalleAPI(prompt: string, templateConfig: any): Promise<Buffer>;
  storeImage(imageBuffer: Buffer, posterId: string): Promise<string>;
}
```

#### 3. Poster Management Service

**Responsibilities:**
- CRUD operations for posters
- Pagination support
- Ownership verification
- File cleanup on deletion

**Interface:**
```typescript
interface PosterManagementService {
  getUserPosters(userId: string, page: number, limit: number): Promise<PaginatedPosters>;
  getPosterById(posterId: string, userId: string): Promise<Poster>;
  updatePoster(posterId: string, userId: string, updates: PosterUpdate): Promise<Poster>;
  deletePoster(posterId: string, userId: string): Promise<void>;
  downloadPoster(posterId: string, userId: string): Promise<Buffer>;
}

interface PaginatedPosters {
  posters: Poster[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
```

#### 4. Template Service

**Responsibilities:**
- CRUD operations for templates
- Template activation/deactivation
- Template retrieval for generation

**Interface:**
```typescript
interface TemplateService {
  getActiveTemplates(): Promise<Template[]>;
  getTemplateById(templateId: string): Promise<Template>;
  createTemplate(templateData: TemplateCreate): Promise<Template>;
  updateTemplate(templateId: string, updates: TemplateUpdate): Promise<Template>;
  deleteTemplate(templateId: string): Promise<void>;
}
```

#### 5. Admin Service

**Responsibilities:**
- User management
- System statistics
- Administrative operations

**Interface:**
```typescript
interface AdminService {
  getAllUsers(page: number, limit: number): Promise<PaginatedUsers>;
  deleteUser(userId: string): Promise<void>;
  getSystemStats(): Promise<SystemStats>;
}

interface SystemStats {
  totalUsers: number;
  totalPosters: number;
}

interface PaginatedUsers {
  users: User[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
```

#### 6. Rate Limiter Service

**Responsibilities:**
- Track generation requests per user
- Enforce rate limits
- Reset counters

**Interface:**
```typescript
interface RateLimiterService {
  checkRateLimit(userId: string): Promise<boolean>;
  incrementCounter(userId: string): Promise<void>;
  getRemainingGenerations(userId: string): Promise<number>;
}
```

### Middleware Components

#### 1. Authentication Middleware

```typescript
interface AuthMiddleware {
  authenticate(req: Request, res: Response, next: NextFunction): Promise<void>;
  requireRole(role: 'user' | 'admin'): RequestHandler;
}
```

#### 2. Validation Middleware

```typescript
interface ValidationMiddleware {
  validateRegistration(): ValidationChain[];
  validateLogin(): ValidationChain[];
  validatePosterGeneration(): ValidationChain[];
  validatePosterUpdate(): ValidationChain[];
  validateTemplateCreate(): ValidationChain[];
}
```

#### 3. Error Handler Middleware

```typescript
interface ErrorHandler {
  handle(err: Error, req: Request, res: Response, next: NextFunction): void;
}
```

## Data Models

### User Model

```typescript
interface User {
  id: string;              // UUID
  email: string;           // Unique, not null
  password: string;        // Hashed with bcrypt
  name: string;
  role: 'user' | 'admin';  // Default: 'user'
  createdAt: Date;
  updatedAt: Date;
}

// Sequelize Model Definition
class UserModel extends Model<User> {
  static associate(models: any): void {
    UserModel.hasMany(models.Poster, { foreignKey: 'userId', onDelete: 'CASCADE' });
  }
}
```

### Poster Model

```typescript
interface Poster {
  id: string;              // UUID
  userId: string;          // Foreign key to Users
  title: string;
  prompt: string;          // Original user prompt
  templateId: string;      // Foreign key to Templates
  imageUrl: string;        // Path to generated image
  posterData: PosterData;  // JSON - editable elements
  status: 'draft' | 'completed';
  createdAt: Date;
  updatedAt: Date;
}

interface PosterData {
  text: TextElement[];
  colors: ColorScheme;
  positions: PositionMap;
}

interface TextElement {
  id: string;
  content: string;
  fontSize: number;
  fontFamily: string;
  x: number;
  y: number;
}

interface ColorScheme {
  background: string;
  primary: string;
  secondary: string;
  text: string;
}

interface PositionMap {
  [elementId: string]: { x: number; y: number };
}

// Sequelize Model Definition
class PosterModel extends Model<Poster> {
  static associate(models: any): void {
    PosterModel.belongsTo(models.User, { foreignKey: 'userId' });
    PosterModel.belongsTo(models.Template, { foreignKey: 'templateId' });
  }
}
```

### Template Model

```typescript
interface Template {
  id: string;              // UUID
  name: string;
  category: string;        // e.g., 'business', 'event', 'social'
  layoutType: string;
  defaultConfig: TemplateConfig;  // JSON
  thumbnailUrl: string;
  isActive: boolean;       // Default: true
  createdAt: Date;
  updatedAt: Date;
}

interface TemplateConfig {
  width: number;           // Default: 1080
  height: number;          // Default: 1080
  colors: ColorScheme;
  fonts: FontConfig[];
  textPositions: TextPosition[];
  backgroundStyle: string;
}

interface FontConfig {
  family: string;
  sizes: number[];
}

interface TextPosition {
  zone: string;            // e.g., 'header', 'body', 'footer'
  x: number;
  y: number;
  maxWidth: number;
}

// Sequelize Model Definition
class TemplateModel extends Model<Template> {
  static associate(models: any): void {
    TemplateModel.hasMany(models.Poster, { foreignKey: 'templateId' });
  }
}
```

### API Request/Response Types

#### Authentication

```typescript
// POST /api/auth/register
interface RegisterRequest {
  email: string;
  password: string;
  name: string;
}

interface RegisterResponse {
  user: UserResponse;
  token: string;
}

// POST /api/auth/login
interface LoginRequest {
  email: string;
  password: string;
}

interface LoginResponse {
  user: UserResponse;
  token: string;
}

// GET /api/auth/me
interface MeResponse {
  user: UserResponse;
}

interface UserResponse {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
  createdAt: string;
}
```

#### Poster Generation

```typescript
// POST /api/posters/generate
interface GeneratePosterRequest {
  prompt: string;
  title?: string;
}

interface GeneratePosterResponse {
  poster: PosterResponse;
}

interface PosterResponse {
  id: string;
  userId: string;
  title: string;
  prompt: string;
  templateId: string;
  imageUrl: string;
  posterData: PosterData;
  status: 'draft' | 'completed';
  createdAt: string;
  updatedAt: string;
}
```

#### Poster Management

```typescript
// GET /api/posters
interface GetPostersQuery {
  page?: number;          // Default: 1
  limit?: number;         // Default: 10
}

interface GetPostersResponse {
  posters: PosterResponse[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// PUT /api/posters/:id
interface UpdatePosterRequest {
  title?: string;
  posterData?: PosterData;
  status?: 'draft' | 'completed';
}

interface UpdatePosterResponse {
  poster: PosterResponse;
}
```

#### Template Management

```typescript
// POST /api/templates
interface CreateTemplateRequest {
  name: string;
  category: string;
  layoutType: string;
  defaultConfig: TemplateConfig;
  thumbnailUrl: string;
}

interface TemplateResponse {
  id: string;
  name: string;
  category: string;
  layoutType: string;
  defaultConfig: TemplateConfig;
  thumbnailUrl: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
```

#### Admin

```typescript
// GET /api/admin/users
interface GetUsersQuery {
  page?: number;
  limit?: number;
}

interface GetUsersResponse {
  users: UserResponse[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// GET /api/admin/stats
interface StatsResponse {
  totalUsers: number;
  totalPosters: number;
}
```

### Error Response Format

```typescript
interface ErrorResponse {
  error: {
    message: string;
    code: string;
    details?: any;
  };
}
```

## 
Correctness Properties

A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.


### Property 1: Password Hashing Security

*For any* user registration with a password, the stored password hash should be different from the plaintext password and should be verifiable using bcrypt.

**Validates: Requirements 1.2, 2.1**

### Property 2: Invalid Email Rejection

*For any* string that does not match standard email format, registration attempts should be rejected with a validation error.

**Validates: Requirements 1.4, 11.3**

### Property 3: Unique UUID Assignment

*For any* newly created entity (user, poster, or template), the system should assign a unique UUID that differs from all existing entity IDs.

**Validates: Requirements 1.5, 8.6, 15.5**

### Property 4: Timestamp Recording

*For any* entity creation or update operation, the system should record valid timestamps for created_at and updated_at fields.

**Validates: Requirements 1.6, 6.3, 8.2**

### Property 5: JWT Token Round Trip

*For any* valid user credentials, generating a JWT token and then verifying it should return the same user identity (userId and role).

**Validates: Requirements 2.2, 2.4, 3.1**

### Property 6: Invalid Credentials Rejection

*For any* login attempt with incorrect password, the system should reject the authentication and return an error.

**Validates: Requirements 2.3**

### Property 7: Unauthenticated Request Rejection

*For any* protected endpoint, requests without a valid JWT token should be rejected with an authentication error.

**Validates: Requirements 3.2**

### Property 8: Admin Authorization Enforcement

*For any* admin-only endpoint, requests from users with role 'user' should be rejected with an authorization error.

**Validates: Requirements 3.3, 8.5, 9.3, 10.3**

### Property 9: Resource Ownership Enforcement

*For any* user and any poster operation (read, update, delete, download), users should only be able to access posters where the userId matches their own identity.

**Validates: Requirements 3.5, 6.5, 7.1**

### Property 10: Keyword Extraction

*For any* non-empty text prompt, the system should extract at least one keyword from the prompt.

**Validates: Requirements 4.1**

### Property 11: Template Selection Consistency

*For any* set of extracted keywords, the selected template's category should be relevant to at least one of the keywords.

**Validates: Requirements 4.2**

### Property 12: Image File Storage

*For any* successfully generated poster, the image file should exist at the path specified in the poster's image_url field.

**Validates: Requirements 4.4, 16.1, 16.4**

### Property 13: Poster Status Completion

*For any* poster generation that completes successfully, the poster record should have status 'completed'.

**Validates: Requirements 4.5**

### Property 14: Poster Data Structure Completeness

*For any* generated poster response, the posterData should contain text elements, colors, and positions fields.

**Validates: Requirements 4.8**

### Property 15: Rate Limit Counter Increment

*For any* poster generation request, the system should increment the user's generation counter for the current hour.

**Validates: Requirements 5.1**

### Property 16: User Poster Isolation

*For any* user requesting their posters, the returned list should contain only posters where userId matches the requesting user's ID.

**Validates: Requirements 6.1**

### Property 17: Pagination Correctness

*For any* paginated list endpoint with page number and limit, the returned results should contain at most 'limit' items and should represent the correct page subset.

**Validates: Requirements 6.2, 9.1, 13.3**

### Property 18: Update Timestamp Modification

*For any* poster or template update operation, the updated_at timestamp should be greater than its value before the update.

**Validates: Requirements 6.3, 8.2**

### Property 19: Deletion Cleanup

*For any* poster deletion, both the database record and the associated image file should be removed from the system.

**Validates: Requirements 6.4, 16.3**

### Property 20: Response Data Completeness

*For any* single poster retrieval, the response should include all fields: id, userId, title, prompt, templateId, imageUrl, posterData, status, createdAt, updatedAt.

**Validates: Requirements 6.6**

### Property 21: Download Content Type

*For any* poster download request, the response should have content-type header set to 'image/png'.

**Validates: Requirements 7.2**

### Property 22: Poster Resolution Standard

*For any* generated poster image, the dimensions should be 1080x1080 pixels by default.

**Validates: Requirements 7.3, 16.5**

### Property 23: Template Soft Delete

*For any* template deletion, the template record should remain in the database with is_active set to false.

**Validates: Requirements 8.3**

### Property 24: Active Template Filtering

*For any* template list request, the returned templates should only include those where is_active is true.

**Validates: Requirements 8.4**

### Property 25: Cascade Deletion

*For any* user deletion, all posters associated with that userId should also be removed from the database.

**Validates: Requirements 9.2, 15.3**

### Property 26: Password Exclusion from Responses

*For any* API response containing user data, the password field should not be present in the response body.

**Validates: Requirements 9.4, 14.4**

### Property 27: Statistics Accuracy

*For any* system statistics request, the returned counts should match the actual number of users and posters in the database.

**Validates: Requirements 10.1, 10.2**

### Property 28: Input Validation Enforcement

*For any* API endpoint with defined validation rules, submitting invalid data should result in a 400 status code with validation error messages.

**Validates: Requirements 11.1, 11.2**

### Property 29: Password Length Validation

*For any* password shorter than the minimum required length, registration or password change should be rejected with a validation error.

**Validates: Requirements 11.4**

### Property 30: Input Sanitization

*For any* text input containing potentially malicious characters (e.g., SQL injection patterns, XSS scripts), the system should sanitize the input before processing.

**Validates: Requirements 11.5**

### Property 31: Error Response Format Consistency

*For any* error condition, the response should be a JSON object with an 'error' field containing 'message' and 'code' properties.

**Validates: Requirements 12.2**

### Property 32: Error Logging

*For any* server error (5xx status), the system should write an error log entry with stack trace information.

**Validates: Requirements 12.3, 17.2**

### Property 33: Validation Error Completeness

*For any* request with multiple validation failures, the error response should include all validation failures, not just the first one.

**Validates: Requirements 12.4**

### Property 34: Security Headers Presence

*For any* API response, the response headers should include security-related headers set by helmet middleware.

**Validates: Requirements 14.1**

### Property 35: Request Logging

*For any* incoming HTTP request, the system should create a log entry containing the HTTP method, path, and response status code.

**Validates: Requirements 17.1**

### Property 36: File Path Structure

*For any* stored poster image, the file path should follow a structured directory hierarchy pattern.

**Validates: Requirements 16.2**

## Error Handling

### Error Categories

The system implements comprehensive error handling across four categories:

#### 1. Validation Errors (400 Bad Request)
- Invalid input format (email, password, etc.)
- Missing required fields
- Data type mismatches
- Business rule violations (e.g., password too short)

**Handling Strategy:**
- Use express-validator to define validation chains
- Collect all validation errors before responding
- Return structured error response with all validation failures
- Include field names and specific error messages

#### 2. Authentication Errors (401 Unauthorized)
- Missing JWT token
- Invalid JWT token
- Expired JWT token
- Incorrect credentials

**Handling Strategy:**
- Verify JWT tokens in authentication middleware
- Return clear authentication error messages
- Do not reveal whether email or password was incorrect (security)
- Include WWW-Authenticate header

#### 3. Authorization Errors (403 Forbidden)
- Insufficient permissions (user accessing admin endpoint)
- Resource ownership violations (accessing another user's poster)

**Handling Strategy:**
- Check user role after authentication
- Verify resource ownership before operations
- Return generic forbidden message (don't reveal resource existence)

#### 4. Resource Errors (404 Not Found)
- Requested resource does not exist
- Invalid resource ID format

**Handling Strategy:**
- Check resource existence before operations
- Return consistent not found responses
- Validate UUID format before database queries

#### 5. Server Errors (500 Internal Server Error)
- Database connection failures
- External API failures (DALL-E)
- File system errors
- Unexpected exceptions

**Handling Strategy:**
- Catch all unhandled exceptions in error middleware
- Log full error details with stack traces
- Return generic error message to client (don't expose internals)
- Include error tracking ID for debugging

### Error Response Format

All errors follow a consistent JSON structure:

```typescript
{
  "error": {
    "message": "Human-readable error description",
    "code": "ERROR_CODE_CONSTANT",
    "details": {
      // Optional additional context
      "field": "fieldName",
      "validationErrors": [...]
    }
  }
}
```

### Timeout Handling

For poster generation operations:
- Set 10-second timeout on DALL-E API calls
- If timeout occurs, cancel the operation
- Clean up any partial resources (database records, files)
- Return 408 Request Timeout error
- Log timeout events for monitoring

### External API Error Handling

For DALL-E API integration:
- Wrap API calls in try-catch blocks
- Handle rate limiting from OpenAI (429 status)
- Handle API errors (4xx, 5xx from OpenAI)
- Implement retry logic with exponential backoff (max 3 retries)
- Fall back to error response if all retries fail
- Log all external API errors

## Testing Strategy

### Dual Testing Approach

The Posterly backend requires both unit testing and property-based testing for comprehensive coverage:

**Unit Tests:**
- Specific examples demonstrating correct behavior
- Edge cases (empty inputs, boundary values, special characters)
- Error conditions (invalid tokens, missing resources, duplicate emails)
- Integration points between components
- External API mocking (DALL-E API responses)

**Property-Based Tests:**
- Universal properties that hold for all inputs
- Comprehensive input coverage through randomization
- Minimum 100 iterations per property test
- Each test references its design document property

### Property-Based Testing Configuration

**Library Selection:**
- Use **fast-check** for TypeScript property-based testing
- fast-check provides generators for common types and composable property definitions
- Integrates well with Jest or Mocha test frameworks

**Test Configuration:**
- Minimum 100 iterations per property test (configured via fc.assert parameters)
- Each property test must include a comment tag referencing the design property
- Tag format: `// Feature: posterly-backend, Property {number}: {property_text}`

**Example Property Test Structure:**

```typescript
import fc from 'fast-check';

describe('Property Tests', () => {
  it('Property 1: Password Hashing Security', () => {
    // Feature: posterly-backend, Property 1: Password hashing security
    fc.assert(
      fc.asyncProperty(fc.string({ minLength: 8 }), async (password) => {
        const hash = await authService.hashPassword(password);
        expect(hash).not.toBe(password);
        const isValid = await authService.comparePassword(password, hash);
        expect(isValid).toBe(true);
      }),
      { numRuns: 100 }
    );
  });
});
```

### Testing Scope

**Unit Test Focus:**
- Controller input/output handling
- Service business logic with mocked dependencies
- Middleware behavior (auth, validation, error handling)
- Database model associations and validations
- Utility functions (keyword extraction, file path generation)

**Property Test Focus:**
- Authentication and authorization properties
- Data validation and sanitization properties
- Resource ownership and isolation properties
- CRUD operation properties
- Pagination and filtering properties
- Error handling consistency properties

**Integration Test Focus:**
- End-to-end API flows
- Database transactions and rollbacks
- File system operations
- JWT token lifecycle

### Test Environment Setup

- Use separate test database (Posterly_db_test)
- Mock external APIs (OpenAI DALL-E)
- Use in-memory or temporary file storage for tests
- Reset database state between test suites
- Use test fixtures for consistent test data

### Coverage Goals

- Minimum 80% code coverage for services and controllers
- 100% coverage of error handling paths
- All 36 correctness properties implemented as property-based tests
- Edge cases covered by unit tests

## Implementation Notes

### Database Migrations

Use Sequelize migrations for schema management:
- Create migration files for each table
- Define foreign key constraints
- Create indexes for frequently queried fields (email, userId, templateId)
- Support rollback for all migrations

### Environment Configuration

Required environment variables:
```
NODE_ENV=development|production
PORT=3000
DATABASE_URL=postgresql://user:password@localhost:5432/Posterly_db
JWT_SECRET=<secure-random-string>
JWT_EXPIRATION=24h
OPENAI_API_KEY=<openai-key>
CORS_ORIGIN=http://localhost:5173
UPLOAD_DIR=./uploads/posters
BCRYPT_SALT_ROUNDS=10
RATE_LIMIT_WINDOW=3600000
RATE_LIMIT_MAX_REQUESTS=10
```

### File Storage Structure

```
uploads/
  posters/
    {userId}/
      {posterId}.png
```

### API Versioning

- All routes prefixed with `/api` for future versioning
- Current version is implicit (v1)
- Future versions can use `/api/v2` prefix

### Middleware Stack Order

1. helmet (security headers)
2. cors (cross-origin configuration)
3. morgan (request logging)
4. express.json() (body parsing)
5. express.urlencoded() (form parsing)
6. Custom authentication middleware (for protected routes)
7. Route handlers
8. Error handler (must be last)

### Database Connection Pooling

- Configure Sequelize connection pool
- Min connections: 5
- Max connections: 20
- Idle timeout: 10000ms
- Connection timeout: 5000ms

### Keyword Extraction Algorithm

Simple approach for MVP:
1. Convert prompt to lowercase
2. Remove stop words (the, a, an, is, etc.)
3. Extract nouns and adjectives using basic NLP or regex
4. Match extracted words against template categories
5. Select template with highest keyword match score

### Template Selection Logic

1. Extract keywords from prompt
2. For each active template, calculate match score:
   - +2 points for exact category match
   - +1 point for keyword in template name
   - +1 point for keyword in category
3. Select template with highest score
4. If tie, select most recently created template
5. If no matches, use default "general" template

### Rate Limiting Implementation

Use in-memory store for MVP (can migrate to Redis later):
- Key format: `ratelimit:{userId}:{hourTimestamp}`
- Increment counter on each generation request
- Check counter before allowing generation
- Automatically expire keys after 1 hour

### DALL-E API Integration

**Request Format:**
```typescript
{
  prompt: string,
  n: 1,
  size: "1024x1024",
  response_format: "b64_json"
}
```

**Response Handling:**
- Decode base64 image data
- Convert to PNG using sharp if needed
- Store to filesystem
- Handle API errors and rate limits

### Migration Path to Cloud Storage

Design file storage abstraction for future cloud migration:

```typescript
interface StorageService {
  store(buffer: Buffer, path: string): Promise<string>;
  retrieve(path: string): Promise<Buffer>;
  delete(path: string): Promise<void>;
  exists(path: string): Promise<boolean>;
}

// MVP: LocalStorageService implements StorageService
// Future: S3StorageService implements StorageService
```

This allows swapping storage implementations without changing business logic.

