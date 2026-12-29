import { chemistry as config } from "../subjects/chemistry";
import type { SubtopicDef, SubjectDef, TopicDef, UnitDef } from "./types";

// Pearson Edexcel International Advanced Level in Chemistry (YCH11), International Advanced
// Subsidiary XCH11. Specification Issue 1 (September 2017), first teaching September 2018.
// Topics are the specification's topics. Each numbered specification point is a subtopic,
// paraphrased. Core practicals keep their specification numbers so that Units 3 and 6 can refer
// to them.

const chemistryTeaching = [
  "Mark schemes are points-based: each separate, correct idea earns a mark.",
  "Use exact terms: 'electrostatic attraction between the nuclei and the shared pair of electrons', not 'the atoms are attracted'.",
  "Say which particles or forces are involved. Covalent bonds are not broken when a simple molecular substance melts or boils.",
  "Calculations: show each step, keep full values on the calculator until the end, and give the answer to the significant figures of the data with units and sign.",
  "Equations must balance. Give state symbols when the question asks for them. Ionic equations leave out spectator ions.",
  "Mechanisms: curly arrows start from a bond or a lone pair. Show the dipoles, lone pairs and charges the question needs.",
  "Observations are what is seen: 'effervescence' or 'white precipitate', not the name of the product.",
];

const practicalTeaching = [
  "Questions use the core practicals and other experiments to test planning, technique, data handling and evaluation, not recall of theory alone.",
  "Name the apparatus precisely (for example a volumetric flask, a pipette, a burette) and say why it is used.",
  "Record burette readings to 0.05 cm³ and use concordant titres for the mean.",
  "Percentage uncertainty is the uncertainty in the measurement divided by the value, times 100. A difference between two readings has two uncertainties.",
  "Graphs: sensible scales, labelled axes with units, points plotted accurately and a line of best fit that ignores anomalies.",
  "Suggest improvements that deal with the actual source of error, and match safety precautions to the hazard of the substance.",
];

/** A specification point. */
const sp = (code: string, title: string, points: string[], formulas?: string[]): SubtopicDef => ({ code, title, points, ...(formulas ? { formulas } : {}) });

// ---------------------------------------------------------------- core practicals

const CP: Record<string, { title: string; points: string[] }> = {
  "1": { title: "Molar volume of a gas", points: ["Measure the molar volume of a gas."] },
  "2": { title: "Enthalpy change using Hess's law", points: ["Determine the enthalpy change of a reaction using Hess's law."] },
  "3": { title: "Concentration of hydrochloric acid", points: ["Find the concentration of a solution of hydrochloric acid by titration."] },
  "4": { title: "Standard solution and sodium hydroxide", points: ["Prepare a standard solution from a solid acid and use it to find the concentration of a solution of sodium hydroxide."] },
  "5": { title: "Hydrolysis of halogenoalkanes", points: ["Investigate the rates of hydrolysis of some halogenoalkanes."] },
  "6": { title: "Chlorination of 2-methylpropan-2-ol", points: ["Chlorinate 2-methylpropan-2-ol with concentrated hydrochloric acid, then separate and purify the product."] },
  "7": { title: "Oxidation of propan-1-ol", points: ["Oxidise propan-1-ol to produce propanal and propanoic acid."] },
  "8": { title: "Analysis of unknowns I", points: ["Analyse some inorganic and organic unknowns."] },
  "9a": { title: "Iodine and propanone by titration", points: ["Follow the rate of the iodine-propanone reaction by a titrimetric method."] },
  "9b": { title: "Clock reaction", points: ["Investigate a clock reaction (Harcourt-Esson, iodine clock)."] },
  "10": { title: "Activation energy", points: ["Find the activation energy of a reaction."] },
  "11": { title: "Ka of a weak acid", points: ["Find the Ka value for a weak acid."] },
  "12": { title: "Electrochemical cells", points: ["Investigate some electrochemical cells."] },
  "13a": { title: "Iron(II) and manganate(VII) titration", points: ["Carry out a redox titration with iron(II) ions and potassium manganate(VII)."] },
  "13b": { title: "Thiosulfate and iodine titration", points: ["Carry out a redox titration with sodium thiosulfate and iodine."] },
  "14": { title: "A transition metal complex", points: ["Prepare a transition metal complex."] },
  "15": { title: "Analysis of unknowns II", points: ["Analyse some inorganic and organic unknowns."] },
  "16": { title: "Preparation of aspirin", points: ["Prepare aspirin, then purify it and check its purity."] },
};

/** One or more core practicals at a specification point, numbered as in the specification. */
const cp = (code: string, ...ids: string[]): SubtopicDef => ({
  code,
  title: ids.length > 1 ? `Core practicals ${ids.join(" and ")}: ${ids.map((i) => CP[i].title.toLowerCase()).join("; ")}` : `Core practical ${ids[0]}: ${CP[ids[0]].title}`,
  points: ids.flatMap((i) => CP[i].points),
});

/** The core practicals as topics of a practical skills unit. */
const cpTopic = (ids: string[]): TopicDef => ({ code: "CP", title: "Core practicals", subtopics: ids.map((i) => ({ code: `CP.${i}`, title: `Core practical ${i}: ${CP[i].title}`, points: CP[i].points })) });

// ---------------------------------------------------------------- Unit 1

const topic1: TopicDef = {
  code: "1",
  title: "Formulae, equations and amount of substance",
  summary: "Ideas from this topic are used in every other unit.",
  subtopics: [
    sp("1.1", "Chemical terms", ["Atom, element, ion, molecule, compound, empirical formula and molecular formula."]),
    sp("1.2", "The mole and the Avogadro constant", ["The mole is the unit of amount of substance. Calculations with the Avogadro constant, L."], ["N = nL", "L = 6.02 \\times 10^{23}\\ \\text{mol}^{-1}"]),
    sp("1.3", "Balanced and ionic equations", ["Write balanced full and ionic equations, with state symbols."]),
    sp("1.4", "Relative masses, molar mass and ppm", [
      "Relative atomic mass on the ¹²C scale.",
      "Relative molecular mass and relative formula mass, worked out from relative atomic masses. Relative formula mass is the term for giant structures.",
      "Molar mass in g mol⁻¹, and parts per million (ppm), including gases in the atmosphere.",
    ], ["n = \\frac{m}{M}"]),
    sp("1.5", "Concentration of solutions", ["Calculate concentration in mol dm⁻³ and g dm⁻³. Titration calculations come in Unit 2."], ["c = \\frac{n}{V}"]),
    sp("1.6", "Empirical and molecular formulae", ["Use experimental data to calculate empirical and molecular formulae."]),
    sp("1.7", "Reacting masses", ["Use equations to calculate reacting masses, and masses to work out equations, through amount of substance and molar mass."]),
    sp("1.8", "Gas volumes", ["Use equations to calculate volumes of gases and the reverse, with amount of substance, the molar volume of gases, and pV = nRT for gases and volatile liquids."], ["pV = nRT", "n = \\frac{V}{V_m}"]),
    sp("1.9", "Percentage yield and atom economy", ["Calculate percentage yields and percentage atom economies by mass for laboratory and industrial processes, from equations and results."], [
      "\\text{atom economy} = \\frac{\\text{molar mass of desired product}}{\\text{sum of molar masses of all products}} \\times 100\\%",
      "\\text{percentage yield} = \\frac{\\text{actual yield}}{\\text{theoretical yield}} \\times 100\\%",
    ]),
    sp("1.10", "Formulae and equations by experiment", ["Find a formula or confirm an equation by experiment, and evaluate the data."]),
    cp("1.11", "1"),
    sp("1.12", "Equations from test-tube reactions", ["Relate full and ionic equations, with state symbols, to what is seen in displacement reactions, typical reactions of acids, and precipitation reactions."]),
  ],
};

