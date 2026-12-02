/* Facts for the walkthrough: about each painting, and about each artist. */
const ARTIST_FACTS = {
  'Leonardo da Vinci': [
    'Born in 1452 in or near the Tuscan town of Vinci, the illegitimate son of a notary.',
    'Trained in Florence in the workshop of Andrea del Verrocchio.',
    'Finished remarkably few paintings; fewer than twenty are generally accepted as his.',
    'Filled thousands of notebook pages, written in mirror script, on anatomy, flight, water and machines.',
    'Spent his last years in France as a guest of King François I and died at Amboise in 1519.'
  ],
  'Paolo Veronese': [
    'Born Paolo Caliari in Verona in 1528; his nickname means “the Veronese”.',
    'Settled in Venice and became, with Titian and Tintoretto, one of its three great painters.',
    'Famous for vast, glittering banquet scenes full of Venetian life.',
    'In 1573 he was called before the Inquisition over a Last Supper crowded with dwarfs, drunkards and German soldiers; he renamed it The Feast in the House of Levi.'
  ],
  'Raphael': [
    'Born Raffaello Sanzio in Urbino in 1483, the son of a court painter.',
    'Absorbed the lessons of Perugino, then of Leonardo and Michelangelo in Florence.',
    'Called to Rome around 1508, he painted the papal apartments in the Vatican, including The School of Athens.',
    'Ran one of the largest workshops of the age and also served as architect of St Peter’s.',
    'Died in Rome in 1520 at only 37 and is buried in the Pantheon.'
  ],
  'Caravaggio': [
    'Born Michelangelo Merisi in 1571; he took his name from the Lombard town of Caravaggio.',
    'Painted religious scenes from live models, with ordinary, even rough-looking people.',
    'His hard, raking light against deep shadow (tenebrism) was copied across Europe.',
    'Killed a man in a brawl in Rome in 1606 and spent his last years on the run in Naples, Malta and Sicily.',
    'Died in 1610, aged 38, while travelling back toward Rome in hope of a pardon.'
  ],
  'Jacques-Louis David': [
    'Born in Paris in 1748; he won the Prix de Rome on his fifth attempt, in 1774.',
    'The leading painter of Neoclassicism, drawing on ancient Rome and Greece.',
    'A Jacobin deputy during the Revolution, he voted for the execution of Louis XVI.',
    'Became First Painter to Napoleon, then went into exile in Brussels after the Bourbon restoration, dying there in 1825.',
    'Taught a generation of painters, among them Gros, Girodet, Gérard and Ingres.'
  ],
  'Jean-Auguste-Dominique Ingres': [
    'Born in Montauban in 1780, the son of a decorative artist; he was also a fine violinist.',
    'A pupil of David, he won the Prix de Rome in 1801.',
    'Lived in Italy for more than twenty years in all, and directed the French Academy in Rome from 1835.',
    'Became the champion of line and drawing against Delacroix’s colour.',
    'The French phrase “un violon d’Ingres”, meaning a cherished hobby, comes from his violin playing.'
  ],
  'Théodore Géricault': [
    'Born in Rouen in 1791 to a wealthy family.',
    'Loved horses all his life and painted them obsessively.',
    'Made his name at 21 with The Charging Chasseur.',
    'Died in 1824 at 32, after riding accidents and a long illness.'
  ],
  'Eugène Delacroix': [
    'Born near Paris in 1798; he trained in the studio of Pierre-Narcisse Guérin alongside Géricault.',
    'The leader of French Romanticism, prizing colour, movement and feeling.',
    'A trip to Morocco and Algeria in 1832 filled his sketchbooks for the rest of his life.',
    'Kept a celebrated journal that is still read for its thoughts on art.',
    'His last home and studio in Paris is now the Musée national Eugène-Delacroix.'
  ],
  'Titian': [
    'Tiziano Vecellio was born in Pieve di Cadore in the Dolomites, around 1488 to 1490.',
    'Trained in Venice with the Bellini workshop and worked beside Giorgione.',
    'Painted popes, Emperor Charles V and King Philip II of Spain.',
    'In old age he painted with loose, broken strokes, reportedly sometimes using his fingers.',
    'Died in Venice in 1576 during a plague epidemic.'
  ],
  'Domenico Ghirlandaio': [
    'Born Domenico Bigordi in Florence in 1448; the name came from his father’s trade making garlands.',
    'Ran a busy Florentine workshop known for frescoes full of portraits of real citizens.',
    'The young Michelangelo spent time as an apprentice in his workshop.'
  ],
  'Andrea Mantegna': [
    'Born near Padua around 1431 and trained there with Francesco Squarcione.',
    'Spent most of his career as court painter to the Gonzaga family in Mantua.',
    'Obsessed with ancient Rome, he painted figures with the hardness of carved stone.',
    'Famous for daring foreshortening, as in his Lamentation over the Dead Christ.'
  ],
  'Giuseppe Arcimboldo': [
    'Born in Milan around 1526 and began by designing stained glass and tapestries.',
    'Served the Habsburg emperors in Vienna and Prague for some twenty-five years.',
    'Also staged court festivals, designing costumes and pageants.',
    'Largely forgotten for centuries, he was rediscovered by the Surrealists in the 20th century.'
  ],
  'Correggio': [
    'Born Antonio Allegri in the small town of Correggio, around 1489.',
    'Worked mainly in Parma, where he painted the dizzying dome frescoes of the cathedral.',
    'Admired for soft, glowing light and tender figures, he influenced Baroque ceiling painting.'
  ],
  'Raphael and Giulio Romano': [
    'Giulio Romano, born in Rome around 1499, was Raphael’s chief assistant.',
    'After Raphael’s death he finished several of his master’s commissions.',
    'He later moved to Mantua and designed and decorated the Palazzo Te for the Gonzaga.'
  ],
  'Perugino': [
    'Born Pietro Vannucci around 1450; he took his name from Perugia.',
    'Painted frescoes on the walls of the Sistine Chapel in the 1480s.',
    'Was the teacher of the young Raphael.'
  ],
  'Anne-Louis Girodet': [
    'Born in Montargis in 1767; a pupil of David who won the Prix de Rome in 1789.',
    'Drawn to poetry and dreamlike subjects, he bridged Neoclassicism and Romanticism.',
    'Also translated and wrote poetry himself.'
  ],
  'François Gérard': [
    'Born in Rome in 1770 to a French father and an Italian mother.',
    'A pupil of David, he became the most sought-after portraitist of Napoleon’s court.',
    'Was made a baron by Louis XVIII in 1819.'
  ],
  'Pierre-Narcisse Guérin': [
    'Born in Paris in 1774; he won the Prix de Rome in 1797.',
    'Taught both Géricault and Delacroix.',
    'Directed the French Academy in Rome from 1822 to 1828.'
  ],
  'Paul Delaroche': [
    'Born in Paris in 1797; he was a pupil of Antoine-Jean Gros.',
    'Famous for dramatic scenes of history, such as The Execution of Lady Jane Grey.',
    'Painted the huge mural of artists in the hemicycle of the École des Beaux-Arts.'
  ],
  'Antoine-Jean Gros': [
    'Born in Paris in 1771 and a pupil of David.',
    'Followed Napoleon’s armies and became their chief painter of campaigns.',
    'Painted the dome of the Panthéon in Paris and was made a baron.',
    'Drowned himself in the Seine in 1835, feeling outdated by the Romantics.'
  ]
};

