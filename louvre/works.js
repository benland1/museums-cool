/* Works, rooms and the staged painting method for each canvas.
   ev: 'doc' = recorded by technical study, restoration or a period account
       'rec' = reconstruction from the painter's known working practice */
const PIG = {
  leadwhite: ['Lead white', '#f1ede0'], vermilion: ['Vermilion', '#c8372b'], umber: ['Umber', '#5a3f28'],
  ochre: ['Yellow ochre', '#c59a3d'], ultramarine: ['Ultramarine', '#2a3f9c'], azurite: ['Azurite', '#2f6f9e'],
  leadtin: ['Lead-tin yellow', '#e6d36a'], coppergreen: ['Copper green', '#2f7a57'], black: ['Bone black', '#1b1a18'],
  redlake: ['Red lake', '#8e1f3a'], sienna: ['Burnt sienna', '#8a4a26'], bitumen: ['Bitumen', '#2a1c12'],
  prussian: ['Prussian blue', '#1f3a5c'], naples: ['Naples yellow', '#e9d08a'], cobalt: ['Cobalt blue', '#2f55a8'],
  charcoal: ['Charcoal', '#3a3632'], redearth: ['Red earth', '#8b3b2a'], orpiment: ['Orpiment', '#e2a72e'],
  greenearth: ['Green earth', '#6f7f5a'], chalk: ['White chalk', '#e8e4da'], gesso: ['Gesso', '#ece6d6']
};

const ROOMS = [
  { id: 'daru', name: 'Salle Daru', no: 'Room 702', sub: 'French Neoclassicism', x0: -48, x1: -9.3, z0: -7, z1: 7, h: 11, wall: 'wallRed',
    doors: [{ side: 'E', a: -2.5, b: 2.5, h: 6 }] },
  { id: 'denon', name: 'Salon Denon', no: 'Room 701', sub: 'Between the red rooms', x0: -8.7, x1: 8.7, z0: -9, z1: 8.7, h: 13, wall: 'wallRed',
    doors: [{ side: 'W', a: -2.5, b: 2.5, h: 6 }, { side: 'E', a: -2.5, b: 2.5, h: 6 }, { side: 'S', a: -8.3, b: -5.9, h: 4.5 }, { side: 'S', a: 5.9, b: 8.3, h: 4.5 }] },
  { id: 'mollien', name: 'Salle Mollien', no: 'Room 700', sub: 'French Romanticism', x0: 9.3, x1: 48, z0: -7, z1: 7, h: 11, wall: 'wallRed',
    doors: [{ side: 'W', a: -2.5, b: 2.5, h: 6 }] },
  { id: 'etats', name: 'Salle des États', no: 'Room 711', sub: 'Venetian painting and the Mona Lisa', x0: -11, x1: 11, z0: 9.3, z1: 40.7, h: 10, wall: 'wallNavy',
    doors: [{ side: 'N', a: -8.3, b: -5.9, h: 4.5 }, { side: 'N', a: 5.9, b: 8.3, h: 4.5 }, { side: 'S', a: -8.5, b: -5.5, h: 5 }, { side: 'S', a: 5.5, b: 8.5, h: 5 }] },
  { id: 'galerie', name: 'Grande Galerie', no: 'Rooms 710 to 712', sub: 'Italian painting', x0: -52, x1: 52, z0: 41.3, z1: 51, h: 9, wall: 'wallGrey',
    doors: [{ side: 'N', a: -8.5, b: -5.5, h: 5 }, { side: 'N', a: 5.5, b: 8.5, h: 5 }, { side: 'E', a: 44.0, b: 48.3, h: 5.5 }, { side: 'W', a: 44.0, b: 48.3, h: 5.5 }] },
  { id: 'carre', name: 'Salon Carr\u00e9', no: 'Room 708', sub: 'Early Italian painting', x0: 52.6, x1: 66.6, z0: 39.15, z1: 53.15, h: 10.5, wall: 'wallRed',
    doors: [{ side: 'W', a: 44.0, b: 48.3, h: 5.5 }, { side: 'E', a: 44.0, b: 48.3, h: 5.5 }] },
  { id: 'antiques', name: 'Salle de la V\u00e9nus de Milo', no: 'Room 345', sub: 'Greek antiquities', x0: -86, x1: -52.6, z0: 39.65, z1: 52.65, h: 8.5, wall: 'wallPale', floor: 'floorStone', plain: true, noSky: true,
    doors: [{ side: 'E', a: 44.0, b: 48.3, h: 5.5 }] },
  { id: 'escalier', custom: true, name: 'Escalier Daru', no: 'Room 703', sub: 'The Winged Victory of Samothrace', x0: 67.2, x1: 106, z0: 37, z1: 55.3, h: 18, doors: [] }
];

/* helpers that keep the stage lists readable */
const ground = (color, name, ev, note, pig) => ({ kind: 'ground', color, name, ev, note, pig, dur: 4 });
const draw = (style, color, name, ev, note, pig, dur) => ({ kind: 'draw', style, color, name, ev, note, pig, dur: dur || 9 });
const paint = (o, name, ev, note, pig) => Object.assign({ kind: 'paint', name, ev, note, pig }, o);
const varnish = (note) => ({ kind: 'varnish', name: 'Finished surface', ev: 'rec', note, pig: [], dur: 3 });

