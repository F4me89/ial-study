import { geography as config } from "../subjects/geography";
import type { OptionDef, SubjectDef, SubtopicDef, TopicDef, UnitDef } from "./types";

// Pearson Edexcel International Advanced Level in Geography (YGE01), International Advanced Subsidiary
// XGE01. Specification Issue 3, first teaching September 2016. Topics and their numbers are those of
// the specification. The fieldwork topics of Unit 2 come from its Appendix 7, and their codes (FW.1 to
// FW.4) are this app's own. Places in brackets are the ones the specification suggests: similar places
// may be used instead.

const SPEC_NOTE = "Compared with the Pearson Edexcel IAL Geography specification, Issue 3.";
const SERIES = ["January", "June"];

const AO1 = "AO1 Knowledge and understanding of places, environments, concepts, processes, interactions and change at a variety of scales";
const AO2 = "AO2 Applying knowledge and understanding to interpret, analyse and evaluate geographical information and issues";
const AO3 = "AO3 Using quantitative, qualitative, research and fieldwork skills to investigate questions, analyse data and evidence, and draw conclusions";

const teaching = [
  "Support points with short located examples: a named place and one or two exact facts.",
  "The specification groups countries as developed (very high human development), emerging (high and medium) and developing (low).",
  "Read the command word first. Explain gives reasons, assess and evaluate weigh evidence and end in a judgement, to what extent needs both sides and a conclusion.",
  "When a figure is given, use evidence from it: values, names, patterns and exceptions.",
];

const topic = (code: string, title: string, points: string[]): SubtopicDef => ({ code, title, points });

// ---------------------------------------------------------------- Unit 1

const worldAtRisk: TopicDef = {
  code: "1.3",
  title: "World at Risk",
  subtopics: [
    topic("1.3.1", "Global hazards", [
      "Geophysical hazards: plate tectonics and volcanic processes cause earthquakes, volcanic eruptions and tsunami.",
      "Landslides and avalanches: slope processes, often set off by weather or tectonic events.",
      "Hydro-meteorological hazards: short-term weather causes cyclones and floods.",
      "Drought from medium-term rainfall trends. ENSO cycles are linked to flooding and drought (Pacific basin).",
      "Natural hazard and disaster: how the two are related. Scales of magnitude: Moment Magnitude, Saffir-Simpson, VEI, flood discharge.",
      "The disaster risk equation, risk = hazard × vulnerability ÷ capacity to cope, and contrasting disaster profiles.",
    ]),
    topic("1.3.2", "Global hazard distribution", [
      "The distribution of geophysical and hydro-meteorological hazards, explained by the physical processes behind them.",
      "Human factors in the pattern of disaster impact: level of development, population density, accessibility, governance.",
      "Multiple hazard zones and hazard hotspots, their human and economic costs, and the effect on development (Philippines and California).",
      "Mega-disasters that affect more than one country, and their effect on regional economies and the global economy (2004 Asian tsunami or 2011 Japanese tsunami).",
    ]),
    topic("1.3.3", "Global hazard trends", [
      "Evidence for trends in floods, drought and cyclones.",
      "Physical causes (weather patterns, climate change) and human causes (deforestation, desertification) of these trends.",
      "Disasters measured by economic losses, deaths and numbers affected, with different trends for different types of disaster.",
      "Why economic losses and the numbers affected rise while deaths fall.",
      "Prediction and monitoring reduce the impact of some disasters (eruptions, tsunami, cyclones) but not of others (earthquakes).",
      "Warning, evacuation, hazard-resistant design, community preparedness, land-use zoning and aid, and why they are not available everywhere.",
    ]),
    topic("1.3.4", "Climate change", [
      "Long-term evidence from tree rings, ice cores and ocean sediments: glacial and interglacial cycles of the Quaternary.",
      "Evidence for smaller, medium-term changes (Little Ice Age, Medieval Warm Period): pollen, historical sources, art.",
      "Milankovitch cycles (eccentricity, axial tilt, precession) with feedback as an explanation of long-term cycles.",
      "Solar output (sunspot cycles of 11 years and longer) and volcanic emissions as causes of medium- and short-term changes.",
      "Warming since 1960 compared with past change in size and pace.",
      "How reliable, complete and accurate climate data and predictions are.",
    ]),
    topic("1.3.5", "The causes and impacts of global warming", [
      "Rising CO2, CH4 and NOx since 1960 and the enhanced greenhouse effect.",
      "Sources of emissions by economic activity and by country, over time, in total and per person.",
      "Uncertain projections of warming and sea level (IPCC): population, economic development and mitigation.",
      "Feedback mechanisms (ice albedo, ocean carbon sinks, forest die-back) and tipping points.",
      "Sea-level rise as a risk to low-lying countries and coastal cities (Maldives or Asian mega-deltas).",
      "Shifting climate belts as a risk to rain-fed, low-income farming (Sahel).",
    ]),
    topic("1.3.6", "Managing global climate risk", [
      "National mitigation: renewable energy, carbon taxes, recycling.",
      "Global action: Montreal 1987, Kyoto 1997 and Paris 2015, and how far each reached agreement and cut emissions.",
      "Adapting to sea-level rise and floods with costly engineering (Bangladesh and the Netherlands).",
      "Farming adaptations (irrigation, crop changes, drought-resistant crops) and the investment they need.",
      "Why attitudes to the threat differ between groups, organisations and countries.",
      "New opportunities in high latitudes (Arctic), and people who do not accept global warming as real or as a threat.",
    ]),
  ],
};

