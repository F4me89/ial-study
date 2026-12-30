import { physics as config } from "../subjects/physics";
import type { SubtopicDef, SubjectDef, TopicDef, UnitDef } from "./types";

// Pearson Edexcel International Advanced Level in Physics (YPH11), International Advanced Subsidiary
// XPH11. Specification Issue 3, first teaching September 2018, with the prefixes addendum of October
// 2025. A topic has the number of its section in the specification. Each specification point is a
// subtopic, paraphrased, and its last number is the point's own number: 1.4.27 is point 27, in
// section 1.4. Points run from 1 to 171 through the units.

const physicsTeaching = [
  "Mark schemes are points-based: each separate, correct idea earns a mark.",
  "Calculations: state the equation, substitute with units, keep full values on the calculator, and give the answer with its unit. A missing unit usually loses the last mark.",
  "'Show that' questions need every step and an answer with one more significant figure than the value given.",
  "Use g = 9.81 N kg⁻¹. Using 10 loses a mark.",
  "The formulae are supplied in the paper. Know what each symbol means and when each formula applies.",
  "Prefixes to recall: giga, mega, kilo, centi, milli, micro and nano.",
  "Explanations: name the principle, then link cause and effect step by step.",
];

const practicalTeaching = [
  "Questions test planning, measurements, data handling and evaluation, with familiar and unfamiliar experiments.",
  "Name each instrument with a suitable range and resolution: vernier calipers read to 0.1 mm and a micrometer to 0.01 mm.",
  "Uncertainty in a single reading is half the resolution. In repeated readings it is half the range.",
  "Graphs: sensible scales, labelled axes with units, points plotted to half a square, a line of best fit, and a gradient from a large triangle.",
  "Suggest changes that deal with the actual source of uncertainty.",
];

/** A specification point: its number in the specification, and the section it is in. */
const sp = (section: string) => (point: number, title: string, points: string[], formulas?: string[]): SubtopicDef => ({ code: `${section}.${point}`, title, points, ...(formulas ? { formulas } : {}) });

// ---------------------------------------------------------------- core practicals

const CP: Record<number, { title: string; point: string }> = {
  1: { title: "Acceleration of a freely falling object", point: "Determine the acceleration of a freely falling object." },
  2: { title: "Viscosity of a liquid", point: "Use a falling-ball method to determine the viscosity of a liquid." },
  3: { title: "The Young modulus", point: "Determine the Young modulus of a material." },
  4: { title: "Speed of sound in air", point: "Determine the speed of sound in air with a 2-beam oscilloscope, signal generator, speaker and microphone." },
  5: { title: "Frequency of a vibrating string", point: "Investigate how length, tension and mass per unit length affect the frequency of a vibrating string or wire." },
  6: { title: "Wavelength with a diffraction grating", point: "Determine the wavelength of light from a laser or other source with a diffraction grating." },
  7: { title: "Electrical resistivity", point: "Determine the electrical resistivity of a material." },
  8: { title: "E.m.f. and internal resistance", point: "Determine the e.m.f. and internal resistance of an electrical cell." },
  9: { title: "Force and change of momentum", point: "Investigate the relationship between the force on an object and its change of momentum." },
  10: { title: "Collisions between small spheres", point: "Use ICT to analyse collisions between small spheres, for example ball bearings on a table top." },
  11: { title: "Charge and discharge of a capacitor", point: "Use an oscilloscope or data logger to display and analyse the p.d. across a capacitor as it charges and discharges through a resistor." },
  12: { title: "Calibrating a thermistor", point: "Calibrate a thermistor in a potential divider circuit as a thermostat." },
  13: { title: "Specific latent heat", point: "Determine the specific latent heat of a phase change." },
  14: { title: "Pressure and volume of a gas", point: "Investigate the relationship between the pressure and volume of a gas at fixed temperature." },
  15: { title: "Absorption of gamma radiation", point: "Investigate the absorption of gamma radiation by lead." },
  16: { title: "Unknown mass from resonance", point: "Determine an unknown mass from the resonant frequencies of the oscillation of known masses." },
};

const cp = (section: string, point: number, n: number): SubtopicDef => ({ code: `${section}.${point}`, title: `Core practical ${n}: ${CP[n].title}`, points: [CP[n].point] });

/** The core practicals as topics of a practical skills unit. */
const cpTopic = (from: number, to: number): TopicDef => ({
  code: "CP",
  title: "Core practicals",
  subtopics: Array.from({ length: to - from + 1 }, (_, i) => from + i).map((n) => ({ code: `CP.${n}`, title: `Core practical ${n}: ${CP[n].title}`, points: [CP[n].point] })),
});

// ---------------------------------------------------------------- Unit 1

