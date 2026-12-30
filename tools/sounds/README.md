# Sounds of ranked games

`assets/snd_ranked/*.mp3` are made by `mix.py` from real recordings, all released as CC0 1.0:

- **VSCO 2 Community Edition**, Versilian Studios: https://github.com/sgossner/VSCO-2-CE (trumpet, horn, trombone, tuba, timpani, drums, cymbals, gong, glockenspiel, bell tree, anvil)
- **BigSoundBank**, Joseph Sardin: https://bigsoundbank.com/licenses.html, numbers 0021, 0211, 0236, 0237, 0648, 0785, 1121, 1799, 1801, 1998, 2000, 2205, 2206
- **Casino Audio**, Kenney: https://kenney.nl/assets/casino-audio (cards)

Nothing is synthesized. Every note is a recorded note, moved by two semitones at most. `check.py` measures the result: chords, beats, loudness.
The big moments are at fixed times, and the pictures in `src/g8j_rankfx.js` wait for them (`RFHIT`).

    VSCO=<folder of the orchestra> CC0=<folder with bsb/ and k/casino-audio/> python mix.py assets/snd_ranked