const WORKS = [
  /* ---------------- Salle des États ---------------- */
  { id: 'mona-lisa', title: 'Mona Lisa', orig: 'La Joconde', artist: 'Leonardo da Vinci', date: 'about 1503 to 1519',
    medium: 'Oil on poplar panel', w: 0.53, h: 0.77, room: 'etats', x: 0, z: 33, n: [0, -1], y0: 1.45, d: 2.0,
    support: '#b9966a', under: ['#2e2218', '#d8c9a4'], hatch: 0.79,
    stages: [
      ground('#e7e0cc', 'Poplar panel, white priming', 'doc', 'A single poplar plank, primed with lead white. X-ray fluorescence at the French museums laboratory in 2010 read this lead-white layer beneath the flesh paint.', ['gesso', 'leadwhite']),
      draw('pounce', '#4a3a2c', 'Transferred design', 'doc', 'A 2020 multispectral study reported pounce marks along the hairline and hand, the dotted trace left when a design is transferred from a pricked cartoon. The hatching slopes from upper left to lower right, as in Leonardo’s left-handed drawings.', ['charcoal']),
      paint({ src: 'under', w: 30, len: 60, cov: 1.4, alpha: 0.85, weight: 'uniform', order: 'random', dur: 12 }, 'Brown shadow underpaint', 'rec', 'Leonardo’s unfinished panels, the Adoration of the Magi and the Saint Jerome, show the whole figure modelled in brown shadow before any colour. This stage follows them.', ['umber', 'black', 'leadwhite']),
      paint({ src: 'b2', w: 15, len: 38, cov: 1.2, alpha: 0.8, weight: 'uniform', order: 'random', dur: 13 }, 'Flesh and first colour', 'doc', 'Flesh of lead white with a little vermilion and earth, the far landscape in blues. The 2010 analysis counted four superimposed layers in the lit flesh, from priming to varnish.', ['leadwhite', 'vermilion', 'ochre', 'ultramarine']),
      paint({ src: 'sharp', w: 34, len: 70, cov: 9, alpha: 0.13, weight: 'dark', order: 'pass', dur: 26, soft: true }, 'Sfumato glazes', 'doc', 'The study measured translucent glazes only 1 to 2 micrometres thick, built up to about 30 deep, the whole film thinner than 40 micrometres. The shadows deepen layer by layer and no brushstroke stays visible.', ['umber', 'redlake', 'black']),
      paint({ src: 'sharp', w: 5, len: 16, cov: 1, alpha: 0.95, weight: 'detail', order: 'random', dur: 12 }, 'Veil, embroidery and landscape', 'rec', 'The gauze veil, the knotwork at the neckline and the bridge go in last. Leonardo kept the panel with him until his death in 1519.', ['leadwhite', 'ochre', 'ultramarine']),
      varnish('The portrait as it hangs today, under glass, behind a yellowed varnish that conservators have chosen to leave.')
    ] },

  { id: 'wedding-at-cana', title: 'The Wedding Feast at Cana', orig: 'Les Noces de Cana', artist: 'Paolo Veronese', date: '1562 to 1563',
    medium: 'Oil on canvas', w: 9.94, h: 6.77, room: 'etats', x: 0, z: 9.3, n: [0, 1], y0: 1.7,
    support: '#cdbb93', under: ['#4a3c2c', '#e6dcc2'], hatch: -0.5,
    stages: [
      ground('#e4dbc6', 'Canvas with a thin gesso ground', 'rec', 'Several lengths of Venetian canvas sewn together and given a thin, pale ground. The contract of 6 June 1562 with the monks of San Giorgio Maggiore set the size to fill their refectory wall.', ['gesso']),
      draw('line', '#5a4632', 'Architecture and perspective', 'rec', 'The Palladian colonnades and balustrade are ruled first. Venetian painters drew with the brush directly on the ground, and Veronese set his stage before filling it.', ['umber']),
      paint({ src: 'b1', w: 46, len: 90, cov: 1.3, alpha: 0.9, weight: 'uniform', order: 'y', dur: 12 }, 'Sky and stone', 'rec', 'Sky, towers and marble are laid in from the top down, leaving the crowd as a reserve to be painted over the setting.', ['azurite', 'leadwhite', 'ochre']),
      paint({ src: 'b2', w: 17, len: 40, cov: 1.3, alpha: 0.9, weight: 'uniform', order: 'y', dur: 16 }, 'The guests, in costly colour', 'doc', 'The contract required the best pigments, ultramarine included. Some 130 figures follow, in azurite, vermilion, orpiment and copper greens.', ['ultramarine', 'azurite', 'vermilion', 'orpiment', 'coppergreen', 'redlake']),
      paint({ src: 'sharp', w: 9, len: 24, cov: 1.2, alpha: 0.95, weight: 'uniform', order: 'random', dur: 16 }, 'Silks, faces and musicians', 'rec', 'Brocades, portraits and the quartet at the centre, where tradition sees Veronese himself in white with a viol, are worked up wet over dry.', ['leadwhite', 'leadtin', 'redlake']),
      paint({ src: 'sharp', w: 4, len: 13, cov: 1, alpha: 1, weight: 'detail', order: 'random', dur: 12 }, 'Highlights and revisions', 'doc', 'The 1989 to 1992 restoration found the steward’s coat had been overpainted red and returned it to its original green.', ['leadwhite', 'leadtin', 'coppergreen']),
      varnish('Taken from Venice by French troops in 1797, cut in two for the journey and rejoined in Paris.')
    ] },

  /* ---------------- Grande Galerie ---------------- */
  { id: 'virgin-of-the-rocks', title: 'The Virgin of the Rocks', orig: 'La Vierge aux rochers', artist: 'Leonardo da Vinci', date: 'about 1483 to 1486',
    medium: 'Oil on panel, transferred to canvas', w: 1.22, h: 1.99, room: 'galerie', x: -16, z: 51, n: [0, -1], y0: 1.3,
    support: '#b9966a', under: ['#17120d', '#b9a37a'], hatch: 0.79,
    stages: [
      ground('#e2dac4', 'Panel and priming', 'doc', 'Painted on wood for an altarpiece in Milan under a contract of 1483. The paint was transferred to canvas in 1806.', ['gesso', 'leadwhite']),
      draw('line', '#3c3026', 'Brush underdrawing', 'rec', 'Figures placed in a pyramid, their hands linked by gesture. Leonardo’s underdrawings, where infrared has shown them, are free and searching.', ['charcoal']),
      paint({ src: 'under', w: 30, len: 60, cov: 1.5, alpha: 0.9, weight: 'uniform', order: 'lumrev', dur: 13 }, 'Dark underpainting', 'rec', 'The grotto is established as near-black shadow, so that the figures can be drawn out of darkness.', ['umber', 'black']),
      paint({ src: 'b2', w: 16, len: 38, cov: 1.2, alpha: 0.75, weight: 'light', order: 'lum', dur: 14 }, 'Light drawn out of shadow', 'rec', 'Flesh and drapery are raised gradually from the dark, lightest passages last.', ['leadwhite', 'vermilion', 'ochre', 'ultramarine']),
      paint({ src: 'sharp', w: 30, len: 60, cov: 7, alpha: 0.15, weight: 'dark', order: 'pass', dur: 20, soft: true }, 'Glazes', 'doc', 'The 2010 X-ray fluorescence study covered seven Leonardo paintings in the Louvre, measuring the thin glaze layers in each face.', ['umber', 'redlake']),
      paint({ src: 'sharp', w: 4.5, len: 14, cov: 1, alpha: 0.95, weight: 'detail', order: 'random', dur: 12 }, 'Plants, rock and water', 'rec', 'Iris, columbine and the layered rock are painted with a naturalist’s attention.', ['coppergreen', 'leadtin', 'leadwhite']),
      varnish('The first of two versions. The second hangs in the National Gallery, London.')
    ] },

  { id: 'belle-jardiniere', title: 'La Belle Jardinière', orig: 'La Vierge à l’Enfant avec le petit saint Jean-Baptiste', artist: 'Raphael', date: '1507 to 1508',
    medium: 'Oil on poplar panel', w: 0.80, h: 1.22, room: 'galerie', x: -24, z: 51, n: [0, -1], y0: 1.45,
    support: '#b9966a', under: ['#5a5340', '#e9e2c9'], hatch: -0.7,
    stages: [
      ground('#ece6d2', 'Gessoed panel', 'rec', 'A poplar panel with a smooth white gesso ground, the standard Florentine support.', ['gesso']),
      draw('pounce', '#4b4034', 'Cartoon pounced onto the panel', 'rec', 'Raphael worked from full-size cartoons, pricked along the lines and dusted with charcoal. Dotted transfer lines show under several of his Florentine Madonnas.', ['charcoal']),
      paint({ src: 'under', w: 26, len: 50, cov: 1.3, alpha: 0.8, weight: 'uniform', order: 'random', dur: 10 }, 'Pale underpaint', 'rec', 'Forms are washed in lightly, keeping the white ground luminous beneath the colour.', ['greenearth', 'leadwhite']),
      paint({ src: 'b2', w: 15, len: 36, cov: 1.3, alpha: 0.9, weight: 'uniform', order: 'y', dur: 14 }, 'Sky, landscape and draperies', 'rec', 'Blue distance and the Virgin’s red dress and blue mantle are laid in as clear local colour.', ['ultramarine', 'vermilion', 'redlake', 'leadwhite']),
      paint({ src: 'sharp', w: 8, len: 22, cov: 1.3, alpha: 0.9, weight: 'uniform', order: 'random', dur: 14 }, 'Blended flesh', 'rec', 'The pyramid of mother and children is modelled with soft transitions Raphael had studied in Leonardo.', ['leadwhite', 'vermilion', 'ochre']),
      paint({ src: 'sharp', w: 4, len: 12, cov: 1, alpha: 1, weight: 'detail', order: 'random', dur: 11 }, 'Flowers, haloes and signature', 'doc', 'The painting is signed and dated on the hem of the Virgin’s mantle.', ['leadtin', 'coppergreen', 'leadwhite']),
      varnish('The nickname comes from the garden setting.')
    ] },

  { id: 'castiglione', title: 'Portrait of Baldassare Castiglione', orig: 'Portrait de Baldassare Castiglione', artist: 'Raphael', date: 'about 1514 to 1515',
    medium: 'Oil on canvas', w: 0.67, h: 0.82, room: 'galerie', x: 16, z: 51, n: [0, -1], y0: 1.45,
    support: '#c4b08a', under: ['#3a332b', '#d9cfb8'], hatch: -0.7,
    stages: [
      ground('#cfc2a4', 'Canvas, warm pale ground', 'doc', 'Unusually for Raphael the support is canvas, and the weave stays visible through the thin paint.', ['gesso', 'ochre']),
      draw('line', '#3f372f', 'Drawing the sitter', 'rec', 'A three-quarter pose with clasped hands, echoing the Mona Lisa that Raphael had seen in Florence.', ['charcoal']),
      paint({ src: 'under', w: 26, len: 50, cov: 1.3, alpha: 0.85, weight: 'uniform', order: 'random', dur: 10 }, 'Grey and brown lay-in', 'rec', 'The whole portrait is set out in a narrow range of greys, browns and black.', ['umber', 'black', 'leadwhite']),
      paint({ src: 'b2', w: 14, len: 34, cov: 1.3, alpha: 0.9, weight: 'uniform', order: 'random', dur: 13 }, 'Fur, velvet and background', 'doc', 'A deliberately restrained palette. The glowing background is a thin beige-grey, the costume black velvet and grey squirrel fur.', ['black', 'leadwhite', 'umber', 'ochre']),
      paint({ src: 'sharp', w: 7, len: 20, cov: 1.3, alpha: 0.9, weight: 'uniform', order: 'random', dur: 14 }, 'The face', 'rec', 'Flesh is worked wet-in-wet, with the blue eyes as the only strong colour.', ['leadwhite', 'vermilion', 'azurite']),
      paint({ src: 'sharp', w: 3.5, len: 11, cov: 1, alpha: 1, weight: 'detail', order: 'random', dur: 10 }, 'Beard, shirt and catchlights', 'rec', 'Fine hairs and the white of the shirt finish the head.', ['leadwhite', 'black']),
      varnish('Rembrandt sketched this portrait at an Amsterdam sale in 1639.')
    ] },

  { id: 'death-of-the-virgin', title: 'The Death of the Virgin', orig: 'La Mort de la Vierge', artist: 'Caravaggio', date: 'about 1601 to 1606',
    medium: 'Oil on canvas', w: 2.45, h: 3.69, room: 'galerie', x: 26, z: 51, n: [0, -1], y0: 1.2,
    support: '#b7a27c', under: ['#1a0f0b', '#8a5a3c'], hatch: 0.3,
    stages: [
      ground('#4a2c20', 'Dark red-brown ground', 'doc', 'Caravaggio prepared his canvases with a dark, reddish-brown ground and let it stand as the half-shadow in the finished picture.', ['redearth', 'umber']),
      draw('incise', '#b89878', 'Incisions in the wet ground', 'doc', 'No preparatory drawings by Caravaggio are known. Instead his canvases carry lines scored into the ground with a stylus or brush handle to fix a contour or a pose.', [], 6),
      paint({ src: 'under', w: 30, len: 60, cov: 1.2, alpha: 0.8, weight: 'uniform', order: 'lumrev', dur: 10 }, 'Shadows massed', 'rec', 'The room is closed in darkness first, under the great red curtain.', ['black', 'umber', 'redearth']),
      paint({ src: 'b2', w: 15, len: 36, cov: 1.3, alpha: 0.9, weight: 'light', order: 'lum', dur: 16 }, 'Painted from the model', 'doc', 'He painted directly from posed models. The Carmelites of Santa Maria della Scala rejected the altarpiece, partly for the plainness of the dead Virgin.', ['redearth', 'vermilion', 'ochre', 'leadwhite']),
      paint({ src: 'sharp', w: 8, len: 22, cov: 1.3, alpha: 0.92, weight: 'light', order: 'lum', dur: 15 }, 'The fall of light', 'rec', 'Light from high on the left picks out bald heads, the Virgin’s face and hand. The brightest lead-white passages come last.', ['leadwhite', 'vermilion', 'ochre']),
      paint({ src: 'sharp', w: 9, len: 24, cov: 1.1, alpha: 1, weight: 'uniform', order: 'random', dur: 9 }, 'Unifying the darks', 'rec', 'Thin dark glazes knit figures and ground together.', ['black', 'umber']),
      varnish('Bought for the Duke of Mantua on the advice of Rubens.')
    ] },

  /* ---------------- Salle Daru ---------------- */
  { id: 'coronation-of-napoleon', title: 'The Coronation of Napoleon', orig: 'Le Sacre de Napoléon', artist: 'Jacques-Louis David', date: '1805 to 1807',
    medium: 'Oil on canvas', w: 9.79, h: 6.21, room: 'daru', x: -28, z: -7, n: [0, 1], y0: 1.5,
    support: '#cdbb93', under: ['#4a4034', '#e2d8c0'], hatch: -0.6,
    stages: [
      ground('#e1d8c2', 'Primed canvas', 'rec', 'A canvas nearly ten metres wide, set up in a former chapel near the Sorbonne that David used as a studio.', ['leadwhite', 'chalk']),
      draw('grid', '#5b4a3a', 'Squared transfer and contours', 'doc', 'David enlarged his composition drawing with a squared grid, and drew figures nude before clothing them. His squared studies for this picture survive.', ['charcoal', 'chalk'], 11),
      paint({ src: 'under', w: 44, len: 90, cov: 1.3, alpha: 0.85, weight: 'uniform', order: 'random', dur: 11 }, 'Thin brown lay-in', 'rec', 'A rubbed-in monochrome sets the masses of Notre-Dame and the court.', ['umber', 'sienna', 'leadwhite']),
      paint({ src: 'b2', w: 18, len: 40, cov: 1.3, alpha: 0.9, weight: 'uniform', order: 'y', dur: 15 }, 'Architecture, velvet and ermine', 'rec', 'Green hangings, crimson velvet and gold embroidery are blocked in section by section, with help from his assistant Georges Rouget.', ['coppergreen', 'vermilion', 'redlake', 'naples']),
      paint({ src: 'sharp', w: 9, len: 24, cov: 1.3, alpha: 0.95, weight: 'uniform', order: 'random', dur: 16 }, 'Portraits from life', 'doc', 'Many of the heads were studied from sittings. Napoleon’s mother is shown in the central box although she did not attend.', ['leadwhite', 'vermilion', 'ochre']),
      paint({ src: 'sharp', w: 4, len: 12, cov: 1, alpha: 1, weight: 'detail', order: 'random', dur: 12 }, 'The changed gesture', 'doc', 'David first painted Napoleon crowning himself, then repainted him raising the crown over Joséphine. The earlier pose is still faintly visible.', ['leadwhite', 'naples']),
      varnish('Napoleon is reported to have said of it that one walks in this picture.')
    ] },

  { id: 'oath-of-the-horatii', title: 'The Oath of the Horatii', orig: 'Le Serment des Horaces', artist: 'Jacques-Louis David', date: '1784',
    medium: 'Oil on canvas', w: 4.25, h: 3.30, room: 'daru', x: -34, z: 7, n: [0, -1], y0: 1.4,
    support: '#cdbb93', under: ['#3f372e', '#ded3ba'], hatch: -0.6,
    stages: [
      ground('#ddd3bc', 'Primed canvas', 'doc', 'Painted in Rome in 1784 for the French crown and shown at the Paris Salon of 1785.', ['leadwhite', 'chalk']),
      draw('grid', '#54463a', 'Perspective and outline', 'doc', 'The floor lines and the brothers’ arms converge on the father’s hand gripping the swords, the vanishing point of the whole design.', ['charcoal'], 10),
      paint({ src: 'under', w: 34, len: 70, cov: 1.3, alpha: 0.85, weight: 'uniform', order: 'random', dur: 10 }, 'Monochrome lay-in', 'rec', 'Three arches, three groups. The stage is set in grey-brown before colour.', ['umber', 'black', 'leadwhite']),
      paint({ src: 'b2', w: 15, len: 36, cov: 1.3, alpha: 0.9, weight: 'uniform', order: 'random', dur: 14 }, 'Local colour', 'rec', 'Red cloak, white tunic and blue drapery are laid flat and clear, each inside its contour.', ['vermilion', 'leadwhite', 'prussian', 'ochre']),
      paint({ src: 'sharp', w: 7.5, len: 20, cov: 1.3, alpha: 0.95, weight: 'uniform', order: 'random', dur: 15 }, 'Sculptural modelling', 'rec', 'Muscle and fold are modelled like relief, the brushwork fused until it disappears.', ['leadwhite', 'ochre', 'sienna']),
      paint({ src: 'sharp', w: 3.5, len: 11, cov: 1, alpha: 1, weight: 'detail', order: 'random', dur: 11 }, 'Steel and edges', 'rec', 'Blades, helmets and sandal straps are sharpened last.', ['leadwhite', 'black']),
      varnish('The picture that made Neoclassicism the official style.')
    ] },

  { id: 'grande-odalisque', title: 'La Grande Odalisque', orig: 'Une odalisque', artist: 'Jean-Auguste-Dominique Ingres', date: '1814',
    medium: 'Oil on canvas', w: 1.62, h: 0.91, room: 'daru', x: -18, z: 7, n: [0, -1], y0: 1.5,
    support: '#cdbb93', under: ['#4b4438', '#e6dcc6'], hatch: -0.6,
    stages: [
      ground('#e3dac6', 'Fine primed canvas', 'doc', 'Commissioned in 1813 by Caroline Murat, Queen of Naples, and painted in Rome.', ['leadwhite']),
      draw('line', '#55483c', 'The contour', 'doc', 'For Ingres line came first. The long back, which Salon critics of 1819 accused of having extra vertebrae, is a choice made in the drawing.', ['charcoal']),
      paint({ src: 'under', w: 26, len: 60, cov: 1.3, alpha: 0.8, weight: 'uniform', order: 'random', dur: 10 }, 'Thin lay-in', 'rec', 'Light, lean paint establishes the cool harmony of blue curtain and pale flesh.', ['umber', 'leadwhite']),
      paint({ src: 'b2', w: 14, len: 40, cov: 1.3, alpha: 0.9, weight: 'uniform', order: 'random', dur: 13 }, 'Curtain, cushions and flesh', 'rec', 'Blue silk, yellow-gold and flesh are laid as smooth, even fields.', ['prussian', 'naples', 'leadwhite', 'vermilion']),
      paint({ src: 'sharp', w: 9, len: 30, cov: 3, alpha: 0.5, weight: 'uniform', order: 'pass', dur: 16, soft: true }, 'Enamel finish', 'rec', 'Thin layers are blended until no stroke remains, the surface Ingres’s contemporaries compared to enamel.', ['leadwhite', 'vermilion', 'ochre']),
      paint({ src: 'sharp', w: 3, len: 10, cov: 1, alpha: 1, weight: 'detail', order: 'random', dur: 11 }, 'Jewels, feathers and turban', 'rec', 'The peacock fan, pipe and jewellery receive miniature-like precision.', ['leadwhite', 'naples', 'cobalt']),
      varnish('Signed and dated Rome, 1814.')
    ] },

  /* ---------------- Salle Mollien ---------------- */
  { id: 'raft-of-the-medusa', title: 'The Raft of the Medusa', orig: 'Le Radeau de la Méduse', artist: 'Théodore Géricault', date: '1818 to 1819',
    medium: 'Oil on canvas', w: 7.16, h: 4.91, room: 'mollien', x: 23, z: -7, n: [0, 1], y0: 1.4,
    support: '#cdbb93', under: ['#2a2018', '#d6c8a8'], hatch: -0.5,
    stages: [
      ground('#e6dfcc', 'A white canvas, seven metres wide', 'doc', 'Géricault rented a studio large enough for the canvas. He had interviewed two survivors, built a scale model of the raft and studied severed limbs borrowed from a hospital.', ['leadwhite']),
      draw('line', '#4a3d31', 'Outline of the pyramid', 'doc', 'The composition rises in two pyramids, one to the mast, one to the man signalling the distant ship. The outline was drawn straight onto the white canvas.', ['charcoal'], 10),
      { kind: 'sectional', focus: [0.72, 0.3], name: 'Figure by figure, from the model', ev: 'doc', dur: 46,
        note: 'His pupil Montfort described him painting without an overall underpainting, finishing one figure completely on the bare canvas before starting the next, each from a posed model. Delacroix posed for the face-down figure at the centre.', pig: ['leadwhite', 'ochre', 'vermilion', 'umber', 'bitumen', 'prussian'] },
      paint({ src: 'sharp', w: 26, len: 60, cov: 2, alpha: 0.35, weight: 'dark', order: 'pass', dur: 9, soft: true }, 'Bitumen in the shadows', 'doc', 'To deepen the darks he used bitumen, which never fully dries. It has since blackened and wrinkled, and that damage cannot be reversed.', ['bitumen', 'umber']),
      paint({ src: 'sharp', w: 4, len: 13, cov: 1, alpha: 1, weight: 'detail', order: 'random', dur: 10 }, 'Sea, sky and the Argus', 'rec', 'The rescue ship is a speck on the horizon, and the last accents fall on foam and sail.', ['leadwhite', 'prussian', 'naples']),
      varnish('Shown at the Salon of 1819 as Scène de naufrage. The Louvre bought it after the painter’s death at 32.')
    ] },

  { id: 'liberty-leading-the-people', title: 'Liberty Leading the People', orig: 'Le 28 Juillet. La Liberté guidant le peuple', artist: 'Eugène Delacroix', date: '1830',
    medium: 'Oil on canvas', w: 3.25, h: 2.60, room: 'mollien', x: 38, z: -7, n: [0, 1], y0: 1.4,
    support: '#cdbb93', under: ['#33291f', '#cdbf9f'], hatch: 0.9,
    stages: [
      ground('#d8cdb2', 'Toned canvas', 'rec', 'Painted in the autumn of 1830, weeks after the July Revolution it commemorates.', ['leadwhite', 'ochre']),
      draw('line', '#4b3c2e', 'Brush drawing', 'rec', 'A pyramid again, with the dead as its base and the flag as its summit. Delacroix drew loosely with thinned brown paint.', ['umber']),
      paint({ src: 'under', w: 30, len: 60, cov: 1.3, alpha: 0.85, weight: 'uniform', order: 'random', dur: 10 }, 'Warm brown ébauche', 'rec', 'Masses of smoke, barricade and figures are rubbed in broadly.', ['umber', 'sienna', 'black']),
      paint({ src: 'b2', w: 14, len: 30, cov: 1.4, alpha: 0.9, weight: 'uniform', order: 'random', dur: 14, hatchy: true }, 'Broken colour', 'rec', 'Colour goes on in separate hatched touches. The red, white and blue of the flag are echoed across the canvas, in the shirt and sash of the kneeling figure and in the sky.', ['vermilion', 'leadwhite', 'cobalt', 'ochre', 'naples']),
      paint({ src: 'sharp', w: 7, len: 18, cov: 1.4, alpha: 0.95, weight: 'uniform', order: 'random', dur: 15, hatchy: true }, 'Figures and smoke', 'rec', 'Liberty, the boy with pistols and the man in the top hat are worked up with visible, energetic strokes.', ['leadwhite', 'vermilion', 'ochre', 'black']),
      paint({ src: 'sharp', w: 3.5, len: 11, cov: 1, alpha: 1, weight: 'detail', order: 'random', dur: 11 }, 'The sky over Notre-Dame', 'doc', 'The 2023 to 2024 restoration removed eight layers of yellowed varnish and uncovered a bright blue sky behind the cathedral towers. This scan was made after that cleaning.', ['cobalt', 'leadwhite']),
      varnish('Bought by the state in 1831, hidden for years as too inflammatory, in the Louvre since 1874.')
    ] },

  { id: 'death-of-sardanapalus', title: 'The Death of Sardanapalus', orig: 'La Mort de Sardanapale', artist: 'Eugène Delacroix', date: '1827',
    medium: 'Oil on canvas', w: 4.96, h: 3.92, room: 'mollien', x: 28, z: 7, n: [0, -1], y0: 1.4,
    support: '#cdbb93', under: ['#2e1d14', '#d2b890'], hatch: 0.9,
    stages: [
      ground('#d9cbac', 'Toned canvas', 'rec', 'Painted for the Salon of 1827 to 1828 after Byron’s play of 1821.', ['leadwhite', 'ochre']),
      draw('line', '#4f3a2a', 'A diagonal of bodies', 'rec', 'Everything slides along one diagonal, from the king in shadow at upper left to the struggle at lower right.', ['umber']),
      paint({ src: 'under', w: 34, len: 70, cov: 1.3, alpha: 0.85, weight: 'uniform', order: 'random', dur: 10 }, 'Hot brown lay-in', 'rec', 'A warm, dark lay-in unifies the smoky chamber.', ['sienna', 'umber', 'black']),
      paint({ src: 'b2', w: 15, len: 34, cov: 1.4, alpha: 0.9, weight: 'uniform', order: 'random', dur: 14, hatchy: true }, 'Reds and golds', 'doc', 'Delacroix prepared the colour with pastel studies. The great red bed is laid in with vermilion and lakes.', ['vermilion', 'redlake', 'naples', 'ochre']),
      paint({ src: 'sharp', w: 7, len: 18, cov: 1.4, alpha: 0.95, weight: 'light', order: 'random', dur: 15, hatchy: true }, 'Flesh in thick paint', 'rec', 'Pale bodies are painted in loaded, visible strokes against the thin darks around them.', ['leadwhite', 'vermilion', 'naples']),
      paint({ src: 'sharp', w: 8, len: 20, cov: 1.1, alpha: 1, weight: 'uniform', order: 'random', dur: 9 }, 'Glazed shadows and jewels', 'rec', 'Transparent darks and small bright accents of gold and pearl close the picture.', ['redlake', 'black', 'naples']),
      varnish('Attacked by the critics in 1828. The Louvre acquired it in 1921 and cleaned it in 2023.')
    ] }
];