const p13 = sp("1.3");
const mechanics: TopicDef = {
  code: "1.3",
  title: "Mechanics",
  summary: "Specification points 1 to 22: motion in a straight line, forces, momentum, moments, energy and power.",
  subtopics: [
    p13(1, "Equations of motion", ["Use the equations for uniformly accelerated motion in one dimension."], ["s = \\frac{(u + v)t}{2}", "v = u + at", "s = ut + \\tfrac{1}{2}at^2", "v^2 = u^2 + 2as"]),
    p13(2, "Motion graphs", ["Draw and interpret displacement-time, velocity-time and acceleration-time graphs."]),
    p13(3, "Slopes and areas of motion graphs", ["Know what the slopes and areas of motion graphs give, including when the acceleration is not uniform, and use them."]),
    p13(4, "Scalars and vectors", ["Know the difference, with examples of each, and recognise vector notation."]),
    p13(5, "Resolving vectors", ["Resolve a vector into two components at right angles, by drawing and by calculation."]),
    p13(6, "Adding vectors", ["Find the resultant of two coplanar vectors at any angle by drawing, and at right angles by calculation."]),
    p13(7, "Projectiles", ["Use the independence of the vertical and horizontal motion of a projectile moving freely under gravity."]),
    p13(8, "Free-body force diagrams", ["Draw and interpret them for a particle and for an extended rigid body, with the idea of centre of gravity."]),
    p13(9, "Newton's first and second laws", ["Use ΣF = ma where the mass is constant, including a = 0 for objects at rest or at constant velocity.", "Use the term terminal velocity."], ["\\Sigma F = ma"]),
    p13(10, "Weight and gravitational field strength", ["Use the equations for gravitational field strength and weight."], ["g = \\frac{F}{m}", "W = mg"]),
    cp("1.3", 11, 1),
    p13(12, "Newton's third law", ["Know the law and the properties of a pair of forces in an interaction between two bodies."]),
    p13(13, "Momentum", ["Momentum is mass times velocity."], ["p = mv"]),
    p13(14, "Conservation of momentum", ["Know the principle, relate it to Newton's laws, and apply it in one dimension."]),
    p13(15, "Moments", ["Use the moment of a force, with the perpendicular distance from the line of action to the axis of rotation."], ["\\text{moment} = Fx"]),
    p13(16, "Principle of moments", ["Use the centre of gravity of an extended body and apply the principle of moments to a body in equilibrium."]),
    p13(17, "Work", ["Use the equation for work, including when the force is not along the line of motion."], ["\\Delta W = F\\Delta s"]),
    p13(18, "Kinetic energy", ["Use the equation for the kinetic energy of a body."], ["E_k = \\tfrac{1}{2}mv^2"]),
    p13(19, "Gravitational potential energy", ["Use the equation for the difference in gravitational potential energy near the Earth's surface."], ["\\Delta E_{grav} = mg\\Delta h"]),
    p13(20, "Conservation of energy", ["Apply the principle, with work done, gravitational potential energy and kinetic energy."]),
    p13(21, "Power", ["Use the equations that relate power, time, and energy transferred or work done."], ["P = \\frac{E}{t}", "P = \\frac{W}{t}"]),
    p13(22, "Efficiency", ["Use the efficiency equations for energy and for power."], ["\\text{efficiency} = \\frac{\\text{useful energy output}}{\\text{total energy input}}", "\\text{efficiency} = \\frac{\\text{useful power output}}{\\text{total power input}}"]),
  ],
};

const p14 = sp("1.4");
const materials: TopicDef = {
  code: "1.4",
  title: "Materials",
  summary: "Specification points 23 to 32: density, fluids, Hooke's law, the Young modulus and elastic strain energy.",
  subtopics: [
    p14(23, "Density", ["Use the equation for density."], ["\\rho = \\frac{m}{V}"]),
    p14(24, "Upthrust", ["Upthrust equals the weight of fluid displaced."]),
    p14(25, "Viscous drag and Stokes' law", ["Use the equation for viscous drag.", "It applies only to small spheres at low speeds with laminar flow. Viscosity depends on temperature."], ["F = 6\\pi\\eta rv"]),
    cp("1.4", 26, 2),
    p14(27, "Hooke's law", ["Use the equation, where k is the stiffness of the object."], ["\\Delta F = k\\Delta x"]),
    p14(28, "Stress, strain and the Young modulus", ["Use the relationships for tensile and compressive stress and strain."], ["\\text{stress} = \\frac{\\text{force}}{\\text{cross-sectional area}}", "\\text{strain} = \\frac{\\text{change in length}}{\\text{original length}}", "\\text{Young modulus} = \\frac{\\text{stress}}{\\text{strain}}"]),
    p14(29, "Force-extension graphs", ["Draw and interpret force-extension and force-compression graphs.", "Apply the terms limit of proportionality, elastic limit, yield point, elastic deformation and plastic deformation."]),
    p14(30, "Stress-strain graphs", ["Draw and interpret tensile and compressive stress-strain graphs. Understand breaking stress."]),
    cp("1.4", 31, 3),
    p14(32, "Elastic strain energy", ["Calculate it from the equation and from the area under a force-extension graph, linear or not."], ["\\Delta E_{el} = \\tfrac{1}{2}F\\Delta x"]),
  ],
};