const goingGlobal: TopicDef = {
  code: "1.4",
  title: "Going Global",
  subtopics: [
    topic("1.4.1", "Globalisation, networks and trade", [
      "Globalisation as wider and deeper connections: flows of commodities, capital, information, migrants and tourists.",
      "Measuring globalisation with indices: AT Kearney and KOF.",
      "Transport and trade in the 19th century (railways, telegraph, steamships) and the 20th (jet aircraft, containers): a shrinking world.",
      "21st-century technology (mobile phones, internet, social networks, electronic banking, fibre optics) and time-space compression, which does not reach everyone.",
      "Free trade, growth in the developing world and the global shift of industry to Asia.",
      "Patterns of trade in commodities, goods and services between developed, emerging and developing countries.",
    ]),
    topic("1.4.2", "Global organisations", [
      "How TNCs add to globalisation (global production networks, glocalisation, new markets) and gain from liberalisation (outsourcing, offshoring).",
      "Social, economic and environmental costs and benefits of outsourcing to emerging and developing countries.",
      "National governments: free trade blocs and agreements, free-market liberalisation, privatisation, support for new businesses.",
      "Special economic zones, subsidies and attitudes to foreign direct investment.",
      "The IMF and World Bank and their promotion of liberalisation and free trade.",
      "The WTO and its negotiation rounds since the 1950s, and the protectionism that remains.",
    ]),
    topic("1.4.3", "Globalisation's impact on development", [
      "Consumers in developed countries: cheap goods, global brands, and the case made by anti-globalisation groups.",
      "Deindustrialised regions and their problems: dereliction, depopulation, crime, unemployment (USA Rustbelt).",
      "Physical, political and cultural reasons why some places are weakly connected (switched off).",
      "World cities, global hubs and global elites that gain most (Singapore or London).",
      "The move of the global economic centre of gravity to Asia and its benefits for development (China or India).",
      "Environmental impacts: global carbon emissions, and local air, water and land pollution where production is outsourced.",
    ]),
    topic("1.4.4", "Global population trends", [
      "Population projections to 2050 and 2100, their uncertainty, and differences between regions.",
      "Population pyramids: birth, death, infant mortality and fertility rates.",
      "Ageing populations: health and social care, worker shortages, dependency ratio (Japan or Russia).",
      "Youthful populations: a future demographic dividend, and high demand for education, housing and health services (India or Nigeria).",
      "Population and resources: Malthus, Boserup and the Club of Rome.",
      "Possible shortages of water, food and energy, and how technology may reduce them.",
    ]),
    topic("1.4.5", "Global migration", [
      "The pattern of global migration: source and host countries, legal and illegal flows, refugees.",
      "How globalisation encourages rural-urban and international migration to hubs and megacities (high-skill elites, low-skill workers).",
      "Costs and benefits for host locations (skills gaps, population structure, pressure on services) and source locations (remittances, brain drain), with EU examples.",
      "Why attitudes to migration vary: economic, cultural and political reasons.",
      "Contrasting policies for managing migration (Australia and Germany).",
      "Refugees, asylum seekers and people trafficking from conflict zones as a challenge for destination countries.",
    ]),
    topic("1.4.6", "World urbanisation", [
      "Urbanisation since 1980 and projections to 2050: regional trends and their demographic and economic causes.",
      "Effects on the surrounding rural areas that supply cities with people and resources.",
      "Rapid growth, housing supply and slums in megacities (Mumbai or Lagos).",
      "Meeting housing need: NGOs, community self-help groups and city government working together.",
      "Megacities (over 10 million people): changing number, distribution and growth, with their causes.",
      "Air pollution and service provision in megacities, and their effects on people and the environment (Beijing or Mexico City).",
    ]),
  ],
};

export const GeographyUnit1: UnitDef = {
  id: "WGE01",
  shortCode: "Unit 1",
  name: "Global Challenges",
  subjectId: "geography",
  level: "AS",
  kind: "geography",
  defaultStatus: "included",
  assessment: {
    paperCode: "WGE01/01",
    durationMinutes: 105,
    marks: 90,
    choice: true,
    sources: "resource booklet",
    format:
      "Section A: four data response questions of 15 marks each, all answered (60 marks). Section B: one of two questions, on World at Risk or Going Global, with a 10-mark and a 20-mark part (30 marks). A resource booklet is provided. Calculators may be used.",
    series: SERIES,
    weighting: "60% of IAS, 30% of IAL",
    calculator: "allowed",
    assessmentObjectives: [`${AO1} (19 to 21% of IAL)`, `${AO2} (9 to 11% of IAL)`],
  },
  verification: "spec-verified",
  verificationNote: SPEC_NOTE,
  teachingNotes: teaching,
  topics: [worldAtRisk, goingGlobal],
};

