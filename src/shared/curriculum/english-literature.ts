import { englishLiterature as config } from "../subjects/english-literature";
import { PROSE_THEMES } from "./literature-texts";
import type { OptionDef, SubjectDef, TopicDef, UnitDef } from "./types";

// Pearson Edexcel International Advanced Level in English Literature (YET01), International Advanced
// Subsidiary XET01. Specification Issue 7, first teaching September 2015, and its Appendix 5 with the
// prescribed texts and poems. Set texts are options: the student picks them and none is picked for
// them. The codes of texts and topics are this app's own, because the specification has none. The
// topics of a text follow the features the specification says to study.

const SPEC_NOTE = "Compared with the Pearson Edexcel IAL English Literature specification, Issue 7, and its list of prescribed texts.";
const SERIES = ["January", "June"];

const AO1 = "AO1 Articulate informed, personal and creative responses to literary texts, using associated concepts and terminology, and coherent, accurate written expression";
const AO2 = "AO2 Analyse ways in which meanings are shaped in literary texts";
const AO3 = "AO3 Demonstrate understanding of the significance and influence of the contexts in which literary texts are written and received";
const AO4 = "AO4 Explore connections across literary texts";
const AO5 = "AO5 Explore literary texts informed by different interpretations";

const teaching = [
  "Mark schemes are levels-based. Build one argument that answers the question from start to finish.",
  "Use short quotations inside your own sentences and explain how the writer's choices shape meaning.",
  "The exam is open book, but there is little time to search. Know where the important passages are.",
  "Do not retell the story. Every paragraph makes a point about the question.",
];

// ---------------------------------------------------------------- set texts

const prose = (code: string, title: string, author: string, heading?: string): OptionDef => ({
  code,
  title: `${title}, ${author}`,
  group: "prose",
  ...(heading ? { heading } : {}),
  verification: "spec-verified",
  topics: [
    { code: `${code}.1`, title: `Characters in ${title}`, points: ["Characterisation: how the writer presents the characters and their relationships.", "How characters express attitudes and values."], subtopics: [] },
    { code: `${code}.2`, title: `Themes in ${title}`, points: ["The themes of the novel and how the writer develops them."], subtopics: [] },
    { code: `${code}.3`, title: `Form and structure of ${title}`, points: ["Form and structure, including the order of events and the setting.", "Voice: who tells the story and how."], subtopics: [] },
    { code: `${code}.4`, title: `Language of ${title}`, points: ["Language choices and grammatical structure.", "Imagery, symbols and motifs.", "Use of dialogue."], subtopics: [] },
    { code: `${code}.5`, title: `Contexts of ${title}`, points: ["The contexts in which the novel was written and is set, and how they influence its meaning."], subtopics: [] },
  ],
});

const play = (group: string) => (code: string, title: string, author: string): OptionDef => ({
  code,
  title: author ? `${title}, ${author}` : title,
  group,
  verification: "spec-verified",
  topics: [
    { code: `${code}.1`, title: `Characters in ${title}`, points: ["Characterisation: how the playwright presents the characters and their relationships."], subtopics: [] },
    { code: `${code}.2`, title: `Themes in ${title}`, points: ["The themes of the play and how the playwright develops them."], subtopics: [] },
    { code: `${code}.3`, title: `Form and stagecraft of ${title}`, points: ["Form and structure.", "Stage directions and stagecraft, for example lighting, sets and props."], subtopics: [] },
    { code: `${code}.4`, title: `Language of ${title}`, points: ["Language choices.", "Imagery, symbols and motifs.", "Tone and mood."], subtopics: [] },
    { code: `${code}.5`, title: `Contexts and interpretations of ${title}`, points: ["The contexts in which the play was written and received.", "Different interpretations by audiences and readers, and what they add to your own view."], subtopics: [] },
  ],
});

// ---------------------------------------------------------------- Unit 1

