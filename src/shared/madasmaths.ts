// Links to MadAsMaths (madasmaths.com), by Dr Trifon Madas. The site lets anyone view or download
// its files for personal use, and does not allow them to be distributed from other sites. So this
// file holds addresses only. A booklet is downloaded from the MadAsMaths site to the student's own
// device when they open it, and stays there: the app contains and passes on none of them.
//
// Topics were matched by hand from the booklets' titles and a sample of their contents.

const SITE = "https://madasmaths.com/";

export interface MadBooklet {
  file: string;
  title: string;
  /** Download size in megabytes. Some booklets are large. */
  mb: number;
  /** Topics it practises, as "UNIT:topic" or "UNIT:topic.subtopic". */
  topics: string[];
}

export const MAD_BOOKLETS: MadBooklet[] = [
  { file: "basic_topics/various/indices_practice.pdf", title: "Indices: practice", mb: 2, topics: ["WMA11:1.1"] },
  { file: "basic_topics/various/indices_exam_questions.pdf", title: "Indices: exam questions", mb: 5, topics: ["WMA11:1.1"] },
  { file: "basic_topics/various/surds.pdf", title: "Surds: practice", mb: 3, topics: ["WMA11:1.2"] },
  { file: "basic_topics/various/surd_exam_questions.pdf", title: "Surds: exam questions", mb: 11, topics: ["WMA11:1.2"] },
  { file: "basic_topics/various/quadratic_sketching.pdf", title: "Sketching quadratics", mb: 2, topics: ["WMA11:1.3"] },
  { file: "basic_topics/various/quadratics_exam_questions.pdf", title: "Quadratics: exam questions", mb: 12, topics: ["WMA11:1.3", "WMA11:1.5"] },
  { file: "basic_topics/various/discriminant_practice.pdf", title: "The discriminant: practice", mb: 5, topics: ["WMA11:1.4"] },
  { file: "basic_topics/various/discriminant_exam_questions.pdf", title: "The discriminant: exam questions", mb: 7, topics: ["WMA11:1.4"] },
  { file: "basic_topics/various/equations_exam_questions_i.pdf", title: "Equations: exam questions", mb: 9, topics: ["WMA11:1.5", "WMA11:1.6"] },
  { file: "basic_topics/various/inequalities_basic_practice.pdf", title: "Inequalities: practice", mb: 2, topics: ["WMA11:1.9"] },
  { file: "basic_topics/various/inequalities_exam_questions.pdf", title: "Inequalities: exam questions", mb: 4, topics: ["WMA11:1.9"] },
  { file: "basic_topics/various/cubic_sketching.pdf", title: "Sketching cubics", mb: 2, topics: ["WMA11:1"] },
  { file: "basic_topics/various/cubics_exam_questions.pdf", title: "Cubics: exam questions", mb: 5, topics: ["WMA11:1", "WMA12:2.1"] },
  { file: "basic_topics/various/reciprocal_functions.pdf", title: "Reciprocal functions", mb: 4, topics: ["WMA11:1"] },
  { file: "basic_topics/various/line_coordinate_geometry_practice.pdf", title: "Straight lines: practice", mb: 2, topics: ["WMA11:2"] },
  { file: "basic_topics/various/line_coordinate_geometry_exam_questions.pdf", title: "Straight lines: exam questions", mb: 22, topics: ["WMA11:2"] },
  { file: "basic_topics/various/geometric_mensuration.pdf", title: "Areas, arcs and sectors", mb: 17, topics: ["WMA11:3.2"] },
  { file: "basic_topics/various/polynomials_practice_intro.pdf", title: "Polynomials: practice", mb: 2, topics: ["WMA12:2.1"] },
  { file: "basic_topics/various/polynomials_exam_questions_intro.pdf", title: "Polynomials: exam questions", mb: 8, topics: ["WMA12:2.1"] },
  { file: "basic_topics/various/circle_coordinate_geometry_exam_questions.pdf", title: "Circles: exam questions", mb: 23, topics: ["WMA12:3.1"] },
  { file: "basic_topics/various/recurrence_relations.pdf", title: "Recurrence relations", mb: 9, topics: ["WMA12:4.1", "WMA12:4.3"] },
  { file: "basic_topics/various/arithmetic_series_exam_questions.pdf", title: "Arithmetic series: exam questions", mb: 16, topics: ["WMA12:4.2"] },
  { file: "basic_topics/various/arithmetic_series_worded_questions.pdf", title: "Arithmetic series: worded questions", mb: 4, topics: ["WMA12:4.2"] },
  { file: "basic_topics/various/geometric_series.pdf", title: "Geometric series", mb: 16, topics: ["WMA12:4.4"] },
  { file: "basic_topics/various/geometric_series_worded_questions.pdf", title: "Geometric series: worded questions", mb: 3, topics: ["WMA12:4.4"] },
  { file: "basic_topics/various/series_mixed_exam_questions.pdf", title: "Series: mixed exam questions", mb: 5, topics: ["WMA12:4.2", "WMA12:4.4"] },
  { file: "basic_topics/various/binomial_expansions_practice.pdf", title: "Binomial expansion: practice", mb: 1.0, topics: ["WMA12:4.5"] },
  { file: "basic_topics/various/binomial_expansions_exam_questions.pdf", title: "Binomial expansion: exam questions", mb: 10, topics: ["WMA12:4.5"] },
  { file: "basic_topics/various/logarithms_practice.pdf", title: "Logarithms: practice", mb: 3, topics: ["WMA12:5"] },
  { file: "basic_topics/various/logarithms_exam_questions.pdf", title: "Logarithms: exam questions", mb: 16, topics: ["WMA12:5"] },
  { file: "basic_topics/various/algebraic_fractions.pdf", title: "Algebraic fractions: practice", mb: 5, topics: ["WMA13:1.1"] },
  { file: "basic_topics/various/algebraic_fractions_exam_questions.pdf", title: "Algebraic fractions: exam questions", mb: 4, topics: ["WMA13:1.1"] },
  { file: "basic_topics/various/vector_algebra_introduction.pdf", title: "Vectors: introduction", mb: 11, topics: ["WMA14:7", "WME01:2"] },
  { file: "basic_topics/calculus/differentiation_practice_i.pdf", title: "Differentiation: practice", mb: 9, topics: ["WMA11:4"] },
  { file: "basic_topics/calculus/integration_intro.pdf", title: "Integration: introduction", mb: 5, topics: ["WMA11:5"] },
  { file: "basic_topics/calculus/calculus_introduction_exam_questions.pdf", title: "Introductory calculus: exam questions", mb: 48, topics: ["WMA11:4", "WMA11:5", "WMA12:7.1", "WMA12:8.2"] },
  { file: "basic_topics/calculus/differentiation_optimization_problems.pdf", title: "Optimisation problems", mb: 10, topics: ["WMA12:7.1"] },
  { file: "basic_topics/calculus/integration_areas_intro.pdf", title: "Finding areas", mb: 11, topics: ["WMA12:8.1", "WMA12:8.2"] },
  { file: "standard_topics/trigonometry/trigonometric_graphs.pdf", title: "Trigonometric graphs", mb: 4, topics: ["WMA11:3.3"] },
  { file: "standard_topics/trigonometry/trigonometric_equations_introduction.pdf", title: "Trigonometric equations: introduction", mb: 7, topics: ["WMA12:6.2"] },
  { file: "standard_topics/trigonometry/trigonometry_introduction_exam_equations.pdf", title: "Introductory trigonometry: exam questions", mb: 8, topics: ["WMA11:3", "WMA12:6"] },
  { file: "standard_topics/trigonometry/trigonometry_minor_trig_ratios.pdf", title: "Sec, cosec and cot", mb: 3, topics: ["WMA13:2.1", "WMA13:2.2"] },
  { file: "standard_topics/trigonometry/trigonometric_inverse_functions.pdf", title: "Inverse trigonometric functions", mb: 17, topics: ["WMA13:2.1"] },
  { file: "standard_topics/trigonometry/trigonometry_pythagorean_identities.pdf", title: "Pythagorean identities", mb: 3, topics: ["WMA13:2.2"] },
  { file: "standard_topics/trigonometry/trigonometry_compound_angle_identities.pdf", title: "Compound angle identities", mb: 4, topics: ["WMA13:2.3"] },
  { file: "standard_topics/trigonometry/trigonometry_double_angle_identities.pdf", title: "Double angle identities", mb: 3, topics: ["WMA13:2.3"] },
  { file: "standard_topics/trigonometry/trigonometry_r_transformations.pdf", title: "R form", mb: 2, topics: ["WMA13:2.3"] },
  { file: "standard_topics/trigonometry/trigonometric_identities_with_solutions.pdf", title: "Proving identities, with solutions", mb: 6, topics: ["WMA13:2.2", "WMA13:2.3"] },
  { file: "standard_topics/trigonometry/trigonometric_equations.pdf", title: "Trigonometric equations", mb: 7, topics: ["WMA13:2"] },
  { file: "standard_topics/trigonometry/trigonometry_exam_questions.pdf", title: "Trigonometry: exam questions", mb: 67, topics: ["WMA13:2"] },
  { file: "standard_topics/various/transformations_of_graphs_practice.pdf", title: "Graph transformations: practice", mb: 0.2, topics: ["WMA11:1", "WMA13:1.4"] },
  { file: "standard_topics/various/transformations_of_graphs_exam_questions.pdf", title: "Graph transformations: exam questions", mb: 14, topics: ["WMA11:1", "WMA13:1.4"] },
  { file: "standard_topics/various/polynomials.pdf", title: "Polynomials: harder questions", mb: 5, topics: ["WMA12:2.1"] },
  { file: "standard_topics/various/function_practice.pdf", title: "Functions: practice", mb: 6, topics: ["WMA13:1.2"] },
  { file: "standard_topics/various/function_exam_questions.pdf", title: "Functions: exam questions", mb: 26, topics: ["WMA13:1.2"] },
  { file: "standard_topics/various/modulus_function_practice.pdf", title: "Modulus function: practice", mb: 2, topics: ["WMA13:1.3"] },
  { file: "standard_topics/various/modulus_function_exam_questions.pdf", title: "Modulus function: exam questions", mb: 13, topics: ["WMA13:1.3"] },
  { file: "standard_topics/various/exponentials_logarithms_practice.pdf", title: "Exponentials and logarithms: practice", mb: 2, topics: ["WMA13:3"] },
  { file: "standard_topics/various/exponentials_logarithms_exam_questions.pdf", title: "Exponentials and logarithms: exam questions", mb: 18, topics: ["WMA13:3", "WMA13:4.4"] },
  { file: "standard_topics/various/differentiation_practice_ii.pdf", title: "Product, quotient and chain rules: practice", mb: 0.5, topics: ["WMA13:4.1", "WMA13:4.2"] },
  { file: "standard_topics/various/differentiation_practice_ii_exam_questions.pdf", title: "Differentiation practice: exam questions", mb: 3, topics: ["WMA13:4"] },
  { file: "standard_topics/various/differentiation_ii_exam_questions.pdf", title: "Differentiation: exam questions", mb: 45, topics: ["WMA13:4"] },
  { file: "standard_topics/various/numerical_solutions_of_equations.pdf", title: "Numerical solution of equations", mb: 10, topics: ["WMA13:6", "WFM01:3"] },
  { file: "standard_topics/various/parametric_equations.pdf", title: "Parametric equations: practice", mb: 4, topics: ["WMA14:3.1", "WMA14:5.1"] },
  { file: "standard_topics/various/parametric_equations_exam_questions.pdf", title: "Parametric equations: exam questions", mb: 28, topics: ["WMA14:3.1", "WMA14:5.1"] },
  { file: "standard_topics/various/binomial_series_expansions_practice.pdf", title: "Binomial series: practice", mb: 2, topics: ["WMA14:4.1"] },
  { file: "standard_topics/various/binomial_series_expansions_exam_questions.pdf", title: "Binomial series: exam questions", mb: 14, topics: ["WMA14:4.1"] },
  { file: "standard_topics/various/implicit_differentiation.pdf", title: "Implicit differentiation: practice", mb: 2, topics: ["WMA14:5.1"] },
  { file: "standard_topics/various/implicit_equations_exam_questions.pdf", title: "Implicit equations: exam questions", mb: 14, topics: ["WMA14:5.1"] },
  { file: "standard_topics/various/related_rates_of_change.pdf", title: "Related rates of change", mb: 9, topics: ["WMA14:5.2"] },
  { file: "standard_topics/various/inequalities.pdf", title: "Rational and harder inequalities", mb: 5, topics: ["WFM02:1.1"] },
  { file: "standard_topics/integration/integration_numerical.pdf", title: "Numerical integration (trapezium rule first)", mb: 8, topics: ["WMA12:8.3"] },
  { file: "standard_topics/integration/integration_basics.pdf", title: "Standard integrals", mb: 0.2, topics: ["WMA13:5.1"] },
  { file: "standard_topics/integration/integration_by_reverse_chain_rule.pdf", title: "Reverse chain rule", mb: 0.9, topics: ["WMA13:5.2"] },
  { file: "standard_topics/integration/integration_by_trigonometric_identities.pdf", title: "Integrating with trigonometric identities", mb: 2, topics: ["WMA13:5"] },
  { file: "standard_topics/integration/integration_volume_of_revolution.pdf", title: "Volumes of revolution", mb: 11, topics: ["WMA14:6.1"] },
  { file: "standard_topics/integration/integration_by_substitution.pdf", title: "Integration by substitution", mb: 5, topics: ["WMA14:6.2"] },
  { file: "standard_topics/integration/integration_by_parts.pdf", title: "Integration by parts", mb: 2, topics: ["WMA14:6.2"] },
  { file: "standard_topics/integration/integration_partial_fractions.pdf", title: "Integrating partial fractions", mb: 3, topics: ["WMA14:6.3", "WMA14:2.1"] },
  { file: "standard_topics/integration/odes_separable_no_context.pdf", title: "Separable differential equations", mb: 16, topics: ["WMA14:6.4", "WFM02:4.1"] },
  { file: "standard_topics/integration/odes_context_modelling.pdf", title: "Differential equations in context", mb: 24, topics: ["WMA14:6.4", "WMA14:5.2"] },
  { file: "standard_topics/integration/parametric_integration_exam_questions.pdf", title: "Parametric integration: exam questions", mb: 15, topics: ["WMA14:6.5"] },
  { file: "standard_topics/integration/integration_areas.pdf", title: "Areas: harder questions", mb: 7, topics: ["WMA14:6"] },
  { file: "standard_topics/integration/integration_indefinite_mix.pdf", title: "Mixed integration", mb: 34, topics: ["WMA14:6"] },
  { file: "standard_topics/integration/integration_structured_exam_questions_part_i.pdf", title: "Integration: exam questions", mb: 50, topics: ["WMA14:6"] },
  { file: "further_topics/various/differentiation_from_first_principles.pdf", title: "Differentiation from first principles", mb: 4, topics: ["WMA11:4.1"] },
  { file: "further_topics/various/proof_general.pdf", title: "Proof", mb: 7, topics: ["WMA12:1", "WMA14:1.1"] },
  { file: "further_topics/various/complex_numbers_part_1.pdf", title: "Complex numbers, part 1: practice", mb: 7, topics: ["WFM01:1"] },
  { file: "further_topics/various/complex_numbers_part_1_exam_questions.pdf", title: "Complex numbers, part 1: exam questions", mb: 12, topics: ["WFM01:1"] },
  { file: "further_topics/various/roots_of_polynomial_equations.pdf", title: "Roots of polynomial equations (quadratics first)", mb: 8, topics: ["WFM01:2"] },
  { file: "further_topics/various/proof_by_induction.pdf", title: "Proof by induction", mb: 16, topics: ["WFM01:8.1"] },
  { file: "further_topics/various/series_summation_practice.pdf", title: "Summing series", mb: 13, topics: ["WFM01:7.1", "WFM02:2.1"] },
  { file: "further_topics/various/conic_sections.pdf", title: "Conic sections", mb: 26, topics: ["WFM01:4", "WFM03:2"] },
  { file: "further_topics/various/complex_numbers_part_2.pdf", title: "Complex numbers, part 2: practice", mb: 10, topics: ["WFM02:3"] },
  { file: "further_topics/various/complex_numbers_part_2_exam_questions.pdf", title: "Complex numbers, part 2: exam questions", mb: 30, topics: ["WFM02:3"] },
  { file: "further_topics/various/series_expansions.pdf", title: "Maclaurin and Taylor series", mb: 10, topics: ["WFM02:6"] },
  { file: "further_topics/various/polar_coordinates_practice.pdf", title: "Polar coordinates: practice", mb: 2, topics: ["WFM02:7"] },
  { file: "further_topics/various/polar_coordinates_exam_questions.pdf", title: "Polar coordinates: exam questions", mb: 12, topics: ["WFM02:7"] },
  { file: "further_topics/various/hyperbolic_functions.pdf", title: "Hyperbolic functions", mb: 14, topics: ["WFM03:1"] },
  { file: "further_topics/various/differentiation_practice_iii.pdf", title: "Differentiating hyperbolic functions", mb: 0.2, topics: ["WFM03:3"] },
  { file: "further_topics/integration/1st_order_differential_equations_practice.pdf", title: "First order equations: practice", mb: 0.6, topics: ["WFM02:4.2"] },
  { file: "further_topics/integration/1st_order_differential_equations_exam_questions.pdf", title: "First order equations: exam questions", mb: 5, topics: ["WFM02:4"] },
  { file: "further_topics/integration/1st_order_differential_equations_substitutions.pdf", title: "First order equations: substitutions", mb: 8, topics: ["WFM02:4.3"] },
  { file: "further_topics/integration/2nd_order_differential_equations_practice.pdf", title: "Second order equations: practice", mb: 1, topics: ["WFM02:5.1"] },
  { file: "further_topics/integration/2nd_order_differential_equations_exam_questions.pdf", title: "Second order equations: exam questions", mb: 6, topics: ["WFM02:5"] },
  { file: "further_topics/integration/2nd_order_differential_equations_substitutions.pdf", title: "Second order equations: substitutions", mb: 6, topics: ["WFM02:5.2"] },
  { file: "further_topics/integration/reduction_formulas.pdf", title: "Reduction formulae", mb: 7, topics: ["WFM03:4.5"] },
  { file: "further_topics/integration/arclength_surface_of_revolution.pdf", title: "Arc length and surface area", mb: 7, topics: ["WFM03:4.6"] },
  { file: "further_topics/integration/integration_structured_exam_questions_part_ii.pdf", title: "Further integration: exam questions", mb: 24, topics: ["WFM03:4"] },
  { file: "further_topics/linear_algebra/vector_practice_part_a.pdf", title: "Vectors, part A: practice", mb: 14, topics: ["WMA14:7"] },
  { file: "further_topics/linear_algebra/vector_exam_questions_part_a.pdf", title: "Vectors, part A: exam questions", mb: 30, topics: ["WMA14:7"] },
  { file: "further_topics/linear_algebra/matrices_practice.pdf", title: "Matrices: practice", mb: 11, topics: ["WFM01:5", "WFM01:6", "WFM03:6"] },
  { file: "further_topics/linear_algebra/matrices_exam_questions_part_a.pdf", title: "Matrices, part 1: exam questions", mb: 7, topics: ["WFM01:5", "WFM01:6"] },
  { file: "further_topics/linear_algebra/matrices_exam_questions_part_b.pdf", title: "Matrices, part 2: exam questions", mb: 19, topics: ["WFM03:6"] },
  { file: "further_topics/linear_algebra/vectors_practice_part_b.pdf", title: "Vectors, part B: practice", mb: 5, topics: ["WFM03:5"] },
  { file: "further_topics/linear_algebra/vectors_exam_questions_part_b.pdf", title: "Vectors, part B: exam questions", mb: 14, topics: ["WFM03:5"] },
  { file: "mechanics/m1_resultants.pdf", title: "Resultant forces", mb: 1, topics: ["WME01:2.1", "WME01:5.1"] },
  { file: "mechanics/m1_vectors_applications.pdf", title: "Vectors in mechanics", mb: 7, topics: ["WME01:2"] },
  { file: "mechanics/m1_kinematics.pdf", title: "Constant acceleration", mb: 8, topics: ["WME01:3.1"] },
  { file: "mechanics/m1_kinematic_graphs.pdf", title: "Motion graphs", mb: 7, topics: ["WME01:3.1"] },
  { file: "mechanics/m1_dynamics.pdf", title: "Dynamics", mb: 4, topics: ["WME01:4.1", "WME01:4.4"] },
  { file: "mechanics/m1_connected_particles.pdf", title: "Connected particles", mb: 6, topics: ["WME01:4.2"] },
  { file: "mechanics/m1_collisions.pdf", title: "Collisions and momentum", mb: 5, topics: ["WME01:4.3"] },
  { file: "mechanics/m1_equilibrium.pdf", title: "Equilibrium", mb: 6, topics: ["WME01:5"] },
  { file: "mechanics/m1_m2_moments.pdf", title: "Moments", mb: 3, topics: ["WME01:6.1", "WME02:5.1"] },
  { file: "mechanics/m1_m2_projectiles.pdf", title: "Projectiles", mb: 11, topics: ["WME02:1.1", "WME02:1.2"] },
  { file: "mechanics/m1_m2_kinematics_using_calculus.pdf", title: "Kinematics with calculus", mb: 6, topics: ["WME02:1.3", "WME02:1.4"] },
  { file: "mechanics/m2_centre_of_mass.pdf", title: "Centre of mass", mb: 5, topics: ["WME02:2"] },
  { file: "mechanics/m2_work_and_energy.pdf", title: "Work and energy", mb: 3, topics: ["WME02:3.1"] },
  { file: "mechanics/m2_power.pdf", title: "Power", mb: 3, topics: ["WME02:3.1"] },
  { file: "mechanics/m2_m3_impulse.pdf", title: "Impulse", mb: 2, topics: ["WME02:4.1"] },
  { file: "mechanics/m2_collisions.pdf", title: "Collisions and restitution", mb: 4, topics: ["WME02:4.2", "WME02:4.3"] },
  { file: "mechanics/m2_equilibrium_of_rigid_bodies.pdf", title: "Equilibrium of rigid bodies", mb: 7, topics: ["WME02:5.2"] },
  { file: "statistics/data_analysis.pdf", title: "Data analysis: practice", mb: 11, topics: ["WST01:2"] },
  { file: "statistics/data_analysis_exam_questions.pdf", title: "Data analysis: exam questions", mb: 9, topics: ["WST01:2"] },
  { file: "statistics/probability.pdf", title: "Probability", mb: 19, topics: ["WST01:3"] },
  { file: "statistics/correlation_and_regression.pdf", title: "Correlation and regression", mb: 10, topics: ["WST01:4"] },
  { file: "statistics/discrete_random_variables.pdf", title: "Discrete random variables", mb: 8, topics: ["WST01:5"] },
  { file: "statistics/normal_distribution_calculations.pdf", title: "Normal distribution", mb: 13, topics: ["WST01:6.1"] },
  { file: "statistics/binomial_distribution.pdf", title: "Binomial distribution", mb: 8, topics: ["WST02:1"] },
  { file: "statistics/poisson_distribution.pdf", title: "Poisson distribution", mb: 5, topics: ["WST02:1"] },
  { file: "statistics/distributional_approximations.pdf", title: "Approximating distributions", mb: 5, topics: ["WST02:1.3", "WST02:3.2"] },
  { file: "statistics/probability_density_functions.pdf", title: "Probability density functions", mb: 10, topics: ["WST02:2"] },
  { file: "statistics/rectangular_distribution.pdf", title: "Continuous uniform distribution", mb: 2, topics: ["WST02:3.1"] },
  { file: "statistics/probability_sampling_distributions.pdf", title: "Sampling distributions", mb: 0.8, topics: ["WST02:4.2"] },
  { file: "statistics/hypothesis_testing_introduction.pdf", title: "Hypothesis testing: introduction", mb: 9, topics: ["WST02:4"] },
];