export const Physics1: UnitDef = {
  id: "WPH11",
  shortCode: "Unit 1",
  name: "Mechanics and materials",
  subjectId: "physics",
  level: "AS",
  kind: "physics",
  defaultStatus: "included",
  assessment: {
    paperCode: "WPH11/01",
    durationMinutes: 90,
    marks: 80,
    format: "Written paper. All questions compulsory: multiple-choice, short open, open-response, calculation and extended-writing questions. At least 32 marks target mathematics.",
    series: ["January", "June", "October"],
    weighting: "40% of IAS, 20% of IAL",
    calculator: "allowed",
  },
  verification: "spec-verified",
  verificationNote: "Compared with the Pearson Edexcel IAL Physics specification, Issue 3, points 1 to 32.",
  teachingNotes: physicsTeaching,
  topics: [mechanics, materials],
};

// ---------------------------------------------------------------- Unit 2

const p23 = sp("2.3");
const waves: TopicDef = {
  code: "2.3",
  title: "Waves and particle nature of light",
  summary: "Specification points 33 to 63: wave properties, standing waves, refraction, polarisation, diffraction, and photons.",
  subtopics: [
    p23(33, "Wave terms", ["Amplitude, frequency, period, speed and wavelength."]),
    p23(34, "The wave equation", ["Use the wave equation."], ["v = f\\lambda"]),
    p23(35, "Longitudinal waves", ["Describe them with pressure variation and the displacement of molecules."]),
    p23(36, "Transverse waves", ["Describe them."]),
    p23(37, "Graphs of waves", ["Draw and interpret graphs of transverse and longitudinal waves, including standing waves."]),
    cp("2.3", 38, 4),
    p23(39, "Interference terms", ["Wavefront, coherence, path difference, superposition, interference and phase."]),
    p23(40, "Phase difference and path difference", ["Use the relationship between them."]),
    p23(41, "Standing waves", ["What a standing (stationary) wave is, how it forms, and how to identify nodes and antinodes."]),
    p23(42, "Speed of a wave on a string", ["Use the equation for a transverse wave on a string."], ["v = \\sqrt{\\frac{T}{\\mu}}"]),
    cp("2.3", 43, 5),
    p23(44, "Intensity of radiation", ["Use the equation for intensity."], ["I = \\frac{P}{A}"]),
    p23(45, "Refraction and refractive index", ["Use Snell's law at an interface, and the definition of refractive index."], ["n_1\\sin\\theta_1 = n_2\\sin\\theta_2", "n = \\frac{c}{v}"]),
    p23(46, "Critical angle", ["Calculate the critical angle."], ["\\sin C = \\frac{1}{n}"]),
    p23(47, "Total internal reflection", ["Predict whether it occurs at an interface."]),
    p23(48, "Measuring refractive index", ["How to measure the refractive index of a solid material."]),
    p23(49, "Plane polarisation", ["What plane polarisation means."]),
    p23(50, "Diffraction and Huygens' construction", ["What diffraction is, and using Huygens' construction to explain what happens at a slit or an obstacle."]),
    p23(51, "The diffraction grating", ["Use the grating equation."], ["n\\lambda = d\\sin\\theta"]),
    cp("2.3", 52, 6),
    p23(53, "Electron diffraction", ["Diffraction experiments are evidence for the wave nature of electrons."]),
    p23(54, "The de Broglie equation", ["Use it."], ["\\lambda = \\frac{h}{p}"]),
    p23(55, "Waves at an interface", ["Waves can be transmitted and reflected at an interface between media."]),
    p23(56, "Pulse-echo technique", ["How it gives the position of an object, and how wavelength and pulse duration limit the information."]),
    p23(57, "Wave and photon models", ["Electromagnetic radiation described by a wave model and a photon model, and how the models developed."]),
    p23(58, "Photon energy", ["Use the equation that relates photon energy to frequency."], ["E = hf"]),
    p23(59, "Photoelectron emission", ["The absorption of a photon can release a photoelectron."]),
    p23(60, "Threshold frequency and work function", ["Understand the terms and use the photoelectric equation."], ["hf = \\phi + \\tfrac{1}{2}mv^2_{max}"]),
    p23(61, "The electronvolt", ["Use the electronvolt for small energies."]),
    p23(62, "Evidence from the photoelectric effect", ["Why it is evidence for the particle nature of electromagnetic radiation."]),
    p23(63, "Atomic line spectra", ["Spectra in terms of transitions between discrete energy levels, with calculations of the frequency emitted or absorbed."]),
  ],
};