const FACTS = {
  'mona-lisa': [
    'The sitter is generally identified as Lisa Gherardini, wife of the Florentine silk merchant Francesco del Giocondo; hence its Italian name, La Gioconda, and the French La Joconde.',
    'It is painted on a single panel of poplar wood, not on canvas.',
    'It is small: about 77 by 53 centimetres.',
    'Leonardo never handed it over to the family. He kept working on it for years and took it with him to France.',
    'It entered the French royal collection under François I, Leonardo’s last patron.',
    'Napoleon had it hung in his bedroom at the Tuileries Palace for a time.',
    'Leonardo built up the soft transitions of her face with many extremely thin glazes, a technique called sfumato, meaning “vanished like smoke”.',
    'She appears to have no eyebrows or eyelashes; whether they faded, were cleaned away, or were never painted is still debated.',
    'The horizon behind her does not line up: it sits lower on the left than on the right.',
    'On 21 August 1911 it was stolen by Vincenzo Peruggia, who had worked at the Louvre. It was recovered in Florence in December 1913.',
    'The theft and the newspaper frenzy around it did more than anything else to make it the world’s most famous painting.',
    'During the Second World War it was hidden in a series of châteaux, including Chambord.',
    'It has travelled abroad only rarely, to the United States in 1963 and to Japan in 1974.',
    'An acid attack in 1956 damaged its lower part; it has been shown behind protective glass ever since.'
  ],
  'wedding-at-cana': [
    'It is the largest painting in the Louvre, nearly 7 by 10 metres.',
    'It shows Christ’s first miracle, told in the Gospel of John: turning water into wine at a wedding.',
    'It was painted for the refectory, the monks’ dining hall, of the Benedictine monastery of San Giorgio Maggiore in Venice, designed by Palladio.',
    'Veronese’s contract asked for the work in about fifteen months and included his meals and a barrel of wine.',
    'More than 130 figures crowd the feast.',
    'The bride and groom are not in the middle: they sit at the far left end of the table.',
    'Christ sits at the centre, and directly above him a servant carves meat, a hint of his coming sacrifice.',
    'Tradition holds that the musicians in the foreground are portraits of Venetian painters, with Veronese in white and Titian in red.',
    'Napoleon’s troops took it from Venice in 1797. It was cut into pieces to be transported and sewn back together in Paris.',
    'After Napoleon’s fall it stayed in the Louvre; the Austrians accepted a large painting by Charles Le Brun in exchange.',
    'It hangs in the same room as the Mona Lisa, directly facing her.'
  ],
  'virgin-of-the-rocks': [
    'It was commissioned in 1483 by the Confraternity of the Immaculate Conception for its chapel in the church of San Francesco Grande in Milan.',
    'It was Leonardo’s first major commission after he moved to Milan.',
    'There are two versions: this one, generally thought to be the earlier, and a later one in the National Gallery, London.',
    'A long dispute over payment probably explains why this version went elsewhere and a second was painted for the chapel.',
    'It shows the Virgin, the infant Christ, the infant John the Baptist and an angel, usually identified as Uriel.',
    'The angel points toward John; in the London version that pointing hand is gone.',
    'There are no haloes here; haloes were added to the London version.',
    'The plants are drawn with a botanist’s accuracy and the rock formations are geologically plausible.',
    'The figures form a pyramid, a structure Leonardo used again and again.',
    'It was painted on wood and transferred to canvas in the early 19th century to save it.',
    'It probably entered the French royal collection in the early 16th century.'
  ],
  'belle-jardiniere': [
    'It shows the Virgin with the Christ Child and the young John the Baptist in a flowering meadow.',
    'The name, “the beautiful gardener”, was given much later, probably for the garden setting.',
    'Raphael painted it in Florence, shortly before leaving for Rome.',
    'It is signed and dated along the hem of the Virgin’s mantle, near her foot.',
    'The pyramid of figures shows how much Raphael learned from Leonardo in Florence.',
    'According to Vasari, Raphael left the blue of the Virgin’s drapery unfinished and it was completed by Ridolfo del Ghirlandaio.',
    'Behind the figures a calm lake and a small town fade into blue distance.',
    'The haloes are reduced to fine gold rings.',
    'It is painted in oil on a wooden panel.',
    'It was in the French royal collection by the time of François I.'
  ],
  'castiglione': [
    'The sitter, Baldassare Castiglione, was a diplomat and writer, author of The Book of the Courtier, a guide to the ideal gentleman.',
    'Raphael and Castiglione were close friends.',
    'The palette is almost all greys, blacks and whites, set off by his clear blue eyes.',
    'The calm three-quarter pose and folded hands recall the Mona Lisa.',
    'Castiglione wrote a Latin elegy in the voice of his wife, who consoles herself in his absence with Raphael’s portrait.',
    'When it was auctioned in Amsterdam in 1639, Rembrandt sketched it, then borrowed the pose for his own self-portraits.',
    'Rubens also made a copy of it.',
    'It passed through the collection of Cardinal Mazarin before entering that of Louis XIV.',
    'The plain background and soft light focus everything on the face.',
    'It is painted on canvas, about 82 by 67 centimetres.'
  ],
  'death-of-the-virgin': [
    'It was commissioned in 1601 by the papal lawyer Laerzio Cherubini for his chapel in Santa Maria della Scala in Rome.',
    'The Carmelite friars of the church rejected it.',
    'Critics objected to the Virgin’s swollen body, bare feet and ordinary features, very far from a serene, idealised death.',
    'A rumour, repeated by early writers, said the model was a drowned woman taken from the Tiber.',
    'Peter Paul Rubens, then working in Mantua, urged the Duke of Mantua to buy it.',
    'Before it left Rome in 1607 it was put on show for a week, and crowds came to see it.',
    'It later belonged to King Charles I of England.',
    'It entered the collection of Louis XIV in 1671.',
    'A great red curtain hangs above the scene, like a theatre drape.',
    'Mary Magdalene sits weeping in the foreground, her face hidden in her hands.',
    'There are almost no traditional signs of holiness here: only a faint, thin halo marks the Virgin.'
  ],
  'coronation-of-napoleon': [
    'It shows the ceremony in Notre-Dame de Paris on 2 December 1804.',
    'Napoleon had already crowned himself; here he is about to crown Joséphine.',
    'It is enormous, about 6.2 by 9.8 metres, with well over 100 figures.',
    'David first planned to show Napoleon crowning himself, then chose the gentler moment with Joséphine.',
    'Napoleon’s mother, Letizia, appears in a place of honour although she did not attend the ceremony.',
    'Pope Pius VII raises his hand in blessing; Napoleon is said to have asked David to change his original pose.',
    'Joséphine, then 41, is painted noticeably younger.',
    'David included himself, sketching in the gallery above the scene.',
    'He worked from a small model of the scene with figures, to plan the lighting and grouping.',
    'It was shown at the Salon of 1808, where Napoleon came to see it.',
    'David painted a second version, now at Versailles, in which one of Napoleon’s sisters wears a pink dress.'
  ],
  'oath-of-the-horatii': [
    'It was commissioned by the French crown for Louis XVI.',
    'David painted it in Rome in 1784 and showed it at the Salon of 1785, where it caused a sensation.',
    'It shows three Roman brothers, the Horatii, swearing to fight to the death against three champions of the town of Alba Longa.',
    'The story comes from the Roman historian Livy, but the oath itself is David’s invention.',
    'Their father holds up three swords for them to swear on.',
    'At right the women grieve: one sister is engaged to one of the enemy champions, and a wife is herself from the enemy family.',
    'Three arches divide the picture into three groups: sons, father, women.',
    'Hard straight lines for the men contrast with soft curves for the women.',
    'David made it larger than the size he had been commissioned to paint.',
    'It became a manifesto of Neoclassicism, and was later read as a call to duty and sacrifice for the nation.'
  ],
  'grande-odalisque': [
    'It was commissioned by Caroline Murat, Queen of Naples and sister of Napoleon.',
    'It was never delivered: the Murat regime fell in 1815.',
    'When it was shown at the Salon of 1819 critics complained her back had “two or three vertebrae too many”.',
    'The elongation is deliberate: Ingres stretched the body for the beauty of the curve.',
    'The long limbs and smooth shapes recall Mannerist painters such as Parmigianino.',
    'An odalisque was a woman of a harem; the fan of peacock feathers, turban and hookah are Orientalist props.',
    'Ingres never travelled to the East; he relied on books, prints and his imagination.',
    'Her cool, glancing look over her shoulder keeps the viewer at a distance.',
    'Ingres also painted a version almost entirely in shades of grey, now in New York.',
    'The Louvre acquired it in 1899.'
  ],
  'raft-of-the-medusa': [
    'In July 1816 the French frigate Méduse ran aground off the coast of West Africa.',
    'About 150 people were set adrift on a makeshift raft. After 13 days only 15 were rescued, and several of those died soon after.',
    'The survivors told of murder, madness and cannibalism on the raft.',
    'The captain owed his post to royal favour rather than experience, which made the wreck a political scandal for the restored monarchy.',
    'Géricault interviewed two survivors, Savigny and Corréard, and had a carpenter who had been on the raft build a scale model.',
    'He studied the sick and dying in hospitals and kept body parts in his studio to paint from.',
    'He shaved his head so he would not be tempted to go out while he worked.',
    'The young Delacroix posed for one of the figures, the man lying face down in the foreground with his arm stretched out.',
    'On the horizon is the tiny rescue ship, the Argus; the men at the top wave to it.',
    'It is huge, about 4.9 by 7.2 metres, and the figures are larger than life.',
    'It was first shown at the Salon of 1819 under the neutral title Scene of a Shipwreck.',
    'Géricault used bitumen in the dark passages, which has caused areas to darken and crack.',
    'The Louvre acquired it after his death in 1824.'
  ],
  'liberty-leading-the-people': [
    'It commemorates the July Revolution of 1830, three days of fighting in Paris that toppled King Charles X.',
    'Liberty is an allegory, not a real woman. She wears the red Phrygian cap of freedom and carries the tricolour flag.',
    'She later became a model for Marianne, the symbol of the French Republic.',
    'The towers of Notre-Dame rise through the smoke at the right.',
    'The man in the top hat has sometimes been said to be Delacroix himself; that is debated.',
    'The boy with two pistols is often linked to Gavroche, the street boy of Victor Hugo’s Les Misérables, written decades later.',
    'Delacroix wrote to his brother that if he had not fought for his country, at least he would paint for her.',
    'The government of Louis-Philippe bought it in 1831, then kept it out of public view for years as too inflammatory.',
    'It appeared on the French 100-franc banknote from 1978.',
    'In 2013 a visitor wrote on it with a marker at the Louvre-Lens; the ink was removed.',
    'A restoration in 2024 removed layers of yellowed varnish and brought back the original blues, whites and reds.'
  ],
  'death-of-sardanapalus': [
    'It was inspired by Lord Byron’s 1821 play Sardanapalus.',
    'The Assyrian king, his city besieged, orders his concubines, horses and treasures destroyed so his enemies get nothing.',
    'Sardanapalus lies calm on his bed, watching the slaughter he has ordered.',
    'Red dominates, and the composition tumbles down a great diagonal.',
    'It is very large, about 3.9 by 5 metres.',
    'Shown at the Salon of 1827 to 1828, it was widely attacked as chaotic and immoral.',
    'After the scandal Delacroix received few state commissions for a time.',
    'The bed is decorated with gilded elephant heads.',
    'Delacroix painted a smaller replica in 1844, now in Philadelphia.',
    'The Louvre acquired it only in 1921.',
    'It became a manifesto of Romanticism, the opposite of Ingres’s calm, drawn ideal.'
  ]
};
Object.assign(FACTS, {
  'pastoral-concert': [
    'For centuries it was attributed to Giorgione; most scholars now give it to the young Titian, who worked closely with him.',
    'Its French title is Le Concert champêtre, the country concert.',
    'Two clothed young men, one playing a lute, sit in the grass with two nude women.',
    'One woman holds a flute; the other pours water from a glass jug into a well.',
    'The men do not seem to notice the women, who may be nymphs or muses, visions of poetry rather than real companions.',
    'There is no clear story: it belongs to the Venetian tradition of the poesia, a painting meant to be felt like a poem.',
    'In the middle distance a shepherd tends his flock.',
    'The warm, golden late-afternoon light is typical of Venetian painting of the time.',
    'Louis XIV acquired it in 1671 from the banker and collector Everhard Jabach.',
    'Édouard Manet took it as a model for his scandalous Le Déjeuner sur l’herbe of 1863.',
    'It is painted in oil on canvas, about 105 by 137 centimetres.'
  ],
  'man-with-a-glove': [
    'No one knows for certain who the young man is.',
    'He seems to be in his twenties, dressed in black with a white shirt open at the neck.',
    'He wears a gold chain with a pendant and a ring, marks of wealth.',
    'One hand is gloved and holds the other glove; fine gloves were costly luxuries.',
    'His gaze drifts away from us, giving the portrait a quiet, inward mood.',
    'Titian signed it on the stone ledge at the lower right.',
    'The plain dark background makes the face and hands glow.',
    'It was painted around 1520, when Titian, in his early thirties, was already the leading painter in Venice.',
    'It was in the collection of Louis XIV.',
    'It is painted in oil on canvas, about one metre high.'
  ],
  'woman-with-a-mirror': [
    'A young woman arranges her long golden hair while a man holds two mirrors for her.',
    'One mirror is in front of her and a convex one behind, so she can see the front and back of her head at once.',
    'The idea of showing a figure from several sides at once was a painter’s answer to sculptors who claimed their art showed more.',
    'The theme of a beauty at her mirror also hints at vanity and the passing of youth.',
    'The sitters are unknown; an old story naming them as Alfonso d’Este and his mistress Laura Dianti has never been proved.',
    'Her chemise slips from her shoulder, and she holds a lock of hair in one hand.',
    'The reddish blonde of her hair was a Venetian ideal of beauty.',
    'It was painted around 1515, when Titian was still a young man.',
    'It belonged to King Charles I of England before entering the collection of Louis XIV.',
    'Several old copies and versions of the composition exist.'
  ],
  'entombment-titian': [
    'It shows Christ’s body carried to the tomb after the Crucifixion.',
    'Joseph of Arimathea and Nicodemus carry the body, helped by Saint John; the Virgin and Mary Magdalene follow.',
    'Christ’s face falls into shadow while light catches his torso.',
    'It was painted around 1520 for Federico Gonzaga, the Duke of Mantua.',
    'When the Gonzaga collection was sold in the 1620s it went to King Charles I of England.',
    'After Charles I was executed it passed to the banker Jabach and then, in 1671, to Louis XIV.',
    'The composition looks back to Raphael’s Entombment in Rome.',
    'Deep reds and a twilight sky set the mood of mourning.',
    'Many years later Titian painted the subject again for King Philip II of Spain.',
    'It is often counted among the masterpieces of his early maturity.'
  ],
  'madonna-of-the-rabbit': [
    'The Virgin holds a white rabbit, a symbol of purity and of new life.',
    'Saint Catherine of Alexandria holds the Christ Child out toward it.',
    'It was painted in 1530 for Federico Gonzaga, Duke of Mantua.',
    'A shepherd with his flock sits at the right, in a wide evening landscape.',
    'A basket of fruit, apples and grapes, lies on the grass; such fruit often alludes to the Fall and to the Eucharist.',
    'X-ray examination shows Titian changed the composition as he painted.',
    'The deep blue of the Virgin’s cloak was made with expensive ultramarine.',
    'It combines a holy subject with the intimacy of a country scene.',
    'It was in the French royal collection under Louis XIV.',
    'It is a fine example of Titian’s glowing Venetian colour.'
  ],
  'supper-at-emmaus': [
    'It tells the story from the Gospel of Luke in which two disciples recognise the risen Christ as he breaks bread.',
    'Veronese painted it around 1559.',
    'A whole Venetian family, the patrons, crowd around the holy scene.',
    'Children play with a dog in the foreground, unconcerned with the miracle.',
    'Mixing a sacred event with contemporary portraits was typical of Venetian taste.',
    'The family has never been identified with certainty.',
    'Classical columns and arches frame the meal, in the manner of Palladio.',
    'Its silvery light and clear colours are hallmarks of Veronese.',
    'It was in the collection of Louis XIV.',
    'It shows the moment of recognition, as Christ blesses the bread.'
  ],
  'st-anne': [
    'The Virgin sits on the lap of her mother, Saint Anne, and reaches toward the Christ Child, who grabs a lamb.',
    'The lamb foretells Christ’s sacrifice; Mary seems to hold him back from it.',
    'Leonardo worked on it for many years and left it unfinished at his death.',
    'Vasari says a cartoon of this theme drew crowds in Florence in 1501.',
    'A different drawing of the subject, the Burlington House Cartoon, is in the National Gallery, London.',
    'The figures form a tight pyramid against a landscape of icy blue mountains.',
    'In 1910 Sigmund Freud wrote about Leonardo, and one of his followers claimed to see a vulture hidden in the Virgin’s drapery.',
    'In 2008 faint drawings by Leonardo, including a horse’s head and a skull, were found on the back of the panel.',
    'Its cleaning in 2010 to 2012 was controversial, and two members of the advisory committee resigned.',
    'Cardinal Richelieu brought it from Italy and gave it to Louis XIII.',
    'It is painted in oil on poplar wood.'
  ],
  'st-john': [
    'It is probably Leonardo’s last painting, from around 1513 to 1516.',
    'Saint John the Baptist emerges from total darkness, smiling.',
    'He points upward, toward heaven and the coming of Christ.',
    'He holds a slender reed cross and wears an animal skin.',
    'His soft, androgynous features have puzzled viewers for centuries.',
    'It is often said that Leonardo’s companion Salaì was the model, but there is no proof.',
    'The pointing finger appears in other works by Leonardo, including The Last Supper.',
    'Leonardo took it with him to France.',
    'It passed to King Charles I of England and came back to France under Louis XIV.',
    'It is painted on a walnut panel.',
    'A careful cleaning in 2016 removed darkened varnish.'
  ],
  'belle-ferronniere': [
    'The sitter is unknown; she is often thought to be Lucrezia Crivelli, a mistress of Ludovico Sforza, Duke of Milan.',
    'It was painted in Milan, where Leonardo worked for the Sforza court.',
    'Its name came from a mix-up with another portrait, said to show a mistress of François I married to an ironmonger, a ferronnier.',
    'The band she wears across her forehead is now called a ferronnière, after this painting.',
    'Red light from her dress is reflected on the shadow of her cheek, a detail Leonardo observed closely.',
    'A stone ledge in front of her separates her from us.',
    'She looks past us, never meeting our eyes.',
    'Its attribution to Leonardo was once doubted; it is now widely accepted.',
    'In the 1920s a famous New York lawsuit was fought over a rival version claimed to be the original.',
    'It is painted on walnut, about 63 by 45 centimetres.'
  ],
  'st-michael': [
    'Pope Leo X commissioned it as a diplomatic gift for King François I of France.',
    'Saint Michael was the patron of the French royal Order of Saint Michael.',
    'It was sent in 1518 together with a large Holy Family by Raphael.',
    'Raphael signed and dated it on the hem of the saint’s tunic.',
    'Michael barely touches Satan, poised lightly on him with his lance ready.',
    'Behind them the ground breaks open into fire.',
    'Raphael’s workshop, including Giulio Romano, helped paint it.',
    'In the 18th century it was transferred from its wooden panel to canvas.',
    'The Louvre also has a tiny Saint Michael that Raphael painted some fifteen years earlier.',
    'Its spiralling pose was widely copied by later painters.'
  ],
  'old-man-grandson': [
    'The old man’s nose is swollen by rhinophyma, a skin condition painted without any flattery.',
    'The boy looks up at him with complete trust, and the old man looks back with tenderness.',
    'Neither sitter has been identified.',
    'A drawing of the old man, apparently made after his death, survives in the Nationalmuseum, Stockholm.',
    'The painting may have been made as a memorial after his death.',
    'Through the window a winding road leads to a landscape.',
    'Red clothes link the two figures across the generations.',
    'It is painted in tempera on a wooden panel.',
    'The Louvre acquired it in 1880.',
    'Its frank realism, set against such tenderness, makes it one of the most loved portraits of the Renaissance.'
  ],
  'crucifixion-mantegna': [
    'It is the central panel of the predella, the strip of small pictures beneath the main altarpiece of San Zeno in Verona.',
    'The altarpiece was commissioned by the abbot Gregorio Correr.',
    'Napoleon’s troops took the altarpiece to France in 1797.',
    'The main panels went back to Verona after 1815, but the predella stayed in France; the other two scenes are in Tours.',
    'Christ hangs between the two thieves on a rocky Golgotha.',
    'In the foreground soldiers gamble for Christ’s robe.',
    'Jerusalem appears on the hill behind.',
    'The sharp light and stony forms show Mantegna’s love of ancient sculpture.',
    'He was still in his twenties when he painted it.',
    'It is painted in tempera on a wooden panel.'
  ],
  'wignacourt': [
    'Alof de Wignacourt was Grand Master of the Knights of Malta.',
    'Caravaggio painted him in Malta around 1607 to 1608, while on the run after killing a man in Rome.',
    'He stands in armour, holding a commander’s baton.',
    'A page holds his plumed helmet and looks straight out at us.',
    'The suit of armour he wears is thought to survive in the Palace Armoury in Valletta.',
    'Wignacourt made Caravaggio a Knight of Malta in 1608.',
    'Within months Caravaggio was imprisoned after a fight, escaped, and was expelled from the order.',
    'It is one of very few formal portraits by Caravaggio.',
    'The contrast of dark background and gleaming metal is typical of his style.',
    'It entered the collection of Louis XIV.'
  ],
  'summer-arcimboldo': [
    'The head is made entirely of flowers and leaves, dozens of identifiable species.',
    'It belongs to a series of the Four Seasons; Spring is a young face, Winter an old, gnarled one.',
    'The Louvre set was painted in 1573 for Emperor Maximilian II as a gift for Augustus, Elector of Saxony.',
    'A companion series showed the Four Elements, and seasons and elements were meant to face one another.',
    'Behind the joke lies an imperial message: nature in harmony under Habsburg rule.',
    'Each flower was painted with a naturalist’s care.',
    'The collar is made of white flowers and the hair of blossoms.',
    'Arcimboldo was court painter to the Habsburgs in Vienna and Prague.',
    'The Louvre bought the set of four Seasons in 1964.',
    'His composite heads fascinated the Surrealists, who revived his reputation.'
  ],
  'mystic-marriage': [
    'Saint Catherine of Alexandria receives a ring from the infant Christ in a mystic marriage.',
    'The Virgin guides Christ’s hand toward Catherine’s finger.',
    'Saint Sebastian smiles at the right, holding his arrows.',
    'In the background are tiny scenes of the saints’ martyrdoms.',
    'The soft, smoky modelling shows Correggio’s debt to Leonardo.',
    'The intertwined hands form the centre of the composition.',
    'It is a small, intimate picture for private devotion.',
    'Correggio painted it in Parma in the 1520s.',
    'It belonged to Cardinal Mazarin before entering the collection of Louis XIV.',
    'It is painted on a wooden panel.'
  ],
  'isabel-requesens': [
    'The sitter was Isabel de Requesens, wife of the Spanish viceroy of Naples, Ramón de Cardona.',
    'She was celebrated as one of the beauties of her time.',
    'Cardinal Bibbiena commissioned it as a gift for King François I.',
    'Raphael sent an assistant to Naples to draw her; most of the painting is thought to be by Giulio Romano.',
    'For centuries it was wrongly called a portrait of Joanna of Aragon.',
    'Her red velvet dress is painted with great richness.',
    'Behind her a loggia opens onto a garden with a small figure.',
    'It was finished in 1518, two years before Raphael’s death.',
    'It became a model for grand court portraits of women.',
    'It has been in the French royal collection since the 16th century.'
  ],
  'apollo-marsyas': [
    'It was long called Apollo and Marsyas; it is now thought to show Apollo with the shepherd Daphnis.',
    'Apollo stands at the right, his lyre at his side, listening to a young musician playing pipes.',
    'For years it was believed to be by Raphael.',
    'The collector Morris Moore bought it in 1850 and campaigned to prove it a Raphael.',
    'The Louvre acquired it in 1883, and it is now given to Perugino, Raphael’s teacher.',
    'It is a small panel, painted around 1495.',
    'The calm Umbrian landscape stretches away behind the figures.',
    'The perfect balance and clarity are typical of Perugino.',
    'Its graceful figures show where Raphael learned his early style.',
    'It is painted on a wooden panel.'
  ]
});
Object.assign(FACTS, {
  'sabine-women': [
    'Roman legend: the Romans had carried off the Sabine women as wives. Years later the Sabines attacked Rome to take them back.',
    'Hersilia, at the centre in white, throws herself between her Roman husband Romulus and her Sabine father, Titus Tatius.',
    'Mothers hold up their babies between the fighters to stop the battle.',
    'David conceived it in 1795 while imprisoned after the fall of Robespierre, and finished it in 1799.',
    'It was read as a call for reconciliation among the French after the Terror.',
    'David and his wife, divorced during the Revolution, remarried in 1796.',
    'He defended the nude warriors in a pamphlet, citing the heroic nudity of ancient Greek art.',
    'He showed it for about five years in a paid exhibition in the Louvre, an unusual move that earned him a great deal.',
    'A mirror was placed opposite the painting so visitors could see themselves among the figures.',
    'The French state bought it in 1819, together with his Leonidas.'
  ],
  'leonidas': [
    'Leonidas, king of Sparta, waits with his men before the battle of Thermopylae in 480 BC, knowing they will die.',
    'His 300 Spartans held the narrow pass against the vast Persian army.',
    'Leonidas sits calmly at the centre, gazing upward.',
    'At the left a soldier carves into the rock the famous epitaph telling passers-by to go and tell Sparta that its men lie here, obedient to its laws.',
    'David began it around 1800 and finished it in 1814.',
    'Napoleon is said to have wondered why David would paint the losers of a battle.',
    'It was completed just as Napoleon’s empire collapsed, and was read as an image of patriotic sacrifice.',
    'The many nude figures express David’s ideal of Greek beauty.',
    'It is very large, nearly 4 by 5.3 metres.',
    'The French state bought it in 1819, with The Intervention of the Sabine Women.'
  ],
  'madame-recamier': [
    'Juliette Récamier was a celebrated beauty and hostess of one of the most brilliant salons in Paris.',
    'She was about 23 when David began it in 1800; her husband was a wealthy banker.',
    'David left it unfinished, apparently after she also commissioned a portrait from his pupil Gérard.',
    'She wears a simple white dress in the antique style, with bare feet.',
    'The setting is almost empty: a couch, a footstool and a tall lamp.',
    'Tradition says the young Ingres, then David’s pupil, painted the lamp.',
    'The kind of couch she reclines on is still called a récamier.',
    'The Louvre bought it at the sale of David’s studio in 1826.',
    'René Magritte parodied it in 1951, replacing her with a coffin.',
    'Its unfinished state makes it feel strikingly modern.'
  ],
  'atala': [
    'It illustrates Chateaubriand’s best-selling novel Atala, published in 1801.',
    'Atala, a young Christian woman of North America, poisoned herself rather than break a vow of chastity.',
    'Her lover Chactas clings to her legs while the hermit Father Aubry holds her shoulders.',
    'They bury her in a cave; a cross stands outside in the wilderness.',
    'Words from the Book of Job are carved into the rock of the cave.',
    'It was shown at the Salon of 1808 and was a great success.',
    'Pale light falls on Atala’s body as if she were already a saint.',
    'It joins Neoclassical drawing to Romantic feeling.',
    'Chateaubriand’s novel set the story in the forests of Louisiana.',
    'It was widely reproduced in prints.'
  ],
  'psyche-cupid': [
    'It is also called Psyche Receiving the First Kiss of Cupid.',
    'The story comes from The Golden Ass by the Roman writer Apuleius.',
    'Cupid is invisible to Psyche: she seems unaware of his kiss.',
    'A butterfly hovers above her head; in Greek, psyche means both soul and butterfly.',
    'It was shown at the Salon of 1798, when Gérard was 28.',
    'Some critics found its smooth porcelain finish cold.',
    'Psyche’s awkward, crossed arms suggest her innocence.',
    'A soft, misty landscape opens behind the figures.',
    'It shows David’s Neoclassicism turning toward grace and sentiment.',
    'It became one of the most reproduced images of its time.'
  ],
  'oedipus-sphinx': [
    'Ingres painted it in Rome in 1808 as a student work to send back to Paris.',
    'He reworked and enlarged it in 1827, hence the two dates.',
    'Oedipus answers the Sphinx’s riddle: what walks on four legs in the morning, two at noon and three in the evening? Man.',
    'Human bones and a foot lie at the bottom left, the remains of those who failed.',
    'In the background a terrified man flees.',
    'The city of Thebes appears in the distance.',
    'Oedipus’s body is modelled like an ancient statue.',
    'The Sphinx is half in shadow, only its breasts and claws lit.',
    'Ingres painted another, reversed version late in life, now in Baltimore.',
    'It shows the young Ingres already devoted to perfect contours.'
  ],
  'deluge': [
    'It shows not Noah’s Flood but an anonymous family fighting to survive a flood.',
    'A man clings to a breaking branch, carrying his old father on his back and gripping his wife’s hand.',
    'The wife holds a baby, while another child hangs on to her.',
    'The old father clutches a purse of gold, a sign of how useless wealth is in the face of disaster.',
    'It was shown at the Salon of 1806.',
    'In 1810 it won the Prix décennal, the prize for the best painting of the decade, ahead of David’s Sabine Women.',
    'The twisting bodies owe a lot to Michelangelo’s Deluge in the Sistine Chapel.',
    'The tall, vertical composition makes the fall seem imminent.',
    'Its terror and darkness foreshadow Romanticism.',
    'It is large, about 4.4 metres tall.'
  ],
  'marcus-sextus': [
    'Marcus Sextus is an invented Roman who returns from exile under the dictator Sulla.',
    'He finds his wife dead on her bed, and his daughter weeping at his knees.',
    'At the Salon of 1799 it was a huge success.',
    'Viewers saw it as an image of the émigrés returning to France after the Revolution.',
    'The stiff, frontal pose of Marcus Sextus gives the scene a frozen grief.',
    'His red cloak stands out against the dark room.',
    'Guérin had won the Prix de Rome in 1797.',
    'It shows the strong influence of David.',
    'Guérin was only about 25 when he painted it.',
    'Its theatrical staging was much admired by the public.'
  ],
  'massacre-at-chios': [
    'It shows the massacre of the Greek inhabitants of the island of Chios by Ottoman troops in 1822, during the Greek War of Independence.',
    'Tens of thousands were killed or sold into slavery.',
    'There is no hero: the foreground is filled with exhausted, wounded and dying victims.',
    'An old woman stares blankly, and a baby reaches for its dead mother’s breast.',
    'An Ottoman horseman at the right drags away a captive woman.',
    'It was shown at the Salon of 1824 and bought by the state.',
    'The painter Gros called it “the massacre of painting”.',
    'Delacroix is said to have retouched it after seeing John Constable’s The Hay Wain at the same Salon.',
    'It rallied support in France for the Greek cause, the same year Lord Byron died in Greece.',
    'It is large, about 4.2 metres tall.'
  ],
  'barque-of-dante': [
    'It was Delacroix’s first painting at the Salon, in 1822, when he was 24.',
    'It comes from Canto VIII of Dante’s Inferno.',
    'Dante, in a red hood, and the poet Virgil are ferried across the Styx by Phlegyas toward the burning city of Dis.',
    'The damned cling to the boat and bite at it.',
    'The drops of water on their bodies are painted with touches of pure colour side by side, long before the Impressionists.',
    'Its muscular bodies recall Michelangelo and Rubens.',
    'It owes much to Géricault’s Raft of the Medusa, for which Delacroix had posed.',
    'Gros praised it as “Rubens chastened”.',
    'The state bought it and hung it in the Musée du Luxembourg.',
    'Smoke and fire rise from the city in the background.'
  ],
  'charging-chasseur': [
    'It shows an officer of the Chasseurs of the Imperial Guard, Napoleon’s light cavalry, in the heat of a charge.',
    'Géricault showed it at the Salon of 1812, when he was 21, and won a gold medal.',
    'The model was an officer named Alexandre Dieudonné.',
    'The rider twists back in his saddle as his horse rears.',
    'The diagonal of horse and rider fills the canvas with movement.',
    'Smoke and fire from the battle surround them.',
    'It was shown at the height of the Empire, just before the disastrous Russian campaign.',
    'The energy of the brushwork owes much to Rubens.',
    'In 1814 Géricault showed it again beside The Wounded Cuirassier: glory and defeat side by side.',
    'It is large, nearly 3.5 metres tall.'
  ],
  'crusaders': [
    'It shows the Fourth Crusade in 1204, when the crusaders sacked Constantinople, a Christian city.',
    'Count Baldwin of Flanders rides at the centre, amid pleading inhabitants.',
    'King Louis-Philippe commissioned it for the Galleries of History at Versailles.',
    'It was shown at the Salon of 1841.',
    'The city and the waters of the Bosphorus stretch away behind.',
    'Its muted, smoky colours puzzled some critics.',
    'Baudelaire admired it deeply.',
    'It came to the Louvre in 1885, and a copy took its place at Versailles.',
    'An old man begs for mercy while a woman weeps over a dead body.',
    'It is very large, about 4 by 5 metres.'
  ],
  'women-of-algiers': [
    'It grew out of Delacroix’s visit to Algiers in 1832.',
    'He is said to have been allowed into a private household, a very rare chance for a European man.',
    'He made watercolour sketches on the spot and painted the picture in Paris.',
    'Three women sit in a dim room with a servant; a hookah stands on the floor.',
    'Its rich colours and patterned tiles and fabrics fascinated later painters.',
    'It was shown at the Salon of 1834 and bought by King Louis-Philippe.',
    'Delacroix painted a second version in 1849, now in Montpellier.',
    'Renoir admired it as one of the most beautiful paintings in the world.',
    'Picasso painted fifteen variations on it in 1954 and 1955.',
    'One of Picasso’s versions sold at auction in 2015 for about 179 million dollars.'
  ],
  'wounded-cuirassier': [
    'It shows a heavy cavalryman leaving the battlefield, leading his horse and looking back anxiously.',
    'He leans on his sword as he steps down a slope.',
    'Géricault painted it very quickly for the Salon of 1814.',
    'That Salon opened just after Napoleon’s first abdication.',
    'It was meant as a pendant to The Charging Chasseur: glory and defeat.',
    'The public, in no mood for military pictures, received it coldly.',
    'A stormy sky deepens the mood of defeat.',
    'The horse shies at the edge of the slope.',
    'It is large, about 3.6 metres tall.',
    'It anticipates the disillusion of the end of the Empire.'
  ],
  'young-martyr': [
    'A young Christian woman, her hands bound, floats dead on the river Tiber under the Roman emperor Diocletian.',
    'A soft halo shines above her head and is reflected in the water.',
    'Two figures watch from the dark bank behind.',
    'Delaroche painted it in 1855, the year before his death.',
    'His wife Louise, daughter of the painter Horace Vernet, had died young in 1845, and the picture is often seen as a lament for her.',
    'Its calm, dreamlike mood is far from the drama of his history paintings.',
    'It was enormously popular through engravings.',
    'Its subject recalls Shakespeare’s drowned Ophelia.',
    'It hangs here among the great Romantic canvases of Géricault and Delacroix.',
    'The palette is muted: night blues and greys around the pale figure.'
  ],
  'jaffa': [
    'It shows General Bonaparte visiting his plague-stricken soldiers in Jaffa in March 1799, during the campaign in Egypt and Syria.',
    'Bonaparte reaches out to touch a sick man’s sore, a gesture that recalls the old belief in the healing touch of kings.',
    'It was propaganda: rumours said Bonaparte had ordered sick soldiers poisoned during the retreat.',
    'An officer behind him covers his nose against the stench.',
    'The setting is a courtyard with Moorish arches, with a French flag on a tower behind.',
    'It was shown at the Salon of 1804, the year Napoleon became emperor.',
    'Fellow artists hung a laurel wreath on it in homage.',
    'Gros never went to the East; he worked from accounts and his imagination.',
    'Its exotic setting helped launch Orientalism in French painting.',
    'It is huge, about 5.2 by 7.2 metres.'
  ],
  'eylau': [
    'It shows Napoleon the morning after the battle of Eylau, in East Prussia, in February 1807, one of the bloodiest battles of the era.',
    'Gros won a competition for the commission against some two dozen other painters.',
    'Napoleon raises his eyes and hand, showing pity for the dead and wounded.',
    'Frozen corpses lie heaped in the snow in the foreground.',
    'A wounded Lithuanian soldier pleads for his life, thanking the emperor.',
    'Marshal Murat appears beside Napoleon in a fur-trimmed uniform.',
    'It was shown at the Salon of 1808.',
    'Its raw images of the dead foreshadow Romantic painting.',
    'It is very large, about 5.2 by 7.8 metres.',
    'It was meant to show the emperor as a man of compassion as much as victory.'
  ]
});