// ---------------------------------------------------------------- Unit 2

const crowdedCoasts: TopicDef = {
  code: "2.3",
  title: "Crowded Coasts",
  subtopics: [
    topic("2.3.1", "Coastal processes", [
      "The littoral zone: backshore, nearshore and offshore, a zone of rapid change.",
      "Classifying coasts by geology, energy, change of sea level, relief and sediment type.",
      "Geological structure and concordant and discordant coasts.",
      "Jointing, dip, faulting and folding, and their effect on cliff profiles, erosion rates and small features such as caves.",
      "Lithology (igneous, sedimentary, metamorphic, unconsolidated) and rates of coastal recession.",
      "Alternating strata (permeable or impermeable, resistant or less resistant), complex cliff profiles and recession.",
    ]),
    topic("2.3.2", "Coastal landscapes and landforms", [
      "Constructive and destructive waves, beach shape and beach sediment, with changes through the seasons.",
      "Erosion by hydraulic action, abrasion and attrition, with rock type and structure, and cliff profiles.",
      "Landforms of erosion: wave-cut notch, wave-cut platform, cliffs, and the sequence cave, arch, stack, stump.",
      "Weathering (biological, chemical, mechanical) and mass movement (rockfalls, rotational slides).",
      "Longshore drift and landforms of deposition: deltas, spits, barrier beaches and bars.",
      "The sediment cell (sources, transfers, sinks) and the coast as a system.",
    ]),
    topic("2.3.3", "Coastal ecosystems and environments", [
      "Plant succession on sand dunes and salt marshes, which stabilises deposits and protects the coast.",
      "Mangroves and coral reefs: ecosystem services, economic opportunities and coastal protection.",
      "Local threats: coastal development, pollution, unsustainable fishing, resource extraction, alien species.",
      "Global threats: warmer water and coral bleaching, sea-level rise, ocean acidification.",
      "Urban growth and tourism on the coast: loss of ecosystems, pollution and loss of local identity.",
      "Land reclamation and artificial islands, with their costs and benefits.",
    ]),
    topic("2.3.4", "Managing coastal change", [
      "Hard engineering: groynes, sea walls, rip rap, revetments, offshore breakwaters. Costs and effects downdrift.",
      "Soft engineering: beach nourishment, cliff re-grading and drainage, dune stabilisation.",
      "Conflict between homeowners, local authorities, environmental groups and planners. Winners and losers.",
      "Cost Benefit Analysis and Environmental Impact Assessment, and what they leave out.",
      "Sustainable defences that work with natural systems.",
      "Management for future threats (more storms, rising sea level) and local conflict about it.",
    ]),
  ],
};

const urbanProblems: TopicDef = {
  code: "2.4",
  title: "Urban Problems, Planning and Regeneration",
  subtopics: [
    topic("2.4.1", "Urban social and environmental issues", [
      "Housing demand and supply: affordability, income deprivation, homelessness, overcrowding.",
      "Slum housing and urban sprawl in developing and emerging world cities, and what they mean for planning.",
      "Lack of affordable water, sanitation and electricity in slums, with effects on health and income.",
      "Solid waste: illegal dumping, landfill, street collectors and recycling.",
      "The formal and informal economies: working conditions, pay, security and rights.",
      "Gated communities as a result of and a response to inequality.",
    ]),
    topic("2.4.2", "Transport issues in cities", [
      "Why the number of vehicles rises: industrialisation, economic development and affluence.",
      "Urban air pollution (particulate matter, low-level ozone, NOx) from transport and other sources, and physical factors.",
      "Congestion, the urban economy and wellbeing: stress, exposure to pollution, longer working days.",
      "Air pollution above WHO standards and human health, especially of old and young people.",
      "Large projects (light rail, metro, roads) with their costs and benefits.",
      "Planning solutions: congestion charging, pedestrianisation, park and ride, no-drive days, road pricing.",
    ]),
    topic("2.4.3", "Urban planning", [
      "Public housing: its origins in the European industrial revolution and its place in developed and emerging world cities.",
      "How public housing varies in availability, quality and affordability.",
      "Improving slums over time through residents and community action (consolidation).",
      "NGOs and community groups: better housing and services in slums, affordable housing in developed cities.",
      "Planned ideal cities: garden cities, new towns and new capitals.",
      "Eco-cities: a smaller ecological footprint and a good environment, but few examples.",
    ]),
    topic("2.4.4", "Urban regeneration", [
      "Regeneration as the renewal of derelict or unused urban space.",
      "The roles of planners, local government, businesses and residents, and their conflicts.",
      "Large projects (sporting events, expos, tourism) as a start for regeneration, re-imaging and rebranding.",
      "Smaller projects for communities: housing, education and skills, jobs, local representation.",
      "Economic, social and environmental costs and benefits for different groups.",
      "Sustainability in regeneration: resource use, equality, community identity, pollution.",
    ]),
  ],
};