const p24 = sp("2.4");
const circuits: TopicDef = {
  code: "2.4",
  title: "Electric circuits",
  summary: "Specification points 64 to 80: current, potential difference, resistance, resistivity, potential dividers and internal resistance.",
  subtopics: [
    p24(64, "Current", ["Current is the rate of flow of charged particles."], ["I = \\frac{\\Delta Q}{\\Delta t}"]),
    p24(65, "Potential difference", ["Use the equation that links potential difference, work and charge."], ["V = \\frac{W}{Q}"]),
    p24(66, "Resistance and Ohm's law", ["Resistance is defined by R = V/I. Ohm's law is the special case where I is proportional to V at constant temperature."], ["R = \\frac{V}{I}"]),
    p24(67, "Current and p.d. in circuits", ["The distribution of current follows from conservation of charge, and of potential difference from conservation of energy."]),
    p24(68, "Resistors in series and parallel", ["Derive the equations from conservation of charge and energy, and use them."], ["R = R_1 + R_2 + R_3", "\\frac{1}{R} = \\frac{1}{R_1} + \\frac{1}{R_2} + \\frac{1}{R_3}"]),
    p24(69, "Electrical power and energy", ["Use the equations for power and work, and derive related ones."], ["P = VI", "W = VIt", "P = I^2R", "P = \\frac{V^2}{R}"]),
    p24(70, "Current-potential difference graphs", ["Sketch, recognise and interpret them for ohmic conductors, filament bulbs, thermistors and diodes."]),
    p24(71, "Resistivity", ["Use the resistivity equation."], ["R = \\frac{\\rho l}{A}"]),
    cp("2.4", 72, 7),
    p24(73, "Charge carriers", ["Use the equation to explain the large range of resistivities of materials."], ["I = nqvA"]),
    p24(74, "Potential along a wire", ["How the potential changes with distance along a uniform current-carrying wire."]),
    p24(75, "Potential dividers", ["The principles, and calculating potential differences and resistances."]),
    p24(76, "Potential dividers with a variable resistance", ["Analyse circuits with thermistors and light-dependent resistors (LDRs)."]),
    p24(77, "E.m.f. and internal resistance", ["Definition of e.m.f., what internal resistance is, and the difference between e.m.f. and terminal potential difference."], ["\\varepsilon = I(R + r)"]),
    cp("2.4", 78, 8),
    p24(79, "Resistance and temperature", ["Model the change with lattice vibrations and the number of conduction electrons, for metals and negative temperature coefficient thermistors."]),
    p24(80, "Resistance and illumination", ["Model the change with the number of conduction electrons, for LDRs."]),
  ],
};

export const Physics2: UnitDef = {
  id: "WPH12",
  shortCode: "Unit 2",
  name: "Waves and electricity",
  subjectId: "physics",
  level: "AS",
  kind: "physics",
  defaultStatus: "included",
  assessment: {
    paperCode: "WPH12/01",
    durationMinutes: 90,
    marks: 80,
    format: "Written paper. All questions compulsory: multiple-choice, short open, open-response, calculation and extended-writing questions. At least 32 marks target mathematics.",
    series: ["January", "June", "October"],
    weighting: "40% of IAS, 20% of IAL",
    calculator: "allowed",
  },
  verification: "spec-verified",
  verificationNote: "Compared with the Pearson Edexcel IAL Physics specification, Issue 3, points 33 to 80.",
  teachingNotes: physicsTeaching,
  topics: [waves, circuits],
};

// ---------------------------------------------------------------- Unit 3

const planning: SubtopicDef = {
  code: "P.1",
  title: "Planning",
  points: [
    "Identify the apparatus, with the range and resolution of the instruments, and check calibration, for example that a meter reads zero.",
    "Describe how to measure each variable with the best instrument and technique, and how to control the others.",
    "Say whether repeat readings are appropriate, deal with health and safety, and explain how the data will be used.",
  ],
};

const implementation: SubtopicDef = {
  code: "P.2",
  title: "Implementation and measurements",
  points: [
    "Comment on the number and range of readings and on significant figures.",
    "Identify and check a reading that does not fit with the others.",
    "Say how the experiment could be improved, possibly with additional apparatus.",
  ],
};

