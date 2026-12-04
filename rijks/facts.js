/* Facts for the Rijksmuseum walkthrough: about each painting, and about each artist. */
const ARTIST_FACTS = {
  'Rembrandt van Rijn': [
    'Born in Leiden in 1606, the son of a miller; his family name, van Rijn, refers to the river Rhine near the family mill.',
    'Moved to Amsterdam in the early 1630s and quickly became the city’s most fashionable portrait painter.',
    'Painted, drew and etched around eighty self-portraits over forty years.',
    'His wife Saskia died in 1642, the year he finished The Night Watch.',
    'Went bankrupt in 1656 and had to sell his house and collection; he died in Amsterdam in 1669.'
  ],
  'Bartholomeus van der Helst': [
    'Born in Haarlem around 1613 and worked in Amsterdam.',
    'For a time he was the most sought-after portrait painter in the city, valued for smooth, flattering likenesses.',
    'In the 18th century his Banquet was admired by some visitors even more than The Night Watch.'
  ],
  'Frans Hals': [
    'Probably born in Antwerp around 1582; his family moved to Haarlem when he was a child.',
    'Spent almost his whole career in Haarlem, painting portraits and lively character heads.',
    'His loose, visible brushwork was admired by Manet, Van Gogh and the Impressionists two centuries later.',
    'Despite his fame he was often short of money, and in old age received a small pension from the city.',
    'He died in Haarlem in 1666; the Frans Hals Museum there holds his greatest group portraits.'
  ],
  'Frans Hals and Pieter Codde': [
    'Frans Hals, born around 1582, spent his career in Haarlem and was famous for his bold, visible brushwork.',
    'Pieter Codde, born in 1599, was an Amsterdam painter known mainly for small scenes of soldiers and elegant parties.',
    'Codde finished this group portrait after Hals stopped work on it.'
  ],
  'Johannes Vermeer': [
    'Born in Delft in 1632; his father was a silk weaver, picture dealer and innkeeper.',
    'Only about thirty-four or thirty-five paintings are generally accepted as his.',
    'He and his wife Catharina had fifteen children, eleven of whom survived him.',
    'He died in 1675 aged 43, deep in debt, and was almost forgotten for two centuries.',
    'A French critic, Théophile Thoré-Bürger, rediscovered him in the 1860s and called him the Sphinx of Delft.'
  ],
  'Pieter de Hooch': [
    'Born in Rotterdam in 1629 and worked in Delft in the same years as Vermeer.',
    'Known for orderly Dutch homes and courtyards, often with a view through to another room or the street.',
    'Moved to Amsterdam around 1660; he died there in an asylum in 1684.'
  ],
  'Gerard ter Borch': [
    'Born in Zwolle in 1617, the son of an artist who trained him from childhood.',
    'Travelled to England, Italy and Spain, and painted the swearing of the Peace of Münster in 1648.',
    'Famous above all for the way he painted satin.'
  ],
  'Judith Leyster': [
    'Born in Haarlem in 1609, the daughter of a brewer.',
    'In 1633 she became one of the first women admitted as a master to the Haarlem painters’ guild of St Luke.',
    'For two centuries many of her paintings were sold as works by Frans Hals; her monogram was rediscovered in 1893.'
  ],
  'Gerrit Dou': [
    'Born in Leiden in 1613; at fourteen he became Rembrandt’s first pupil.',
    'Founded the Leiden school of fine painting, famous for minute detail.',
    'In his lifetime his small panels sold for more than almost any other Dutch painter’s.'
  ],
  'Jan Asselijn': [
    'Born around 1610, probably near Amsterdam; he had a crippled hand and was nicknamed Crabbetje, little crab.',
    'Spent years in Italy and France and painted sunlit Italian landscapes.',
    'Died in Amsterdam in 1652.'
  ],
  'Willem van de Velde the Younger': [
    'Born in Leiden in 1633, the son of the marine draughtsman Willem van de Velde the Elder.',
    'Father and son sailed with the Dutch fleet to record sea battles on the spot.',
    'In 1672 both moved to England, where King Charles II gave them a studio in the Queen’s House at Greenwich.'
  ],
  'Jacob van Ruisdael': [
    'Born in Haarlem around 1628, the nephew of the landscape painter Salomon van Ruysdael.',
    'Is widely regarded as the greatest Dutch landscape painter of the 17th century.',
    'Painted some 700 pictures: forests, dunes, waterfalls, beaches and his famous views of Haarlem.'
  ],
  'Hendrick Avercamp': [
    'Born in Amsterdam in 1585 and raised in Kampen.',
    'He was deaf and mute, and was known as de Stomme van Kampen, the mute of Kampen.',
    'Specialised in winter scenes during the coldest years of the Little Ice Age.'
  ],
  'Jan Steen': [
    'Born in Leiden around 1626, the son of a brewer; he also ran a brewery and later an inn.',
    'Married the daughter of the landscape painter Jan van Goyen.',
    'His scenes were so chaotic that the Dutch still call a messy household a Jan Steen household.',
    'He often painted himself and his family as the characters.'
  ],
  'Pieter Claesz': [
    'Born around 1597 near Antwerp and worked in Haarlem.',
    'A leading painter of the breakfast piece, a still life of a simple laid table.',
    'His son was the landscape painter Nicolaes Berchem.'
  ],
  'Willem Claesz Heda': [
    'Born in Haarlem around 1594 and lived there all his life.',
    'With Pieter Claesz he developed the restrained, nearly monochrome tonal still life.',
    'His tables often look as if the diners have just left in a hurry.'
  ],
  'Pieter Saenredam': [
    'Born in Assendelft in 1597, the son of an engraver.',
    'Became the first Dutch painter to specialise in portraits of real church interiors.',
    'He made measured drawings on site, often dated to the day, and sometimes painted the picture years later.'
  ]
};

