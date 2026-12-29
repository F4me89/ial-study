// Free topical questions on other sites. The app only links to them: it copies none of their
// questions or PDFs, because their terms could not be checked. Each address was found through a
// search index in December 2026.

export interface TopicalLink {
  site: string;
  label: string;
  url: string;
}

const PMT = "https://www.physicsandmathstutor.com";
const SME = "https://www.savemyexams.com";

const pmtUnit = (subject: "Biology" | "Chemistry" | "Physics", n: number): TopicalLink => ({
  site: "Physics & Maths Tutor",
  label: `${subject} Unit ${n}`,
  url: `${PMT}/${subject.toLowerCase()}-revision/a-level-edexcel-ial/unit-${n}/`,
});
const mathsGenie: TopicalLink = { site: "Maths Genie", label: "International A level maths worksheets", url: "https://mathsgenie.co.uk/international-a-level/maths/edexcel/worksheets" };
const pmtMaths: TopicalLink = { site: "Physics & Maths Tutor", label: "Maths by unit", url: `${PMT}/maths-revision/` };

const BY_UNIT: Record<string, TopicalLink[]> = {
  WBI11: [pmtUnit("Biology", 1)],
  WBI12: [pmtUnit("Biology", 2)],
  WBI13: [pmtUnit("Biology", 3)],
  WBI14: [pmtUnit("Biology", 4)],
  WBI15: [pmtUnit("Biology", 5)],
  WBI16: [pmtUnit("Biology", 6)],
  WMA11: [mathsGenie, { site: "Save My Exams", label: "Pure 1 topic questions", url: `${SME}/international-a-level/maths/edexcel/20/pure-1/topic-questions/` }],
  WMA12: [mathsGenie],
  WMA13: [mathsGenie],
  WMA14: [mathsGenie],
  WST01: [pmtMaths],
  WST02: [pmtMaths],
  WDM11: [pmtMaths],
  WME01: [{ site: "Physics & Maths Tutor", label: "M1 questions by topic", url: `${PMT}/a-level-maths-papers/m1-by-topic/` }],
  WME02: [{ site: "Physics & Maths Tutor", label: "M2 questions by topic", url: `${PMT}/a-level-maths-papers/m2-by-topic/` }],
  WFM01: [{ site: "Save My Exams", label: "Further Pure 1 topic questions", url: `${SME}/international-a-level/further-maths/edexcel/18/further-pure-1/topic-questions/` }],
  WFM02: [pmtMaths],
  WFM03: [pmtMaths],
  WCH11: [pmtUnit("Chemistry", 1)],
  WCH12: [pmtUnit("Chemistry", 2)],
  WCH14: [pmtUnit("Chemistry", 4)],
  WCH15: [pmtUnit("Chemistry", 5)],
  WPH11: [pmtUnit("Physics", 1)],
  WPH12: [pmtUnit("Physics", 2)],
  WPH14: [pmtUnit("Physics", 4)],
  WPH15: [pmtUnit("Physics", 5)],
};

/** One page of questions on another site and the topics of the unit it covers. */
interface Section {
  codes: string[];
  label: string;
  /** Path below the subject's folder of topic questions. */
  path: string;
}

/** A subject on Save My Exams that has one page for each section. */
interface SectionedUnit {
  base: string;
  sections: Section[];
  /** Shown for topics that no section page covers: the list of all topics. */
  index?: string;
}

/** Codes prefix.from to prefix.to. */
const span = (prefix: string, from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => `${prefix}.${from + i}`);
const section = (codes: string | string[], label: string, path: string): Section => ({ codes: typeof codes === "string" ? [codes] : codes, label, path });

const CHEMISTRY = `${SME}/international-a-level/chemistry/edexcel/17/topic-questions/`;
const PHYSICS = `${SME}/international-a-level/physics/edexcel/19/topic-questions/`;
const GEOGRAPHY = `${SME}/a-level/geography/edexcel/18/topic-questions/`;

