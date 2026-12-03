/* Musée d'Orsay: works, rooms and the staged painting method for each canvas.
   ev: 'doc' = the step is described by the artist or people who watched them work; 'rec' = reconstructed from the picture and from technical study of similar works. */
const PIG = {
  leadwhite: ['Lead white', '#f1ede0'], zincwhite: ['Zinc white', '#f4f3ee'], vermilion: ['Vermilion', '#c8372b'], umber: ['Umber', '#5a3f28'],
  ochre: ['Yellow ochre', '#c59a3d'], ultramarine: ['French ultramarine', '#2a3f9c'], cobalt: ['Cobalt blue', '#2f55a8'], cerulean: ['Cerulean blue', '#3f86b8'],
  prussian: ['Prussian blue', '#1f3a5c'], black: ['Ivory black', '#1b1a18'], redlake: ['Madder lake', '#8e1f3a'], sienna: ['Burnt sienna', '#8a4a26'],
  bitumen: ['Bitumen', '#2a1c12'], naples: ['Naples yellow', '#e9d08a'], chrome: ['Chrome yellow', '#e8b820'], cadmium: ['Cadmium yellow', '#f0c419'],
  emerald: ['Emerald green', '#2f9a6a'], viridian: ['Viridian', '#2a6f5c'], chromegreen: ['Chrome green', '#4f7a3a'], cobaltviolet: ['Cobalt violet', '#7a4a9a'],
  redearth: ['Red earth', '#8b3b2a'], charcoal: ['Charcoal', '#3a3632'], geranium: ['Geranium lake', '#d2456a'], orange: ['Chrome orange', '#e07a24'], primer: ['Commercial white priming', '#ece6d6']
};
const ROOMS = [
  { id: 'nef', name: 'La Nef', no: 'Level 0', sub: 'The great hall of the old railway station', x0: -36, x1: 36, z0: -9, z1: 9, h: 14.5, wall: 'wallStone', floor: 'floorStone', plain: true, nef: true,
    doors: [{ side: 'N', a: -27, b: -23, h: 5.5 }, { side: 'N', a: -2, b: 2, h: 5.5 }, { side: 'S', a: -22, b: -18, h: 3.6 }, { side: 'S', a: 14, b: 18, h: 3.6 }] },
  { id: 'manet', name: 'Salle Manet', no: 'Level 0', sub: 'Manet, and the young Monet', x0: -34, x1: -16, z0: -20, z1: -9.6, h: 7.5, wall: 'wallPlum',
    doors: [{ side: 'S', a: -27, b: -23, h: 5.5 }] },
  { id: 'courbet', name: 'Salle Courbet', no: 'Level 0', sub: 'Realism, at the scale of history painting', x0: -15.4, x1: 16, z0: -22, z1: -9.6, h: 9, wall: 'wallPlum',
    doors: [{ side: 'S', a: -2, b: 2, h: 5.5 }] },
  { id: 'impress', name: 'Galerie des Impressionnistes', no: 'Level 5', sub: 'Monet, Renoir, Degas, Cézanne', x0: -28, x1: 2, z0: 9.6, z1: 19.6, h: 5.6, wall: 'wallSlate',
    doors: [{ side: 'N', a: -22, b: -18, h: 3.6 }, { side: 'E', a: 12.6, b: 16.6, h: 3.6 }, { side: 'W', a: 12.6, b: 16.6, h: 3.6 }] },
  { id: 'vangogh', name: 'Salle Van Gogh', no: 'Level 5', sub: 'Van Gogh, Gauguin and after', x0: 2.6, x1: 24, z0: 9.6, z1: 19.6, h: 5.6, wall: 'wallNavy',
    doors: [{ side: 'N', a: 14, b: 18, h: 3.6 }, { side: 'W', a: 12.6, b: 16.6, h: 3.6 }] },
  { id: 'horloge', name: 'L’Horloge', no: 'Level 5', sub: 'The station clock, looking out over Paris', x0: -39.6, x1: -28.6, z0: 9.6, z1: 19.6, h: 7.5, wall: 'wallInk', floor: 'floorStone', plain: true, noSky: true,
    doors: [{ side: 'E', a: 12.6, b: 16.6, h: 3.6 }] }
];

/* helpers that keep the stage lists readable */
const ground = (color, name, ev, note, pig) => ({ kind: 'ground', color, name, ev, note, pig, dur: 4 });
const draw = (style, color, name, ev, note, pig, dur) => ({ kind: 'draw', style, color, name, ev, note, pig, dur: dur || 9 });
const paint = (o, name, ev, note, pig) => Object.assign({ kind: 'paint', name, ev, note, pig }, o);
const varnish = (note) => ({ kind: 'varnish', name: 'Finished surface', ev: 'rec', note, pig: [], dur: 3 });

