# Tap a muscle

A workout app for people who know where it should hurt but not what the exercise is called. Tap a muscle on the body map, get exercises for it, build a routine and log your sets.

**[Open the app in your browser](https://tap-a-muscle.saakura.dev/)**. It works on phones and computers, and needs no account.

![The body map and the exercises for the chest](docs/preview.png)

## What it does

- Front and back body map you can tap
- 873 exercises with pictures and steps, searchable and grouped by muscle
- Favourites, a workout timer and a log of every set
- Routines you build yourself, or a ready-made starter routine to begin with
- Everything is saved on your own device in a small database

## How it works

```mermaid
flowchart LR
  T([Tap a muscle]) --> M[16 body regions<br/>mapped to 17 muscle names]
  S([Or type, typos allowed]) --> F[Fuzzy search<br/>Fuse.js]
  M --> E[(873 exercises<br/>in SQLite on your device)]
  F --> E
  E --> X[Exercise: pictures, steps, level, equipment]
  X --> R[Routine] --> W[Workout timer] --> L[(Log of every set)]
```

The body drawing names regions like `deltoids` and `upper-back`; the exercise list names muscles like `shoulders`, `lats` and `middle back`. `data/muscle-mapping.ts` joins the two, so a tap on the upper back finds both lat and middle-back exercises.

| In the exercise list | |
|---|---|
| Exercises, each with pictures and steps | 873 |
| Beginner / intermediate / expert | 523 / 293 / 57 |
| Body only, no equipment | 111 |
| Barbell / dumbbell / cable / machine | 170 / 123 / 81 / 67 |

## Why it works this way

- **Start from the body, not a name.** Most people know which muscle they want to train before they know an exercise for it.
- **No account.** Routines and logs stay in a small database on your device. Nothing to sign up for, nothing to leak.
- **One codebase.** The same TypeScript runs as the web app and as Android and iPhone apps.

## Built with

Expo and React Native in TypeScript, so one codebase gives an Android, iPhone and web app. SQLite stores the data, on the web too.

GitHub Pages cannot send the two headers that SQLite needs in a browser. `public/isolate.js` adds them with a small service worker.

## Run it

```
npm ci
npx expo start
```

Press `w` for the browser, or scan the code with Expo Go. `npm run build:web` makes the version on GitHub Pages, `npm test` runs the 87 tests.

## Limits

- Your data lives in this browser or phone only. Clearing site data removes it, and there is no sync between devices yet.
- The exercise list is in English and comes as it is from free-exercise-db.
- The web version downloads about 11 MB the first time, most of it exercise pictures and the database engine.

## Costs

Nothing to run: GitHub Pages serves it, and there is no server or account behind it.

## Credits

MIT licensed. Exercises and pictures come from [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (public domain). The body drawing comes from [react-native-body-highlighter](https://github.com/HichamELBSI/react-native-body-highlighter) (MIT).

This app gives general information, not medical advice.
