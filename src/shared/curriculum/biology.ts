import type { SubtopicDef, SubjectDef, TopicDef, UnitDef } from "./types";

// Pearson Edexcel International Advanced Level in Biology (YBI11), International Advanced
// Subsidiary XBI11. Specification Issue 2 (February 2021), first teaching September 2018.
// Topics are the specification's topics. Each numbered specification point is a subtopic,
// paraphrased; lettered parts of a point are listed as its points. Core practicals keep their
// specification numbers so that Units 3 and 6 can refer to them.

const biologyTeaching = [
  "Use precise biological terminology. Marks are given for the correct term (for example 'water potential', not 'water concentration').",
  "Mark schemes are point-based: each creditworthy idea earns a mark, so answers should make separate, specific points in a logical order.",
  "Match the depth of the answer to the command word and the number of marks: 'state' or 'give' needs a short answer, 'describe' needs what happens, 'explain' needs why or how, and 'evaluate' or 'discuss' needs both sides and a conclusion.",
  "When data or a graph is given, quote values from it with units, describe the trend, and compare figures (for example a percentage change).",
  "Calculations: show working, give units, and use a sensible number of significant figures.",
  "Questions are often set in unfamiliar contexts: apply the principle from the specification to the new organism or situation.",
];

const practicalTeaching = [
  "Questions are about the core practicals and other experiments: method, variables, data handling and evaluation, not recall of theory alone.",
  "Name the independent and dependent variables, and say how each control variable is kept constant, with a realistic method (for example a thermostatic water bath).",
  "Describe measurements with the instrument, its resolution and the units.",
  "Tables: headings with units, data to a consistent number of decimal places. Graphs: suitable scale, labelled axes with units, points plotted accurately, line or curve of best fit where appropriate.",
  "Evaluate with reference to uncertainty, accuracy, precision, repeatability and reproducibility, and suggest specific improvements.",
  "Consider safety and the ethical use of living organisms where relevant.",
];

/** A specification point. */
const sp = (code: string, title: string, points: string[]): SubtopicDef => ({ code, title, points });

/** A core practical, numbered as in the specification. */
const cp = (code: string, n: number, title: string, points: string[]): SubtopicDef => ({ code, title: `Core practical ${n}: ${title}`, points });

// ---------------------------------------------------------------- core practicals

const CP: Record<number, { title: string; points: string[] }> = {
  1: { title: "Reducing sugars and starch", points: ["Estimate reducing sugar concentration semi-quantitatively with Benedict's reagent, and starch concentration with iodine solution, by comparison with colour standards."] },
  2: { title: "Vitamin C content", points: ["Investigate the vitamin C content of foods and drinks."] },
  3: { title: "Membrane permeability", points: ["Investigate membrane properties, including how alcohol and temperature affect membrane permeability."] },
  4: { title: "Enzyme activity", points: ["Investigate how temperature, pH, enzyme concentration and substrate concentration affect the initial rate of an enzyme-catalysed reaction."] },
  5: { title: "Observing animal cells", points: ["Use a light microscope to observe suitable animal cells and make labelled drawings.", "Use a graticule to make measurements, and understand scale."] },
  6: { title: "Root tip squash", points: ["Prepare and stain a root tip squash and observe the stages of mitosis."] },
  7: { title: "Plant tissues", points: ["Use a light microscope to draw and label plan diagrams of transverse sections of roots, stems and leaves.", "Draw and label cells of plant tissues.", "Identify sclerenchyma fibres, phloem, sieve tubes and xylem vessels, and where they are found."] },
  8: { title: "Tensile strength of plant fibres", points: ["Determine the tensile strength of plant fibres."] },
  9: { title: "Antimicrobial properties of plants", points: ["Investigate the antimicrobial properties of plants.", "Use aseptic technique to handle bacteria safely."] },
  10: { title: "Rate of photosynthesis", points: ["Using a suitable aquatic plant, investigate how light intensity, light wavelength, temperature and carbon dioxide availability affect the rate of photosynthesis."] },
  11: { title: "Ecology of a habitat", points: ["Study the ecology of a habitat, for example with quadrats and transects, to find the distribution and abundance of organisms.", "Measure the abiotic factors that matter in that habitat."] },
  12: { title: "Temperature and development", points: ["Investigate how temperature affects the development of organisms (for example seedling growth rate or brine shrimp hatch rate), using organisms ethically."] },
  13: { title: "Growth of microorganisms", points: ["Investigate the growth rate of microorganisms in a liquid culture, using organisms safely and ethically."] },
  14: { title: "Antibiotics", points: ["Investigate the effect of different antibiotics on bacteria."] },
  15: { title: "Respiration in yeast", points: ["Use an artificial hydrogen carrier (a redox indicator) to investigate respiration in yeast."] },
  16: { title: "Respirometer", points: ["Use a simple respirometer to find the rate of respiration and the RQ of suitable material, such as germinating seeds or small invertebrates."] },
  17: { title: "Exercise and breathing", points: ["Use spirometer traces to investigate how exercise affects tidal volume, breathing rate, minute ventilation and oxygen consumption."] },
  18: { title: "Amylase in germinating grains", points: ["Investigate the production of amylase in germinating cereal grains."] },
};

const corePractical = (code: string, n: number) => cp(code, n, CP[n].title, CP[n].points);

// ---------------------------------------------------------------- Unit 1