const fieldwork: TopicDef = {
  code: "FW",
  title: "Research and fieldwork",
  subtopics: [
    topic("FW.1", "Planning and research", [
      "Choosing a question on the coast or an urban area that is accessible and manageable in the time.",
      "Secondary sources and background information: internet, magazines, books, GIS.",
      "Models and theories that help to set a hypothesis or key questions.",
      "Health and safety, and risk assessment.",
    ]),
    topic("FW.2", "Collecting primary data", [
      "Locations and number of sites, group or individual data collection.",
      "Sampling: systematic, random and stratified, and sample size.",
      "Recording sheets for measurement and observation.",
      "Quantitative and qualitative methods that give enough data for the aims.",
      "Accuracy, reliability and sources of error.",
    ]),
    topic("FW.3", "Presenting and analysing data", [
      "Graphs, diagrams and maps, by hand or with ICT and GIS, and why each suits its data.",
      "Mean, median, mode, range, spread and cumulative frequency.",
      "Scatter graphs, lines of best fit and correlation.",
      "Spearman's rank, Chi-squared and t-tests.",
      "Analysing qualitative data, for example by coding.",
    ]),
    topic("FW.4", "Conclusions and evaluation", [
      "Explaining the results and linking them to the first question or hypothesis with evidence.",
      "Using secondary research to support conclusions.",
      "Reflecting on the data, the methods and the knowledge gained.",
      "How accurate, valid and reliable the conclusions are.",
    ]),
  ],
};

export const GeographyUnit2: UnitDef = {
  id: "WGE02",
  shortCode: "Unit 2",
  name: "Geographical Investigations",
  subjectId: "geography",
  level: "AS",
  kind: "geography",
  defaultStatus: "included",
  assessment: {
    paperCode: "WGE02/01",
    durationMinutes: 90,
    marks: 60,
    choice: true,
    sources: "resource booklet",
    format:
      "Section A: two questions of 12 marks, on Crowded Coasts and on Urban Problems, Planning and Regeneration. Section B: one question of 24 marks on your own fieldwork and research. Section C: one of two 12-mark questions on fieldwork you have not seen before, coastal or urban. A resource booklet is provided. Calculators may be used.",
    series: SERIES,
    weighting: "40% of IAS, 20% of IAL",
    calculator: "allowed",
    assessmentObjectives: [`${AO1} (5.3% of IAL)`, `${AO2} (2.7% of IAL)`, `${AO3} (12% of IAL)`],
  },
  verification: "spec-verified",
  verificationNote: SPEC_NOTE,
  teachingNotes: [
    ...teaching,
    "Study coastal ecosystems, coastal management, urban transport and urban regeneration through local places. They suit fieldwork.",
    "For fieldwork questions ask about the student's own investigation. Never invent their title, sites or results.",
  ],
  topics: [crowdedCoasts, urbanProblems, fieldwork],
};

// ---------------------------------------------------------------- Unit 3

const atmosphere: TopicDef = {
  code: "3.3",
  title: "Atmosphere and Weather Systems (A1)",
  subtopics: [
    topic("3.3.1", "Global atmospheric circulation", [
      "Weather and climate defined. The structure and composition of the atmosphere, and the role of its gases in climate.",
      "How atmospheric and ocean circulation redistribute heat and set the areas of high and low pressure.",
      "Orographic, frontal and convectional rainfall.",
      "Equatorial, tropical, polar and arctic air masses: sources, characteristics, tracks and modification.",
      "The heat equator, the seasonal movement of the ITCZ, and its effect on temperature and rainfall, including monsoons.",
      "The polar front, the polar front jet stream and Rossby waves, and weather in the mid-latitudes.",
    ]),
    topic("3.3.2", "Extreme weather hazards", [
      "Depressions: how they form, the passage of fronts, wind damage and flooding (Northern Europe).",
      "Anticyclones and blocking anticyclones: heat waves, drought and pollution.",
      "Tropical cyclones: conditions for formation, tracks and dissipation (Atlantic Basin).",
      "Hazards of tropical cyclones (wind, rain, storm surge, waves) and impacts on coastal communities (North Atlantic or Pacific Basin).",
      "Drought as a longer-term hazard and its causes: rainfall trends, land-use change, possible links to global warming (Sahel).",
      "Impacts of drought on rivers, soil moisture, groundwater, the economy and society.",
    ]),
    topic("3.3.3", "Managing extreme weather", [
      "Forecasting with satellites, ground stations, radar and computer models, and its accuracy.",
      "The roles of planners, first responders, community groups, NGOs and aid organisations.",
      "Prediction, warning and evacuation for tropical cyclones, with shelters and hazard-resistant design, in countries at different levels of development.",
      "Hard engineering (levees, flood walls, embankments) and its problems in the developing world.",
      "Long-term and short-term strategies for drought (Sahel and Australia).",
      "Governance, and the successes and limits of aid.",
    ]),
  ],
};

