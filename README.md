# MoodArt

An Expo React Native app that helps spark creativity through daily prompts, color palettes, and idea generation. Navigate through a set of focused screens to get inspired and build your personal gallery of ideas.

## Features
- Welcome screen with gradient branding and quick start
- Home hub that links to all experiences
- Prompt of the Day: get a daily creative prompt
- Idea Generator: mix-and-match ideas for inspiration
- Palette: explore color palettes for your art/design
- Gallery: a place to view saved outputs (local state)

## Tech Stack
- React Native 0.81 (Expo SDK 54)
- React 19
- Expo (with expo-linear-gradient, expo-status-bar)
- React Navigation (native-stack)
- Async Storage for simple persistence
- TypeScript

## Project Structure
```
MoodArt/
├─ App.tsx                 # App entry that mounts navigation
├─ index.ts                # Expo entry point
├─ src/
│  ├─ navigation/
│  │  └─ RootNavigator.tsx # Stack navigator and route types
│  └─ screens/
│     ├─ WelcomeScreen.tsx
│     ├─ HomeScreen.tsx
│     ├─ PromptOfDayScreen.tsx
│     ├─ PaletteScreen.tsx
│     ├─ IdeaGeneratorScreen.tsx
│     └─ GalleryScreen.tsx
├─ assets/                 # Images, fonts, etc.
├─ package.json            # Scripts and dependencies
└─ README.md               # You are here
```

## Getting Started

Prerequisites:
- Node.js 18+ and npm (or pnpm/yarn)
- Expo CLI (installed automatically via npm scripts)

Install dependencies:
- npm install

Start the development server:
- npm start

Platform-specific shortcuts:
- Android: npm run android (requires Android emulator/device)
- iOS: npm run ios (requires macOS + Xcode)
- Web: npm run web

When the Expo Dev Tools open, you can:
- Press a to open Android
- Press i to open iOS (macOS only)
- Press w to open Web
- Scan the QR code with Expo Go on your device

## Navigation Overview
Routes defined in src/navigation/RootNavigator.tsx:
- Welcome: Initial landing screen
- Home: Main menu
- PromptOfDay: Daily prompt experience
- Palette: Color palettes
- IdeaGen: Idea generator
- Gallery: Saved ideas

Type safety:
- RootStackParamList defines route names and params
- NativeStackScreenProps is used per screen for typed navigation

## Development Notes
- Styling uses React Native StyleSheet and expo-linear-gradient for backgrounds
- Components are function components written in TypeScript
- Keep screens focused: each screen should do one thing well
- Prefer small, testable helpers when adding logic

## Troubleshooting
- Metro bundler stuck or caching issues:
  - Stop dev server, then delete node_modules and .expo, and run npm install again
- Android device not found:
  - Ensure USB debugging/emulator is running; use adb devices to confirm
- iOS build issues on Windows:
  - Use an iOS device with Expo Go or switch to a macOS environment

## License
This project is for educational purposes as part of ÜK Modul 335. If you plan to use it beyond that scope, please add an explicit license file.