# Voice-over audio

Drop real recordings here as `assets/audio/<lang>/<key>.mp3`, then register them in
`src/audio/manifest.ts` (flip `byLocale[<lang>][<key>] = require('../../assets/audio/<lang>/<key>.mp3')`).

Supported locales: `en`, `tr`, `id`, `zh`, `hi`.

`silence.mp3` is a 300 ms silent clip used as a fallback so the app runs before real VO
is recorded.