const biodiversity: TopicDef = {
  code: "3.4",
  title: "Biodiversity Under Threat (A2)",
  subtopics: [
    topic("3.4.1", "Biodiversity patterns", [
      "Genetic, species and ecosystem diversity, and the merits of each definition.",
      "What influences biodiversity: climate, isolation and endemism, age and area, human activity.",
      "The global distribution of biomes and local factors: altitude, soils, drainage.",
      "The distribution of biodiversity and of threatened hotspots.",
      "Ecosystem services: supporting, provisioning, regulating and cultural.",
      "Why ecosystems are valued locally and globally, but not equally by everyone.",
    ]),
    topic("3.4.2", "Threats to biodiversity", [
      "Study one land biome, for example tropical rainforest, tropical grassland or temperate forest.",
      "Energy flow and nutrient cycles, and how they keep ecosystems healthy.",
      "Disruption by hunting, over-exploitation, deforestation, pollution and alien invasive species.",
      "Global threats: demand for resources, affluence, climate change.",
      "Local threats: tourism, pollution, urbanisation, farm expansion, direct exploitation, local attitudes.",
      "Development, destruction and conservation: the environmental Kuznets curve.",
      "Conservation and perceptions of value: keystone and iconic species, income from conservation areas.",
    ]),
    topic("3.4.3", "Managing biodiversity", [
      "Sustainable yield as a guide to the safe use of ecosystems.",
      "Players (individuals, interest groups, international organisations) and their conflicting views.",
      "Local strategies from total protection to national parks and sustainable reserves, in the biome studied.",
      "Global frameworks: UNESCO Biosphere Reserves, CITES, Biodiversity Action Plans, with their need for funding, monitoring and policing.",
      "Ecosystem restoration and ex-situ conservation: costly and not always successful.",
      "The uncertain future of biodiversity: funding, demand for resources, environmental change.",
    ]),
  ],
};

const option = (code: string, title: string, group: string, topics: SubtopicDef[], note?: string): OptionDef => ({
  code,
  title,
  group,
  verification: "spec-verified",
  topics: topics.map((t) => ({ ...t, subtopics: [] })),
  ...(note ? { note } : {}),
});

