# Narrated painting reels

The approved museums.cool style (Dec 2026): tight detail, slow glides cut to the audio guide's words, a pull-back that
reveals the painting and its frame, museums.cool, then a push back into the first frame so the clip loops.

- `specs.py`: one entry per painting (hook, narration cuts, captions, camera shots, reveal). Add a painting here.
- `plates.py`: photographs the framed painting straight on in the museum page; saved in `plates/`.
- `lips.py`: measures where each frame's inner edge sits. `align.py`: word timings for the narration.
- `reel.py <id> stills out.jpg` to check framing, `reel.py <id> film out.mp4` to render.
- `covers.py`: profile-grid cover. `mona_lisa.py`: the original film the style came from.
- plates, lips, align, covers and mona_lisa were written for a scratch folder: adjust the paths at the top before running.
- Fonts: Cormorant Garamond (SIL Open Font License).

Finished films go into the posting queue through `.github/workflows/social-load.yml`: push a branch holding `reels.json`,
the mp4s and the covers, then run the workflow with that branch name.
