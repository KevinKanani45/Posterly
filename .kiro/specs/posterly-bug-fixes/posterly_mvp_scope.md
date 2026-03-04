# Posterly -- MVP Scope & Development Structure

## 🎯 MVP Goal

Validate the core hypothesis: \> Users want AI to generate
marketing-ready posters without design effort.

Focus on: - AI Poster Creation - Fast generation - Simple editing &
export

Out of Scope (Phase 1): - Enterprise governance - Approval workflows -
Bulk personalization - Advanced analytics

------------------------------------------------------------------------

## 👤 MVP User Roles

### 1️⃣ End User (Web + Mobile Web)

Target Users: - Small business owners - Social media sellers -
Freelancers

Capabilities: - Signup / Login - Create poster using AI - Edit
text/content - Download/export - View poster history

------------------------------------------------------------------------

### 2️⃣ Admin (Simple Panel)

Capabilities: - Manage users - View generation stats - Manage
templates - Control AI prompt/config

Note: No complex RBAC or organization roles in MVP.

------------------------------------------------------------------------

## 🧭 MVP User Flow

### 🟢 Poster Creation Flow

1.  User signs in
2.  Clicks "Create Poster"
3.  Fills structured form:
    -   Business Name
    -   Offer/Title
    -   Description
    -   CTA
    -   Brand Color (optional)
4.  Backend Flow: Prompt → AI → Structured JSON → Layout Engine → Poster
5.  Poster Preview:
    -   Edit text
    -   Regenerate layout
6.  Export:
    -   PNG
    -   JPG

------------------------------------------------------------------------

### 🔵 Poster History Flow

-   My Posters list
-   Re-download
-   Duplicate poster

------------------------------------------------------------------------

### 🟣 Admin Flow (Minimal)

-   Template CRUD
-   Prompt configuration
-   User list
-   Usage stats

------------------------------------------------------------------------

## 🌐 Platform Scope

### Web App (Primary)

-   Desktop responsive
-   Mobile responsive (PWA style)
-   Fast iteration focus

### Mobile App

-   NOT included in MVP
-   Future milestone

### Admin Panel

-   Lightweight web admin only

------------------------------------------------------------------------

## 🧩 MVP Features Checklist

### ✅ Creative Engine (Core)

-   Structured Prompt Processing
-   Layout Rendering
-   Editable Canvas (basic)
-   Regenerate variations

### ⚠️ Marketing Intelligence (Limited)

-   Caption generator (optional)

### ❌ Governance & Workflow (Later Phase)

-   Organization accounts
-   Approval workflow
-   Brand locking
-   Bulk personalization

------------------------------------------------------------------------

## 🏗 Suggested Backend Modules

/modules - auth - user - poster - template - ai-engine - export - admin

------------------------------------------------------------------------

## 🗄 Suggested Database Tables (MVP)

-   users
-   posters
-   poster_versions
-   templates
-   ai_requests (logging)

------------------------------------------------------------------------

## 🧠 Product Strategy Reminder

Build: "ChatGPT for Posters"

Avoid: "Mini Canva"

Focus on: AI → Structured Layout → Export