const topic2: TopicDef = {
  code: "2",
  title: "Atomic structure and the Periodic Table",
  subtopics: [
    sp("2.1", "Structure of the atom", ["The atom as protons, neutrons and electrons."]),
    sp("2.2", "Relative mass and charge", ["Relative mass and charge of protons, neutrons and electrons."]),
    sp("2.3", "Atomic number and mass number", ["Meaning of atomic (proton) number and mass number."]),
    sp("2.4", "Counting subatomic particles", ["Use atomic and mass numbers to find the number of each particle in an atom or ion."]),
    sp("2.5", "Isotopes", ["Meaning of the term isotope."]),
    sp("2.6", "Mass spectrometry of elements and molecules", [
      "Basic principles of a mass spectrometer.",
      "Deduce isotopic composition from a spectrum; calculate relative atomic mass from relative abundances and the reverse.",
      "Find the relative molecular mass of a molecule and so identify it. Ions may have a 2+ charge.",
    ], ["A_r = \\frac{\\sum(\\text{isotopic mass} \\times \\text{abundance})}{\\sum \\text{abundance}}"]),
    sp("2.7", "Predicting mass spectra of diatomic molecules", ["Predict mass spectra, with relative peak heights, for diatomic molecules such as chlorine from isotopic abundances."]),
    sp("2.8", "Ionisation energies", ["Define first, second and third ionisation energies. All ionisation energies are endothermic."]),
    sp("2.9", "Orbitals", ["An orbital is a region that can hold up to two electrons with opposite spins."]),
    sp("2.10", "What affects ionisation energy", ["The number of protons, electron shielding, and the sub-shell the electron is removed from."]),
    sp("2.11", "Evidence for electronic structure", [
      "Successive ionisation energies are evidence for quantum shells and show the group of the element.",
      "First ionisation energies of successive elements are evidence for sub-shells.",
    ]),
    sp("2.12", "Shapes of s and p orbitals", ["Describe the shapes of s and p orbitals."]),
    sp("2.13", "Filling orbitals", ["Orbitals in a sub-shell take one electron each before pairing. Paired electrons have opposite spin."]),
    sp("2.14", "Electronic configurations", ["Predict configurations of atoms from hydrogen to krypton and their ions, in s, p, d notation and electrons-in-boxes notation."]),
    sp("2.15", "Configuration and chemical properties", ["Electronic configuration determines the chemical properties of an element."]),
    sp("2.16", "Blocks of the Periodic Table", ["The s, p and d blocks, and how many electrons s, p and d sub-shells hold in the first four quantum shells."]),
    sp("2.17", "Periodic properties", ["Represent data for elements 1 to 36 in graphs, including logarithms of first ionisation energies, and explain what a periodic property is."]),
    sp("2.18", "Trends in Periods 2 and 3", [
      "Melting and boiling temperatures across Periods 2 and 3, from the structure and bonding of the elements.",
      "The general increase and the specific changes in ionisation energy across Periods 2 and 3.",
      "The decrease in first ionisation energy down a group.",
    ]),
  ],
};

const topic3: TopicDef = {
  code: "3",
  title: "Bonding and structure",
  subtopics: [
    sp("3.1", "Evidence for ions", ["Evidence from the physical properties of ionic compounds, electron density maps and the migration of ions."]),
    sp("3.2", "Formation of ions", ["Ions form by loss or gain of electrons."]),
    sp("3.3", "Dot-and-cross diagrams of ions", ["Draw dot-and-cross diagrams of cations and anions."]),
    sp("3.4", "Giant ionic lattices", ["Ionic crystals are giant lattices of ions."]),
    sp("3.5", "Ionic bonding", ["Ionic bonding is the strong net electrostatic attraction between ions."]),
    sp("3.6", "Strength of ionic bonding", ["How ionic radius and ionic charge affect the strength of ionic bonding."]),
    sp("3.7", "Trends in ionic radius", ["Why ionic radius changes down a group and in a set of isoelectronic ions, including N³⁻ to Al³⁺."]),
    sp("3.8", "Polarisation of ions", ["Meaning of polarisation as applied to ions."]),
    sp("3.9", "Polarising power and polarisability", ["The polarising power of a cation and the polarisability of an anion depend on radius and charge."]),
    sp("3.10", "Covalent bonding", ["The strong electrostatic attraction between two nuclei and the shared pair of electrons between them, with evidence from giant atomic structures and electron density maps of simple molecules."]),
    sp("3.11", "Dot-and-cross diagrams of molecules", ["Molecules with single, double and triple bonds.", "Species with dative covalent (coordinate) bonds, including Al₂Cl₆ and the ammonium ion."]),
    sp("3.12", "Graphite, diamond and graphene", ["The giant lattices of carbon atoms and the uses that follow from their structures."]),
    sp("3.13", "Electronegativity", ["Meaning of electronegativity for atoms in a covalent bond."]),
    sp("3.14", "The ionic to covalent continuum", ["Ionic and covalent bonding are the extremes of a continuum. Electronegativity differences lead to polar bonds and molecules, and to ionic bonding when large enough."]),
    sp("3.15", "Polar bonds and polar molecules", ["Tell polar bonds from polar molecules, and predict whether a molecule is polar."]),
    sp("3.16", "Electron-pair repulsion theory", ["The principles used to interpret and predict the shapes of simple molecules and ions."]),
    sp("3.17", "Bond length and bond angle", ["Meaning of bond length and bond angle."]),
    sp("3.18", "Shapes to know", ["Know and explain the shapes of, and bond angles in, BeCl₂, BCl₃, CH₄, NH₃, NH₄⁺, H₂O, CO₂, gaseous PCl₅, SF₆ and C₂H₄."]),
    sp("3.19", "Predicting shapes", ["Apply electron-pair repulsion theory to molecules and ions analogous to those in 3.18."]),
    sp("3.20", "Metal lattices", ["Metals are giant lattices of metal ions in a sea of delocalised electrons."]),
    sp("3.21", "Metallic bonding", ["The strong electrostatic attraction between metal ions and the delocalised electrons."]),
    sp("3.22", "Properties of metals", ["Use the model to explain electrical conductivity and high melting temperature."]),
  ],
};

const topic4: TopicDef = {
  code: "4",
  title: "Introductory organic chemistry and alkanes",
  subtopics: [
    sp("4.1", "Hazard and risk", ["The difference between hazard and risk."]),
    sp("4.2", "Risk assessment", ["Hazards of organic compounds and why risk assessments are needed."]),
    sp("4.3", "Reducing risk", ["Working on a smaller scale, taking precautions specific to the hazard, or using a method with less hazardous substances."]),
    sp("4.4", "Homologous series and functional groups", ["What a homologous series and a functional group are."]),
    sp("4.5", "Naming and drawing compounds", ["IUPAC names, with prefixes up to C₁₀.", "Structural, displayed and skeletal formulae."]),
    sp("4.6", "Types of reaction", ["Classify reactions as addition, substitution, oxidation, reduction or polymerisation."]),
    sp("4.7", "Breaking bonds", ["Homolytic bond breaking gives free radicals; heterolytic bond breaking gives ions."]),
    sp("4.8", "Free radicals and electrophiles", ["Definitions of free radical and electrophile."]),
    sp("4.9", "Alkanes and cycloalkanes", ["General formulae. They are saturated hydrocarbons, with single bonds only."], ["C_nH_{2n+2}", "C_nH_{2n}\\ \\text{(cycloalkanes)}"]),
    sp("4.10", "Structural isomerism", ["What structural isomerism is, and drawing the structural isomers for a molecular formula."]),
    sp("4.11", "Isomers of alkanes and cycloalkanes", ["Draw and name the structural isomers with up to six carbon atoms."]),
    sp("4.12", "Fuels from crude oil", ["Fractional distillation, cracking and reforming of crude oil, with equations."]),
    sp("4.13", "Pollutants from burning fuels", ["Carbon monoxide, oxides of nitrogen and sulfur, carbon particulates and unburned hydrocarbons."]),
    sp("4.14", "Problems caused by pollutants", ["Why carbon monoxide is toxic, and the acidity of oxides of nitrogen and sulfur."]),
    sp("4.15", "Alternative fuels", ["Reasons for developing them: sustainability and lower emissions, including CO₂ and climate change."]),
    sp("4.16", "Carbon neutrality", ["Apply the idea to fuels such as petrol, bioethanol and hydrogen."]),
    sp("4.17", "Reactions of alkanes", ["Combustion in oxygen, and reactions with halogens."]),
    sp("4.18", "Free radical substitution", [
      "Mechanism of the reaction of an alkane with a halogen: initiation with curly half-arrows, propagation and termination.",
      "A free radical has an unpaired electron, shown by a single dot.",
      "The reaction has limited use in synthesis because further substitution takes place.",
    ]),
  ],
};