/** The prescribed poems from Poems of the Decade, in the order of the list, with the page in the anthology. */
const POEMS: [string, string, number][] = [
  ["Eat Me", "Patience Agbabi", 3],
  ["Chainsaw Versus the Pampas Grass", "Simon Armitage", 6],
  ["Material", "Ros Barber", 10],
  ["History", "John Burnside", 25],
  ["An Easy Passage", "Julia Copus", 37],
  ["The Deliverer", "Tishani Doshi", 43],
  ["The Map Woman", "Carol Ann Duffy", 47],
  ["The Lammas Hireling", "Ian Duhig", 51],
  ["To My Nine-Year-Old Self", "Helen Dunmore", 52],
  ["A Minor Role", "U A Fanthorpe", 57],
  ["The Gun", "Vicki Feaver", 62],
  ["The Furthest Distances I’ve Travelled", "Leontia Flynn", 64],
  ["Giuseppe", "Roderick Ford", 66],
  ["Out of the Bag", "Seamus Heaney", 81],
  ["Effects", "Alan Jenkins", 92],
  ["Genetics", "Sinéad Morrissey", 125],
  ["From the Journal of a Disappointed Man", "Andrew Motion", 127],
  ["Look We Have Coming to Dover!", "Daljit Nagra", 129],
  ["Please Hold", "Ciaran O’Driscoll", 132],
  ["On Her Blindness", "Adam Thorpe", 170],
  ["Ode on a Grayson Perry Urn", "Tim Turnbull", 172],
];

const poetry: TopicDef = {
  code: "A",
  title: "Post-2000 poetry",
  summary: "The 21 prescribed poems from Poems of the Decade: An Anthology of the Forward Books of Poetry 2002–2011.",
  subtopics: [
    ...POEMS.map(([title, poet, page], i) => ({
      code: `A.${i + 1}`,
      title: `${title}, ${poet}`,
      points: [`Page ${page} of the anthology.`, "Theme, voice, tone and mood.", "Form and structure, rhyme and rhythm.", "Language choices, imagery, symbols and motifs."],
    })),
    { code: "A.22", title: "Comparing two poems", points: ["The essay names one poem. You choose the second from the prescribed list.", "Make connections between poems: themes, language and imagery, and other poetic techniques."] },
  ],
};

export const Literature1: UnitDef = {
  id: "WET01",
  shortCode: "Unit 1",
  name: "Post-2000 poetry and prose",
  subjectId: "english-literature",
  level: "AS",
  kind: "literature",
  defaultStatus: "included",
  assessment: {
    paperCode: "WET01/01",
    durationMinutes: 120,
    marks: 50,
    choice: true,
    format: "Open book. Section A: one essay from a choice of two that compares a named poem with a second poem you choose (25 marks). Section B: one essay from a choice of two on your prose text (25 marks).",
    series: SERIES,
    weighting: "50% of IAS, 25% of IAL",
    assessmentObjectives: [AO1, AO2, `${AO3} (Section B)`, `${AO4} (Section A)`],
  },
  verification: "spec-verified",
  verificationNote: SPEC_NOTE,
  teachingNotes: [...teaching, "Section A does not assess context. Section B does."],
  topics: [
    poetry,
    {
      code: "S",
      title: "Essay skills",
      subtopics: [
        { code: "S.1", title: "Argument and terminology", points: ["Communicate clearly and construct a critical argument.", "Use literary concepts and terminology with understanding.", "Refer to texts accurately."] },
        { code: "S.2", title: "Poetic form and technique", points: ["Form and structure, rhyme and rhythm.", "Imagery, symbols and motifs.", "Voice, tone and mood."] },
        { code: "S.3", title: "Reading prose fiction", points: ["Characterisation, voice and use of dialogue.", "Form, structure and grammatical structure.", "The significance and influence of contexts."] },
      ],
    },
  ],
  optionGroups: [{ code: "prose", label: "Prose text", pick: 1 }],
  options: [
    prose("BR", "Brooklyn", "Colm Tóibín"),
    prose("KR", "The Kite Runner", "Khaled Hosseini"),
    prose("LP", "Life of Pi", "Yann Martel"),
    prose("PH", "Purple Hibiscus", "Chimamanda Ngozi Adichie"),
    prose("WT", "The White Tiger", "Aravind Adiga"),
  ],
};

// ---------------------------------------------------------------- Unit 2

const early = play("early");
const modern = play("modern");