const chemistry = (folder: string, sections: Section[]): SectionedUnit => ({
  base: `${CHEMISTRY}${folder}/`,
  sections,
  index: CHEMISTRY,
});
const physics = (folder: string, sections: Section[]): SectionedUnit => ({ base: `${PHYSICS}${folder}/`, sections, index: PHYSICS });
/** The International A level has no such pages, so these are the UK A level pages on the same content. */
const geography = (sections: Section[]): SectionedUnit => ({ base: GEOGRAPHY, sections: sections.map((s) => ({ ...s, label: `UK A level: ${s.label}` })) });

/** Exported so that a test can check the codes against the curriculum. */
export const SECTIONED: Record<string, SectionedUnit> = {
  WCH11: chemistry("1-structure-bonding-and-introduction-to-organic-chemistry", [
    section("1", "Formulae and equations", "1-1-formulae-and-equations/structured-questions/"),
    section("1", "Amount of substance", "1-2-amount-of-substance/multiple-choice-questions/"),
    section(span("2", 1, 7), "Atomic structure", "1-3-atomic-structure/multiple-choice-questions/"),
    section(span("2", 8, 15), "Electrons and ions", "1-4-electrons-and-ions/multiple-choice-questions/"),
    section(span("2", 16, 18), "The Periodic Table", "1-5-the-periodic-table/structured-questions/"),
    // This address is an older form of the page's address. The others follow the current form.
    section([...span("3", 1, 9), ...span("3", 20, 22)], "Ionic and metallic bonding and structure", `${CHEMISTRY}1-structure-bonding--introduction-to-organic-chemistry/1-6-ionic--metallic-bonding--structure/-/structured-questions/medium`),
    section(span("3", 10, 19), "Covalent bonding and structure", "1-7-covalent-bonding-and-structure/structured-questions/"),
    section(span("4", 1, 8), "Introductory organic chemistry", "1-8-introductory-organic-chemistry/multiple-choice-questions/"),
    section(span("4", 9, 18), "Alkanes", "1-9-alkanes/structured-questions/"),
    section("5", "Alkenes", "1-10-alkenes/structured-questions/"),
  ]),
  WCH12: chemistry("2-energetics-group-chemistry-halogenoalkanes-and-alcohols", [
    section("6", "Energetics", "2-1-energetics/multiple-choice-questions/"),
    section("7", "Intermolecular forces", "2-2-intermolecular-forces/multiple-choice-questions/"),
    section(span("8", 11, 19), "Groups 1 and 2", "2-4-groups-1-and-2/multiple-choice-questions/"),
    section(span("8", 24, 28), "Group 7", "2-5-group-7/structured-questions/"),
    section("9", "Introduction to kinetics and equilibria", "2-6-introduction-to-kinetics-and-equilibria/structured-questions/"),
    section(span("10", 6, 13), "Halogenoalkanes", "2-8-organic-chemistry-halogenoalkanes/structured-questions/"),
    section([...span("10", 14, 18), "10.20"], "Alcohols", "2-9-organic-chemistry-alcohols/multiple-choice-questions/"),
    section(["10.19", "10.21", "10.22"], "Techniques and spectra", "2-10-organic-chemistry-techniques-and-spectra/multiple-choice-questions/"),
  ]),
  WCH13: chemistry("3-practical-skills-in-chemistry-i", [
    section(["P", ...span("CP", 1, 4)], "Physical chemistry core practicals", "3-1-physical-chemistry-core-practicals/structured-questions/"),
    section(["P", ...span("CP", 5, 8)], "Inorganic and organic chemistry core practicals", "3-2-inorganic-and-organic-chemistry-core-practicals/structured-questions/"),
  ]),
  WCH14: chemistry("4-rates-equilibria-and-further-organic-chemistry", [
    section("11", "Kinetics", "4-1-kinetics/structured-questions/"),
    section(span("12", 1, 11), "Entropy", "4-2-entropy/structured-questions/"),
    section(span("12", 12, 19), "Energetics", "4-3-energetics/structured-questions/"),
    section("13", "Chemical equilibria", "4-4-chemical-equilibria/multiple-choice-questions/"),
    section("14", "Acid-base equilibria", "4-5-acid-base-equilibria/multiple-choice-questions/"),
    section(span("15", 1, 5), "Chirality", "4-6-organic-chemistry-chirality/multiple-choice-questions/"),
    section(span("15", 6, 8), "Carbonyls", "4-7-organic-chemistry-carbonyls/structured-questions/"),
    section(span("15", 9, 16), "Carboxylic acids", "4-8-organic-chemistry-carboxylic-acids/multiple-choice-questions/"),
    section(span("15", 17, 23), "Organic analytical techniques", "4-9-organic-analytical-techniques/multiple-choice-questions/"),
  ]),
  WCH15: chemistry("5-transition-metals-and-organic-nitrogen-chemistry", [
    section("16", "Redox equilibria", "5-1-redox-equilibria/structured-questions/"),
    section("17", "Transition metals and complexes", "5-2-transition-metals-and-complexes/multiple-choice-questions/"),
    section("17", "Transition metal reactions", "5-3-transition-metal-reactions/multiple-choice-questions/"),
    section("18", "Arenes", "5-4-organic-chemistry-arenes/structured-questions/"),
    section("19", "Nitrogen compounds", "5-5-organic-chemistry-nitrogen-compounds/structured-questions/"),
    section("20", "Organic synthesis", "5-6-organic-synthesis/structured-questions/"),
  ]),
  WCH16: chemistry("6-practical-skills-in-chemistry-ii", [
    section(["P", "CP.9a", "CP.9b", "CP.10", "CP.11", "CP.12"], "Advanced physical chemistry core practicals", "6-1-advanced-physical-chemistry-core-practicals/structured-questions/"),
    section(["P", "CP.13a", "CP.13b", "CP.14", "CP.15", "CP.16"], "Advanced inorganic and organic chemistry core practicals", "6-2-advanced-inorganic-and-organic-chemistry-core-practicals/structured-questions/"),
  ]),
  WPH11: physics("1-mechanics-and-materials", [
    section(span("1.3", 1, 8), "Motion", "motion/structured-questions/"),
    section(span("1.3", 9, 16), "Forces and momentum", "forces-and-momentum/structured-questions/"),
    section(span("1.3", 17, 22), "Work, energy and power", "work-energy-and-power/structured-questions/"),
    section(span("1.4", 23, 26), "Density, upthrust and viscous drag", "density-upthrust-and-viscous-drag/structured-questions/"),
    section(span("1.4", 27, 32), "Stretching materials", "stretching-materials/structured-questions/"),
  ]),
  WPH12: physics("2-waves-and-electricity", [
    section(span("2.3", 33, 38), "Transverse and longitudinal waves", "transverse-and-longitudinal-waves/multiple-choice-questions/"),
    section(span("2.3", 39, 43), "Interference and stationary waves", "interference-and-stationary-waves/structured-questions/"),
    section(span("2.3", 45, 49), "Refraction, reflection and polarisation", "refraction-reflection-and-polarisation/structured-questions/"),
    section([...span("2.3", 50, 54), "2.3.57", "2.3.58"], "Waves, electrons and photons", "waves-electrons-and-photons/multiple-choice-questions/"),
    section(span("2.3", 59, 63), "The photoelectric effect and atomic spectra", "the-photoelectric-effect-and-atomic-spectra/structured-questions/"),
    section([...span("2.4", 64, 71), "2.4.77"], "Current, potential difference, resistance and power", "current-potential-difference-resistance-and-power/structured-questions/"),
    section(span("2.4", 71, 76), "Resistance, resistivity and potential dividers", `${PHYSICS}2-waves--electricity/resistance-resistivity--potential-dividers/-/multiple-choice-questions/hard/`),
  ]),
  WPH13: physics("3-practical-skills-in-physics-i", [
    section("P.1", "Practical skills I: planning", "practical-skills-i-planning/structured-questions/"),
    section("P.3", "Practical skills I: processing results", "practical-skills-i-processing-results/structured-questions/"),
  ]),
  WPH14: physics("4-further-mechanics-fields-and-particles", [
    section(span("4.3", 81, 86), "Momentum and impulse", "momentum-and-impulse/multiple-choice-questions/"),
    section(span("4.3", 87, 91), "Circular motion", "circular-motion/structured-questions/"),
    section(span("4.4", 92, 99), "Electric fields", "electric-fields/structured-questions/"),
    section(span("4.4", 100, 104), "Capacitance", "capacitance/structured-questions/"),
    section(span("4.4", 105, 110), "Magnetic fields", "magnetic-fields/structured-questions/"),
    section(span("4.5", 111, 120), "Exploring the structure of matter", "exploring-the-structure-of-matter/structured-questions/"),
    section(span("4.5", 121, 124), "Particle interactions and conservation", "particle-interactions-and-conservation/structured-questions/"),
  ]),
  WPH15: physics("5-thermodynamics-radiation-oscillations-and-cosmology", [
    section(span("5.3", 125, 127), "Thermal energy transfer", "thermal-energy-transfer/structured-questions/"),
    section(span("5.3", 128, 132), "Kinetic theory and ideal gases", "kinetic-theory-and-ideal-gases/multiple-choice-questions/"),
    section(span("5.4", 137, 142), "Radioactive decay", "radioactivity-decay/multiple-choice-questions/"),
    section(span("5.5", 143, 147), "Simple harmonic motion", `${PHYSICS}5-thermodynamics-radiation-oscillations--cosmology/simple-harmonic-motion/multiple-choice-questions/`),
    section(span("5.5", 148, 153), "Resonance", "resonance/structured-questions/"),
    section(span("5.6", 154, 160), "Gravitational fields", "gravitational-fields/structured-questions/"),
    section(span("5.6", 161, 163), "Black body radiation", "black-body-radiation/multiple-choice-questions/"),
    section(span("5.6", 164, 168), "Astronomy", "astronomy/structured-questions/"),
    section(span("5.6", 169, 171), "Cosmology", "cosmology/structured-questions/"),
  ]),
  WPH16: physics("6-practical-skills-in-physics-ii", [
    section("P.1", "Practical skills II: planning", "practical-skills-ii-planning/structured-questions/"),
    section("P.3", "Practical skills II: analysis", "practical-skills-ii-analysis/structured-questions/"),
  ]),
  WGE01: geography([
    section(["1.3.1", "1.3.2"], "Risk of tectonic hazards", "1-tectonic-processes-and-hazards/1-1-risk-of-tectonic-hazards/exam-questions/"),
    section(["1.3.2", "1.3.3"], "Tectonic hazards and impacts", "1-tectonic-processes-and-hazards/1-2-tectonic-hazards-and-impacts/exam-questions/"),
    section("1.3.3", "Management of tectonic hazards", "1-tectonic-processes-and-hazards/1-3-management-of-tectonic-hazards/exam-questions/"),
    section(["1.4.1", "1.4.2"], "Causes of globalisation", "4-globalisation/4-1-causes-of-globalisation/exam-questions/"),
    section("1.4.3", "Impacts of globalisation", "4-globalisation/4-2-impacts-of-globalisation/exam-questions/"),
    section("1.4.3", "Consequences of globalisation", "4-globalisation/4-3-consequences-of-globalisation/exam-questions/"),
    section("1.4.5", "Globalisation and migration", "11-migration-identity-and-sovereignty/11-1-globalisation-and-migration/exam-questions/"),
  ]),
  WGE02: geography([
    section(["2.3.1", "2.3.2"], "Coastal processes", "3-coastal-landscapes-and-change/3-1-coastal-processes/exam-questions/"),
    section("2.3.2", "Coastal landforms and landscapes", "3-coastal-landscapes-and-change/3-2-coastal-landforms-and-landscapes/exam-questions/"),
    section("2.3.4", "Coastal erosion and sea level change", "3-coastal-landscapes-and-change/3-3-coastal-erosion-and-sea-level-change/exam-questions/"),
    section("2.3.4", "Coastal management", "3-coastal-landscapes-and-change/3-4-coastal-management/exam-questions/"),
    section("2.4.4", "Regeneration", "5-regenerating-places/5-2-regeneration/exam-questions/"),
    section("2.4.4", "Success of regeneration", "5-regenerating-places/5-4-success-of-regeneration/exam-questions/"),
  ]),
  WGE03: geography([
    section(span("3.5", 1, 3), "Increasing energy demand", "8-the-carbon-cycle-and-energy-insecurity/8-2-increasing-energy-demand/exam-questions/"),
    section("3.6.1", "Hydrological cycle", "7-the-water-cycle-and-water-insecurity/7-1-hydrological-cycle/exam-questions/"),
    section(span("3.6", 1, 3), "Water insecurity", "7-the-water-cycle-and-water-insecurity/7-3-water-insecurity/exam-questions/"),
    section("3.7.1", "Superpowers", "9-superpowers/9-1-superpowers/exam-questions/"),
    section("3.7.2", "Impacts of superpowers", "9-superpowers/9-2-impacts-of-superpowers/exam-questions/"),
    section("3.7.3", "Superpowers and spheres of influence", "9-superpowers/9-3-superpowers-and-spheres-of-influence/exam-questions/"),
  ]),
  WGE04: geography([
    section("4.3.1", "Risk of tectonic hazards", "1-tectonic-processes-and-hazards/1-1-risk-of-tectonic-hazards/exam-questions/"),
    section("4.3.2", "Tectonic hazards and impacts", "1-tectonic-processes-and-hazards/1-2-tectonic-hazards-and-impacts/exam-questions/"),
    section("4.3.3", "Management of tectonic hazards", "1-tectonic-processes-and-hazards/1-3-management-of-tectonic-hazards/exam-questions/"),
  ]),
};

