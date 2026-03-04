# Design Document: Posterly Frontend

## Overview

The Posterly frontend is a React-based single-page application (SPA) built with TypeScript and Vite. It provides an intuitive web interface for poster generation, editing, and management. The application follows a component-based architecture with centralized state management, integrating with the Posterly backend API for all data operations.

**Key Design Principles:**
- Component reusability and composition
- Type safety with TypeScript
- Declarative UI with React
- Centralized state management for auth and poster data
- API-first integration with backend
- Mobile-first responsive design
- Progressive enhancement for canvas features

## Architecture

### High-Level Architecture

```mermaid
graph TB
    Browser[Browser] --> App[React Application]
    App --> Router[React Router]
    Router --> Pages[Page Components]
    Pages --> Components[Reusable Components]
    Components --> Store[Zustand Store]
    Components --> API[API Client]
    API --> Backend[Backend API]
    Store --> LocalStorage[localStorage]
```

### Application Layers

1. **Presentation Layer**: React components (pages, layouts, UI components)
2. **State Management Layer**: Zustand stores for auth and poster state
3. **API Integration Layer**: Axios-based API client with interceptors
4. **Routing Layer**: React Router with protected route wrappers
5. **Validation Layer**: Zod schemas for form validation

### Directory Structure

```
src/
├── components/          # Reusable UI components
│   ├── ui/             # Base UI components (Button, Input, Card, etc.)
│   ├── layout/         # Layout components (Header, Footer, Sidebar)
│   └── poster/         # Poster-specific components
├── pages/              # Page components (routes)
│   ├── Landing.tsx
│   ├── Login.tsx
│   ├── Register.tsx
│   ├── Dashboard.tsx
│   ├── CreatePoster.tsx
│   ├── EditPoster.tsx
│   └── admin/          # Admin pages
├── stores/             # Zustand stores
│   ├── authStore.ts
│   └── posterStore.ts
├── api/                # API client and endpoints
│   ├── client.ts       # Axios instance with interceptors
│   ├── auth.ts         # Auth API calls
│   ├── posters.ts      # Poster API calls
│   ├── templates.ts    # Template API calls
│   └── admin.ts        # Admin API calls
├── hooks/              # Custom React hooks
│   ├── useAuth.ts
│   ├── usePosters.ts
│   └── useCanvas.ts
├── types/              # TypeScript type definitions
│   └── index.ts
├── utils/              # Utility functions
│   ├── validation.ts   # Zod schemas
│   └── canvas.ts       # Canvas helper functions
├── routes/             # Route configuration
│   ├── ProtectedRoute.tsx
│   └── AdminRoute.tsx
└── App.tsx             # Root component
```

## Components and Interfaces

### Core Components

#### 1. App Component
- Root component that sets up routing and global providers
- Initializes auth state on mount
- Provides error boundary for the entire application

#### 2. Protected Route Components

**ProtectedRoute**:
- Wraps routes requiring authentication
- Checks auth state before rendering
- Redirects to login with return URL if unauthenticated
- Passes through to child component if authenticated

**AdminRoute**:
- Extends ProtectedRoute with admin role check
- Verifies user has admin role
- Redirects to dashboard if non-admin
- Displays error notification on unauthorized access

#### 3. Page Components

**Landing Page**:
- Hero section with value proposition
- Template gallery preview (read-only)
- CTA buttons for registration and poster creation
- Responsive layout with mobile optimization

**Login/Register Pages**:
- Form components with validation
- Error message display
- Loading states during submission
- Redirect logic after successful auth

**Dashboard Page**:
- Navigation header with Create/My Posters/Logout
- Poster grid with pagination
- Poster card components with actions
- Empty state when no posters exist

**Create Poster Page**:
- Prompt input form with validation
- Generate button with loading state
- Error handling and retry logic
- Navigation to editor on success

**Edit Poster Page (Canvas Editor)**:
- Canvas component with Fabric.js/Konva.js
- Text editing controls (font size, color)
- Background color picker
- Save and Download buttons
- Auto-save indicator

**Admin Pages**:
- User Management: table with delete actions
- Template Management: CRUD interface for templates
- Statistics: dashboard with metrics

#### 4. Reusable UI Components

**Button**: Variants (primary, secondary, danger), sizes, loading state
**Input**: Text, email, password types with validation display
**Card**: Container for poster cards and content sections
**Modal**: Confirmation dialogs and forms
**Toast**: Success/error notifications
**Loader**: Spinner and skeleton loaders
**ColorPicker**: Color selection for text and background

