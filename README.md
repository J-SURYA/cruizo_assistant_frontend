# CRUIZON - AI Assistant Frontend

## Cruizon - Premium Car Rentals | Fast, Easy, Affordable

Cruizon — The AI-powered conversational assistant for Cruizo's premium car rental platform. Built with React and TypeScript, this repository contains the complete frontend interface for the intelligent chatbot that handles customer bookings and inquiries through natural language interactions.

## Overview

Cruizon is the AI assistant interface for the Cruizo Car Rental System (CRS), designed to deliver an intuitive conversational booking experience. It provides customers with a chat-based interface powered by LangGraph AI agents to make car rentals faster, easier, and more accessible through natural language.

1. **Modern React Architecture**: Built with React 19, TypeScript, and Vite for optimal performance
2. **Conversational AI Interface**: Natural language booking through intelligent chat interactions
3. **Real-Time Streaming**: Live message streaming with thinking steps visualization
4. **Session Management**: Persistent conversation history and context maintenance
5. **Type-Safe Development**: Full TypeScript coverage for robust code quality
6. **State Management**: Redux Toolkit with RTK Query for efficient data handling
7. **Interactive Modals**: Rich date pickers, maps, and trip detail components
8. **Responsive Design**: Mobile-first approach with Tailwind CSS

## Technical Overview

Cruizon Frontend is a single-page application (SPA) focused on providing an intelligent conversational interface for car rentals. The application serves as the chat client that communicates with the Cruizo backend's LangGraph AI agent to handle bookings, inquiries, and customer assistance through natural language.

**Key Technologies:**

- **React 19**: Modern component-based UI framework with concurrent features
- **TypeScript**: Type-safe development for enhanced code quality
- **Vite**: Lightning-fast build tool and dev server
- **Tailwind CSS**: Utility-first CSS framework for rapid UI development
- **Redux Toolkit**: Simplified state management with RTK Query for data fetching
- **React Router DOM**: Declarative routing for navigation
- **Axios**: Promise-based HTTP client with interceptors

**Core Features:**

- AI-powered conversational interface for bookings and inquiries
- Real-time message streaming with AI thinking steps visualization
- Multi-turn conversation support with session persistence
- Interactive components for trip planning (date/time, location maps)
- Document viewing for booking confirmations and receipts
- Toast notifications for user feedback and alerts
- Error boundaries for graceful error handling
- Secure authentication and user session management

**Architecture:**

Cruizon Frontend follows a feature-based architecture pattern with clear separation of concerns across multiple layers:

- **Component Layer**: Reusable UI components organized by feature (chat, booking) and common elements
- **Feature Layer**: Chat-focused modules with conversation state and streaming logic
- **Service Layer**: Business logic abstracting chat API calls and message handling
- **Store Layer**: Redux Toolkit store with RTK Query API slices for server state
- **Context Layer**: React contexts for authentication, dialogs, and notifications
- **Utilities Layer**: Helper functions, formatters, validators, and storage utilities
- **Type System**: Comprehensive TypeScript definitions for type safety across the application
- **AI Integration**: Seamless connection to backend LangGraph agent with streaming support

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+ or yarn 1.22+
- Cruizo Backend API running on `http://localhost:8000` with LangGraph assistant configured

### Installation

#### 1. Clone Repository

```bash
git clone <repository-url>
cd cruizo_assistant_frontend
```

#### 2. Install Dependencies

**Using npm:**

```bash
npm install
```

**Using yarn:**

```bash
yarn install
```

### Environment Variables

Create a `.env` file in the root directory (optional):

```env
# API Configuration (optional - defaults to proxy)
VITE_API_BASE_URL=http://localhost:8000
```

> **Note:** The development server proxies `/api` requests to `http://localhost:8000` by default, so environment variables are optional for local development.

### Run Project

**Development Mode:**

```bash
# Using npm
npm run dev

# Using yarn
yarn dev
```

The application will be available at:

- Cruizon AI Assistant: http://localhost:5173
- API Proxy: http://localhost:5173/api → http://localhost:8000

**Production Build:**

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

**Linting:**

```bash
npm run lint
```

## Project Structure

