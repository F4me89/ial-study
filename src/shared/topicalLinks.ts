// Free topical questions on other sites that the app cannot open itself, so it links to them.
// Save My Exams forbids downloads in its terms, and its questions are web pages. The sets of
// Physics & Maths Tutor for Biology, Chemistry, Physics and Maths open in the app: see topical/sets.ts.
// Each address was opened on 30 December 2026, except the one of Maths Genie, which could not be reached.

export interface TopicalLink {
  site: string;
  label: string;
  url: string;
}

const PMT = "https://www.physicsandmathstutor.com";
const SME = "https://www.savemyexams.com";

const pmtUnit = (subject: "Biology" | "Physics", n: number, label = `${subject} Unit ${n}`): TopicalLink => ({
  site: "Physics & Maths Tutor",
  label,
  url: `${PMT}/${subject.toLowerCase()}-revision/a-level-edexcel-ial/unit-${n}/`,
});
/** The app holds the Edexcel sets of these pages. The sets from the two other exam boards are only there. */
const pmtPhysics = (n: number) => pmtUnit("Physics", n, `AQA and OCR questions for Unit ${n}`);
const smeMaths = (name: string, folder: string): TopicalLink => ({
  site: "Save My Exams",
  label: `${name} topic questions`,
  url: `${SME}/international-a-level/maths/edexcel/20/${folder}/topic-questions/`,
});
const mathsGenie: TopicalLink = { site: "Maths Genie", label: "International A level maths worksheets", url: "https://mathsgenie.co.uk/international-a-level/maths/edexcel/worksheets" };
const pmtMaths: TopicalLink = { site: "Physics & Maths Tutor", label: "Maths by unit", url: `${PMT}/maths-revision/` };