export interface MadPaperSet {
  name: string;
  page: string;
  /** How the set compares with the unit. */
  note: string;
}

const set = (code: string) => `archive_iygb_practice_papers_${code}_practice_papers.html`;
const MIXED = "Mechanics and statistics together, for the UK A level. Pick the questions that fit your unit.";

/** The closest IYGB practice papers for each unit. They follow older or UK specifications. */
export const MAD_PAPERS: Record<string, MadPaperSet[]> = {
  WMA11: [
    { name: "C1 papers", page: set("c1"), note: "Closest match. No trigonometry or radians, and arithmetic series is in your P2." },
    { name: "MP1 papers", page: set("mp1"), note: "Roughly P1 and P2 together." },
  ],
  WMA12: [
    { name: "C2 papers", page: set("c2"), note: "Closest match. Also includes the sine rule and radians from P1." },
    { name: "MP1 papers", page: set("mp1"), note: "Roughly P1 and P2 together." },
  ],
  WMA13: [
    { name: "C3 papers", page: set("c3"), note: "Closest match." },
    { name: "MP2 papers", page: set("mp2"), note: "Roughly P3 and P4 together." },
  ],
  WMA14: [
    { name: "C4 papers", page: set("c4"), note: "Closest match." },
    { name: "MP2 papers", page: set("mp2"), note: "Roughly P3 and P4 together." },
  ],
  WST01: [{ name: "MMS papers", page: set("mms"), note: MIXED }],
  WME01: [{ name: "MMS papers", page: set("mms"), note: MIXED }],
  WST02: [{ name: "FS1 papers", page: set("fs1"), note: "Good for Poisson and binomial questions. Skip chi-squared tests and probability generating functions." }],
  WME02: [{ name: "FM1 papers", page: set("fm1"), note: "Good for energy, impulse and collisions. Skip elastic strings and springs." }],
  WFM01: [{ name: "FP1 papers", page: set("fp1"), note: "Good for complex numbers, matrices, series and induction. Also includes some vectors and volumes." }],
  WFM02: [
    { name: "FP2 papers", page: set("fp2"), note: "Good for polar coordinates and differential equations. Some questions are from other units." },
    { name: "FP3 papers", page: set("fp3"), note: "Good for inequalities and Taylor series. Some questions are from other units." },
  ],
  WFM03: [
    { name: "FP3 papers", page: set("fp3"), note: "Good for vectors and conics. Some questions are from other units." },
    { name: "FP4 papers", page: set("fp4"), note: "Good for eigenvalues and eigenvectors. Skip groups and recurrence relations." },
  ],
};