const topic1: TopicDef = {
  code: "1",
  title: "Molecules, transport and health",
  subtopics: [
    sp("1.1", "Water", ["Why water is a good solvent for transport, including its dipole nature."]),
    sp("1.2", "Carbohydrates", [
      "The differences between monosaccharides, disaccharides and polysaccharides, including glycogen and starch (amylose and amylopectin).",
      "How their structures relate to their roles in supplying and storing energy.",
      "β-glucose and cellulose are not needed in this topic.",
    ]),
    corePractical("1.3", 1),
    sp("1.4", "Glycosidic bonds", [
      "Glucose, fructose and galactose join by condensation reactions, forming glycosidic bonds, to make maltose, sucrose and lactose, and glycogen, amylose and amylopectin.",
      "These bonds are broken by hydrolysis.",
    ]),
    sp("1.5", "Lipids", [
      "Triglyceride synthesis: condensation between glycerol and three fatty acids forms ester bonds.",
      "Differences between saturated and unsaturated lipids.",
    ]),
    sp("1.6", "Why animals need a circulation", ["Mass transport overcomes the limits of diffusion in supplying an organism's needs."]),
    sp("1.7", "Blood vessels", ["How the structures of capillaries, arteries and veins relate to their functions."]),
    sp("1.8", "The heart and cardiac cycle", [
      "Atrial systole, ventricular systole and cardiac diastole.",
      "How the structure and working of the mammalian heart, including the major blood vessels, relate to its function.",
      "Myogenic stimulation is not needed at IAS. Recommended additional practical: dissect a mammalian heart.",
    ]),
    sp("1.9", "Haemoglobin", [
      "The role of haemoglobin in carrying oxygen and carbon dioxide.",
      "The oxygen dissociation curve, the Bohr effect, and why fetal haemoglobin has a higher oxygen affinity than adult haemoglobin.",
    ]),
    sp("1.10", "Atherosclerosis", ["The sequence: endothelial damage, inflammatory response, plaque formation, raised blood pressure."]),
    sp("1.11", "Blood clotting", ["Thromboplastin release, prothrombin to thrombin, fibrinogen to fibrin, and the part clotting plays in cardiovascular disease (CVD)."]),
    sp("1.12", "Risk factors for CVD", ["How genetics, diet, age, gender, high blood pressure, smoking and inactivity raise the risk of CVD."]),
    sp("1.13", "Antioxidants", ["The link between dietary antioxidants and the risk of CVD."]),
    corePractical("1.14", 2),
    sp("1.15", "Interpreting health data", ["Analyse data on illness and death rates to judge health risks.", "Tell correlation from causation, and recognise conflicting evidence."]),
    sp("1.16", "Study design", ["Evaluate how studies of health risk factors are designed, including sample selection and sample size, so that data are valid and reliable."]),
    sp("1.17", "Perceived and actual risk", ["Why people's perception of risk differs from the real risk, including over- and underestimating dietary and lifestyle risks for heart disease."]),
    sp("1.18", "Cholesterol, HDL and LDL", [
      "Analyse data on blood cholesterol and on HDL and LDL levels and what they mean for health.",
      "The evidence for a causal link between blood cholesterol (total and LDL) and CVD.",
    ]),
    sp("1.19", "Reducing the risk of CHD", ["How people use knowledge of diet, obesity indicators (body mass index, waist-to-hip ratio), exercise and smoking to lower their risk of coronary heart disease."]),
    sp("1.20", "Treatments for CVD", ["Benefits and risks of antihypertensives, statins, anticoagulants and platelet inhibitors."]),
  ],
};

const topic2: TopicDef = {
  code: "2",
  title: "Membranes, proteins, DNA and gene expression",
  subtopics: [
    sp("2.1", "Gas exchange surfaces", [
      "Properties: large surface area to volume ratio, thin surface, concentration difference.",
      "How diffusion rate depends on these, using Fick's law.",
      "How the mammalian lung is adapted for rapid gas exchange.",
    ]),
    sp("2.2", "Cell membranes", ["Structure and properties of cell membranes.", "How models such as the fluid mosaic model are interpretations of data used to explain membrane structure and properties."]),
    corePractical("2.3", 3),
    sp("2.4", "Osmosis", [
      "Osmosis as the movement of free water molecules through a partially permeable membrane down a water potential gradient.",
      "Recommended additional practical: find tissue water potential using plant tissue and a range of solute concentrations.",
    ]),
    sp("2.5", "Membrane transport", [
      "Passive transport (diffusion, facilitated diffusion), active transport (with ATP as the immediate energy source), endocytosis and exocytosis.",
      "The roles of carrier and channel proteins.",
    ]),
    sp("2.6", "Proteins", [
      "The basic structure of an amino acid (specific amino acid structures are not needed).",
      "Amino acids join by condensation reactions, forming peptide bonds, to make polypeptides and proteins.",
      "How primary structure determines secondary and three-dimensional structure and properties, including globular and fibrous proteins and the bonds that hold the 3D shape.",
      "The structures of a globular protein (haemoglobin) and a fibrous protein (collagen) and how they suit their functions.",
      "Recommended additional practical: estimate protein concentration with biuret reagent and colour standards.",
    ]),
    sp("2.7", "Enzymes", [
      "How enzymes work and why they are specific, in terms of their 3D structure.",
      "Enzymes are biological catalysts that lower activation energy.",
      "Intracellular enzymes act inside cells; extracellular enzymes act outside them.",
    ]),
    corePractical("2.8", 4),
    sp("2.9", "Nucleotides, DNA and RNA", [
      "Mononucleotide structure: deoxyribose or ribose, phosphate and a base (thymine, uracil, adenine, cytosine or guanine).",
      "DNA and RNA are polynucleotides joined by condensation reactions forming phosphodiester bonds.",
      "Complementary base pairing and hydrogen bonds between the two strands form the double helix.",
    ]),
    sp("2.10", "DNA replication", ["Semi-conservative replication, including the role of DNA polymerase.", "How Meselson and Stahl's experiment supported this model and ruled out the alternatives."]),
    sp("2.11", "The genetic code", ["A triplet code that is non-overlapping and degenerate."]),
    sp("2.12", "Genes", ["A gene is a sequence of DNA bases coding for the amino acid sequence of a polypeptide."]),
    sp("2.13", "Protein synthesis", [
      "Transcription and translation, including RNA polymerase, mRNA, tRNA, ribosomes, and start and stop codons.",
      "The roles of the template (antisense) strand, codons on mRNA and anticodons on tRNA.",
    ]),
    sp("2.14", "Mutations", ["Errors in replication cause substitution, insertion and deletion mutations.", "Some mutations cause cancer or genetic disorders; many have no observable effect."]),
    sp("2.15", "Inheritance", [
      "The terms gene, allele, genotype, phenotype, recessive, dominant, codominance, homozygote and heterozygote.",
      "Monohybrid inheritance, including interpreting pedigree diagrams.",
      "Sex linkage on the X chromosome, including red-green colour blindness.",
    ]),
    sp("2.16", "Cystic fibrosis", ["How the faulty gene's expression impairs the gas exchange, digestive and reproductive systems."]),
    sp("2.17", "Genetic screening", [
      "Uses: identifying carriers, pre-implantation genetic diagnosis (PGD), and prenatal testing by amniocentesis and chorionic villus sampling.",
      "The implications of prenatal screening.",
    ]),
    sp("2.18", "Ethics of genetic screening", ["Identify and discuss ethical and social issues from different viewpoints, including religious, moral and social ones."]),
  ],
};