const unit3Options: OptionDef[] = [
  option("B1", "Energy Security", "resource", [
    topic("3.5.1", "Energy supply, demand and security", [
      "Classifying energy: renewable, recyclable, non-renewable, primary and secondary. Use varies with development.",
      "Factors in access and use: physical availability, cost, technology, public perception, environmental priorities.",
      "Growing demand, especially in emerging and developing regions, and its effects.",
      "Energy surpluses and deficits, global trade in energy and contrasting energy mixes.",
      "Energy security and its variation: economic, reliability and resource factors, domestic and foreign sources.",
      "Energy pathways (pipelines, shipping, road, rail, transmission lines) and what can disrupt them.",
    ]),
    topic("3.5.2", "The impact of energy use", [
      "Uncertain supply and price of fossil fuels: peak oil and gas, reserves data, oil price changes.",
      "Uncertain demand: economic growth, population, affluence, the switch to renewables, attitudes.",
      "Players in energy supply: OPEC, TNCs and supermajors, state-owned companies.",
      "Unconventional fossil fuels (tar sands, deep water oil, shale gas), with costs and benefits (Athabasca and USA).",
      "Fossil fuels, the carbon cycle, ocean acidification, climate and ecosystems.",
      "Biofuels: how carbon neutral they are, and their effect on land use and food (Indonesia).",
    ]),
    topic("3.5.3", "Energy security and the future", [
      "Trends in nuclear power and differences in attitudes to it.",
      "Costs and benefits of nuclear power: low operating emissions, high cost, waste and decommissioning, geopolitical risk (China or France).",
      "Wind, solar and hydroelectric power: growing, able to separate growth from emissions, but limited by physical conditions.",
      "Social, economic and environmental costs and benefits of renewables, and security of supply.",
      "Radical technologies: carbon capture and storage, hydrogen fuel cells, electric vehicles.",
      "Energy conservation and efficiency in homes, industry and transport.",
    ]),
  ]),
  option("B2", "Water Conflicts", "resource", [
    topic("3.6.1", "Water supply geography", [
      "The hydrological cycle as a closed system: inputs, outputs, stores and flows, driven by solar energy and gravity.",
      "Local supply and its physical controls: climate, geology, surface processes.",
      "Physical causes of water insecurity: climate variability, salt water encroachment.",
      "Human causes: over-abstraction, contamination and pollution from farming and industry.",
      "Demand from homes, industry and farming, and sources of water, in different countries.",
      "Rising demand from population growth, affluence and food, and the uncertainty about it.",
    ]),
    topic("3.6.2", "Water insecurity", [
      "The global pattern of physical water stress and scarcity, and the global climate circulation.",
      "Economic water scarcity, level of development and the local price of water.",
      "Water and development: energy, industry and food (India or a Sahelian country).",
      "Water, sanitation and health: disease, life expectancy, infant mortality.",
      "Conflict from unsustainable use and between users of one source (Ganges and Nile).",
      "Transboundary water and conflict in water-stressed or tense regions.",
    ]),
    topic("3.6.3", "Water conflicts and the future", [
      "Large dams and reservoirs, often multi-purpose, with economic, social and environmental impacts.",
      "Water transfers from surplus to deficit regions: costs, benefits and conflict.",
      "Desalination in areas of physical scarcity: costs and environmental issues.",
      "Water conservation: national schemes, homes, smart irrigation, grey water recycling.",
      "Intermediate technology in areas of low supply and low income.",
      "International agreements on sharing water (Helsinki and Berlin rules) and why they are hard to put into practice.",
    ]),
  ]),
  option("C1", "Superpower Geographies", "economic", [
    topic("3.7.1", "Superpowers and emerging powers", [
      "Superpowers, emerging powers and regional powers, defined by economic, political, military, cultural and demographic characteristics.",
      "Hard and soft power, and how their importance changes over time (USA).",
      "Direct colonial control in the imperial era (British Empire, the multi-polar world of 1919 to 1939).",
      "Indirect influence, including neo-colonial mechanisms: the Cold War, and China as a possible rival to the USA.",
      "The BRICS and other G20 members in global economic and political systems (China or India).",
      "Strengths and weaknesses of emerging powers that may help or limit their role.",
    ]),
    topic("3.7.2", "The role of superpowers", [
      "TNCs, public and state-led, as economic forces in technology (patents) and trade.",
      "Influence through IGOs: World Bank, IMF, WTO, WEF. Free trade and capitalism.",
      "Global action in crises and conflicts, often through the UN, with different willingness to act.",
      "Military alliances (NATO, ANZUS) and economic alliances (EU, NAFTA, ASEAN).",
      "Resource demands, environmental damage and carbon emissions (China and USA).",
      "Middle-class consumption in emerging superpowers and the supply and price of resources (India or China).",
    ]),
    topic("3.7.3", "Superpower futures", [
      "Tension over physical resources with disputed ownership and over spheres of influence.",
      "Intellectual property rights, counterfeiting, trade relations and TNC investment.",
      "Economic ties between emerging powers and the developing world: opportunities and challenges (China and African nations).",
      "Cultural, political and economic tensions and energy resources (Middle East).",
      "Economic problems of the USA and EU: debt, unemployment, restructuring, social costs.",
      "The cost of global military power and space exploration, and doubts about it.",
    ]),
  ]),
  option("C2", "Bridging the Development Gap", "economic", [
    topic("3.8.1", "The causes of the development gap", [
      "Single indicators (GDP per capita, nominal and PPP, life expectancy) and indices (HDI, GDI), with pros and cons.",
      "Patterns of development between and within countries.",
      "Dependency theory, core-periphery relations and modernisation theory.",
      "Trade, investment and terms of trade as reasons for slow development.",
      "Governance and political stability in the least developed countries (Haiti or Somalia).",
      "Government policy, investment and FDI in the rapid progress of NICs (China or South Korea).",
    ]),
    topic("3.8.2", "The consequences of the gap", [
      "Social, economic, environmental and political consequences where basic needs are not met.",
      "Gender and development: political representation, freedom, health, income, education.",
      "Ethnic and religious disparities, their causes, and segregation and persecution (South Africa or Myanmar).",
      "Social unrest and new political movements.",
      "Differences in development and quality of life within cities (Mumbai or São Paulo).",
      "Poverty reduction in emerging countries and its environmental and health costs.",
    ]),
    topic("3.8.3", "Closing the gap", [
      "Aid (bilateral, multilateral, NGO), tied aid and the motives of donors.",
      "Debt and debt sustainability: structural adjustment and HIPC policies (an HIPC country).",
      "Small, bottom-up projects with intermediate technology or Fairtrade: pros and cons.",
      "Large, top-down projects: costs and benefits for different groups.",
      "The Millennium Development Goals 2000 to 2015 and uneven progress (a named country).",
      "The Sustainable Development Goals as a framework for national action.",
    ]),
  ]),
];