const WORKS = [];
const light = (o, name, ev, note, pig) => paint(Object.assign({ w: 12, len: 26, cov: 1.3, alpha: 0.9, weight: 'uniform', order: 'random', dur: 12 }, o), name, ev, note, pig);
const PRESETS = {
  manet: w => [
    ground('#e2dccb', 'Pale ground', 'rec', 'Manet preferred light-coloured grounds, which keep the colours bright and the shadows thin.', ['primer']),
    draw('line', '#4a3f36', 'Placed with the brush', 'rec', 'The figures are set down directly in thin paint, with little preparatory drawing on the canvas.', ['umber', 'black'], 6),
    light({ src: 'b1', w: 40, len: 80, order: 'random', dur: 9 }, 'Broad flat masses', 'rec', 'Lights and darks go on as large, flat areas with almost no half-tones between them. Critics complained his figures looked like playing cards.', ['leadwhite', 'black', 'ochre']),
    light({ src: 'b2', w: 16, len: 36, dur: 13 }, 'Wet into wet', 'doc', 'Manet painted directly, in one go where he could. Friends who sat for him described how he scraped a day’s work down and began again rather than correcting it.', ['leadwhite', 'black', 'vermilion', 'cobalt']),
    light({ src: 'sharp', w: 8, len: 20, alpha: 0.95, dur: 14 }, 'The figures', 'rec', 'Flesh is laid in with frontal light and firm dark edges.', ['leadwhite', 'naples', 'vermilion', 'umber']),
    light({ src: 'sharp', w: 4, len: 12, cov: 1, alpha: 1, weight: 'detail', dur: 10 }, 'Blacks and accents', 'rec', 'His rich blacks, learned from Velázquez and Goya, and a few sharp touches of colour come last.', ['black', 'leadwhite', 'vermilion']),
    varnish(w.fact)],
  courbet: w => [
    ground('#4a3a2c', 'Dark ground', 'doc', 'Courbet worked on dark grounds, building from shadow up to light. He compared it to the sun lighting up a dark landscape.', ['umber', 'redearth']),
    draw('line', '#1c1410', 'Massing in', 'rec', 'The big shapes are blocked in with dark, thin paint.', ['black', 'umber'], 6),
    light({ src: 'under', w: 40, len: 70, alpha: 0.85, dur: 9 }, 'Shadows first', 'rec', 'The darkest tones are established before any light.', ['black', 'umber', 'bitumen']),
    light({ src: 'b2', w: 18, len: 34, dur: 13, weight: 'light' }, 'Thick lights, with the knife', 'doc', 'Courbet was famous for laying paint on with a palette knife as well as the brush, which gives his surfaces their weight.', ['leadwhite', 'ochre', 'redearth']),
    light({ src: 'sharp', w: 8, len: 20, alpha: 0.95, dur: 14 }, 'Heads and hands', 'rec', 'Faces are painted as portraits of real, named people.', ['leadwhite', 'vermilion', 'ochre', 'umber']),
    light({ src: 'sharp', w: 4, len: 12, cov: 1, alpha: 1, weight: 'detail', dur: 10 }, 'Last lights', 'rec', 'Whites of linen and the final highlights.', ['leadwhite', 'naples']),
    varnish(w.fact)],
  millet: w => [
    ground('#cdbf9f', 'Toned canvas', 'rec', 'A warm, pale tone to work on.', ['leadwhite', 'ochre']),
    draw('line', '#5a4630', 'Drawing', 'doc', 'Millet prepared his pictures with many chalk drawings, then drew the figures on the canvas.', ['charcoal', 'umber'], 8),
    light({ src: 'under', w: 30, len: 60, alpha: 0.85, dur: 9 }, 'Earth-coloured lay-in', 'rec', 'The whole scene is rubbed in thinly in browns.', ['umber', 'sienna']),
    light({ src: 'b2', w: 14, len: 30, order: 'y', dur: 13 }, 'Sky and field', 'rec', 'Sky and land are painted from the top down in close, dusty tones.', ['leadwhite', 'naples', 'ochre', 'cobalt']),
    light({ src: 'sharp', w: 7, len: 18, alpha: 0.95, dur: 14 }, 'The figures', 'rec', 'The figures are modelled as solid, simple volumes, almost like sculpture.', ['redearth', 'cobalt', 'leadwhite', 'umber']),
    light({ src: 'sharp', w: 3.5, len: 10, cov: 1, alpha: 1, weight: 'detail', dur: 9 }, 'Evening light', 'rec', 'A few warm lights on shoulders, caps and stubble.', ['naples', 'leadwhite']),
    varnish(w.fact)],
  academic: w => [
    ground('#e6dfcc', 'Smooth pale ground', 'rec', 'A fine canvas with a smooth priming, so no brushmark need show.', ['primer']),
    draw('line', '#6a5a48', 'Careful drawing', 'doc', 'Academic training put drawing first: studies from the model, then a precise outline transferred to the canvas.', ['charcoal'], 9),
    light({ src: 'under', w: 26, len: 50, alpha: 0.85, dur: 9 }, 'Ébauche', 'doc', 'The ébauche, a thin monochrome lay-in of lights and shadows, was a standard step taught at the École des Beaux-Arts.', ['umber', 'leadwhite']),
    light({ src: 'b2', w: 12, len: 26, dur: 12 }, 'Colour', 'rec', 'Local colour is laid over the ébauche.', ['leadwhite', 'vermilion', 'cobalt', 'naples']),
    light({ src: 'sharp', w: 6, len: 14, alpha: 0.5, cov: 3, order: 'pass', soft: true, dur: 15 }, 'Blending to a finish', 'doc', 'The surface is blended with soft brushes until the strokes disappear: the licked finish, or fini, that the Salon prized.', ['leadwhite', 'vermilion', 'naples']),
    light({ src: 'sharp', w: 3, len: 9, cov: 1, alpha: 1, weight: 'detail', dur: 9 }, 'Details', 'rec', 'Final details and highlights.', ['leadwhite']),
    varnish(w.fact)],
  whistler: w => [
    ground('#8d8a80', 'Grey ground', 'doc', 'Whistler worked on grey grounds that set the key for the whole picture.', ['leadwhite', 'black']),
    draw('line', '#3a3834', 'Placing the figure', 'rec', 'A few lines fix the profile and the edges of the wall and curtain.', ['black'], 6),
    light({ src: 'b1', w: 44, len: 90, alpha: 0.7, order: 'pass', dur: 10 }, 'Thin “sauce”', 'doc', 'He thinned his paint with oil and turpentine until it was almost liquid. He called the mixture his sauce.', ['black', 'leadwhite', 'umber']),
    light({ src: 'b2', w: 18, len: 40, alpha: 0.7, order: 'pass', dur: 13 }, 'Close tones', 'rec', 'Greys and blacks are laid in thin, even layers, wiped back where they were not right.', ['black', 'leadwhite']),
    light({ src: 'sharp', w: 7, len: 18, alpha: 0.9, dur: 13 }, 'Face and hands', 'rec', 'The head, cap and hands are the only firmly modelled parts.', ['leadwhite', 'naples', 'vermilion']),
    light({ src: 'sharp', w: 3, len: 9, cov: 1, alpha: 1, weight: 'detail', dur: 9 }, 'Lace and pattern', 'rec', 'The lace and the pattern on the curtain are touched in last.', ['leadwhite']),
    varnish(w.fact)],
  monet: w => [
    ground('#ebe6d8', 'Ready-primed pale canvas', 'doc', 'Monet bought canvases already primed in white or pale tints. The light ground shines through and keeps the colours high.', ['primer']),
    draw('line', '#7a86a0', 'A few blue lines', 'rec', 'The main shapes are placed with thin strokes of colour, not a finished drawing.', ['cobalt'], 5),
    light({ src: 'b1', w: 36, len: 60, alpha: 0.85, dur: 8 }, 'The whole effect at once', 'doc', 'Working outdoors in front of the subject, Monet covered the whole canvas quickly to catch one effect of light before it changed.', ['leadwhite', 'cobalt', 'viridian', 'chrome']),
    light({ src: 'b2', w: 13, len: 22, dur: 13, hatchy: true }, 'Broken touches', 'doc', 'Separate, unblended strokes of pure colour sit side by side and mix in the eye. Shadows are blue and violet, not brown or black.', ['cobalt', 'cobaltviolet', 'emerald', 'vermilion', 'leadwhite']),
    light({ src: 'sharp', w: 6, len: 13, alpha: 0.95, dur: 14, hatchy: true }, 'Commas and dabs', 'rec', 'Smaller comma-shaped strokes build foliage, water and figures.', ['leadwhite', 'chrome', 'viridian', 'redlake']),
    light({ src: 'sharp', w: 3, len: 8, cov: 1, alpha: 1, weight: 'detail', dur: 9 }, 'Final accents', 'rec', 'A last scatter of bright touches.', ['leadwhite', 'vermilion', 'cadmium']),
    varnish(w.fact)],
  renoir: w => [
    ground('#ece7da', 'Pale ground', 'rec', 'A white or cream priming, left to glow through thin paint.', ['primer']),
    draw('line', '#8a7aa0', 'Loose placing', 'rec', 'Figures are placed with a few fluid strokes.', ['cobalt', 'redlake'], 5),
    light({ src: 'b1', w: 34, len: 60, alpha: 0.7, dur: 9, soft: true }, 'Thin washes', 'doc', 'Renoir began with paint thinned almost to a wash. His son recalled him saying he liked paint to flow like oil.', ['cobalt', 'redlake', 'leadwhite']),
    light({ src: 'b2', w: 13, len: 26, alpha: 0.85, dur: 13, soft: true }, 'Feathery strokes', 'rec', 'Soft, feathery strokes merge figures with the light around them.', ['cobalt', 'vermilion', 'chrome', 'leadwhite']),
    light({ src: 'sharp', w: 6, len: 14, alpha: 0.95, dur: 14 }, 'Faces and dappled light', 'rec', 'Faces are finished most smoothly, with patches of sunlight falling across everything.', ['leadwhite', 'vermilion', 'naples', 'cobalt']),
    light({ src: 'sharp', w: 3, len: 8, cov: 1, alpha: 1, weight: 'detail', dur: 9 }, 'Sparkle', 'rec', 'Highlights on glasses, straw hats and ribbons.', ['leadwhite', 'chrome']),
    varnish(w.fact)],
  degas: w => [
    ground('#d9d2c0', 'Canvas', 'rec', 'Degas worked in the studio, never outdoors.', ['primer']),
    draw('line', '#3c3630', 'Drawing, and more drawing', 'doc', 'Degas built his pictures from many drawings made beforehand. He said no art was less spontaneous than his.', ['charcoal', 'black'], 10),
    light({ src: 'under', w: 30, len: 60, alpha: 0.75, dur: 9 }, 'Thin, matt lay-in', 'doc', 'He often used peinture à l’essence: oil paint with the oil blotted out and thinned with turpentine, which dries flat and matt.', ['umber', 'black', 'leadwhite']),
    light({ src: 'b2', w: 13, len: 28, dur: 13 }, 'Room and floor', 'rec', 'The empty floor and walls are painted as carefully as the figures.', ['ochre', 'viridian', 'leadwhite', 'umber']),
    light({ src: 'sharp', w: 6, len: 15, alpha: 0.95, dur: 14 }, 'Figures', 'rec', 'Figures are cut off by the frame and caught in unposed moments, as in a photograph or a Japanese print.', ['leadwhite', 'black', 'vermilion', 'naples']),
    light({ src: 'sharp', w: 3, len: 8, cov: 1, alpha: 1, weight: 'detail', dur: 9 }, 'Accents', 'rec', 'A sash, a ribbon, a glass.', ['vermilion', 'emerald', 'leadwhite']),
    varnish(w.fact)],
  cezanne: w => [
    ground('#e6e0d0', 'Pale ground', 'rec', 'Cream priming, often left bare in places in the finished picture.', ['primer']),
    draw('line', '#3f5a8a', 'Blue contours', 'doc', 'Cézanne drew the outlines in thin blue paint and kept restating them as the picture grew.', ['ultramarine'], 8),
    light({ src: 'b1', w: 26, len: 40, alpha: 0.7, dur: 9, hatchy: true }, 'Thin first planes', 'rec', 'Thin patches of colour mark the main planes.', ['ultramarine', 'viridian', 'ochre']),
    light({ src: 'b2', w: 12, len: 20, alpha: 0.9, dur: 15, hatchy: true }, 'The constructive stroke', 'doc', 'Short parallel strokes, laid in patches like tiles, build form out of colour. He worked very slowly: the dealer Vollard counted more than a hundred sittings for one portrait.', ['ultramarine', 'viridian', 'ochre', 'vermilion', 'leadwhite']),
    light({ src: 'sharp', w: 6, len: 12, alpha: 0.95, dur: 14, hatchy: true }, 'Modulating', 'doc', 'Warm colours bring a surface forward, cool ones turn it away. Cézanne called this modulating, in place of modelling with light and shade.', ['vermilion', 'chrome', 'ultramarine', 'leadwhite']),
    light({ src: 'sharp', w: 3, len: 8, cov: 1, alpha: 1, weight: 'detail', dur: 9 }, 'Restated edges', 'rec', 'Contours are gone over once more in blue-black.', ['ultramarine', 'black']),
    varnish(w.fact)],
  vangogh: w => [
    ground('#e4dcc6', 'Ready-primed canvas', 'doc', 'Van Gogh ordered canvas by the roll through his brother Theo and listed the paints he needed in his letters.', ['primer']),
    draw('line', '#2a3a6a', 'Drawing with the brush', 'doc', 'He drew the subject in strong lines, at times with the help of a perspective frame he had built.', ['prussian'], 6),
    light({ src: 'b1', w: 30, len: 50, alpha: 0.85, dur: 8 }, 'Flat areas of colour', 'rec', 'Large areas are filled in fast.', ['prussian', 'chrome', 'emerald']),
    light({ src: 'b2', w: 14, len: 34, alpha: 0.95, dur: 13, hatchy: true }, 'Thick, directional strokes', 'doc', 'Paint goes on thick, sometimes straight from the tube, in strokes that follow the form. He wrote of finishing pictures in a single long sitting.', ['prussian', 'cobalt', 'chrome', 'emerald', 'zincwhite']),
    light({ src: 'sharp', w: 7, len: 20, alpha: 1, dur: 14, hatchy: true }, 'Rhythm', 'rec', 'Dashes, swirls and hatchings give every surface a rhythm of its own.', ['chrome', 'cobalt', 'viridian', 'geranium', 'zincwhite']),
    light({ src: 'sharp', w: 3.5, len: 11, cov: 1, alpha: 1, weight: 'detail', dur: 10 }, 'Dark outlines', 'rec', 'Outlines are reinforced in dark blue, an idea he took from Japanese prints.', ['prussian', 'zincwhite']),
    varnish(w.fact)],
  gauguin: w => [
    ground('#cdbf9c', 'Coarse canvas, thin ground', 'doc', 'Gauguin liked coarse, absorbent canvas, sometimes sackcloth, with a thin ground that left the surface matt.', ['primer']),
    draw('line', '#2a3560', 'Dark blue outlines', 'doc', 'Shapes are enclosed in dark contours, like the lead in stained glass. Critics named the style cloisonnism.', ['prussian'], 8),
    light({ src: 'b1', w: 34, len: 60, alpha: 0.85, dur: 10 }, 'Flat colour', 'doc', 'Each shape is filled with a nearly flat colour, chosen for its feeling more than its truth. He advised a young painter to use the most beautiful green on his palette for a tree.', ['vermilion', 'chrome', 'emerald', 'ultramarine']),
    light({ src: 'b2', w: 13, len: 30, alpha: 0.85, dur: 13, hatchy: true }, 'Thin parallel strokes', 'rec', 'Colours are adjusted with thin, parallel strokes, dry and matt.', ['orange', 'cobaltviolet', 'viridian', 'ochre']),
    light({ src: 'sharp', w: 6, len: 15, alpha: 0.95, dur: 13 }, 'Figures', 'rec', 'Faces and hands are simply modelled.', ['sienna', 'ochre', 'vermilion']),
    light({ src: 'sharp', w: 3, len: 9, cov: 1, alpha: 1, weight: 'detail', dur: 9 }, 'Contours restated', 'rec', 'The outlines are gone over again.', ['prussian']),
    varnish(w.fact)],
  seurat: w => [
    ground('#efeadb', 'White ground', 'rec', 'A white ground keeps every dot at full strength.', ['primer']),
    draw('grid', '#6a7aa0', 'Squared up from studies', 'doc', 'Seurat planned his big pictures in drawings and oil sketches and transferred the design to the canvas with a grid.', ['cobalt'], 9),
    light({ src: 'b1', w: 22, len: 30, alpha: 0.6, dur: 9 }, 'Thin local colour', 'rec', 'A thin first layer sets the local colour of each area.', ['chrome', 'cobalt', 'vermilion']),
    light({ src: 'b2', w: 5, len: 5, cov: 1.6, alpha: 0.9, dur: 15 }, 'Dots of pure colour', 'doc', 'Small dots of unmixed colour are set side by side, following the colour theories of Chevreul and Rood. Seurat called the method divisionism.', ['chrome', 'cobalt', 'vermilion', 'emerald', 'zincwhite']),
    light({ src: 'sharp', w: 3.5, len: 3.5, cov: 1.8, alpha: 0.95, dur: 16 }, 'Finer dots', 'rec', 'A second, finer layer of dots sharpens the forms.', ['orange', 'ultramarine', 'zincwhite', 'vermilion']),
    light({ src: 'sharp', w: 2.5, len: 2.5, cov: 1, alpha: 1, weight: 'detail', dur: 9 }, 'The painted border', 'doc', 'He painted a dark border of dots around the picture so the frame would not spoil its colours.', ['ultramarine', 'vermilion']),
    varnish(w.fact)],
  rousseau: w => [
    ground('#d8d2c0', 'Canvas', 'rec', 'Rousseau was self-taught and worked slowly and methodically.', ['primer']),
    draw('line', '#3a4a3a', 'Outline drawing', 'rec', 'Every leaf is drawn before it is painted.', ['charcoal'], 9),
    light({ src: 'b1', w: 30, len: 60, order: 'y', dur: 9 }, 'Sky first', 'doc', 'Visitors to his studio said he painted from the top of the canvas downward.', ['cobalt', 'leadwhite', 'naples']),
    light({ src: 'b2', w: 12, len: 26, dur: 14 }, 'One green at a time', 'doc', 'He is reported to have painted one colour at a time across the whole picture: first one green, then the next. He boasted of using more than twenty greens in a jungle scene.', ['chromegreen', 'viridian', 'emerald', 'black']),
    light({ src: 'sharp', w: 5, len: 12, alpha: 0.95, dur: 15 }, 'Leaf by leaf', 'rec', 'Each leaf gets its own crisp edge and its own shading.', ['chromegreen', 'emerald', 'chrome', 'black']),
    light({ src: 'sharp', w: 3, len: 8, cov: 1, alpha: 1, weight: 'detail', dur: 9 }, 'Eyes, flowers, moon', 'rec', 'The few bright things are saved for last.', ['leadwhite', 'vermilion', 'naples']),
    varnish(w.fact)]
};
const X = (id, room, preset, h, artist, title, orig, date, medium, fact, o) => Object.assign({ id, room, preset, h: h / 100, artist, title, orig, date, medium, fact }, o || {});
const F = { featured: true };
const EXTRA = [
  X('olympia', 'manet', 'manet', 130.5, 'Édouard Manet', 'Olympia', 'Olympia', '1863', 'Oil on canvas', 'Shown at the Salon of 1865, where it caused an uproar.', F),
  X('dejeuner-sur-lherbe', 'manet', 'manet', 208, 'Édouard Manet', 'Luncheon on the Grass', 'Le Déjeuner sur l’herbe', '1863', 'Oil on canvas', 'Rejected by the Salon jury and shown at the Salon des Refusés in 1863.', F),
  X('birth-of-venus-cabanel', 'manet', 'academic', 130, 'Alexandre Cabanel', 'The Birth of Venus', 'Naissance de Vénus', '1863', 'Oil on canvas', 'The hit of the Salon of 1863; Napoleon III bought it.'),
  X('fifer', 'manet', 'manet', 161, 'Édouard Manet', 'The Fifer', 'Le Fifre', '1866', 'Oil on canvas', 'Rejected by the Salon of 1866 and defended in print by Émile Zola.'),
  X('balcony', 'manet', 'manet', 170, 'Édouard Manet', 'The Balcony', 'Le Balcon', '1868 to 1869', 'Oil on canvas', 'The seated woman is the painter Berthe Morisot.'),
  X('women-in-the-garden', 'manet', 'monet', 255, 'Claude Monet', 'Women in the Garden', 'Femmes au jardin', 'about 1866', 'Oil on canvas', 'Painted outdoors; Monet dug a trench to lower the canvas so he could reach the top.'),
  X('magpie', 'manet', 'monet', 89, 'Claude Monet', 'The Magpie', 'La Pie', '1868 to 1869', 'Oil on canvas', 'Rejected by the Salon of 1869 for its blue shadows on snow.'),
  X('burial-at-ornans', 'courbet', 'courbet', 315, 'Gustave Courbet', 'A Burial at Ornans', 'Un enterrement à Ornans', '1849 to 1850', 'Oil on canvas', 'A village funeral painted at the size reserved for history painting.', F),
  X('artists-studio', 'courbet', 'courbet', 361, 'Gustave Courbet', 'The Artist’s Studio', 'L’Atelier du peintre', '1854 to 1855', 'Oil on canvas', 'Courbet called it a real allegory summing up seven years of his artistic life.'),
  X('gleaners', 'courbet', 'millet', 83.5, 'Jean-François Millet', 'The Gleaners', 'Des glaneuses', '1857', 'Oil on canvas', 'Three women gather the grain left behind after the harvest.', F),
  X('angelus', 'courbet', 'millet', 55.5, 'Jean-François Millet', 'The Angelus', 'L’Angélus', '1857 to 1859', 'Oil on canvas', 'Two field workers stop to pray as the evening bell rings.'),
  X('whistlers-mother', 'courbet', 'whistler', 144.3, 'James McNeill Whistler', 'Arrangement in Grey and Black No. 1', 'Arrangement en gris et noir n° 1', '1871', 'Oil on canvas', 'Known everywhere as Whistler’s Mother; France bought it in 1891.'),
  X('poppies', 'impress', 'monet', 50, 'Claude Monet', 'Poppy Field', 'Coquelicots', '1873', 'Oil on canvas', 'Shown at the first Impressionist exhibition in 1874.', F),
  X('gare-saint-lazare', 'impress', 'monet', 75, 'Claude Monet', 'The Saint-Lazare Station', 'La Gare Saint-Lazare', '1877', 'Oil on canvas', 'One of a dozen views of the station Monet painted in 1877.'),
  X('rouen-cathedral', 'impress', 'monet', 107, 'Claude Monet', 'Rouen Cathedral, Full Sunlight', 'La Cathédrale de Rouen. Le Portail et la tour Saint-Romain, plein soleil', '1893', 'Oil on canvas', 'One of about thirty views of the cathedral at different hours.'),
  X('woman-with-parasol', 'impress', 'monet', 131, 'Claude Monet', 'Woman with a Parasol', 'Essai de figure en plein air: Femme à l’ombrelle', '1886', 'Oil on canvas', 'The model was Suzanne Hoschedé, Monet’s stepdaughter.'),
  X('blue-water-lilies', 'impress', 'monet', 200, 'Claude Monet', 'Blue Water Lilies', 'Nymphéas bleus', '1916 to 1919', 'Oil on canvas', 'Painted in his garden at Giverny, with no horizon and no bank.', F),
  X('moulin-de-la-galette', 'impress', 'renoir', 131, 'Pierre-Auguste Renoir', 'Dance at the Moulin de la Galette', 'Bal du moulin de la Galette', '1876', 'Oil on canvas', 'A Sunday afternoon dance in Montmartre, with Renoir’s friends as models.', F),
  X('swing', 'impress', 'renoir', 92, 'Pierre-Auguste Renoir', 'The Swing', 'La Balançoire', '1876', 'Oil on canvas', 'Painted in the garden of Renoir’s studio in Montmartre.'),
  X('ballet-class', 'impress', 'degas', 85, 'Edgar Degas', 'The Ballet Class', 'La Classe de danse', '1873 to 1876', 'Oil on canvas', 'The teacher is Jules Perrot, a famous ballet master.', F),
  X('absinthe', 'impress', 'degas', 92, 'Edgar Degas', 'In a Café (Absinthe)', 'Dans un café, dit aussi L’Absinthe', '1875 to 1876', 'Oil on canvas', 'The models were the actress Ellen Andrée and the artist Marcellin Desboutin.'),
  X('floor-scrapers', 'impress', 'degas', 102, 'Gustave Caillebotte', 'The Floor Scrapers', 'Raboteurs de parquet', '1875', 'Oil on canvas', 'Rejected by the Salon of 1875 as a vulgar subject.'),
  X('cradle', 'impress', 'renoir', 56, 'Berthe Morisot', 'The Cradle', 'Le Berceau', '1872', 'Oil on canvas', 'Morisot’s sister Edma watches over her sleeping daughter Blanche.'),
  X('card-players', 'impress', 'cezanne', 47.5, 'Paul Cézanne', 'The Card Players', 'Les Joueurs de cartes', '1890 to 1895', 'Oil on canvas', 'The smallest and probably the last of five versions.', F),
  X('apples-and-oranges', 'impress', 'cezanne', 74, 'Paul Cézanne', 'Apples and Oranges', 'Pommes et oranges', 'about 1899', 'Oil on canvas', 'One of six still lifes painted in his Paris studio with the same jug and cloth.'),
  X('bedroom-in-arles', 'vangogh', 'vangogh', 57.5, 'Vincent van Gogh', 'Bedroom in Arles', 'La Chambre de Van Gogh à Arles', '1889', 'Oil on canvas', 'The third version, a small copy he painted for his mother and sister.'),
  X('van-gogh-self-portrait', 'vangogh', 'vangogh', 65, 'Vincent van Gogh', 'Self-Portrait', 'Portrait de l’artiste', '1889', 'Oil on canvas', 'Painted in the asylum at Saint-Rémy in September 1889.', F),
  X('starry-night-rhone', 'vangogh', 'vangogh', 72.5, 'Vincent van Gogh', 'Starry Night Over the Rhône', 'La Nuit étoilée', '1888', 'Oil on canvas', 'Painted at night on the riverbank in Arles, by gaslight.', F),
  X('church-at-auvers', 'vangogh', 'vangogh', 94, 'Vincent van Gogh', 'The Church at Auvers', 'L’Église d’Auvers-sur-Oise', '1890', 'Oil on canvas', 'Painted in June 1890, weeks before his death.'),
  X('dr-gachet', 'vangogh', 'vangogh', 68, 'Vincent van Gogh', 'Dr Paul Gachet', 'Le Docteur Paul Gachet', '1890', 'Oil on canvas', 'The second version of the portrait of the doctor who cared for him at Auvers.'),
  X('arearea', 'vangogh', 'gauguin', 75, 'Paul Gauguin', 'Arearea (Joyousness)', 'Arearea', '1892', 'Oil on canvas', 'Painted during Gauguin’s first stay in Tahiti.'),
  X('tahitian-women', 'vangogh', 'gauguin', 69, 'Paul Gauguin', 'Tahitian Women', 'Femmes de Tahiti', '1891', 'Oil on canvas', 'Painted a few months after he arrived in Tahiti.'),
  X('circus', 'vangogh', 'seurat', 185.5, 'Georges Seurat', 'The Circus', 'Le Cirque', '1890 to 1891', 'Oil on canvas', 'Seurat’s last painting, left unfinished when he died at 31.'),
  X('snake-charmer', 'vangogh', 'rousseau', 169, 'Henri Rousseau', 'The Snake Charmer', 'La Charmeuse de serpents', '1907', 'Oil on canvas', 'Commissioned by the mother of the painter Robert Delaunay.', F)
];
const UNDER = { manet: ['#2a2622', '#e6dfcc'], courbet: ['#1a120c', '#b89a72'], millet: ['#3a2c1e', '#dccba6'], academic: ['#4a3f34', '#e8dfca'], whistler: ['#1c1c1c', '#b9b6ac'],
  monet: ['#3a4a6a', '#eee9da'], renoir: ['#3c3a5a', '#efe8da'], degas: ['#2e2a24', '#ddd4be'], cezanne: ['#2f3f5f', '#e6dfcc'], vangogh: ['#1f2f5a', '#e6dcc0'],
  gauguin: ['#2a2a4a', '#d8c9a2'], seurat: ['#3a3f6a', '#f0ead8'], rousseau: ['#16241a', '#d8d2be'] };
