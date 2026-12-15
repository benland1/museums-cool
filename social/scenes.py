"""Scenes for the daily museums.cool screen recordings (screen.py).

Each scene opens one museum (page), walks in, taps "Play the film" and plays a
short list of the site's own film shots (Film.playOnly):
  room:<room id>[:flip]      a glide down a room
  work:<work id>:<1|-1>      approach a painting while it is repainted on the wall, stroke by stroke
  inner:<work id>            step inside the painting (its depth map)
  special:<name>             the museum's set pieces: Louvre victory / venus, Orsay nave / clock,
                             Rijksmuseum gallery / watch
Shot lengths in the films: room 9 s, work 13 s, inner 15 s, specials 11-14 s.
"""

LEN = {"room": 9, "work": 13, "inner": 15,
       "special:victory": 13, "special:venus": 12, "special:nave": 14, "special:clock": 11,
       "special:gallery": 14, "special:watch": 14}
LEAD, TAIL = 1.6, 2.6       # before the film starts; after it ends (the end card)


def shots_len(shots):
    tot = 0
    for s in shots:
        k = s.split(":")
        tot += LEN.get(f"{k[0]}:{k[1]}", LEN.get(k[0], 12))
    return tot


def film(page, shots, hook, **kw):
    steps = [("tap", LEAD - 0.5, "#film"), ("film", LEAD - 0.35, shots)]
    return dict(page=page, hook=hook, dur=round(LEAD + shots_len(shots) + TAIL, 1), steps=steps, **kw)


SCENES = {
    # ---------------- Louvre
    "mona-lisa":   film("louvre", ["work:mona-lisa:-1", "inner:mona-lisa"], "Step inside the Mona Lisa"),
    "raft-medusa": film("louvre", ["work:raft-of-the-medusa:-1", "inner:raft-of-the-medusa"], "Walk into the Raft of the Medusa",
                        music_offset=40),
    "winged-victory": film("louvre", ["special:victory", "room:galerie"], "The Winged Victory, 2,200 years old", music_offset=8),
    "liberty":     film("louvre", ["room:mollien", "work:liberty-leading-the-people:1"],
                        "Watch Liberty Leading the People being painted", music_offset=70),
    "napoleon":    film("louvre", ["room:daru", "work:coronation-of-napoleon:1"],
                        "This painting is almost 10 metres wide", music_offset=100),
    "venus-cana":  film("louvre", ["special:venus", "work:wedding-at-cana:1"],
                        "The Venus de Milo, then the Louvre's biggest painting", music_offset=20),
    # ---------------- Musée d'Orsay
    "orsay-nave":  film("orsay", ["special:nave", "special:clock"], "A Paris railway station, turned into a museum"),
    "starry-night": film("orsay", ["work:starry-night-rhone:-1", "inner:starry-night-rhone"], "Step inside Van Gogh's Starry Night",
                         music_offset=60),
    "poppies":     film("orsay", ["room:impress", "work:poppies:1"], "Watch Monet paint the Poppies", music_offset=30),
    "van-gogh":    film("orsay", ["room:vangogh", "work:van-gogh-self-portrait:1"], "Van Gogh, brushstroke by brushstroke",
                        music_offset=90),
    "moulin":      film("orsay", ["work:moulin-de-la-galette:-1", "inner:moulin-de-la-galette"],
                        "Step into a Paris dance, 1876", music_offset=120),
    # ---------------- Rijksmuseum
    "night-watch": film("rijks", ["special:watch", "work:night-watch:1"], "The Night Watch, at its real size"),
    "milkmaid":    film("rijks", ["room:vermeer", "work:milkmaid:1"], "Watch Vermeer paint The Milkmaid", music_offset=50),
    "winter":      film("rijks", ["work:winter-landscape:1", "inner:winter-landscape"], "Step inside a Dutch winter, 1608",
                        music_offset=80),
    "honour":      film("rijks", ["special:gallery", "work:jewish-bride:1"], "The Rijksmuseum's Gallery of Honour",
                        music_offset=20),
    "night-watch-inside": film("rijks", ["work:night-watch:-1", "inner:night-watch"], "Step inside The Night Watch",
                               music_offset=110),
}


# Profile-grid covers: title (and artist) per clip. The moment is worked out from the shots:
# the last second of the first painting shot (fully painted, framed), else the middle of the first set piece.
TITLES = {
    "mona-lisa": ("MONA LISA", "Leonardo da Vinci · Louvre"),
    "raft-medusa": ("THE RAFT OF THE MEDUSA", "Géricault · Louvre"),
    "winged-victory": ("WINGED VICTORY", "Samothrace · Louvre"),
    "liberty": ("LIBERTY LEADING THE PEOPLE", "Delacroix · Louvre"),
    "napoleon": ("THE CORONATION OF NAPOLEON", "David · Louvre"),
    "venus-cana": ("VENUS DE MILO", "Louvre", 7.6),
    "orsay-nave": ("MUSÉE D'ORSAY", "Paris"),
    "starry-night": ("STARRY NIGHT", "Van Gogh · Orsay"),
    "poppies": ("POPPIES", "Monet · Orsay"),
    "van-gogh": ("SELF-PORTRAIT", "Van Gogh · Orsay"),
    "moulin": ("BAL DU MOULIN DE LA GALETTE", "Renoir · Orsay"),
    "night-watch": ("THE NIGHT WATCH", "Rembrandt · Rijksmuseum"),
    "milkmaid": ("THE MILKMAID", "Vermeer · Rijksmuseum"),
    "winter": ("WINTER LANDSCAPE", "Avercamp · Rijksmuseum"),
    "honour": ("GALLERY OF HONOUR", "Rijksmuseum", 8.6),
    "night-watch-inside": ("INSIDE THE NIGHT WATCH", "Rembrandt · Rijksmuseum"),
}


def cover(name):
    sc = SCENES.get(name)
    if not sc or name not in TITLES:
        return None
    shots = sc["steps"][-1][2]
    t, pick = LEAD, None
    for sh in shots:
        k = sh.split(":")
        n = LEN.get(f"{k[0]}:{k[1]}", LEN.get(k[0], 12))
        if k[0] == "work":
            pick = t + n - 1.0; break
        if k[0] == "special" and pick is None:
            pick = t + n * 0.5
        t += n
    if pick is None:
        pick = LEAD + 5
    title, sub = TITLES[name][:2]
    if len(TITLES[name]) > 2:
        pick = TITLES[name][2]
    return {"t": round(pick, 2), "label": title, "sub": sub}


COVERS = {k: cover(k) for k in SCENES}


def get(name):
    if name not in SCENES:
        raise SystemExit(f"no scene called {name!r}; have: {', '.join(SCENES)}")
    return SCENES[name]


def expand(sc):
    out = []
    for st in sc["steps"]:
        kind, at = st[0], float(st[1])
        if kind == "tap":
            out += [{"kind": "tapmark", "at": at, "sel": st[2], "xy": [330, 120]},
                    {"kind": "tapmark_only", "at": at}]
        elif kind == "film":
            out.append({"kind": "film", "at": at, "shots": st[2]})
        elif kind == "tween":
            out.append({"kind": "tween", "at": at, "until": float(st[2]), "code": st[3]})
        elif kind == "js":
            out.append({"kind": "js", "at": at, "code": st[2]})
        else:
            raise SystemExit(f"unknown step {kind}")
    return [a for a in out if a["kind"] != "tapmark_only"]