export const Biology1: UnitDef = {
  id: "WBI11",
  shortCode: "Unit 1",
  name: "Molecules, diet, transport and health",
  subjectId: "biology",
  level: "AS",
  kind: "biology",
  defaultStatus: "included",
  assessment: {
    paperCode: "WBI11/01",
    durationMinutes: 90,
    marks: 80,
    format: "All questions compulsory. Multiple-choice, short open, open-response, calculation and extended-writing questions, in familiar and unfamiliar contexts. At least 8 marks target mathematics at Level 2 or above.",
    series: ["January", "June", "October"],
    weighting: "40% of IAS, 20% of IAL",
    calculator: "allowed",
  },
  verification: "spec-verified",
  verificationNote: "Compared point by point with the Pearson Edexcel IAL Biology specification, Issue 2 (February 2021).",
  teachingNotes: biologyTeaching,
  topics: [topic1, topic2],
};

// ---------------------------------------------------------------- Unit 2

const topic3: TopicDef = {
  code: "3",
  title: "Cell structure, reproduction and development",
  subtopics: [
    sp("3.1", "Cells", ["All living organisms are made of cells, which share some common features."]),
    sp("3.2", "Levels of organisation", ["Cells form tissues, tissues form organs, and organs form organ systems."]),
    sp("3.3", "Eukaryotic cells", [
      "Ultrastructure: nucleus, nucleolus, ribosomes, rough and smooth endoplasmic reticulum, mitochondria, centrioles, lysosomes and Golgi apparatus.",
      "The function of each.",
    ]),
    sp("3.4", "Protein transport", ["How the rough ER and Golgi apparatus transport proteins, including making extracellular enzymes."]),
    sp("3.5", "Prokaryotic cells", ["Ultrastructure: cell wall, capsule, plasmid, flagellum, pili, ribosomes and circular DNA.", "The function of each."]),
    sp("3.6", "Electron micrographs", ["Recognise the organelles in 3.3 in electron microscope images."]),
    sp("3.7", "Microscopy", ["How light and electron microscopes achieve magnification and resolution.", "Why specimens are stained."]),
    corePractical("3.8", 5),
    sp("3.9", "Loci and linkage", ["A locus is the position of a gene on a chromosome.", "Linkage of genes on the same chromosome."]),
    sp("3.10", "Meiosis", [
      "Meiosis produces non-identical gametes through independent assortment in metaphase I and crossing over between chromatids in prophase I.",
      "The names of the stages of prophase are not needed.",
    ]),
    sp("3.11", "Mammalian gametes", ["How sperm and egg cells are specialised, including the acrosome and the zona pellucida."]),
    sp("3.12", "Fertilisation in mammals", ["The acrosome reaction, the cortical reaction and fusion of the nuclei."]),
    sp("3.13", "Fertilisation in flowering plants", [
      "From pollen tube growth to fusion of the nuclei.",
      "Recommended additional practical: factors affecting pollen tube growth.",
    ]),
    sp("3.14", "Mitosis and the cell cycle", ["How mitosis and the cell cycle produce genetically identical cells for growth and asexual reproduction."]),
    corePractical("3.15", 6),
    sp("3.16", "Mitotic index", ["Calculate mitotic indices."]),
    sp("3.17", "Stem cells", [
      "The terms stem cell, pluripotent, totipotent, morula and blastocyst.",
      "How society uses scientific knowledge to decide on the use of stem cells in medical therapies.",
    ]),
    sp("3.18", "Cell specialisation", ["Differential gene expression produces active mRNA and then proteins that control cell processes or determine structure, in animals and plants."]),
    sp("3.19", "Post-transcriptional changes", ["One gene can give more than one protein through changes to mRNA after transcription."]),
    sp("3.20", "Genotype, environment and epigenetics", [
      "Phenotype results from the interaction of genotype and environment.",
      "Epigenetic modification, including DNA methylation and histone modification, can change whether genes are activated.",
      "Epigenetic modifications can be passed on through cell division.",
    ]),
    sp("3.21", "Multiple alleles and polygenic inheritance", ["How multiple alleles, polygenic inheritance and the environment affect phenotype, and how polygenic inheritance gives continuous variation."]),
  ],
};

