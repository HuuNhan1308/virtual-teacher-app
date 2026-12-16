# AI Virtual English Teacher

A mobile app for practicing spoken English with a 3D virtual teacher. The learner speaks, an AI teacher replies with voice and lip-synced animation, and lessons adapt to the learner's level.

Graduation capstone project at Ho Chi Minh City University of Technology and Education (February – June 2025), built by a team of three. This repository holds the **mobile app**. It is a prototype, not a production service.

## Features

- **Onboarding:** name, age group, gender, interests and learning goals
- **Entrance test:** a spoken conversation that places the learner on a level from A1 to C1
- **Lessons by level:** each conversation moves through vocabulary, sentence structures and a role-play
- **Voice input:** speech is transcribed with OpenAI Whisper
- **3D teacher:** replies are played as speech with matching mouth movements
- **Answer hints:** suggested replies with translation when the learner gets stuck
- **Progress:** conversation feedback, daily streak and level-up
- **Teacher choice:** pick the virtual teacher you want to talk with

## How it works

![System architecture](docs/architecture.png)

1. The app records the learner and sends the audio to OpenAI for transcription.
2. The app asks the language model (GPT-4.1 mini) for the teacher's reply.
3. The backend turns the reply into speech (OpenAI TTS) and lip-sync data ([Rhubarb Lip Sync](https://github.com/DanielSWolf/rhubarb-lip-sync)).
4. A separate 3D web view, shown inside the app, receives both over Socket.IO and plays them in order.

The 3D scene runs as its own web app so that the mobile app stays lightweight.

## Tech stack

| Part | Technologies |
| --- | --- |
| Mobile app (this repo) | React Native, Expo, TypeScript, Expo Router, NativeWind, Zustand, Socket.IO client |
| Backend | Node.js, Express, TypeScript, Sequelize, PostgreSQL, Socket.IO, ffmpeg |
| 3D web view | Next.js, React Three Fiber, Three.js |
| Admin panel | Next.js |
| AI services | OpenAI (GPT-4.1 mini, Whisper, text-to-speech), Rhubarb Lip Sync |

## Team and contributions

**Huu Nhan Ho** ([@HuuNhan1308](https://github.com/HuuNhan1308))

- Sole developer of the 3D teacher web view
- Backend text-to-speech, lip-sync and Socket.IO services
- Mobile app: AI chat, voice input, answer hints, entrance test, persona setup and the feedback popup; refactored the lesson screens

**Hoang Long Vu** ([@LongVu0912](https://github.com/LongVu0912))

- Backend foundation: accounts, lesson plans, settings and feedback
- UI improvements in the mobile app

**Do Quang Trieu** ([@TrieuDoQuang](https://github.com/TrieuDoQuang))

- [Admin panel](https://github.com/TrieuDoQuang/virtual-teacher-admin)
- Mobile app: first lesson screens, virtual teacher selection, streak and level-up

The backend and 3D web view repositories are private.

## Getting started

### Requirements

- Node.js 18 or newer
- An Android device or emulator with a microphone
- A running instance of the backend and the 3D web view (both private, so the app cannot run end to end from this repository alone)

### Setup

```bash
git clone https://github.com/HuuNhan1308/virtual-teacher-app.git
cd virtual-teacher-app
npm install
```

Create a `.env` file that points to your servers:

```bash
EXPO_PUBLIC_BACKEND_URL=http://<your-ip>:3500/api/v1
EXPO_PUBLIC_WS_URL=http://<your-ip>:3500
EXPO_PUBLIC_3D_MODEL_URL=http://<your-ip>:3000
```

Start the app:

```bash
npx expo start
```

## Project structure

```
app/         Screens and navigation (Expo Router)
components/  UI components
hooks/       Chat, speech, hint and socket logic
services/    Calls to the backend and OpenAI
store/       App state (Zustand)
types/       Shared TypeScript types
```

## Known limitations

- Generating speech and lip-sync data adds a noticeable wait on slow networks.
- Voice recognition is less accurate for quiet voices and on older devices.
- The app depends on paid OpenAI APIs.
