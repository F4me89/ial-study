import type { SubjectConfig, SubjectId } from "../subjects/types";
import type { OptionDef, SubtopicDef, SubjectDef, TopicDef, UnitDef } from "./types";

// What the two Pearson Edexcel IAL language specifications (German and French, Issue 2 of both) have in
// common: the general topic areas, the written papers and the shape of the set topics, texts and films.
// Units 1 and 3 are speaking exams and are left out. So is the listening section of Units 2 and 4.

const SERIES = ["January", "June"];

const AO2 = "AO2 Understand and respond, in speech and writing, to written language";
const AO3 = "AO3 Show knowledge of, and apply accurately, the grammar and syntax of the language";
const AO4 = "AO4 Respond critically to themes and ideas from a topic, text or film";

interface Work {
  code: string;
  title: string;
  author: string;
  kind: "text" | "film";
}

interface Language {
  id: SubjectId;
  config: SubjectConfig;
  /** "German" */
  name: string;
  /** Beginning of the unit codes: "WGN". */
  codes: string;
  /** Grammar topics of Unit 2 (straightforward structures) and Unit 4 (complex structures). */
  grammar: [string, string[]][];
  complexGrammar: [string, string[]][];
  works: Work[];
}

const area = (code: string, title: string, subtopics: string[]) => ({ code, title, subtopics });

const AREAS = [
  area("1", "Youth matters", ["Family relationships and friendships", "Peer pressure and role models", "Music and fashion", "Technology and communication"]),
  area("2", "Lifestyle, health and fitness", ["Food and diet", "Sport and exercise", "Health issues", "Urban and rural life"]),
  area("3", "Environment and travel", ["Tourism, travel and transport", "Natural disasters and weather", "Climate change and its impact", "Energy, pollution and recycling"]),
  area("4", "Education and employment", ["Education systems and types of schooling", "Pupil and student life", "Volunteering and internships", "Jobs and unemployment"]),
];

const AREAS_A2 = (world: string) => [
  area("5", `Technology in the ${world}`, ["Scientific advances", "Technological innovations", "Impact on life and environment"]),
  area("6", `Society in the ${world}`, ["Migration", "Equality", "Politics", "Customs"]),
  area("7", `Ethics in the ${world}`, ["Beliefs", "Law and order", "Moral issues (for example euthanasia, adoption, genetic modification)"]),
];