export const Physics3: UnitDef = {
  id: "WPH13",
  shortCode: "Unit 3",
  name: "Practical skills in physics I",
  subjectId: "physics",
  level: "AS",
  kind: "practical",
  defaultStatus: "included",
  assessment: {
    paperCode: "WPH13/01",
    durationMinutes: 80,
    marks: 50,
    format: "Written paper on practical skills. All questions compulsory: short open, open-response, calculation and extended-writing questions, in familiar and unfamiliar situations. At least 20 marks target mathematics.",
    series: ["January", "June", "October"],
    weighting: "20% of IAS, 10% of IAL",
    calculator: "allowed",
  },
  assumes: ["WPH11", "WPH12"],
  verification: "spec-verified",
  verificationNote: "Compared with the Pearson Edexcel IAL Physics specification, Issue 3, sections 3.3 to 3.5. Core practicals 1 to 8 come from Units 1 and 2.",
  teachingNotes: [...practicalTeaching, "Percentage uncertainties are not combined in this unit."],
  topics: [
    {
      code: "P",
      title: "Practical skills",
      subtopics: [
        { ...planning, points: [...planning.points, "Identify sources of uncertainty and systematic error and how to reduce them. Comment on the implications and context of the physics."] },
        implementation,
        {
          code: "P.3",
          title: "Processing results",
          points: [
            "Calculate with the correct significant figures and units, and plot graphs with a suitable scale.",
            "Find a relationship or a constant from a graph, with a gradient from a large triangle.",
            "Find percentage uncertainty from half the resolution for a single reading and from half the range for multiple readings.",
            "Suggest realistic changes that reduce errors or improve the experiment.",
          ],
          formulas: ["\\%\\ \\text{uncertainty} = \\frac{\\text{uncertainty}}{\\text{measurement}} \\times 100\\%"],
        },
      ],
    },
    cpTopic(1, 8),
  ],
};

// ---------------------------------------------------------------- Unit 4

const p43 = sp("4.3");
const furtherMechanics: TopicDef = {
  code: "4.3",
  title: "Further mechanics",
  summary: "Specification points 81 to 91: impulse, momentum in two dimensions and circular motion.",
  subtopics: [
    p43(81, "Impulse", ["Use the impulse equation, which is Newton's second law of motion."], ["F\\Delta t = \\Delta p"]),
    cp("4.3", 82, 9),
    p43(83, "Momentum in two dimensions", ["Apply conservation of linear momentum in two dimensions."]),
    cp("4.3", 84, 10),
    p43(85, "Elastic and inelastic collisions", ["Decide whether a collision is elastic or inelastic."]),
    p43(86, "Kinetic energy and momentum", ["Derive and use the equation for a non-relativistic particle."], ["E_k = \\frac{p^2}{2m}"]),
    p43(87, "Radians", ["Express angular displacement in radians and degrees, and convert between them."]),
    p43(88, "Angular velocity", ["Understand it and use its equations."], ["v = \\omega r", "T = \\frac{2\\pi}{\\omega}"]),
    p43(89, "Centripetal acceleration", ["Derive the equations with vector diagrams and use them."], ["a = \\frac{v^2}{r} = r\\omega^2"]),
    p43(90, "Centripetal force", ["A resultant force is needed to produce and maintain circular motion."]),
    p43(91, "Centripetal force equations", ["Use them."], ["F = ma = \\frac{mv^2}{r} = mr\\omega^2"]),
  ],
};

const p44 = sp("4.4");
const fields: TopicDef = {
  code: "4.4",
  title: "Electric and magnetic fields",
  summary: "Specification points 92 to 110: Coulomb's law, capacitors, magnetic flux density and electromagnetic induction.",
  subtopics: [
    p44(92, "What an electric field is", ["A region where a charged particle experiences a force."]),
    p44(93, "Electric field strength", ["Definition and use."], ["E = \\frac{F}{Q}"]),
    p44(94, "Coulomb's law", ["Use the equation for the force between two charges."], ["F = \\frac{Q_1Q_2}{4\\pi\\varepsilon_0 r^2}"]),
    p44(95, "Field of a point charge", ["Use the equation."], ["E = \\frac{Q}{4\\pi\\varepsilon_0 r^2}"]),
    p44(96, "Electric field and potential", ["The relation between electric field and electric potential."]),
    p44(97, "Field between parallel plates", ["Use the equation."], ["E = \\frac{V}{d}"]),
    p44(98, "Potential in a radial field", ["Use the equation."], ["V = \\frac{Q}{4\\pi\\varepsilon_0 r}"]),
    p44(99, "Field lines and equipotentials", ["Draw and interpret them for radial and uniform electric fields."]),
    p44(100, "Capacitance", ["Definition and use."], ["C = \\frac{Q}{V}"]),
    p44(101, "Energy stored by a capacitor", ["Use the equation, derive it from the area under a graph of potential difference against charge, and derive and use related equations."], ["W = \\tfrac{1}{2}QV", "W = \\tfrac{1}{2}CV^2", "W = \\tfrac{1}{2}\\frac{Q^2}{C}"]),
    p44(102, "Charge and discharge curves", ["Draw and interpret them for resistor-capacitor circuits, with the significance of the time constant RC."]),
    cp("4.4", 103, 11),
    p44(104, "Exponential discharge", ["Use the equation for charge, and derive and use those for current and potential difference, with their logarithmic forms."], ["Q = Q_0e^{-t/RC}", "I = I_0e^{-t/RC}", "V = V_0e^{-t/RC}", "\\ln Q = \\ln Q_0 - \\frac{t}{RC}"]),
    p44(105, "Flux density, flux and flux linkage", ["Understand and use the terms magnetic flux density B, flux φ and flux linkage Nφ."]),
    p44(106, "Force on a moving charge", ["Use the equation and Fleming's left-hand rule for charged particles in a magnetic field."], ["F = Bqv\\sin\\theta"]),
    p44(107, "Force on a current-carrying conductor", ["Use the equation and Fleming's left-hand rule."], ["F = BIl\\sin\\theta"]),
    p44(108, "Induced e.m.f. from a moving magnet", ["The factors that affect the e.m.f. induced when a coil and a permanent magnet move relative to each other."]),
    p44(109, "Induced e.m.f. from a changing current", ["The factors that affect the e.m.f. induced in a coil when the current in a linked coil changes."]),
    p44(110, "Faraday's and Lenz's laws", ["Find the size of an induced e.m.f. and use the equation that combines the two laws."], ["\\varepsilon = -\\frac{d(N\\phi)}{dt}"]),
  ],
};

