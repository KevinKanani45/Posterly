# Design Document: Posterly Bug Fixes

## Overview

This design addresses four critical bug categories in the Posterly application:

1. **Admin Template Section**: Fix template loading and display in the admin area
2. **Poster Edit/Delete**: Restore edit and delete functionality in poster management
3. **Poster Creation/Display**: Fix blank poster issues and photo upload/display
4. **Landing Page Authentication**: Implement proper authentication-based UI controls

The fixes will target both frontend (React/TypeScript) and backend (Node.js) components, ensuring proper data flow, state management, and error handling throughout the application.

## Architecture

### Component Overview

The bug fixes span multiple architectural layers:

**Frontend Layer (React/TypeScript)**:
- Admin template components
- Poster management components (edit/delete)
- Poster creation/editor components
- Landing page authentication controls
- Authentication state management (JWT token validation)

**Backend Layer (Node.js)**:
- Template API endpoints
- Poster CRUD API endpoints
- Authentication middleware
- File upload handling

**Data Flow**:
```
User Action → Frontend Component → API Request → Backend Endpoint → Database
                ↓                                        ↓
         State Update ← Response ← Validation/Processing
```

### Key Architectural Decisions

1. **Authentication Check Pattern**: Use a centralized authentication hook/utility to check JWT token validity across components
2. **Error Boundary Strategy**: Implement component-level error handling with user-friendly messages
3. **State Management**: Leverage existing state management (likely Redux/Context) for authentication and poster data
4. **API Error Handling**: Standardize error responses from backend with consistent structure

## Components and Interfaces

### Frontend Components

#### 1. Admin Template Section Components

**TemplateList Component**:
- Fetches templates from `/api/admin/templates`
- Displays template grid with preview images
- Handles loading and error states
- Props: `onTemplateSelect: (templateId: string) => void`

**TemplateManager Component**:
- Manages template CRUD operations
- Displays template details and edit controls
- Props: `templateId: string`, `onUpdate: () => void`

#### 2. Poster Management Components

**PosterCard Component**:
- Displays poster preview with edit/delete buttons
- Props: `poster: Poster`, `onEdit: (id: string) => void`, `onDelete: (id: string) => void`

**PosterEditor Component**:
- Loads existing poster data for editing
- Handles photo upload and content editing
- Saves changes via `/api/posters/:id`
- Props: `posterId: string`, `onSave: () => void`

**DeleteConfirmationDialog Component**:
- Shows confirmation before deletion
- Props: `isOpen: boolean`, `onConfirm: () => void`, `onCancel: () => void`

#### 3. Poster Creation Components

**PosterCreator Component**:
- Provides blank canvas for new posters
- Handles photo upload via `/api/posters/upload`
- Real-time preview of poster content
- Props: `onSave: (poster: Poster) => void`

**PhotoUploader Component**:
- Drag-and-drop or click-to-upload interface
- Image preview before upload
- Props: `onUpload: (file: File) => void`, `currentPhoto?: string`

#### 4. Landing Page Components

**LandingPage Component**:
- Checks authentication status on mount
- Conditionally renders "Login" or "Create Poster" button
- Uses `useAuth()` hook for authentication state

**AuthButton Component**:
- Renders appropriate button based on auth status
- Props: `isAuthenticated: boolean`

### Backend Endpoints

#### Template Endpoints

```typescript
GET /api/admin/templates
Response: { templates: Template[] }

GET /api/admin/templates/:id
Response: { template: Template }

PUT /api/admin/templates/:id
Body: { name: string, data: object }
Response: { template: Template }
```

#### Poster Endpoints

```typescript
GET /api/posters/:id
Response: { poster: Poster }

PUT /api/posters/:id
Body: { title: string, content: object, photoUrl?: string }
Response: { poster: Poster }

DELETE /api/posters/:id
Response: { success: boolean, message: string }

POST /api/posters
Body: { title: string, content: object, photoUrl?: string }
Response: { poster: Poster }

POST /api/posters/upload
Body: FormData with file
Response: { photoUrl: string }
```

#### Authentication Endpoints

```typescript
POST /api/auth/verify
Headers: { Authorization: "Bearer <token>" }
Response: { valid: boolean, user?: User }
```

### Interfaces and Types

```typescript
interface Template {
  id: string;
  name: string;
  previewUrl: string;
  data: object;
  createdAt: Date;
  updatedAt: Date;
}

interface Poster {
  id: string;
  userId: string;
  title: string;
  content: object;
  photoUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface User {
  id: string;
  email: string;
  role: 'user' | 'admin';
}

interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
}

interface ApiError {
  message: string;
  code: string;
  details?: object;
}
```

## Data Models

### Template Model (Backend)

```typescript
{
  id: string (UUID)
  name: string
  previewUrl: string (S3/storage URL)
  data: JSON (template configuration)
  createdAt: timestamp
  updatedAt: timestamp
}
```

