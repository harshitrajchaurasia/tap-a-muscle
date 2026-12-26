# Tap a muscle

A workout app. Tap a muscle on the body map, get exercises for it, build a routine and log your sets.

**[Open the app in your browser](https://harshitrajchaurasia.github.io/tap-a-muscle/)**. It works on phones and computers, and needs no account.

![The body map and the exercises for the chest](docs/preview.png)

## What it does

- Front and back body map you can tap
- 873 exercises with pictures and steps, searchable and grouped by muscle
- Favourites, a workout timer and a log of every set
- Routines you build yourself, or a ready-made starter routine to begin with
- Everything is saved on your own device in a small database

## Built with

Expo and React Native in TypeScript, so one codebase gives an Android, iPhone and web app. SQLite stores the data, on the web too.

GitHub Pages cannot send the two headers that SQLite needs in a browser. `public/isolate.js` adds them with a small service worker.

## Run it

```
npm ci
npx expo start
```

Press `w` for the browser, or scan the code with Expo Go. `npm run build:web` makes the version on GitHub Pages, `npm test` runs the 87 tests.

## Credits

MIT licensed. Exercises and pictures come from [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (public domain). The body drawing comes from [react-native-body-highlighter](https://github.com/HichamELBSI/react-native-body-highlighter) (MIT).

This app gives general information, not medical advice.