const topic5: TopicDef = {
  code: "5",
  title: "Alkenes",
  subtopics: [
    sp("5.1", "Alkenes and the double bond", ["General formula. Alkenes and cycloalkenes are unsaturated: their C=C bond is a σ bond and a π bond."], ["C_nH_{2n}\\ \\text{(alkenes)}"]),
    sp("5.2", "Geometric isomerism", ["Restricted rotation about C=C and the groups on each carbon atom."]),
    sp("5.3", "E–Z naming", ["The E–Z system, and why it is needed when cis and trans names break down."]),
    sp("5.4", "Reactions of alkenes", [
      "Hydrogen with a nickel catalyst gives an alkane.",
      "Halogens give di-substituted halogenoalkanes; hydrogen halides give mono-substituted ones.",
      "Steam with an acid catalyst gives an alcohol.",
      "Acidified potassium manganate(VII) oxidises the double bond to a diol.",
    ]),
    sp("5.5", "Test for C=C", ["The test with bromine or bromine water."]),
    sp("5.6", "Electrophilic addition", [
      "Mechanisms with curly arrows, and evidence where possible, for bromine and hydrogen bromide with ethene, and hydrogen bromide with propene.",
      "Relative stability of primary, secondary and tertiary carbocations.",
    ]),
    sp("5.7", "Addition polymerisation", ["Describe it, and draw the repeat unit from the monomer and the reverse."]),
    sp("5.8", "Disposal of polymers", ["Limiting the problems: biodegradable polymers, and removing toxic gases produced by incineration."]),
  ],
};

export const Chemistry1: UnitDef = {
  id: "WCH11",
  shortCode: "Unit 1",
  name: "Structure, bonding and introduction to organic chemistry",
  subjectId: "chemistry",
  level: "AS",
  kind: "chemistry",
  defaultStatus: "included",
  assessment: {
    paperCode: "WCH11/01",
    durationMinutes: 90,
    marks: 80,
    format: "Written paper. All questions compulsory. Section A: multiple choice. Section B: short open, open-response, calculation and extended-writing questions. At least 18 marks target mathematics.",
    series: ["January", "June", "October"],
    weighting: "40% of IAS, 20% of IAL",
    calculator: "allowed",
  },
  verification: "spec-verified",
  verificationNote: "Compared with the Pearson Edexcel IAL Chemistry specification, Issue 1 (September 2017), Topics 1 to 5.",
  teachingNotes: chemistryTeaching,
  topics: [topic1, topic2, topic3, topic4, topic5],
};

// ---------------------------------------------------------------- Unit 2

const topic6: TopicDef = {
  code: "6",
  title: "Energetics",
  subtopics: [
    sp("6.1", "Enthalpy change", ["ΔH is the heat energy change at constant pressure. Standard conditions are 100 kPa and a stated temperature, usually 298 K."]),
    sp("6.2", "Exothermic and endothermic", ["Exothermic reactions have a negative ΔH; endothermic reactions have a positive ΔH."]),
    sp("6.3", "Enthalpy level diagrams", ["Draw and interpret enthalpy level diagrams for exothermic and endothermic changes."]),
    sp("6.4", "Standard enthalpy changes", ["Definitions of the standard enthalpy changes of reaction, formation, combustion, neutralisation and atomisation."]),
    sp("6.5", "Enthalpy changes from experiments", ["Calculate the energy transferred, then the enthalpy change in kJ mol⁻¹, for mixing in an insulated container and for combustion with a calorimeter."], ["q = mc\\Delta T", "\\Delta H = -\\frac{q}{n}"]),
    sp("6.6", "Hess's law", ["Construct enthalpy cycles and calculate enthalpy changes from data given, looked up or measured."], ["\\Delta_r H = \\sum \\Delta_f H(\\text{products}) - \\sum \\Delta_f H(\\text{reactants})", "\\Delta_r H = \\sum \\Delta_c H(\\text{reactants}) - \\sum \\Delta_c H(\\text{products})"]),
    cp("6.7", "2"),
    sp("6.8", "Evaluating enthalpy experiments", ["Sources of error, uncertainty and assumptions, with graphs and cooling curve corrections, for mixing and spirit burner experiments."]),
    sp("6.9", "Bond enthalpies", ["Bond enthalpy and mean bond enthalpy, using them to calculate enthalpy changes, and the limits of the method."], ["\\Delta H = \\sum(\\text{bonds broken}) - \\sum(\\text{bonds made})"]),
    sp("6.10", "Finding mean bond enthalpies", ["Calculate mean bond enthalpies from enthalpy changes of reaction."]),
    sp("6.11", "Bond enthalpy and reactivity", ["What bond enthalpies suggest about which bond breaks first and how fast a reaction is at room temperature."]),
  ],
};

const topic7: TopicDef = {
  code: "7",
  title: "Intermolecular forces",
  subtopics: [
    sp("7.1", "Types of intermolecular force", ["London forces, permanent dipole-permanent dipole interactions and hydrogen bonds."]),
    sp("7.2", "Hydrogen bonding", ["The interactions in H₂O, liquid NH₃ and liquid HF that give rise to hydrogen bonding."]),
    sp("7.3", "Anomalous properties of water", ["High melting and boiling temperature compared with similar molecules, and the density of ice compared with water."]),
    sp("7.4", "Predicting hydrogen bonding", ["Predict hydrogen bonding in molecules analogous to those in 7.2."]),
    sp("7.5", "Boiling temperatures", ["Alkanes with longer chains and with branches; alcohols compared with alkanes; the hydrogen halides HF to HI."]),
    sp("7.6", "Choosing a solvent", ["Water for some ionic compounds (hydration of ions) and simple alcohols (hydrogen bonding).", "Why water is a poor solvent for compounds such as halogenoalkanes, and when a non-aqueous solvent works."]),
  ],
};