/* ------------------------------------------------------------------
   Second hang: the rest of the walls. These works share a method
   preset by painter or school; notes describe that painter's general
   practice, and each ends with one fact about the picture itself.
------------------------------------------------------------------- */
WORKS.forEach(w => { w.featured = true; });
const PRESETS = {
  titian: w => [
    ground('#d9cdb4', 'Canvas, thin gesso ground', 'rec', 'Venetian painters worked on canvas with only a thin ground, so the weave takes part in the finished surface.', ['gesso']),
    draw('line', '#5a4030', 'A few placing lines', 'doc', 'Palma il Giovane, who watched Titian at work, said he began with masses of colour and not with a careful drawing. X-rays of his canvases show the changes of mind this allowed.', ['umber'], 5),
    paint({ src: 'b1', w: 40, len: 80, cov: 1.3, alpha: 0.9, weight: 'uniform', order: 'random', dur: 10 }, 'A bed of colour', 'doc', 'Palma describes a first lay-in of red earth, white, black and yellow, struck in with a loaded brush.', ['redearth', 'leadwhite', 'black', 'ochre']),
    paint({ src: 'b2', w: 16, len: 38, cov: 1.3, alpha: 0.9, weight: 'uniform', order: 'random', dur: 13 }, 'Reworked after a pause', 'doc', 'He then turned the canvas to the wall, sometimes for months, and came back to correct it like a critic.', ['vermilion', 'ultramarine', 'leadwhite', 'ochre']),
    paint({ src: 'sharp', w: 22, len: 50, cov: 5, alpha: 0.22, weight: 'uniform', order: 'pass', dur: 14, soft: true }, 'Glazes, rubbed in by hand', 'doc', 'In the last stages, Palma reports, Titian painted more with his fingers than with the brush.', ['redlake', 'umber', 'ultramarine']),
    paint({ src: 'sharp', w: 4, len: 13, cov: 1, alpha: 1, weight: 'detail', order: 'random', dur: 10 }, 'Final accents', 'rec', 'A few dark strokes and bright touches finish the picture.', ['leadwhite', 'black']),
    varnish(w.fact)],
  veronese: w => [
    ground('#e4dbc6', 'Canvas with a thin gesso ground', 'rec', 'A pale, thin ground keeps Veronese’s colour high in key.', ['gesso']),
    draw('line', '#5a4632', 'Setting the stage', 'rec', 'Architecture and the main figures are placed with the brush.', ['umber'], 7),
    paint({ src: 'b1', w: 44, len: 90, cov: 1.3, alpha: 0.9, weight: 'uniform', order: 'y', dur: 10 }, 'Sky and stone', 'rec', 'Setting first, from the top down.', ['azurite', 'leadwhite', 'ochre']),
    paint({ src: 'b2', w: 16, len: 38, cov: 1.3, alpha: 0.9, weight: 'uniform', order: 'y', dur: 13 }, 'Figures in clear colour', 'rec', 'Costumes are laid in with strong, separate local colours.', ['azurite', 'vermilion', 'orpiment', 'coppergreen']),
    paint({ src: 'sharp', w: 8, len: 22, cov: 1.3, alpha: 0.95, weight: 'uniform', order: 'random', dur: 14 }, 'Silks and faces', 'rec', 'Fabrics and heads are worked up over the dry lay-in.', ['leadwhite', 'leadtin', 'redlake']),
    paint({ src: 'sharp', w: 4, len: 12, cov: 1, alpha: 1, weight: 'detail', order: 'random', dur: 10 }, 'Highlights', 'rec', 'Lead-white and yellow highlights last.', ['leadwhite', 'leadtin']),
    varnish(w.fact)],
  leonardo: w => [
    ground('#e7e0cc', 'Panel, white priming', 'doc', 'The 2010 X-ray fluorescence study of Leonardo’s Louvre paintings found a lead-white priming under the flesh.', ['gesso', 'leadwhite']),
    draw('line', '#4a3a2c', 'Underdrawing', 'rec', 'A searching drawing, with shading hatched from upper left to lower right as in his left-handed sheets.', ['charcoal']),
    paint({ src: 'under', w: 30, len: 60, cov: 1.4, alpha: 0.85, weight: 'uniform', order: 'lumrev', dur: 11 }, 'Brown shadow underpaint', 'rec', 'His unfinished panels show forms modelled in brown shadow before colour.', ['umber', 'black']),
    paint({ src: 'b2', w: 15, len: 38, cov: 1.2, alpha: 0.8, weight: 'light', order: 'lum', dur: 12 }, 'First colour', 'rec', 'Flesh and drapery are raised gradually out of the dark.', ['leadwhite', 'vermilion', 'ochre', 'ultramarine']),
    paint({ src: 'sharp', w: 32, len: 66, cov: 8, alpha: 0.14, weight: 'dark', order: 'pass', dur: 22, soft: true }, 'Sfumato glazes', 'doc', 'The same study measured glaze layers of 1 to 2 micrometres in the faces, laid one over another.', ['umber', 'redlake']),
    paint({ src: 'sharp', w: 4.5, len: 14, cov: 1, alpha: 0.95, weight: 'detail', order: 'random', dur: 10 }, 'Last details', 'rec', 'Hair, edges and distance are refined last.', ['leadwhite', 'ochre']),
    varnish(w.fact)],
  raphael: w => [
    ground('#ece6d2', 'Gesso ground', 'rec', 'A smooth white ground, the Florentine and Roman standard.', ['gesso']),
    draw('pounce', '#4b4034', 'Cartoon transfer', 'rec', 'Raphael and his workshop transferred designs from full-size cartoons, pricked and pounced with charcoal dust.', ['charcoal']),
    paint({ src: 'under', w: 26, len: 50, cov: 1.3, alpha: 0.8, weight: 'uniform', order: 'random', dur: 9 }, 'Underpaint', 'rec', 'A light monochrome lay-in fixes the modelling.', ['umber', 'leadwhite']),
    paint({ src: 'b2', w: 15, len: 36, cov: 1.3, alpha: 0.9, weight: 'uniform', order: 'random', dur: 12 }, 'Local colour', 'rec', 'Draperies and setting are laid in as clear fields.', ['ultramarine', 'vermilion', 'redlake', 'leadwhite']),
    paint({ src: 'sharp', w: 8, len: 22, cov: 1.3, alpha: 0.9, weight: 'uniform', order: 'random', dur: 13 }, 'Modelling', 'rec', 'Flesh is blended to soft transitions.', ['leadwhite', 'vermilion', 'ochre']),
    paint({ src: 'sharp', w: 4, len: 12, cov: 1, alpha: 1, weight: 'detail', order: 'random', dur: 10 }, 'Details', 'rec', 'Hair, jewels and highlights.', ['leadtin', 'leadwhite']),
    varnish(w.fact)],
  tempera: w => [
    ground('#efe9d8', 'Gesso ground', 'doc', 'Cennino Cennini’s handbook of about 1400 describes the method: layers of gesso scraped smooth as ivory.', ['gesso']),
    draw('line', '#3c342c', 'Ink underdrawing', 'doc', 'The design is fixed in ink with a fine brush, and shadows are hatched.', ['charcoal'], 10),
    paint({ src: 'under', w: 22, len: 40, cov: 1.3, alpha: 0.75, weight: 'uniform', order: 'random', dur: 9 }, 'Green-earth underpaint', 'doc', 'Cennini prescribes a green-earth underlayer beneath flesh, which still shows through in many panels.', ['greenearth', 'leadwhite']),
    paint({ src: 'b2', w: 9, len: 26, cov: 1.5, alpha: 0.85, weight: 'uniform', order: 'random', dur: 13, hatchy: true }, 'Hatched colour', 'doc', 'Egg tempera dries in seconds and cannot be blended, so form is built from fine parallel strokes.', ['vermilion', 'azurite', 'ochre', 'leadwhite']),
    paint({ src: 'sharp', w: 5, len: 16, cov: 1.6, alpha: 0.9, weight: 'uniform', order: 'random', dur: 15, hatchy: true }, 'Finer hatching', 'rec', 'Successive nets of thinner strokes sharpen the modelling.', ['leadwhite', 'redlake', 'ochre']),
    paint({ src: 'sharp', w: 3, len: 10, cov: 1, alpha: 1, weight: 'detail', order: 'random', dur: 10 }, 'Line and gold', 'rec', 'Contours, hair and touches of gold.', ['black', 'leadtin']),
    varnish(w.fact)],
  caravaggio: w => [
    ground('#4a2c20', 'Dark red-brown ground', 'doc', 'Caravaggio’s dark ground stands as the half-shadow of the finished picture.', ['redearth', 'umber']),
    draw('incise', '#b89878', 'Incisions', 'doc', 'Lines scored into the wet ground take the place of drawings, none of which survive.', [], 5),
    paint({ src: 'under', w: 30, len: 60, cov: 1.2, alpha: 0.8, weight: 'uniform', order: 'lumrev', dur: 9 }, 'Shadows massed', 'rec', 'Darkness first.', ['black', 'umber']),
    paint({ src: 'b2', w: 15, len: 36, cov: 1.3, alpha: 0.9, weight: 'light', order: 'lum', dur: 14 }, 'From the model', 'doc', 'Painted directly from the posed sitter.', ['redearth', 'vermilion', 'ochre', 'leadwhite']),
    paint({ src: 'sharp', w: 8, len: 22, cov: 1.3, alpha: 0.92, weight: 'light', order: 'lum', dur: 13 }, 'The fall of light', 'rec', 'Lead-white lights last.', ['leadwhite', 'ochre']),
    paint({ src: 'sharp', w: 9, len: 24, cov: 1.1, alpha: 1, weight: 'uniform', order: 'random', dur: 8 }, 'Unifying the darks', 'rec', 'Thin dark glazes tie figure to ground.', ['black', 'umber']),
    varnish(w.fact)],
  renoil: w => [
    ground('#ebe4d0', 'Gesso ground', 'rec', 'A white ground gives oil glazes their depth.', ['gesso']),
    draw('line', '#463c32', 'Underdrawing', 'rec', 'The design is drawn on the ground before painting.', ['charcoal']),
    paint({ src: 'under', w: 26, len: 50, cov: 1.3, alpha: 0.8, weight: 'uniform', order: 'random', dur: 9 }, 'Monochrome lay-in', 'rec', 'Light and shade are settled first.', ['umber', 'leadwhite']),
    paint({ src: 'b2', w: 14, len: 34, cov: 1.3, alpha: 0.9, weight: 'uniform', order: 'random', dur: 12 }, 'Body colour', 'rec', 'Opaque local colour over the lay-in.', ['vermilion', 'azurite', 'ochre', 'leadwhite']),
    paint({ src: 'sharp', w: 18, len: 44, cov: 4, alpha: 0.28, weight: 'uniform', order: 'pass', dur: 13, soft: true }, 'Oil glazes', 'rec', 'Transparent layers deepen colour and soften edges.', ['redlake', 'coppergreen', 'umber']),
    paint({ src: 'sharp', w: 3.5, len: 11, cov: 1, alpha: 1, weight: 'detail', order: 'random', dur: 10 }, 'Details', 'rec', 'The smallest forms last.', ['leadwhite', 'leadtin']),
    varnish(w.fact)],
  baroque: w => [
    ground('#8a6a50', 'Toned ground', 'rec', 'Seventeenth-century Bolognese painters worked on warm brown grounds.', ['redearth', 'umber']),
    draw('line', '#e0d2b8', 'Chalk drawing', 'rec', 'Figures are placed in pale chalk on the toned ground.', ['chalk'], 7),
    paint({ src: 'b1', w: 36, len: 70, cov: 1.3, alpha: 0.85, weight: 'uniform', order: 'random', dur: 10 }, 'Lay-in', 'rec', 'Broad masses of light and dark.', ['umber', 'leadwhite']),
    paint({ src: 'b2', w: 15, len: 36, cov: 1.3, alpha: 0.9, weight: 'uniform', order: 'random', dur: 12 }, 'Colour', 'rec', 'Cool flesh and bright drapery.', ['leadwhite', 'vermilion', 'ultramarine', 'ochre']),
    paint({ src: 'sharp', w: 8, len: 22, cov: 1.3, alpha: 0.95, weight: 'uniform', order: 'random', dur: 13 }, 'Modelling', 'rec', 'Forms are worked to a polished finish.', ['leadwhite', 'ochre']),
    paint({ src: 'sharp', w: 4, len: 12, cov: 1, alpha: 1, weight: 'detail', order: 'random', dur: 9 }, 'Details', 'rec', 'Hair, drapery edges and highlights.', ['leadwhite']),
    varnish(w.fact)],
  david: w => [
    ground('#e1d8c2', 'Primed canvas', 'rec', 'A pale ground, standard in David’s studio and among his pupils.', ['leadwhite', 'chalk']),
    draw('grid', '#5b4a3a', 'Squared drawing', 'doc', 'In David’s studio the composition was enlarged by squaring and figures were drawn nude before being clothed.', ['charcoal', 'chalk'], 10),
    paint({ src: 'under', w: 38, len: 80, cov: 1.3, alpha: 0.85, weight: 'uniform', order: 'random', dur: 10 }, 'Thin brown lay-in', 'doc', 'The frottis, a thin rubbed-in monochrome. David’s unfinished Madame Récamier in the Salle Daru shows it uncovered.', ['umber', 'sienna', 'leadwhite']),
    paint({ src: 'b2', w: 16, len: 38, cov: 1.3, alpha: 0.9, weight: 'uniform', order: 'random', dur: 13 }, 'Local colour', 'rec', 'Clear colour inside firm contours.', ['vermilion', 'leadwhite', 'prussian', 'ochre']),
    paint({ src: 'sharp', w: 8, len: 22, cov: 1.3, alpha: 0.95, weight: 'uniform', order: 'random', dur: 14 }, 'Sculptural modelling', 'rec', 'Brushwork is fused until it disappears.', ['leadwhite', 'ochre', 'sienna']),
    paint({ src: 'sharp', w: 3.5, len: 11, cov: 1, alpha: 1, weight: 'detail', order: 'random', dur: 10 }, 'Edges and accents', 'rec', 'Metal, hair and contour are sharpened last.', ['leadwhite', 'black']),
    varnish(w.fact)],
  prudhon: w => [
    ground('#cbbfa6', 'Toned canvas', 'rec', 'Prud’hon worked from dark to light on a toned ground.', ['leadwhite', 'ochre']),
    draw('line', '#3f3830', 'Chalk drawing', 'doc', 'His black-and-white chalk drawings on blue paper were the heart of his method.', ['charcoal', 'chalk'], 8),
    paint({ src: 'under', w: 32, len: 70, cov: 1.3, alpha: 0.85, weight: 'uniform', order: 'lumrev', dur: 10 }, 'Grey underpainting', 'doc', 'He modelled the whole picture in grey monochrome first, then coloured it with glazes.', ['black', 'leadwhite']),
    paint({ src: 'sharp', w: 26, len: 60, cov: 6, alpha: 0.2, weight: 'uniform', order: 'pass', dur: 18, soft: true }, 'Coloured glazes', 'rec', 'Thin veils of colour over the grey give his flesh its moonlit softness.', ['redlake', 'prussian', 'ochre']),
    paint({ src: 'sharp', w: 24, len: 50, cov: 2, alpha: 0.35, weight: 'dark', order: 'pass', dur: 8, soft: true }, 'Bituminous darks', 'doc', 'His darks, rich in bitumen, have sunk and cracked in many pictures.', ['bitumen', 'umber']),
    paint({ src: 'sharp', w: 4, len: 12, cov: 1, alpha: 1, weight: 'detail', order: 'random', dur: 9 }, 'Lights', 'rec', 'Soft highlights last.', ['leadwhite']),
    varnish(w.fact)],
  ingres: w => [
    ground('#e3dac6', 'Fine primed canvas', 'rec', 'A smooth pale ground suits Ingres’s thin, even paint.', ['leadwhite']),
    draw('line', '#55483c', 'The contour', 'doc', 'Ingres told his pupils that drawing is the probity of art. The contour is settled before any paint.', ['charcoal']),
    paint({ src: 'under', w: 26, len: 60, cov: 1.3, alpha: 0.8, weight: 'uniform', order: 'random', dur: 9 }, 'Thin lay-in', 'rec', 'Lean paint establishes the tonal scheme.', ['umber', 'leadwhite']),
    paint({ src: 'b2', w: 14, len: 40, cov: 1.3, alpha: 0.9, weight: 'uniform', order: 'random', dur: 12 }, 'Even fields of colour', 'rec', 'Colour is laid smoothly inside the line.', ['leadwhite', 'vermilion', 'ochre', 'prussian']),
    paint({ src: 'sharp', w: 9, len: 30, cov: 3, alpha: 0.5, weight: 'uniform', order: 'pass', dur: 14, soft: true }, 'Enamel finish', 'rec', 'Layers are blended until no stroke remains.', ['leadwhite', 'vermilion']),
    paint({ src: 'sharp', w: 3, len: 10, cov: 1, alpha: 1, weight: 'detail', order: 'random', dur: 10 }, 'Details', 'rec', 'Small forms get miniature-like precision.', ['leadwhite', 'naples']),
    varnish(w.fact)],
  delacroix: w => [
    ground('#d8cdb2', 'Toned canvas', 'rec', 'A warm mid-tone lets both lights and darks register at once.', ['leadwhite', 'ochre']),
    draw('line', '#4b3c2e', 'Brush drawing', 'rec', 'Loose drawing in thinned brown paint.', ['umber'], 7),
    paint({ src: 'under', w: 32, len: 64, cov: 1.3, alpha: 0.85, weight: 'uniform', order: 'random', dur: 9 }, 'Warm ébauche', 'rec', 'Masses rubbed in broadly.', ['umber', 'sienna', 'black']),
    paint({ src: 'b2', w: 14, len: 30, cov: 1.4, alpha: 0.9, weight: 'uniform', order: 'random', dur: 13, hatchy: true }, 'Broken colour', 'doc', 'Delacroix’s journal describes laying tones side by side in separate hatched touches so that they mix in the eye.', ['vermilion', 'cobalt', 'naples', 'ochre', 'leadwhite']),
    paint({ src: 'sharp', w: 7, len: 18, cov: 1.4, alpha: 0.95, weight: 'uniform', order: 'random', dur: 14, hatchy: true }, 'Working up', 'rec', 'Figures are built with visible, directional strokes.', ['leadwhite', 'vermilion', 'ochre', 'black']),
    paint({ src: 'sharp', w: 3.5, len: 11, cov: 1, alpha: 1, weight: 'detail', order: 'random', dur: 10 }, 'Accents', 'rec', 'Bright touches and reflected colours in the shadows.', ['naples', 'cobalt', 'leadwhite']),
    varnish(w.fact)],
  gericault: w => [
    ground('#e2dac6', 'Pale canvas', 'rec', 'A light ground, as for the Raft.', ['leadwhite']),
    draw('line', '#4a3d31', 'Outline', 'rec', 'A rapid outline fixes the pose.', ['charcoal'], 7),
    { kind: 'sectional', focus: [0.5, 0.35], name: 'Painted directly, piece by piece', ev: 'doc', dur: 36,
      note: 'Géricault’s pupil Montfort described his habit of finishing each part directly on the canvas, without an overall underpainting.', pig: ['leadwhite', 'ochre', 'vermilion', 'umber', 'bitumen', 'prussian'] },
    paint({ src: 'sharp', w: 24, len: 56, cov: 2, alpha: 0.35, weight: 'dark', order: 'pass', dur: 7, soft: true }, 'Deepened shadows', 'rec', 'Dark glazes pull the picture together.', ['bitumen', 'umber']),
    paint({ src: 'sharp', w: 4, len: 13, cov: 1, alpha: 1, weight: 'detail', order: 'random', dur: 9 }, 'Accents', 'rec', 'Steel, smoke and the horse’s eye.', ['leadwhite', 'naples']),
    varnish(w.fact)],
  gros: w => [
    ground('#e0d7c0', 'Primed canvas', 'rec', 'A pupil of David, Gros kept his master’s preparation.', ['leadwhite', 'chalk']),
    draw('grid', '#5b4a3a', 'Squared drawing', 'rec', 'The sketch is enlarged by squaring onto a canvas more than seven metres wide.', ['charcoal'], 9),
    paint({ src: 'under', w: 42, len: 84, cov: 1.3, alpha: 0.85, weight: 'uniform', order: 'random', dur: 10 }, 'Brown lay-in', 'rec', 'Masses first, in thin brown.', ['umber', 'sienna']),
    paint({ src: 'b2', w: 17, len: 38, cov: 1.3, alpha: 0.9, weight: 'uniform', order: 'random', dur: 13 }, 'Colour', 'rec', 'Warmer and freer colour than David allowed, which the young Romantics noticed.', ['vermilion', 'ochre', 'prussian', 'leadwhite']),
    paint({ src: 'sharp', w: 8, len: 22, cov: 1.3, alpha: 0.95, weight: 'uniform', order: 'random', dur: 14 }, 'Figures', 'rec', 'Portraits and foreground figures are worked up.', ['leadwhite', 'vermilion', 'ochre']),
    paint({ src: 'sharp', w: 4, len: 12, cov: 1, alpha: 1, weight: 'detail', order: 'random', dur: 10 }, 'Details', 'rec', 'Uniforms, weapons and distance.', ['leadwhite', 'naples']),
    varnish(w.fact)]
};
const X = (id, room, preset, h, artist, title, orig, date, medium, fact, o) => Object.assign({ id, room, preset, h: h / 100, artist, title, orig, date, medium, fact }, o || {});
const EXTRA = [
  X('pastoral-concert', 'etats', 'titian', 105, 'Titian', 'The Pastoral Concert', 'Le Concert champêtre', 'about 1509', 'Oil on canvas', 'Long given to Giorgione, now generally attributed to the young Titian.'),
  X('man-with-a-glove', 'etats', 'titian', 100, 'Titian', 'Man with a Glove', 'L’Homme au gant', 'about 1520', 'Oil on canvas', 'The sitter has never been securely identified.'),
  X('woman-with-a-mirror', 'etats', 'titian', 99, 'Titian', 'Woman with a Mirror', 'La Femme au miroir', 'about 1515', 'Oil on canvas', 'A second mirror behind her shows the back of her head.'),
  X('entombment-titian', 'etats', 'titian', 148, 'Titian', 'The Entombment of Christ', 'Le Transport du Christ au tombeau', 'about 1520', 'Oil on canvas', 'Painted for the Gonzaga of Mantua, later owned by Charles I of England and Louis XIV.'),
  X('crowning-with-thorns', 'etats', 'titian', 303, 'Titian', 'The Crowning with Thorns', 'Le Couronnement d’épines', 'about 1542', 'Oil on panel', 'Painted for Santa Maria delle Grazie in Milan and taken to Paris in 1797.'),
  X('madonna-of-the-rabbit', 'etats', 'titian', 71, 'Titian', 'The Madonna of the Rabbit', 'La Vierge au lapin', '1530', 'Oil on canvas', 'Painted for Federico Gonzaga, Duke of Mantua.'),
  X('supper-at-emmaus', 'etats', 'veronese', 242, 'Paolo Veronese', 'The Supper at Emmaus', 'Les Pèlerins d’Emmaüs', 'about 1559', 'Oil on canvas', 'The patron’s family crowds into the biblical scene.'),
  X('st-anne', 'galerie', 'leonardo', 168, 'Leonardo da Vinci', 'The Virgin and Child with Saint Anne', 'La Vierge à l’Enfant avec sainte Anne', 'about 1503 to 1519', 'Oil on poplar panel', 'Left unfinished at Leonardo’s death and cleaned between 2010 and 2012.'),
  X('st-john', 'galerie', 'leonardo', 69, 'Leonardo da Vinci', 'Saint John the Baptist', 'Saint Jean-Baptiste', 'about 1513 to 1516', 'Oil on walnut panel', 'Probably Leonardo’s last painting.'),
  X('belle-ferronniere', 'galerie', 'leonardo', 63, 'Leonardo da Vinci', 'La Belle Ferronnière', 'Portrait de femme, dit La Belle Ferronnière', 'about 1490 to 1497', 'Oil on walnut panel', 'The nickname comes from a confusion with another portrait in the royal collection.'),
  X('st-michael', 'galerie', 'raphael', 268, 'Raphael', 'Saint Michael Vanquishing Satan', 'Saint Michel terrassant le démon', '1518', 'Oil, transferred from panel to canvas', 'Commissioned by Pope Leo X as a gift for François I.'),
  X('old-man-grandson', 'galerie', 'tempera', 62, 'Domenico Ghirlandaio', 'An Old Man and his Grandson', 'Portrait d’un vieillard et d’un jeune garçon', 'about 1490', 'Tempera on poplar panel', 'The old man’s nose is painted without flattery.'),
  X('crucifixion-mantegna', 'galerie', 'tempera', 76, 'Andrea Mantegna', 'The Crucifixion', 'La Crucifixion', '1456 to 1459', 'Tempera on panel', 'The central predella panel of the San Zeno altarpiece in Verona.'),
  X('madonna-della-vittoria', 'galerie', 'tempera', 280, 'Andrea Mantegna', 'Madonna della Vittoria', 'La Vierge de la Victoire', '1496', 'Tempera on canvas', 'Commissioned by Francesco Gonzaga after the battle of Fornovo.'),
  X('wignacourt', 'galerie', 'caravaggio', 194, 'Caravaggio', 'Portrait of Alof de Wignacourt', 'Portrait d’Alof de Wignacourt', 'about 1607 to 1608', 'Oil on canvas', 'Painted in Malta for the Grand Master of the Knights of Saint John.'),
  X('summer-arcimboldo', 'galerie', 'renoil', 76, 'Giuseppe Arcimboldo', 'Spring', 'Le Printemps', '1573', 'Oil on canvas', 'One of a set of the four seasons painted in 1573.'),
  X('mystic-marriage', 'galerie', 'renoil', 105, 'Correggio', 'The Mystic Marriage of Saint Catherine', 'Le Mariage mystique de sainte Catherine', 'about 1526 to 1527', 'Oil on panel', 'Correggio at his softest, a decade after Leonardo’s death.'),
  X('charity-sarto', 'galerie', 'renoil', 185, 'Andrea del Sarto', 'Charity', 'La Charité', '1518', 'Oil, transferred to canvas', 'Painted in France in 1518, during del Sarto’s year at the court of François I.'),
  X('deianira-reni', 'galerie', 'baroque', 239, 'Guido Reni', 'Deianira Abducted by the Centaur Nessus', 'L’Enlèvement de Déjanire', '1617 to 1621', 'Oil on canvas', 'One of four Hercules scenes painted for the Duke of Mantua.'),
  X('isabel-requesens', 'galerie', 'raphael', 120, 'Raphael and Giulio Romano', 'Portrait of Doña Isabel de Requesens', 'Portrait de Doña Isabel de Requesens', '1518', 'Oil, transferred to canvas', 'Long thought to show Joanna of Aragon, and largely executed by Giulio Romano.'),
  X('apollo-marsyas', 'galerie', 'renoil', 39, 'Perugino', 'Apollo and Daphnis', 'Apollon et Daphnis', 'about 1495', 'Oil on panel', 'Bought by the Louvre in 1883 as a Raphael.'),
  X('condottiero', 'galerie', 'renoil', 36, 'Antonello da Messina', 'Portrait of a Man, called Il Condottiere', 'Portrait d’homme, dit Le Condottière', '1475', 'Oil on panel', 'Dated 1475, the year Antonello was in Venice.'),
  X('sabine-women', 'daru', 'david', 385, 'Jacques-Louis David', 'The Intervention of the Sabine Women', 'Les Sabines', '1799', 'Oil on canvas', 'David worked on it for nearly four years and charged the public to see it.'),
  X('leonidas', 'daru', 'david', 395, 'Jacques-Louis David', 'Leonidas at Thermopylae', 'Léonidas aux Thermopyles', '1814', 'Oil on canvas', 'Begun around 1799 and finished only in 1814.'),
  X('madame-recamier', 'daru', 'david', 174, 'Jacques-Louis David', 'Madame Récamier', 'Madame Récamier', '1800', 'Oil on canvas', 'Left unfinished. The thinly scrubbed background is David’s lay-in, never covered.'),
  X('atala', 'daru', 'david', 207, 'Anne-Louis Girodet', 'The Entombment of Atala', 'Atala au tombeau', '1808', 'Oil on canvas', 'From Chateaubriand’s novel Atala, published in 1801.'),
  X('endymion', 'daru', 'david', 198, 'Anne-Louis Girodet', 'The Sleep of Endymion', 'Le Sommeil d’Endymion', '1791', 'Oil on canvas', 'Painted in Rome in 1791, when Girodet was 24.'),
  X('justice-vengeance', 'daru', 'prudhon', 244, 'Pierre-Paul Prud’hon', 'Justice and Divine Vengeance Pursuing Crime', 'La Justice et la Vengeance divine poursuivant le Crime', '1808', 'Oil on canvas', 'Painted for the criminal court of the Palais de Justice in Paris.'),
  X('josephine', 'daru', 'prudhon', 244, 'Pierre-Paul Prud’hon', 'The Empress Joséphine', 'L’Impératrice Joséphine', '1805', 'Oil on canvas', 'She is shown in the park at Malmaison.'),
  X('psyche-cupid', 'daru', 'david', 186, 'François Gérard', 'Psyche and Cupid', 'Psyché et l’Amour', '1798', 'Oil on canvas', 'Shown at the Salon of 1798.'),
  X('oedipus-sphinx', 'daru', 'ingres', 189, 'Jean-Auguste-Dominique Ingres', 'Oedipus and the Sphinx', 'Œdipe explique l’énigme du sphinx', '1808, reworked 1827', 'Oil on canvas', 'Sent from Rome in 1808 as a student piece, then enlarged and reworked in 1827.'),
  X('deluge', 'daru', 'david', 441, 'Anne-Louis Girodet', 'Scene of a Deluge', 'Scène de déluge', '1806', 'Oil on canvas', 'It beat David’s Sabines for the decennial prize of 1810.'),
  X('marcus-sextus', 'daru', 'david', 217, 'Pierre-Narcisse Guérin', 'The Return of Marcus Sextus', 'Le Retour de Marcus Sextus', '1799', 'Oil on canvas', 'The success of the Salon of 1799.'),
  X('massacre-at-chios', 'mollien', 'delacroix', 419, 'Eugène Delacroix', 'The Massacre at Chios', 'Scènes des massacres de Scio', '1824', 'Oil on canvas', 'Delacroix is said to have repainted parts of it days before the Salon of 1824, after seeing Constable’s landscapes.'),
  X('barque-of-dante', 'mollien', 'delacroix', 189, 'Eugène Delacroix', 'The Barque of Dante', 'Dante et Virgile aux enfers', '1822', 'Oil on canvas', 'Delacroix’s first Salon painting, shown in 1822.'),
  X('charging-chasseur', 'mollien', 'gericault', 349, 'Théodore Géricault', 'The Charging Chasseur', 'Officier de chasseurs à cheval de la garde impériale chargeant', '1812', 'Oil on canvas', 'Géricault’s Salon debut in 1812, painted in a few weeks at the age of 21.'),
  X('crusaders', 'mollien', 'delacroix', 410, 'Eugène Delacroix', 'The Entry of the Crusaders into Constantinople', 'Prise de Constantinople par les croisés', '1840', 'Oil on canvas', 'Commissioned by Louis-Philippe for the Crusades rooms at Versailles.'),
  X('women-of-algiers', 'mollien', 'delacroix', 180, 'Eugène Delacroix', 'Women of Algiers in their Apartment', 'Femmes d’Alger dans leur appartement', '1834', 'Oil on canvas', 'Painted from sketches made in Algiers in 1832.'),
  X('wounded-cuirassier', 'mollien', 'gericault', 358, 'Théodore Géricault', 'The Wounded Cuirassier', 'Cuirassier blessé quittant le feu', '1814', 'Oil on canvas', 'Shown at the Salon of 1814 as a counterpart to the Chasseur.'),
  X('young-martyr', 'mollien', 'david', 171, 'Paul Delaroche', 'The Young Martyr', 'La Jeune Martyre', '1855', 'Oil on canvas', 'Painted in 1855, a year before Delaroche’s death.'),
  X('jaffa', 'mollien', 'gros', 523, 'Antoine-Jean Gros', 'Bonaparte Visiting the Plague Victims of Jaffa', 'Bonaparte visitant les pestiférés de Jaffa', '1804', 'Oil on canvas', 'Painted in the Jeu de Paume at Versailles and shown at the Salon of 1804.'),
  X('eylau', 'mollien', 'gros', 521, 'Antoine-Jean Gros', 'Napoleon on the Battlefield of Eylau', 'Napoléon sur le champ de bataille d’Eylau', '1808', 'Oil on canvas', 'Gros won the 1807 competition for the commission, judged by Vivant Denon.')
];
const UNDER = { titian: ['#3a2418', '#d6bf98'], veronese: ['#4a3c2c', '#e6dcc2'], leonardo: ['#2e2218', '#d8c9a4'], raphael: ['#5a5340', '#e9e2c9'], tempera: ['#4f5a44', '#e6e2c8'],
  caravaggio: ['#1a0f0b', '#8a5a3c'], renoil: ['#40362a', '#e2d8bf'], baroque: ['#2e2018', '#d8c4a0'], david: ['#3f372e', '#ded3ba'], prudhon: ['#26262a', '#d4d2cc'],
  ingres: ['#4b4438', '#e6dcc6'], delacroix: ['#33291f', '#cdbf9f'], gericault: ['#2a2018', '#d6c8a8'], gros: ['#3f352a', '#dccfb2'] };
