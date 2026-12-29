import { french as config } from "../subjects/french";
import { languageSubject } from "./languages";

// Pearson Edexcel International Advanced Level in French (YFR01), International Advanced Subsidiary
// XFR01. Specification Issue 2, first teaching September 2016. The grammar topics follow the grammar
// list in Appendix 6: "straightforward" structures in Unit 2 and "complex" structures in Unit 4.

export const french = languageSubject({
  id: "french",
  config,
  name: "French",
  codes: "WFR",
  grammar: [
    ["Nouns, articles and numbers", ["Gender, singular and plural of nouns.", "Definite, indefinite and partitive articles.", "Cardinal and ordinal numbers, also in times and dates."]],
    ["Adjectives", ["Agreement and position, comparative and superlative.", "Colours, and adjectives that do not change, for example orange, marron.", "Demonstrative, possessive, indefinite, interrogative and exclamatory adjectives.", "Adjectives used as nouns, for example le vieux, les Anglais."]],
    ["Adverbs, quantifiers and negatives", ["Adverbs in -ment, comparative and superlative.", "Question words, for example combien, comment, où, pourquoi, quand.", "assez, beaucoup, moins, plus, très, trop.", "Negatives, for example ne ... pas, ne ... personne, ne ... que."]],
    ["Pronouns", ["Subject pronouns with on, object pronouns, y and en, and their position.", "Reflexive and emphatic pronouns.", "Relative pronouns qui, que, dont, ce qui, ce que.", "Demonstrative pronouns such as celui-ci, and question pronouns."]],
    ["Verbs and tenses", ["Regular and irregular verbs, reflexive, modal and impersonal verbs.", "Present, perfect with agreement, imperfect, pluperfect, future, near future and conditional.", "il y a, depuis with the present and imperfect, and venir de.", "Question forms, tu and vous."]],
    ["Infinitives, participles and the imperative", ["Verbs followed by an infinitive, with or without a preposition.", "The perfect infinitive, for example après avoir mangé.", "The present participle, for example en arrivant, and participles used as adjectives.", "The imperative, including the nous form."]],
    ["Passive voice in the present", ["The passive with être and a past participle in the present tense."]],
    ["Subjunctive", ["Present and perfect subjunctive.", "After expressions of possibility, necessity, obligation and fear.", "After conjunctions such as bien que."]],
    ["Prepositions, conjunctions and linking words", ["Simple prepositions, for example sous, sur.", "Coordinating conjunctions et, ou, mais, and subordinating conjunctions such as puisque, parce que, comme, jusqu’à ce que.", "Linking words such as au contraire, en fait, par exemple."]],
    ["Question 8: the right form of the word", ["Read the sentence, find the job of the missing word, and write the word in brackets in the right form.", "Some words stay as they are."]],
  ],
  complexGrammar: [
    ["Pronouns and agreement", ["Order of object pronouns, also in positive commands.", "Agreement of the past participle with a direct object before it.", "lequel, auquel, ce dont, and possessive and indefinite pronouns such as le mien, quelqu’un."]],
    ["Adjectives, nouns and quantifiers", ["Adjectives that change meaning with position, and de in place of des before an adjective.", "Colours with a second adjective, for example une voiture bleu foncé.", "Acronyms as nouns, for example la SNCF.", "tant, plusieurs, la plupart, presque."]],
    ["Future perfect, conditional perfect and past historic", ["Future perfect and conditional perfect.", "Past historic, to recognise in texts.", "Less common irregular verbs, for example convaincre, s’asseoir."]],
    ["Passive voice in all tenses", ["The passive in the past, the future and the conditional.", "on with an active verb in place of the passive."]],
    ["Verbs with an infinitive, and depuis", ["faire with an infinitive, for example faire réparer.", "depuis in the negative, for example Je ne l’ai pas vu depuis un an."]],
    ["Indirect speech", ["Reported statements and questions, with the change of tense."]],
    ["Inversion, negative subjects and prepositions", ["Inversion in questions, also with a noun, after direct speech, and after adverbs such as peut-être.", "ne with a negative subject, for example Personne n’est venu.", "Prepositions such as au-delà de, au-dessous de."]],
    ["Question 8: rewriting phrases", ["Rewrite phrases from the reading texts with the word or phrase in brackets.", "Keep the meaning and change the verb form, pronoun or word order that the new words need."]],
  ],
  works: [
    { code: "BG", title: "Le Bourgeois Gentilhomme", author: "Molière", kind: "text" },
    { code: "AL", title: "L’Alouette", author: "Jean Anouilh", kind: "text" },
    { code: "EV", title: "Élise ou la vraie vie", author: "Claire Etcherelli", kind: "text" },
    { code: "KK", title: "Kiffe kiffe demain", author: "Faïza Guène", kind: "text" },
    { code: "CR", title: "Le cœur à rire et à pleurer", author: "Maryse Condé", kind: "text" },
    { code: "IN", title: "Indochine", author: "Régis Wargnier", kind: "film" },
    { code: "ML", title: "Monsieur Lazhar", author: "Philippe Falardeau", kind: "film" },
    { code: "JJ", title: "Jules et Jim", author: "François Truffaut", kind: "film" },
    { code: "JM", title: "Jean de Florette et Manon des Sources", author: "Claude Berri", kind: "film" },
    { code: "LL", title: "Lacombe Lucien", author: "Louis Malle", kind: "film" },
  ],
});