const topic8: TopicDef = {
  code: "8",
  title: "Redox chemistry and Groups 1, 2 and 7",
  subtopics: [
    sp("8.1", "Oxidation number", ["What it is, and the rules for assigning it."]),
    sp("8.2", "Calculating oxidation numbers", ["In compounds and ions, including peroxides and metal hydrides."]),
    sp("8.3", "Roman numerals", ["Show the oxidation number of an element in a compound or ion with a Roman numeral."]),
    sp("8.4", "Formulae from oxidation numbers", ["Write formulae given oxidation numbers."]),
    sp("8.5", "Oxidation and reduction", ["In terms of electron transfer and change in oxidation number, applied to s-block and p-block elements."]),
    sp("8.6", "Oxidising and reducing agents", ["Oxidising agents gain electrons; reducing agents lose electrons."]),
    sp("8.7", "Disproportionation", ["An element in a single species is oxidised and reduced at the same time."]),
    sp("8.8", "Classifying redox reactions", ["Use oxidation numbers to classify reactions as redox and as disproportionation."]),
    sp("8.9", "Metals and non-metals", ["Metals generally form positive ions by losing electrons; non-metals generally form negative ions by gaining them."]),
    sp("8.10", "Half-equations", ["Write ionic half-equations and combine them into full ionic equations."]),
    sp("8.11", "Ionisation energy down Groups 1 and 2", ["Reasons for the trend."]),
    sp("8.12", "Reactivity down Groups 1 and 2", ["Reasons for the trend from Li to K and from Mg to Ba."]),
    sp("8.13", "Reactions of the elements", ["Group 1 (Li to K) and Group 2 (Mg to Ba) with oxygen, chlorine and water."]),
    sp("8.14", "Oxides and hydroxides", ["Oxides with water and dilute acid; hydroxides with dilute acid."]),
    sp("8.15", "Solubility in Group 2", ["Trends in the solubility of the hydroxides and sulfates."]),
    sp("8.16", "Thermal stability", ["Trends for nitrates and carbonates of Groups 1 and 2, explained by the size and charge of the cation."]),
    sp("8.17", "Flame colours", ["How electron transitions cause flame colours, and the colours of Group 1 and 2 compounds."]),
    sp("8.18", "Experiments on decomposition and flames", ["Patterns in the thermal decomposition of nitrates and carbonates, with tests for carbon dioxide and oxygen, and recognising nitrogen dioxide.", "Showing flame colours."]),
    sp("8.19", "Tests for ions", ["Carbonate and hydrogencarbonate with acid; sulfate with acidified barium chloride; ammonium with sodium hydroxide and warming."]),
    sp("8.20", "Acid-base titrations", ["Calculate concentrations in mol dm⁻³ and g dm⁻³ from titrations with methyl orange or phenolphthalein."], ["n = cV"]),
    cp("8.21", "3"),
    sp("8.22", "Uncertainty in volumetric analysis", ["Reduce measurement uncertainty and estimate the overall uncertainty in the result."], ["\\%\\ \\text{uncertainty} = \\frac{\\text{uncertainty}}{\\text{value}} \\times 100"]),
    cp("8.23", "4"),
    sp("8.24", "Trends in Group 7", ["Melting and boiling temperatures and physical state, electronegativity, and reactivity down the group."]),
    sp("8.25", "Halogen displacement", ["Reactions of Cl₂, Br₂ and I₂ with halide ions in solution, with the colours of the elements in water and in a non-polar solvent."]),
    sp("8.26", "Redox reactions of halogens", [
      "Oxidation of Group 1 and 2 metals.",
      "Disproportionation of chlorine with water (water treatment), with cold dilute sodium hydroxide (bleach) and with hot alkali.",
    ]),
    sp("8.27", "Reactions of halides", [
      "Solid Group 1 halides with concentrated sulfuric acid, showing the trend in reducing ability.",
      "Halide ions with silver nitrate and nitric acid, and the solubility of the precipitates in ammonia.",
      "Hydrogen halides with ammonia gas and with water.",
    ]),
    sp("8.28", "Fluorine and astatine", ["Predict their properties from the trends in the group."]),
  ],
};

const topic9: TopicDef = {
  code: "9",
  title: "Introduction to kinetics and equilibria",
  subtopics: [
    sp("9.1", "Collision theory", ["The effect of concentration, temperature, pressure and surface area on rate."]),
    sp("9.2", "Activation energy", ["Only collisions with at least the activation energy lead to reaction."]),
    sp("9.3", "Calculating rates", ["From the time taken, or from the gradient of a tangent, at the start or at time t."], ["\\text{rate} = \\frac{1}{\\text{time}}"]),
    sp("9.4", "Maxwell-Boltzmann distribution", ["How temperature changes the rate, in terms of the distribution of molecular energies."]),
    sp("9.5", "Catalysts", ["Catalysts give another route with a lower activation energy."]),
    sp("9.6", "Reaction profiles", ["Draw profiles for uncatalysed and catalysed reactions, including the intermediate formed with the catalyst."]),
    sp("9.7", "Catalysts in industry", ["They make processes more sustainable by using less energy or giving a higher atom economy."]),
    sp("9.8", "Catalysts and the distribution", ["Interpret catalysis with the Maxwell-Boltzmann distribution."]),
    sp("9.9", "Dynamic equilibrium", ["Forward and backward rates are equal, and the concentrations of reactants and products stay constant."]),
    sp("9.10", "Shifting an equilibrium", ["Predict and justify the effect of temperature, pressure and concentration on a homogeneous system."]),
    sp("9.11", "Industrial compromise", ["Use data to explain the compromise between yield and rate."]),
  ],
};

const topic10: TopicDef = {
  code: "10",
  title: "Organic chemistry: halogenoalkanes, alcohols and spectra",
  subtopics: [
    sp("10.1", "Classifying reactions", ["Addition, elimination, substitution, oxidation, reduction, hydrolysis and polymerisation."]),
    sp("10.2", "Reaction mechanisms", ["What a reaction mechanism is."]),
    sp("10.3", "Heterolytic bond breaking", ["It produces electrophiles or nucleophiles."]),
    sp("10.4", "Nucleophiles", ["Definition of nucleophile."]),
    sp("10.5", "Bond polarity and mechanism", ["How bond polarity decides the type of mechanism a compound undergoes."]),
    sp("10.6", "Naming halogenoalkanes", ["Names, and structural, displayed and skeletal formulae."]),
    sp("10.7", "Primary, secondary and tertiary halogenoalkanes", ["How to tell them apart."]),
    sp("10.8", "Reactions of halogenoalkanes", [
      "Aqueous alkali gives alcohols (hydroxide as a nucleophile); ethanolic potassium hydroxide gives alkenes (hydroxide as a base).",
      "Aqueous silver nitrate in ethanol, with water as the nucleophile.",
      "Alcoholic ammonia under pressure gives amines; alcoholic potassium cyanide gives nitriles and a longer carbon chain.",
    ]),
    sp("10.9", "Nucleophilic substitution mechanisms", ["Primary halogenoalkanes with aqueous potassium hydroxide and with ammonia. SN1 and SN2 come in Unit 4."]),
    sp("10.10", "Comparing rates of hydrolysis", ["Primary, secondary and tertiary isomers, and chloro-, bromo- and iodoalkanes, using silver nitrate in ethanol."]),
    cp("10.11", "5"),
    sp("10.12", "Reactivity by structure", ["The trend in reactivity of primary, secondary and tertiary halogenoalkanes."]),
    sp("10.13", "Reactivity by halogen", ["The trend for chloro-, bromo- and iodoalkanes in terms of bond enthalpy."]),
    cp("10.14", "6"),
    sp("10.15", "Naming alcohols", ["Names, and structural, displayed and skeletal formulae."]),
    sp("10.16", "Primary, secondary and tertiary alcohols", ["How to tell them apart."]),
    sp("10.17", "Reactions of alcohols", [
      "Combustion.",
      "Halogenation: PCl₅ (also the test for –OH), 50% sulfuric acid with potassium bromide, and red phosphorus with iodine.",
      "Elimination with concentrated phosphoric acid to form alkenes.",
    ]),
    sp("10.18", "Oxidation of alcohols", [
      "Potassium dichromate(VI) in dilute sulfuric acid.",
      "Primary alcohols give aldehydes if the product is distilled off, and carboxylic acids under reflux. Secondary alcohols give ketones.",
    ]),
    sp("10.19", "Preparing and purifying organic liquids", ["Reflux, extraction with a separating funnel, distillation, drying with an anhydrous salt, and boiling temperature determination."]),
    cp("10.20", "7"),
    sp("10.21", "Mass spectra of organic compounds", ["Suggest structures from the molecular ion and the fragmentation pattern."]),
    sp("10.22", "Infrared spectra", ["Use infrared data to identify functional groups: C–H, C=C, O–H, C=O, C–X and N–H stretching absorptions."]),
    cp("10.23", "8"),
  ],
};

