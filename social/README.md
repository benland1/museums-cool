# Daily social clips

Every day a GitHub Action records museums.cool being used, and an n8n workflow
posts one clip to the museums.cool Instagram and TikTok accounts.

| Step | Where | When |
| --- | --- | --- |
| Record the next 3 days of clips | `.github/workflows/social.yml` → `social/run.py` | daily, about 1:50 am Pacific |
| Publish clips + `queue.json` | the `social` release of this repository | same run |
| Post today's clip | n8n workflow "museums.cool — Daily Short" (via Zernio) | daily, late afternoon Pacific, two retries |

## Files

- `scenes.py`: each clip is one museum and a short list of shots from its own film
  (`Film.playOnly` in `*/film.js`): rooms, paintings repainted stroke by stroke,
  the great statues, and stepping inside a painting.
- `screen.py`: records a scene as 1080 × 1920 frames of the whole page on a virtual
  clock (`vclock.js`), with a tap marker, hook and end card, over the museum's film score.
- `catalog.json`: captions, hooks, hashtags and the posting order.
- `run.py`: picks what to render, uploads, keeps `queue.json`. `promote.py` puts reviewed
  renders from the `social-samples` release into the queue.

## Rules

- A clip is not used again until every clip in the order has run once; the second time round it gets its second hook.
- Three days are always rendered ahead, so one failed night does not miss a post.
- Videos older than 21 days are deleted from the release; their rows stay in `queue.json`.

To try a scene: `python3 -m http.server 8770 &` from the repository root, then
`python3 social/screen.py --scene mona-lisa --out mona.mp4`.