const topic4: TopicDef = {
  code: "4",
  title: "Plant structure and function, biodiversity and conservation",
  subtopics: [
    sp("4.1", "Plant cells", [
      "Structure and ultrastructure: cell wall, chloroplast, amyloplast, vacuole, tonoplast, plasmodesmata, pits and middle lamella, compared with animal cells.",
      "The function of each.",
    ]),
    sp("4.2", "Plant electron micrographs", ["Recognise the structures in 4.1 in electron microscope images."]),
    sp("4.3", "Starch and cellulose", ["Structure and function of starch and cellulose, including hydrogen bonds between β-glucose molecules forming cellulose microfibrils."]),
    sp("4.4", "Plant cell walls and fibres", ["How the arrangement of cellulose microfibrils and secondary thickening give xylem vessels and sclerenchyma fibres the properties humans exploit in plant fibres."]),
    sp("4.5", "Sclerenchyma, xylem and phloem", ["Compare their structure, position in the stem and function: sclerenchyma for support, xylem for support and transport of water and mineral ions, phloem for translocation of organic solutes."]),
    corePractical("4.6", 7),
    sp("4.7", "Sustainability", ["How plant fibres and starch can support sustainability, including plant-based products replacing oil-based plastics."]),
    sp("4.8", "Water and mineral ions in plants", [
      "Why plants need water, nitrate, calcium ions and magnesium ions.",
      "Recommended additional practical: plant mineral deficiencies.",
    ]),
    corePractical("4.9", 8),
    sp("4.10", "Bacterial growth", ["The conditions bacteria need to grow."]),
    sp("4.11", "Plant-derived drugs", ["Substances from plants can have antimicrobial and other therapeutic properties."]),
    corePractical("4.12", 9),
    sp("4.13", "Drug testing", ["How drug testing developed from historic to modern protocols: William Withering's digitalis soup, double-blind trials, placebos and three-phase testing."]),
    sp("4.14", "Classification", [
      "Classification organises living things by relationships, using similarities and differences in phenotype and genotype, and is built on the species concept.",
      "How the scientific community critically evaluates new data, leading to new groupings based on molecular evidence, including the three-domain system (Archaea, Bacteria, Eukarya).",
    ]),
    sp("4.15", "Variety of life", ["The variety of life has become extensive over time but is now threatened by human activity."]),
    sp("4.16", "Biodiversity and endemism", ["What the terms biodiversity and endemism mean."]),
    { ...sp("4.17", "Measuring biodiversity", ["Within a habitat by species richness; within a species by genetic diversity, using the heterozygosity index."]), formulas: ["H = \\frac{\\text{number of heterozygotes}}{\\text{number of individuals in the population}}"] },
    { ...sp("4.18", "Index of diversity", ["Compare biodiversity in different habitats with the index of diversity D, where N is the total number of organisms and n the number of each species."]), formulas: ["D = \\frac{N(N-1)}{\\sum n(n-1)}"] },
    sp("4.19", "Niche and adaptation", ["The concept of niche, and examples of behavioural, anatomical and physiological adaptations."]),
    sp("4.20", "Allele frequency and speciation", [
      "Use the Hardy-Weinberg equation to test whether allele frequencies are changing over time.",
      "Allele frequencies change through mutation and natural selection.",
      "Reproductive isolation lets populations accumulate different genetic information, which can lead to new species.",
    ]),
    sp("4.21", "Zoos and seed banks", ["Evaluate how zoos and seed banks conserve endangered species and their genetic diversity: research, captive breeding, reintroduction and education."]),
  ],
};

export const Biology2: UnitDef = {
  id: "WBI12",
  shortCode: "Unit 2",
  name: "Cells, development, biodiversity and conservation",
  subjectId: "biology",
  level: "AS",
  kind: "biology",
  defaultStatus: "included",
  assessment: {
    paperCode: "WBI12/01",
    durationMinutes: 90,
    marks: 80,
    format: "All questions compulsory. Multiple-choice, short open, open-response, calculation and extended-writing questions, in familiar and unfamiliar contexts. At least 8 marks target mathematics at Level 2 or above.",
    series: ["January", "June", "October"],
    weighting: "40% of IAS, 20% of IAL",
    calculator: "allowed",
  },
  assumes: ["WBI11"],
  verification: "spec-verified",
  verificationNote: "Compared point by point with the Pearson Edexcel IAL Biology specification, Issue 2 (February 2021).",
  teachingNotes: biologyTeaching,
  topics: [topic3, topic4],
};

// ---------------------------------------------------------------- practical units