const BY_UNIT: Record<string, TopicalLink[]> = {
  WBI13: [pmtUnit("Biology", 3)],
  WBI16: [pmtUnit("Biology", 6)],
  WMA11: [mathsGenie, smeMaths("Pure 1", "pure-1")],
  WMA12: [mathsGenie, smeMaths("Pure 2", "pure-2")],
  WMA13: [mathsGenie, smeMaths("Pure 3", "pure-3")],
  WMA14: [mathsGenie, smeMaths("Pure 4", "pure-4")],
  WST01: [pmtMaths, smeMaths("Statistics 1", "statistics-1")],
  WST02: [pmtMaths, smeMaths("Statistics 2", "statistics-2")],
  WDM11: [pmtMaths, smeMaths("Decision 1", "decision-1")],
  WME01: [{ site: "Physics & Maths Tutor", label: "M1 questions by topic", url: `${PMT}/a-level-maths-papers/m1-by-topic/` }, smeMaths("Mechanics 1", "mechanics-1")],
  WME02: [{ site: "Physics & Maths Tutor", label: "M2 questions by topic", url: `${PMT}/a-level-maths-papers/m2-by-topic/` }, smeMaths("Mechanics 2", "mechanics-2")],
  WFM01: [{ site: "Save My Exams", label: "Further Pure 1 topic questions", url: `${SME}/international-a-level/further-maths/edexcel/18/further-pure-1/topic-questions/` }],
  WFM02: [pmtMaths],
  WFM03: [pmtMaths],
  WPH11: [pmtPhysics(1)],
  WPH12: [pmtPhysics(2)],
  WPH14: [pmtPhysics(4)],
  WPH15: [pmtPhysics(5)],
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

const BIOLOGY = `${SME}/international-a-level/biology/edexcel/18/topic-questions/`;
const CHEMISTRY = `${SME}/international-a-level/chemistry/edexcel/17/topic-questions/`;
const PHYSICS = `${SME}/international-a-level/physics/edexcel/19/topic-questions/`;
const GEOGRAPHY = `${SME}/a-level/geography/edexcel/18/topic-questions/`;
const HISTORY = `${SME}/a-level/history/edexcel/15/`;
const ROUTE_E = "route-e-communist-states-in-the-twentieth-century/topic-questions";
const WARFARE = "paper-3-options/topic-questions/option-35-2-the-british-experience-of-warfare-c1790-1918";
const LITERATURE = `${SME}/a-level/english-literature/ocr/17/topic-questions/`;

const biology = (sections: Section[]): SectionedUnit => ({ base: BIOLOGY, sections });
const chemistry = (folder: string, sections: Section[]): SectionedUnit => ({
  base: `${CHEMISTRY}${folder}/`,
  sections,
  index: CHEMISTRY,
});
const physics = (folder: string, sections: Section[]): SectionedUnit => ({ base: `${PHYSICS}${folder}/`, sections, index: PHYSICS });
// The International A level has no such pages for these three, so the labels say what the pages are for.
const relabel = (prefix: string, sections: Section[]) => sections.map((s) => ({ ...s, label: `${prefix}: ${s.label}` }));
const geography = (sections: Section[]): SectionedUnit => ({ base: GEOGRAPHY, sections: relabel("UK A level", sections) });
const history = (sections: Section[]): SectionedUnit => ({ base: HISTORY, sections: relabel("UK A level", sections) });
const literature = (sections: Section[]): SectionedUnit => ({ base: LITERATURE, sections: relabel("UK A level, OCR", sections) });

/** Exported so that a test can check the codes against the curriculum. */
export const SECTIONED: Record<string, SectionedUnit> = {
  WBI11: biology([
    section(span("1", 1, 5), "Biological molecules", "1-molecules-transport-and-health/biological-molecules/exam-questions/"),
    section(span("1", 6, 11), "The circulatory system", "1-molecules-transport-and-health/the-circulatory-system/exam-questions/"),
    section(span("1", 12, 20), "Diet and health", "1-molecules-transport-and-health/diet-and-health/exam-questions/"),
    section(span("2", 1, 5), "Gas exchange, cell membranes and transport", "2-membranes-proteins-dna-and-gene-expression/gas-exchange-cell-membranes-and-transport/exam-questions/"),
    section(span("2", 6, 9), "Proteins", "2-membranes-proteins-dna-and-gene-expression/proteins/exam-questions/"),
    section(span("2", 10, 13), "DNA and gene expression", "2-membranes-proteins-dna-and-gene-expression/dna-and-gene-expression-/exam-questions/"),
    section(span("2", 14, 18), "Inheritance", "2-membranes-proteins-dna-and-gene-expression/inheritance/exam-questions/"),
  ]),
  WBI12: biology([
    section(span("3", 1, 8), "Cell structure and organisation", "3-cell-structure-reproduction-and-development/cell-structure-and-organisation/exam-questions/"),
    section(span("3", 9, 21), "Reproduction and inheritance", "3-cell-structure-reproduction-and-development/reproduction-and-inheritance/exam-questions/"),
    section(span("4", 1, 6), "Plant structure and function", "4-plant-structure-and-function-biodiversity-and-conservation/plant-structure-and-function/exam-questions/"),
    section(span("4", 7, 9), "Plants and conservation", "4-plant-structure-and-function-biodiversity-and-conservation/plants-and-conservation/exam-questions/"),
    section(span("4", 10, 13), "Plants and bacterial growth", "4-plant-structure-and-function-biodiversity-and-conservation/plants-and-bacterial-growth/exam-questions/"),
    section(span("4", 14, 21), "Classification and biodiversity", "4-plant-structure-and-function-biodiversity-and-conservation/classification-and-biodiversity/exam-questions/"),
  ]),
  WBI14: biology([
    section(span("5", 1, 8), "Photosynthesis", "5-energy-flow-ecosystems-and-the-environment/photosynthesis/exam-questions/"),
    section(span("5", 9, 15), "Ecosystems", "5-energy-flow-ecosystems-and-the-environment/ecosystems/exam-questions/"),
    section(span("5", 16, 26), "Environmental biology", "5-energy-flow-ecosystems-and-the-environment/environmental-biology/exam-questions/"),
    section(span("6", 1, 5), "Microbiology", "6-microbiology-immunity-and-forensics/microbiology/exam-questions/"),
    section(span("6", 6, 12), "Immunity", "6-microbiology-immunity-and-forensics/immunity/exam-questions/"),
    section(span("6", 13, 15), "Antibiotics", "6-microbiology-immunity-and-forensics/antibiotics/exam-questions/"),
    section("6.16", "Decomposition and decay", "6-microbiology-immunity-and-forensics/decomposition-and-decay/exam-questions/"),
    section(span("6", 17, 20), "Forensics", "6-microbiology-immunity-and-forensics/forensics/exam-questions/"),
  ]),
  WBI15: biology([
    section(span("7", 1, 8), "Respiration", "7-respiration-muscles-and-the-internal-environment/respiration/exam-questions/"),
    section(span("7", 9, 15), "Muscular movement", "7-respiration-muscles-and-the-internal-environment/muscular-movement/exam-questions/"),
    section(span("7", 16, 22), "The internal environment", "7-respiration-muscles-and-the-internal-environment/the-internal-environment/exam-questions/"),
    section(span("8", 1, 10), "The nervous system", "8-coordination-response-and-gene-technology/the-nervous-system/exam-questions/"),
    section(span("8", 11, 13), "Plant hormones", "8-coordination-response-and-gene-technology/plant-hormones/exam-questions/"),
    section(span("8", 14, 16), "The brain", "8-coordination-response-and-gene-technology/the-brain/exam-questions/"),
    section(span("8", 17, 22), "Gene technology", "8-coordination-response-and-gene-technology/gene-technology/exam-questions/"),
  ]),
  WCH11: chemistry("1-structure-bonding-and-introduction-to-organic-chemistry", [
    section("1", "Formulae and equations", "1-1-formulae-and-equations/structured-questions/"),
    section("1", "Amount of substance", "1-2-amount-of-substance/multiple-choice-questions/"),
    section(span("2", 1, 7), "Atomic structure", "1-3-atomic-structure/multiple-choice-questions/"),
    section(span("2", 8, 15), "Electrons and ions", "1-4-electrons-and-ions/multiple-choice-questions/"),
    section(span("2", 16, 18), "The Periodic Table", "1-5-the-periodic-table/structured-questions/"),
    section([...span("3", 1, 9), ...span("3", 20, 22)], "Ionic and metallic bonding and structure", "1-6-ionic-and-metallic-bonding-and-structure/structured-questions/"),
    section(span("3", 10, 19), "Covalent bonding and structure", "1-7-covalent-bonding-and-structure/structured-questions/"),
    section([...span("4", 1, 8), "4.10", "4.11"], "Introductory organic chemistry", "1-8-introductory-organic-chemistry/multiple-choice-questions/"),
    section(["4.7", "4.8", "4.9", ...span("4", 12, 18)], "Alkanes", "1-9-alkanes/structured-questions/"),
    section("5", "Alkenes", "1-10-alkenes/structured-questions/"),
  ]),
  WCH12: chemistry("2-energetics-group-chemistry-halogenoalkanes-and-alcohols", [
    section("6", "Energetics", "2-1-energetics/multiple-choice-questions/"),
    section("7", "Intermolecular forces", "2-2-intermolecular-forces/multiple-choice-questions/"),
    section([...span("8", 1, 10), ...span("8", 20, 23)], "Redox chemistry and acid-base titrations", "2-3-redox-chemistry-and-acid-base-titrations/multiple-choice-questions/"),
    section(span("8", 11, 19), "Groups 1 and 2", "2-4-groups-1-and-2/multiple-choice-questions/"),
    section(span("8", 24, 28), "Group 7", "2-5-group-7/structured-questions/"),
    section("9", "Introduction to kinetics and equilibria", "2-6-introduction-to-kinetics-and-equilibria/structured-questions/"),
    section(span("10", 1, 5), "Introduction to organic reactions", "2-7-organic-chemistry-introduction/multiple-choice-questions/"),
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
    section(span("1.3", 9, 14), "Forces and momentum", "forces-and-momentum/structured-questions/"),
    section(["1.3.15", "1.3.16"], "Moments", "moments/structured-questions/"),
    section(span("1.3", 17, 22), "Work, energy and power", "work-energy-and-power/structured-questions/"),
    section(span("1.4", 23, 26), "Density, upthrust and viscous drag", "density-upthrust-and-viscous-drag/structured-questions/"),
    section(span("1.4", 27, 32), "Stretching materials", "stretching-materials/structured-questions/"),
  ]),
  WPH12: physics("2-waves-and-electricity", [
    section(span("2.3", 33, 38), "Transverse and longitudinal waves", "transverse-and-longitudinal-waves/multiple-choice-questions/"),
    section(span("2.3", 39, 43), "Interference and stationary waves", "interference-and-stationary-waves/structured-questions/"),
    section(span("2.3", 44, 49), "Refraction, reflection and polarisation", "refraction-reflection-and-polarisation/structured-questions/"),
    section(span("2.3", 50, 58), "Waves, electrons and photons", "waves-electrons-and-photons/multiple-choice-questions/"),
    section(span("2.3", 59, 63), "The photoelectric effect and atomic spectra", "the-photoelectric-effect-and-atomic-spectra/structured-questions/"),
    section(span("2.4", 64, 70), "Current, potential difference, resistance and power", "current-potential-difference-resistance-and-power/structured-questions/"),
    section(span("2.4", 71, 76), "Resistance, resistivity and potential dividers", "resistance-resistivity-and-potential-dividers/multiple-choice-questions/"),
    section(span("2.4", 77, 80), "E.m.f. and modelling resistance", "e-m-f-and-modelling-resistance/multiple-choice-questions/"),
  ]),
  WPH13: physics("3-practical-skills-in-physics-i", [
    section("P.1", "Practical skills I: planning", "practical-skills-i-planning/structured-questions/"),
    section("P.2", "Practical skills I: implementation and measurements", "practical-skills-i-implementation-and-measurements/structured-questions/"),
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
    section(span("5.4", 133, 136), "Nuclear fusion and fission", "nuclear-fusion-and-fission/multiple-choice-questions/"),
    section(span("5.4", 137, 142), "Radioactive decay", "radioactivity-decay/multiple-choice-questions/"),
    section(span("5.5", 143, 147), "Simple harmonic motion", "simple-harmonic-motion/multiple-choice-questions/"),
    section(span("5.5", 148, 153), "Resonance", "resonance/structured-questions/"),
    section(span("5.6", 154, 160), "Gravitational fields", "gravitational-fields/structured-questions/"),
    section(span("5.6", 161, 163), "Black body radiation", "black-body-radiation/multiple-choice-questions/"),
    section(span("5.6", 164, 168), "Astronomy", "astronomy/structured-questions/"),
    section(span("5.6", 169, 171), "Cosmology", "cosmology/structured-questions/"),
  ]),
  WPH16: physics("6-practical-skills-in-physics-ii", [
    section("P.1", "Practical skills II: planning", "practical-skills-ii-planning/structured-questions/"),
    section("P.2", "Practical skills II: implementation and measurements", "practical-skills-ii-implementation-and-measurements/structured-questions/"),
    section("P.3", "Practical skills II: analysis", "practical-skills-ii-analysis/structured-questions/"),
  ]),
  WGE01: geography([
    section(["1.3.1", "1.3.2"], "Risk of tectonic hazards", "1-tectonic-processes-and-hazards/1-1-risk-of-tectonic-hazards/exam-questions/"),
    section(["1.3.2", "1.3.3"], "Tectonic hazards and impacts", "1-tectonic-processes-and-hazards/1-2-tectonic-hazards-and-impacts/exam-questions/"),
    section("1.3.3", "Management of tectonic hazards", "1-tectonic-processes-and-hazards/1-3-management-of-tectonic-hazards/exam-questions/"),
    section("1.3.4", "Climate change and glaciated landscapes", "2-glaciated-landscape-and-change/2-1-climate-change-and-glaciated-landscapes/exam-questions/"),
    section(["1.3.5", "1.3.6"], "Global climate system links to carbon and water cycles", "8-the-carbon-cycle-and-energy-insecurity/8-3-global-climate-system-links-to-carbon-and-water-cycles/exam-questions/"),
    section(["1.4.1", "1.4.2"], "Causes of globalisation", "4-globalisation/4-1-causes-of-globalisation/exam-questions/"),
    section("1.4.2", "Managing global issues and conflicts", "11-migration-identity-and-sovereignty/11-3-managing-global-issues-and-conflicts/exam-questions/"),
    section(["1.4.3", "1.4.5", "1.4.6"], "Impacts of globalisation", "4-globalisation/4-2-impacts-of-globalisation/exam-questions/"),
    section("1.4.3", "Consequences of globalisation", "4-globalisation/4-3-consequences-of-globalisation/exam-questions/"),
    section("1.4.5", "Globalisation and migration", "11-migration-identity-and-sovereignty/11-1-globalisation-and-migration/exam-questions/"),
  ]),
  WGE02: geography([
    section(["2.3.1", "2.3.2"], "Coastal processes", "3-coastal-landscapes-and-change/3-1-coastal-processes/exam-questions/"),
    section("2.3.2", "Coastal landforms and landscapes", "3-coastal-landscapes-and-change/3-2-coastal-landforms-and-landscapes/exam-questions/"),
    section("2.3.4", "Coastal erosion and sea level change", "3-coastal-landscapes-and-change/3-3-coastal-erosion-and-sea-level-change/exam-questions/"),
    section("2.3.4", "Coastal management", "3-coastal-landscapes-and-change/3-4-coastal-management/exam-questions/"),
    section("2.4.4", "Regeneration", "5-regenerating-places/5-2-regeneration/exam-questions/"),
    section("2.4.4", "Management of regeneration", "5-regenerating-places/5-3-management-of-regeneration/exam-questions/"),
    section("2.4.4", "Success of regeneration", "5-regenerating-places/5-4-success-of-regeneration/exam-questions/"),
    section("FW.3", "Investigation, with statistical tests", "12-investigation/12-1-investigation/exam-questions/"),
  ]),
  WGE03: geography([
    section(["3.3.2", "3.6.1"], "Factors influencing the hydrological system", "7-the-water-cycle-and-water-insecurity/7-2-factors-influencing-the-hydrological-system/exam-questions/"),
    section(span("3.5", 1, 3), "Increasing energy demand", "8-the-carbon-cycle-and-energy-insecurity/8-2-increasing-energy-demand/exam-questions/"),
    section("3.6.1", "Hydrological cycle", "7-the-water-cycle-and-water-insecurity/7-1-hydrological-cycle/exam-questions/"),
    section(span("3.6", 1, 3), "Water insecurity", "7-the-water-cycle-and-water-insecurity/7-3-water-insecurity/exam-questions/"),
    section("3.7.1", "Superpowers", "9-superpowers/9-1-superpowers/exam-questions/"),
    section("3.7.2", "Impacts of superpowers", "9-superpowers/9-2-impacts-of-superpowers/exam-questions/"),
    section("3.7.3", "Superpowers and spheres of influence", "9-superpowers/9-3-superpowers-and-spheres-of-influence/exam-questions/"),
    section(["3.8.1", "3.8.2"], "Human development", "10-health-human-rights-and-intervention/10-1-human-development/exam-questions/"),
    section("3.8.3", "Interventions and outcomes", "10-health-human-rights-and-intervention/10-4-interventions-and-outcomes/exam-questions/"),
    section("3.8.3", "Managing global issues and conflicts", "11-migration-identity-and-sovereignty/11-3-managing-global-issues-and-conflicts/exam-questions/"),
  ]),
  WGE04: geography([
    section("4.3.1", "Risk of tectonic hazards", "1-tectonic-processes-and-hazards/1-1-risk-of-tectonic-hazards/exam-questions/"),
    section("4.3.2", "Tectonic hazards and impacts", "1-tectonic-processes-and-hazards/1-2-tectonic-hazards-and-impacts/exam-questions/"),
    section("4.3.3", "Management of tectonic hazards", "1-tectonic-processes-and-hazards/1-3-management-of-tectonic-hazards/exam-questions/"),
    section("4.5.2", "Demographic and cultural tensions", "6-diverse-places/6-3-demographic-and-cultural-tensions/exam-questions/"),
    section("4.5.3", "Impacts of globalisation", "4-globalisation/4-2-impacts-of-globalisation/exam-questions/"),
    section("4.6.1", "Human development", "10-health-human-rights-and-intervention/10-1-human-development/exam-questions/"),
  ]),
  // Option 1B starts in 1900 and the pages on China in 1949, so only the later topics have one.
  WHI02: history([
    section(["1B.1.3", "1B.2.3"], "Establishing Communist rule in China", `${ROUTE_E}/paper-2-option-2e-maos-china-1949-76/establishing-communist-rule/exam-questions/`),
    section("1B.1.3", "The Cultural Revolution and aftermath", `${ROUTE_E}/paper-2-option-2e-maos-china-1949-76/the-cultural-revolution-and-aftermath-1966-76/exam-questions/`),
    section("1B.3.3", "Agriculture and industry in China, 1949–65", `${ROUTE_E}/paper-2-option-2e-maos-china-1949-76/agriculture-and-industry-1949-65/exam-questions/`),
    section("1B.4", "Social and cultural changes in China, 1949–76", `${ROUTE_E}/paper-2-option-2e-maos-china-1949-76/social-and-cultural-changes-1949-76/exam-questions/`),
    section("1C.1", "Communist government in the USSR", `${ROUTE_E}/paper-1-option-1e-russia-1917-91-from-lenin-to-yeltsin/communist-government-in-the-ussr-1917-1985/exam-questions/`),
    section("1C.1.3", "What explains the fall of the USSR", `${ROUTE_E}/paper-1-option-1e-russia-1917-91-from-lenin-to-yeltsin/what-explains-the-fall-of-the-ussr-c1985-1991---historical-interpretations/exam-questions/`),
    section("1C.2", "Industrial and agricultural change in the USSR", `${ROUTE_E}/paper-1-option-1e-russia-1917-91-from-lenin-to-yeltsin/industrial-and-agricultural-change-in-the-ussr-1917-1985/exam-questions/`),
    section("1C.3", "Control of the people in the USSR", `${ROUTE_E}/paper-1-option-1e-russia-1917-91-from-lenin-to-yeltsin/control-of-the-people-in-the-ussr-1917-1985/exam-questions/`),
    section("1C.4", "Social developments in the USSR", `${ROUTE_E}/paper-1-option-1e-russia-1917-91-from-lenin-to-yeltsin/social-developments-in-the-ussr-1917-1985/exam-questions/`),
  ]),
  WHI03: history([
    section(span("1B", 1, 4), "British at war overseas, 1793–1918", `${WARFARE}/british-at-war-overseas-aspects-in-depth-1793-1918/exam-questions/`),
    section(["1B.1.2", "1B.2.2", "1B.3.2", "1B.4.2"], "Changes in organising the military", `${WARFARE}/changes-in-organising-the-military-c1790-1918/exam-questions/`),
    section(["1B.1.2", "1B.4.2"], "Changes in weaponry and the role of the people", `${WARFARE}/changes-in-weaponry-and-the-role-of-the-people-c1790-1918/exam-questions/`),
  ]),
  WET02: literature([section("OT", "Othello", "1-shakespeare/othello/exam-questions/")]),
  WET03: literature([section("HT", "The Handmaid’s Tale", "3-comparative-and-contextual-study/the-handmaids-tale/exam-questions/")]),
  WET04: literature([
    section("HA", "Hamlet", "1-shakespeare/hamlet/exam-questions/"),
    section("KL", "King Lear", "1-shakespeare/king-lear/exam-questions/"),
    section("TS", "The Taming of the Shrew", "1-shakespeare/the-taming-of-the-shrew/exam-questions/"),
  ]),
};

function sectionLinks(unitId: string, topicCode: string, subtopicCodes: string[]): TopicalLink[] {
  const unit = SECTIONED[unitId];
  if (!unit) return [];
  const site = "Save My Exams";
  const within = (code: string, parent: string) => code === parent || code.startsWith(`${parent}.`);
  const found = unit.sections
    .filter((s) => s.codes.some((c) => within(topicCode, c) || subtopicCodes.some((sub) => within(c, sub))))
    .map((s) => ({ site, label: s.label, url: unit.base + s.path }));
  if (found.length || !unit.index) return found;
  return [{ site, label: "All topic questions", url: unit.index }];
}

// The four themes of the UK A level have the same sections as Units 1 to 4.
const BUSINESS: Record<string, string> = {
  "1.1": "1-marketing-and-people/1-1-meeting-customer-needs",
  "1.2": "1-marketing-and-people/1-2-market",
  "1.3": "1-marketing-and-people/1-3-marketing-mix-and-strategy",
  "1.4": "1-marketing-and-people/1-4-managing-people",
  "1.5": "1-marketing-and-people/1-5-entrepreneurs-and-leaders",
  "2.1": "2-managing-business-activities/2-1-raising-finance",
  "2.2": "2-managing-business-activities/2-2-financial-planning",
  "2.3": "2-managing-business-activities/2-3-managing-finance",
  "2.4": "2-managing-business-activities/2-4-resource-management",
  "2.5": "2-managing-business-activities/2-5-external-influences",
  "3.1": "3-business-decisions-and-strategy/3-1-business-objectives-and-strategy",
  "3.2": "3-business-decisions-and-strategy/3-2-business-growth",
  "3.3": "3-business-decisions-and-strategy/3-3-decision-making-techniques",
  "3.4": "3-business-decisions-and-strategy/3-4-influences-on-business-decisions",
  "3.5": "3-business-decisions-and-strategy/3-5-assessing-competitiveness",
  "3.6": "3-business-decisions-and-strategy/3-6-managing-change",
  "4.1": "4-global-business/4-1-globalisation",
  "4.2": "4-global-business/4-2-global-markets-and-business-expansion",
  "4.3": "4-global-business/4-3-global-marketing",
  "4.4": "4-global-business/4-4-global-industries-and-multinational-corporations",
};

/** Links for a topic. The page of a topic with subtopics shows the links of its subtopics too. */
export function topicalLinks(unitId: string, topicCode: string, subtopicCodes: string[] = []): TopicalLink[] {
  if (unitId.startsWith("WBS")) {
    const section = topicCode.split(".").slice(0, 2).join(".");
    const page = BUSINESS[section];
    return page ? [{ site: "Save My Exams", label: `UK A level questions on ${section}`, url: `${SME}/a-level/business/edexcel/17/topic-questions/${page}/exam-questions/` }] : [];
  }
  return [...(BY_UNIT[unitId] ?? []), ...sectionLinks(unitId, topicCode, subtopicCodes)];
}
