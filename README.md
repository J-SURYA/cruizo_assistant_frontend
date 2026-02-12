# CRUIZON - AI Assistant Frontend

## Cruizon - Premium Car Rentals | Fast, Easy, Affordable

The AI-powered chat assistant for the Car Rental System (CRS), built with React, TypeScript, and Vite.

## Prerequisites

- Node.js 18+
- npm 9+ or yarn 1.22+
- Backend API running on `http://localhost:8000`

## Installation

### 1. Clone Repository

```bash
git clone <repository-url>
cd cruizo_assistant_frontend
```

### 2. Install Dependencies

```bash
npm install
```

## Environment Variables

Create a `.env` file in the root directory (optional):

```env
# API Configuration (optional - defaults to proxy)
VITE_API_BASE_URL=http://localhost:8000
```

> **Note:** The development server proxies `/api` requests to `http://localhost:8000` by default, so environment variables are optional for local development.

## Run Project

### Development Mode

```bash
npm run dev
```

The application will be available at: http://localhost:5173

### Production Build

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

### Linting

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

- **Framework:** React 19
- **Language:** TypeScript
- **Build Tool:** Vite
- **Styling:** Tailwind CSS
- **State Management:** Redux Toolkit (RTK Query)
- **Routing:** React Router DOM
- **HTTP Client:** Axios
- **Linting:** ESLint