export const Chemistry2: UnitDef = {
  id: "WCH12",
  shortCode: "Unit 2",
  name: "Energetics, group chemistry, halogenoalkanes and alcohols",
  subjectId: "chemistry",
  level: "AS",
  kind: "chemistry",
  defaultStatus: "included",
  assessment: {
    paperCode: "WCH12/01",
    durationMinutes: 90,
    marks: 80,
    format: "Written paper. All questions compulsory. Section A: multiple choice. Section B: short open, open-response, calculation and extended-writing questions. Section C: a contemporary context question. Uses the Data Booklet. At least 18 marks target mathematics. Some questions may draw on Unit 1.",
    series: ["January", "June", "October"],
    weighting: "40% of IAS, 20% of IAL",
    calculator: "allowed",
  },
  assumes: ["WCH11"],
  verification: "spec-verified",
  verificationNote: "Compared with the Pearson Edexcel IAL Chemistry specification, Issue 1 (September 2017), Topics 6 to 10.",
  teachingNotes: chemistryTeaching,
  topics: [topic6, topic7, topic8, topic9, topic10],
};

// ---------------------------------------------------------------- Unit 3

/** The abilities the specification lists for the practical papers, and what questions may ask. */
const skills = (units: string, extra: string[]): TopicDef => ({
  code: "P",
  title: "Practical skills",
  subtopics: [
    sp("P.1", "Problem solving in a practical context", ["Solve problems set in a practical context and apply scientific knowledge to it."]),
    sp("P.2", "Scientific methods and practices", ["Control variables to improve validity, present data suitably, evaluate results and draw conclusions.", "Judge measurement uncertainties and errors, and comment on the method."]),
    sp("P.3", "Numeracy", ["Plot and interpret graphs, process and analyse data, use suitable significant figures, and consider accuracy and precision."], ["\\%\\ \\text{uncertainty} = \\frac{\\text{uncertainty}}{\\text{value}} \\times 100"]),
    sp("P.4", "Apparatus and equipment", ["Recognise and select apparatus, know how to use it, consider its range and resolution, and deal with health and safety."]),
    sp("P.5", "Tests and methods to know", [`Tests for ions, gases and organic functional groups in ${units}.`, ...extra]),
  ],
});

export const Chemistry3: UnitDef = {
  id: "WCH13",
  shortCode: "Unit 3",
  name: "Practical skills in chemistry I",
  subjectId: "chemistry",
  level: "AS",
  kind: "practical",
  defaultStatus: "included",
  assessment: {
    paperCode: "WCH13/01",
    durationMinutes: 80,
    marks: 50,
    format: "Written paper on practical skills. All questions compulsory: short open, open-response and calculation questions, in familiar and unfamiliar situations. At least 6 marks target mathematics.",
    series: ["January", "June", "October"],
    weighting: "20% of IAS, 10% of IAL",
    calculator: "allowed",
  },
  assumes: ["WCH11", "WCH12"],
  verification: "spec-verified",
  verificationNote: "Compared with the Pearson Edexcel IAL Chemistry specification, Issue 1 (September 2017). Core practicals 1 to 8 come from Units 1 and 2.",
  teachingNotes: practicalTeaching,
  topics: [
    skills("Units 1 and 2", ["Experiments with measurements: molar mass, titrations, thermochemistry and simple kinetics.", "Techniques for preparing inorganic and organic compounds."]),
    cpTopic(["1", "2", "3", "4", "5", "6", "7", "8"]),
  ],
};

// ---------------------------------------------------------------- Unit 4

const topic11: TopicDef = {
  code: "11",
  title: "Kinetics",
  summary: "Extends the kinetics in Unit 2.",
  subtopics: [
    sp("11.1", "Terms in kinetics", ["Rate of reaction, rate equation, order with respect to a substance, overall order, rate constant, half-life, rate-determining step, activation energy, and heterogeneous and homogeneous catalysts."], ["\\text{rate} = k[A]^m[B]^n"]),
    sp("11.2", "Half-life", ["Find the half-life from a graph. A constant half-life means the reaction is first order."]),
    sp("11.3", "Techniques for rate data", ["Choose and justify a technique: titration, colorimetry, mass change, volume of gas, or another that suits the reaction."]),
    sp("11.4", "Initial-rate and continuous methods", ["Initial-rate method, with separate experiments at different concentrations; a clock reaction is an acceptable approximation.", "Continuous monitoring, giving concentration-time or volume-time graphs."]),
    sp("11.5", "Deducing the order", ["Order 0, 1 or 2 from a concentration-time graph, a rate-concentration graph or initial rates."]),
    sp("11.6", "Iodination of propanone", ["Obtain data for the orders in the acid-catalysed reaction, use them to predict what is in the rate-determining step, and deduce a possible mechanism."]),
    sp("11.7", "Rate-determining step", ["Deduce it from a rate equation, and the reverse."]),
    sp("11.8", "Mechanisms from rate equations", ["Deduce a mechanism from the rate equation and the stoichiometric equation."]),
    sp("11.9", "Evidence for SN1 and SN2", ["Rate equations for hydrolysis support SN1 for tertiary and SN2 for primary halogenoalkanes."]),
    sp("11.10", "Finding the activation energy", ["Use calculations and graphs to find it from data. The Arrhenius equation is given if needed."], ["\\ln k = -\\frac{E_a}{R} \\times \\frac{1}{T} + \\text{constant}"]),
    sp("11.11", "Heterogeneous catalysts in industry", ["A solid catalyst provides a surface for gas-phase reactions."]),
    cp("11.12", "9a", "9b"),
    cp("11.13", "10"),
  ],
};

const topic12: TopicDef = {
  code: "12",
  title: "Entropy and energetics",
  subtopics: [
    sp("12.1", "Why enthalpy is not enough", ["Endothermic reactions can be spontaneous at room temperature, so enthalpy changes alone do not decide whether reactions happen."]),
    sp("12.2", "What entropy is", ["A measure of the disorder of a system: the random dispersal of molecules and of energy quanta between molecules."]),
    sp("12.3", "Entropy, temperature and state", ["Entropy increases with temperature and from solid to liquid to gas. Perfect crystals at 0 K have zero entropy."]),
    sp("12.4", "Direction of change", ["The natural direction is the one that increases total entropy, for example gases spreading through a room."]),
    sp("12.5", "Why entropy changes", ["Changes of state, dissolving an ionic solid, and reactions that change the number of moles."]),
    sp("12.6", "Total entropy change", ["The sum of the entropy changes of the system and the surroundings."], ["\\Delta S_{total} = \\Delta S_{system} + \\Delta S_{surroundings}"]),
    sp("12.7", "Entropy change of the system", ["Calculate it from the entropies of reactants and products."], ["\\Delta S_{system} = \\sum S(\\text{products}) - \\sum S(\\text{reactants})"]),
    sp("12.8", "Entropy change of the surroundings", ["Calculate it, and so the total entropy change."], ["\\Delta S_{surroundings} = -\\frac{\\Delta H}{T}"]),
    sp("12.9", "Feasibility and temperature", ["The balance between the two entropy changes decides feasibility. Higher temperatures make the surroundings term smaller.", "Calculate the temperature at which a reaction is feasible. ΔG = ΔH − TΔS may be used but is not required."]),
    sp("12.10", "When a reaction can happen", ["The total entropy change must be positive, even if one of the two parts is negative."]),
    sp("12.11", "Thermodynamic and kinetic stability", ["What each means and how they differ."]),
    sp("12.12", "Definitions for lattice energy", ["Standard enthalpy change of atomisation, electron affinity, and lattice energy as the exothermic formation of one mole of an ionic solid from its gaseous ions."]),
    sp("12.13", "Born-Haber cycles", ["Construct them and calculate missing values."]),
    sp("12.14", "Experimental and theoretical lattice energy", ["The difference between the two shows the degree of covalent bonding."]),
    sp("12.15", "Covalency in ionic bonds", ["Cations polarise anions, which gives ionic bonds some covalent character. Born-Haber cycles give the evidence."]),
    sp("12.16", "Enthalpy changes of solution and hydration", ["Definitions."]),
    sp("12.17", "Calculating enthalpy of solution", ["Use energy cycles and energy level diagrams with hydration enthalpies and lattice energy."], ["\\Delta_{sol}H = \\sum \\Delta_{hyd}H - \\Delta_{LE}H"]),
    sp("12.18", "Effect of ion size and charge", ["How ionic charge and radius change the enthalpy change of hydration and the lattice energy."]),
    sp("12.19", "Predicting solubility", ["Use entropy and enthalpy changes of solution to predict solubility and discuss the trends met in Unit 2."]),
  ],
};