export const madBookletUrl = (b: MadBooklet) => `${SITE}archive/maths_booklets/${b.file}`;
export const madPageUrl = (page: string) => SITE + page;

/** Booklets for a topic page: its own, its subtopics', and those that cover the whole parent topic. */
export function madBooklets(unitId: string, topicCode: string): MadBooklet[] {
  const here = `${unitId}:${topicCode}`;
  return MAD_BOOKLETS.filter((b) => b.topics.some((t) => t === here || t.startsWith(`${here}.`) || here.startsWith(`${t}.`)));
}

/** The booklet's short name, used in the app's own addresses: "integration_by_parts". */
export const madBookletName = (b: Pick<MadBooklet, "file">) => b.file.slice(b.file.lastIndexOf("/") + 1).replace(/\.pdf$/, "");

export const madBookletNamed = (name: string): MadBooklet | undefined => MAD_BOOKLETS.find((b) => madBookletName(b) === name);

export const madBookletFor = (file: string): MadBooklet | undefined => MAD_BOOKLETS.find((b) => b.file === file);

/**
 * The topic a booklet's questions count towards: the one the student opened it from when the
 * booklet practises it, otherwise the first it is listed under.
 */
export function madBookletTopic(b: MadBooklet, openedFrom?: string | null): string {
  const near = openedFrom ? b.topics.find((t) => t === openedFrom || t.startsWith(`${openedFrom}.`) || openedFrom.startsWith(`${t}.`)) : undefined;
  return near ?? b.topics[0];
}

const KEY = "madasmaths:";

/** Identifies the booklet among the stored documents. */
export const madBookletKey = (b: Pick<MadBooklet, "file">) => KEY + b.file;

export const isMadBookletKey = (key: string | null | undefined) => Boolean(key?.startsWith(KEY));

export const madBookletFromKey = (key: string | null | undefined): MadBooklet | undefined => (key && isMadBookletKey(key) ? madBookletFor(key.slice(KEY.length)) : undefined);