const HATCH = { monet: 0.5, vangogh: 0.9, cezanne: -0.79, gauguin: -1.2, renoir: 0.3 };
EXTRA.forEach(w => { if (typeof SIZES !== 'undefined' && !SIZES[w.id]) return;
  w.support = '#cdbb93'; w.under = UNDER[w.preset]; w.hatch = HATCH[w.preset] || -0.6; w.stages = PRESETS[w.preset](w); WORKS.push(w); });
if (typeof SIZES !== 'undefined') WORKS.forEach(w => { w.w = w.h * SIZES[w.id]; });

/* Where everything hangs. Each run of wall is filled left to right as you face it. */
const HANG = [
  { room: 'manet', side: 'N', a0: -33, a1: -17, ids: ['dejeuner-sur-lherbe', 'olympia', 'birth-of-venus-cabanel'] },
  { room: 'manet', side: 'W', a0: -19, a1: -10.6, ids: ['fifer', 'balcony'] },
  { room: 'manet', side: 'E', a0: -19, a1: -10.6, ids: ['women-in-the-garden', 'magpie'] },
  { room: 'courbet', side: 'N', a0: -14.4, a1: 15, ids: ['burial-at-ornans', 'artists-studio'] },
  { room: 'courbet', side: 'W', a0: -21, a1: -10.6, ids: ['gleaners', 'angelus'] },
  { room: 'courbet', side: 'E', a0: -21, a1: -10.6, ids: ['whistlers-mother'] },
  { room: 'impress', side: 'S', a0: -27.2, a1: 1.2, ids: ['poppies', 'gare-saint-lazare', 'rouen-cathedral', 'woman-with-parasol', 'blue-water-lilies', 'moulin-de-la-galette', 'swing'] },
  { room: 'impress', side: 'N', a0: -16.5, a1: 1.2, ids: ['ballet-class', 'absinthe', 'floor-scrapers', 'cradle', 'card-players', 'apples-and-oranges'] },
  { room: 'vangogh', side: 'S', a0: 3.4, a1: 23.2, ids: ['bedroom-in-arles', 'van-gogh-self-portrait', 'starry-night-rhone', 'church-at-auvers', 'dr-gachet'] },
  { room: 'vangogh', side: 'E', a0: 10.4, a1: 18.8, ids: ['circus', 'snake-charmer'] },
  { room: 'vangogh', side: 'N', a0: 19, a1: 23.6, ids: ['arearea', 'tahitian-women'] }
];

