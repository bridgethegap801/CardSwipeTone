# MagStripe Audio Generator

## Overview

A full-stack web application for generating magnetic stripe card swipe audio files. The application allows users to configure track data for magnetic stripe cards (tracks 1, 2, and 3) and generate realistic audio files that simulate the sound of card swipes. Built with React frontend, Express backend, and uses the Web Audio API for client-side audio synthesis.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React SPA**: Single-page application built with React 18 and TypeScript
- **UI Framework**: shadcn/ui components with Radix UI primitives for accessibility
- **Styling**: Tailwind CSS with Material Design color scheme and custom CSS variables
- **Form Management**: React Hook Form with Zod validation for type-safe form handling
- **State Management**: TanStack Query for server state management and data fetching
- **Routing**: Wouter for lightweight client-side routing
- **Audio Processing**: Web Audio API for real-time audio synthesis and playback

### Backend Architecture
- **Express.js Server**: RESTful API server with TypeScript
- **Development Setup**: Vite integration for hot module replacement in development
- **Session Management**: Placeholder for session handling with connect-pg-simple
- **Storage Interface**: Abstracted storage layer with in-memory implementation for user data
- **API Structure**: Organized route registration system with centralized error handling

### Data Storage Solutions
- **Database**: Configured for PostgreSQL with Drizzle ORM
- **Migration System**: Drizzle Kit for database schema management
- **Current Implementation**: In-memory storage for development with interface for easy database integration
- **Schema Location**: Shared schema definitions in `/shared/schema.ts`

### Audio Synthesis System
- **Magnetic Stripe Encoding**: Custom implementation of F2F (Frequency/Frequency) encoding for all three tracks
- **Track Specifications**: Support for industry-standard track formats with different bit rates and character sets
- **Audio Quality Options**: Clean, realistic, and noisy audio generation modes
- **Format Support**: WAV and MP3 export capabilities with configurable sample rates
- **Real-time Processing**: Client-side audio generation and preview with waveform visualization

### Component Architecture
- **Modular Design**: Separated concerns with TrackInput, AudioPreview, and WaveformVisualizer components
- **Form Validation**: Zod schemas for track data and audio settings validation
- **Audio Controls**: Custom audio player with volume control, progress tracking, and playback controls
- **File Management**: Blob-based file handling for downloadable audio files

### Build and Development
- **Build System**: Vite for frontend bundling with esbuild for backend compilation
- **TypeScript**: Full TypeScript support across frontend, backend, and shared code
- **Development**: Hot reload for both frontend and backend with integrated development server
- **Production**: Optimized builds with static asset serving

## External Dependencies

### Core Framework Dependencies
- **@neondatabase/serverless**: PostgreSQL database connectivity for serverless environments
- **drizzle-orm**: Type-safe ORM for database operations
- **express**: Web application framework for the backend API

### Frontend UI Dependencies
- **@radix-ui/react-***: Comprehensive set of accessible UI primitives (accordion, dialog, select, etc.)
- **@tanstack/react-query**: Server state management and data fetching
- **react-hook-form**: Form state management and validation
- **@hookform/resolvers**: Integration between React Hook Form and validation libraries

### Audio and Media Processing
- **Web Audio API**: Native browser API for audio synthesis and processing (no external dependencies)
- **embla-carousel-react**: Carousel component for UI interactions

### Development and Build Tools
- **vite**: Frontend build tool and development server
- **drizzle-kit**: Database migration and schema management tool
- **tsx**: TypeScript execution for development server
- **esbuild**: Fast JavaScript bundler for production builds

### Styling and UI Enhancement
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Utility for creating variant-based component APIs
- **clsx**: Utility for constructing className strings conditionally
- **lucide-react**: Icon library for consistent iconography

### Validation and Type Safety
- **zod**: Runtime type validation and schema definition
- **drizzle-zod**: Integration between Drizzle ORM and Zod validation

### Utility Libraries
- **date-fns**: Date manipulation and formatting utilities
- **nanoid**: Unique ID generation for file naming and tracking