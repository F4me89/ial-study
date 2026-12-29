import { german as config } from "../subjects/german";
import { languageSubject } from "./languages";

// Pearson Edexcel International Advanced Level in German (YGN01), International Advanced Subsidiary
// XGN01. Specification Issue 2, first teaching September 2016. The grammar topics follow the grammar
// list in Appendix 6: "straightforward" structures in Unit 2 and "complex" structures in Unit 4.

export const german = languageSubject({
  id: "german",
  config,
  name: "German",
  codes: "WGN",
  grammar: [
    ["Nouns, cases and articles", ["The case system and the gender of nouns.", "Singular and plural, genitive singular and dative plural forms.", "Weak nouns, for example Herr, Junge, Mensch.", "Definite and indefinite articles, including kein."]],
    ["Adjectives", ["Adjectives after sein and before a noun, in all cases.", "Endings after articles, dieser and jeder, possessives, and alles, etwas, nichts, viel, wenig.", "Adjectives used as nouns, for example ein Deutscher.", "Comparative and superlative, including irregular forms."]],
    ["Adverbs, quantifiers and particles", ["Adverbs and phrases of time and place.", "Comparative and superlative adverbs.", "Question words, for example wann, warum, wie, wo.", "besonders, kaum, recht, sehr, ziemlich, and the particles doch, eben, ja, mal, schon."]],
    ["Pronouns", ["Personal pronouns in all cases, man in the nominative, and the order of pronouns.", "Reflexive pronouns in the accusative and dative.", "Relative pronouns in the nominative and accusative.", "Indefinite, possessive and interrogative pronouns."]],
    ["Verbs and tenses", ["Weak, strong and mixed verbs, separable and inseparable verbs, reflexive and impersonal verbs.", "Present, perfect, imperfect, pluperfect, future and conditional.", "Negative and question forms, and du, ihr and Sie."]],
    ["Modal verbs, infinitives and imperatives", ["Modal verbs in the present and imperfect, and möchte and könnte.", "Infinitives with and without zu, ohne ... zu, um ... zu, anstatt ... zu.", "Imperatives."]],
    ["Statal passive and Konjunktiv 2", ["The statal passive, for example Der Schrank ist geöffnet.", "Konjunktiv 2 of sein, haben and modal verbs, and würde with an infinitive, in conditional clauses."]],
    ["Prepositions and time", ["Prepositions with the accusative, the dative, and either case.", "Genitive prepositions, for example außerhalb, während, wegen.", "seit and seitdem with the present and imperfect."]],
    ["Conjunctions and word order", ["Word order in main clauses, including inversion.", "Subordinate clauses, including relative clauses.", "Coordinating conjunctions aber, denn, oder, sondern, und.", "Subordinating conjunctions, for example damit, dass, ob, obwohl, seitdem, so dass, weil."]],
    ["Question 8: the right form of the word", ["Read the sentence, find the job of the missing word, and write the word in brackets in the right form.", "Some words stay as they are."]],
  ],
  complexGrammar: [
    ["Pronouns: man and relative pronouns", ["All forms of man (einen, einem).", "Relative pronouns in the genitive and dative, after a preposition, and was."]],
    ["Adjective endings and adverbs", ["Adjective endings after welcher and without an article.", "Adverbs of direction, for example herunter, dorthin.", "weshalb, woher, woran, worüber and daran, daraus, darüber."]],
    ["Verbs: lassen, impersonal verbs and complex tenses", ["lassen with an infinitive.", "es geht um, es handelt sich um, es kommt auf ... an.", "Perfect of modal verbs, future perfect and conditional perfect."]],
    ["Passive voice", ["The processual passive in all tenses, for example Der Schrank wurde geöffnet.", "Passive with a direct or an indirect object."]],
    ["Konjunktiv 2", ["Forms such as ich ginge and es gäbe in conditional clauses.", "The pluperfect subjunctive in conditional clauses.", "als ob, and wishes such as Hätte ich nichts gesagt!"]],
    ["Indirect speech", ["The subjunctive in all forms of indirect speech."]],
    ["Conjunctions and word order", ["als ob and nachdem.", "The subordinate clause before the main clause.", "Conditional clauses without wenn."]],
    ["Question 8: rewriting phrases", ["Rewrite phrases from the reading texts with the word or phrase in brackets.", "Keep the meaning and change the word order, case or verb form that the new words need."]],
  ],
  works: [
    { code: "AU", title: "Der aufhaltsame Aufstieg des Arturo Ui", author: "Bertolt Brecht", kind: "text" },
    { code: "BD", title: "Der Besuch der alten Dame", author: "Friedrich Dürrenmatt", kind: "text" },
    { code: "ZK", title: "Zonenkinder", author: "Jana Hensel", kind: "text" },
    { code: "FB", title: "Fundbüro", author: "Siegfried Lenz", kind: "text" },
    { code: "SO", title: "Stern ohne Himmel", author: "Leonie Ossowski", kind: "text" },
    { code: "BE", title: "Berlin 36", author: "Kaspar Heidelbach", kind: "film" },
    { code: "BA", title: "Barbara", author: "Christian Petzold", kind: "film" },
    { code: "FA", title: "Die Fälscher", author: "Stefan Ruzowitzky", kind: "film" },
    { code: "AL", title: "Almanya – Willkommen in Deutschland", author: "Yasemin Şamdereli", kind: "film" },
    { code: "FE", title: "Die fetten Jahre sind vorbei", author: "Hans Weingartner", kind: "film" },
  ],
});
