/* Rijksmuseum: works, rooms and the staged painting method for each canvas.
   ev: 'doc' = the step is described by the artist, by people who watched them work, or by technical study of this picture; 'rec' = reconstructed from the picture and from study of similar works. */
const PIG = {
  leadwhite: ['Lead white', '#efe9da'], chalk: ['Chalk', '#e9e4d6'], leadtin: ['Lead-tin yellow', '#e8cf63'], ochre: ['Yellow ochre', '#c19337'],
  redochre: ['Red ochre', '#9a3f27'], umber: ['Raw umber', '#5b4630'], burntumber: ['Burnt umber', '#4a2c1c'], vermilion: ['Vermilion', '#c4382a'],
  redlake: ['Red lake', '#8b1e33'], ultramarine: ['Natural ultramarine', '#2b4aa0'], azurite: ['Azurite', '#3b6aa6'], smalt: ['Smalt', '#55679c'],
  indigo: ['Indigo', '#283453'], verdigris: ['Verdigris', '#3f8a6d'], greenearth: ['Green earth', '#6f7d58'], black: ['Bone black', '#1c1a17'],
  charcoal: ['Charcoal black', '#2e2b27'], cassel: ['Cassel earth', '#3a2a1d'], yellowlake: ['Yellow lake', '#b8952a'], quartz: ['Quartz-clay ground', '#8e7a62']
};
const ROOMS = [
  { id: 'eregalerij', name: 'Gallery of Honour', no: 'Floor 2', sub: 'Hals, Rembrandt and the Dutch Golden Age', x0: -30, x1: 30, z0: -9, z1: 9, h: 13, wall: 'wallGraphite', floor: 'floorStone', plain: true, gal: true,
    doors: [{ side: 'N', a: -2, b: 2, h: 4 }, { side: 'S', a: -2, b: 2, h: 4 }, { side: 'E', a: -3.5, b: 3.5, h: 6.5 }] },
  { id: 'nachtwacht', name: 'The Night Watch Gallery', no: 'Floor 2', sub: 'Rembrandt’s great militia company, and a banquet for the peace', x0: 30.6, x1: 48, z0: -11, z1: 11, h: 10, wall: 'wallGraphite', floor: 'floorStone', plain: true,
    doors: [{ side: 'W', a: -3.5, b: 3.5, h: 6.5 }] },
  { id: 'vermeer', name: 'Vermeer and the Delft Interior', no: 'Floor 2', sub: 'Vermeer, De Hooch, Ter Borch, Dou and Leyster', x0: -9, x1: 9, z0: -19, z1: -9.6, h: 5.5, wall: 'wallVermeer',
    doors: [{ side: 'S', a: -2, b: 2, h: 4 }] },
  { id: 'gouden', name: 'Life in the Golden Age', no: 'Floor 2', sub: 'Winter, feasts, still lifes and a church', x0: -11, x1: 11, z0: 9.6, z1: 21, h: 5.5, wall: 'wallOlive',
    doors: [{ side: 'N', a: -2, b: 2, h: 4 }] }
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
  hals: w => [
    ground('#c9bfa9', 'Light grey ground', 'doc', 'Hals worked on light grey or buff grounds. Technical study has found almost no underdrawing beneath his figures.', ['leadwhite', 'chalk', 'black']),
    light({ src: 'b1', w: 34, len: 70, order: 'random', dur: 9 }, 'Laid straight in', 'doc', 'He placed the figures directly in paint, without a careful drawing first.', ['umber', 'black', 'leadwhite']),
    light({ src: 'b2', w: 18, len: 40, dur: 13 }, 'Quick, open strokes', 'doc', 'Each stroke stays visible and separate. People at the time already marvelled at the speed and boldness of his brush.', ['leadwhite', 'ochre', 'vermilion', 'black']),
    light({ src: 'sharp', w: 8, len: 22, alpha: 0.95, dur: 13 }, 'Faces and hands', 'rec', 'Flesh is modelled in a few loaded strokes, with cool greys in the half-tones.', ['leadwhite', 'vermilion', 'ochre', 'black']),
    light({ src: 'sharp', w: 4, len: 14, cov: 1, alpha: 1, weight: 'detail', dur: 9 }, 'Zigzags of light', 'rec', 'Collars, cuffs and the glint in an eye are flicked on last, sometimes in a single movement.', ['leadwhite', 'black']),
    varnish(w.fact)],
  militia: w => [
    ground('#a89882', 'Double ground', 'rec', 'Large canvases were sewn from several strips and given a two-layer ground, red-brown then grey.', ['redochre', 'leadwhite', 'black']),
    draw('line', '#3a2a1e', 'Planning the crowd', 'rec', 'Every member who paid had to be visible, so the faces are placed first, then the figures arranged around them.', ['umber', 'black'], 8),
    light({ src: 'under', w: 40, len: 70, alpha: 0.85, dur: 9 }, 'Laying in', 'rec', 'Backgrounds and dark costume are blocked in broadly.', ['umber', 'black', 'greenearth']),
    light({ src: 'b2', w: 16, len: 32, dur: 14 }, 'One sitter at a time', 'doc', 'Militia members paid according to their prominence and usually came to the studio one by one to be painted.', ['leadwhite', 'vermilion', 'ochre', 'black']),
    light({ src: 'sharp', w: 7, len: 18, alpha: 0.95, dur: 13 }, 'Silks, sashes and weapons', 'rec', 'Expensive costume and the company’s banner and arms are painted with care: they showed rank.', ['leadwhite', 'vermilion', 'leadtin', 'azurite']),
    light({ src: 'sharp', w: 3.5, len: 10, cov: 1, alpha: 1, weight: 'detail', dur: 10 }, 'Highlights', 'rec', 'Glints on helmets, glasses and lace come last.', ['leadwhite', 'leadtin']),
    varnish(w.fact)],
  vermeer: w => [
    ground('#b9a98c', 'Warm grey ground', 'doc', 'Technical study of Vermeer’s canvases shows a ground of chalk and lead white tinted with umber and black.', ['chalk', 'leadwhite', 'umber']),
    draw('line', '#4b3a2a', 'A few lines in paint', 'doc', 'Scans have revealed brushed outlines in dark paint, sometimes changed later: in The Milkmaid he painted out a clothes basket.', ['umber', 'black'], 7),
    light({ src: 'under', w: 32, len: 60, alpha: 0.85, dur: 9 }, 'Dead colouring', 'doc', 'Light and shade are first laid in with earth colours, without detail.', ['umber', 'ochre', 'black']),
    light({ src: 'b2', w: 14, len: 26, dur: 14 }, 'Ultramarine and lead-tin yellow', 'doc', 'Vermeer used costly natural ultramarine, made from lapis lazuli, even in the shadows of white walls.', ['ultramarine', 'leadtin', 'leadwhite']),
    light({ src: 'sharp', w: 6, len: 14, alpha: 0.95, dur: 13 }, 'Soft edges', 'rec', 'Contours are softened so that forms seem to dissolve in light.', ['leadwhite', 'ochre', 'redlake']),
    light({ src: 'sharp', w: 2.6, len: 5, cov: 1, alpha: 1, weight: 'detail', dur: 10 }, 'Pearls of light', 'doc', 'Tiny dots of thick paint make the bread, the brass and the pearls sparkle. Whether he used a camera obscura is still debated.', ['leadwhite', 'leadtin']),
    varnish(w.fact)],
  fijn: w => [
    ground('#d3c7ad', 'Smooth pale ground', 'rec', 'Fine painters used smooth panels or tightly woven canvas with a pale ground, so no texture would interfere with detail.', ['chalk', 'leadwhite']),
    draw('line', '#4a3a2c', 'Exact drawing', 'rec', 'The room, its floor tiles and the figures are drawn precisely, often with perspective lines.', ['umber', 'charcoal'], 8),
    light({ src: 'under', w: 30, len: 56, alpha: 0.85, dur: 9 }, 'Lay-in', 'rec', 'Light and dark are established in thin layers.', ['umber', 'black', 'ochre']),
    light({ src: 'b2', w: 12, len: 22, dur: 14 }, 'Satin, brass and skin', 'doc', 'Painters such as Dou and Ter Borch were prized for rendering materials. Dou was said to use a magnifying glass and very fine brushes.', ['leadwhite', 'vermilion', 'leadtin', 'ultramarine']),
    light({ src: 'sharp', w: 5, len: 11, alpha: 0.95, dur: 13 }, 'Faces and hands', 'rec', 'The figures are finished with tiny, blended strokes.', ['leadwhite', 'vermilion', 'ochre']),
    light({ src: 'sharp', w: 2.4, len: 6, cov: 1, alpha: 1, weight: 'detail', dur: 10 }, 'Highlights', 'rec', 'Last reflections on metal, glass and silk.', ['leadwhite', 'leadtin']),
    varnish(w.fact)],
  steen: w => [
    ground('#cbbd9f', 'Pale ground', 'rec', 'A light ground keeps the many colours of the crowd bright.', ['chalk', 'leadwhite', 'ochre']),
    draw('line', '#4a3828', 'Staging the scene', 'rec', 'Steen arranged his rooms like a stage, with a crowd of figures each doing something.', ['umber'], 7),
    light({ src: 'under', w: 30, len: 56, alpha: 0.85, dur: 9 }, 'Lay-in', 'rec', 'The room and the big shapes are blocked in.', ['umber', 'black', 'ochre']),
    light({ src: 'b2', w: 14, len: 28, dur: 14 }, 'Colour and costume', 'rec', 'Bright reds, yellows and blues pick out the main characters.', ['vermilion', 'leadtin', 'azurite', 'leadwhite']),
    light({ src: 'sharp', w: 6, len: 14, alpha: 0.95, dur: 13 }, 'Faces', 'doc', 'Steen often used his own family as models, and painted himself into the scene laughing.', ['leadwhite', 'vermilion', 'ochre']),
    light({ src: 'sharp', w: 3, len: 8, cov: 1, alpha: 1, weight: 'detail', dur: 10 }, 'The little details', 'rec', 'Dropped shells, pipes, cards and broken things that carry the moral.', ['leadwhite', 'black', 'leadtin']),
    varnish(w.fact)],
  landscape: w => [
    ground('#cdbf9f', 'Light ground', 'rec', 'A light ground shines through the thin sky and water.', ['chalk', 'leadwhite']),
    draw('line', '#5a4834', 'The horizon', 'rec', 'The horizon is set low, leaving most of the picture to the sky.', ['umber'], 6),
    light({ src: 'b1', w: 40, len: 80, order: 'y', dur: 10 }, 'Sky first', 'rec', 'The sky is painted from the top down while wet, with clouds worked into it.', ['leadwhite', 'smalt', 'azurite', 'ochre']),
    light({ src: 'b2', w: 16, len: 30, order: 'y', dur: 13 }, 'Land and water', 'rec', 'Land, ice or sea follow in close, earthy tones.', ['umber', 'ochre', 'greenearth', 'leadwhite']),
    light({ src: 'sharp', w: 5, len: 12, alpha: 0.95, dur: 13 }, 'Figures, boats and buildings', 'doc', 'Avercamp drew skaters from life and reused the drawings. Ruisdael and Van de Velde studied clouds and ships closely.', ['vermilion', 'black', 'leadwhite']),
    light({ src: 'sharp', w: 2.4, len: 6, cov: 1, alpha: 1, weight: 'detail', dur: 9 }, 'Light on the water', 'rec', 'Last touches of light on ripples, sails and ice.', ['leadwhite']),
    varnish(w.fact)],
  stilllife: w => [
    ground('#b6a588', 'Warm ground', 'rec', 'A warm, neutral ground suits the restrained palette of these breakfast pieces.', ['chalk', 'ochre', 'umber']),
    draw('line', '#3e3024', 'Arranging the table', 'rec', 'Objects are set out on a diagonal so they overlap and lead the eye.', ['umber'], 6),
    light({ src: 'under', w: 30, len: 56, alpha: 0.85, dur: 9 }, 'Near-monochrome lay-in', 'doc', 'Claesz and Heda worked in a narrow range of greys, browns and greens, known as the tonal style.', ['umber', 'black', 'greenearth']),
    light({ src: 'b2', w: 12, len: 22, dur: 14 }, 'Pewter, glass and cloth', 'rec', 'Each material is given its own surface: soft cloth, dull pewter, clear glass.', ['leadwhite', 'black', 'ochre']),
    light({ src: 'sharp', w: 5, len: 10, alpha: 0.95, dur: 13 }, 'Reflections', 'doc', 'Look closely and you can find the window, and sometimes the painter, reflected in the metal.', ['leadwhite', 'leadtin', 'yellowlake']),
    light({ src: 'sharp', w: 2.2, len: 5, cov: 1, alpha: 1, weight: 'detail', dur: 10 }, 'Highlights', 'rec', 'Final glints on rims and crumbs.', ['leadwhite']),
    varnish(w.fact)],
  saenredam: w => [
    ground('#e2d8c2', 'Pale ground', 'rec', 'A pale panel ground for the whitewashed church.', ['chalk', 'leadwhite']),
    draw('line', '#6a5a46', 'Measured construction drawing', 'doc', 'Saenredam drew the church on the spot, measured it, and made an exact construction drawing that he transferred to the panel, sometimes years later.', ['charcoal', 'umber'], 12),
    light({ src: 'b1', w: 40, len: 80, order: 'y', dur: 10 }, 'White walls', 'rec', 'Large flat areas of warm white and pale grey.', ['leadwhite', 'chalk', 'ochre']),
    light({ src: 'b2', w: 14, len: 26, dur: 13 }, 'Wood and stone', 'rec', 'The pews, pulpit and floor in soft browns.', ['ochre', 'umber', 'leadwhite']),
    light({ src: 'sharp', w: 3, len: 8, cov: 1, alpha: 1, weight: 'detail', dur: 9 }, 'Tiny figures', 'rec', 'A few small people show the scale of the building.', ['black', 'vermilion']),
    varnish(w.fact)]
};
const X = (id, room, preset, h, artist, title, orig, date, medium, fact, o) => Object.assign({ id, room, preset, h: h / 100, artist, title, orig, date, medium, fact }, o || {});
const F = { featured: true };
const EXTRA = [
  X('night-watch', 'nachtwacht', 'rembrandt', 379.5, 'Rembrandt van Rijn', 'The Night Watch', 'De Nachtwacht', '1642', 'Oil on canvas', 'Militia Company of District II under Captain Frans Banninck Cocq; the nickname dates from the 18th century, when dark varnish covered it.', F),
  X('banquet-civic-guard', 'nachtwacht', 'militia', 232, 'Bartholomeus van der Helst', 'Banquet of the Amsterdam Civic Guard', 'Schuttersmaaltijd ter viering van de Vrede van Münster', '1648', 'Oil on canvas', 'A feast to celebrate the Peace of Münster, which ended the Eighty Years’ War with Spain.', F),
  X('marten-soolmans', 'eregalerij', 'rembrandt', 207.5, 'Rembrandt van Rijn', 'Portrait of Marten Soolmans', 'Portret van Marten Soolmans', '1634', 'Oil on canvas', 'A wedding portrait; owned jointly with the Louvre since 2016.'),
  X('oopjen-coppit', 'eregalerij', 'rembrandt', 207.5, 'Rembrandt van Rijn', 'Portrait of Oopjen Coppit', 'Portret van Oopjen Coppit', '1634', 'Oil on canvas', 'The pendant to Marten Soolmans: his bride, Oopjen.'),
  X('merry-drinker', 'eregalerij', 'hals', 81, 'Frans Hals', 'The Merry Drinker', 'De vrolijke drinker', 'about 1629', 'Oil on canvas', 'A raised glass and an open hand, caught in a moment.', F),
  X('isaac-massa-beatrix', 'eregalerij', 'hals', 140, 'Frans Hals', 'Wedding Portrait of Isaac Massa and Beatrix van der Laen', 'Portret van een stel', 'about 1622', 'Oil on canvas', 'A married couple, relaxed and smiling, in a garden of love.'),
  X('jewish-bride', 'eregalerij', 'rembrandt', 121.5, 'Rembrandt van Rijn', 'The Jewish Bride', 'Het Joodse bruidje', 'about 1665', 'Oil on canvas', 'Probably a couple portrayed as Isaac and Rebecca; the title is a 19th-century invention.', F),
  X('self-portrait-paul', 'eregalerij', 'rembrandt', 91, 'Rembrandt van Rijn', 'Self-portrait as the Apostle Paul', 'Zelfportret als de apostel Paulus', '1661', 'Oil on canvas', 'Rembrandt holds Paul’s letters, with the sword of his martyrdom tucked under his coat.'),
  X('titus-monk', 'eregalerij', 'rembrandt', 79.5, 'Rembrandt van Rijn', 'Titus in a Monk’s Habit', 'Rembrandts zoon Titus in monniksdracht', '1660', 'Oil on canvas', 'His son Titus, aged about nineteen, as a Franciscan friar.'),
  X('jeremiah', 'eregalerij', 'rembrandt', 58, 'Rembrandt van Rijn', 'Jeremiah Lamenting the Destruction of Jerusalem', 'Jeremia treurend over de verwoesting van Jeruzalem', '1630', 'Oil on panel', 'Painted at twenty-four in Leiden, before Rembrandt moved to Amsterdam.'),
  X('threatened-swan', 'eregalerij', 'landscape', 144, 'Jan Asselijn', 'The Threatened Swan', 'De bedreigde zwaan', 'about 1650', 'Oil on canvas', 'The first painting bought by the Nationale Kunst-Galerij, forerunner of the Rijksmuseum, in 1800.', F),
  X('meagre-company', 'eregalerij', 'militia', 209, 'Frans Hals and Pieter Codde', 'The Meagre Company', 'De magere compagnie', '1633 to 1637', 'Oil on canvas', 'Begun by Hals, finished by Codde after Hals refused to keep travelling to Amsterdam.'),
  X('syndics', 'eregalerij', 'rembrandt', 191.5, 'Rembrandt van Rijn', 'The Syndics of the Drapers’ Guild', 'De Staalmeesters', '1662', 'Oil on canvas', 'Five cloth inspectors and their servant look up as if we have just walked in.', F),
  X('cannon-shot', 'eregalerij', 'landscape', 78.5, 'Willem van de Velde the Younger', 'The Cannon Shot', 'Het kanonschot', 'about 1680', 'Oil on canvas', 'A Dutch warship fires a salute in a flat calm.'),
  X('windmill', 'eregalerij', 'landscape', 83, 'Jacob van Ruisdael', 'The Windmill at Wijk bij Duurstede', 'De molen bij Wijk bij Duurstede', 'about 1668 to 1670', 'Oil on canvas', 'Seen from low down, the mill rises against a towering sky.', F),
  X('milkmaid', 'vermeer', 'vermeer', 45.5, 'Johannes Vermeer', 'The Milkmaid', 'Het melkmeisje', 'about 1660', 'Oil on canvas', 'A kitchen maid pours milk; nothing else happens, and it is one of the most famous pictures in the world.', F),
  X('little-street', 'vermeer', 'vermeer', 54.3, 'Johannes Vermeer', 'The Little Street', 'Het straatje', 'about 1658', 'Oil on canvas', 'Researchers have identified the very houses on the Vlamingstraat in Delft.', F),
  X('woman-reading-letter', 'vermeer', 'vermeer', 46.5, 'Johannes Vermeer', 'Woman Reading a Letter', 'Brieflezende vrouw', 'about 1663', 'Oil on canvas', 'A woman in a blue jacket reads by the light of an unseen window.', F),
  X('love-letter', 'vermeer', 'vermeer', 44, 'Johannes Vermeer', 'The Love Letter', 'De liefdesbrief', 'about 1669 to 1670', 'Oil on canvas', 'Seen through a doorway: a mistress, a maid, and a letter.'),
  X('linen-chest', 'vermeer', 'fijn', 70, 'Pieter de Hooch', 'Interior with Women beside a Linen Chest', 'Binnenhuis met vrouwen bij een linnenkast', '1663', 'Oil on canvas', 'Clean linen is put away while a child plays in the doorway.'),
  X('gallant-conversation', 'vermeer', 'fijn', 71, 'Gerard ter Borch', 'Gallant Conversation', 'Galante conversatie', 'about 1654', 'Oil on canvas', 'Famous for the silver satin of the woman’s dress.'),
  X('serenade', 'vermeer', 'hals', 45.5, 'Judith Leyster', 'The Serenade', 'De serenade', '1629', 'Oil on panel', 'A lute player by one of the very few women admitted to the Haarlem painters’ guild.'),
  X('night-school', 'vermeer', 'fijn', 74, 'Gerrit Dou', 'The Night School', 'De avondschool', 'about 1660 to 1665', 'Oil on panel', 'A schoolroom lit by four separate candles and lamps.'),
  X('winter-landscape', 'gouden', 'landscape', 77.3, 'Hendrick Avercamp', 'Winter Landscape with Ice Skaters', 'Winterlandschap met ijsvermaak', 'about 1608', 'Oil on panel', 'Hundreds of people on the ice during the Little Ice Age.', F),
  X('merry-family', 'gouden', 'steen', 110.5, 'Jan Steen', 'The Merry Family', 'Het vrolijke huisgezin', '1668', 'Oil on canvas', 'A note on the mantelpiece reads: as the old sing, so pipe the young.', F),
  X('feast-st-nicholas', 'gouden', 'steen', 82, 'Jan Steen', 'The Feast of St Nicholas', 'Het Sint-Nicolaasfeest', 'about 1665 to 1668', 'Oil on canvas', 'The good children have presents; one boy has found only a birch rod in his shoe.'),
  X('turkey-pie', 'gouden', 'stilllife', 75, 'Pieter Claesz', 'Still Life with a Turkey Pie', 'Stilleven met kalkoenpastei', '1627', 'Oil on panel', 'A pie crowned with the turkey’s own feathers.'),
  X('gilt-cup', 'gouden', 'stilllife', 88, 'Willem Claesz Heda', 'Still Life with a Gilt Cup', 'Stilleven met vergulde bokaal', '1635', 'Oil on panel', 'An interrupted meal: an overturned cup, a half-peeled lemon.'),
  X('sint-odolphuskerk', 'gouden', 'saenredam', 49.5, 'Pieter Saenredam', 'Interior of the Sint-Odolphuskerk in Assendelft', 'Interieur van de Sint-Odulphuskerk in Assendelft', '1649', 'Oil on panel', 'The painter’s father is buried in this church; his gravestone lies in the floor.')
];
const UNDER = { rembrandt: ['#1e140c', '#c9a26a'], hals: ['#2a2622', '#d8ccb2'], militia: ['#1e1712', '#cbb38a'], vermeer: ['#2a2620', '#e2d6b6'], fijn: ['#241c14', '#dccaa4'],
  steen: ['#2a2018', '#dcc79c'], landscape: ['#3a3428', '#dcd4bf'], stilllife: ['#1c1a16', '#c8b896'], saenredam: ['#6a5c48', '#efe6d0'] };
