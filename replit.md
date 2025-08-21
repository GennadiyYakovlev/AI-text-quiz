# AI-Powered Proverb Quiz Application

## Project Overview
An AI-powered quiz application that generates images from proverbs and tests gamedev specialists with a scoring system. The app creates visual interpretations of proverbs using AI image generation and presents multiple-choice questions to users.

## Target Audience
Game development specialists

## Core Features
- AI image generation from proverbs
- Text input for proverb identification
- Similarity-based scoring system (0-100%)
- Real-time feedback with explanation
- Single question format for focused learning

## Project Architecture
- **Frontend**: React with TypeScript, Vite, shadcn/ui, Tailwind CSS
- **Backend**: Express.js with TypeScript
- **Storage**: In-memory storage (MemStorage)
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query for server state
- **Image Generation**: AI-powered image generation tool

## User Preferences
- Focus on gamedev specialists as target audience
- No achievements system (removed per user request)
- Emphasis on visual proverb interpretation
- Scoring-focused gameplay

## Recent Changes
- Simplified interface to single question format (removed progress section)
- Replaced multiple choice questions with text input fields
- Implemented similarity-based scoring algorithm (0-100%)
- Updated scoring system: 3 points for 90%+, 2 points for 70%+, 1 point for 50%+
- Enhanced feedback system showing similarity percentage and user vs correct answers
- Streamlined UI for focused single-question experience
- Integrated rules from questionRules file for generating distorted Russian proverbs
- Added gamedev position and random object substitution system
- Updated interface to Russian language for proverb questions

## Development Status
- Core functionality implemented with text input quiz system
- Similarity scoring algorithm integrated
- Frontend updated with new text input interface
- Needs OpenAI API key for AI image generation and explanations