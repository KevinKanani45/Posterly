# Implementation Plan: Posterly MVP Backend

## Overview

This implementation plan breaks down the Posterly backend development into incremental, testable steps. The approach follows a bottom-up strategy: starting with database models and core services, then building authentication, followed by poster generation, and finally administrative features. Each major component includes property-based tests to verify correctness properties from the design document.

## Tasks

- [ ] 1. Project setup and database configuration
  - Initialize Node.js + TypeScript project with Express
  - Install dependencies: express, sequelize, pg, bcrypt, jsonwebtoken, express-validator, helmet, cors, morgan, dotenv, fast-check
  - Configure TypeScript with strict mode
  - Set up Sequelize with PostgreSQL connection
  - Create database migrations for Users, Posters, and Templates tables with proper foreign keys and indexes
  - Set up environment variable configuration
  - _Requirements: 14.3, 15.1, 15.2, 15.3, 15.4, 15.5_

- [ ] 2. Implement database models and core types
  - [ ] 2.1 Create TypeScript interfaces for User, Poster, Template, and related types
    - Define all interfaces from design document (User, Poster, Template, PosterData, etc.)
    - Define API request/response types
    - Define error response types
    - _Requirements: 1.1, 1.5, 1.6, 15.5_
  
  - [ ] 2.2 Implement Sequelize models for Users, Posters, and Templates
    - Create User model with email uniqueness constraint and UUID primary key
    - Create Poster model with foreign keys to Users and Templates
    - Create Template model with UUID primary key
    - Configure model associations (User hasMany Posters, Poster belongsTo User and Template)
    - Configure cascade delete for User -> Posters relationship
    - _Requirements: 15.1, 15.2, 15.3, 15.4, 15.5_
  
  - [ ] 2.3 Write property test for UUID uniqueness
    - **Property 3: Unique UUID Assignment**
    - **Validates: Requirements 1.5, 8.6, 15.5**
  
  - [ ] 2.4 Write property test for timestamp recording
    - **Property 4: Timestamp Recording**
    - **Validates: Requirements 1.6, 6.3, 8.2**

- [ ] 3. Implement authentication service
  - [ ] 3.1 Create AuthService with password hashing and verification
    - Implement hashPassword using bcrypt with configurable salt rounds (min 10)
    - Implement comparePassword for password verification
    - Implement JWT token generation with 24-hour expiration
    - Implement JWT token verification
    - _Requirements: 1.2, 2.1, 2.2, 2.4_
  
  - [ ] 3.2 Write property test for password hashing security
    - **Property 1: Password Hashing Security**
    - **Validates: Requirements 1.2, 2.1**
  
  - [ ] 3.3 Write property test for JWT round trip
    - **Property 5: JWT Token Round Trip**
    - **Validates: Requirements 2.2, 2.4, 3.1**
  
  - [ ] 3.4 Implement user registration logic
    - Create register method that validates email uniqueness
    - Hash password before storing
    - Assign default 'user' role
    - Create user record with timestamps
    - _Requirements: 1.1, 1.2, 1.3, 1.5, 1.6_
  
  - [ ] 3.5 Write property test for invalid email rejection
    - **Property 2: Invalid Email Rejection**
    - **Validates: Requirements 1.4, 11.3**
  
  - [ ] 3.6 Implement user login logic
    - Verify email exists
    - Compare password with stored hash
    - Generate JWT token on success
    - Return user data (excluding password) and token
    - _Requirements: 2.1, 2.2, 2.3, 2.4_
  
  - [ ] 3.7 Write property test for invalid credentials rejection
    - **Property 6: Invalid Credentials Rejection**
    - **Validates: Requirements 2.3**

- [ ] 4. Implement authentication and authorization middleware
  - [ ] 4.1 Create authentication middleware
    - Extract JWT token from Authorization header
    - Verify token validity
    - Attach user payload to request object
    - Reject requests without valid tokens
    - _Requirements: 3.1, 3.2, 3.4_
  
  - [ ] 4.2 Write property test for unauthenticated request rejection
    - **Property 7: Unauthenticated Request Rejection**
    - **Validates: Requirements 3.2**
  
  - [ ] 4.3 Create role-based authorization middleware
    - Check user role from JWT payload
    - Reject non-admin users from admin endpoints
    - _Requirements: 3.3_
  
  - [ ] 4.4 Write property test for admin authorization enforcement
    - **Property 8: Admin Authorization Enforcement**
    - **Validates: Requirements 3.3, 8.5, 9.3, 10.3**

