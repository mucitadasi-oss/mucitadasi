# Mucit Adası

Early-computational-thinking app for kids ages 3–5. Fully interactive (no videos),
drag-and-drop mini-games, friendly robot mascot, and voice-guided prompts in
**English, Turkish, Indonesian, Chinese (Simplified), and Hindi**.

This first slice ships:

- Language picker (first-launch) with persistence via `AsyncStorage`.
- Home with five large, rounded module tiles and the mascot **Miko**.
- Numbers module fully playable (two mini-games: *Tap-to-Count* and *Drag-the-Digit*).
- The other four modules (Colors/Shapes, Animals, Directions, Flags) are navigable
  stubs using a shared *Coming Soon* screen.
- Parent gate (“drag the star to the cloud”) that cycles the app language.

## Design rules enforced in code

| Pattern                          | Where it lives                                             |
| -------------------------------- | ---------------------------------------------------------- |
| Micro-loop (5–10 s per round)    | `src/screens/NumbersScreen.tsx` phase machine              |
| Imitation / demo-before-do       | `phase === 'demo'` in `TapToCount`                         |
| Autonomy / 2-option picker       | `choose` phase → `pickTwoChoices()` in `config.ts`         |
| Repetition with variation        | `NUMBER_THEMES` rotation on round end                      |
| Errorless learning (no red X)    | `DragItem` spring-back, `DragTheDigit` warm-any-drop       |
| Progression without pressure     | `StarTray` only — no scores/timers/leaderboards            |
| Very large tap targets           | `tap.min = 88` in `theme/tokens.ts`, enforced on all buttons |
| Minimal text, voice-first        | `useVoice` + `manifest.ts`, strings short, mascot narrates |

## Quick start

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go (iOS or Android), or press `i` / `a` for a simulator.

## Adding voice-over audio

Drop real recordings at `assets/audio/<lang>/<key>.mp3`, then register them in
`src/audio/manifest.ts`:

```ts
const byLocale: Record<LocaleCode, LocaleManifest> = {
  en: {
    greeting: require('../../assets/audio/en/greeting.mp3'),
    'game.countThem': require('../../assets/audio/en/game.countThem.mp3'),
    // …
  },
  // tr / id / zh / hi …
};
```

Before real clips are recorded, a 300 ms silent `silence.mp3` is used as a fallback —
the app runs end-to-end without any missing-asset errors.

## Project layout

```
App.tsx
src/
  theme/          tokens + ThemeProvider
  i18n/           i18next setup + 5 locale JSON files
  audio/          manifest + useVoice hook
  navigation/     native-stack root
  components/     Mascot, BigButton, ModuleTile, StarTray, DragItem, DropZone,
                  Confetti, ParentGate
  screens/        LanguagePicker, Home, Numbers, StubModule
  games/numbers/  TapToCount, DragTheDigit, config (themes + round params)
assets/
  audio/          silence.mp3 placeholder + per-locale folders
  images/         reserved for future raster assets
```