const HATCH = { hals: 0.9, rembrandt: -0.5, steen: 0.4, landscape: 0.2 };
EXTRA.forEach(w => { if (typeof SIZES !== 'undefined' && !SIZES[w.id]) return;
  w.support = w.medium.includes('panel') ? '#b08a5a' : '#cdbb93'; w.under = UNDER[w.preset]; w.hatch = HATCH[w.preset] || -0.6; w.stages = PRESETS[w.preset](w); WORKS.push(w); });
if (typeof SIZES !== 'undefined') WORKS.forEach(w => { w.w = w.h * SIZES[w.id]; });

/* where everything hangs: wall, the stretch of wall to use, and the order along it */
const HANG = [
  { room: 'eregalerij', side: 'N', a0: -29.4, a1: -18.6, ids: ['marten-soolmans', 'oopjen-coppit'] },
  { room: 'eregalerij', side: 'N', a0: -17.4, a1: -6.6, ids: ['merry-drinker', 'isaac-massa-beatrix'] },
  { room: 'eregalerij', side: 'N', a0: 6.6, a1: 17.4, ids: ['jewish-bride', 'self-portrait-paul'] },
  { room: 'eregalerij', side: 'N', a0: 18.6, a1: 29.4, ids: ['titus-monk', 'jeremiah'] },
  { room: 'eregalerij', side: 'S', a0: -29.4, a1: -18.6, ids: ['threatened-swan'] },
  { room: 'eregalerij', side: 'S', a0: -17.4, a1: -6.6, ids: ['meagre-company'] },
  { room: 'eregalerij', side: 'S', a0: 6.6, a1: 17.4, ids: ['syndics'] },
  { room: 'eregalerij', side: 'S', a0: 18.6, a1: 29.4, ids: ['windmill', 'cannon-shot'] },
  { room: 'nachtwacht', side: 'E', a0: -10, a1: 10, ids: ['night-watch'] },
  { room: 'nachtwacht', side: 'N', a0: 31.6, a1: 47, ids: ['banquet-civic-guard'] },
  { room: 'vermeer', side: 'N', a0: -8, a1: 8, ids: ['little-street', 'milkmaid', 'woman-reading-letter', 'love-letter'] },
  { room: 'vermeer', side: 'W', a0: -18, a1: -10.6, ids: ['linen-chest', 'gallant-conversation'] },
  { room: 'vermeer', side: 'E', a0: -18, a1: -10.6, ids: ['serenade', 'night-school'] },
  { room: 'gouden', side: 'S', a0: -10, a1: 10, ids: ['winter-landscape', 'merry-family', 'turkey-pie'] },
  { room: 'gouden', side: 'W', a0: 10.6, a1: 20, ids: ['feast-st-nicholas', 'gilt-cup'] },
  { room: 'gouden', side: 'E', a0: 10.6, a1: 20, ids: ['sint-odolphuskerk'] }
];