const planning3: TopicDef = {
  code: "P",
  title: "Practical skills",
  subtopics: [
    sp("P.1", "Planning an experiment", [
      "Choose the apparatus.",
      "Identify the independent, dependent and controlled variables.",
      "Describe how to measure the variables with the most suitable instrument and technique.",
      "State how to control other variables to make a fair test, and whether repeats are needed.",
      "Identify hazards and how to manage them.",
      "Say how the data will be used.",
      "Identify sources of uncertainty and systematic error and how to reduce them.",
      "Comment on the implications of the biology (benefits and risks) and its context (social, environmental, historical).",
    ]),
    sp("P.2", "Implementation and measurements", [
      "Comment on the number and range of readings, and on significant figures.",
      "Check a reading that does not fit the others, such as a point off the line of a graph.",
      "Suggest improvements, for example extra apparatus to reduce error.",
    ]),
    sp("P.3", "Processing results", [
      "Calculate with the correct number of significant figures and the correct units.",
      "Plot graphs with a suitable scale, and describe the relationship shown.",
      "Find a relationship or constant from a graph, for example a gradient from a large triangle.",
      "Suggest realistic changes to reduce error and improve the experiment, and discuss uncertainty qualitatively and quantitatively.",
    ]),
  ],
};

const cpTopic = (code: string, numbers: number[]): TopicDef => ({
  code,
  title: "Core practicals",
  summary: "The experiments this paper's questions are based on.",
  subtopics: numbers.map((n) => corePractical(`${code}.${n}`, n)),
});

export const Biology3: UnitDef = {
  id: "WBI13",
  shortCode: "Unit 3",
  name: "Practical skills in biology I",
  subjectId: "biology",
  level: "AS",
  kind: "practical",
  defaultStatus: "included",
  assessment: {
    paperCode: "WBI13/01",
    durationMinutes: 80,
    marks: 50,
    format: "Written paper on practical skills. All questions compulsory: short open, open-response and calculation questions on planning, carrying out and evaluating experiments based on the Unit 1 and 2 practicals. At least 5 marks target mathematics at Level 2 or above.",
    series: ["January", "June", "October"],
    weighting: "20% of IAS, 10% of IAL",
    calculator: "allowed",
  },
  assumes: ["WBI11", "WBI12"],
  verification: "spec-verified",
  verificationNote: "Compared with the Pearson Edexcel IAL Biology specification, Issue 2 (February 2021). Core practicals 1 to 9 come from Units 1 and 2.",
  teachingNotes: practicalTeaching,
  topics: [planning3, cpTopic("CP", [1, 2, 3, 4, 5, 6, 7, 8, 9])],
};

// ---------------------------------------------------------------- Unit 4

const topic5: TopicDef = {
  code: "5",
  title: "Energy flow, ecosystems and the environment",
  subtopics: [
    sp("5.1", "Photosynthesis overall", ["Light energy splits water; the hydrogen is stored in glucose by combining it with carbon dioxide, and oxygen is released."]),
    sp("5.2", "ATP", ["Photophosphorylation of ADP needs energy; hydrolysis of ATP gives an immediate energy supply for biological processes."]),
    sp("5.3", "Light-dependent reactions", ["Light excites electrons in chlorophyll; the electrons generate ATP and reduce NADP in cyclic and non-cyclic photophosphorylation; photolysis of water releases oxygen."]),
    sp("5.4", "Light-independent reactions", [
      "Carbon dioxide is reduced using the products of the light-dependent reactions: carbon fixation in the Calvin cycle, with GP, GALP, RuBP and RUBISCO.",
      "The simple sugars produced are used in respiration and to make polysaccharides, amino acids, proteins, lipids and nucleic acids.",
    ]),
    sp("5.5", "Chloroplasts", ["How chloroplast structure relates to its role in photosynthesis."]),
    sp("5.6", "Absorption and action spectra", ["What the terms absorption spectrum and action spectrum mean."]),
    { ...sp("5.7", "Chromatography of pigments", ["Chloroplast pigments can be separated by chromatography and identified by Rf values."]), formulas: ["R_f = \\frac{\\text{distance moved by pigment}}{\\text{distance moved by solvent front}}"] },
    corePractical("5.8", 10),
    { ...sp("5.9", "Productivity", ["The relationship between gross primary productivity (GPP), net primary productivity (NPP) and plant respiration (R).", "Calculate NPP."]), formulas: ["NPP = GPP - R"] },
    sp("5.10", "Efficiency of energy transfer", ["Calculate the efficiency of biomass and energy transfer between trophic levels."]),
    sp("5.11", "Ecological terms", ["Population, community, habitat and ecosystem."]),
    sp("5.12", "Biotic and abiotic factors", ["Biotic and abiotic factors control the numbers and distribution of organisms in a habitat."]),
    sp("5.13", "Niche", ["How the niche concept explains the distribution and abundance of organisms."]),
    corePractical("5.14", 11),
    sp("5.15", "Succession", ["Stages from colonisation to a climax community."]),
    sp("5.16", "Evidence for climate change", ["Carbon dioxide records, temperature records, pollen in peat bogs and dendrochronology, distinguishing correlation from causation."]),
    sp("5.17", "Causes of climate change", ["Anthropogenic causes, including greenhouse gases and the greenhouse effect."]),
    sp("5.18", "The carbon cycle", ["Applying knowledge of the carbon cycle to ways of reducing atmospheric carbon dioxide."]),
    sp("5.19", "Climate models", ["Data are extrapolated to make predictions used in climate models.", "Climate models have limitations."]),
    sp("5.20", "Effects of climate change", ["How changing rainfall and seasonal cycles affect the distribution, development and life cycles of plants and animals."]),
    { ...sp("5.21", "Temperature and enzymes", ["How temperature affects enzyme activity and the impact on plants, animals and microorganisms, including Q10."]), formulas: ["Q_{10} = \\frac{\\text{rate at } (t + 10)^\\circ\\text{C}}{\\text{rate at } t^\\circ\\text{C}}"] },
    corePractical("5.22", 12),
    sp("5.23", "Evolution", ["Evolution, a change in allele frequency, through gene mutation and natural selection."]),
    sp("5.24", "Speciation", ["Isolation reduces gene flow between populations, leading to allopatric or sympatric speciation."]),
    sp("5.25", "Who reaches the conclusions", ["Conclusions on controversial issues, such as how to respond to climate change or how far humans are causing it, can depend on who reaches them."]),
    sp("5.26", "Managing human needs and conservation", ["Reforestation and sustainable resources, including biofuels, as ways of managing the conflict between human needs and conservation."]),
  ],
};