const HATCH = { leonardo: 0.79, delacroix: 0.9, tempera: -0.9 };
EXTRA.forEach(w => { if (typeof SIZES !== 'undefined' && !SIZES[w.id]) return;
  w.support = /panel/.test(w.medium) ? '#b9966a' : '#cdbb93'; w.under = UNDER[w.preset]; w.hatch = HATCH[w.preset] || -0.6; w.stages = PRESETS[w.preset](w); WORKS.push(w); });
if (typeof SIZES !== 'undefined') WORKS.forEach(w => { w.w = w.h * SIZES[w.id]; });

/* Where everything hangs. Each run of wall is filled left to right as you face it. */
const HANG = [
  { room: 'etats', side: 'N', a0: -5.6, a1: 5.6, ids: ['wedding-at-cana'] },
  { room: 'etats', side: 'W', a0: 10.5, a1: 39.5, ids: ['woman-with-a-mirror', 'crowning-with-thorns', 'madonna-of-the-rabbit', 'entombment-titian'] },
  { room: 'etats', side: 'E', a0: 10.5, a1: 39.5, ids: ['supper-at-emmaus', 'man-with-a-glove', 'pastoral-concert'] },
  { room: 'galerie', side: 'S', a0: -46, a1: -31, ids: ['summer-arcimboldo', 'apollo-marsyas'] },
  { room: 'galerie', side: 'S', a0: -29, a1: -14, ids: ['belle-jardiniere', 'virgin-of-the-rocks', 'belle-ferronniere'] },
  { room: 'galerie', side: 'S', a0: -12, a1: 12, ids: ['st-john', 'st-anne', 'st-michael', 'isabel-requesens', 'castiglione'] },
  { room: 'galerie', side: 'S', a0: 14, a1: 29, ids: ['mystic-marriage', 'charity-sarto'] },
  { room: 'galerie', side: 'S', a0: 31, a1: 46, ids: ['wignacourt', 'death-of-the-virgin'] },
  { room: 'carre', side: 'N', a0: 53.6, a1: 65.6, ids: ['old-man-grandson', 'crucifixion-mantegna'] },
  { room: 'carre', side: 'S', a0: 53.6, a1: 65.6, ids: ['condottiero', 'madonna-della-vittoria'] },
  { room: 'galerie', side: 'N', a0: 31, a1: 46, ids: ['deianira-reni'] },
  { room: 'daru', side: 'N', a0: -47, a1: -10.5, ids: ['leonidas', 'coronation-of-napoleon', 'sabine-women'] },
  { room: 'daru', side: 'S', a0: -47, a1: -10.5, ids: ['atala', 'grande-odalisque', 'justice-vengeance', 'madame-recamier', 'oath-of-the-horatii', 'oedipus-sphinx', 'endymion', 'psyche-cupid', 'josephine'] },
  { room: 'daru', side: 'W', a0: -6.5, a1: 6.5, ids: ['marcus-sextus', 'deluge'] },
  { room: 'mollien', side: 'N', a0: 10.5, a1: 47, ids: ['charging-chasseur', 'raft-of-the-medusa', 'barque-of-dante', 'liberty-leading-the-people', 'massacre-at-chios'] },
  { room: 'mollien', side: 'S', a0: 10.5, a1: 47, ids: ['jaffa', 'women-of-algiers', 'death-of-sardanapalus', 'young-martyr', 'crusaders', 'wounded-cuirassier'] },
  { room: 'mollien', side: 'E', a0: -6.6, a1: 6.6, ids: ['eylau'] }
];