/* Inside the painting: hz is where the horizon sits (0 top .. 1 bottom), fov the picture's vertical angle of view, eye the painter's eye height.
   See the note in the Orsay's works.js for flow, water, twinkle and dapple. */
const SCENE = {
  'night-watch': { hz: 0.5, fov: 45, eye: 1.7 },
  'banquet-civic-guard': { hz: 0.42, fov: 45 },
  'meagre-company': { hz: 0.5, fov: 45 },
  'marten-soolmans': { hz: 0.3, fov: 40 },
  'oopjen-coppit': { hz: 0.3, fov: 40 },
  'isaac-massa-beatrix': { hz: 0.45, fov: 40, dapple: [0, 0.6, 0.05, 6] },
  'threatened-swan': { flow: [0.0014, 0.003, 0.7, 1], water: [0.82, 1, 0.002] },
  'windmill': { hz: 0.72, fov: 42, far: 150, flow: [0.0016, 0.004, 0, 0.6], water: [0.74, 1, 0.003] },
  'cannon-shot': { hz: 0.72, fov: 42, far: 150, flow: [0.0014, 0.006, 0.05, 0.62], water: [0.73, 1, 0.003] },
  'winter-landscape': { hz: 0.36, fov: 45, far: 150, flow: [0.001, 0.002, 0, 0.3] },
  'little-street': { hz: 0.8, fov: 45, flow: [0.0012, 0.004, 0, 0.32] },
  'milkmaid': { hz: 0.36, fov: 40 },
  'woman-reading-letter': { hz: 0.38, fov: 40 },
  'love-letter': { hz: 0.42, fov: 40 },
  'linen-chest': { hz: 0.45, fov: 42 },
  'gallant-conversation': { hz: 0.4, fov: 40 },
  'feast-st-nicholas': { hz: 0.32, fov: 45 },
  'merry-family': { hz: 0.36, fov: 45 },
  'sint-odolphuskerk': { hz: 0.62, fov: 45, far: 60 },
  'night-school': { twinkle: [0.35, 0, 1, 0.55] },
  'syndics': { flow: [0.001, 0, 0, 1] }
};