const topic6: TopicDef = {
  code: "6",
  title: "Microbiology, immunity and forensics",
  subtopics: [
    sp("6.1", "Culturing microorganisms", ["Principles and techniques of culturing microorganisms with aseptic technique."]),
    sp("6.2", "Measuring growth", ["Cell counts, dilution plating, mass, and optical methods (turbidity)."]),
    sp("6.3", "Bacterial growth curve", ["Lag, exponential, stationary and death phases.", "Calculate exponential growth rate constants."]),
    corePractical("6.4", 13),
    sp("6.5", "Bacteria and viruses", [
      "Compare bacteria with viruses (nucleic acid, capsid, envelope), using Ebola virus, tobacco mosaic virus (TMV), HIV and lambda phage.",
      "What the terms lytic and latency mean.",
    ]),
    sp("6.6", "TB and HIV", ["How Mycobacterium tuberculosis and HIV infect human cells and cause symptoms that can lead to death."]),
    sp("6.7", "Entry of pathogens and barriers", ["The main routes by which pathogens enter the body.", "Barriers to infection: skin, stomach acid, and gut and skin flora."]),
    sp("6.8", "Non-specific responses", ["Inflammation, lysozyme, interferon and phagocytosis."]),
    sp("6.9", "Antigens and antibodies", ["Their roles in the immune response, including plasma cells, macrophages and antigen-presenting cells."]),
    sp("6.10", "B cells and T cells", ["The roles of B memory and B effector cells, and of T helper, T killer and T memory cells."]),
    sp("6.11", "Types of immunity", ["Natural, artificial, active and passive immunity."]),
    sp("6.12", "Evolutionary race", ["How pathogens' evasion mechanisms support the idea of an evolutionary race between pathogens and hosts."]),
    sp("6.13", "Antibiotics", ["The difference between bacteriostatic and bactericidal antibiotics."]),
    corePractical("6.14", 14),
    sp("6.15", "Hospital-acquired infections", ["How understanding their causes led to codes of practice on antibiotic prescribing and on infection prevention and control in hospitals."]),
    sp("6.16", "Decomposition", ["The role of microorganisms in decomposing organic matter and recycling carbon."]),
    sp("6.17", "PCR", ["How the polymerase chain reaction amplifies DNA."]),
    sp("6.18", "Gel electrophoresis", ["How gel electrophoresis separates DNA fragments by length."]),
    sp("6.19", "DNA profiling", ["How DNA profiling identifies individuals and shows genetic relationships in plants and animals."]),
    sp("6.20", "Time of death", ["Estimating time of death of a mammal from decomposition, succession, forensic entomology, body temperature and degree of muscle contraction."]),
  ],
};

export const Biology4: UnitDef = {
  id: "WBI14",
  shortCode: "Unit 4",
  name: "Energy, environment, microbiology and immunity",
  subjectId: "biology",
  level: "A2",
  kind: "biology",
  defaultStatus: "included",
  assessment: {
    paperCode: "WBI14/01",
    durationMinutes: 105,
    marks: 90,
    format: "All questions compulsory. Multiple-choice, short open, open-response, calculation and extended-writing questions, including synoptic questions that can draw on Units 1 and 2. At least 9 marks target mathematics at Level 2 or above.",
    series: ["January", "June", "October"],
    weighting: "40% of IA2, 20% of IAL",
    calculator: "allowed",
  },
  assumes: ["WBI11", "WBI12"],
  verification: "spec-verified",
  verificationNote: "Compared point by point with the Pearson Edexcel IAL Biology specification, Issue 2 (February 2021).",
  teachingNotes: [...biologyTeaching, "Synoptic questions can draw on Units 1 and 2: link ideas across topics."],
  topics: [topic5, topic6],
};

// ---------------------------------------------------------------- Unit 5