### API Client Architecture

#### Axios Instance Configuration

```typescript
// Base configuration
const apiClient = axios.create({
  baseURL: 'http://localhost:3000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor: Add JWT token
apiClient.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: Handle 401 errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearAuthState();
      redirectToLogin();
    }
    return Promise.reject(error);
  }
);
```

#### API Module Structure

Each API module exports typed functions:
- **auth.ts**: register, login, logout, getCurrentUser
- **posters.ts**: generatePoster, getPosters, getPoster, updatePoster, deletePoster, downloadPoster
- **templates.ts**: getTemplates, getTemplate, createTemplate, updateTemplate, deleteTemplate
- **admin.ts**: getUsers, deleteUser, getStats

### State Management

#### Auth Store (Zustand)

```typescript
interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Actions
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  initializeAuth: () => Promise<void>;
  clearAuth: () => void;
}
```

**Responsibilities:**
- Manage authentication state
- Store and retrieve JWT token from localStorage
- Provide auth actions to components
- Handle token validation on app initialization

#### Poster Store (Zustand)

```typescript
interface PosterState {
  posters: Poster[];
  currentPoster: Poster | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  fetchPosters: (page: number) => Promise<void>;
  generatePoster: (prompt: string) => Promise<Poster>;
  updatePoster: (id: string, data: PosterUpdate) => Promise<void>;
  deletePoster: (id: string) => Promise<void>;
  setCurrentPoster: (poster: Poster) => void;
  clearError: () => void;
}
```

**Responsibilities:**
- Manage poster collection state
- Handle poster CRUD operations
- Track current poster being edited
- Manage loading and error states

### Routing Structure

```typescript
// Route configuration
const routes = [
  { path: '/', element: <Landing />, public: true },
  { path: '/login', element: <Login />, public: true },
  { path: '/register', element: <Register />, public: true },
  { path: '/dashboard', element: <ProtectedRoute><Dashboard /></ProtectedRoute> },
  { path: '/create', element: <ProtectedRoute><CreatePoster /></ProtectedRoute> },
  { path: '/edit/:id', element: <ProtectedRoute><EditPoster /></ProtectedRoute> },
  { path: '/admin/users', element: <AdminRoute><UserManagement /></AdminRoute> },
  { path: '/admin/templates', element: <AdminRoute><TemplateManagement /></AdminRoute> },
  { path: '/admin/stats', element: <AdminRoute><Statistics /></AdminRoute> }
];
```

## Data Models

### Frontend Type Definitions

#### User Types

```typescript
interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
  createdAt: string;
}

interface RegisterData {
  email: string;
  password: string;
  name: string;
}

interface LoginData {
  email: string;
  password: string;
}

interface AuthResponse {
  token: string;
  user: User;
}
```

#### Poster Types

```typescript
interface Poster {
  id: string;
  userId: string;
  title: string;
  prompt: string;
  imageUrl: string;
  canvasData: CanvasData;
  createdAt: string;
  updatedAt: string;
}

interface CanvasData {
  width: number;
  height: number;
  backgroundColor: string;
  textElements: TextElement[];
}

interface TextElement {
  id: string;
  text: string;
  x: number;
  y: number;
  fontSize: number;
  fontFamily: string;
  color: string;
  rotation: number;
}

interface PosterUpdate {
  title?: string;
  canvasData?: CanvasData;
}

interface GeneratePosterRequest {
  prompt: string;
  templateId?: string;
}
```

#### Template Types

```typescript
interface Template {
  id: string;
  name: string;
  description: string;
  thumbnailUrl: string;
  config: TemplateConfig;
  createdAt: string;
}

interface TemplateConfig {
  width: number;
  height: number;
  backgroundColor: string;
  defaultTextElements: Omit<TextElement, 'id'>[];
}
```

#### Admin Types

```typescript
interface AdminStats {
  totalUsers: number;
  totalPosters: number;
  activeUsers: number;
  postersToday: number;
}

interface UserListItem {
  id: string;
  email: string;
  name: string;
  role: string;
  createdAt: string;
  posterCount: number;
}
```

### Form Validation Schemas (Zod)

```typescript
// Registration validation
const registerSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().min(2, 'Name must be at least 2 characters')
});

// Login validation
const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required')
});

// Poster prompt validation
const posterPromptSchema = z.object({
  prompt: z.string().trim().min(1, 'Prompt cannot be empty')
});

// Template creation validation
const templateSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  config: z.object({
    width: z.number().positive(),
    height: z.number().positive(),
    backgroundColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid hex color')
  })
});
```