function sectionLinks(unitId: string, topicCode: string, subtopicCodes: string[]): TopicalLink[] {
  const unit = SECTIONED[unitId];
  if (!unit) return [];
  const site = "Save My Exams";
  const found = unit.sections
    .filter((s) => s.codes.some((c) => c === topicCode || topicCode.startsWith(`${c}.`) || subtopicCodes.includes(c)))
    .map((s) => ({ site, label: s.label, url: s.path.startsWith("https://") ? s.path : unit.base + s.path }));
  if (found.length || !unit.index) return found;
  return [{ site, label: "All topic questions", url: unit.index }];
}

// Theme 1 of the UK A level has the same topics as Unit 1.
const BUSINESS_1: Record<string, string> = {
  "1.1": "1-1-meeting-customer-needs",
  "1.2": "1-2-market",
  "1.3": "1-3-marketing-mix-and-strategy",
  "1.4": "1-4-managing-people",
  "1.5": "1-5-entrepreneurs-and-leaders",
};

/** Links for a topic. The page of a topic with subtopics shows the links of its subtopics too. */
export function topicalLinks(unitId: string, topicCode: string, subtopicCodes: string[] = []): TopicalLink[] {
  if (unitId === "WBS11") {
    const section = topicCode.split(".").slice(0, 2).join(".");
    const page = BUSINESS_1[section];
    return page ? [{ site: "Save My Exams", label: `UK A level questions on ${section}`, url: `${SME}/a-level/business/edexcel/17/topic-questions/1-marketing-and-people/${page}/exam-questions/` }] : [];
  }
  return [...(BY_UNIT[unitId] ?? []), ...sectionLinks(unitId, topicCode, subtopicCodes)];
}
