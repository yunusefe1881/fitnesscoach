# FitCoach — Fitness Trainer & Student Tracking Platform

A working prototype web app for fitness trainers and their students: student management, workout and nutrition plan builders, workout/meal tracking, body measurements, progress charts, private notes and messaging.

**Data storage:** the browser's LocalStorage (prototype phase). All data access goes through one data-access layer, so moving to MySQL means replacing that one layer.

## Run

Requirements: Node.js 18+.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build -> dist/
npm run preview    # serve the production build
```

### Demo accounts (password `demo123`)

| Role    | Email                  | Notes                                    |
|---------|------------------------|------------------------------------------|
| Trainer | trainer@fitcoach.app   | 6 students with 2–12 weeks of history    |
| Student | emma@fitcoach.app      | Has a workout scheduled today            |
| Student | daniel@fitcoach.app    | Today's workout already completed        |
| Student | sofia@ / james@ / mia@ / liam@fitcoach.app | Liam is brand new (empty states) |

The login page has one-click demo buttons. Demo data is created relative to today's date. **Settings → Reset demo data** restores it at any time.

## Tech stack

- **React 18** with **Vite 5**
- **React Router 6** for routing and role-based route guards
- **Recharts** for charts
- **lucide-react** for icons
- Plain CSS with design tokens (CSS custom properties). No UI framework.
- **LocalStorage** for persistence, behind an async repository layer

## Architecture

```
UI (pages, components)  ──>  services (business logic)  ──>  repositories (SQL-shaped, async)  ──>  storage driver (LocalStorage)
```

- **`src/data/storage/localStorageDriver.js`** is the only file that touches `localStorage`.
- **`src/data/db.js`** contains a generic `Repository` with `findAll({ where, orderBy, limit })`, `findById`, `insert`, `update`, `updateWhere`, `remove` and `removeWhere`. All methods are Promise-based, like an HTTP/SQL client.
- **`src/data/repositories.js`** has one repository per table. The tables are normalized (programs → days → exercises; plans → meals → items) and match `docs/database-schema.sql` 1:1.
- **`src/services/*`** holds all business rules: validation, cascading deletes, "workout auto-completes when every exercise is done", weekly completion rates, and access scoping (for example, notes are always filtered by `trainerId`).
- **UI components never import repositories.** Pages call services through the `useQuery` hook, which reloads automatically when any table changes. That is how charts and stats update live. Changes made in another browser tab are synced too.

**Migrating to MySQL:** create the tables from `docs/database-schema.sql`, build a REST API, then make `Repository` (or each service) call that API instead of the driver. Pages and components stay unchanged. **Settings → Export JSON** dumps every table (passwords excluded) for importing.

## Folder structure

```
├── index.html
├── docs/database-schema.sql       Target MySQL schema
└── src/
    ├── main.jsx / App.jsx          Bootstrap, routes, role guards
    ├── constants.js                Roles, statuses, meal categories, measurement fields
    ├── data/                       Data-access layer
    │   ├── storage/localStorageDriver.js
    │   ├── db.js                   Generic async repository + change events
    │   ├── repositories.js         Table repositories
    │   ├── database.js             Init / seed / reset / export
    │   ├── seed.js                 Realistic demo data generator
    │   └── session.js              Session persistence
    ├── services/                   Business logic (auth, students, workouts, nutrition,
    │                               measurements, notes, messages, activities, dashboards)
    ├── context/                    AuthContext, ToastContext
    ├── hooks/                      useQuery (auto-refreshing data), useCurrentStudent
    ├── utils/                      date, format, validation, id helpers
    ├── styles/                     tokens.css (design system), base, layout, components, auth
    ├── components/
    │   ├── ui/                     Button, Card, form fields, Modal, Badge, Avatar,
    │   │                           ProgressBar/Ring, StatCard, EmptyState, Tabs…
    │   ├── layout/AppLayout.jsx    Sidebar (desktop), top bar + tab bar (mobile)
    │   ├── charts/                 Weight, measurements and weekly completion charts
    │   └── features/               Reusable feature blocks (workouts, nutrition,
    │                               measurements, progress, notes, students)
    └── pages/
        ├── auth/LoginPage.jsx
        ├── trainer/                Dashboard, Students, Student profile (+ tabs),
        │                           Program builder, Nutrition builder
        ├── student/                Dashboard, Workouts, Nutrition, Progress
        └── shared/                 Messages, Settings, 404
```

## Features

**Authentication**
- Login with role selection (Trainer/Student), validation and error messages
- Trainer registration
- Persistent session and role-based route guards
- Profile editing with photo upload, and password change

**Trainer**
- Dashboard showing:
  - total and active students
  - workouts completed today
  - students behind on this week's program, with the reason
  - recently added students
  - recent activity feed
  - latest and unread messages
- Student management:
  - search, status filter, sort, and grid/table views
  - add, edit and delete students (delete cascades to all their data)
  - quick status change
  - profile photo upload
- Student profile on one page with tabs: Overview, Workouts, Nutrition, Progress, Private notes
- Workout program builder:
  - name, description, any number of days, a weekday and a name per day
  - any number of exercises, each with sets, reps, weight, rest and description
  - reorder and remove exercises
  - exercise-name suggestions
- Program list per student: activate, edit, duplicate and delete. Only one program is active at a time.
- Program templates: save any program as a template and start a new program from it, for any student
- Student reports: workout feedback and weekly check-ins from the last 7 days on the dashboard
- Day-by-day view of which exercises the student completed this week
- Nutrition plan builder:
  - the six meal categories, each with a time
  - multiple foods per meal with quantity, kcal, protein, carbs and fat
  - live per-meal and plan totals vs the calorie target
  - a food library that auto-fills macros
- Private notes: add, edit, pin and delete. Trainer-only.
- Measurements: trainers can also add, edit and delete check-ins

**Student**
- Dashboard showing:
  - today's workout, which can be ticked off right there
  - the week strip
  - weekly progress, current weight with change, and meals today
  - messages from the trainer and recent progress
- Workout tracker:
  - browse weeks and days
  - each exercise shows sets, reps, weight, rest and coaching cues
  - tick exercises; the workout auto-completes when all are done (untick to undo)
  - enter weight and reps per set, next to the numbers from last time; the exercise is ticked when all sets are in
  - new personal records are announced
  - leave feedback after the workout (difficulty and a note)
  - how-to link to the MACFit page for exercises in the library
  - progress ring and bar
- "My program" view and workout history (the exercises, sets, reps and weights actually done)
- Nutrition: daily meal checklist with day navigation, calories and macros eaten, and trainer guidelines
- Progress: log body weight, waist, chest, arm, leg and hip; edit and delete entries; chronological history table
- Exercise records and a best-set chart per exercise. Exercises that were only ticked count with their planned values.
- Weekly check-in (sleep, energy, stress, soreness) and daily habits with targets and streaks

**Charts (update automatically when data is added)**
- Body weight over time
- Body measurements over time, with toggleable series
- Weekly workout completion rate over the last 8 weeks
- Workout history list

**Messaging**
- Chat-style UI with a conversation list, search, day separators and timestamps
- Sent/read ticks and unread badges in the sidebar, dashboard and conversation list
- Enter to send, Shift+Enter for a new line
- Opens directly from a student profile

**General**
- Light and dark themes: follows the device by default, can be fixed in Settings (`utils/theme.js`, tokens in `styles/tokens.css`)
- Rest timer that keeps running while the student switches pages (`context/RestTimerContext.jsx`)
- Card-based, responsive layout: sidebar becomes a bottom tab bar on mobile, modals become bottom sheets, and the chat becomes a single pane
- Form validation, toasts, confirmation dialogs, empty states and loaders
- Data export (JSON) and demo data reset

## Known limitations (prototype)

- LocalStorage is **not secure, not shared between devices or browsers, and not synchronized**. Passwords are stored in plain text, and roles are enforced only in the front end. A real backend must hash passwords and enforce access control on the server.
- No real-time push: messages appear when the page reloads its data. Open tabs in the same browser sync automatically.
- Profile photos are stored as small data URLs (~20–40 KB each). Storage is limited to about 5 MB per browser.
- The UI is in Turkish only, with no internationalization yet.
- Future features (invitation codes, progress photos) are not implemented. The schema and service layer are ready for them. Basic workout history is already included.