const topic13: TopicDef = {
  code: "13",
  title: "Chemical equilibria",
  summary: "Extends the equilibria in Unit 2.",
  subtopics: [
    sp("13.1", "Expressions for Kc", ["For homogeneous and heterogeneous systems, in equilibrium concentrations."], ["K_c = \\frac{[C]^c[D]^d}{[A]^a[B]^b}"]),
    sp("13.2", "Expressions for Kp", ["For homogeneous and heterogeneous systems, in partial pressures in atm."], ["p_A = x_A \\times p_{total}", "K_p = \\frac{(p_C)^c(p_D)^d}{(p_A)^a(p_B)^b}"]),
    sp("13.3", "Calculating Kc and Kp", ["Find values, with units where needed, from experimental data."]),
    sp("13.4", "Changing conditions", ["Whether and how temperature, pressure or a catalyst changes the equilibrium composition."]),
    sp("13.5", "What does not change K", ["Concentration, pressure and catalysts do not change the equilibrium constant."]),
    sp("13.6", "Temperature and K", ["How temperature changes Kc and Kp for exothermic and endothermic reactions."]),
    sp("13.7", "Why temperature shifts equilibrium", ["The change in position is explained by the change in the equilibrium constant."]),
    sp("13.8", "Entropy and K", ["How temperature affects the total entropy change and so the size of K."], ["\\Delta S_{total} = R\\ln K"]),
    sp("13.9", "Extent of reaction", ["Use the size of the equilibrium constant to predict how far a reaction goes."]),
  ],
};

const topic14: TopicDef = {
  code: "14",
  title: "Acid-base equilibria",
  subtopics: [
    sp("14.1", "Brønsted–Lowry acids and bases", ["Acids donate protons and bases accept them; acid-base reactions are proton transfers."]),
    sp("14.2", "Conjugate pairs", ["Identify conjugate acid-base pairs."]),
    sp("14.3", "Definition of pH", ["Define pH."], ["\\text{pH} = -\\log_{10}[H^+]"]),
    sp("14.4", "pH from hydrogen ion concentration", ["Calculate it."]),
    sp("14.5", "Hydrogen ion concentration from pH", ["Calculate it in mol dm⁻³."], ["[H^+] = 10^{-\\text{pH}}"]),
    sp("14.6", "Strong and weak acids", ["They differ in the degree of dissociation."]),
    sp("14.7", "pH of a strong acid", ["Calculate it."]),
    sp("14.8", "The acid dissociation constant", ["Deduce the expression for Ka of a weak acid."], ["K_a = \\frac{[H^+][A^-]}{[HA]}"]),
    sp("14.9", "pH of a weak acid", ["Calculate it from Ka or pKa with suitable assumptions. No quadratic equations."], ["[H^+] = \\sqrt{K_a[HA]}"]),
    sp("14.10", "Ionic product of water", ["Define Kw."], ["K_w = [H^+][OH^-]"]),
    sp("14.11", "pH of a strong base", ["Calculate it from the concentration with Kw or pKw."]),
    sp("14.12", "pKa and pKw", ["Definitions."], ["pK_a = -\\log_{10}K_a", "pK_w = -\\log_{10}K_w"]),
    sp("14.13", "Analysing pH data", ["pH of equimolar strong and weak acids, strong and weak bases, and salts.", "How the pH of a strong and a weak acid changes on dilution 10, 100 and 1000 times."]),
    sp("14.14", "Ka from experimental data", ["Calculate it from the pH of a solution with a known mass of acid."]),
    sp("14.15", "Titration curves", ["Draw and interpret curves for strong and weak acids with strong and weak bases, including diprotic acids and bases."]),
    sp("14.16", "Choosing an indicator", ["Select one with a titration curve and data."]),
    sp("14.17", "Buffer solutions", ["What a buffer solution is."]),
    sp("14.18", "How a buffer works", ["What happens when acid or alkali is added."]),
    sp("14.19", "pH of a buffer", ["Calculate it."], ["\\text{pH} = pK_a + \\log_{10}\\frac{[A^-]}{[HA]}"]),
    sp("14.20", "Preparing a buffer", ["Calculate the concentrations needed for a buffer of a given pH."]),
    sp("14.21", "Buffers and Ka on a titration curve", ["Show buffer action, and find Ka from the pH where half the acid is neutralised."]),
    sp("14.22", "Buffers in living things and food", ["Buffers in cells and blood (H₂CO₃/HCO₃⁻), and in foods, to prevent deterioration when bacteria or fungi change the pH."]),
    cp("14.23", "11"),
  ],
};

const topic15: TopicDef = {
  code: "15",
  title: "Organic chemistry: carbonyls, carboxylic acids and chirality",
  subtopics: [
    sp("15.1", "Optical isomerism and chirality", ["Optical isomerism comes from chirality in molecules with a single chiral centre."]),
    sp("15.2", "Enantiomers", ["Optical isomers are object and non-superimposable mirror image. Draw them in 3D."]),
    sp("15.3", "Optical activity", ["A single optical isomer rotates the plane of polarisation of plane-polarised monochromatic light."]),
    sp("15.4", "Racemic mixtures", ["What a racemic mixture is."]),
    sp("15.5", "Optical activity as evidence", ["Use it as evidence for SN1 and SN2 mechanisms and for addition to carbonyl compounds."]),
    sp("15.6", "Naming aldehydes and ketones", ["Names, and structural, displayed and skeletal formulae."]),
    sp("15.7", "Physical properties of carbonyls", ["They form no hydrogen bonds with each other but can with water, which affects boiling temperature and solubility."]),
    sp("15.8", "Reactions of carbonyls", [
      "Oxidation with Fehling's or Benedict's solution, Tollens' reagent and acidified dichromate(VI).",
      "Reduction with lithium tetrahydridoaluminate(III) in dry ether.",
      "HCN with KCN: nucleophilic addition, with the mechanism and evidence from optical activity.",
      "2,4-DNPH as a test and to identify the compound from the melting temperature of its derivative.",
      "Iodine in alkali (the iodoform test).",
    ]),
    sp("15.9", "Naming carboxylic acids", ["Names, and structural, displayed and skeletal formulae."]),
    sp("15.10", "Physical properties of carboxylic acids", ["How hydrogen bonding affects their boiling temperatures and solubility."]),
    sp("15.11", "Making carboxylic acids", ["Oxidation of alcohols or aldehydes, and hydrolysis of nitriles."]),
    sp("15.12", "Reactions of carboxylic acids", ["With lithium tetrahydridoaluminate(III) in dry ether, bases, phosphorus(V) chloride, and alcohols with an acid catalyst."]),
    sp("15.13", "Naming acyl chlorides and esters", ["Names, and structural, displayed and skeletal formulae."]),
    sp("15.14", "Reactions of acyl chlorides", ["With water, alcohols, concentrated ammonia and amines."]),
    sp("15.15", "Hydrolysis of esters", ["In acidic and in alkaline solution."]),
    sp("15.16", "Polyesters", ["Formation of polyesters such as terylene by condensation polymerisation."]),
    sp("15.17", "Accurate masses", ["Suggest structures from accurate relative molecular masses, and calculate them from atomic masses to four decimal places."]),
    sp("15.18", "Carbon-13 NMR", ["It gives information about the positions of ¹³C atoms in a molecule."]),
    sp("15.19", "Using carbon-13 NMR", ["Predict carbon environments from chemical shifts and justify the number of peaks."]),
    sp("15.20", "Proton NMR", ["Types of proton from chemical shift; numbers of protons from peak areas; splitting patterns with the (n + 1) rule; predicting shifts and splitting for a given molecule."]),
    sp("15.21", "Principle of chromatography", ["It separates a mixture with a mobile phase and a stationary phase."]),
    sp("15.22", "Rf values", ["Calculate them from paper chromatography and TLC, and explain why they differ."], ["R_f = \\frac{\\text{distance moved by the substance}}{\\text{distance moved by the solvent front}}"]),
    sp("15.23", "HPLC and GC", ["Column chromatography that separates by retention time. Used with mass spectrometry, for example in forensics and drug testing in sport."]),
  ],
};