### Canvas Integration

#### Canvas Library Selection: Fabric.js

**Rationale**: Fabric.js provides:
- Rich text editing capabilities
- Object manipulation (drag, resize, rotate)
- Event handling for user interactions
- Export to PNG/JPEG
- Good TypeScript support

#### Canvas Manager Interface

```typescript
interface CanvasManager {
  // Initialization
  initialize(container: HTMLElement, poster: Poster): void;
  
  // Text operations
  addTextElement(text: string, position: { x: number; y: number }): string;
  updateTextElement(id: string, updates: Partial<TextElement>): void;
  deleteTextElement(id: string): void;
  selectTextElement(id: string): void;
  
  // Canvas operations
  setBackgroundColor(color: string): void;
  exportToPNG(): Blob;
  getCanvasData(): CanvasData;
  loadCanvasData(data: CanvasData): void;
  
  // Event handlers
  onTextChange(callback: (id: string, text: string) => void): void;
  onSelectionChange(callback: (id: string | null) => void): void;
}
```

## Error Handling

### Error Classification

1. **Validation Errors**: Client-side form validation failures
2. **Authentication Errors**: 401 responses, invalid tokens
3. **Authorization Errors**: 403 responses, insufficient permissions
4. **Not Found Errors**: 404 responses, missing resources
5. **Server Errors**: 500 responses, backend failures
6. **Network Errors**: Connection failures, timeouts

### Error Handling Strategy

#### API Error Handler

```typescript
interface ApiError {
  status: number;
  message: string;
  code?: string;
}

function handleApiError(error: AxiosError): ApiError {
  if (error.response) {
    // Server responded with error status
    return {
      status: error.response.status,
      message: error.response.data?.message || getDefaultMessage(error.response.status),
      code: error.response.data?.code
    };
  } else if (error.request) {
    // Request made but no response
    return {
      status: 0,
      message: 'Network error. Please check your connection.',
      code: 'NETWORK_ERROR'
    };
  } else {
    // Request setup error
    return {
      status: 0,
      message: 'An unexpected error occurred.',
      code: 'UNKNOWN_ERROR'
    };
  }
}
```

#### Error Display Strategy

- **Form Errors**: Display inline below the relevant field
- **API Errors**: Display toast notification with error message
- **Critical Errors**: Display error boundary with reload option
- **Network Errors**: Display banner with retry button
- **Validation Errors**: Display immediately on blur or submit

#### Error Recovery

- **401 Errors**: Clear auth state, redirect to login, preserve return URL
- **Network Errors**: Provide retry button, cache failed requests
- **500 Errors**: Log to console, display generic message, provide support contact
- **Validation Errors**: Highlight field, display message, prevent submission

### Error Boundaries

```typescript
// Root error boundary for catastrophic failures
<ErrorBoundary fallback={<ErrorPage />}>
  <App />
</ErrorBoundary>

// Route-level error boundaries for page-specific errors
<ErrorBoundary fallback={<RouteError />}>
  <Route />
</ErrorBoundary>
```

## Testing Strategy

### Dual Testing Approach

The Posterly frontend will use both unit testing and property-based testing to ensure comprehensive coverage:

- **Unit Tests**: Verify specific examples, edge cases, component rendering, and user interactions
- **Property Tests**: Verify universal properties across all inputs, especially for validation, state management, and data transformations

Both approaches are complementary and necessary for comprehensive coverage. Unit tests catch concrete bugs and verify specific behaviors, while property tests verify general correctness across a wide range of inputs.

### Testing Stack

- **Test Runner**: Vitest (fast, Vite-native)
- **Component Testing**: React Testing Library
- **Property-Based Testing**: fast-check (JavaScript/TypeScript PBT library)
- **Mocking**: MSW (Mock Service Worker) for API mocking

### Unit Testing Focus

Unit tests should focus on:
- Component rendering with specific props
- User interaction flows (click, type, submit)
- Edge cases (empty states, error states)
- Integration between components
- Specific error conditions

Avoid writing too many unit tests for scenarios that property tests can cover (e.g., testing every possible input variation).

### Property-Based Testing Configuration

- **Minimum iterations**: 100 per property test
- **Tag format**: `// Feature: posterly-frontend, Property {number}: {property_text}`
- Each correctness property from the design document MUST be implemented as a SINGLE property-based test
- Property tests should use fast-check's arbitrary generators for comprehensive input coverage

### Test Organization