const p45 = sp("4.5");
const particles: TopicDef = {
  code: "4.5",
  title: "Nuclear and particle physics",
  summary: "Specification points 111 to 124: atomic structure, particle accelerators and the standard quark-lepton model.",
  subtopics: [
    p45(111, "Nucleon number and proton number", ["What each means."]),
    p45(112, "Alpha scattering and the nuclear atom", ["Large-angle alpha scattering is evidence for a nuclear model of the atom, and how ideas about the atom changed."]),
    p45(113, "Thermionic emission", ["Electrons are released by thermionic emission and accelerated by electric and magnetic fields."]),
    p45(114, "Accelerators and detectors", ["The role of electric and magnetic fields in the linac and cyclotron, and in detectors (ionisation and deflection only)."]),
    p45(115, "Radius of a charged particle's path", ["Derive and use the equation for a charged particle in a magnetic field."], ["r = \\frac{p}{BQ}"]),
    p45(116, "Particle interactions and tracks", ["Apply conservation of charge, energy and momentum to interactions, and interpret particle tracks."]),
    p45(117, "Why high energies are needed", ["Why high energies are required to investigate the structure of nucleons."]),
    p45(118, "Creation and annihilation", ["Use the equation for the creation and annihilation of matter and antimatter particles."], ["\\Delta E = c^2\\Delta m"]),
    p45(119, "MeV and GeV", ["Use MeV and GeV for energy, MeV/c² and GeV/c² for mass, and convert to and from SI units."]),
    p45(120, "Relativistic lifetimes", ["When the relativistic increase in particle lifetime is significant. No relativistic equations are needed."]),
    p45(121, "The standard model", ["Baryons (three quarks), mesons (a quark and an antiquark), leptons (fundamental) and photons.", "The symmetry of the model predicted the top quark."]),
    p45(122, "Antiparticles", ["Every particle has an antiparticle. Deduce the properties of one from the other."]),
    p45(123, "Conservation laws for particles", ["Use charge, baryon number and lepton number to decide whether an interaction is possible."]),
    p45(124, "Particle equations", ["Write and interpret them from the particle symbols."]),
  ],
};

export const Physics4: UnitDef = {
  id: "WPH14",
  shortCode: "Unit 4",
  name: "Further mechanics, fields and particles",
  subjectId: "physics",
  level: "A2",
  kind: "physics",
  defaultStatus: "included",
  assessment: {
    paperCode: "WPH14/01",
    durationMinutes: 105,
    marks: 90,
    format: "Written paper. All questions compulsory: multiple-choice, short open, open-response, calculation and extended-writing questions. At least 36 marks target mathematics. Some questions may draw on Units 1 and 2.",
    series: ["January", "June", "October"],
    weighting: "20% of IAL",
    calculator: "allowed",
  },
  assumes: ["WPH11", "WPH12"],
  verification: "spec-verified",
  verificationNote: "Compared with the Pearson Edexcel IAL Physics specification, Issue 3, points 81 to 124.",
  teachingNotes: physicsTeaching,
  topics: [furtherMechanics, fields, particles],
};

// ---------------------------------------------------------------- Unit 5