const topic7: TopicDef = {
  code: "7",
  title: "Respiration, muscles and the internal environment",
  subtopics: [
    sp("7.1", "Aerobic respiration overall", [
      "The respiratory substrate is split, releasing carbon dioxide, and hydrogen is recombined with oxygen, releasing a large amount of energy.",
      "Respiration is a series of steps, each catalysed by a specific intracellular enzyme (enzyme names are not needed).",
    ]),
    sp("7.2", "Glycolysis", [
      "Its role in aerobic and anaerobic respiration: phosphorylation of hexoses, ATP by substrate-level phosphorylation, reduced coenzyme, pyruvate and lactate.",
      "Details of intermediate stages and compounds are not needed.",
    ]),
    sp("7.3", "Link reaction and Krebs cycle", [
      "Complete oxidation of glucose: carbon dioxide by decarboxylation, ATP by substrate-level phosphorylation, reduced NAD and reduced FAD by dehydrogenation.",
      "These happen in mitochondria; glycolysis happens in the cytoplasm. Names of other compounds are not needed.",
    ]),
    sp("7.4", "Oxidative phosphorylation", ["ATP synthesis linked to the electron transport chain in mitochondria, including chemiosmosis and ATP synthase."]),
    sp("7.5", "Lactate", ["What happens to lactate after anaerobic respiration in animals."]),
    { ...sp("7.6", "Respiratory quotient", ["What the respiratory quotient (RQ) means."]), formulas: ["RQ = \\frac{\\text{volume of CO}_2\\text{ produced}}{\\text{volume of O}_2\\text{ consumed}}"] },
    corePractical("7.7", 15),
    corePractical("7.8", 16),
    sp("7.9", "Movement", ["How muscles, tendons, ligaments and the skeleton work together, including antagonistic pairs, extensors and flexors."]),
    sp("7.10", "Skeletal muscle fibres", ["The structure of a skeletal muscle fibre.", "Structural and physiological differences between fast and slow twitch fibres."]),
    sp("7.11", "Muscle contraction", ["The sliding filament theory, with actin, myosin, troponin, tropomyosin, calcium ions, ATP and ATPase."]),
    sp("7.12", "Control of the heartbeat", [
      "Cardiac muscle is myogenic.",
      "How electrical activity coordinates the heartbeat: the sinoatrial node (SAN), atrioventricular node (AVN), bundle of His and Purkyne fibres.",
      "How electrocardiograms (ECGs) help diagnose abnormal heart rhythms.",
    ]),
    { ...sp("7.13", "Cardiac output and ventilation", [
      "Calculate cardiac output.",
      "How changes in ventilation and cardiac output deliver oxygen and remove carbon dioxide quickly, including control of heart rate and ventilation rate by the cardiovascular control centre and ventilation centre in the medulla oblongata.",
    ]), formulas: ["\\text{cardiac output} = \\text{stroke volume} \\times \\text{heart rate}"] },
    sp("7.14", "Adrenaline", ["The role of adrenaline in the fight or flight response."]),
    corePractical("7.15", 17),
    sp("7.16", "Feedback", ["The meaning of negative and positive feedback.", "How negative feedback keeps systems within narrow limits."]),
    sp("7.17", "Homeostasis", ["Homeostasis and why it matters for keeping the body in dynamic equilibrium during exercise, including the hypothalamus in thermoregulation."]),
    sp("7.18", "The kidney", ["Gross and microscopic structure of the mammalian kidney."]),
    sp("7.19", "Urea and ultrafiltration", ["Urea is made in the liver from excess amino acids (the ornithine cycle is not needed) and removed from the blood by ultrafiltration."]),
    sp("7.20", "Reabsorption", ["Selective reabsorption of solutes in the proximal tubule.", "The loop of Henle as a countercurrent multiplier that increases water reabsorption."]),
    sp("7.21", "ADH and osmoregulation", ["How the pituitary gland, hypothalamic osmoreceptors and antidiuretic hormone (ADH) give negative feedback control of plasma concentration and blood volume."]),
    sp("7.22", "Transcription factors and hormones", ["Genes are switched on and off by transcription factors, including peptide hormones acting outside the cell and steroid hormones acting inside it."]),
  ],
};

const topic8: TopicDef = {
  code: "8",
  title: "Coordination, response and gene technology",
  subtopics: [
    sp("8.1", "Neurones", ["Structure and function of sensory, relay and motor neurones, including Schwann cells and myelination."]),
    sp("8.2", "Stimulus and response", ["How the nervous system makes effectors respond to a stimulus."]),
    sp("8.3", "Reflex arc", ["Structure and function of a spinal reflex arc, including the grey and white matter of the spinal cord."]),
    sp("8.4", "Action potentials", ["How an action potential travels along an axon, including changes in membrane permeability to sodium and potassium ions."]),
    sp("8.5", "Saltatory conduction", ["The role of myelination in saltatory conduction."]),
    sp("8.6", "Synapses", ["Structure and function of synapses, including neurotransmitters and acetylcholine.", "How the pupil dilates and constricts."]),
    sp("8.7", "Drugs and synapses", ["How drugs act on nerve impulse transmission: nicotine, lidocaine, cobra venom alpha toxin, L-DOPA for Parkinson's disease, and MDMA (ecstasy)."]),
    sp("8.8", "Rod cells", ["How rods in the retina detect light: rhodopsin, opsin, retinal, sodium ions, cation channels, and hyperpolarisation of rod cells leading to action potentials in the optic neurones."]),
    sp("8.9", "Habituation", ["What habituation means.", "Recommended additional practical: habituation to a stimulus."]),
    sp("8.10", "Organisation of the nervous system", ["The mammalian nervous system is made of the central and peripheral nervous systems."]),
    sp("8.11", "Plant responses", ["How phytochrome, auxin (IAA) and gibberellins bring about responses in plants, including their effects on transcription."]),
    corePractical("8.12", 18),
    sp("8.13", "Nervous and hormonal coordination", ["How coordination in animals uses both nervous and hormonal control."]),
    sp("8.14", "The brain", ["Location and main functions of the cerebral hemispheres, hypothalamus, pituitary gland, cerebellum and medulla oblongata."]),
    sp("8.15", "Brain imaging", ["How MRI, fMRI, PET and CT are used in diagnosis and to investigate brain structure and function."]),
    sp("8.16", "Brain chemicals", ["How imbalances in brain chemicals cause ill health, including dopamine in Parkinson's disease and serotonin in depression, and how this guides new drugs."]),
    sp("8.17", "Drugs from GMOs", ["How genetically modified plants, animals and microorganisms are used to produce drugs."]),
    sp("8.18", "Recombinant DNA", ["How recombinant DNA is made, including restriction endonucleases and DNA ligase."]),
    sp("8.19", "Inserting recombinant DNA", ["How recombinant DNA is inserted into other cells."]),
    sp("8.20", "Microarrays", ["How microarrays identify active genes."]),
    sp("8.21", "Bioinformatics", ["What bioinformatics means."]),
    sp("8.22", "GMO risks and benefits", ["The risks and benefits of using genetically modified organisms."]),
  ],
};