- [ ] 5. Implement validation middleware
  - Create validation chains for registration (email format, password length, required fields)
  - Create validation chains for login (email format, required fields)
  - Create validation chains for poster generation (prompt required, non-empty)
  - Create validation chains for poster updates
  - Create validation chains for template creation
  - Implement input sanitization for all text fields
  - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5_

- [ ] 5.1 Write property test for input validation enforcement
  - **Property 28: Input Validation Enforcement**
  - **Validates: Requirements 11.1, 11.2**

- [ ] 5.2 Write property test for password length validation
  - **Property 29: Password Length Validation**
  - **Validates: Requirements 11.4**

- [ ] 5.3 Write property test for input sanitization
  - **Property 30: Input Sanitization**
  - **Validates: Requirements 11.5**

- [ ] 6. Implement file storage service
  - [ ] 6.1 Create StorageService interface and LocalStorageService implementation
    - Implement store method to save image buffers to filesystem
    - Implement retrieve method to read image files
    - Implement delete method to remove image files
    - Implement exists method to check file existence
    - Create structured directory hierarchy (uploads/posters/{userId}/{posterId}.png)
    - _Requirements: 16.1, 16.2, 16.4_
  
  - [ ] 6.2 Write property test for file path structure
    - **Property 36: File Path Structure**
    - **Validates: Requirements 16.2**
  
  - [ ] 6.3 Write property test for image file storage
    - **Property 12: Image File Storage**
    - **Validates: Requirements 4.4, 16.1, 16.4**

- [ ] 7. Implement template service
  - [ ] 7.1 Create TemplateService with CRUD operations
    - Implement getActiveTemplates (filter by isActive = true)
    - Implement getTemplateById
    - Implement createTemplate (admin only, called from controller)
    - Implement updateTemplate (admin only)
    - Implement deleteTemplate (soft delete - set isActive = false)
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.6_
  
  - [ ] 7.2 Write property test for template soft delete
    - **Property 23: Template Soft Delete**
    - **Validates: Requirements 8.3**
  
  - [ ] 7.3 Write property test for active template filtering
    - **Property 24: Active Template Filtering**
    - **Validates: Requirements 8.4**

- [ ] 8. Implement rate limiter service
  - Create RateLimiterService with in-memory store
  - Implement checkRateLimit to verify user hasn't exceeded 10 generations per hour
  - Implement incrementCounter to track generation requests
  - Implement getRemainingGenerations for user feedback
  - Use hourly timestamp as part of key for automatic expiration
  - _Requirements: 5.1, 5.2, 5.3_

- [ ] 8.1 Write property test for rate limit counter increment
  - **Property 15: Rate Limit Counter Increment**
  - **Validates: Requirements 5.1**

- [ ] 9. Implement poster generation service
  - [ ] 9.1 Create keyword extraction utility
    - Implement extractKeywords function
    - Remove stop words
    - Extract meaningful terms from prompt
    - _Requirements: 4.1_
  
  - [ ] 9.2 Write property test for keyword extraction
    - **Property 10: Keyword Extraction**
    - **Validates: Requirements 4.1**
  
  - [ ] 9.3 Implement template selection logic
    - Implement selectTemplate function
    - Calculate match scores based on keywords and template categories
    - Select highest scoring template
    - Handle tie-breaking and fallback to default template
    - _Requirements: 4.2_
  
  - [ ] 9.4 Write property test for template selection consistency
    - **Property 11: Template Selection Consistency**
    - **Validates: Requirements 4.2**
  
  - [ ] 9.5 Implement DALL-E API integration
    - Create OpenAI client wrapper
    - Implement callDalleAPI with prompt and template config
    - Set 10-second timeout on API calls
    - Handle API errors and implement retry logic
    - Return image buffer
    - _Requirements: 4.3, 4.6, 4.7_
  
  - [ ] 9.6 Implement main generatePoster orchestration
    - Check rate limit before generation
    - Extract keywords from prompt
    - Select appropriate template
    - Call DALL-E API
    - Store image using StorageService
    - Create poster record with status 'completed'
    - Return structured poster data with editable elements
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.8, 5.1, 5.2_
  
  - [ ] 9.7 Write property test for poster status completion
    - **Property 13: Poster Status Completion**
    - **Validates: Requirements 4.5**
  
  - [ ] 9.8 Write property test for poster data structure completeness
    - **Property 14: Poster Data Structure Completeness**
    - **Validates: Requirements 4.8**
  
  - [ ] 9.9 Write unit test for generation timeout handling
    - Test that generation exceeding 10 seconds returns timeout error
    - _Requirements: 4.7_