/** The language units of one subject. */
export function languageSubject({ config, name, codes, grammar, complexGrammar, works }: Language): SubjectDef {
  const world = `${name}-speaking world`;
  const specNote = `Compared with the Pearson Edexcel IAL ${name} specification, Issue 2. The specification has no codes for topics, so the codes are this app's own.`;

  const topicOf = ({ code, title, subtopics }: ReturnType<typeof area>): TopicDef => ({
    code,
    title,
    subtopics: subtopics.map((sub, i) => ({
      code: `${code}.${i + 1}`,
      title: sub,
      points: [`Read texts in ${name} on this topic and answer questions about them in ${name}.`, "Know the vocabulary of the topic, with common phrases to give and support an opinion."],
    })),
  });

  const grammarTopic = (title: string, entries: [string, string[]][]): TopicDef => ({
    code: "G",
    title,
    subtopics: entries.map(([sub, points], i): SubtopicDef => ({ code: `G.${i + 1}`, title: sub, points })),
  });

  const notes = [
    `Texts, answers and essays are in ${name}. Explain grammar and mistakes in English, with examples in ${name}.`,
    "Speaking and listening are not part of this app. Never set a speaking or listening task.",
  ];

  const understanding: UnitDef = {
    id: `${codes}02`,
    shortCode: "Unit 2",
    name: "Understanding and Written Response",
    subjectId: config.id,
    level: "AS",
    kind: "language",
    defaultStatus: "included",
    assessment: {
      paperCode: `${codes}02/01`,
      durationMinutes: 105,
      marks: 70,
      leftOut: "Section A (Listening)",
      format: `Section B: Reading and Grammar (30 marks). One multiple-choice and two short-answer questions on texts, and a gap fill with the right form of words. Section C: Writing (40 marks). One text of 240 to 280 words in ${name} on a short stimulus with four bullet points. No dictionary. The full exam is 2 hours 30 minutes with 90 marks. This app leaves out Section A: Listening (20 marks, about 45 minutes).`,
      series: SERIES,
      weighting: "70% of International AS, 35% of IAL (with the listening section)",
      assessmentObjectives: [AO2, AO3],
    },
    verification: "spec-verified",
    verificationNote: specNote,
    teachingNotes: [...notes, "Section C: cover all four bullet points and stay between 240 and 280 words."],
    topics: [
      ...AREAS.map(topicOf),
      grammarTopic("Grammar", grammar),
      { code: "W", title: "Writing 240 to 280 words", points: ["Respond to a short text with an article, a report or a comment.", "Cover the four bullet points in a logical order.", "Give reasons and examples, and use a range of structures."], subtopics: [] },
    ],
  };

  const optionOf = (code: string, title: string, heading: string, subtopics: [string, string[]][]): OptionDef => ({
    code,
    title,
    group: "choice",
    heading,
    verification: "spec-verified",
    topics: subtopics.map(([sub, points], i) => ({ code: `${code}.${i + 1}`, title: sub, points, subtopics: [] })),
  });

  const workOption = ({ code, title, author, kind }: Work) =>
    optionOf(code, `${title}, ${author}`, kind === "film" ? "Films" : "Literary texts", [
      [`Characters in ${title}`, ["The characters, how they change and how they treat each other."]],
      [`Themes in ${title}`, [`The main themes and what the ${kind === "film" ? "director" : "writer"} says about them.`]],
      kind === "film"
        ? [`Structure and film techniques in ${title}`, ["Important scenes, the setting, the beginning and the end.", "Techniques such as camera, music, colour, humour and symbols."]]
        : [`Structure, setting and style of ${title}`, ["Important scenes, the setting, the beginning and the end.", "Form, language, humour and symbols."]],
      [`Background of ${title}`, ["The time and society the work shows, and why they matter for the story."]],
    ]);

  const research: UnitDef = {
    id: `${codes}04`,
    shortCode: "Unit 4",
    name: "Research, Understanding and Written Response",
    subjectId: config.id,
    level: "A2",
    kind: "language",
    defaultStatus: "included",
    assessment: {
      paperCode: `${codes}04/01`,
      durationMinutes: 105,
      marks: 70,
      choice: true,
      leftOut: "Section A (Listening)",
      sources: "reading texts",
      format: `Section B: Reading and Grammar (30 marks). One multiple-choice and two short-answer questions on texts, and ten phrases from the texts to rewrite with given words. Section C: Writing (40 marks). One essay of 300 to 400 words in ${name} on your topic, text or film, from a choice of two. No dictionary. The full exam is 2 hours 30 minutes with 90 marks. This app leaves out Section A: Listening (20 marks, about 45 minutes).`,
      series: SERIES,
      weighting: "35% of IAL (with the listening section)",
      assessmentObjectives: [AO2, AO3, AO4],
    },
    assumes: [`${codes}02`],
    verification: "spec-verified",
    verificationNote: `${specNote} The specification lists the texts and films without subtopics. The four subtopics of each are this app's own.`,
    teachingNotes: [...notes, "The essay asks for description and then for analysis. Do both parts, use evidence from the work or topic, and end with your own conclusion."],
    topics: [
      ...AREAS.map(topicOf),
      ...AREAS_A2(world).map(topicOf),
      grammarTopic("Complex grammar", complexGrammar),
      { code: "W", title: "Writing an essay of 300 to 400 words", points: ["Describe what the question asks for, then analyse it.", "Support each point with evidence from the topic, text or film.", "Link the ideas and finish with a conclusion that follows from them."], subtopics: [] },
    ],
    optionGroups: [{ code: "choice", label: "Topic, text or film", pick: 1 }],
    options: [
      optionOf("GE", "Geography topic", "Topics", [
        ["Key people and events of your area", [`People and events that have had an impact on your chosen area in a ${name}-speaking country, region or community.`]],
        ["Key issues in your area", ["Demographic, environmental, economic, social and political issues, their causes and what is done about them."]],
        ["Customs, traditions, beliefs and religions", ["The customs, traditions, beliefs and religions of the area, and what they mean for people today."]],
      ]),
      optionOf("HI", "History topic", "Topics", [
        ["Key people of your period", [`People who shaped your chosen period in the history of a ${name}-speaking country, region or community.`]],
        ["Key events of your period", ["The most important events, what led to them and what followed."]],
        ["Key issues of your period", ["How people lived, and the political, economic and social issues of the time."]],
      ]),
      ...works.map(workOption),
    ],
  };

  return { ...config, units: [understanding, research] };
}