export const Biology5: UnitDef = {
  id: "WBI15",
  shortCode: "Unit 5",
  name: "Respiration, internal environment, coordination and gene technology",
  subjectId: "biology",
  level: "A2",
  kind: "biology",
  defaultStatus: "included",
  assessment: {
    paperCode: "WBI15/01",
    durationMinutes: 105,
    marks: 90,
    format: "All questions compulsory. Multiple-choice, short open, open-response, calculation and extended-writing questions, including synoptic questions that can draw on Units 1 and 2. One 20-mark question is based on a scientific article released before the exam. At least 9 marks target mathematics at Level 2 or above.",
    series: ["January", "June", "October"],
    weighting: "40% of IA2, 20% of IAL",
    calculator: "allowed",
  },
  assumes: ["WBI11", "WBI12"],
  verification: "spec-verified",
  verificationNote: "Compared point by point with the Pearson Edexcel IAL Biology specification, Issue 2 (February 2021).",
  teachingNotes: [
    ...biologyTeaching,
    "Synoptic questions can draw on Units 1 and 2: link ideas across topics.",
    "One question is based on the pre-released scientific article for the exam series. Only use the article if the student has uploaded it; never invent its content.",
  ],
  topics: [topic7, topic8],
};

// ---------------------------------------------------------------- Unit 6

const planning6: TopicDef = {
  code: "P",
  title: "Practical skills",
  subtopics: [
    sp("P.1", "Planning an investigation", [
      "Choose the most suitable apparatus with details, such as instrument range and resolution or the size of a quadrat.",
      "Write a null hypothesis.",
      "Identify the independent, dependent and controlled variables.",
      "Discuss calibration, for example checking a meter reads zero first.",
      "Describe how to measure the variables with the most suitable instruments and techniques.",
      "State how to control other variables, and whether repeats are needed.",
      "Identify hazards and how to manage them, and ethical issues in using living organisms.",
      "Say how the data will be used.",
    ]),
    sp("P.2", "Implementation and measurements", [
      "Evaluate an investigation and suggest limitations and improvements, such as extra apparatus to reduce error.",
      "Comment on the number and range of readings.",
      "Spot and correct wrong significant figures and wrong units in a results table.",
      "Identify and check a reading that does not fit the others.",
    ]),
    sp("P.3", "Analysis", [
      "Explain how data should be tabulated, with units.",
      "Calculate with the correct significant figures and units.",
      "Plot graphs with a suitable scale and units; the graph may be logarithmic.",
      "Describe the trend and find a relationship or constant from a graph, for example a gradient from a large triangle.",
      "Suggest realistic changes to reduce error and improve the experiment.",
    ]),
  ],
};

export const Biology6: UnitDef = {
  id: "WBI16",
  shortCode: "Unit 6",
  name: "Practical skills in biology II",
  subjectId: "biology",
  level: "A2",
  kind: "practical",
  defaultStatus: "included",
  assessment: {
    paperCode: "WBI16/01",
    durationMinutes: 80,
    marks: 50,
    format: "Written paper on practical skills. All questions compulsory: short open, open-response and calculation questions, including planning a whole investigation to test a hypothesis, analysing data and evaluating methods. Synoptic: can draw on the practicals of Units 1, 2, 4 and 5. At least 5 marks target mathematics at Level 2 or above.",
    series: ["January", "June", "October"],
    weighting: "20% of IA2, 10% of IAL",
    calculator: "allowed",
  },
  assumes: ["WBI11", "WBI12", "WBI13", "WBI14", "WBI15"],
  verification: "spec-verified",
  verificationNote:
    "Compared with the Pearson Edexcel IAL Biology specification, Issue 2 (February 2021). All 18 core practicals are listed because the paper can draw on Units 1, 2, 4 and 5.",
  teachingNotes: practicalTeaching,
  topics: [planning6, cpTopic("CP", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18])],
};

export const biology: SubjectDef = {
  id: "biology",
  name: "Biology",
  qualification: "Pearson Edexcel International Advanced Level in Biology",
  qualificationCode: "YBI11",
  asCode: "XBI11",
  specification: "International Advanced Level Biology, Issue 2 (February 2021), first teaching September 2018",
  specificationUrl: "https://qualifications.pearson.com/en/qualifications/edexcel-international-advanced-levels/biology-2018.html",
  structure: [
    "Six externally examined units. International AS: Units 1, 2 and 3. International A Level: Units 1 to 6.",
    "Units 1 and 2: 1 hour 30 minutes, 80 marks. Units 4 and 5: 1 hour 45 minutes, 90 marks. Units 3 and 6 are practical skills papers: 1 hour 20 minutes, 50 marks.",
    "All units are available in January, June and October. Calculators are allowed.",
    "18 core practicals are the minimum practical work; Units 3 and 6 assess them.",
  ],
  units: [Biology1, Biology2, Biology3, Biology4, Biology5, Biology6],
};
