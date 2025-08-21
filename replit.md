# Трипо-говорки - AI-Powered Proverb Quiz Application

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
- Updated proverb generation following clarified questionRules (4-step process)
- Step 1: Select Russian proverb, Step 2: Replace noun with gamedev position, Step 3: Replace another noun with random object, Step 4: Generate AI image
- Enhanced distortion algorithm with proper Russian grammar case agreement per updated rules
- Fixed distortion logic: now properly replaces words instead of adding them (eliminates "Слива и левел-дизайнер - пословица" pattern)
- Enhanced noun detection: algorithm now specifically targets nouns and avoids replacing adverbs, verbs, adjectives, and service words
- Fixed word boundary issue: now replaces only whole words, not parts of words (prevents "двумя" → "двмолотокя")
- Added missing "Дело мастера боится" template with correct genitive case agreement
- Changed logic: AI generates image from distorted proverb, user guesses the distorted version  
- Simplified interface: removed stats section, results now show in modal dialog
- Implemented text-based fallback when AI image generation fails (billing limits)
- Modal dialog shows points earned, similarity percentage, correct vs user answers
- Cleaner single-screen interface without bottom score display
- Simplified question text to "Угадай поговорку по картинке!" (removed detailed explanation)
- Fixed similarity calculation algorithm - now correctly scores answers (bad answers get 0%, good answers get appropriate scores)  
- Expanded proverb database from 20 to 50+ proverbs for greater variety
- Added universal distortion function to handle new proverbs automatically
- Fixed critical bug in text normalization that was deleting Cyrillic characters
- Upgraded scoring system: dynamic 0-110+ points (similarity% + bonus points for excellence)
- Russian interface for all proverb-related content

## Development Status
- Core functionality implemented with text input quiz system
- Similarity scoring algorithm integrated and fixed for Russian text
- Dynamic scoring system (0-110+ points based on similarity + bonuses)
- Frontend updated with simplified modal interface
- Debug information hidden from users for production readiness
- User-friendly placeholder text updated for better engagement
- Integrated GigaChat API as OpenAI alternative for Russian language support
- Modal dialog shows both correct answer and user's answer for clarity
- GigaChat API fully integrated with file download support for image generation
- Hybrid AI system: GigaChat (free) + OpenAI fallback for maximum reliability
- Added rate limiting handling for GigaChat API (429 errors)  
- Modal dialog redesigned: removed explanation text, kept scoring and answer comparison
- UI updated to "Трипо-говорки" branding with Russian interface
- AI image generation temporarily disabled for debugging phase