- [ ] 10. Checkpoint - Ensure core services work
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 11. Implement poster management service
  - [ ] 11.1 Create PosterManagementService with CRUD operations
    - Implement getUserPosters with pagination support
    - Implement getPosterById with ownership verification
    - Implement updatePoster with ownership verification and timestamp update
    - Implement deletePoster with ownership verification, database deletion, and file cleanup
    - Implement downloadPoster with ownership verification
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 7.1, 7.2_
  
  - [ ] 11.2 Write property test for user poster isolation
    - **Property 16: User Poster Isolation**
    - **Validates: Requirements 6.1**
  
  - [ ] 11.3 Write property test for pagination correctness
    - **Property 17: Pagination Correctness**
    - **Validates: Requirements 6.2, 9.1, 13.3**
  
  - [ ] 11.4 Write property test for resource ownership enforcement
    - **Property 9: Resource Ownership Enforcement**
    - **Validates: Requirements 3.5, 6.5, 7.1**
  
  - [ ] 11.5 Write property test for update timestamp modification
    - **Property 18: Update Timestamp Modification**
    - **Validates: Requirements 6.3, 8.2**
  
  - [ ] 11.6 Write property test for deletion cleanup
    - **Property 19: Deletion Cleanup**
    - **Validates: Requirements 6.4, 16.3**
  
  - [ ] 11.7 Write property test for response data completeness
    - **Property 20: Response Data Completeness**
    - **Validates: Requirements 6.6**
  
  - [ ] 11.8 Write property test for download content type
    - **Property 21: Download Content Type**
    - **Validates: Requirements 7.2**
  
  - [ ] 11.9 Write property test for poster resolution standard
    - **Property 22: Poster Resolution Standard**
    - **Validates: Requirements 7.3, 16.5**

- [ ] 12. Implement admin service
  - [ ] 12.1 Create AdminService with user management and statistics
    - Implement getAllUsers with pagination
    - Implement deleteUser with cascade deletion of posters
    - Implement getSystemStats to count users and posters
    - Ensure password hashes are excluded from user responses
    - _Requirements: 9.1, 9.2, 9.4, 10.1, 10.2_
  
  - [ ] 12.2 Write property test for cascade deletion
    - **Property 25: Cascade Deletion**
    - **Validates: Requirements 9.2, 15.3**
  
  - [ ] 12.3 Write property test for password exclusion from responses
    - **Property 26: Password Exclusion from Responses**
    - **Validates: Requirements 9.4, 14.4**
  
  - [ ] 12.4 Write property test for statistics accuracy
    - **Property 27: Statistics Accuracy**
    - **Validates: Requirements 10.1, 10.2**

- [ ] 13. Implement error handling middleware
  - Create centralized error handler middleware
  - Map error types to HTTP status codes (400, 401, 403, 404, 500)
  - Format all errors using consistent ErrorResponse structure
  - Log server errors with stack traces
  - Return all validation failures in validation errors
  - _Requirements: 12.1, 12.2, 12.3, 12.4_

- [ ] 13.1 Write property test for error response format consistency
  - **Property 31: Error Response Format Consistency**
  - **Validates: Requirements 12.2**

- [ ] 13.2 Write property test for error logging
  - **Property 32: Error Logging**
  - **Validates: Requirements 12.3, 17.2**

- [ ] 13.3 Write property test for validation error completeness
  - **Property 33: Validation Error Completeness**
  - **Validates: Requirements 12.4**

- [ ] 14. Implement authentication routes and controllers
  - [ ] 14.1 Create auth routes: POST /api/auth/register, POST /api/auth/login, POST /api/auth/logout, GET /api/auth/me
    - Wire up validation middleware for each route
    - Implement register controller to call AuthService.register
    - Implement login controller to call AuthService.login
    - Implement logout controller (return success response)
    - Implement me controller to return current user from JWT
    - _Requirements: 1.1, 1.3, 1.4, 2.1, 2.2, 2.3, 2.5_
  
  - [ ] 14.2 Write unit tests for duplicate email rejection
    - Test that registering with existing email returns error
    - _Requirements: 1.3_
  
  - [ ] 14.3 Write unit test for expired token rejection
    - Test that expired JWT tokens are rejected
    - _Requirements: 3.4_

