/* The Salon of 1787: the Académie royale's exhibition in the Salon Carré, 25 August to 23 September 1787.
   The last Salon of the old regime. Pictures were hung frame to frame from the dado to the cornice, as in
   Pietro Antonio Martini's engraving of the room. Only pictures known to have been shown are reproduced;
   the rest of the wall is suggested by indistinct canvases. Sizes marked ~ are approximate. */
const SALON = {
  year: '1787', room: 'carre',
  title: 'The Salon of 1787', sub: 'Académie royale de peinture et de sculpture',
  when: '25 August to 23 September 1787',
  blurb: 'Every second year the Academy filled this room with new work, frame against frame up to the cornice. Crowds of every class came in free. This was the last Salon before the Revolution: David’s Socrates hung here, and Vigée Le Brun’s portrait of the queen arrived late, after the empty frame left for it drew jeers.',
  ref: 'Pietro Antonio Martini, Exposition au Salon du Louvre en 1787, etching. Public domain, via Wikimedia Commons.',
  works: [
    { id: 'pont-du-gard', artist: 'Hubert Robert', title: 'The Pont du Gard', date: '1787', w: 2.459, h: 2.42, wall: 'N', note: 'One of four Principal Monuments of France painted for Louis XVI.' },
    { id: 'marie-antoinette', artist: 'Élisabeth Vigée Le Brun', title: 'Marie Antoinette and Her Children', date: '1787', w: 2.147, h: 2.75, wall: 'N', note: 'Delivered late; the empty frame hung in its place drew the jibe “Voilà le déficit”.' },
    { id: 'arc-orange', artist: 'Hubert Robert', title: 'The Arch and Theatre of Orange', date: '1787', w: 2.508, h: 2.42, wall: 'N', note: 'Principal Monuments of France.' },
    { id: 'vigee-julie', artist: 'Élisabeth Vigée Le Brun', title: 'Self-Portrait with Her Daughter Julie', date: '1786', w: 0.79, h: 1.05, wall: 'N', note: 'Shown as “maternal tenderness”.' },
    { id: 'espagnac', artist: 'Élisabeth Vigée Le Brun', title: 'The Comte d’Espagnac', date: '1786', w: 0.621, h: 0.74, wall: 'N', approx: true },
    { id: 'vestier-riesener', artist: 'Antoine Vestier', title: 'Jean-Henri Riesener, cabinetmaker', date: '1786', w: 1.036, h: 1.29, wall: 'N', approx: true },
    { id: 'delaporte-carafe', artist: 'Henri-Horace Roland de la Porte', title: 'Still Life with a Carafe of Barley Water', date: '1787', w: 0.791, h: 0.64, wall: 'N', approx: true },
    { id: 'david-socrates', artist: 'Jacques-Louis David', title: 'The Death of Socrates', date: '1787', w: 1.973, h: 1.295, wall: 'S', note: 'The sensation of the Salon.' },
    { id: 'peyron-socrates', artist: 'Jean-François-Pierre Peyron', title: 'The Death of Socrates', date: '1787', w: 1.423, h: 0.98, wall: 'S', note: 'The rival version, commissioned by the king; David’s eclipsed it.' },
    { id: 'vien-hector', artist: 'Joseph-Marie Vien', title: 'The Farewell of Hector and Andromache', date: '1786', w: 3.78, h: 2.9, wall: 'S', approx: true },
    { id: 'vernet-harbour', artist: 'Joseph Vernet', title: 'A Mediterranean Harbour at Sunset', date: '1787', w: 1.305, h: 0.98, wall: 'S', approx: true },
    { id: 'vernet-bathers', artist: 'Joseph Vernet', title: 'Bathers in a Cave', date: '1787', w: 1.434, h: 0.98, wall: 'S', approx: true },
    { id: 'labille-elisabeth', artist: 'Adélaïde Labille-Guiard', title: 'Madame Élisabeth', date: '1787', w: 0.647, h: 0.78, wall: 'S', approx: true },
    { id: 'vestier-brenet', artist: 'Antoine Vestier', title: 'Nicolas-Guy Brenet, painter', date: '1786', w: 0.965, h: 1.29, wall: 'S', approx: true },
    { id: 'maison-carree', artist: 'Hubert Robert', title: 'The Maison Carrée, Arenas and Tour Magne at Nîmes', date: '1787', w: 2.455, h: 2.42, wall: 'E', note: 'Principal Monuments of France.' },
    { id: 'temple-diane', artist: 'Hubert Robert', title: 'Interior of the Temple of Diana at Nîmes', date: '1787', w: 2.455, h: 2.42, wall: 'E', note: 'Principal Monuments of France.' },
    { id: 'pezay-rouge', artist: 'Élisabeth Vigée Le Brun', title: 'The Marquise de Pezay and the Marquise de Rougé with Her Sons', date: '1787', w: 1.558, h: 1.23, wall: 'E' },
    { id: 'vestier-doyen', artist: 'Antoine Vestier', title: 'Gabriel-François Doyen, painter', date: '1786', w: 0.959, h: 1.29, wall: 'E', approx: true },
    { id: 'vincent-henri', artist: 'François-André Vincent', title: 'The Farewell of Henri IV and Gabrielle d’Estrées', date: '1787', w: 1.058, h: 1.32, wall: 'W', approx: true },
    { id: 'wertmuller-campan', artist: 'Adolf Ulrik Wertmüller', title: 'Henri Bertholet-Campan with His Dog Aline', date: '1786', w: 0.856, h: 1.08, wall: 'W', approx: true },
    { id: 'beon', artist: 'Élisabeth Vigée Le Brun', title: 'The Comtesse de Béon', date: '1787', w: 0.718, h: 0.92, wall: 'W', approx: true }
  ]
};
