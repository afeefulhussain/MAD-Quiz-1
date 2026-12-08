# MAD Quiz 1 — Firestore Name Submission

A minimal single-screen React + Vite web app for **MAD Quiz 1** by **Mian Afeef-ul-Hussain** ([@afeefulhussain](https://github.com/afeefulhussain)).

## Features

- Single-screen form with only a **Name** input field and a **Submit** button.
- Saves `{ name, createdAt: serverTimestamp() }` to the `quiz1_submissions` Firestore collection via `addDoc()`.
- Displays an on-screen confirmation message on submit.
- Streams saved names in real time below the form using Firestore `onSnapshot()`.

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Add Firebase Web App credentials**

   Open [src/firebase.js](./src/firebase.js) and paste your Firebase Web App config (from `mad-web-assignment-4` or a new Firebase project), **or** copy `.env.example` to `.env` and fill in the `VITE_FIREBASE_*` values:

   ```bash
   cp .env.example .env
   ```

3. **Enable Cloud Firestore**

   In Firebase Console, ensure **Cloud Firestore** is enabled for your project and your security rules permit reads/writes to `quiz1_submissions` during testing.

4. **Run locally**

   ```bash
   npm run dev
   ```

   Open the local URL printed by Vite (typically `http://localhost:5173`).

## Screenshots

> Add your screenshots after running the app with your Firebase config:

- **App Form & Live Firestore List**

  `![App UI Screenshot](./screenshots/app-ui.png)`

- **Firebase Console (`quiz1_submissions` collection)**

  `![Firestore Console Screenshot](./screenshots/firestore-console.png)`