export const Chemistry4: UnitDef = {
  id: "WCH14",
  shortCode: "Unit 4",
  name: "Rates, equilibria and further organic chemistry",
  subjectId: "chemistry",
  level: "A2",
  kind: "chemistry",
  defaultStatus: "included",
  assessment: {
    paperCode: "WCH14/01",
    durationMinutes: 105,
    marks: 90,
    format: "Written paper. All questions compulsory. Section A: multiple choice. Section B: short open, open-response, calculation and extended-writing questions. Section C: a data or calculation question. Uses the Data Booklet. At least 22 marks target mathematics. Some questions may draw on Units 1 and 2.",
    series: ["January", "June", "October"],
    weighting: "20% of IAL",
    calculator: "allowed",
  },
  assumes: ["WCH11", "WCH12"],
  verification: "spec-verified",
  verificationNote: "Compared with the Pearson Edexcel IAL Chemistry specification, Issue 1 (September 2017), Topics 11 to 15.",
  teachingNotes: [...chemistryTeaching, "Entropy is taught with ΔS total here. ΔG is accepted but not required."],
  topics: [topic11, topic12, topic13, topic14, topic15],
};

// ---------------------------------------------------------------- Unit 5

const topic16: TopicDef = {
  code: "16",
  title: "Redox equilibria",
  subtopics: [
    sp("16.1", "Oxidation and reduction", ["Electron transfer and changes in oxidation number, applied to s-, p- and d-block elements."]),
    sp("16.2", "Standard electrode potential", ["What the term means."]),
    sp("16.3", "Standard conditions for E°", ["298 K, gases at 100 kPa, and ions at 1.00 mol dm⁻³."]),
    sp("16.4", "Standard hydrogen electrode", ["Its features, and why a reference electrode is needed."]),
    sp("16.5", "Measuring electrode potentials", ["Methods for metals or non-metals in contact with their ions, and for ions of one element with different oxidation numbers."]),
    cp("16.6", "12"),
    sp("16.7", "Calculating cell emf", ["Combine two standard electrode potentials."], ["E^\\circ_{cell} = E^\\circ_{right} - E^\\circ_{left}"]),
    sp("16.8", "Cell diagrams", ["Write them with the conventional representation of half-cells."]),
    sp("16.9", "Why conditions matter", ["The importance of the conditions when measuring an electrode potential."]),
    sp("16.10", "Predicting feasibility", ["Use standard electrode potentials to predict whether a reaction is thermodynamically feasible."]),
    sp("16.11", "E°, entropy and K", ["E°cell is directly proportional to the total entropy change and to ln K."], ["E^\\circ_{cell} \\propto \\Delta S_{total} \\propto \\ln K"]),
    sp("16.12", "Limits of the predictions", ["Kinetic stability, and conditions that are not standard."]),
    sp("16.13", "The electrochemical series", ["Standard electrode potentials are also called standard reduction potentials and can be listed as a series."]),
    sp("16.14", "Disproportionation and E°", ["Use standard electrode potentials to predict whether a disproportionation is feasible."]),
    sp("16.15", "Redox titration calculations", ["Structured and unstructured calculations, including iron(II) with potassium manganate(VII), and sodium thiosulfate with iodine."], ["MnO_4^- + 8H^+ + 5Fe^{2+} \\rightarrow Mn^{2+} + 4H_2O + 5Fe^{3+}", "2S_2O_3^{2-} + I_2 \\rightarrow S_4O_6^{2-} + 2I^-"]),
    sp("16.16", "Uncertainty in redox titrations", ["Discuss measurement uncertainty and what it means for the validity of the result."]),
    cp("16.17", "13a", "13b"),
    sp("16.18", "Fuel cells", ["They use the energy released when a fuel reacts with oxygen to generate a voltage. Methanol and other hydrogen-rich fuels are used."]),
    sp("16.19", "Hydrogen-oxygen fuel cells", ["The electrode reactions, with acidic and with alkaline electrolyte."]),
  ],
};

const topic17: TopicDef = {
  code: "17",
  title: "Transition metals and their chemistry",
  subtopics: [
    sp("17.1", "What a transition metal is", ["A d-block element that forms one or more stable ions with incompletely filled d-orbitals."]),
    sp("17.2", "Configurations of d-block elements", ["Electronic configurations of atoms and ions from Sc to Zn."]),
    sp("17.3", "Variable oxidation number", ["Why transition metals show it."]),
    sp("17.4", "Ligands", ["What a ligand is."]),
    sp("17.5", "Bonding in complexes", ["Dative covalent (coordinate) bonding forms complex ions."]),
    sp("17.6", "Complex ions", ["A central metal ion surrounded by ligands."]),
    sp("17.7", "Coloured solutions", ["Aqueous transition metal ions are usually coloured."]),
    sp("17.8", "Why complexes are coloured", ["Ligands split the energy levels of the d-orbitals."]),
    sp("17.9", "Colourless ions", ["Why some aqueous and complex ions have no colour."]),
    sp("17.10", "Coordination number", ["Meaning of the term."]),
    sp("17.11", "Causes of colour change", ["A change in oxidation number, ligand or coordination number."]),
    sp("17.12", "Monodentate ligands", ["H₂O, OH⁻ and NH₃."]),
    sp("17.13", "Octahedral complexes", ["Why six-fold coordination gives an octahedral shape."]),
    sp("17.14", "Tetrahedral complexes", ["Formed with relatively large ligands such as Cl⁻."]),
    sp("17.15", "Square planar complexes and cis-platin", ["Cis-platin is square planar. It is used in cancer treatment as a single isomer, without the trans form."]),
    sp("17.16", "Bidentate and hexadentate ligands", ["Meaning, with examples such as NH₂CH₂CH₂NH₂ and EDTA⁴⁻."]),
    sp("17.17", "Haemoglobin", ["An iron(II) complex with a polydentate ligand. Carbon monoxide can replace the oxygen by ligand exchange."]),
    sp("17.18", "Colours of vanadium", ["The colours of the +5, +4, +3 and +2 oxidation states."]),
    sp("17.19", "Redox reactions of vanadium", ["Interconversion of the oxidation states in terms of E° values."]),
    sp("17.20", "Redox reactions of chromium", ["Dichromate(VI) is reduced to Cr³⁺ and Cr²⁺ by zinc in acid.", "It is made by oxidising Cr³⁺ with hydrogen peroxide in alkali, then acidifying."]),
    sp("17.21", "Dichromate and chromate", ["The equilibrium between dichromate(VI) and chromate(VI) ions."], ["Cr_2O_7^{2-} + H_2O \\rightleftharpoons 2CrO_4^{2-} + 2H^+"]),
    sp("17.22", "Reactions with hydroxide and ammonia", ["Observations and equations for Cr³⁺, Mn²⁺, Fe²⁺, Fe³⁺, Co²⁺, Ni²⁺, Cu²⁺ and Zn²⁺ with aqueous sodium hydroxide and aqueous ammonia, including in excess."]),
    sp("17.23", "Amphoteric behaviour, deprotonation and ligand exchange", ["Write ionic equations that show each of them."]),
    sp("17.24", "Ligand exchange", ["[Cu(H₂O)₆]²⁺ to [Cu(NH₃)₄(H₂O)₂]²⁺ via Cu(OH)₂(H₂O)₄, [Cu(H₂O)₆]²⁺ to [CuCl₄]²⁻, and [Co(H₂O)₆]²⁺ to [CoCl₄]²⁻, with their colour changes."]),
    sp("17.25", "Stability with multidentate ligands", ["Replacing monodentate ligands with bidentate or hexadentate ones increases ΔS system, so the complex is more stable."]),
    sp("17.26", "Transition metals as catalysts", ["They and their compounds act as heterogeneous and homogeneous catalysts."]),
    sp("17.27", "Heterogeneous catalysts", ["In a different phase from the reactants; the reaction happens at the surface."]),
    sp("17.28", "The contact process", ["How V₂O₅ works as a catalyst, in terms of oxidation number."]),
    sp("17.29", "Catalytic converters", ["CO and NO are adsorbed onto the surface, their bonds weaken and they react; CO₂ and N₂ are desorbed."]),
    sp("17.30", "Homogeneous catalysts", ["In the same phase as the reactants; the reaction goes through an intermediate species."]),
    sp("17.31", "Iron(II) as a catalyst", ["The role of Fe²⁺ in the reaction between I⁻ and S₂O₈²⁻."]),
    sp("17.32", "Autocatalysis", ["The role of Mn²⁺ in the reaction between MnO₄⁻ and C₂O₄²⁻."]),
    cp("17.33", "14"),
  ],
};

