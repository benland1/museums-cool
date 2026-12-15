/* The Metropolitan Museum of Art: works, rooms and the staged painting method for each canvas.
   Images and dimensions come from The Met's Open Access programme (public-domain works, CC0).
   ev: 'doc' = the step is described by the artist, by people who watched them work, or by technical study; 'rec' = reconstructed from the picture and from study of similar works. */
const PIG = {
  leadwhite: ['Lead white', '#efe9da'], chalk: ['Chalk', '#e9e4d6'], leadtin: ['Lead-tin yellow', '#e8cf63'], ochre: ['Yellow ochre', '#c19337'],
  redochre: ['Red ochre', '#9a3f27'], umber: ['Raw umber', '#5b4630'], burntumber: ['Burnt umber', '#4a2c1c'], vermilion: ['Vermilion', '#c4382a'],
  redlake: ['Red lake', '#8b1e33'], ultramarine: ['Natural ultramarine', '#2b4aa0'], azurite: ['Azurite', '#3b6aa6'], smalt: ['Smalt', '#55679c'],
  indigo: ['Indigo', '#283453'], verdigris: ['Verdigris', '#3f8a6d'], greenearth: ['Green earth', '#6f7d58'], black: ['Bone black', '#1c1a17'],
  charcoal: ['Charcoal black', '#2e2b27'], cassel: ['Cassel earth', '#3a2a1d'], yellowlake: ['Yellow lake', '#b8952a'], quartz: ['Quartz-clay ground', '#8e7a62'],
  leadwhite: ['Lead white', '#f1ede0'], zincwhite: ['Zinc white', '#f4f3ee'], vermilion: ['Vermilion', '#c8372b'], umber: ['Umber', '#5a3f28'],
  ochre: ['Yellow ochre', '#c59a3d'], ultramarine: ['French ultramarine', '#2a3f9c'], cobalt: ['Cobalt blue', '#2f55a8'], cerulean: ['Cerulean blue', '#3f86b8'],
  prussian: ['Prussian blue', '#1f3a5c'], black: ['Ivory black', '#1b1a18'], redlake: ['Madder lake', '#8e1f3a'], sienna: ['Burnt sienna', '#8a4a26'],
  bitumen: ['Bitumen', '#2a1c12'], naples: ['Naples yellow', '#e9d08a'], chrome: ['Chrome yellow', '#e8b820'], cadmium: ['Cadmium yellow', '#f0c419'],
  emerald: ['Emerald green', '#2f9a6a'], viridian: ['Viridian', '#2a6f5c'], chromegreen: ['Chrome green', '#4f7a3a'], cobaltviolet: ['Cobalt violet', '#7a4a9a'],
  redearth: ['Red earth', '#8b3b2a'], charcoal: ['Charcoal', '#3a3632'], geranium: ['Geranium lake', '#d2456a'], orange: ['Chrome orange', '#e07a24'], primer: ['Commercial white priming', '#ece6d6'],
  bone: ['Bone black', '#1c1a17'], gold: ['Gold leaf', '#d4af37'], silver: ['Silver leaf', '#c8c8c0'], copperres: ['Copper green glaze', '#2f6f4e'], asphalt: ['Asphaltum', '#2a1c12']
};
const ROOMS = [
  { id: 'greathall', name: 'The Great Hall', no: 'Floor 1', sub: 'Richard Morris Hunt’s entrance hall, opened in 1902', x0: -11, x1: 11, z0: 10, z1: 28, h: 13, wall: 'wallLime', floor: 'floorStone', plain: true,
    doors: [{ side: 'N', a: -3, b: 3, h: 6.5 }, { side: 'W', a: 16, b: 22, h: 6.5 }] },
  { id: 'masters', name: 'European Paintings, 1250 to 1800', no: 'Floor 2', sub: 'Bruegel, El Greco, Caravaggio, Velázquez, David and Goya', x0: -18, x1: 18, z0: -8, z1: 9.4, h: 9, wall: 'wallMasters',
    doors: [{ side: 'S', a: -3, b: 3, h: 6.5 }, { side: 'N', a: -2, b: 2, h: 4 }, { side: 'W', a: -2.6, b: 2.6, h: 5.5 }, { side: 'E', a: -3.5, b: 3.5, h: 6.5 }] },
  { id: 'dutch', name: 'Rembrandt and Vermeer', no: 'Floor 2', sub: 'The Dutch masters', x0: -9, x1: 9, z0: -18, z1: -8.6, h: 5.5, wall: 'wallDutch',
    doors: [{ side: 'S', a: -2, b: 2, h: 4 }] },
  { id: 'modern', name: '19th-Century European Paintings', no: 'Floor 2', sub: 'Van Gogh, Monet, Degas, Cézanne and Seurat', x0: -42, x1: -18.6, z0: -10, z1: 10, h: 8, wall: 'wallModern',
    doors: [{ side: 'E', a: -2.6, b: 2.6, h: 5.5 }] },
  { id: 'american', name: 'The American Wing', no: 'Floor 2', sub: 'Washington Crossing the Delaware, the Hudson River School, Homer and Sargent', x0: 18.6, x1: 42, z0: -11, z1: 11, h: 10, wall: 'wallAmerican',
    doors: [{ side: 'W', a: -3.5, b: 3.5, h: 6.5 }] },
  { id: 'dendur', name: 'The Temple of Dendur', no: 'Floor 1', sub: 'An Egyptian temple of about 10 B.C., a gift from Egypt to the United States', x0: -40, x1: -11.6, z0: 11, z1: 27, h: 12, wall: 'wallLime', floor: 'floorStone', plain: true,
    doors: [{ side: 'E', a: 16, b: 22, h: 6.5 }] }
];