### Poster Model (Backend)

```typescript
{
  id: string (UUID)
  userId: string (foreign key)
  title: string
  content: JSON (poster configuration)
  photoUrl: string | null (S3/storage URL)
  createdAt: timestamp
  updatedAt: timestamp
}
```

### Authentication Token (JWT)

```typescript
{
  userId: string
  email: string
  role: string
  iat: number (issued at)
  exp: number (expiration)
}
```

## Bug-Specific Root Causes and Fixes

### Bug 1: Admin Template Section Not Working

**Root Cause Analysis**:
- API endpoint may not be returning data correctly
- Frontend component may not be handling async data loading
- State management may not be updating template list
- Error handling may be silently failing

**Fix Strategy**:
1. Verify `/api/admin/templates` endpoint returns correct data structure
2. Add proper loading states in TemplateList component
3. Implement error boundaries for template section
4. Add retry logic for failed template loads
5. Ensure template data is properly mapped to UI components

### Bug 2: Poster Edit/Delete Not Working

**Root Cause Analysis**:
- Edit button may not be passing correct poster ID
- API endpoints may have authentication issues
- Delete confirmation may not be triggering API call
- State may not be updating after successful operations

**Fix Strategy**:
1. Verify edit button passes correct poster ID to editor
2. Ensure PosterEditor component loads existing data via `/api/posters/:id`
3. Implement proper DELETE request with confirmation dialog
4. Update local state after successful edit/delete
5. Add proper error handling for failed operations

### Bug 3: Poster Creation/Display Issues (Blank Poster)

**Root Cause Analysis**:
- Photo upload may be failing silently
- Photo URL may not be stored correctly in database
- Frontend may not be rendering photo from URL
- CORS or storage access issues may prevent photo loading

**Fix Strategy**:
1. Fix photo upload endpoint to return correct URL
2. Ensure photo URL is saved with poster data
3. Verify frontend renders photo from URL correctly
4. Add loading states for photo display
5. Implement fallback for missing photos
6. Check CORS configuration for photo storage

### Bug 4: Landing Page Authentication Issue

**Root Cause Analysis**:
- Authentication check may not be running on page load
- JWT token validation may be failing
- Conditional rendering logic may be incorrect
- Token expiration may not be handled

**Fix Strategy**:
1. Implement `useAuth()` hook to check token validity
2. Add authentication check on LandingPage mount
3. Implement conditional rendering based on `isAuthenticated` state
4. Handle expired tokens by treating user as non-authenticated
5. Add proper navigation for Login and Create Poster buttons



## Correctness Properties

A property is a characteristic or behavior that should hold true across all valid executions of a system - essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.

### Template Management Properties

**Property 1: Complete Template Data Return**
*For any* template request to the backend, the response should include all required fields (id, name, previewUrl, data, timestamps) with valid values.
**Validates: Requirements 1.2**

**Property 2: Template Selection Display**
*For any* template that is selected in the admin interface, the frontend should display the template details and management options.
**Validates: Requirements 1.3**

**Property 3: Template State Update Consistency**
*For any* template management action (create, update, delete), the system state should reflect the changes immediately after the operation completes.
**Validates: Requirements 1.5**

### Poster Edit Properties

**Property 4: Edit Workflow Completeness**
*For any* poster being edited, clicking the edit button should navigate to the editor with all poster fields populated with current data.
**Validates: Requirements 2.1, 2.2**

**Property 5: Save Button State**
*For any* poster in the editor, modifying any content field should enable the save button.
**Validates: Requirements 2.3**

**Property 6: Poster Update Persistence**
*For any* poster update operation, the backend should persist the changes to the database and return the updated poster data.
**Validates: Requirements 2.4**

### Poster Delete Properties

**Property 7: Delete Confirmation Display**
*For any* poster delete action, the frontend should display a confirmation dialog before proceeding with deletion.
**Validates: Requirements 3.1**

**Property 8: Deletion Completeness**
*For any* poster that is deleted, the poster should be removed from the database and become inaccessible to all users.
**Validates: Requirements 3.2, 3.5**

**Property 9: UI Update After Deletion**
*For any* successful poster deletion, the frontend should remove the poster from the display and show a success message.
**Validates: Requirements 3.3**

### Poster Creation Properties

**Property 10: Photo Display After Upload**
*For any* photo uploaded during poster creation, the frontend should display the photo in the poster preview.
**Validates: Requirements 4.2**

**Property 11: Real-time Content Rendering**
*For any* content added to a poster during creation, the frontend should render the content in real-time without requiring a save action.
**Validates: Requirements 4.3**

**Property 12: Poster Storage Completeness**
*For any* new poster saved, the backend should store all poster data including the photo URL and return the complete poster object.
**Validates: Requirements 4.4**

### Poster Display Properties

**Property 13: Complete Poster Loading**
*For any* existing poster that is opened, the system should load and display all poster content including photos with complete data from the backend.
**Validates: Requirements 5.1, 5.2**

