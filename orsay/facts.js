/* Facts for the Orsay walkthrough: about each painting, and about each artist. */
const ARTIST_FACTS = {
  'Édouard Manet': [
    'Born in Paris in 1832 into a well-off family; his father was a senior civil servant.',
    'Trained for six years in the studio of Thomas Couture, and copied Old Masters in the Louvre.',
    'Deeply admired Velázquez and Goya, and travelled to Spain in 1865 to see their work.',
    'A friend and hero to the Impressionists, he never showed in any of their exhibitions.',
    'Died in 1883, aged 51, shortly after his left leg was amputated.'
  ],
  'Alexandre Cabanel': [
    'Born in Montpellier in 1823; he won the Prix de Rome in 1845.',
    'A favourite painter of Napoleon III and a professor at the École des Beaux-Arts.',
    'Sat on the Salon jury many times, where he often voted against Manet and the future Impressionists.'
  ],
  'Claude Monet': [
    'Born in Paris in 1840 and raised in Le Havre, where he first sold caricatures as a teenager.',
    'The painter Eugène Boudin persuaded him to paint outdoors.',
    'His painting Impression, Sunrise gave Impressionism its name in 1874, when a critic used it as an insult.',
    'Painted the same subject again and again in changing light: haystacks, poplars, Rouen Cathedral, the Thames.',
    'Lived from 1883 at Giverny, where he built the water garden he painted for the rest of his life. He died there in 1926.'
  ],
  'Gustave Courbet': [
    'Born in 1819 in Ornans, in eastern France, the son of a prosperous farmer.',
    'Largely self-taught, he learned by copying in the Louvre.',
    'Leader of Realism. He is said to have declared that he could not paint an angel because he had never seen one.',
    'In 1855 he set up his own Pavilion of Realism beside the Universal Exhibition, a one-man show at his own expense.',
    'Held responsible for the toppling of the Vendôme Column during the Paris Commune of 1871, he was jailed, then died in exile in Switzerland in 1877.'
  ],
  'Jean-François Millet': [
    'Born in 1814 into a farming family in Normandy, and worked the land as a boy.',
    'Settled in 1849 in the village of Barbizon, on the edge of the Forest of Fontainebleau.',
    'Painted the labour of peasants with a dignity usually reserved for heroes.',
    'Van Gogh revered him and made many painted copies after his work.'
  ],
  'James McNeill Whistler': [
    'Born in Lowell, Massachusetts, in 1834; he spent part of his childhood in Russia.',
    'Left the United States at 21 and never returned, working in Paris and London.',
    'Gave his paintings musical titles such as Arrangement, Symphony and Nocturne.',
    'Sued the critic John Ruskin for libel in 1877, won, and was awarded a single farthing in damages.'
  ],
  'Pierre-Auguste Renoir': [
    'Born in Limoges in 1841; he began work at 13 painting flowers on porcelain.',
    'Met Monet, Sisley and Bazille in the studio of Charles Gleyre in the early 1860s.',
    'Painted side by side with Monet at La Grenouillère in 1869, where the Impressionist touch took shape.',
    'Crippled by arthritis in old age, he went on painting from a wheelchair until his death in 1919.',
    'His son Jean Renoir became one of the great film directors.'
  ],
  'Edgar Degas': [
    'Born in Paris in 1834, the son of a banker.',
    'Showed in seven of the eight Impressionist exhibitions, yet disliked the name and called himself a Realist.',
    'About half of all his works show dancers.',
    'As his eyesight failed he turned more and more to pastel and to modelling in wax.',
    'Only one of his sculptures was shown in his lifetime: the Little Dancer Aged Fourteen.'
  ],
  'Gustave Caillebotte': [
    'Born in Paris in 1848 into a wealthy family; he trained as a lawyer and an engineer.',
    'Helped pay for the Impressionist exhibitions and bought his friends’ paintings when no one else would.',
    'Left his collection to the French state. After a long quarrel only part was accepted, and it is now at the heart of the Orsay.'
  ],
  'Berthe Morisot': [
    'Born in Bourges in 1841; she and her sister Edma trained together as painters.',
    'Showed in seven of the eight Impressionist exhibitions, more than almost anyone.',
    'Married Eugène Manet, the brother of Édouard Manet, in 1874.',
    'Posed for Manet many times, including for The Balcony in this museum.'
  ],
  'Paul Cézanne': [
    'Born in Aix-en-Provence in 1839, the son of a banker; a schoolfriend of the novelist Émile Zola.',
    'Worked beside Camille Pissarro in the 1870s, who taught him to lighten his palette.',
    'Painted Mont Sainte-Victoire, the mountain near his home, dozens of times.',
    'Had his first one-man show only in 1895, at the age of 56.',
    'Both Matisse and Picasso are credited with calling him the father of us all.'
  ],
  'Vincent van Gogh': [
    'Born in the Netherlands in 1853, the son of a Protestant pastor.',
    'Worked as an art dealer, a teacher and a lay preacher before deciding at 27 to become an artist.',
    'Made around 900 paintings in a career of only about ten years.',
    'Wrote hundreds of letters to his brother Theo, an art dealer who supported him throughout.',
    'Died in Auvers-sur-Oise in July 1890, aged 37.'
  ],
  'Paul Gauguin': [
    'Born in Paris in 1848; he spent part of his childhood in Peru.',
    'Was a sailor and then a stockbroker, painting on Sundays, before giving up his job for art.',
    'Spent nine weeks with Van Gogh in Arles in 1888; the stay ended in a violent quarrel.',
    'Sailed for Tahiti in 1891 and died in the Marquesas Islands in 1903.'
  ],
  'Georges Seurat': [
    'Born in Paris in 1859; he studied briefly at the École des Beaux-Arts.',
    'Developed a method of painting in small dots of pure colour, based on the colour science of his day.',
    'His huge A Sunday on La Grande Jatte made him famous at 26.',
    'Died suddenly in 1891, aged 31.'
  ],
  'Henri Rousseau': [
    'Born in Laval in 1844; he worked for the Paris toll service, which earned him the nickname Le Douanier, the customs officer.',
    'Entirely self-taught, he began painting seriously in his forties.',
    'Never left France. His jungles came from the hothouses of the Paris botanical garden and from illustrated books.',
    'In 1908 Picasso gave a famous banquet in his honour.'
  ]
};

