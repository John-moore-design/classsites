# CanvasCritique

> The premier online training ground for visual artists and designers to master the art and science of constructive critique.

## Overview

CanvasCritique is a visual-first platform where artists and designers can:
- 🎨 **Submit artwork** for community critique
- ✏️ **Give visual feedback** using an annotation toolkit (pen tool, comment pins)
- 💬 **Learn critique skills** through structured prompts and evaluation
- 📊 **Track progress** with a visual portfolio and critique history

### The Key Differentiator

Unlike traditional feedback platforms, CanvasCritique lets you **show, not just tell**. Using our Fabric.js-powered annotation toolkit, you can draw directly on artwork, add comment pins, and provide visual feedback that's clear, actionable, and professional.

## Features (MVP - Phase 1)

### ✅ Implemented

- **User Authentication**
  - Email/password registration and login
  - Secure session management with NextAuth.js

- **Artwork Submission**
  - Upload images (JPG, PNG, GIF, WebP up to 10MB)
  - Categorize by discipline (Illustration, Graphic Design, UI/UX, etc.)
  - Add descriptions and tags

- **Visual Annotation Toolkit**
  - ✏️ Pen tool for freehand drawing
  - 💬 Comment pins for contextual feedback
  - 🎯 Select tool for managing annotations
  - Clear and delete tools

- **Critique System**
  - Structured critique prompts (Composition, Color Theory, Typography, etc.)
  - Visual annotations with optional written feedback
  - View and browse community critiques

- **Gallery & Discovery**
  - Browse artwork by category
  - See critique counts and engagement
  - Filter and search submissions

- **User Profiles**
  - Personal artwork portfolio
  - Track submissions and critiques received

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Database**: SQLite with Prisma ORM
- **Authentication**: NextAuth.js v5
- **UI**: Tailwind CSS
- **Canvas**: Fabric.js for annotations

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd classsites
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**

   The `.env` file is already configured with defaults:
   ```env
   DATABASE_URL="file:./dev.db"
   NEXTAUTH_SECRET="your-secret-key-change-in-production"
   NEXTAUTH_URL="http://localhost:3000"
   ```

   **Important**: For production, generate a secure secret:
   ```bash
   openssl rand -base64 32
   ```

4. **Initialize the database**
   ```bash
   npm run db:generate
   npm run db:push
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**

   Navigate to [http://localhost:3000](http://localhost:3000)

## Usage Guide

### For Artists (Getting Feedback)

1. **Register an account** at `/auth/register`
2. **Submit your artwork** at `/submit`
   - Upload an image
   - Add a title and description
   - Select the appropriate category
3. **View your submission** in the gallery at `/dashboard`
4. **Check for critiques** by clicking on your artwork

### For Critiquers (Giving Feedback)

1. **Browse the gallery** at `/dashboard`
2. **Select an artwork** to critique
3. **Click "Give Critique"**
4. **Choose a critique focus** (Composition, Color Theory, etc.)
5. **Use the annotation tools**:
   - Select the **Pen tool** to draw feedback directly on the image
   - Use **Comment pins** to add contextual notes
   - Add written feedback in the text area
6. **Submit your critique** to help the artist improve

## Project Structure

```
classsites/
├── app/                      # Next.js App Router pages
│   ├── api/                  # API routes
│   ├── auth/                # Auth pages (login, register)
│   ├── dashboard/           # Main gallery
│   ├── submit/              # Artwork submission
│   ├── critique/[id]/       # Critique view/creation
│   └── profile/             # User profile
├── components/              # React components
│   ├── ui/                  # UI primitives
│   ├── critique/            # Critique components
│   │   └── annotation-canvas.tsx  # Fabric.js annotation toolkit
│   └── layout/              # Layout components
├── lib/                     # Utility functions
├── prisma/                  # Database schema
└── public/uploads/          # Uploaded artwork images
```

## Roadmap

### Phase 2: Professional Toolkit (Planned)

- [ ] Advanced annotation tools (shapes, measurement, color picker)
- [ ] Framework overlays (Rule of Thirds, Golden Ratio)
- [ ] Detailed "Critique the Critique" evaluation system
- [ ] Pro subscription tier

### Phase 3: Community & Ecosystem (Planned)

- [ ] Private studio groups for teams
- [ ] Mentor matching program
- [ ] Portfolio integration
- [ ] Mobile app

---

**CanvasCritique** - Where the quality of your feedback is as important as the quality of your portfolio.