export const Literature2: UnitDef = {
  id: "WET02",
  shortCode: "Unit 2",
  name: "Drama",
  subjectId: "english-literature",
  level: "AS",
  kind: "literature",
  defaultStatus: "included",
  assessment: {
    paperCode: "WET02/01",
    durationMinutes: 120,
    marks: 50,
    choice: true,
    format: "Open book. Section A: one essay from a choice of two on your pre-1900 play (25 marks). Section B: one essay from a choice of two on your post-1900 play (25 marks).",
    series: SERIES,
    weighting: "50% of IAS, 25% of IAL",
    assessmentObjectives: [AO1, AO2, AO3, AO5],
  },
  verification: "spec-verified",
  verificationNote: SPEC_NOTE,
  teachingNotes: [...teaching, "Write about a play as something performed: what an audience sees, hears and knows.", "Bring in another interpretation, by a critic, a production or a type of reader, and use it to develop your own view."],
  topics: [
    {
      code: "S",
      title: "Drama skills",
      subtopics: [
        { code: "S.1", title: "Dramatic methods", points: ["How playwrights use form, language and stagecraft to evoke responses in audiences.", "Use of stage directions, lighting, sets and props."] },
        { code: "S.2", title: "Interpretations and audiences", points: ["Interpret texts in response to different interpretations by audiences and readers.", "The significance and influence of contexts."] },
      ],
    },
  ],
  optionGroups: [
    { code: "early", label: "Pre-1900 play", pick: 1 },
    { code: "modern", label: "Post-1900 play", pick: 1 },
  ],
  options: [
    early("DF", "Doctor Faustus", "Christopher Marlowe"),
    early("OT", "Othello", "William Shakespeare"),
    early("RV", "The Rover", "Aphra Behn"),
    early("SC", "She Stoops to Conquer", "Oliver Goldsmith"),
    early("TN", "Twelfth Night", "William Shakespeare"),
    modern("RS", "A Raisin in the Sun", "Lorraine Hansberry"),
    modern("SN", "A Streetcar Named Desire", "Tennessee Williams"),
    modern("DS", "Death of a Salesman", "Arthur Miller"),
    modern("TG", "Top Girls", "Caryl Churchill"),
    modern("WG", "Waiting for Godot", "Samuel Beckett"),
  ],
};

// ---------------------------------------------------------------- Unit 3

const themed = (theme: string, texts: [string, string, string][]) => {
  if (texts.map((t) => t[0]).join() !== PROSE_THEMES[theme].join()) throw new Error(`Texts of ${theme} differ from literature-texts.ts`);
  return texts.map(([code, title, author]) => prose(code, title, author, theme));
};

export const Literature3: UnitDef = {
  id: "WET03",
  shortCode: "Unit 3",
  name: "Poetry and prose",
  subjectId: "english-literature",
  level: "A2",
  kind: "literature",
  defaultStatus: "included",
  assessment: {
    paperCode: "WET03/01",
    durationMinutes: 120,
    marks: 50,
    choice: true,
    sources: "source booklet",
    format: "Open book. Section A: one compulsory commentary on an unseen poem written after 1900, printed in the source booklet (20 marks). Section B: one essay from a choice of two that compares your two prose texts (30 marks).",
    series: SERIES,
    weighting: "25% of IAL",
    assessmentObjectives: [AO1, AO2, `${AO3} (Section B)`, `${AO4} (Section B)`],
  },
  assumes: ["WET01"],
  verification: "spec-verified",
  verificationNote: SPEC_NOTE,
  teachingNotes: [...teaching, "The commentary on the unseen poem is marked for AO1 and AO2 only. It needs no context.", "Section B compares two texts throughout. Do not write one essay on each."],
  topics: [
    {
      code: "A",
      title: "Unseen poetry",
      summary: "A commentary on one poem written after 1900 that you have not seen before.",
      subtopics: [
        { code: "A.1", title: "Themes, voice and tone", points: ["The poet's development of themes.", "Voice, tone and mood, and the attitudes and values the poem expresses."] },
        { code: "A.2", title: "Language and imagery", points: ["The poet's use of language and imagery.", "Symbols and motifs."] },
        { code: "A.3", title: "Form, rhyme and rhythm", points: ["The use of other poetic techniques: form and structure, rhyme and rhythm."] },
      ],
    },
    { code: "S", title: "Comparing two novels", points: ["Make connections between your two prose texts and their theme.", "Consider relevant contextual factors."], subtopics: [] },
  ],
  optionGroups: [{ code: "prose", label: "Prose text", pick: 2 }],
  options: [
    ...themed("Growing Up", [
      ["CP", "The Color Purple", "Alice Walker"],
      ["GE", "Great Expectations", "Charles Dickens"],
      ["MK", "What Maisie Knew", "Henry James"],
    ]),
    ...themed("Colonisation and After", [
      ["HD", "Heart of Darkness", "Joseph Conrad"],
      ["LL", "The Lonely Londoners", "Samuel Selvon"],
      ["PI", "A Passage to India", "E. M. Forster"],
    ]),
    ...themed("Science and Society", [
      ["FR", "Frankenstein", "Mary Shelley"],
      ["HT", "The Handmaid’s Tale", "Margaret Atwood"],
      ["NL", "Never Let Me Go", "Kazuo Ishiguro"],
    ]),
    ...themed("Women and Society", [
      ["BE", "Beloved", "Toni Morrison"],
      ["MD", "Mrs Dalloway", "Virginia Woolf"],
      ["WH", "Wuthering Heights", "Emily Brontë"],
    ]),
  ],
};