/* The Venus de Milo, alone at the end of her gallery */
const VENUS = { title: 'Venus de Milo', orig: 'Aphrodite, dite V\u00e9nus de Milo', date: 'About 150 to 125 BC',
  medium: 'Parian marble, carved in two blocks joined at the hips', found: 'Found on the island of Melos in 1820, given to Louis XVIII in 1821',
  x: -79.2, z: 46.15, floor: 0, deck: 0.92, scanHeight: 2.08,
  credit: '3D scan \u201cVenus de Milo\u201d by Scan the World, CC BY-SA 4.0, via Wikimedia Commons' };

/* The Winged Victory, on the Daru staircase */
const VICTORY = { title: 'The Winged Victory of Samothrace', orig: 'Victoire de Samothrace', date: 'About 190 BC',
  medium: 'Parian marble statue on a ship of grey Lartos marble from Rhodes', found: 'Found on Samothrace by Charles Champoiseau in 1863',
  x: 78.7, z: 46.15, floor: -1.6, deck: 2.2, scanHeight: 3.31,   // figure 2.75 m on its block, standing on a ship's prow
  credit: '3D scan \u201cNike of Samothrace\u201d by p_moraiti, CC BY 4.0, via Sketchfab' };

/* Inside the painting: see the note in the Orsay's works.js. */
const SCENE = {
  'wedding-at-cana': { hz: 0.45, fov: 50 },
  'virgin-of-the-rocks': { hz: 0.5, fov: 40 },
  'belle-jardiniere': { hz: 0.33, fov: 40 },
  'death-of-the-virgin': { hz: 0.5, fov: 45 },
  'coronation-of-napoleon': { hz: 0.45, fov: 50 },
  'oath-of-the-horatii': { hz: 0.47, fov: 45 },
  'grande-odalisque': { hz: 0.35, fov: 40 },
  'liberty-leading-the-people': { hz: 0.62, fov: 45 },
  'death-of-sardanapalus': { hz: 0.3, fov: 45 },
  'pastoral-concert': { hz: 0.5, fov: 40 },
  'entombment-titian': { hz: 0.45, fov: 40 },
  'madonna-of-the-rabbit': { hz: 0.3, fov: 40 },
  'supper-at-emmaus': { hz: 0.38, fov: 50 },
  'st-anne': { hz: 0.28, fov: 45 },
  'st-michael': { hz: 0.48, fov: 45 },
  'crucifixion-mantegna': { hz: 0.5, fov: 40 },
  'wignacourt': { hz: 0.25, fov: 45 },
  'apollo-marsyas': { hz: 0.42, fov: 40 },
  'sabine-women': { hz: 0.5, fov: 45 },
  'leonidas': { hz: 0.5, fov: 45 },
  'madame-recamier': { hz: 0.45, fov: 40 },
  'atala': { hz: 0.5, fov: 40 },
  'oedipus-sphinx': { hz: 0.55, fov: 40 },
  'deluge': { hz: 0.5, fov: 45 },
  'marcus-sextus': { hz: 0.45, fov: 40 },
  'massacre-at-chios': { hz: 0.37, fov: 45, water: [0.3, 0.38, 0.002] },
  'barque-of-dante': { hz: 0.5, fov: 45, water: [0.55, 1, 0.003] },
  'crusaders': { hz: 0.3, fov: 45, water: [0.18, 0.3, 0.002] },
  'women-of-algiers': { hz: 0.42, fov: 40 },
  'wounded-cuirassier': { hz: 0.65, fov: 45 },
  'jaffa': { hz: 0.5, fov: 45 },
  'eylau': { hz: 0.3, fov: 45 },
  'raft-of-the-medusa': { hz: 0.42, fov: 45, eye: 2.2, far: 200, flow: [0.0014, 0.004, 0, 0.36] },
  'mona-lisa': { flow: [0.001, 0.0022, 0, 0.5] },
  'young-martyr': { water: [0.45, 1, 0.003] },
  'charging-chasseur': { flow: [0.0016, 0.004, 0.6, 1] }
};