const topic18: TopicDef = {
  code: "18",
  title: "Organic chemistry: arenes",
  subtopics: [
    sp("18.1", "Evidence for the structure of benzene", ["Thermochemical, X-ray diffraction and infrared data."]),
    sp("18.2", "The delocalised model", ["Overlap of p-orbitals forms delocalised π-bonds."]),
    sp("18.3", "Benzene and bromine", ["Why benzene resists bromination compared with alkenes."]),
    sp("18.4", "Reactions of benzene", [
      "Combustion with a smoky flame.",
      "Bromine with a catalyst; concentrated nitric and sulfuric acids; fuming sulfuric acid.",
      "Halogenoalkanes and acyl chlorides with aluminium chloride (Friedel-Crafts).",
    ]),
    sp("18.5", "Electrophilic substitution", ["The mechanism for halogenation, nitration and Friedel-Crafts reactions, including forming the electrophile."]),
    sp("18.6", "Phenol and bromine water", ["The reaction, and why it is easier than with benzene."]),
  ],
};

const topic19: TopicDef = {
  code: "19",
  title: "Organic nitrogen compounds: amines, amides, amino acids and proteins",
  subtopics: [
    sp("19.1", "Naming nitrogen compounds", ["Names and formulae of amides, amines and amino acids."]),
    sp("19.2", "Reactions of amines", ["Butylamine and phenylamine with water, acids, halogenoalkanes, ethanoyl chloride and copper(II) ions."]),
    sp("19.3", "Basicity and miscibility of amines", ["Amines mix with water because of hydrogen bonding.", "Why ammonia, primary aliphatic amines and primary aromatic amines differ in basicity."]),
    sp("19.4", "Making aliphatic amines", ["From halogenoalkanes, and by reducing nitriles."]),
    sp("19.5", "Making aromatic amines", ["Reduce aromatic nitro-compounds with tin and concentrated hydrochloric acid."]),
    sp("19.6", "Diazonium ions and dyes", ["Aromatic amines react with nitrous acid to form benzenediazonium ions, which couple with phenol to form a dye."]),
    sp("19.7", "Making amides", ["Amides can be prepared from acyl chlorides."]),
    sp("19.8", "Condensation and addition polymers", ["Condensation polymerisation gives polyamides such as nylon and proteins.", "Addition polymers include poly(propenamide) and poly(ethenol)."]),
    sp("19.9", "Repeat units", ["Draw the repeat units of the polymers in 19.8."]),
    sp("19.10", "Properties of these polymers", ["Physical properties of polyamides, and the solubility of poly(ethenol) in water, in terms of hydrogen bonding, with uses such as soluble laundry bags."]),
    sp("19.11", "Amino acids", ["Experiments on acidity and basicity and zwitterions, their effect on plane-polarised light, and peptide bonds formed by condensation."]),
    cp("19.12", "15"),
  ],
};

const topic20: TopicDef = {
  code: "20",
  title: "Organic synthesis",
  subtopics: [
    sp("20.1", "Deducing structures", ["Empirical, molecular and structural formulae from combustion analysis, percentage composition, characteristic reactions, and infrared, mass and NMR spectra."]),
    sp("20.2", "Grignard reagents", ["Magnesium forms Grignard reagents, which lengthen the carbon chain by reacting with carbon dioxide and with carbonyl compounds in dry ether."]),
    sp("20.3", "Planning syntheses", ["Predict properties of unfamiliar compounds, plan schemes of up to four steps, select practical procedures, and choose control measures from hazard data."]),
    cp("20.4", "16"),
    sp("20.5", "Preparation and purification techniques", ["Reflux, washing (with water and sodium carbonate solution), solvent extraction, recrystallisation, drying, distillation, steam distillation, and melting and boiling temperature determination."]),
  ],
};

export const Chemistry5: UnitDef = {
  id: "WCH15",
  shortCode: "Unit 5",
  name: "Transition metals and organic nitrogen chemistry",
  subjectId: "chemistry",
  level: "A2",
  kind: "chemistry",
  defaultStatus: "included",
  assessment: {
    paperCode: "WCH15/01",
    durationMinutes: 105,
    marks: 90,
    format: "Written paper. All questions compulsory. Section A: multiple choice. Section B: short open, open-response, calculation and extended-writing questions. Section C: a contemporary context question. Uses the Data Booklet. At least 18 marks target mathematics. Some questions may draw on Units 1, 2 and 4.",
    series: ["January", "June", "October"],
    weighting: "20% of IAL",
    calculator: "allowed",
  },
  assumes: ["WCH11", "WCH12", "WCH14"],
  verification: "spec-verified",
  verificationNote: "Compared with the Pearson Edexcel IAL Chemistry specification, Issue 1 (September 2017), Topics 16 to 20.",
  teachingNotes: chemistryTeaching,
  topics: [topic16, topic17, topic18, topic19, topic20],
};

// ---------------------------------------------------------------- Unit 6

export const Chemistry6: UnitDef = {
  id: "WCH16",
  shortCode: "Unit 6",
  name: "Practical skills in chemistry II",
  subjectId: "chemistry",
  level: "A2",
  kind: "practical",
  defaultStatus: "included",
  assessment: {
    paperCode: "WCH16/01",
    durationMinutes: 80,
    marks: 50,
    format: "Written paper on practical skills. All questions compulsory: short open, open-response and calculation questions, in familiar and unfamiliar situations. Mostly on Units 4 and 5, but it can draw on Units 1 and 2. At least 6 marks target mathematics.",
    series: ["January", "June", "October"],
    weighting: "10% of IAL",
    calculator: "allowed",
  },
  assumes: ["WCH11", "WCH12", "WCH14", "WCH15"],
  verification: "spec-verified",
  verificationNote: "Compared with the Pearson Edexcel IAL Chemistry specification, Issue 1 (September 2017). Core practicals 9 to 16 come from Units 4 and 5.",
  teachingNotes: practicalTeaching,
  topics: [
    skills("the whole specification", ["Experiments with measurements: titrations, thermochemistry, equilibrium systems and kinetics.", "Techniques for preparing inorganic and organic compounds."]),
    cpTopic(["9a", "9b", "10", "11", "12", "13a", "13b", "14", "15", "16"]),
  ],
};

export const chemistry: SubjectDef = { ...config, units: [Chemistry1, Chemistry2, Chemistry3, Chemistry4, Chemistry5, Chemistry6] };