/* Inside the painting. hz: where the horizon sits (0 top .. 1 bottom); fov: the picture's vertical angle of view;
   eye: the painter's eye height in metres. With these the depth map becomes real ground you can walk on.
   flow [everywhere, extra, from, to]: strokes sway; water [from, to, strength]; twinkle [strength, from, to, brightness];
   dapple [from, to, strength, scale]: moving light. Works not listed here keep the layered relief and a faint sway. */
const SCENE = {
  'olympia': { hz: 0.3, fov: 40 },
  'dejeuner-sur-lherbe': { hz: 0.45, fov: 45, dapple: [0, 0.6, 0.06, 6] },
  'birth-of-venus-cabanel': { hz: 0.45, fov: 40, water: [0.55, 1, 0.003] },
  'fifer': { hz: 0.3, fov: 40 },
  'women-in-the-garden': { hz: 0.45, fov: 45, dapple: [0, 1, 0.08, 6] },
  'burial-at-ornans': { hz: 0.35, fov: 45 },
  'artists-studio': { hz: 0.45, fov: 45 },
  'gleaners': { hz: 0.2, fov: 40, flow: [0.0012, 0.003, 0.25, 1] },
  'angelus': { hz: 0.42, fov: 40 },
  'whistlers-mother': { hz: 0.4, fov: 40 },
  'swing': { hz: 0.25, fov: 45, dapple: [0, 1, 0.1, 7] },
  'ballet-class': { hz: 0.15, fov: 45 },
  'absinthe': { hz: 0.2, fov: 40 },
  'floor-scrapers': { hz: 0.1, fov: 45 },
  'card-players': { hz: 0.45, fov: 40 },
  'bedroom-in-arles': { hz: 0.35, fov: 45 },
  'church-at-auvers': { hz: 0.68, fov: 45, flow: [0.0016, 0.004, 0, 0.45] },
  'arearea': { hz: 0.25, fov: 45 },
  'tahitian-women': { hz: 0.15, fov: 40 },
  'snake-charmer': { hz: 0.55, fov: 40, water: [0.56, 0.66, 0.002], twinkle: [0.25, 0, 0.3, 0.7] },
  'starry-night-rhone': { hz: 0.47, fov: 46, far: 120, flow: [0.0016, 0.004, 0, 0.44], water: [0.5, 0.82, 0.0045], twinkle: [0.4, 0, 0.82, 0.55], up: [[0.69, 0.74, 0.8, 0.975]] },
  'poppies': { hz: 0.5, fov: 42, far: 150, flow: [0.0012, 0.004, 0.52, 1], dapple: [0, 0.46, 0.07, 3] },
  'blue-water-lilies': { hz: -0.25, fov: 50, eye: 1.5, far: 20, flat: true, flow: [0.0012, 0, 0, 1], water: [0, 1, 0.003], dapple: [0, 1, 0.06, 6] },
  'moulin-de-la-galette': { dapple: [0, 1, 0.1, 8] },
  'woman-with-parasol': { flow: [0.0016, 0.005, 0, 0.75] },
  'gare-saint-lazare': { hz: 0.63, fov: 50, far: 150, reach: 1.3, side: 0.35, flow: [0.0012, 0.007, 0.12, 0.62] },
  'magpie': { hz: 0.5, fov: 42, far: 100, dapple: [0.5, 1, 0.04, 4] }
};
