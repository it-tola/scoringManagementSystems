# Scoring Management Systems

A web application built with **Angular 20** for managing scoring workflows, featuring real-time communication, cloud media handling, and Firebase integration.

---

## Tech Stack

| Category | Technology |
|---|---|
| Framework | Angular 20.3.x |
| Styling | Tailwind CSS 4 + DaisyUI 5 |
| Backend / Auth | Firebase 12 + AngularFire 20 |
| Media | Cloudinary |
| Real-time | STOMP.js + SockJS |
| Icons | Font Awesome 7 |
| Token Handling | jwt-decode |
| Alerts | SweetAlert2 |
| Testing | Karma + Jasmine / Jest |

---

## Prerequisites

Make sure the following are installed before getting started:

- [Node.js](https://nodejs.org/) v18 or later
- [npm](https://www.npmjs.com/) v9 or later
- [Angular CLI](https://angular.dev/tools/cli) v20

Install the Angular CLI globally if you haven't already:

```bash
npm install -g @angular/cli@20
```

---

## Getting Started

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd scoring-management-systems
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Run the Development Server

```bash
ng serve
```

Open your browser and navigate to `http://localhost:4200/`. The app will automatically reload when you make changes to source files.

---

## Project Structure

```
scoring-management-systems/
├── src/
│   ├── app/                  # Application modules, components, services
│   ├── assets/               # Static assets (images, fonts, etc.)
│   └── environments/         # Environment configuration files
├── angular.json              # Angular CLI configuration
├── tailwind.config.js        # Tailwind CSS configuration
├── postcss.config.js         # PostCSS configuration
└── tsconfig.json             # TypeScript configuration
```

---

## Available Scripts

| Command | Description |
|---|---|
| `ng serve` | Start the development server at `http://localhost:4200` |
| `ng build` | Build the app for production (output in `dist/`) |
| `ng test` | Run unit tests via Karma |
| `ng generate component <name>` | Scaffold a new component |
| `ng generate service <name>` | Scaffold a new service |
| `ng lint` | Lint the project source code |

---

## Building for Production

```bash
ng build
```

The production build artifacts will be stored in the `dist/scoring-management-systems/` directory, optimized and ready for deployment.

---

## Running Tests

### Unit Tests (Karma + Jasmine)

```bash
ng test
```

### Using Jest (optional)

This project also includes `@types/jest`. To run tests with Jest, configure your test runner accordingly in `jest.config.js`.

---

## Key Dependencies

```
@angular/core                 ^20.3.17   — Core Angular framework
@angular/fire                 ^20.0.1    — Firebase integration for Angular
@angular/router               ^20.3.17   — Client-side routing
firebase                      ^12.10.0   — Firebase SDK
@cloudinary/ng                ^2.1.6     — Cloudinary Angular SDK
@cloudinary/url-gen           ^1.22.0    — Cloudinary URL generation
@stomp/stompjs                ^7.3.0     — WebSocket messaging (STOMP)
sockjs-client                 ^1.6.1     — WebSocket fallback transport
tailwindcss                   ^4.2.1     — Utility-first CSS framework
daisyui                       ^5.5.19    — Tailwind component library
@fortawesome/fontawesome-free ^7.2.0     — Icon library
sweetalert2                   ^11.26.22  — Beautiful alert dialogs
jwt-decode                    ^4.0.0     — JWT token decoding
rxjs                          ^7.8.2     — Reactive programming library
```

---

## Environment Configuration

Before running the app, set up your environment files with the appropriate Firebase and Cloudinary credentials.

Update `src/environments/environment.ts` (development) and `src/environments/environment.prod.ts` (production):

```typescript
export const environment = {
  production: false,
  firebase: {
    apiKey: 'YOUR_API_KEY',
    authDomain: 'YOUR_PROJECT.firebaseapp.com',
    projectId: 'YOUR_PROJECT_ID',
    storageBucket: 'YOUR_PROJECT.appspot.com',
    messagingSenderId: 'YOUR_SENDER_ID',
    appId: 'YOUR_APP_ID',
  },
  cloudinary: {
    cloudName: 'YOUR_CLOUD_NAME',
  },
};
```

---

## Further Help

- [Angular CLI Documentation](https://angular.dev/tools/cli)
- [AngularFire Documentation](https://github.com/angular/angularfire)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [DaisyUI Documentation](https://daisyui.com/)
- [Firebase Documentation](https://firebase.google.com/docs)
- [Cloudinary Angular SDK](https://cloudinary.com/documentation/angular_integration)