```
src/
├── components/
│   └── __tests__/
│       ├── Button.test.tsx
│       └── PosterCard.test.tsx
├── stores/
│   └── __tests__/
│       ├── authStore.test.ts
│       └── authStore.properties.test.ts  # Property-based tests
├── utils/
│   └── __tests__/
│       ├── validation.test.ts
│       └── validation.properties.test.ts
└── pages/
    └── __tests__/
        └── Dashboard.test.tsx
```

### Testing Priorities

1. **Critical Path**: Auth flow, poster generation, canvas editing
2. **State Management**: Auth store, poster store state transitions
3. **Validation**: Form validation, input sanitization
4. **Error Handling**: API error responses, network failures
5. **UI Components**: Rendering, interactions, accessibility



## Correctness Properties

A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.

### Property 1: Protected Route Access Control

For any protected route and any unauthenticated user, attempting to access the route should redirect to the login page with the original URL preserved as a return parameter.

**Validates: Requirements 1.5, 3.1**

### Property 2: Authentication Token Storage

For any successful authentication response (login or register), the Frontend_Application should store the JWT token in both the auth store and localStorage.

**Validates: Requirements 2.1, 2.2**

### Property 3: Authentication Redirect

For any successful authentication with a preserved return URL, the Frontend_Application should redirect to that URL; otherwise, it should redirect to the dashboard.

**Validates: Requirements 2.3, 3.3**

### Property 4: Logout Clears State

For any authenticated state, performing logout should clear the JWT token from both the store and localStorage, and redirect to the landing page.

**Validates: Requirements 2.4**

### Property 5: Invalid Token Handling

For any invalid or expired JWT token, the Frontend_Application should clear the auth state and treat the user as unauthenticated.

**Validates: Requirements 2.6**

### Property 6: Secure Error Messages

For any invalid login credentials, the error message displayed should be user-friendly and should not contain sensitive information like "user not found" or "wrong password" (should use generic "Invalid credentials").

**Validates: Requirements 2.7**

### Property 7: Admin Access Control

For any admin-only route and any authenticated non-admin user, attempting to access the route should redirect to the user dashboard with an error notification.

**Validates: Requirements 3.2**

### Property 8: API Request Authorization

For any API request to a protected endpoint, the request headers should include the JWT token in the Authorization header with Bearer scheme.

**Validates: Requirements 3.4**

### Property 9: 401 Response Handling

For any API response with 401 status, the Frontend_Application should clear the auth state and redirect to the login page.

**Validates: Requirements 3.5, 9.2**

### Property 10: Poster Card Display

For any poster object, the rendered poster card should contain the thumbnail image, title text, and formatted created date.

**Validates: Requirements 4.3**

### Property 11: Poster Actions Navigation

For any poster in the user's collection, clicking the Edit action should navigate to the Canvas_Editor with that poster's ID in the URL.

**Validates: Requirements 4.4**

### Property 12: Delete Confirmation Required

For any delete operation (poster, user, or template), the Frontend_Application should display a confirmation prompt before sending the DELETE request to the backend.

**Validates: Requirements 4.5, 7.3, 7.7**

### Property 13: Download Triggers Browser

For any poster, clicking the Download action should fetch the poster file from the backend and trigger the browser's download mechanism.

**Validates: Requirements 4.6**

### Property 14: Valid Prompt Submission

For any non-empty, trimmed prompt string, submitting the poster generation form should send a POST request to /api/posters/generate with the prompt in the request body.

**Validates: Requirements 5.2**

### Property 15: Generation Success Navigation

For any successful poster generation response, the Frontend_Application should navigate to the Canvas_Editor with the generated poster data loaded.

**Validates: Requirements 5.4**

### Property 16: Generation Error Recovery

For any poster generation failure response, the Frontend_Application should display an error message and keep the generation form accessible for retry.

**Validates: Requirements 5.5**

### Property 17: Whitespace Prompt Rejection

For any string composed entirely of whitespace characters, submitting the poster generation form should be prevented and a validation error should be displayed.

**Validates: Requirements 5.6**

### Property 18: Canvas Initialization

For any poster data loaded into the Canvas_Editor, the canvas should render with the poster image as background and all text elements as editable objects positioned according to their coordinates.

**Validates: Requirements 6.1**

### Property 19: Text Element Selection

For any text element on the canvas, clicking it should enable editing mode and display the text editing controls.

**Validates: Requirements 6.2**

### Property 20: Canvas State Reflects Changes

For any modification to canvas properties (text content, font size, color, background color, or position), the canvas should update immediately to reflect the change.