export const GeographyUnit3: UnitDef = {
  id: "WGE03",
  shortCode: "Unit 3",
  name: "Contested Planet",
  subjectId: "geography",
  level: "A2",
  kind: "geography",
  defaultStatus: "included",
  assessment: {
    paperCode: "WGE03/01",
    durationMinutes: 120,
    marks: 90,
    choice: true,
    sources: "resource booklet",
    format:
      "Section A: two questions on Atmosphere and Weather Systems and Biodiversity Under Threat (10 and 25 marks) and one synoptic question that also draws on Unit 1 (15 marks). Section B: one 20-mark question, on Energy Security or Water Conflicts. Section C: one 20-mark question, on Superpower Geographies or Bridging the Development Gap. A resource booklet is provided. Calculators may be used.",
    series: SERIES,
    weighting: "60% of IA2, 30% of IAL",
    calculator: "allowed",
    assessmentObjectives: [`${AO1} (10% of IAL)`, `${AO2} (20% of IAL)`],
  },
  verification: "spec-verified",
  verificationNote: SPEC_NOTE,
  teachingNotes: [...teaching, "Refer to Unit 1 where it helps: the synoptic question links hazards, climate change, globalisation, population and urban growth to weather and biodiversity."],
  topics: [atmosphere, biodiversity],
  options: unit3Options,
  optionGroups: [
    { code: "resource", label: "Section B topic", pick: 1 },
    { code: "economic", label: "Section C topic", pick: 1 },
  ],
};

// ---------------------------------------------------------------- Unit 4

const unit4Options: OptionDef[] = [
  option("1", "Tectonic Activity and Hazards", "research", [
    topic("4.3.1", "Tectonic processes", [
      "The global distribution and causes of earthquakes, volcanic eruptions and tsunami.",
      "Plate boundaries: constructive, destructive and conservative; oceanic, continental and combined.",
      "Intra-plate earthquakes, and hotspot volcanoes above mantle plumes.",
      "Plate tectonic theory: Earth's structure, mantle convection, sea floor spreading, subduction and slab pull.",
      "Processes at each type of margin, and what sets eruption type, magnitude and focal depth (Benioff zone).",
      "P, S and L waves, ground shaking, crustal fracturing, liquefaction and landslides.",
      "Lava and pyroclastic flows, ash fall, gas, lahars and jökulhlaups. Causes and characteristics of tsunami.",
    ]),
    topic("4.3.2", "Impacts of tectonic hazards", [
      "Mercalli scale (intensity) and Moment Magnitude scale (magnitude).",
      "The VEI scale, eruption style and magma type in different settings.",
      "Tsunami size, speed and run-up height, and what influences them.",
      "Hazard and disaster defined, with different thresholds. Trends in number, deaths, people affected and losses.",
      "Hazard profiles: duration, speed of onset, areal extent and other characteristics.",
      "Contrasting events in developed and developing countries.",
      "Socio-economic factors, geographical factors and governance in vulnerability and resilience.",
    ]),
    topic("4.3.3", "Managing tectonic hazards", [
      "How far tsunami, earthquakes and eruptions can be predicted or forecast, and the technology it needs.",
      "Hazard risk mapping for earthquakes, and how forecasting differs from prediction.",
      "The hazard management cycle and Park's model, applied to named disasters.",
      "Event modification: land-use zoning, hazard-resistant design, engineered defences, and barriers to them.",
      "Vulnerability modification: monitoring, warning, evacuation, preparedness and adaptation.",
      "Loss modification: emergency aid, insurance, community action, and timing.",
      "Community, local, national and international players. Why people live in areas at risk.",
    ]),
  ]),
  option("2", "Feeding the World's People", "research", [
    topic("4.4.1", "Global food supply and insecurity", [
      "Food security (availability, access, utilisation, stability) and its distribution, with FAO data.",
      "Changes over time and their causes: harvests, food prices, political and economic shocks.",
      "Progress towards hunger targets (MDG Target 1C, 1996 World Food Summit).",
      "Chronic under-nutrition and micro-nutrient deficiency: poverty, marginal land, basic needs.",
      "Acute hunger and famine: disasters, war, forced migration.",
      "Over-nutrition and its health risks in developed and emerging economies.",
      "Hunger in Sub-Saharan Africa and South Asia, urban hunger, food deserts and food banks.",
    ]),
    topic("4.4.2", "The causes of food supply inequalities", [
      "The distribution of drylands and why food production there is difficult.",
      "Desertification: unsuitable farming, soil erosion, salinisation, rainfall trends, population pressure.",
      "Carrying capacity, land degradation and falling production.",
      "Over-production and food waste in developed countries, with effects on prices and trade.",
      "Share of income spent on food, and its effect on diet and health.",
      "Nutrition transition in emerging and developing countries.",
      "Cash crops and subsistence farming, fair trade, and trends in global food prices.",
    ]),
    topic("4.4.3", "Managing food supply and security", [
      "The Green Revolution: economic, social and environmental pros and cons.",
      "Its limited effect in Africa, and doubts about future gains.",
      "Genetically modified crops and food security.",
      "Buying and leasing land in other countries (land grabs): gains and losses for different groups.",
      "Expansion of farmland and aquaculture, and sustainability.",
      "Low-tech and high-tech irrigation in drylands.",
      "NGOs, governments, agricultural institutions and TNCs. Intermediate technology and better food storage.",
    ]),
  ]),
  option("3", "Cultural Diversity: People and Landscapes", "research", [
    topic("4.5.1", "Cultures, landscapes and values", [
      "Definitions of culture: ethnicity, beliefs and histories, and the origins of the word.",
      "How cultures produce landscapes and give meaning to physical and human features.",
      "Traditional, homogeneous landscapes compared with modern, mixed ones.",
      "Indigenous cultures marginalised and landscapes exploited, especially in the colonial era.",
      "Threats from political actions today, including genocide, and the destruction of landscapes in conflict.",
      "Protection by governments and UNESCO, based on attitudes and values.",
      "Indigenous land rights and ways of life under economic pressure, and those who defend them.",
    ]),
    topic("4.5.2", "Cultural diversity", [
      "Differences between countries, shown by census and other population data.",
      "Differences between wilderness, rural and urban places, in ethnicity, attitudes and values.",
      "Homogeneous and heterogeneous areas within cities.",
      "Isolation and connectedness as explanations.",
      "How far host societies accept other cultures, and government policy on immigration, borders and freedom.",
      "Migration and global hub cities.",
      "Tension, segregation and misunderstanding, and the players who promote harmony.",
    ]),
    topic("4.5.3", "Globalisation and culture", [
      "Global media corporations and dominant cultural values.",
      "TNCs, brands and global consumer culture, and their effect on local products and traditions.",
      "Westernisation and McDonaldisation as a threat or an opportunity.",
      "The growth of tourism and contact between cultures.",
      "Impacts of mass and small-scale tourism on traditional cultures, and ecotourism.",
      "Hybrid forms of food, fashion, music and film, and attempts to protect culture.",
      "Hyperglobalisers, sceptics and transformationalists.",
    ]),
  ]),
  option("4", "Human Health and Disease", "research", [
    topic("4.6.1", "Geography of disease and mortality", [
      "Global patterns of life expectancy and mortality.",
      "Disease burden measured in DALYs (disability-adjusted life years).",
      "Differences within countries: income, access to healthcare and other factors.",
      "Spending on healthcare and healthcare professionals around the world.",
      "Healthcare systems: free at the point of use, insurance-based, paid for.",
      "NGOs and global organisations (WHO, MSF) as providers in the developing world.",
      "Pollution and health: indoor smoke, urban and industrial air (environmental Kuznets curve), industrial incidents.",
    ]),
    topic("4.6.2", "Pollution and health risks", [
      "Disease and geographical features: water bodies (malaria), locations of vectors (Lyme disease, Chagas disease).",
      "Health risks after natural disasters (cholera).",
      "Transport and the spread of pandemics: diffusion models, swine flu, SARS.",
      "Infectious disease and poverty: healthcare, sanitation, clean water.",
      "Major epidemics (Ebola, HIV/AIDS), poverty and weak governance.",
      "The epidemiological transition model and its exceptions.",
      "Non-communicable disease, old age and rising costs in developed countries.",
    ]),
    topic("4.6.3", "Managing local and global health risks", [
      "Pharmaceutical TNCs: new drugs, cost and availability.",
      "National agencies: education and monitoring of new risks.",
      "Environmental agencies: monitoring pollution and warning people.",
      "Global programmes to eradicate disease (polio, smallpox).",
      "The WHO and global disease control.",
      "Diseases that return (TB): poverty and drug resistance.",
      "Intermediate technology, NGOs and community education.",
    ]),
  ]),
];

