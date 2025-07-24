# MedVault - Medical Records Management System

## Overview

MedVault is a frontend-only medical records management web application built with HTML5, Bootstrap 5, and Vanilla JavaScript. The application provides secure storage, management, and sharing of medical records with access logging capabilities. All data is stored locally using localStorage to simulate backend functionality.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Technology Stack**: Pure HTML5, CSS3, Bootstrap 5, and Vanilla JavaScript
- **Design Pattern**: Single Page Application (SPA) with multiple HTML files
- **State Management**: JavaScript class-based approach with localStorage persistence
- **Responsive Design**: Bootstrap 5 grid system with mobile-first approach
- **Icons**: Font Awesome 6.4.0 for consistent iconography

### Authentication Architecture
- **Client-Side Authentication**: Simulated using localStorage
- **Session Management**: User data stored in localStorage with automatic session checks
- **Route Protection**: JavaScript-based redirection for protected pages
- **User Storage**: JSON-based user registry in localStorage

### Data Storage Strategy
- **Primary Storage**: Browser localStorage for all application data
- **Data Structure**: JSON objects for users, medical records, and access logs
- **File Handling**: Base64 encoding for file storage simulation
- **Data Persistence**: Automatic localStorage updates with application state changes

## Key Components

### Page Structure
1. **Public Pages**:
   - `index.html`: Landing page with hero section and value proposition
   - `login.html`: User authentication form
   - `signup.html`: User registration form

2. **Protected Pages**:
   - `dashboard.html`: Main user hub with overview statistics
   - `upload.html`: Medical record upload interface
   - `records.html`: Record viewing, sharing, and access log management

### Core JavaScript Components
- **MedVaultApp Class**: Main application controller managing state and navigation
- **Authentication Methods**: Login, signup, and session management
- **Record Management**: Upload, view, share, and delete medical records
- **Access Logging**: Track and display record access history
- **UI Controllers**: Form validation, modal management, and dynamic content updates

### Styling Architecture
- **CSS Custom Properties**: Consistent color scheme and design tokens
- **Bootstrap Integration**: Utility classes with custom overrides
- **Component Styling**: Card-based layouts with hover effects and transitions
- **Responsive Breakpoints**: Mobile-first design with Bootstrap's grid system

## Data Flow

### User Authentication Flow
1. User submits login credentials
2. JavaScript validates against localStorage user registry
3. Successful authentication stores user session in localStorage
4. Page redirection to dashboard with session persistence

### Medical Record Management Flow
1. **Upload**: File selection → validation → Base64 encoding → localStorage storage
2. **View**: Retrieve records from localStorage → decrypt/decode → display in UI
3. **Share**: Generate sharing link → update access permissions → log access attempt
4. **Delete**: Remove from localStorage → update UI → log deletion event

### Access Logging Flow
1. Every record interaction triggers logging function
2. Log entry created with timestamp, action type, and user information
3. Logs stored in localStorage with record association
4. Access log display aggregates and formats log entries

## External Dependencies

### CDN Resources
- **Bootstrap 5.3.0**: CSS framework and JavaScript components
- **Font Awesome 6.4.0**: Icon library for UI elements
- **No Backend Dependencies**: Completely self-contained frontend application

### Browser Requirements
- **localStorage Support**: Essential for data persistence
- **File API Support**: Required for file upload functionality
- **ES6+ Support**: Modern JavaScript features used throughout

## Deployment Strategy

### Static Hosting
- **Deployment Target**: Any static web hosting service (GitHub Pages, Netlify, Vercel)
- **Build Process**: No build step required - direct file serving
- **Environment Configuration**: No environment variables needed

### File Structure
```
/
├── index.html          # Landing page
├── login.html          # Authentication
├── signup.html         # User registration
├── dashboard.html      # Main dashboard
├── upload.html         # File upload
├── records.html        # Record management
├── style.css          # Custom styling
├── script.js          # Application logic
└── assets/            # Static assets (if needed)
```

### Browser Compatibility
- **Modern Browsers**: Chrome, Firefox, Safari, Edge (latest versions)
- **Mobile Support**: Responsive design works across all device sizes
- **Progressive Enhancement**: Core functionality works without JavaScript (forms)

### Security Considerations
- **Client-Side Only**: No server-side vulnerabilities
- **Data Encryption**: Can be enhanced with client-side encryption libraries
- **Access Control**: Simulated through localStorage session management
- **HTTPS Requirement**: Recommended for production deployment

### Performance Optimization
- **Minimal Dependencies**: Only essential external libraries loaded
- **Local Storage**: Fast data access without network requests
- **Lazy Loading**: Dynamic content loading for better initial page load
- **Caching Strategy**: Browser caching for static assets