```
cruizo_assistant_frontend/
│
├── public/                           # Static public assets
│
├── src/                              # Source code
│   │
│   ├── api/                          # API client configuration
│   │   ├── axios.ts                  # Axios instance with interceptors
│   │   └── index.ts                  # API exports
│   │
│   ├── assets/                       # Static assets (images, fonts)
│   │
│   ├── components/                   # Shared components
│   │   ├── common/                   # Common UI components
│   │   │   ├── Dialog/               # Modal dialog component
│   │   │   ├── ErrorBoundary/        # Error boundary wrapper
│   │   │   ├── Navbar/               # Navigation bar
│   │   │   └── Toast/                # Toast notifications
│   │   ├── DateTimeModal.tsx         # Date/time picker modal
│   │   ├── MapModal.tsx              # Location map modal
│   │   └── TripDetailsModal.tsx      # Trip details modal
│   │
│   ├── config/                       # Configuration files
│   │   ├── api.config.ts             # API endpoints and settings
│   │   └── app.config.ts             # Application settings
│   │
│   ├── constants/                    # Application constants
│   │   ├── chat.constants.ts         # Chat-related constants
│   │   ├── document.constants.ts     # Document constants
│   │   └── ui.constants.ts           # UI constants
│   │
│   ├── context/                      # React context providers
│   │   ├── auth.context.tsx          # Authentication context
│   │   ├── DialogContext.tsx         # Dialog state context
│   │   └── ToastContext.tsx          # Toast notification context
│   │
│   ├── features/                     # Feature modules
│   │   ├── booking/                  # Booking feature
│   │   │   └── components/           # Booking components
│   │   └── chat/                     # Chat feature
│   │       └── components/           # Chat components
│   │           ├── ChatInput/        # Message input component
│   │           ├── ChatInterface/    # Main chat interface
│   │           ├── ChatSidebar/      # Session sidebar
│   │           ├── DocumentCard/     # Document display card
│   │           ├── MessageBubble/    # Chat message bubble
│   │           ├── StreamingIndicator/  # Loading indicator
│   │           ├── StreamingText/    # Streaming text display
│   │           ├── ThinkingSteps/    # AI thinking steps
│   │           └── TripPromptModal/  # Trip prompt modal
│   │
│   ├── hooks/                        # Custom React hooks
│   │   ├── useAsync.ts               # Async operation hook
│   │   ├── useClickOutside.ts        # Click outside detection
│   │   ├── useDebounce.ts            # Debounce hook
│   │   └── useLocalStorage.ts        # Local storage hook
│   │
│   ├── pages/                        # Page components
│   │   └── Login.tsx                 # Login page
│   │
│   ├── services/                     # Business logic services
│   │   ├── auth.service.ts           # Authentication service
│   │   ├── booking.service.ts        # Booking service
│   │   └── chat.service.ts           # Chat service
│   │
│   ├── store/                        # Redux store
│   │   └── api/                      # RTK Query API slices
│   │       ├── authApi.ts            # Auth API endpoints
│   │       ├── baseApi.ts            # Base API configuration
│   │       ├── bookingApi.ts         # Booking API endpoints
│   │       └── chatApi.ts            # Chat API endpoints
│   │
│   ├── types/                        # TypeScript type definitions
│   │   ├── auth.types.ts             # Auth types
│   │   ├── booking.types.ts          # Booking types
│   │   ├── car.types.ts              # Car types
│   │   ├── chat.types.ts             # Chat types
│   │   └── ui.types.ts               # UI types
│   │
│   ├── utils/                        # Utility functions
│   │   ├── formatters.ts             # Data formatters
│   │   ├── helpers.ts                # Helper functions
│   │   ├── storage.ts                # Storage utilities
│   │   └── validators.ts             # Validation functions
│   │
│   ├── App.tsx                       # Main App component
│   ├── App.css                       # App styles
│   ├── index.css                     # Global styles
│   └── main.tsx                      # Application entry point
│
├── eslint.config.js                  # ESLint configuration
├── index.html                        # HTML entry point
├── package.json                      # Project dependencies
├── postcss.config.js                 # PostCSS configuration
├── tailwind.config.js                # Tailwind CSS configuration
├── tsconfig.json                     # TypeScript configuration
├── vite.config.ts                    # Vite configuration
└── README.md                         # This file
```

## Tech Stack

- **Framework:** React 19 - Modern UI with concurrent features for smooth streaming
- **Language:** TypeScript - Type-safe development
- **Build Tool:** Vite - Fast development and optimized builds
- **Styling:** Tailwind CSS - Utility-first responsive design
- **State Management:** Redux Toolkit (RTK Query) - Efficient chat state and API management
- **Routing:** React Router DOM - Client-side navigation
- **HTTP Client:** Axios - API communication with interceptors
- **Linting:** ESLint - Code quality and consistency