**Validates: Requirements 6.3, 6.4, 6.5, 6.6, 6.7**

### Property 21: Canvas Save Persistence

For any canvas state, clicking Save should send a PUT request to /api/posters/:id with the current canvas data serialized correctly.

**Validates: Requirements 6.8**

### Property 22: Canvas Export to PNG

For any canvas state, clicking Download should export the canvas as a valid PNG file and trigger the browser download.

**Validates: Requirements 6.9**

### Property 23: Unsaved Changes Warning

For any canvas state with unsaved changes, attempting to navigate away should display a confirmation prompt before allowing navigation.

**Validates: Requirements 15.2**

### Property 24: Manual Save Confirmation

For any canvas state, clicking the Save button should immediately persist changes to the backend and display a success confirmation.

**Validates: Requirements 15.5**

### Property 25: Email Validation

For any string that does not match valid email format (missing @, invalid domain, etc.), the email input field should display a validation error message.

**Validates: Requirements 8.2**

### Property 26: Password Length Validation

For any password string with length less than 8 characters, the password input field should display a validation error message.

**Validates: Requirements 8.3**

### Property 27: Required Field Validation

For any required form field that is empty when blurred, the field should display a "required field" error message.

**Validates: Requirements 8.4**

### Property 28: Form Submit State

For any form, the submit button should be enabled if and only if all fields are valid according to their validation rules.

**Validates: Requirements 8.5, 8.6**

### Property 29: HTTP Error Message Display

For any HTTP error response (400, 403, 404, 500), the Frontend_Application should display an appropriate error message corresponding to the status code.

**Validates: Requirements 9.1, 9.3, 9.4, 9.5**

### Property 30: Network Error Recovery

For any network request failure due to connectivity issues, the Frontend_Application should display a "Network Error" message with a retry button.

**Validates: Requirements 9.6**

### Property 31: Error Logging

For any error that occurs in the application, the error details should be logged to the browser console.

**Validates: Requirements 9.7**

### Property 32: Loading Indicator Display

For any API request in progress, the Frontend_Application should display a loading indicator until the request completes or fails.

**Validates: Requirements 10.1**

### Property 33: Form Submission Disabled State

For any form being submitted, the submit button should be disabled and display a loading state until the submission completes.

**Validates: Requirements 10.3**

### Property 34: Success Notification Display

For any operation that completes successfully, the Frontend_Application should display a success notification that auto-dismisses after 3 seconds.

**Validates: Requirements 10.4**

### Property 35: Skeleton Loader Display

For any page with data being fetched, the Frontend_Application should display skeleton loaders until the data is loaded.

**Validates: Requirements 10.5**

### Property 36: Touch Target Minimum Size

For any interactive element rendered on mobile viewport (width < 768px), the element should have minimum dimensions of 44x44 pixels for touch accessibility.

**Validates: Requirements 11.5**

### Property 37: State Change Notification

For any change to Auth_State in the global store, all subscribed components should receive the updated state.

**Validates: Requirements 12.2**

### Property 38: Token Persistence Round Trip

For any JWT token stored to localStorage, retrieving it should return the same token value.

**Validates: Requirements 12.3**

### Property 39: Interactive Element Accessibility

For any interactive element (button, link, input), the element should have an appropriate ARIA label or accessible name.

**Validates: Requirements 13.1**

### Property 40: Modal Focus Trap

For any modal or dialog that is open, pressing Tab should cycle focus only among elements within the modal, not elements outside it.

**Validates: Requirements 13.3**

### Property 41: Error Announcement

For any error that occurs, the error message should be announced to screen readers via an ARIA live region.

**Validates: Requirements 13.4**

### Property 42: Color Contrast Compliance

For any text element in the application, the color contrast ratio between text and background should be at least 4.5:1.

**Validates: Requirements 13.5**

### Property 43: API Response Caching

For any API request that is repeated within the cache validity period, the Frontend_Application should return the cached response without making a new network request.

**Validates: Requirements 14.3**

### Property 44: Auto-Save Debouncing

For any sequence of rapid canvas changes within a 30-second window, only one auto-save API call should be made after the last change.

**Validates: Requirements 14.5**

### Property 45: Template Creation API Call

For any valid template data submitted by an admin, the Frontend_Application should send a POST request to /api/templates with the template data correctly serialized.

**Validates: Requirements 7.5**

### Property 46: Template Update API Call

For any template and any valid update data submitted by an admin, the Frontend_Application should send a PUT request to /api/templates/:id with the updated data.

**Validates: Requirements 7.6**