// ---------------------------------------------------------------- Unit 4

/** A movement: a topic for its contexts and features, then one for each poet with the prescribed poems. */
const movement = (code: string, title: string, adjective: string, edition: string, poets: [string, string[]][]): OptionDef => ({
  code,
  title,
  group: "poetry",
  note: `Prescribed poems from ${edition}.`,
  verification: "spec-verified",
  topics: [
    { code: `${code}.1`, title: `${adjective} poetry: contexts and features`, points: ["The contexts of the movement and how they influence the poems.", "Form, language and imagery that the poets share.", "Connections between the poems, and different interpretations of them."], subtopics: [] },
    ...poets.map(([poet, poems], i) => ({ code: `${code}.${i + 2}`, title: poet, points: poems, subtopics: [] })),
  ],
});

const shakespeare = play("shakespeare");

export const Literature4: UnitDef = {
  id: "WET04",
  shortCode: "Unit 4",
  name: "Shakespeare and pre-1900 poetry",
  subjectId: "english-literature",
  level: "A2",
  kind: "literature",
  defaultStatus: "included",
  assessment: {
    paperCode: "WET04/01",
    durationMinutes: 120,
    marks: 50,
    choice: true,
    sources: "source booklet",
    format: "Open book. Section A: one essay from a choice of two on your Shakespeare play (25 marks). Section B: one essay from a choice of two on a named poem of your movement, printed in the source booklet, and one other poem you choose (25 marks).",
    series: SERIES,
    weighting: "25% of IAL",
    assessmentObjectives: [AO1, AO2, AO3, AO5],
  },
  assumes: ["WET01", "WET02"],
  verification: "spec-verified",
  verificationNote: SPEC_NOTE,
  teachingNotes: [...teaching, "Bring in another interpretation, by a critic, a production or a type of reader, and use it to develop your own view.", "The poetry essay needs the named poem and one other from the prescribed list."],
  topics: [
    {
      code: "S",
      title: "Shakespeare and poetry skills",
      subtopics: [
        { code: "S.1", title: "Shakespeare's drama", points: ["How Shakespeare uses dramatic form, verse and prose, and stagecraft.", "The contexts in which the plays were written and received."] },
        { code: "S.2", title: "Writing about pre-1900 poetry", points: ["Read the named poem closely and link it with one other poem from your list.", "Consider contexts and different interpretations."] },
      ],
    },
  ],
  optionGroups: [
    { code: "shakespeare", label: "Play by Shakespeare", pick: 1 },
    { code: "poetry", label: "Poetry movement", pick: 1 },
  ],
  options: [
    shakespeare("HA", "Hamlet", ""),
    shakespeare("KL", "King Lear", ""),
    shakespeare("MM", "Measure for Measure", ""),
    shakespeare("TS", "The Taming of the Shrew", ""),
    movement("MP", "Metaphysical Poets", "Metaphysical", "Metaphysical Poetry, editor Colin Burrow (Penguin, 2006)", [
      ["John Donne", ["The Flea", "The Good Morrow", "Song (‘Go and catch a falling star’)", "Woman’s Constancy", "The Sun Rising", "A Valediction of Weeping", "A Nocturnal Upon St Lucy’s Day, Being the Shortest Day", "The Apparition", "Elegy: To his Mistress Going to Bed", "‘At the Round Earth’s Imagined Corners’", "‘Death be not Proud’", "‘Batter My Heart’", "A Hymn to God the Father"]],
      ["George Herbert", ["Redemption", "The Collar", "The Pulley", "Love III"]],
      ["Thomas Carew", ["To My Mistress Sitting by a River’s Side: An Eddy", "To a Lady that Desired I Would Love Her", "A Song (‘Ask me no more where Jove bestows’)"]],
      ["Anne Bradstreet and Richard Lovelace", ["Bradstreet: A Letter to her Husband, Absent upon Public Engagement", "Lovelace: Song: To Lucasta, Going to the Wars"]],
      ["Andrew Marvell", ["The Nymph Complaining for the Death of her Fawn", "To His Coy Mistress", "The Definition of Love"]],
      ["Henry Vaughan", ["Unprofitableness", "The World"]],
      ["Katherine Philips", ["To My Excellent Lucasia, on Our Friendship", "A Dialogue of Friendship Multiplied", "Orinda to Lucasia"]],
    ]),
    movement("RO", "The Romantics", "Romantic", "English Romantic Verse, editor David Wright (Penguin Classics, 1973)", [
      ["William Blake", ["Songs of Innocence: Holy Thursday", "Songs of Experience: Holy Thursday", "Songs of Experience: The Sick Rose", "Songs of Experience: The Tyger", "Songs of Experience: London"]],
      ["William Wordsworth", ["Lines Written in Early Spring", "Lines Composed a Few Miles above Tintern Abbey", "Ode: Intimations of Immortality"]],
      ["Lord Byron", ["Lines Inscribed upon a Cup Formed from a Skull", "So We’ll Go no more A Roving", "On This Day I Complete My Thirty-Sixth Year"]],
      ["Percy Bysshe Shelley", ["‘The cold earth slept below’", "Stanzas Written in Dejection, near Naples", "Ode to the West Wind", "The Question"]],
      ["John Keats", ["Ode to a Nightingale", "Ode on a Grecian Urn", "Ode on Melancholy", "Sonnet on the Sea"]],
    ]),
    movement("VI", "The Victorians", "Victorian", "The New Oxford Book of Victorian Verse, editor Christopher Ricks (OUP, 2008)", [
      ["Alfred Tennyson", ["From In Memoriam: VII ‘Dark house, by which once more I stand’", "From In Memoriam: XCV ‘By night we linger’d on the lawn’", "From Maud: I.xi ‘O let the solid ground’", "From Maud: I.xviii ‘I have led her home, my love, my only friend’", "From Maud: I.xxii ‘Come into the garden, Maud’", "From Maud: II.iv ‘O that ’twere possible’"]],
      ["Emily and Charlotte Brontë", ["The Visionary (Emily and Charlotte)", "‘The Autumn day its course has run–the Autumn evening falls’ (Charlotte)", "‘The house was still–the room was still’ (Charlotte)", "‘I now had only to retrace’ (Charlotte)", "‘The Nurse believed the sick man slept’ (Charlotte)", "Stanzas – [‘Often rebuked, yet always back returning’] (Charlotte, perhaps by Emily)"]],
      ["Elizabeth Barrett Browning", ["Grief", "From Sonnets from the Portuguese XXIV ‘Let the world’s sharpness, like a closing knife’", "The Best Thing in the World", "‘Died…’"]],
      ["Robert Browning", ["My Last Duchess", "Home-Thoughts, from Abroad", "Meeting at Night", "Love in a Life"]],
      ["Christina Rossetti", ["Remember", "Echo", "May", "A Birthday", "Somewhere or Other"]],
      ["Thomas Hardy", ["At an Inn", "‘I Look into My Glass’", "Drummer Hodge", "A Wife in London", "The Darkling Thrush"]],
    ]),
  ],
};

export const englishLiterature: SubjectDef = { ...config, units: [Literature1, Literature2, Literature3, Literature4] };
