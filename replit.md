# BlueBoxy - Relationship Management App

## Overview
BlueBoxy is a relationship management application built with React and Express, designed to strengthen user relationships. It provides personalized recommendations, message suggestions, and activity planning based on personality assessments. The application features a mobile-first design with a dark mode UI. Key capabilities include comprehensive personality assessments, AI-driven recommendations (messages, activities, gifts), and multi-provider calendar integration for seamless event scheduling. The project aims to integrate psychological frameworks like Five Love Languages, Enneagram, and Attachment Theory to create authentic and emotionally resonant interactions.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### UI/UX Decisions
- **Design**: Mobile-first, responsive design with dark mode.
- **Styling**: Tailwind CSS with glassmorphism effects for a modern aesthetic.
- **Navigation**: Bottom navigation bar for mobile-friendly thumb access.
- **Components**: Radix UI for accessible and customizable components.

### Technical Implementations
- **Frontend**: React 18 with TypeScript, Wouter for routing, TanStack Query for server state.
- **Backend**: Express.js with TypeScript, RESTful API.
- **Database**: PostgreSQL with Drizzle ORM for user profiles, assessment responses, preferences, and AI-related data.
- **Authentication**: Simplified session management using localStorage.
- **Build**: Vite for frontend, esbuild for backend.
- **AI Integration**: OpenAI (GPT-4o) for dynamic content generation (messages, activities, gifts, advice, timing analysis, personality insights).
- **Notification System**: Chronos for personality-driven push notifications with scheduled cron jobs, quiet hours, and frequency controls.
- **Data Storage**: Hybrid approach with PostgreSQL for persistent user and application data, and localStorage for client-side session management.

### Feature Specifications
- **User Management**: Registration, profile management, partner tracking, onboarding flow.
- **Personality Assessment**: Multi-question assessment determining 8 personality types, stored responses, and personality-based recommendations.
- **Recommendation Engine**: AI-powered activity, message, and gift recommendations based on user personality, preferences, and location.
- **Activity Management**: Curated activity database, personality-matched suggestions, categorization, and scheduling.
- **Calendar & Scheduling**: Multi-provider calendar integration (Google, Outlook, Apple, Yahoo) via OAuth, event management, and reminders.
- **AI Training System**: Modular services for personality framework knowledge base, prompt engineering, context-aware system prompts, user feedback tracking, interaction history, mood indicators, and personalized learning insights.

## External Dependencies

- **Database**: Neon Database (PostgreSQL hosting), `@neondatabase/serverless`
- **ORM**: `drizzle-orm`
- **State Management**: `@tanstack/react-query`
- **UI Components**: `@radix-ui/react-*`
- **Styling**: `tailwindcss`
- **Routing**: `wouter`
- **Build Tools**: `vite`, `esbuild`
- **Language**: `typescript`, `tsx`
- **Form Management**: `react-hook-form`
- **Schema Validation**: `zod`
- **AI Service**: OpenAI API (GPT-4o)
- **Location Data**: AI-generated recommendations using real venue data (Foursquare integration pending API key setup)