const p53 = sp("5.3");
const thermodynamics: TopicDef = {
  code: "5.3",
  title: "Thermodynamics",
  summary: "Specification points 125 to 132: specific heat capacity, latent heat, internal energy and the gas equation.",
  subtopics: [
    p53(125, "Specific heat capacity and latent heat", ["Use both equations."], ["\\Delta E = mc\\Delta\\theta", "\\Delta E = L\\Delta m"]),
    cp("5.3", 126, 12),
    cp("5.3", 127, 13),
    p53(128, "Internal energy", ["The random distribution of potential and kinetic energy amongst molecules."]),
    p53(129, "Absolute zero", ["What it is, and how the average kinetic energy of molecules is related to absolute temperature."]),
    p53(130, "The ideal gas equation", ["Use the equation for an ideal gas."], ["pV = NkT"]),
    cp("5.3", 131, 14),
    p53(132, "Kinetic energy of gas molecules", ["Derive and use the equation."], ["\\tfrac{1}{2}m\\langle c^2\\rangle = \\tfrac{3}{2}kT"]),
  ],
};

const p54 = sp("5.4");
const nuclear: TopicDef = {
  code: "5.4",
  title: "Nuclear decay",
  summary: "Specification points 133 to 142: binding energy, fission and fusion, radiation and radioactive decay.",
  subtopics: [
    p54(133, "Nuclear binding energy", ["Understand it, and calculate with mass deficit and energy."], ["\\Delta E = c^2\\Delta m"]),
    p54(134, "The atomic mass unit", ["Use u for small masses and convert to and from SI units."]),
    p54(135, "Fission and fusion", ["Explain both with the curve of binding energy per nucleon."]),
    p54(136, "Conditions for fusion", ["The mechanism of fusion, and why it needs very high density and temperature."]),
    p54(137, "Background radiation", ["What it is, and taking account of it in calculations."]),
    p54(138, "Alpha, beta and gamma radiation", ["Their nature, penetration, ionising ability and range in different materials."]),
    p54(139, "Nuclear equations", ["Write and interpret them from the particle symbols."]),
    cp("5.4", 140, 15),
    p54(141, "Random and spontaneous decay", ["What the two words mean for nuclear decay."]),
    p54(142, "Half-life and decay equations", ["Find half-lives from graphs, use the decay equations, and derive and use the logarithmic forms."], ["A = \\lambda N", "\\frac{dN}{dt} = -\\lambda N", "\\lambda = \\frac{\\ln 2}{t_{1/2}}", "N = N_0e^{-\\lambda t}", "A = A_0e^{-\\lambda t}"]),
  ],
};

const p55 = sp("5.5");
const oscillations: TopicDef = {
  code: "5.5",
  title: "Oscillations",
  summary: "Specification points 143 to 153: simple harmonic motion, resonance and damping.",
  subtopics: [
    p55(143, "Condition for simple harmonic motion", ["The condition is F = −kx. Identify situations in which simple harmonic motion occurs."], ["F = -kx"]),
    p55(144, "Equations of simple harmonic motion", ["Use them for a simple harmonic oscillator."], ["a = -\\omega^2x", "x = A\\cos\\omega t", "v = -A\\omega\\sin\\omega t", "a = -A\\omega^2\\cos\\omega t", "T = \\frac{1}{f} = \\frac{2\\pi}{\\omega}", "\\omega = 2\\pi f"]),
    p55(145, "Period of a mass on a spring and of a pendulum", ["Use both equations."], ["T = 2\\pi\\sqrt{\\frac{m}{k}}", "T = 2\\pi\\sqrt{\\frac{l}{g}}"]),
    p55(146, "Displacement-time graphs", ["Draw and interpret them. The gradient at a point is the velocity."]),
    p55(147, "Velocity-time graphs", ["Draw and interpret them. The gradient at a point is the acceleration."]),
    p55(148, "Resonance", ["What resonance is."]),
    cp("5.5", 149, 16),
    p55(150, "Energy in oscillations", ["Apply conservation of energy to damped and undamped oscillating systems."]),
    p55(151, "Free and forced oscillations", ["The difference between them."]),
    p55(152, "Amplitude near the natural frequency", ["How the amplitude of a forced oscillation changes at and around the natural frequency, and how damping affects resonance."]),
    p55(153, "Reducing the amplitude", ["How damping and the plastic deformation of ductile materials reduce the amplitude."]),
  ],
};