const FACTS = {
  'olympia': [
    'Manet painted it in 1863 but waited until the Salon of 1865 to show it.',
    'It caused an uproar. Guards were posted, and it was finally rehung high above a doorway, out of reach.',
    'The pose comes from Titian’s Venus of Urbino, which Manet had copied in Florence.',
    'Where Titian painted a goddess, Manet painted a modern Parisian woman who stares straight back at the viewer.',
    'Olympia was a name associated at the time with courtesans.',
    'The model was Victorine Meurent, who also posed for Luncheon on the Grass. She later became a painter herself.',
    'The maid bringing flowers was posed by a model known as Laure.',
    'At the foot of the bed a black cat arches its back, in the place of Titian’s sleeping dog.',
    'Critics attacked the painting itself as much as the subject: flat light, hard outlines, almost no shading.',
    'Émile Zola defended it and called it Manet’s masterpiece.',
    'In 1890 Claude Monet organised a public subscription to buy it from Manet’s widow and give it to France.',
    'It hung in the Luxembourg Museum and then the Louvre before coming to the Orsay.'
  ],
  'dejeuner-sur-lherbe': [
    'The Salon jury of 1863 rejected it.',
    'So many works were refused that year that Napoleon III ordered a separate show, the Salon des Refusés. This became its most talked-about picture.',
    'Manet first called it Le Bain, The Bath.',
    'The scandal was a naked woman sitting with two men in modern city clothes, with no myth to excuse her.',
    'The grouping of the three figures is borrowed from an engraving by Marcantonio Raimondi after Raphael.',
    'The idea echoes the Pastoral Concert in the Louvre, then thought to be by Giorgione.',
    'The nude is Victorine Meurent. The men are Manet’s brother and his future brother-in-law, the sculptor Ferdinand Leenhoff.',
    'The woman bathing in the background looks too large for the distance, one of several deliberate oddities.',
    'The still life of clothes, fruit and bread in the corner is a bravura piece of painting.',
    'The young Monet answered it with his own enormous Luncheon on the Grass, which he never finished.',
    'It came to the French state in 1906 with the collection of Étienne Moreau-Nélaton.'
  ],
  'birth-of-venus-cabanel': [
    'It was the great success of the Salon of 1863, the same year Manet’s Luncheon on the Grass was rejected.',
    'Emperor Napoleon III bought it for his own collection.',
    'It shows the goddess Venus born from the sea, floating on the foam, with cherubs above.',
    'A mythological title made a nude acceptable to the Salon public.',
    'Émile Zola mocked it, writing that the goddess seemed made of pink and white marzipan.',
    'Its smooth, brushless finish was exactly what the Academy taught.',
    'It hangs here close to Manet’s Olympia, painted the same year: two nudes, two opposite ideas of painting.',
    'Cabanel sat on the Salon jury that kept refusing Manet and his friends.',
    'A smaller version, painted for an American collector, is in the Metropolitan Museum in New York.',
    'The pearly colour, all pinks, blues and creams, set a fashion for Salon nudes.'
  ],
  'fifer': [
    'It shows a boy fifer of the Imperial Guard, the emperor’s own troops.',
    'The Salon jury of 1866 rejected it.',
    'Émile Zola defended it in a newspaper and lost his job as an art critic soon after.',
    'The boy stands against a flat, empty grey background, with no floor line and almost no shadow.',
    'Manet had just returned from Madrid, where a portrait by Velázquez with the same airy background had overwhelmed him.',
    'The flat shapes and dark outlines also owe something to the Japanese prints then arriving in Paris.',
    'The painter Daumier joked that Manet’s figures looked like playing cards.',
    'Only a few colours are used: black, red, white and a little gold.',
    'It is nearly life-size, a scale once kept for kings and generals.',
    'It came to the French state in 1911 with the collection of Count Isaac de Camondo.'
  ],
  'balcony': [
    'It was shown at the Salon of 1869.',
    'It was inspired by Goya’s Majas on a Balcony.',
    'The seated woman is the painter Berthe Morisot, in her first appearance in Manet’s work.',
    'The standing woman is the violinist Fanny Claus, and the man is the landscape painter Antoine Guillemet.',
    'In the dark room behind them a boy carries a jug.',
    'The three figures look in three different directions and seem not to notice one another.',
    'The bright green of the shutters and railing shocked viewers.',
    'Morisot wrote that she looked more strange than ugly in it.',
    'The painter Gustave Caillebotte bought it after Manet’s death and left it to the state.',
    'René Magritte parodied it in 1950, replacing the figures with coffins.'
  ],
  'women-in-the-garden': [
    'It is more than two and a half metres tall, yet Monet painted it outdoors.',
    'To reach the top he had a trench dug in the garden and lowered the canvas into it with a pulley.',
    'His companion and future wife, Camille Doncieux, posed for the figures.',
    'The dresses were the latest fashion of 1866.',
    'The real subject is sunlight: the patches of light and blue shadow falling across the white dresses.',
    'Monet was 26 when he painted it.',
    'The Salon jury of 1867 rejected it.',
    'His friend, the painter Frédéric Bazille, bought it to help him, paying in monthly instalments.',
    'It later passed to Manet, and in time returned to Monet himself.',
    'The French state bought it from Monet in 1921.'
  ],
  'magpie': [
    'Monet painted it in the countryside near Étretat, on the Normandy coast, in the winter of 1868 to 1869.',
    'A single magpie sits on a gate in a snow-covered landscape.',
    'The shadows on the snow are blue, not grey or black.',
    'Coloured shadows became one of the signatures of Impressionism.',
    'The Salon jury of 1869 rejected it.',
    'It is one of the largest of Monet’s snow scenes.',
    'The snow is painted with many whites: creamy, bluish, pinkish and yellow.',
    'The bird is the one dark note, like a musical note on a stave.',
    'Monet was very poor at the time and was helped by a patron in Le Havre.',
    'The Orsay bought it in 1984, and it has become one of the museum’s best-loved paintings.'
  ],
  'burial-at-ornans': [
    'It is almost seven metres wide.',
    'It shows a funeral in Ornans, Courbet’s home town in eastern France.',
    'Nearly fifty life-size figures appear, and the townspeople themselves posed for them, one by one.',
    'They include the mayor, the priest, the gravedigger, and Courbet’s own father and sisters.',
    'It was shown at the Salon of 1850 to 1851 and caused a scandal.',
    'Such a huge canvas was meant for kings, saints and battles, not for ordinary country people.',
    'Critics complained that the mourners were ugly.',
    'The open grave lies at the very front edge of the picture, at the viewer’s feet.',
    'No one is the hero. Even the dog looks away.',
    'Courbet later called it the burial of Romanticism.',
    'His sister Juliette gave it to the French state in 1881.'
  ],
  'artists-studio': [
    'Its full title is The Painter’s Studio: A Real Allegory Summing Up Seven Years of My Artistic and Moral Life.',
    'It is about three and a half metres tall and six metres wide.',
    'Courbet sits at the centre painting a landscape of his home region.',
    'A nude model, a small boy and a white cat watch him work.',
    'On the right are his friends and supporters, among them the poet Charles Baudelaire, reading, and the collector Alfred Bruyas.',
    'On the left are figures from all levels of society: a hunter, a priest, a merchant, a beggar woman.',
    'The jury of the 1855 Universal Exhibition refused it.',
    'Courbet answered by building his own Pavilion of Realism next door and charging for entry.',
    'Parts of it were painted in haste and left thin, which you can still see on the left.',
    'The Louvre bought it in 1920 with the help of a public subscription.'
  ],
  'gleaners': [
    'Gleaning was the right of the poorest country people to gather the stalks of grain left after the harvest.',
    'Three women bend to the ground in the foreground, in the hard light of late afternoon.',
    'Far behind them is the abundant harvest: stacks, a loaded cart and a crowd of workers.',
    'On the right a steward on horseback oversees the estate.',
    'It was shown at the Salon of 1857.',
    'Conservative critics, only nine years after the revolution of 1848, found it threatening.',
    'Millet gave the women the weight and dignity of ancient sculpture.',
    'The three caps are blue, red and yellow, the brightest colours in the picture.',
    'Millet lived at Barbizon, on the edge of the plain of Chailly, where the scene is set.',
    'It was given to the Louvre in 1890 by the widow of the champagne maker Pommery.'
  ],
  'angelus': [
    'A man and a woman stop work in a potato field to say the Angelus, the evening prayer.',
    'The bell that calls them rings from the church of Chailly, on the horizon.',
    'Millet said he was remembering his grandmother, who made the family stop work for the prayer.',
    'It was commissioned by an American collector, Thomas Gold Appleton, who never collected it.',
    'It is small, about 55 by 66 centimetres.',
    'In 1889 it sold at auction for a record sum to an American group, which caused a patriotic outcry in France.',
    'The businessman Alfred Chauchard bought it back the next year for 800,000 francs and later left it to the state.',
    'By 1900 it was among the most reproduced images in the world, printed on plates, calendars and postcards.',
    'In 1932 a visitor slashed it with a knife in the Louvre; it was repaired.',
    'Salvador Dalí was obsessed with it and insisted the couple were mourning a child. An X-ray did show a small painted-over shape at their feet, though what it is remains uncertain.'
  ],
  'whistlers-mother': [
    'Its real title is Arrangement in Grey and Black No. 1.',
    'The sitter is the painter’s mother, Anna McNeill Whistler, who was 67.',
    'It was painted in London in 1871.',
    'A family story says she sat in for a model who failed to turn up, and sat down because standing was too tiring.',
    'Whistler said the public should care about the arrangement of colours, not the identity of the sitter.',
    'On the wall hangs one of his own etchings of the Thames.',
    'The Royal Academy in London very nearly rejected it in 1872.',
    'Whistler pawned the painting at one point when he was short of money.',
    'The French state bought it in 1891, his first great official honour.',
    'In 1934 the United States put it on a postage stamp for Mother’s Day.',
    'It is often called the most famous American painting outside the United States.'
  ],
  'poppies': [
    'Monet painted it in 1873 near Argenteuil, the town on the Seine where he then lived.',
    'It was shown at the first Impressionist exhibition in Paris in 1874.',
    'The woman with the parasol and the child are thought to be his wife Camille and their son Jean.',
    'The pair appears twice, at the top of the slope and at the bottom, which suggests a walk down the hill.',
    'The poppies are simple dabs of red, larger than they should be at that distance.',
    'A diagonal line of red divides the picture into two zones of colour.',
    'It is small enough to carry: 50 by 65 centimetres.',
    'It is painted quickly and thinly, with the pale ground showing through.',
    'The first Impressionist exhibition was held in the former studio of the photographer Nadar.',
    'The collector Étienne Moreau-Nélaton gave it to the state in 1906.'
  ],
  'gare-saint-lazare': [
    'In 1877 Monet painted about a dozen views of the Saint-Lazare station in Paris.',
    'It was the terminus of the line he took to Argenteuil and to Normandy.',
    'He rented a small flat nearby to be close to the station.',
    'Renoir later told a story that Monet put on his best clothes, introduced himself to the station director as the painter Claude Monet, and had trains held and engines stoked to make more steam.',
    'The real subject is the steam: blue, white and violet clouds under the glass roof.',
    'It was a modern subject: iron, glass, speed and smoke in place of fields and rivers.',
    'Several of the station pictures were shown at the third Impressionist exhibition in 1877.',
    'Émile Zola praised them, writing that you could hear the trains rumbling in.',
    'The paintings are an early example of Monet working in a series.',
    'This one was part of the bequest of the painter Gustave Caillebotte.'
  ],
  'rouen-cathedral': [
    'Monet painted about thirty views of the west front of Rouen Cathedral between 1892 and 1894.',
    'He worked from rooms rented across the square, including the fitting room of a draper’s shop.',
    'He kept many canvases going at once and changed from one to the next as the light moved through the day.',
    'He wrote to his wife of nightmares in which the cathedral fell on him, pink, blue or yellow.',
    'He finished the pictures back in his studio at Giverny.',
    'The paint is thick and crusted, almost like the stone itself.',
    'Twenty of them were shown together in Paris in 1895.',
    'The statesman Georges Clemenceau wrote an article urging the state to buy the whole set. It did not.',
    'The Orsay owns five of the series.',
    'The same building appears blue in the morning mist, gold at noon and grey under cloud.'
  ],
  'woman-with-parasol': [
    'Monet painted two versions in 1886, one with the figure turned to the left and one to the right. Both are in the Orsay.',
    'He called them essays in open-air figure painting.',
    'The model was Suzanne Hoschedé, the daughter of Alice Hoschedé, who became his second wife.',
    'The face is left almost blank. He treated the figure the way he treated a landscape.',
    'It recalls a painting he had made eleven years earlier of his first wife, Camille, with a parasol.',
    'She stands on a bank at Giverny, seen from below against the sky.',
    'The wind tugs at her scarf and bends the grass.',
    'The shadows on the white dress are blue, green and pink.',
    'Monet kept both versions all his life.',
    'His son Michel gave them to the state in 1927.'
  ],
  'blue-water-lilies': [
    'It shows the pond Monet built in his garden at Giverny.',
    'There is no sky, no bank and no horizon: only the surface of the water.',
    'The canvas is two metres square.',
    'He painted it between about 1916 and 1919, in his late seventies.',
    'He had cataracts by then, which changed the way he saw colour.',
    'It belongs to the years when he was working on the vast water lily panels now in the Orangerie in Paris.',
    'Monet painted his water garden some 250 times over nearly thirty years.',
    'To make the pond he had a branch of the river Epte diverted, despite objections from his neighbours.',
    'A gardener was employed partly to keep the lilies and the water looking as he wanted them.',
    'American abstract painters of the 1950s looked back to these late works as forerunners.'
  ]
};
Object.assign(FACTS, {
  'moulin-de-la-galette': [
    'The Moulin de la Galette was an open-air dance hall on the hill of Montmartre, beside an old windmill.',
    'It was named after the galette, a flat cake sold there with a glass of wine.',
    'Working people of Montmartre came to dance on Sunday afternoons.',
    'Renoir rented a studio a few streets away, in the rue Cortot, to be close to it.',
    'His friends posed for many of the figures: painters, writers and local young women.',
    'The real subject is the sunlight falling through the acacia trees in pink and blue patches.',
    'It was shown at the third Impressionist exhibition in 1877.',
    'Some critics complained that the figures seemed to be dancing on purple clouds.',
    'The painter Gustave Caillebotte bought it and left it to the state in 1894.',
    'Renoir painted a smaller version, which sold in 1990 for 78 million dollars, then one of the highest prices ever paid for a painting.'
  ],
  'swing': [
    'Renoir painted it in the summer of 1876, the same summer as the Dance at the Moulin de la Galette.',
    'The setting is the overgrown garden behind his studio in the rue Cortot, Montmartre.',
    'That house is now the Museum of Montmartre, and a swing still hangs in the garden.',
    'The young woman is usually identified as Jeanne, a model from Montmartre.',
    'The men are thought to be the painter Norbert Goeneutte and Renoir’s brother Edmond.',
    'Light falls through the leaves in pale patches on the dress and the path.',
    'When it was shown in 1877, critics said the patches looked like grease stains on the clothes.',
    'It is said to have inspired a scene in Émile Zola’s novel A Love Story.',
    'A small girl watches from the left edge.',
    'Gustave Caillebotte bought it and left it to the state.'
  ],
  'ballet-class': [
    'Degas worked on it between about 1873 and 1876.',
    'It was commissioned by the opera singer Jean-Baptiste Faure, a keen collector.',
    'The old man with the stick is Jules Perrot, a celebrated dancer and ballet master.',
    'The room is a rehearsal room of the old Paris Opera in the rue Le Peletier, which burned down in 1873.',
    'The class is ending. The dancers are tired, stretching, yawning, fixing an earring.',
    'One girl in the foreground scratches her back.',
    'A watering can stands by the piano. It was used to damp the floorboards and keep down the dust.',
    'The dancers’ mothers wait along the back wall.',
    'The floor rushes away on a steep diagonal, a view Degas learned partly from Japanese prints.',
    'Technical study shows that he changed the composition several times.',
    'A second version of the same subject is in the Metropolitan Museum in New York.'
  ],
  'absinthe': [
    'The setting is the Café de la Nouvelle Athènes on the Place Pigalle, a meeting place of the Impressionists.',
    'The woman is the actress Ellen Andrée. The man is the engraver Marcellin Desboutin.',
    'Both were friends of Degas who agreed to pose.',
    'In front of the woman is a glass of absinthe, a strong green spirit.',
    'The two sit side by side but do not look at each other.',
    'They are pushed off to the upper right; the foreground is a zigzag of empty tables.',
    'The tables have no visible legs and seem to float.',
    'When it was shown in London in 1893 it was attacked as degrading.',
    'Degas had to say publicly that his two friends were not drunkards.',
    'Absinthe was banned in France in 1915.',
    'It came to the state in 1911 with the collection of Count Isaac de Camondo.'
  ],
  'floor-scrapers': [
    'Three workmen plane the wooden floor of a Paris apartment.',
    'It is one of the first paintings to show city labourers at work.',
    'The room is thought to be in the Caillebotte family home in the rue de Miromesnil.',
    'The Salon jury of 1875 rejected it.',
    'Caillebotte then showed it with the Impressionists in 1876, where it was the talk of the exhibition.',
    'Critics called the subject vulgar.',
    'The drawing is exact. Caillebotte had trained in the academic manner and worked from careful studies.',
    'Daylight from the balcony window shines on the varnished boards and the men’s backs.',
    'A bottle of wine and a glass stand on the right.',
    'Curls of shaved wood lie scattered across the floor.',
    'His family gave it to the state in 1894, the year he died.'
  ],
  'cradle': [
    'It shows Berthe Morisot’s sister Edma watching over her sleeping daughter, Blanche.',
    'It was shown at the first Impressionist exhibition in 1874.',
    'Morisot was the only woman to exhibit there.',
    'It is the first of her many paintings of mothers and children.',
    'The mother’s bent arm is echoed by the baby’s arm, and their two gazes form a diagonal.',
    'Edma draws the net curtain of the cradle between the child and the viewer.',
    'Edma had trained as a painter with Berthe, and gave it up when she married.',
    'The white veil is painted with great freedom, in touches of pink, blue and grey.',
    'It did not sell and stayed in the family for decades.',
    'The Louvre bought it in 1930.'
  ],
  'card-players': [
    'Cézanne painted five versions of the Card Players in the first half of the 1890s.',
    'This is one of the smallest, with just two players.',
    'The models were workers on his family’s estate, the Jas de Bouffan, near Aix-en-Provence.',
    'The man with the pipe is thought to be the gardener, known as Père Alexandre.',
    'A wine bottle stands at the centre, dividing the picture in two.',
    'There is no money on the table and no drama. The men are as still as a still life.',
    'The colours are browns, blues and violets, laid on in small flat strokes.',
    'Another version was sold privately around 2011, reportedly for more than 250 million dollars.',
    'In 1961 this painting was stolen from an exhibition in Aix-en-Provence. It was recovered the following year.',
    'It came to the state in 1911 with the collection of Count Isaac de Camondo.'
  ],
  'apples-and-oranges': [
    'Cézanne painted it around 1899.',
    'It belongs to a group of six still lifes made with the same jug, dishes and draperies.',
    'The table seems to tilt, and the dish of fruit is seen from a different angle than the jug.',
    'He arranged his still lifes with great care, sometimes propping the fruit up with coins.',
    'He worked so slowly that fruit often rotted before he was done.',
    'He is said to have promised to astonish Paris with an apple.',
    'The white cloth is built up like a mountain range.',
    'The flowered jug appears in several of his other still lifes.',
    'Pictures like this opened the way to Cubism a few years later.',
    'It came to the state in 1911 with the collection of Count Isaac de Camondo.'
  ],
  'van-gogh-self-portrait': [
    'Van Gogh painted it in September 1889, in the asylum at Saint-Rémy-de-Provence.',
    'He had entered the asylum of his own accord that May.',
    'It is one of his last self-portraits.',
    'He painted more than thirty-five self-portraits in all, partly because he could not afford models.',
    'He wears a suit, not the working jacket he usually painted in.',
    'The background swirls in the same blue-green as the suit, so the figure and the air seem to be made of one substance.',
    'Only the orange of the hair and beard stands against the blue.',
    'He wrote to his brother that he hoped his face looked calmer, though his gaze was vaguer than before.',
    'He took it with him to Auvers, where it passed to his doctor, Paul Gachet.',
    'Gachet’s children gave it to France in 1949.'
  ],
  'starry-night-rhone': [
    'Van Gogh painted it in Arles in September 1888.',
    'The spot on the bank of the Rhône was a few minutes’ walk from the Yellow House where he lived.',
    'He painted it outdoors at night, under a gas lamp.',
    'The stars are those of the Great Bear, the Plough.',
    'The town’s gas lamps are orange; their reflections run across the water in long gold strokes.',
    'Two lovers walk on the bank in the foreground.',
    'He wrote that the night often seemed to him more richly coloured than the day.',
    'It was shown in Paris in 1889 at the exhibition of the Independent Artists.',
    'It was painted nine months before the more famous Starry Night, now in New York.',
    'It entered the French national collection in 1975.'
  ],
  'bedroom-in-arles': [
    'It shows Van Gogh’s bedroom in the Yellow House in Arles.',
    'There are three versions. The first is in Amsterdam and the second in Chicago.',
    'This is the third, a smaller copy he painted in September 1889 for his mother and sister.',
    'He wrote that the colour was meant to suggest rest and sleep.',
    'The walls were first painted violet. A red pigment has faded, which is why they now look blue.',
    'The odd angles are partly real: the room was not a regular rectangle.',
    'There are no shadows, a simplification he took from Japanese prints.',
    'Nearly everything comes in pairs: two chairs, two pillows, two pictures.',
    'He had furnished the room simply, with a bed he hoped a guest would admire.',
    'This version belonged to the Japanese collector Kojiro Matsukata and remained in France after the Second World War.'
  ],
  'church-at-auvers': [
    'Van Gogh painted it in June 1890, in Auvers-sur-Oise, north of Paris.',
    'He died there at the end of July, less than two months later.',
    'The church dates from the twelfth and thirteenth centuries and still stands.',
    'He described the picture in a letter to his sister: the building violet against a sky of deep blue.',
    'The foreground is in bright sunlight, yet the sky is almost a night sky.',
    'The path forks in front of the church, and neither branch leads to a door.',
    'The outlines of the building seem to sway.',
    'A woman in a white cap walks away along the left path.',
    'The Louvre acquired it in 1951 with the help of Paul Gachet, the doctor’s son, and an anonymous Canadian donor.',
    'Visitors to Auvers can stand on the exact spot where he set up his easel.'
  ],
  'dr-gachet': [
    'Paul Gachet was the doctor who looked after Van Gogh in the last weeks of his life at Auvers.',
    'He was also an amateur painter and etcher, and a friend of Cézanne and Pissarro.',
    'Van Gogh painted him in June 1890, in two versions.',
    'The sprig on the table is foxglove, a plant used as a heart medicine, to show his profession.',
    'Van Gogh wrote that he had given the face the heartbroken expression of our time.',
    'He also wrote that the doctor seemed as ill and as nervous as he was himself.',
    'The head leans on the hand, a traditional pose of melancholy.',
    'The other version sold in 1990 for 82.5 million dollars, then the highest price ever paid for a painting.',
    'This version stayed in the Gachet family. Doubts have been raised about it, and technical studies have supported it as Van Gogh’s own work.',
    'The doctor’s children gave it to France in 1949.'
  ],
  'arearea': [
    'The title is Tahitian and is usually translated as Joyousness.',
    'Gauguin painted it in 1892, during his first stay in Tahiti.',
    'Two women sit beneath a tree; one of them plays a flute.',
    'In the background, figures dance before a large idol.',
    'The scene is partly imagined. The old religion had largely gone by the time he arrived.',
    'The ground is painted in flat fields of red, yellow and green.',
    'When it was shown in Paris in 1893, the red dog in the foreground was much mocked.',
    'Gauguin thought it one of his best pictures.',
    'He bought it back for himself in 1895, before leaving France for the last time.',
    'It came to the French national collection in 1961.'
  ],
  'tahitian-women': [
    'Gauguin painted it in 1891, a few months after he first arrived in Tahiti.',
    'It is also known as On the Beach.',
    'Two women sit on the sand, filling almost the whole canvas.',
    'The woman on the left wears a traditional flowered pareo.',
    'The woman on the right wears a long pink mission dress, the kind brought in by missionaries.',
    'She is plaiting palm fibre, perhaps for a hat.',
    'Neither looks at the viewer or at the other.',
    'Behind them the lagoon is reduced to bands of dark green and black.',
    'The next year he painted a second version, now in Dresden.',
    'It was given to the French state in 1923.'
  ],
  'circus': [
    'It is Seurat’s last painting.',
    'He showed it unfinished at the Salon des Indépendants in March 1891, and died a few days later, aged 31.',
    'The setting is the Cirque Fernando, a circus in Montmartre.',
    'The whole surface is made of small dots and dashes of pure colour.',
    'Only three main colours are used, red, yellow and blue, with white.',
    'Seurat believed that rising lines and warm colours express gaiety, and built the picture on that theory.',
    'The performers are all curves and motion; the audience sits in stiff straight rows.',
    'The seating shows the social classes: the well dressed at the front, working people at the top.',
    'He painted a dark blue border on the canvas itself and gave the frame the same colour.',
    'The posters of Jules Chéret influenced the bright, flat style.',
    'His friend Paul Signac owned it. It was later bought by the American collector John Quinn, who left it to the Louvre.'
  ],
  'snake-charmer': [
    'Rousseau painted it in 1907.',
    'It was commissioned by the mother of the painter Robert Delaunay.',
    'She had travelled to India, and her stories are said to have inspired the subject.',
    'A dark figure plays a flute in the moonlight while snakes come out of the trees.',
    'The charmer is a silhouette. Only the eyes shine.',
    'Rousseau never saw a jungle. He studied the plants in the hothouses of the Paris botanical garden.',
    'Every leaf is painted separately and with equal care, near or far.',
    'A pink bird, a spoonbill, stands on the bank.',
    'It was shown at the Salon d’Automne of 1907.',
    'The fashion designer Jacques Doucet bought it and left it to the Louvre, which received it in 1936.',
    'The Surrealists later claimed Rousseau as a forerunner.'
  ]
});