**Property 14: Photo Rendering Accuracy**
*For any* poster containing a photo, the frontend should render the photo at the correct size and position as specified in the poster data.
**Validates: Requirements 5.3**

**Property 15: Independent Poster Rendering**
*For any* set of multiple posters displayed simultaneously, each poster should load and render independently without affecting other posters.
**Validates: Requirements 5.5**

### Authentication Properties

**Property 16: JWT Token Validation**
*For any* authentication check, the system should verify the JWT token validity including expiration and signature.
**Validates: Requirements 6.3**

### Error Handling Properties

**Property 17: Comprehensive Error Messaging**
*For any* operation failure, the system should display a user-friendly error message with actionable next steps, and for validation errors, highlight the specific fields requiring correction.
**Validates: Requirements 7.1, 7.4, 7.5**

## Error Handling

### Error Categories and Responses

**Network Errors**:
- Display: "Unable to connect. Please check your internet connection and try again."
- Action: Provide retry button
- Logging: Log error details for debugging

**Authentication Errors**:
- Display: "Your session has expired. Please log in again."
- Action: Redirect to login page
- Logging: Log token expiration/invalidity

**Validation Errors**:
- Display: Highlight invalid fields with specific error messages
- Action: Keep user on current page with data preserved
- Logging: Log validation failures for analytics

**Server Errors (5xx)**:
- Display: "Something went wrong on our end. Please try again later."
- Action: Provide retry button and support contact
- Logging: Log full error stack for investigation

**Not Found Errors (404)**:
- Display: "The requested [resource] was not found."
- Action: Provide navigation back to list view
- Logging: Log missing resource IDs

### Error Handling Implementation

**Frontend Error Boundaries**:
```typescript
<ErrorBoundary fallback={<ErrorDisplay />}>
  <TemplateSection />
</ErrorBoundary>
```

**API Error Interceptor**:
```typescript
axios.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      // Handle authentication error
      redirectToLogin();
    }
    return Promise.reject(error);
  }
);
```

**Component-Level Error Handling**:
```typescript
try {
  await api.updatePoster(posterId, data);
  showSuccess("Poster updated successfully");
} catch (error) {
  if (error.response?.status === 400) {
    showValidationErrors(error.response.data.errors);
  } else {
    showError("Failed to update poster. Please try again.");
  }
}
```

## Testing Strategy

### Dual Testing Approach

This feature requires both unit tests and property-based tests to ensure comprehensive coverage:

**Unit Tests**: Focus on specific examples, edge cases, and error conditions
- Test specific template loading scenarios
- Test poster edit/delete button click handlers
- Test photo upload with specific file types
- Test authentication state transitions
- Test error message display for specific error codes

**Property-Based Tests**: Verify universal properties across all inputs
- Test template data completeness with random template objects
- Test poster edit workflow with random poster data
- Test deletion completeness with random poster IDs
- Test photo rendering with random image URLs
- Test JWT validation with random tokens (valid/invalid/expired)

### Property-Based Testing Configuration

**Testing Library**: Use `fast-check` for TypeScript/JavaScript property-based testing

**Test Configuration**:
- Minimum 100 iterations per property test
- Each test tagged with feature name and property number
- Tag format: `// Feature: posterly-bug-fixes, Property N: [property text]`

**Example Property Test Structure**:
```typescript
import fc from 'fast-check';

// Feature: posterly-bug-fixes, Property 1: Complete Template Data Return
test('backend returns complete template data for any template', () => {
  fc.assert(
    fc.asyncProperty(
      fc.record({
        id: fc.uuid(),
        name: fc.string(),
        data: fc.object()
      }),
      async (template) => {
        const response = await api.getTemplate(template.id);
        expect(response).toHaveProperty('id');
        expect(response).toHaveProperty('name');
        expect(response).toHaveProperty('previewUrl');
        expect(response).toHaveProperty('data');
        expect(response).toHaveProperty('createdAt');
        expect(response).toHaveProperty('updatedAt');
      }
    ),
    { numRuns: 100 }
  );
});
```

### Test Coverage Requirements

**Frontend Components**:
- Template section: loading, display, error states
- Poster management: edit navigation, delete confirmation
- Poster creator: photo upload, content rendering
- Landing page: authentication-based button display

**Backend Endpoints**:
- Template endpoints: data completeness, error handling
- Poster endpoints: CRUD operations, validation
- Authentication: token validation, expiration handling

**Integration Tests**:
- End-to-end poster creation flow
- End-to-end poster edit flow
- End-to-end poster delete flow
- Authentication state management across components

### Edge Cases to Test

- Empty template list
- Poster with missing photo URL
- Expired JWT token
- Network timeout during upload
- Concurrent poster edits
- Large photo file uploads
- Special characters in poster content
- Invalid poster IDs
- Deleted poster access attempts