/* helpers that keep the stage lists readable */
const ground = (color, name, ev, note, pig) => ({ kind: 'ground', color, name, ev, note, pig, dur: 4 });
const draw = (style, color, name, ev, note, pig, dur) => ({ kind: 'draw', style, color, name, ev, note, pig, dur: dur || 9 });
const paint = (o, name, ev, note, pig) => Object.assign({ kind: 'paint', name, ev, note, pig }, o);
const varnish = (note) => ({ kind: 'varnish', name: 'Finished surface', ev: 'rec', note, pig: [], dur: 3 });

const WORKS = [];
const light = (o, name, ev, note, pig) => paint(Object.assign({ w: 12, len: 26, cov: 1.3, alpha: 0.9, weight: 'uniform', order: 'random', dur: 12 }, o), name, ev, note, pig);
const PRESETS = {
  rembrandt: w => [
    ground('#8a7660', 'Grey-brown ground', 'doc', 'Technical study shows Rembrandt often used a ground of quartz and clay, a cheap warm grey-brown that sets the mid-tone of the whole picture.', ['quartz', 'leadwhite']),
    draw('line', '#3a2618', 'Sketched in brown', 'rec', 'The composition is laid out with a brush in thin brown paint rather than with a careful drawing.', ['burntumber', 'cassel'], 6),
    light({ src: 'under', w: 40, len: 70, alpha: 0.85, dur: 9 }, 'Dead colouring', 'doc', 'Studio practice of the time was to lay in the darks and the big masses first in thin, dull paint, the so-called dead colouring.', ['burntumber', 'black', 'cassel']),
    light({ src: 'b2', w: 16, len: 30, dur: 13, weight: 'light' }, 'Thick lights', 'doc', 'Lights are built up thickly, sometimes with a palette knife. Visitors joked you could lift a Rembrandt portrait by the nose.', ['leadwhite', 'leadtin', 'ochre', 'chalk']),
    light({ src: 'sharp', w: 7, len: 16, alpha: 0.95, dur: 14 }, 'Glazes and heads', 'rec', 'Translucent glazes of red lake and earth colours deepen the shadows and warm the faces.', ['redlake', 'vermilion', 'ochre', 'umber']),
    light({ src: 'sharp', w: 3.5, len: 10, cov: 1, alpha: 1, weight: 'detail', dur: 10 }, 'Scratching and last accents', 'doc', 'He scratched into wet paint with the end of the brush to draw hairs and lace, then added the brightest touches.', ['leadwhite', 'leadtin', 'black']),
    varnish(w.fact)],
  vermeer: w => [
    ground('#b9a98c', 'Warm grey ground', 'doc', 'Technical study of Vermeer’s canvases shows a ground of chalk and lead white tinted with umber and black.', ['chalk', 'leadwhite', 'umber']),
    draw('line', '#4b3a2a', 'A few lines in paint', 'doc', 'Scans have revealed brushed outlines in dark paint, sometimes changed later: in The Milkmaid he painted out a clothes basket.', ['umber', 'black'], 7),
    light({ src: 'under', w: 32, len: 60, alpha: 0.85, dur: 9 }, 'Dead colouring', 'doc', 'Light and shade are first laid in with earth colours, without detail.', ['umber', 'ochre', 'black']),
    light({ src: 'b2', w: 14, len: 26, dur: 14 }, 'Ultramarine and lead-tin yellow', 'doc', 'Vermeer used costly natural ultramarine, made from lapis lazuli, even in the shadows of white walls.', ['ultramarine', 'leadtin', 'leadwhite']),
    light({ src: 'sharp', w: 6, len: 14, alpha: 0.95, dur: 13 }, 'Soft edges', 'rec', 'Contours are softened so that forms seem to dissolve in light.', ['leadwhite', 'ochre', 'redlake']),
    light({ src: 'sharp', w: 2.6, len: 5, cov: 1, alpha: 1, weight: 'detail', dur: 10 }, 'Pearls of light', 'doc', 'Tiny dots of thick paint make the bread, the brass and the pearls sparkle. Whether he used a camera obscura is still debated.', ['leadwhite', 'leadtin']),
    varnish(w.fact)],
  manet: w => [
    ground('#e2dccb', 'Pale ground', 'rec', 'Manet preferred light-coloured grounds, which keep the colours bright and the shadows thin.', ['primer']),
    draw('line', '#4a3f36', 'Placed with the brush', 'rec', 'The figures are set down directly in thin paint, with little preparatory drawing on the canvas.', ['umber', 'black'], 6),
    light({ src: 'b1', w: 40, len: 80, order: 'random', dur: 9 }, 'Broad flat masses', 'rec', 'Lights and darks go on as large, flat areas with almost no half-tones between them. Critics complained his figures looked like playing cards.', ['leadwhite', 'black', 'ochre']),
    light({ src: 'b2', w: 16, len: 36, dur: 13 }, 'Wet into wet', 'doc', 'Manet painted directly, in one go where he could. Friends who sat for him described how he scraped a day’s work down and began again rather than correcting it.', ['leadwhite', 'black', 'vermilion', 'cobalt']),
    light({ src: 'sharp', w: 8, len: 20, alpha: 0.95, dur: 14 }, 'The figures', 'rec', 'Flesh is laid in with frontal light and firm dark edges.', ['leadwhite', 'naples', 'vermilion', 'umber']),
    light({ src: 'sharp', w: 4, len: 12, cov: 1, alpha: 1, weight: 'detail', dur: 10 }, 'Blacks and accents', 'rec', 'His rich blacks, learned from Velázquez and Goya, and a few sharp touches of colour come last.', ['black', 'leadwhite', 'vermilion']),
    varnish(w.fact)],
  academic: w => [
    ground('#e6dfcc', 'Smooth pale ground', 'rec', 'A fine canvas with a smooth priming, so no brushmark need show.', ['primer']),
    draw('line', '#6a5a48', 'Careful drawing', 'doc', 'Academic training put drawing first: studies from the model, then a precise outline transferred to the canvas.', ['charcoal'], 9),
    light({ src: 'under', w: 26, len: 50, alpha: 0.85, dur: 9 }, 'Ébauche', 'doc', 'The ébauche, a thin monochrome lay-in of lights and shadows, was a standard step taught at the École des Beaux-Arts.', ['umber', 'leadwhite']),
    light({ src: 'b2', w: 12, len: 26, dur: 12 }, 'Colour', 'rec', 'Local colour is laid over the ébauche.', ['leadwhite', 'vermilion', 'cobalt', 'naples']),
    light({ src: 'sharp', w: 6, len: 14, alpha: 0.5, cov: 3, order: 'pass', soft: true, dur: 15 }, 'Blending to a finish', 'doc', 'The surface is blended with soft brushes until the strokes disappear: the licked finish, or fini, that the Salon prized.', ['leadwhite', 'vermilion', 'naples']),
    light({ src: 'sharp', w: 3, len: 9, cov: 1, alpha: 1, weight: 'detail', dur: 9 }, 'Details', 'rec', 'Final details and highlights.', ['leadwhite']),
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
  seurat: w => [
    ground('#efeadb', 'White ground', 'rec', 'A white ground keeps every dot at full strength.', ['primer']),
    draw('grid', '#6a7aa0', 'Squared up from studies', 'doc', 'Seurat planned his big pictures in drawings and oil sketches and transferred the design to the canvas with a grid.', ['cobalt'], 9),
    light({ src: 'b1', w: 22, len: 30, alpha: 0.6, dur: 9 }, 'Thin local colour', 'rec', 'A thin first layer sets the local colour of each area.', ['chrome', 'cobalt', 'vermilion']),
    light({ src: 'b2', w: 5, len: 5, cov: 1.6, alpha: 0.9, dur: 15 }, 'Dots of pure colour', 'doc', 'Small dots of unmixed colour are set side by side, following the colour theories of Chevreul and Rood. Seurat called the method divisionism.', ['chrome', 'cobalt', 'vermilion', 'emerald', 'zincwhite']),
    light({ src: 'sharp', w: 3.5, len: 3.5, cov: 1.8, alpha: 0.95, dur: 16 }, 'Finer dots', 'rec', 'A second, finer layer of dots sharpens the forms.', ['orange', 'ultramarine', 'zincwhite', 'vermilion']),
    light({ src: 'sharp', w: 2.5, len: 2.5, cov: 1, alpha: 1, weight: 'detail', dur: 9 }, 'The painted border', 'doc', 'He painted a dark border of dots around the picture so the frame would not spoil its colours.', ['ultramarine', 'vermilion']),
    varnish(w.fact)],
  bruegel: w => [
    ground('#e6dcc4', 'White chalk ground on oak', 'doc', 'Netherlandish panels were made of oak planks coated with smooth white chalk ground, then sealed with a thin, streaky tint.', ['chalk', 'leadwhite']),
    draw('line', '#5a4630', 'Underdrawing', 'doc', 'Infrared study of Bruegel’s panels shows a free underdrawing that he changed as he painted.', ['charcoal'], 8),
    light({ src: 'b1', w: 40, len: 80, order: 'y', dur: 10 }, 'Thin colour, sky to foreground', 'rec', 'The paint is thin enough for the pale ground to glow through, and the landscape is laid in from the far distance forward.', ['leadwhite', 'azurite', 'ochre', 'greenearth']),
    light({ src: 'b2', w: 14, len: 26, dur: 13 }, 'The wheat and the land', 'rec', 'Broad fields of yellow and green are worked over with quick, visible strokes.', ['leadtin', 'ochre', 'verdigris', 'umber']),
    light({ src: 'sharp', w: 5, len: 12, alpha: 0.95, dur: 13 }, 'The peasants', 'rec', 'Figures are painted over the landscape in a few plain shapes of local colour.', ['leadwhite', 'vermilion', 'azurite', 'black']),
    light({ src: 'sharp', w: 2.4, len: 6, cov: 1, alpha: 1, weight: 'detail', dur: 10 }, 'Tiny distant life', 'rec', 'Ships, bathers, a village green: the far distance is finished with the point of the brush.', ['leadwhite', 'black']),
    varnish(w.fact)],
  baroque: w => [
    ground('#6e4a34', 'Dark red-brown ground', 'doc', 'Painters around 1600 and after often worked on dark, earth-coloured grounds, which serve as the shadows and let the lights be built up over them.', ['redochre', 'umber']),
    draw('line', '#d9cdb5', 'Placed with a few light marks', 'rec', 'The figures are positioned with brief strokes of pale paint, or with lines scored into the ground, rather than a full drawing.', ['leadwhite'], 6),
    light({ src: 'under', w: 38, len: 70, alpha: 0.85, dur: 9 }, 'Shadows left to the ground', 'rec', 'Dark passages are kept thin so the ground does much of the work.', ['umber', 'black', 'redochre']),
    light({ src: 'b2', w: 16, len: 30, dur: 13, weight: 'light' }, 'Lights built up', 'rec', 'Flesh and cloth are modelled from dark to light in opaque paint.', ['leadwhite', 'ochre', 'vermilion']),
    light({ src: 'sharp', w: 7, len: 16, alpha: 0.95, dur: 14 }, 'Colour and glazes', 'rec', 'Reds and deep colours are enriched with translucent glazes.', ['redlake', 'vermilion', 'azurite', 'leadtin']),
    light({ src: 'sharp', w: 3.2, len: 9, cov: 1, alpha: 1, weight: 'detail', dur: 10 }, 'Last accents', 'rec', 'Highlights in the eyes, on lips and along edges come last.', ['leadwhite', 'black']),
    varnish(w.fact)],
  venetian: w => [
    ground('#cbb89a', 'Thin gesso on canvas', 'rec', 'Venetian painters worked on canvas with a thin ground, so the weave stays visible and catches the paint.', ['chalk', 'leadwhite']),
    draw('line', '#4a3626', 'Sketched with the brush', 'doc', 'Titian was described as blocking in his pictures with a loaded brush and then turning them to the wall for months before going on.', ['umber'], 6),
    light({ src: 'under', w: 40, len: 70, alpha: 0.85, dur: 9 }, 'A bed of colour', 'doc', 'A first layer of broad masses, in red earth, white and dark, serves as the base for everything else.', ['redochre', 'leadwhite', 'black']),
    light({ src: 'b2', w: 16, len: 34, dur: 13 }, 'Reworked again and again', 'doc', 'He revised his pictures in repeated sessions, correcting them as he went.', ['leadwhite', 'ultramarine', 'vermilion', 'ochre']),
    light({ src: 'sharp', w: 7, len: 16, alpha: 0.95, dur: 14 }, 'Glazes', 'rec', 'Translucent glazes give the colours their depth.', ['redlake', 'ultramarine', 'copperres']),
    light({ src: 'sharp', w: 3.5, len: 10, cov: 1, alpha: 1, weight: 'detail', dur: 10 }, 'Finished with the fingers', 'doc', 'A pupil recalled that in the last stages Titian painted more with his fingers than with the brush.', ['leadwhite', 'redlake']),
    varnish(w.fact)],
  david: w => [
    ground('#dcd3bf', 'Smooth pale ground', 'rec', 'A smooth, light ground suited the clean finish that academic training demanded.', ['leadwhite', 'chalk']),
    draw('line', '#5a4a3a', 'A careful drawing, squared up', 'doc', 'David prepared his compositions in drawings, studied the figures individually, and transferred the design to the canvas.', ['charcoal'], 9),
    light({ src: 'under', w: 34, len: 60, alpha: 0.85, dur: 9 }, 'Monochrome lay-in', 'rec', 'Light and shade are established first in thin brown.', ['umber', 'ochre']),
    light({ src: 'b2', w: 14, len: 26, dur: 14 }, 'Figures like sculpture', 'rec', 'Each figure is modelled firmly, with clear contours, as if carved in relief.', ['leadwhite', 'ochre', 'vermilion', 'umber']),
    light({ src: 'sharp', w: 6, len: 14, alpha: 0.95, dur: 13 }, 'Cool, clear colour', 'rec', 'Draperies are painted in plain, saturated colours against the grey stone.', ['vermilion', 'ultramarine', 'leadwhite']),
    light({ src: 'sharp', w: 2.6, len: 7, cov: 1, alpha: 1, weight: 'detail', dur: 10 }, 'A polished finish', 'rec', 'Brushmarks are blended away until the surface is smooth.', ['leadwhite', 'black']),
    varnish(w.fact)],
  hudson: w => [
    ground('#e4dccb', 'Pale ground', 'rec', 'A light ground keeps the sky and distance luminous.', ['leadwhite', 'chalk']),
    draw('line', '#6a5a46', 'From sketches made outdoors', 'doc', 'These painters travelled, filled sketchbooks and made oil studies on the spot, then composed the big canvas in the studio, sometimes months or years later.', ['charcoal', 'umber'], 8),
    light({ src: 'b1', w: 40, len: 80, order: 'y', dur: 10 }, 'Sky and far distance', 'rec', 'The sky and the farthest mountains are painted first, thin and pale.', ['leadwhite', 'cobalt', 'naples']),
    light({ src: 'b2', w: 16, len: 30, order: 'y', dur: 13 }, 'Middle ground', 'rec', 'Hills, water and forest follow, each layer a little stronger and warmer than the one behind it.', ['ochre', 'viridian', 'umber', 'leadwhite']),
    light({ src: 'sharp', w: 6, len: 13, alpha: 0.95, dur: 14 }, 'The foreground', 'rec', 'Rocks, trees and plants at the front are painted in the sharpest detail.', ['sienna', 'chromegreen', 'umber', 'leadwhite']),
    light({ src: 'sharp', w: 2.4, len: 6, cov: 1, alpha: 1, weight: 'detail', dur: 10 }, 'Leaf by leaf', 'rec', 'Final touches pick out leaves, figures and points of light.', ['leadwhite', 'vermilion', 'chrome']),
    varnish(w.fact)],
  homer: w => [
    ground('#e2dccd', 'Pale ground', 'rec', 'A light commercial priming.', ['primer']),
    draw('line', '#55606a', 'From watercolours and sketches', 'doc', 'Homer worked up his sea pictures from watercolours and drawings made on the spot, in the Bahamas and on the coast of Maine.', ['charcoal'], 6),
    light({ src: 'b1', w: 40, len: 80, dur: 9 }, 'Sea and sky', 'rec', 'The big shapes of water and sky are laid in broadly.', ['leadwhite', 'prussian', 'viridian', 'black']),
    light({ src: 'b2', w: 16, len: 34, dur: 13 }, 'The weight of the water', 'rec', 'Waves are built with long, loaded strokes that follow their movement.', ['viridian', 'cobalt', 'leadwhite', 'umber']),
    light({ src: 'sharp', w: 7, len: 18, alpha: 0.95, dur: 13 }, 'Rocks, boat and figure', 'rec', 'The solid forms are set against the moving water.', ['umber', 'sienna', 'black', 'leadwhite']),
    light({ src: 'sharp', w: 3.2, len: 10, cov: 1, alpha: 1, weight: 'detail', dur: 10 }, 'Foam and spray', 'doc', 'Homer kept revising after his pictures were shown; both of these were reworked years later.', ['leadwhite']),
    varnish(w.fact)],
  sargent: w => [
    ground('#cfc8ba', 'Grey ground', 'rec', 'A mid-toned grey priming, against which both lights and darks can be judged at once.', ['leadwhite', 'black']),
    draw('line', '#3a342e', 'Placed directly with the brush', 'doc', 'Sargent was taught by Carolus-Duran to paint directly, without a careful drawing, finding the big shapes first.', ['umber', 'black'], 6),
    light({ src: 'b1', w: 40, len: 80, dur: 9 }, 'The main masses', 'rec', 'Background, dress and flesh go in as three or four broad tones.', ['umber', 'black', 'leadwhite']),
    light({ src: 'b2', w: 16, len: 36, dur: 13 }, 'Wet into wet', 'doc', 'Sitters recalled him walking back and forth, placing a stroke, and scraping down whatever did not satisfy him to begin again.', ['leadwhite', 'ochre', 'vermilion', 'black']),
    light({ src: 'sharp', w: 7, len: 18, alpha: 0.95, dur: 14 }, 'The head and hands', 'rec', 'Features are stated in a few exact strokes.', ['leadwhite', 'redlake', 'viridian', 'umber']),
    light({ src: 'sharp', w: 3.5, len: 12, cov: 1, alpha: 1, weight: 'detail', dur: 10 }, 'Highlights', 'rec', 'Single touches of light on jewels, satin and skin.', ['leadwhite']),
    varnish(w.fact)],
  klimt: w => [
    ground('#ece6d8', 'White ground', 'rec', 'A bright white priming.', ['primer', 'zincwhite']),
    draw('line', '#6a6a7a', 'From many drawings', 'doc', 'Klimt made many pencil studies of a sitter’s pose before he began to paint.', ['charcoal'], 7),
    light({ src: 'b1', w: 36, len: 60, dur: 9 }, 'Flat fields of colour', 'rec', 'Background and floor are treated as flat decorative areas.', ['zincwhite', 'cobaltviolet', 'geranium', 'viridian']),
    light({ src: 'b2', w: 13, len: 22, dur: 13, hatchy: true }, 'Pattern', 'rec', 'Flowers and ornament are dabbed in over the flat colour.', ['geranium', 'emerald', 'chrome', 'cobalt']),
    light({ src: 'sharp', w: 6, len: 13, alpha: 0.95, dur: 13 }, 'The face', 'rec', 'Only the face and hands are modelled naturalistically.', ['leadwhite', 'vermilion', 'ochre']),
    light({ src: 'sharp', w: 3, len: 8, cov: 1, alpha: 1, weight: 'detail', dur: 9 }, 'Last touches', 'rec', 'Accents on the dress and flowers.', ['leadwhite', 'geranium']),
    varnish(w.fact)]
};
const X = (id, room, preset, h, artist, title, orig, date, medium, fact, o) => Object.assign({ id, room, preset, h: h / 100, artist, title, orig, date, medium, fact }, o || {});
const F = { featured: true };
const EXTRA = [
  X('harvesters', 'masters', 'bruegel', 119.0, 'Pieter Bruegel the Elder', 'The Harvesters', 'The Harvesters', '1565', 'Oil on wood', 'One of a series of the seasons painted for an Antwerp merchant; this is late summer.', F),
  X('view-of-toledo', 'masters', 'baroque', 121.3, 'El Greco', 'View of Toledo', 'View of Toledo', 'about 1599 to 1600', 'Oil on canvas', 'One of the first pure landscapes in Spanish painting; the buildings are rearranged to suit the picture.', F),
  X('musicians', 'masters', 'baroque', 92.1, 'Caravaggio', 'The Musicians', 'The Musicians', '1597', 'Oil on canvas', 'Painted for Cardinal del Monte; the player second from the right is thought to be a self-portrait.'),
  X('fortune-teller', 'masters', 'baroque', 101.9, 'Georges de La Tour', 'The Fortune-Teller', 'The Fortune-Teller', 'probably 1630s', 'Oil on canvas', 'While the old woman tells his fortune, her companions pick the young man’s pockets.', F),
  X('venus-adonis', 'masters', 'venetian', 106.7, 'Titian', 'Venus and Adonis', 'Venus and Adonis', '1550s', 'Oil on canvas', 'Venus tries to hold back her lover from the hunt that will kill him.'),
  X('juan-de-pareja', 'masters', 'baroque', 81.3, 'Diego Velázquez', 'Juan de Pareja', 'Juan de Pareja', '1650', 'Oil on canvas', 'Painted in Rome. Pareja was enslaved in Velázquez’s workshop; Velázquez freed him soon after, and he became a painter himself.', F),
  X('death-of-socrates', 'masters', 'david', 129.5, 'Jacques-Louis David', 'The Death of Socrates', 'The Death of Socrates', '1787', 'Oil on canvas', 'Condemned by Athens, the philosopher reaches for the cup of hemlock while still teaching.', F),
  X('red-boy', 'masters', 'baroque', 127.0, 'Francisco de Goya', 'Manuel Osorio Manrique de Zuñiga', 'Manuel Osorio Manrique de Zuñiga', '1787 to 1788', 'Oil on canvas', 'A count’s small son with his pet magpie, a cage of finches, and three watching cats.'),
  X('turner-venice', 'masters', 'hudson', 91.4, 'J. M. W. Turner', 'Venice, from the Porch of Madonna della Salute', 'Venice, from the Porch of Madonna della Salute', 'about 1835', 'Oil on canvas', 'Shown at the Royal Academy in 1835, after his second visit to Venice.'),
  X('aristotle-homer', 'dutch', 'rembrandt', 143.5, 'Rembrandt van Rijn', 'Aristotle with a Bust of Homer', 'Aristotle with a Bust of Homer', '1653', 'Oil on canvas', 'Painted for a Sicilian nobleman, Don Antonio Ruffo. The Met bought it in 1961 for a record price.', F),
  X('rembrandt-self', 'dutch', 'rembrandt', 80.3, 'Rembrandt van Rijn', 'Self-Portrait', 'Self-Portrait', '1660', 'Oil on canvas', 'Rembrandt at fifty-four, a few years after his bankruptcy.'),
  X('water-pitcher', 'dutch', 'vermeer', 45.7, 'Johannes Vermeer', 'Young Woman with a Water Pitcher', 'Young Woman with a Water Pitcher', 'about 1662', 'Oil on canvas', 'The first Vermeer to enter an American collection, given to the Met in 1889.', F),
  X('woman-lute', 'dutch', 'vermeer', 51.4, 'Johannes Vermeer', 'Young Woman with a Lute', 'Young Woman with a Lute', 'about 1662 to 1663', 'Oil on canvas', 'She tunes her lute and looks out of the window, as if waiting for someone.'),
  X('study-young-woman', 'dutch', 'vermeer', 44.5, 'Johannes Vermeer', 'Study of a Young Woman', 'Study of a Young Woman', 'about 1665 to 1667', 'Oil on canvas', 'A “tronie”: a study of a face and costume, not a commissioned portrait.'),
  X('wheat-field-cypresses', 'modern', 'vangogh', 73.2, 'Vincent van Gogh', 'Wheat Field with Cypresses', 'Wheat Field with Cypresses', '1889', 'Oil on canvas', 'Painted at the asylum of Saint-Rémy. Van Gogh counted it among his best summer landscapes.', F),
  X('straw-hat', 'modern', 'vangogh', 40.6, 'Vincent van Gogh', 'Self-Portrait with a Straw Hat', 'Self-Portrait with a Straw Hat', '1887', 'Oil on canvas', 'Painted in Paris on the back of an earlier study of a peasant peeling potatoes.'),
  X('irises', 'modern', 'vangogh', 73.7, 'Vincent van Gogh', 'Irises', 'Irises', '1890', 'Oil on canvas', 'One of four flower still lifes painted in his last week at Saint-Rémy. The background was once pink.'),
  X('cypresses', 'modern', 'vangogh', 93.4, 'Vincent van Gogh', 'Cypresses', 'Cypresses', '1889', 'Oil on canvas', 'Painted in June 1889, soon after he arrived at the asylum. He compared the cypress to an Egyptian obelisk.'),
  X('mont-sainte-victoire', 'modern', 'cezanne', 65.4, 'Paul Cézanne', 'Mont Sainte-Victoire and the Viaduct of the Arc River Valley', 'Mont Sainte-Victoire and the Viaduct of the Arc River Valley', '1882 to 1885', 'Oil on canvas', 'The mountain near Aix that Cézanne painted again and again, seen from his sister’s property.', F),
  X('girls-piano', 'modern', 'renoir', 111.8, 'Pierre-Auguste Renoir', 'Two Young Girls at the Piano', 'Two Young Girls at the Piano', '1892', 'Oil on canvas', 'Renoir painted several versions when the French state asked him for a picture for its museum of living artists.'),
  X('tuileries', 'modern', 'renoir', 73.3, 'Camille Pissarro', 'The Garden of the Tuileries on a Winter Afternoon', 'The Garden of the Tuileries on a Winter Afternoon', '1899', 'Oil on canvas', 'Painted from the window of an apartment Pissarro rented on the rue de Rivoli in Paris.'),
  X('dance-class', 'modern', 'degas', 83.5, 'Edgar Degas', 'The Dance Class', 'The Dance Class', '1874', 'Oil on canvas', 'The teacher is the famous ballet master Jules Perrot. The room is imaginary.', F),
  X('charpentier', 'modern', 'renoir', 153.7, 'Pierre-Auguste Renoir', 'Madame Georges Charpentier and Her Children', 'Madame Georges Charpentier and Her Children', '1878', 'Oil on canvas', 'A success at the Salon of 1879. The child beside the dog is her son Paul, dressed like his sister.'),
  X('card-players', 'modern', 'cezanne', 65.4, 'Paul Cézanne', 'The Card Players', 'The Card Players', '1890 to 1892', 'Oil on canvas', 'One of five versions. The players were workers on the family estate near Aix.'),
  X('circus-sideshow', 'modern', 'seurat', 99.7, 'Georges Seurat', 'Circus Sideshow', 'Circus Sideshow', '1887 to 1888', 'Oil on canvas', 'His first night scene: a free show on the street, lit by gas, to draw the crowd inside.'),
  X('boating', 'modern', 'manet', 97.2, 'Édouard Manet', 'Boating', 'Boating', '1874', 'Oil on canvas', 'Painted at Argenteuil in the summer Manet spent working beside Monet.'),
  X('horse-fair', 'modern', 'academic', 244.5, 'Rosa Bonheur', 'The Horse Fair', 'The Horse Fair', '1852 to 1855', 'Oil on canvas', 'The horse market of Paris. To sketch there undisturbed, Bonheur obtained police permission to dress as a man.', F),
  X('joan-of-arc', 'modern', 'academic', 254.0, 'Jules Bastien-Lepage', 'Joan of Arc', 'Joan of Arc', '1879', 'Oil on canvas', 'Joan hears her voices in her parents’ garden; the saints float behind her.'),
  X('mada-primavesi', 'modern', 'klimt', 149.9, 'Gustav Klimt', 'Mäda Primavesi', 'Mäda Primavesi', '1912 to 1913', 'Oil on canvas', 'The nine-year-old daughter of a banker who supported the Vienna Workshops.'),
  X('washington-delaware', 'american', 'academic', 378.5, 'Emanuel Leutze', 'Washington Crossing the Delaware', 'Washington Crossing the Delaware', '1851', 'Oil on canvas', 'Christmas night, 1776. Painted in Düsseldorf, Germany, seventy-five years after the event.', F),
  X('heart-of-the-andes', 'american', 'hudson', 168.0, 'Frederic Edwin Church', 'Heart of the Andes', 'Heart of the Andes', '1859', 'Oil on canvas', 'Shown alone in a darkened room in New York in 1859; thousands paid to see it.', F),
  X('oxbow', 'american', 'hudson', 130.8, 'Thomas Cole', 'The Oxbow', 'The Oxbow', '1836', 'Oil on canvas', 'A bend in the Connecticut River after a storm. Cole painted himself, tiny, at his easel.', F),
  X('rocky-mountains', 'american', 'hudson', 186.7, 'Albert Bierstadt', 'The Rocky Mountains, Lander’s Peak', 'The Rocky Mountains, Lander’s Peak', '1863', 'Oil on canvas', 'Based on sketches from an 1859 government survey expedition to the West.'),
  X('fur-traders', 'american', 'hudson', 73.7, 'George Caleb Bingham', 'Fur Traders Descending the Missouri', 'Fur Traders Descending the Missouri', '1845', 'Oil on canvas', 'A trader, his son and a tethered bear cub glide downriver at dawn.'),
  X('gulf-stream', 'american', 'homer', 71.4, 'Winslow Homer', 'The Gulf Stream', 'The Gulf Stream', '1899', 'Oil on canvas', 'A man alone on a dismasted boat, among sharks, with a waterspout behind him.', F),
  X('northeaster', 'american', 'homer', 87.6, 'Winslow Homer', 'Northeaster', 'Northeaster', '1895', 'Oil on canvas', 'A storm sea on the coast at Prouts Neck, Maine, where Homer lived.'),
  X('madame-x', 'american', 'sargent', 208.6, 'John Singer Sargent', 'Madame X (Madame Pierre Gautreau)', 'Madame X (Madame Pierre Gautreau)', '1883 to 1884', 'Oil on canvas', 'The scandal of the 1884 Paris Salon. Sargent sold it to the Met in 1916 and called it the best thing he had done.', F),
  X('george-washington', 'american', 'sargent', 76.8, 'Gilbert Stuart', 'George Washington', 'George Washington', 'begun 1795', 'Oil on canvas', 'Painted from life in Philadelphia; Stuart made many replicas of his Washington portraits.'),
];
const UNDER = { rembrandt: ['#1e140c', '#c9a26a'], vermeer: ['#2a2620', '#e2d6b6'], manet: ['#2a2622', '#e6dfcc'], academic: ['#4a3f34', '#e8dfca'], monet: ['#3a4a6a', '#eee9da'], renoir: ['#3c3a5a', '#efe8da'],
  degas: ['#2e2a24', '#ddd4be'], cezanne: ['#2f3f5f', '#e6dfcc'], vangogh: ['#1f2f5a', '#e6dcc0'], seurat: ['#3a3f6a', '#f0ead8'], bruegel: ['#4a3c28', '#e8dcc0'], baroque: ['#1a100a', '#c9a070'],
  venetian: ['#2a1a12', '#d0b890'], david: ['#3a3028', '#e0d6c0'], hudson: ['#3a3a2c', '#e6dcc4'], homer: ['#1c2a34', '#dcd8cc'], sargent: ['#1c1814', '#d8cfc0'], klimt: ['#4a3a5a', '#f0eadc'] };
const HATCH = { monet: 0.5, vangogh: 0.9, cezanne: -0.79, renoir: 0.3, rembrandt: -0.5, hudson: 0.2, homer: 0.3 };
EXTRA.forEach(w => { if (typeof SIZES !== 'undefined' && !SIZES[w.id]) return;
  w.support = w.medium.includes('wood') ? '#b08a5a' : '#cdbb93'; w.under = UNDER[w.preset]; w.hatch = HATCH[w.preset] || -0.6; w.stages = PRESETS[w.preset](w); WORKS.push(w); });
if (typeof SIZES !== 'undefined') WORKS.forEach(w => { w.w = w.h * SIZES[w.id]; });

/* where everything hangs: wall, the stretch of wall to use, and the order along it */
const HANG = [
  { room: 'masters', side: 'N', a0: -17, a1: -3, ids: ['harvesters', 'view-of-toledo'] },
  { room: 'masters', side: 'N', a0: 3, a1: 17, ids: ['musicians', 'fortune-teller'] },
  { room: 'masters', side: 'S', a0: -17, a1: -4, ids: ['juan-de-pareja', 'venus-adonis'] },
  { room: 'masters', side: 'S', a0: 4, a1: 17, ids: ['death-of-socrates', 'red-boy'] },
  { room: 'masters', side: 'W', a0: -7.4, a1: -3.2, ids: ['turner-venice'] },
  { room: 'dutch', side: 'N', a0: -8, a1: 8, ids: ['rembrandt-self', 'aristotle-homer', 'study-young-woman'] },
  { room: 'dutch', side: 'W', a0: -17.4, a1: -9.4, ids: ['water-pitcher'] },
  { room: 'dutch', side: 'E', a0: -17.4, a1: -9.4, ids: ['woman-lute'] },
  { room: 'modern', side: 'W', a0: -9, a1: 9, ids: ['horse-fair'] },
  { room: 'modern', side: 'N', a0: -41, a1: -19.6, ids: ['tuileries', 'mont-sainte-victoire', 'wheat-field-cypresses', 'cypresses', 'straw-hat', 'irises'] },
  { room: 'modern', side: 'S', a0: -41, a1: -19.6, ids: ['joan-of-arc', 'charpentier', 'dance-class', 'girls-piano', 'card-players', 'circus-sideshow'] },
  { room: 'modern', side: 'E', a0: -9.4, a1: -3.2, ids: ['boating'] },
  { room: 'modern', side: 'E', a0: 3.2, a1: 9.4, ids: ['mada-primavesi'] },
  { room: 'american', side: 'E', a0: -10, a1: 10, ids: ['washington-delaware'] },
  { room: 'american', side: 'N', a0: 19.6, a1: 41, ids: ['fur-traders', 'heart-of-the-andes', 'oxbow'] },
  { room: 'american', side: 'S', a0: 19.6, a1: 41, ids: ['northeaster', 'rocky-mountains', 'gulf-stream'] },
  { room: 'american', side: 'W', a0: -10.4, a1: -4.2, ids: ['madame-x'] },
  { room: 'american', side: 'W', a0: 4.2, a1: 10.4, ids: ['george-washington'] }
];

/* Inside the painting: hz is where the horizon sits (0 top .. 1 bottom), fov the picture's vertical angle of view, eye the painter's eye height.
   See the note in the Orsay's works.js for flow, water, twinkle and dapple. */
const SCENE = {
  'washington-delaware': { hz: 0.42, fov: 45, far: 150, flow: [0.0012, 0.003, 0, 0.36], water: [0.62, 1, 0.003] },
  'heart-of-the-andes': { hz: 0.4, fov: 45, far: 200, flow: [0.001, 0.002, 0, 0.3] },
  'oxbow': { hz: 0.42, fov: 45, far: 200, flow: [0.0014, 0.003, 0, 0.4] },
  'rocky-mountains': { hz: 0.52, fov: 45, far: 200, flow: [0.001, 0.002, 0, 0.3] },
  'fur-traders': { flow: [0.0008, 0.002, 0, 0.5], water: [0.62, 1, 0.002] },
  'gulf-stream': { flow: [0.0014, 0.004, 0, 0.3], water: [0.3, 1, 0.004] },
  'northeaster': { flow: [0.0014, 0.004, 0, 0.3], water: [0.3, 1, 0.005] },
  'madame-x': { hz: 0.3, fov: 40 },
  'harvesters': { hz: 0.3, fov: 45, far: 200, flow: [0.001, 0.002, 0, 0.25] },
  'view-of-toledo': { hz: 0.3, fov: 45, far: 200, flow: [0.0018, 0.005, 0, 0.32] },
  'death-of-socrates': { hz: 0.42, fov: 42 },
  'musicians': { flow: [0.0006, 0.0015, 0, 1] },
  'fortune-teller': { flow: [0.0006, 0.0015, 0, 1] },
  'juan-de-pareja': { flow: [0.0005, 0.0012, 0, 1] },
  'turner-venice': { hz: 0.62, fov: 45, far: 150, flow: [0.0012, 0.003, 0, 0.6], water: [0.66, 1, 0.003] },
  'aristotle-homer': { flow: [0.0005, 0.0012, 0, 1] },
  'water-pitcher': { hz: 0.36, fov: 40 },
  'woman-lute': { hz: 0.4, fov: 40 },
  'wheat-field-cypresses': { hz: 0.55, fov: 45, far: 150, flow: [0.002, 0.006, 0, 0.5], dapple: [0.6, 1, 0.04, 5] },
  'irises': { flow: [0.001, 0.003, 0, 1] },
  'cypresses': { flow: [0.002, 0.006, 0, 1] },
  'mont-sainte-victoire': { hz: 0.42, fov: 45, far: 200, flow: [0.0008, 0.002, 0, 0.3] },
  'tuileries': { hz: 0.45, fov: 45, far: 150, flow: [0.0012, 0.003, 0, 0.4] },
  'girls-piano': { hz: 0.3, fov: 40 },
  'dance-class': { hz: 0.38, fov: 42 },
  'charpentier': { hz: 0.3, fov: 40 },
  'card-players': { hz: 0.36, fov: 40 },
  'circus-sideshow': { twinkle: [0, 0.3, 0.5] },
  'boating': { flow: [0.001, 0.003, 0, 1], water: [0, 0.6, 0.003] },
  'horse-fair': { hz: 0.5, fov: 45, far: 120, flow: [0.001, 0.003, 0, 0.36] },
  'joan-of-arc': { hz: 0.3, fov: 42, dapple: [0, 0.7, 0.05, 6] },
  'mada-primavesi': { hz: 0.42, fov: 40 }
};