const FACTS = {
  'night-watch': [
    'Its real subject is the militia company of District II under Captain Frans Banninck Cocq and his lieutenant, Willem van Ruytenburch.',
    'The name The Night Watch dates from the late 18th century, when darkened varnish made it look like a night scene. It is actually set in daylight.',
    'It was painted for the great hall of the Kloveniersdoelen, the headquarters of the musketeers’ militia in Amsterdam.',
    'In 1715 it was moved to Amsterdam Town Hall and trimmed on all four sides to fit between two doors. The left side lost the most, including two figures.',
    'A small copy made by Gerrit Lundens before the trimming shows what was cut away.',
    'Eighteen of the men paid to be included; their names are on a shield on the archway, added later.',
    'The girl in gold in the middle carries a dead chicken with prominent claws, the emblem of the musketeers.',
    'Rembrandt shows the company starting to move, rather than lined up in rows. Muskets are loaded, fired and blown out.',
    'It has been attacked three times: with a knife in 1911 and 1975, and with acid in 1990.',
    'During the Second World War it was rolled up and hidden, finally in a cave near Maastricht.',
    'Since 2019 it has been studied in a glass room in public view, in a project called Operation Night Watch.',
    'In 2021 AI-based reconstructions of the missing strips were displayed beside it for a few months.'
  ],
  'banquet-civic-guard': [
    'It celebrates the Peace of Münster of 1648, which ended the Eighty Years’ War between the Dutch Republic and Spain.',
    'The feast was held by the crossbowmen’s civic guard of Amsterdam.',
    'It is more than five and a half metres wide.',
    'Captain Cornelis Witsen holds the silver drinking horn of the guild, which still survives in the Rijksmuseum.',
    'The lieutenant, Jan van Waveren, shakes his hand as a sign of peace.',
    'A poem on the drum by Jan Vos celebrates the peace.',
    'Each sitter was a real Amsterdam citizen who paid to be included.',
    'Visitors in the 18th and 19th centuries often admired it more than The Night Watch, for its clarity and finish.',
    'The British painter Joshua Reynolds praised it as perhaps the finest group of portraits in the world.',
    'It hangs in the same gallery as The Night Watch.'
  ],
  'marten-soolmans': [
    'Rembrandt painted Marten Soolmans in 1634, the year after his marriage to Oopjen Coppit.',
    'Marten was about twenty, the son of a wealthy sugar refiner, and had studied law in Leiden.',
    'Full-length, life-size portraits were usually reserved for nobility. This young couple was making a statement.',
    'He wears the latest fashion: wide rosettes on his shoes, lace, and loose boot hose.',
    'He holds a glove, perhaps an allusion to the marriage.',
    'Marten died young, in 1641.',
    'For most of the 20th century the pair belonged to the Rothschild family in Paris.',
    'In 2016 the Rijksmuseum and the Louvre bought the two portraits together for 160 million euros.',
    'The museums agreed that the pair will always be shown side by side, alternating between Amsterdam and Paris.',
    'They are the only full-length pendant portraits Rembrandt ever painted.'
  ],
  'oopjen-coppit': [
    'Oopjen Coppit married Marten Soolmans in 1633.',
    'She stands in black silk, with a lace collar and a fan of black ostrich feathers.',
    'Her pearls and gold jewellery show the family’s wealth.',
    'She seems to step towards her husband, whose portrait hangs beside her.',
    'After Marten’s death she married again, to Maerten Daey, a former soldier.',
    'She lived until 1689, long after Rembrandt.',
    'The portraits were restored in 2018 and 2019, revealing much brighter colours and details.',
    'Her face is lit from the same direction as his, so the two pictures read as one scene.',
    'The canvas is life-size: just over two metres tall.',
    'Together with her husband’s portrait she is owned jointly by the Netherlands and France.'
  ],
  'merry-drinker': [
    'A man raises a glass of wine and an open hand, as if about to speak to us.',
    'He wears a medallion on a ribbon and holds a tall wine glass, a berkemeier.',
    'His identity is unknown; it may be a portrait or a character study.',
    'Hals painted it around 1629, at the height of his lively early style.',
    'Each stroke is left visible: the face, the hat and the hand are built from quick slashes of paint.',
    'The hand and the glass are painted with only a few strokes.',
    'Pictures like this, catching a passing moment, were new in Dutch painting.',
    'The Impressionists admired exactly this freedom of the brush.',
    'It entered the Rijksmuseum in 1816.',
    'Hals painted several similar laughing drinkers and musicians in the 1620s.'
  ],
  'isaac-massa-beatrix': [
    'It is usually identified as a marriage portrait of Isaac Massa and Beatrix van der Laen, who married in 1622.',
    'Massa was a merchant who traded with Russia and wrote about it; he was a friend of Hals.',
    'The couple are relaxed and smiling, unusual for a formal portrait of the time.',
    'Beatrix rests her hand on her husband’s shoulder, a sign of affection and trust.',
    'Ivy at their feet stands for faithfulness, and the thistle for the pains of love.',
    'In the background is a garden of love with a fountain and strolling couples.',
    'It is one of very few portraits Hals set in a landscape.',
    'Hals painted Massa again in later years.',
    'It is painted on canvas and is about 140 centimetres high.',
    'It came to the Rijksmuseum in 1852.'
  ],
  'jewish-bride': [
    'The title, The Jewish Bride, was given in the 19th century. No one knows who the couple were.',
    'They are probably shown as Isaac and Rebecca from the Bible, a story about married love.',
    'The man rests his hand on the woman’s breast, and she touches his hand lightly.',
    'The sleeves are painted with thick paint, laid on with the palette knife as well as the brush.',
    'The paint on the man’s sleeve stands out from the canvas like relief.',
    'Rembrandt painted it in his last years, around 1665.',
    'In 1885 Van Gogh sat in front of it in the newly opened Rijksmuseum for hours.',
    'He told a friend he would give ten years of his life to sit before it for a fortnight with only a crust of bread.',
    'X-rays show that Rembrandt changed the poses as he worked.',
    'It came to the Rijksmuseum with the collection of Adriaan van der Hoop.'
  ],
  'self-portrait-paul': [
    'Rembrandt painted himself as the apostle Paul in 1661, at the age of fifty-five.',
    'Paul is recognised by the letters he holds and the hilt of a sword, the sword of his martyrdom.',
    'Rembrandt had been bankrupt for five years when he painted it.',
    'His face is creased and questioning, with raised eyebrows.',
    'It is one of very few self-portraits in which he takes on another character.',
    'His turban is painted with thick, broad strokes.',
    'Around 1661 he painted a whole series of apostles and evangelists.',
    'Rembrandt’s self-portraits form a kind of autobiography over forty years.',
    'In 2015 it was one of the highlights of the exhibition Late Rembrandt.',
    'Its paint surface is rough and deeply worked, typical of his late style.'
  ],
  'titus-monk': [
    'The sitter is Rembrandt’s son Titus, born in 1641, the only one of Saskia’s children to survive infancy.',
    'He is dressed as a Franciscan friar, perhaps St Francis himself.',
    'Rembrandt was Protestant; the costume is a role, not a religious statement.',
    'Titus was about nineteen when it was painted.',
    'He helped run his father’s art business after the bankruptcy.',
    'Titus died in 1668, aged twenty-six, a year before his father.',
    'The hood and habit are painted in many shades of brown.',
    'The face looks down, lost in thought.',
    'Rembrandt painted and drew Titus many times, from childhood on.',
    'It is about 80 centimetres high.'
  ],
  'jeremiah': [
    'The prophet Jeremiah mourns the destruction of Jerusalem, which he had foretold.',
    'Behind him, small and in the distance, the city is in flames.',
    'He leans on a large book, perhaps his own prophecies.',
    'Gold and silver vessels lie beside him.',
    'Rembrandt painted it in 1630, aged twenty-four, still in his home town of Leiden.',
    'The light falls on the prophet’s head and robe, while the rest stays in shadow.',
    'It is painted on an oak panel, which Rembrandt often used in his early years.',
    'The small size, under sixty centimetres tall, rewards close looking.',
    'It already shows his gift for capturing grief and inner thought.',
    'The glow of the burning city is one of the earliest of his dramatic light effects.'
  ],
  'threatened-swan': [
    'A swan rears up to defend its nest against a dog swimming towards it from the left.',
    'In 1800 it was the first painting bought by the Nationale Kunst-Galerij, the forerunner of the Rijksmuseum.',
    'Later someone added words to the picture, turning it into a political allegory.',
    'The egg is labelled Holland, the swan is called the Grand Pensionary, and the dog is the enemy of the state.',
    'The swan was taken to stand for Johan de Witt, the statesman murdered in 1672, defending the country.',
    'Those words were not Asselijn’s idea. He died in 1652, years before those events.',
    'It is among the first life-size animal paintings in Dutch art.',
    'The swan is shown at roughly life size, its wings spread wide.',
    'Asselijn had worked in Italy, and the warm evening light reflects that.',
    'It hangs near the start of the Gallery of Honour.'
  ],
  'meagre-company': [
    'It shows the militia company of Captain Reynier Reael and Lieutenant Cornelis Michielsz Blaeuw.',
    'The officers commissioned it from Frans Hals in 1633.',
    'Hals lived in Haarlem and was expected to paint in Amsterdam, about a day’s journey away.',
    'He began, then refused to keep travelling; the company turned to someone else.',
    'Pieter Codde of Amsterdam completed it in 1637.',
    'You can see the difference: the figures on the left are in Hals’s loose style, those on the right smoother, in Codde’s.',
    'The nickname The Meagre Company comes from the lean figures of several of the men.',
    'It is more than four metres wide.',
    'The standing figures are life-size.',
    'It is the only militia group portrait Hals made for Amsterdam.'
  ],
  'syndics': [
    'The Staalmeesters were inspectors who tested the quality of dyed cloth against samples called staal.',
    'Five syndics sit at a table covered with a rich Persian rug; their servant stands behind them without a hat.',
    'They look up as if interrupted, which makes us feel we have just entered the room.',
    'Rembrandt painted it in 1662, in his late years.',
    'X-rays show he changed the position of the servant several times.',
    'The table is seen from below, because the picture was meant to hang high in the guild’s hall.',
    'The real men are known by name, and records show their terms of office.',
    'Their black clothes are painted in many different blacks.',
    'A version of this image was used for decades on boxes of Dutch Masters cigars.',
    'It belongs to the City of Amsterdam and is on long-term loan to the Rijksmuseum.'
  ],
  'cannon-shot': [
    'A Dutch warship fires a salute, perhaps signalling its departure.',
    'The smoke from the gun drifts across the still water.',
    'The water is flat calm, with near-perfect reflections.',
    'Van de Velde the Younger was one of the greatest marine painters of the age.',
    'He studied ships closely and could render rigging and flags exactly.',
    'His father made drawings of naval battles from a small boat in the middle of the action.',
    'It was painted around 1680, after he had moved to England.',
    'The ship flies the flag of an admiral.',
    'Small rowing boats in the foreground give the scale.',
    'It belongs to the City of Amsterdam and is on long-term loan to the Rijksmuseum.'
  ],
  'windmill': [
    'It shows a windmill at Wijk bij Duurstede, a town on the river Lek.',
    'Ruisdael chose a low viewpoint, so that the mill towers against the sky.',
    'The sky takes up more than half the picture, with heavy clouds and patches of light.',
    'Three women walk along the path by the water.',
    'A sailing boat glides on the river behind.',
    'It is often called the most famous Dutch landscape painting.',
    'It was painted around 1668 to 1670.',
    'The town’s castle and church tower appear on the left.',
    'It came to the Rijksmuseum with the collection of Adriaan van der Hoop.',
    'Wooden posts in the water are a breakwater protecting the bank.'
  ],
  'milkmaid': [
    'A kitchen maid pours milk into a bowl, in a corner of a room lit from the left.',
    'Vermeer painted it around 1660, when he was in his late twenties.',
    'It is small: only about 45 by 41 centimetres.',
    'Scans in 2019 showed that he had painted out a clothes basket on the floor and a jug holder on the wall.',
    'Tiny dots of thick paint make the bread crust glitter.',
    'There is a nail and the hole of another nail in the wall above her.',
    'At her feet stands a foot-warmer, a box with a pot of hot coals.',
    'The tiles along the floor show Cupid and a man with a staff.',
    'Her apron is painted with costly natural ultramarine.',
    'In 1908 the Rijksmuseum bought it from the Six collection, after a public debate about its price.'
  ],
  'little-street': [
    'It shows houses in Delft, the town where Vermeer lived all his life.',
    'In 2015 a researcher used a 17th-century tax register to identify the place as Vlamingstraat 40 and 42.',
    'The house on the right may have belonged to Vermeer’s aunt, who sold tripe.',
    'One woman sews in a doorway, another bends over a barrel in the passage, and two children play on the pavement.',
    'It is one of only two townscapes by Vermeer; the other is the View of Delft in The Hague.',
    'The cracks and repairs in the brickwork are painted with great care.',
    'The vine climbing the wall on the left now looks bluish; a yellow glaze has faded.',
    'It was given to the Rijksmuseum in 1921 by Henri Deterding, head of Royal Dutch Shell.',
    'It is about 54 centimetres high.',
    'The houses themselves no longer stand.'
  ],
  'woman-reading-letter': [
    'A young woman in a blue jacket reads a letter by an unseen window on the left.',
    'Behind her hangs a map of Holland and West Friesland.',
    'The map may hint that the writer is far away.',
    'Some think she is pregnant; others say the shape is just the fashion of the jacket.',
    'There is no window, no source of light we can see: only its effect.',
    'Shadows on the white wall are painted in blue.',
    'A restoration in 2010 to 2011 removed old varnish and revealed the bright blue.',
    'It was painted around 1663.',
    'It came to the Rijksmuseum with the collection of Adriaan van der Hoop.',
    'The chairs have lion-head finials, which also appear in other Vermeers.'
  ],
  'love-letter': [
    'We look through a dark doorway into a bright room where a maid has just handed her mistress a letter.',
    'The mistress holds a cittern, a stringed instrument associated with love.',
    'Behind them a seascape hangs on the wall: a calm sea was thought to mean a happy love.',
    'Slippers and a broom lie in the foreground, perhaps signs of neglected housework.',
    'The black and white floor tiles pull the eye into the room.',
    'In 1971 it was stolen while on loan to Brussels and cut from its frame.',
    'The thief demanded money for refugees from the war in Bangladesh.',
    'It was recovered after a few weeks, damaged, and restored.',
    'It was painted around 1669 to 1670.',
    'It was bought by the museum in 1893.'
  ],
  'linen-chest': [
    'Two women put clean, folded linen away in a large carved cupboard.',
    'In the background a child plays with a stick and ball in the doorway.',
    'Through the doorway we see across the street to the houses opposite.',
    'A clean, orderly house was a source of pride in the Dutch Republic.',
    'De Hooch painted it in 1663, by then in Amsterdam.',
    'The floor tiles help to build a deep, clear space.',
    'A picture of a landscape hangs above the cupboard.',
    'Linen was one of the most valuable things a household owned.',
    'It belongs to the City of Amsterdam and is on long-term loan to the Rijksmuseum.',
    'The scene is a celebration of everyday domestic life.'
  ],
  'gallant-conversation': [
    'A woman in a shining satin dress stands with her back to us.',
    'A young man in uniform speaks to her, while an older woman sips wine.',
    'In the 18th century it was known as The Paternal Admonition, as if a father were scolding his daughter.',
    'Today many read the scene differently, possibly as a brothel scene with a coin in the man’s raised hand.',
    'The German writer Goethe described it in his novel Elective Affinities.',
    'Ter Borch painted another version, now in Berlin.',
    'The silver-grey satin is one of the most admired passages of painting in the museum.',
    'A small dog sits on the floor on the right.',
    'It was painted around 1654.',
    'The man’s face is barely seen; the woman’s not at all.'
  ],
  'serenade': [
    'A young man plays the lute, singing with his head thrown back.',
    'He looks out at us as if we were his audience.',
    'Judith Leyster painted it in 1629, at about twenty.',
    'It is painted on an oak panel.',
    'For years many of her works were attributed to Frans Hals.',
    'Her monogram, her initials joined with a star, refers to her name: a leister, or lodestar.',
    'She ran her own workshop with pupils.',
    'Strong light from the left catches his face and sleeve.',
    'It is small, only about 45 centimetres tall.',
    'His feathered hat and slashed sleeves are theatrical costume.'
  ],
  'night-school': [
    'Children study at night in a schoolroom lit by four separate candles and an oil lamp.',
    'Each light source casts its own glow and shadows.',
    'A girl stands at the front reading; a teacher helps a pupil.',
    'Dou was famous for candlelit scenes, which were very difficult to paint.',
    'He was said to wait for the dust to settle in his studio before starting to paint.',
    'It was painted around 1660 to 1665.',
    'It is painted on an oak panel.',
    'It came to the Rijksmuseum in 1808.',
    'The tiny details reward looking with a magnifying glass, just as Dou worked.',
    'Pictures of schools were also a way of praising education.'
  ],
  'winter-landscape': [
    'Hundreds of people skate, slide, fish and fall on a frozen river.',
    'It was painted around 1608, during the Little Ice Age, when winters in Europe were especially cold.',
    'People of every class appear: a well-dressed couple, a farmer with a sledge, children, a man relieving himself.',
    'A dead horse lies on the left, with crows, a reminder of the hardship of winter.',
    'Avercamp drew skaters from life and reused the drawings in many paintings.',
    'The horizon is high, as in Flemish landscapes, so we look down on the crowd.',
    'He was deaf and mute, and observation was his language.',
    'It is painted on an oak panel.',
    'It came to the Rijksmuseum in 1897.',
    'Golf on ice, called kolf, is being played by some of the figures.'
  ],
  'merry-family': [
    'A large family sings, drinks and smokes around a table.',
    'A note on the mantelpiece gives the moral: as the old sing, so pipe the young.',
    'Even a small boy is being taught to smoke a pipe.',
    'Steen meant it as a warning that children copy their parents’ bad habits.',
    'The man playing the bagpipes in the background may be Steen himself.',
    'It was painted in 1668.',
    'A dog in the foreground looks for scraps.',
    'Children in the picture include a baby in a high chair.',
    'It came to the Rijksmuseum with the collection of Adriaan van der Hoop.',
    'The Dutch still say een huishouden van Jan Steen, a Jan Steen household, for a chaotic home.'
  ],
  'feast-st-nicholas': [
    'On the eve of St Nicholas, 5 December, Dutch children received presents in their shoes.',
    'A little girl clutches a doll of St John and a bucket of sweets.',
    'Her brother cries: he has found only a birch rod in his shoe, the punishment for naughty children.',
    'Behind him, his grandmother beckons from the curtain, perhaps with a present she has hidden.',
    'Another boy holds the baby up to point at the chimney, where St Nicholas was thought to come in.',
    'The feast was banned at times by Protestant authorities as a Catholic tradition, but families went on celebrating.',
    'Gingerbread, waffles and a special bread called duivekater lie around.',
    'Steen was a Catholic.',
    'It was painted around 1665 to 1668.',
    'It came to the Rijksmuseum in 1809.'
  ],
  'turkey-pie': [
    'A pie is crowned with the turkey whose meat is inside, its feathers arranged on top.',
    'Pieter Claesz painted it in 1627.',
    'Turkeys had come to Europe from the Americas and were still exotic.',
    'Also on the table: oysters, olives, a lemon, a Chinese porcelain bowl and a glass of wine.',
    'The table and its contents show wealth from global trade.',
    'Each object has its own texture: the crust, the porcelain, the glass.',
    'The objects may also carry a reminder that worldly pleasure does not last.',
    'It is painted on an oak panel, 75 centimetres high.',
    'Claesz was one of the founders of the Haarlem breakfast piece.',
    'A silver jug and a tall wine glass called a roemer stand at the back.'
  ],
  'gilt-cup': [
    'A meal seems interrupted: a glass knocked over, a lemon half-peeled, a knife on the edge of the table.',
    'The tall gilded cup with a lid is a bokaal, a ceremonial drinking cup.',
    'Heda painted it in 1635 in Haarlem.',
    'The colours are restrained: greys, golds and whites, the so-called tonal phase of Dutch still life.',
    'The reflections in the pewter and glass show the window of the room.',
    'Oysters were seen as a delicacy and also linked with temptation.',
    'The overturned glass may refer to the fragility of life.',
    'The tablecloth shows crisp folds where it was pressed.',
    'It is painted on an oak panel.',
    'The half-peeled lemon hangs over the table edge, a favourite test of skill.'
  ],
  'sint-odolphuskerk': [
    'It shows the interior of the church in Assendelft, the village where Saenredam was born.',
    'His father, the engraver Jan Saenredam, is buried here; his gravestone lies in the floor in the foreground.',
    'Saenredam made a drawing on site in 1634 and painted this picture fifteen years later, in 1649.',
    'The church had been stripped of Catholic images after the Reformation and whitewashed.',
    'The wooden barrel roof and the pulpit stand out against the white walls.',
    'A few tiny figures listen to a sermon, showing the scale of the space.',
    'Saenredam was praised for accuracy, but he sometimes altered proportions to make the space look grander.',
    'It is painted on an oak panel.',
    'It came to the Rijksmuseum with the collection of Adriaan van der Hoop.',
    'The church still stands in Assendelft today.'
  ]
};