export const GeographyUnit4: UnitDef = {
  id: "WGE04",
  shortCode: "Unit 4",
  name: "Researching Geography",
  subjectId: "geography",
  level: "A2",
  kind: "geography",
  defaultStatus: "included",
  assessment: {
    paperCode: "WGE04/01",
    durationMinutes: 90,
    marks: 60,
    choice: true,
    format:
      "One question from a list of four, one for each option (60 marks). The answer is a report with clear sections and references: introduction, research, analysis, conclusion and evaluation. Pearson publishes pre-release material with a research focus for each option before the exam.",
    series: SERIES,
    weighting: "40% of IA2, 20% of IAL",
    assessmentObjectives: [`${AO1} (5.3% of IAL)`, `${AO2} (8% of IAL)`, `${AO3} (6.7% of IAL)`],
  },
  verification: "spec-verified",
  verificationNote: `${SPEC_NOTE} Compared with Pearson's generic mark scheme for this unit.`,
  teachingNotes: [
    ...teaching,
    "Research located examples in depth from developed, emerging and developing countries, and keep a note of each source.",
    "Practise the report: introduction 5 marks, research 15, analysis 20, conclusion and evaluation 15, written communication 5.",
  ],
  topics: [],
  options: unit4Options,
  optionGroups: [{ code: "research", label: "Option", pick: 1 }],
};

export const geography: SubjectDef = { ...config, units: [GeographyUnit1, GeographyUnit2, GeographyUnit3, GeographyUnit4] };