const p56 = sp("5.6");
const cosmology: TopicDef = {
  code: "5.6",
  title: "Astrophysics and cosmology",
  summary: "Specification points 154 to 171: gravitational fields, stars, distances and the history of the universe.",
  subtopics: [
    p56(154, "What a gravitational field is", ["A region where a mass experiences a force."]),
    p56(155, "Definition of gravitational field strength", ["Definition and use."], ["g = \\frac{F}{m}"]),
    p56(156, "Newton's law of universal gravitation", ["Use the equation."], ["F = \\frac{Gm_1m_2}{r^2}"]),
    p56(157, "Gravitational field of a point mass", ["Derive and use the equation."], ["g = \\frac{Gm}{r^2}"]),
    p56(158, "Gravitational potential", ["Use the equation for a radial gravitational field."], ["V_{grav} = \\frac{-Gm}{r}"]),
    p56(159, "Electric and gravitational fields compared", ["Compare the two."]),
    p56(160, "Orbits", ["Apply Newton's laws of motion and universal gravitation to orbital motion."]),
    p56(161, "Black body radiators", ["What one is, and interpreting its radiation curves."]),
    p56(162, "The Stefan-Boltzmann law", ["Use it for black body radiators."], ["L = \\sigma AT^4"]),
    p56(163, "Wien's law", ["Use it for black body radiators."], ["\\lambda_{max}T = 2.898 \\times 10^{-3}\\ \\text{m K}"]),
    p56(164, "Luminosity and intensity", ["Use the equation, where L is luminosity and d is the distance from the source."], ["I = \\frac{L}{4\\pi d^2}"]),
    p56(165, "Trigonometric parallax", ["How it gives astronomical distances."]),
    p56(166, "Standard candles", ["How intensity from objects of known luminosity gives astronomical distances."]),
    p56(167, "The Hertzsprung-Russell diagram", ["Sketch and interpret a simple one that relates stellar luminosity to surface temperature."]),
    p56(168, "Life cycle of stars", ["Relate the Hertzsprung-Russell diagram to the life cycle of stars."]),
    p56(169, "The Doppler effect", ["How the movement of a source relative to an observer shifts the frequency."]),
    p56(170, "Redshift and Hubble's law", ["Use the equations for redshift, and v = H₀d for objects at cosmological distances."], ["z = \\frac{\\Delta\\lambda}{\\lambda} \\approx \\frac{\\Delta f}{f} \\approx \\frac{v}{c}", "v = H_0d"]),
    p56(171, "Age and fate of the universe", ["The controversy over the age and ultimate fate of the universe, linked to the value of the Hubble constant and possible dark matter."]),
  ],
};

export const Physics5: UnitDef = {
  id: "WPH15",
  shortCode: "Unit 5",
  name: "Thermodynamics, radiation, oscillations and cosmology",
  subjectId: "physics",
  level: "A2",
  kind: "physics",
  defaultStatus: "included",
  assessment: {
    paperCode: "WPH15/01",
    durationMinutes: 105,
    marks: 90,
    format: "Written paper. All questions compulsory: multiple-choice, short open, open-response, calculation and extended-writing questions. At least 36 marks target mathematics. Some questions may draw on Units 1, 2 and 4.",
    series: ["January", "June", "October"],
    weighting: "20% of IAL",
    calculator: "allowed",
  },
  assumes: ["WPH11", "WPH12", "WPH14"],
  verification: "spec-verified",
  verificationNote: "Compared with the Pearson Edexcel IAL Physics specification, Issue 3, points 125 to 171.",
  teachingNotes: physicsTeaching,
  topics: [thermodynamics, nuclear, oscillations, cosmology],
};

// ---------------------------------------------------------------- Unit 6

export const Physics6: UnitDef = {
  id: "WPH16",
  shortCode: "Unit 6",
  name: "Practical skills in physics II",
  subjectId: "physics",
  level: "A2",
  kind: "practical",
  defaultStatus: "included",
  assessment: {
    paperCode: "WPH16/01",
    durationMinutes: 80,
    marks: 50,
    format: "Written paper on practical skills. All questions compulsory: short open, open-response, calculation and extended-writing questions, in familiar and unfamiliar situations. At least 20 marks target mathematics.",
    series: ["January", "June", "October"],
    weighting: "10% of IAL",
    calculator: "allowed",
  },
  assumes: ["WPH11", "WPH12", "WPH14", "WPH15"],
  verification: "spec-verified",
  verificationNote: "Compared with the Pearson Edexcel IAL Physics specification, Issue 3, sections 6.3 to 6.5. Core practicals 9 to 16 come from Units 4 and 5.",
  teachingNotes: [...practicalTeaching, "Percentage uncertainties are combined in this unit, and graphs may be logarithmic."],
  topics: [
    {
      code: "P",
      title: "Practical skills",
      subtopics: [
        planning,
        { ...implementation, points: [...implementation.points, "Correct significant figures and units in a table of results."] },
        {
          code: "P.3",
          title: "Analysis",
          points: [
            "Calculate with the correct significant figures and units, and plot graphs, which may be logarithmic.",
            "Comment on the trend, and find a relationship or a constant from the gradient.",
            "Use the terms precision, accuracy and sensitivity correctly.",
            "Combine percentage uncertainties correctly, from half the resolution for a single reading and half the range for multiple readings.",
            "Suggest realistic changes that reduce errors or improve the experiment.",
          ],
          formulas: ["\\%\\ \\text{uncertainty} = \\frac{\\text{uncertainty}}{\\text{measurement}} \\times 100\\%"],
        },
      ],
    },
    cpTopic(9, 16),
  ],
};

export const physics: SubjectDef = { ...config, units: [Physics1, Physics2, Physics3, Physics4, Physics5, Physics6] };