- [ ] 15. Implement poster generation routes and controllers
  - [ ] 15.1 Create poster generation route: POST /api/posters/generate
    - Apply authentication middleware
    - Apply rate limiting check
    - Apply validation middleware for prompt
    - Implement controller to call PosterGenerationService.generatePoster
    - Handle timeout errors and return appropriate response
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8, 5.1, 5.2, 5.3_
  
  - [ ] 15.2 Write unit test for rate limit exceeded
    - Test that 11th generation request within an hour is rejected
    - _Requirements: 5.2, 5.3_

- [ ] 16. Implement poster management routes and controllers
  - [ ] 16.1 Create poster routes: GET /api/posters, GET /api/posters/:id, PUT /api/posters/:id, DELETE /api/posters/:id, GET /api/posters/:id/download
    - Apply authentication middleware to all routes
    - Apply validation middleware where needed
    - Implement getUserPosters controller with pagination query params
    - Implement getPosterById controller
    - Implement updatePoster controller
    - Implement deletePoster controller
    - Implement downloadPoster controller with PNG content-type header
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 7.1, 7.2, 7.3, 7.4_
  
  - [ ] 16.2 Write unit test for poster not found error
    - Test that requesting non-existent poster returns 404
    - _Requirements: 7.4_

- [ ] 17. Implement template routes and controllers
  - [ ] 17.1 Create template routes: GET /api/templates, GET /api/templates/:id, POST /api/templates, PUT /api/templates/:id, DELETE /api/templates/:id
    - Apply authentication middleware to management routes
    - Apply admin role middleware to POST, PUT, DELETE routes
    - Implement getTemplates controller (returns only active templates)
    - Implement getTemplateById controller
    - Implement createTemplate controller (admin only)
    - Implement updateTemplate controller (admin only)
    - Implement deleteTemplate controller (admin only, soft delete)
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6_

- [ ] 18. Implement admin routes and controllers
  - [ ] 18.1 Create admin routes: GET /api/admin/users, DELETE /api/admin/users/:id, GET /api/admin/stats
    - Apply authentication middleware to all routes
    - Apply admin role middleware to all routes
    - Implement getAllUsers controller with pagination
    - Implement deleteUser controller with cascade deletion
    - Implement getSystemStats controller
    - Ensure password hashes excluded from user responses
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 10.1, 10.2, 10.3_

- [ ] 19. Implement security and logging middleware
  - [ ] 19.1 Configure helmet, CORS, and morgan middleware
    - Set up helmet with default security headers
    - Configure CORS with allowed origins from environment variables
    - Set up morgan for HTTP request logging
    - Configure middleware stack in correct order
    - _Requirements: 14.1, 14.2, 17.1, 17.3_
  
  - [ ] 19.2 Write property test for security headers presence
    - **Property 34: Security Headers Presence**
    - **Validates: Requirements 14.1**
  
  - [ ] 19.3 Write property test for request logging
    - **Property 35: Request Logging**
    - **Validates: Requirements 17.1**
  
  - [ ] 19.4 Write unit test for CORS unauthorized origin
    - Test that requests from unauthorized origins are rejected
    - _Requirements: 14.2_

- [ ] 20. Checkpoint - Integration testing
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 21. Create database seed data
  - Create migration or seed script for initial templates (5-10 templates covering business, event, social categories)
  - Create seed script for admin user account
  - Document how to run seeds
  - _Requirements: 8.1_

- [ ] 22. Final integration and documentation
  - [ ] 22.1 Wire all routes into main Express app
    - Import and mount all route modules
    - Configure middleware stack in correct order
    - Set up error handler as final middleware
    - Configure database connection pooling
    - _Requirements: All_
  
  - [ ] 22.2 Create API documentation
    - Document all endpoints with request/response examples
    - Document authentication requirements
    - Document error response formats
    - Create README with setup instructions
  
  - [ ] 22.3 Create environment variable template
    - Create .env.example file with all required variables
    - Document each variable's purpose
    - _Requirements: 14.3_

- [ ] 23. Final checkpoint - Complete system verification
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- All tasks are required for comprehensive testing from the start
- Each task references specific requirements for traceability
- Property tests validate universal correctness properties with minimum 100 iterations each
- Unit tests validate specific examples and edge cases
- The implementation follows a bottom-up approach: models → services → controllers → routes
- External API calls (DALL-E) should be mocked in tests
- Database operations should use transactions where appropriate
- All file operations should include proper error handling
