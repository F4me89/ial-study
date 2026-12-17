import type { SubjectDef, UnitDef } from "./types";

// Pearson Edexcel International Advanced Level in Mathematics (YMA01), specification first
// taught September 2018. Units P1 to P4 plus the applied pair S1 and M1.
// Spec points are paraphrased. Formulas are independently written, not copied from the
// Pearson formula booklet.

const MATHS_SERIES = ["January", "June", "October"];

const pureTeaching = [
  "Show every step of algebraic working; marks are given for method even when the final answer is wrong.",
  "Use exact values (surds, fractions, multiples of pi) unless a decimal answer is asked for.",
  "When a question says 'Hence', use the previous result. When it says 'show that', every step to the given answer must appear.",
];

export const P1: UnitDef = {
  id: "WMA11",
  shortCode: "P1",
  name: "Pure Mathematics 1",
  subjectId: "mathematics",
  level: "AS",
  kind: "pure",
  defaultStatus: "included",
  assessment: {
    paperCode: "WMA11/01",
    durationMinutes: 90,
    marks: 75,
    format: "Written paper of structured questions of increasing length and difficulty. All questions compulsory.",
    series: MATHS_SERIES,
    weighting: "33⅓% of IAS, 16⅔% of IAL",
  },
  verification: "spec-verified",
  verificationNote:
    "Compared line by line with the Pearson Edexcel IAL Mathematics, Further Mathematics and Pure Mathematics specification, Issue 3 (April 2019). Specification points are paraphrased.",
  teachingNotes: pureTeaching,
  topics: [
    {
      code: "1",
      title: "Algebra and functions",
      subtopics: [
        {
          code: "1.1",
          title: "Laws of indices",
          points: ["Use the laws of indices for all rational exponents.", "Know that a fractional power a^(m/n) is the nth root of a raised to the power m."],
          formulas: ["a^m \\times a^n = a^{m+n}", "a^m \\div a^n = a^{m-n}", "(a^m)^n = a^{mn}", "a^{\\frac mn} = \\sqrt[n]{a^m}"],
        },
        {
          code: "1.2",
          title: "Surds",
          points: ["Simplify and manipulate surds.", "Rationalise the denominator of a fraction."],
        },
        {
          code: "1.3",
          title: "Quadratic functions and their graphs",
          points: ["Sketch quadratic graphs, showing intercepts and the turning point."],
        },
        {
          code: "1.4",
          title: "The discriminant",
          points: ["Use the discriminant to decide whether a quadratic has two, one or no real roots.", "Form and solve inequalities from conditions on the number of roots."],
          formulas: ["b^2 - 4ac > 0,\\quad b^2 - 4ac = 0,\\quad b^2 - 4ac < 0"],
        },
        {
          code: "1.5",
          title: "Completing the square and solving quadratic equations",
          points: ["Complete the square and use it to find a turning point.", "Solve quadratic equations by factorising, by the formula, by completing the square and with a calculator."],
          formulas: ["x = \\dfrac{-b \\pm \\sqrt{b^2-4ac}}{2a}", "ax^2+bx+c = a\\left(x+\\dfrac{b}{2a}\\right)^2 + c - \\dfrac{b^2}{4a}"],
        },
        {
          code: "1.6",
          title: "Simultaneous equations",
          points: ["Solve simultaneous equations by substitution, including one linear and one quadratic equation."],
        },
        {
          code: "1.7",
          title: "Interpreting inequalities graphically",
          points: [
            "Read the solution of a linear or quadratic inequality from graphs, for example where a curve lies below a line.",
            "Handle inequalities with brackets or fractions that reduce to linear or quadratic ones, multiplying by x² rather than x when the sign of x is unknown.",
          ],
        },
        {
          code: "1.8",
          title: "Representing inequalities graphically",
          points: ["Show linear and quadratic inequalities in two variables as regions.", "Use shading, with a dotted line for a strict inequality and a solid line otherwise."],
        },
        {
          code: "1.9",
          title: "Solving linear and quadratic inequalities",
          points: ["Solve linear and quadratic inequalities and write the solution set clearly."],
        },
        {
          code: "1.10",
          title: "Algebraic manipulation of polynomials",
          points: ["Expand brackets and collect like terms.", "Factorise polynomials up to degree 3, for example by taking out a common factor of x.", "Use function notation f(x)."],
        },
        {
          code: "1.11",
          title: "Graphs of functions",
          points: [
            "Sketch simple cubic graphs and the reciprocal graphs y = k/x and y = k/x², showing asymptotes.",
            "Sketch the graphs of sin, cos and tan.",
            "Use points of intersection of graphs to solve equations and interpret algebraic solutions geometrically.",
          ],
        },
        {
          code: "1.12",
          title: "Transformations of graphs",
          points: [
            "Know the effect of y = af(x), y = f(x) + a, y = f(x + a) and y = f(ax) on a graph.",
            "Apply one of these transformations to a quadratic, cubic, reciprocal or trigonometric graph, or to a given graph of y = f(x), and sketch the result.",
          ],
        },
      ],
    },
    {
      code: "2",
      title: "Coordinate geometry in the (x, y) plane",
      subtopics: [
        {
          code: "2.1",
          title: "Equation of a straight line",
          points: ["Use the forms y − y₁ = m(x − x₁) and ax + by + c = 0.", "Find the line through two points, and the line through a point parallel or perpendicular to a given line."],
          formulas: ["m = \\dfrac{y_2-y_1}{x_2-x_1}", "y - y_1 = m(x - x_1)"],
        },
        {
          code: "2.2",
          title: "Parallel and perpendicular lines",
          points: ["Use the conditions for two lines to be parallel or perpendicular."],
          formulas: ["m_1 = m_2", "m_1 m_2 = -1"],
        },
      ],
    },
    {
      code: "3",
      title: "Trigonometry",
      subtopics: [
        {
          code: "3.1",
          title: "Sine rule, cosine rule and area of a triangle",
          points: ["Use the sine and cosine rules, including the ambiguous case of the sine rule.", "Find the area of a triangle using ½ab sin C."],
          formulas: ["\\dfrac{a}{\\sin A} = \\dfrac{b}{\\sin B} = \\dfrac{c}{\\sin C}", "a^2 = b^2 + c^2 - 2bc\\cos A", "\\text{Area} = \\tfrac12 ab\\sin C"],
        },
        {
          code: "3.2",
          title: "Radian measure, arc length and sector area",
          points: ["Work in radians.", "Find arc lengths and sector areas."],
          formulas: ["s = r\\theta", "A = \\tfrac12 r^2\\theta"],
        },
        {
          code: "3.3",
          title: "Graphs of sine, cosine and tangent",
          points: ["Know the graphs, symmetries and periods of sin, cos and tan.", "Sketch graphs such as y = 3 sin x, y = sin(x + π/6) and y = sin 2x."],
        },
      ],
    },
    {
      code: "4",
      title: "Differentiation",
      subtopics: [
        {
          code: "4.1",
          title: "The derivative",
          points: [
            "Understand the derivative as the gradient of the tangent, found as a limit.",
            "Interpret dy/dx as a rate of change, and find second derivatives.",
            "Use the notation f′(x) and f″(x). The chain rule is not needed in P1.",
          ],
        },
        {
          code: "4.2",
          title: "Differentiating xⁿ",
          points: ["Differentiate xⁿ for rational n, with sums, differences and constant multiples.", "Rewrite products and quotients as sums of powers first."],
          formulas: ["\\dfrac{d}{dx}\\left(x^n\\right) = nx^{n-1}"],
        },
        {
          code: "4.3",
          title: "Gradients, tangents and normals",
          points: ["Find the gradient of a curve at a point.", "Find equations of tangents and normals at given points."],
        },
      ],
    },
    {
      code: "5",
      title: "Integration",
      subtopics: [
        {
          code: "5.1",
          title: "Indefinite integration",
          points: ["Treat integration as the reverse of differentiation.", "Include a constant of integration."],
        },
        {
          code: "5.2",
          title: "Integrating xⁿ",
          points: ["Integrate xⁿ for n ≠ −1, with sums, differences and constant multiples.", "Find the equation y = f(x) of a curve from f′(x) and a point on the curve."],
          formulas: ["\\int x^n\\,dx = \\dfrac{x^{n+1}}{n+1} + c,\\quad n \\ne -1"],
        },
      ],
    },
  ],
};

export const P2: UnitDef = {
  id: "WMA12",
  shortCode: "P2",
  name: "Pure Mathematics 2",
  subjectId: "mathematics",
  level: "AS",
  kind: "pure",
  defaultStatus: "included",
  assumes: ["WMA11"],
  assessment: {
    paperCode: "WMA12/01",
    durationMinutes: 90,
    marks: 75,
    format: "Written paper of structured questions. All questions compulsory. Assumes P1 content.",
    series: MATHS_SERIES,
    weighting: "33⅓% of IAS, 16⅔% of IAL",
  },
  verification: "spec-verified",
  verificationNote:
    "Compared line by line with the Pearson Edexcel IAL Mathematics, Further Mathematics and Pure Mathematics specification, Issue 3 (April 2019). Specification points are paraphrased.",
  teachingNotes: pureTeaching,
  topics: [
    {
      code: "1",
      title: "Proof",
      subtopics: [
        {
          code: "1.1",
          title: "Structure of a proof",
          points: ["Build a proof from stated assumptions through logical steps to a conclusion."],
        },
        {
          code: "1.2",
          title: "Proof by exhaustion",
          points: ["Prove a statement by checking every possible case."],
        },
        {
          code: "1.3",
          title: "Disproof by counter-example",
          points: ["Show a statement is false by finding one case where it fails."],
        },
      ],
    },
    {
      code: "2",
      title: "Algebra and functions",
      subtopics: [
        {
          code: "2.1",
          title: "Algebraic division, factor theorem and remainder theorem",
          points: [
            "Divide a polynomial by (ax + b) or (ax − b), naming the quotient and remainder.",
            "Use the factor theorem: if f(b/a) = 0 then (ax − b) is a factor of f(x).",
            "Use the remainder theorem, and factorise cubics fully.",
          ],
        },
      ],
    },
    {
      code: "3",
      title: "Coordinate geometry in the (x, y) plane",
      subtopics: [
        {
          code: "3.1",
          title: "The circle",
          points: [
            "Use the equation (x − a)² + (y − b)² = r², moving between the equation and the centre and radius.",
            "Use circle properties: the angle in a semicircle is a right angle, the perpendicular from the centre bisects a chord, and a tangent is perpendicular to the radius.",
          ],
          formulas: ["(x-a)^2 + (y-b)^2 = r^2"],
        },
      ],
    },
    {
      code: "4",
      title: "Sequences and series",
      subtopics: [
        {
          code: "4.1",
          title: "Sequences",
          points: ["Work with sequences defined by an nth term formula or by a recurrence xₙ₊₁ = f(xₙ)."],
        },
        {
          code: "4.2",
          title: "Arithmetic sequences and series",
          points: ["Use the nth term and the sum of a finite arithmetic series, including the sum of the first n natural numbers.", "Prove the sum formula.", "Use Σ notation."],
          formulas: ["u_n = a + (n-1)d", "S_n = \\tfrac{n}{2}\\left(2a + (n-1)d\\right)"],
        },
        {
          code: "4.3",
          title: "Increasing, decreasing and periodic sequences",
          points: ["Recognise and describe increasing, decreasing and periodic sequences."],
        },
        {
          code: "4.4",
          title: "Geometric sequences and series",
          points: [
            "Use the nth term and the sum of a finite geometric series, and prove the sum formula.",
            "Use the sum to infinity when |r| < 1.",
            "Use logarithms to find n, for example from a given sum.",
          ],
          formulas: ["u_n = ar^{n-1}", "S_n = \\dfrac{a(1-r^n)}{1-r}", "S_\\infty = \\dfrac{a}{1-r},\\ |r| < 1"],
        },
        {
          code: "4.5",
          title: "Binomial expansion",
          points: ["Expand (a + bx)ⁿ for a positive integer n.", "Use the notation n!, nCr and the bracket form of binomial coefficients."],
        },
      ],
    },
    {
      code: "5",
      title: "Exponentials and logarithms",
      subtopics: [
        {
          code: "5.1",
          title: "Exponential graphs",
          points: ["Know the graph of y = aˣ for a > 0, a ≠ 1."],
        },
        {
          code: "5.2",
          title: "Laws of logarithms",
          points: ["Use the laws of logarithms to simplify and solve problems."],
          formulas: ["\\log_a xy = \\log_a x + \\log_a y", "\\log_a \\tfrac{x}{y} = \\log_a x - \\log_a y", "\\log_a x^k = k\\log_a x", "\\log_a a = 1"],
        },
        {
          code: "5.3",
          title: "Equations of the form aˣ = b",
          points: ["Solve aˣ = b using logarithms, including the change of base formula."],
          formulas: ["\\log_a b = \\dfrac{\\log_c b}{\\log_c a}"],
        },
      ],
    },
    {
      code: "6",
      title: "Trigonometry",
      subtopics: [
        {
          code: "6.1",
          title: "Trigonometric identities",
          points: ["Use tan θ = sin θ / cos θ and sin²θ + cos²θ = 1."],
          formulas: ["\\tan\\theta = \\dfrac{\\sin\\theta}{\\cos\\theta}", "\\sin^2\\theta + \\cos^2\\theta = 1"],
        },
        {
          code: "6.2",
          title: "Trigonometric equations",
          points: ["Solve simple trigonometric equations in a given interval, in degrees or radians, including quadratics in sin or cos and equations such as sin 2(x + π/6) = 1."],
        },
      ],
    },
    {
      code: "7",
      title: "Differentiation",
      subtopics: [
        {
          code: "7.1",
          title: "Stationary points and optimisation",
          points: [
            "Find stationary points and decide whether each is a maximum or a minimum.",
            "Identify increasing and decreasing functions.",
            "Use these results in curve sketching and in practical maximum and minimum problems.",
          ],
        },
      ],
    },
    {
      code: "8",
      title: "Integration",
      subtopics: [
        {
          code: "8.1",
          title: "Definite integrals",
          points: ["Evaluate definite integrals."],
        },
        {
          code: "8.2",
          title: "Area under a curve",
          points: [
            "Find the area between a curve and the x-axis, or bounded by a curve and given lines.",
            "Find the area between two curves, or a curve and a line. Integration with respect to y is not required.",
          ],
        },
        {
          code: "8.3",
          title: "The trapezium rule",
          points: ["Estimate an area with the trapezium rule.", "Explain how more strips improve the estimate, and estimate the error when asked."],
          formulas: ["\\int_a^b y\\,dx \\approx \\tfrac12 h\\left[y_0 + 2(y_1 + \\dots + y_{n-1}) + y_n\\right],\\ h = \\dfrac{b-a}{n}"],
        },
      ],
    },
  ],
};

export const P3: UnitDef = {
  id: "WMA13",
  shortCode: "P3",
  name: "Pure Mathematics 3",
  subjectId: "mathematics",
  level: "A2",
  kind: "pure",
  defaultStatus: "included",
  assumes: ["WMA11", "WMA12"],
  assessment: {
    paperCode: "WMA13/01",
    durationMinutes: 90,
    marks: 75,
    format: "Written paper of structured questions. All questions compulsory. Assumes P1 and P2 content.",
    series: MATHS_SERIES,
    weighting: "16⅔% of IAL",
  },
  verification: "spec-verified",
  verificationNote:
    "Compared line by line with the Pearson Edexcel IAL Mathematics, Further Mathematics and Pure Mathematics specification, Issue 3 (April 2019). Specification points are paraphrased.",
  teachingNotes: pureTeaching,
  topics: [
    {
      code: "1",
      title: "Algebra and functions",
      subtopics: [
        {
          code: "1.1",
          title: "Rational expressions and algebraic division",
          points: ["Simplify rational expressions with linear or quadratic denominators by factorising and cancelling.", "Use algebraic division."],
        },
        {
          code: "1.2",
          title: "Functions, composition and inverses",
          points: [
            "Define a function as a one-one or many-one mapping, and state its domain and range.",
            "Form composite functions, where fg means apply g first, then f.",
            "Find inverse functions, sketch their graphs, and use f⁻¹f(x) = ff⁻¹(x) = x.",
          ],
        },
        {
          code: "1.3",
          title: "The modulus function",
          points: [
            "Sketch y = |ax + b|, and y = |f(x)| and y = f(|x|) from the graph of y = f(x).",
            "Use these graphs to solve modulus equations and inequalities.",
          ],
        },
        {
          code: "1.4",
          title: "Combinations of transformations",
          points: [
            "Combine the transformations y = af(x), y = f(x) + a, y = f(x + a) and y = f(ax), for example y = 2f(3x) or y = f(−x) + 1.",
            "Apply them to given graphs and to trigonometric graphs. The graph of y = f(ax + b) is not required.",
          ],
        },
      ],
    },
    {
      code: "2",
      title: "Trigonometry",
      subtopics: [
        {
          code: "2.1",
          title: "Reciprocal and inverse trigonometric functions",
          points: [
            "Know sec, cosec and cot and their relationship to cos, sin and tan.",
            "Know arcsin, arccos and arctan, their graphs and their restricted domains.",
            "Work in degrees and in radians.",
          ],
        },
        {
          code: "2.2",
          title: "Further identities",
          points: ["Use sec²θ = 1 + tan²θ and cosec²θ = 1 + cot²θ to prove identities and solve equations."],
          formulas: ["\\sec^2\\theta = 1 + \\tan^2\\theta", "\\csc^2\\theta = 1 + \\cot^2\\theta"],
        },
        {
          code: "2.3",
          title: "Addition formulae, double angles and R form",
          points: [
            "Use the formulae for sin(A ± B), cos(A ± B) and tan(A ± B), and the double angle formulae, including half angles.",
            "Write a cos θ + b sin θ as R cos(θ ± α) or R sin(θ ± α), and use it to solve equations and find maxima and minima.",
            "Prove identities. The t = tan ½θ formulae are not required.",
          ],
          formulas: ["\\sin 2A = 2\\sin A\\cos A", "\\cos 2A = \\cos^2 A - \\sin^2 A = 2\\cos^2 A - 1 = 1 - 2\\sin^2 A", "\\tan 2A = \\dfrac{2\\tan A}{1 - \\tan^2 A}"],
        },
      ],
    },
    {
      code: "3",
      title: "Exponentials and logarithms",
      subtopics: [
        {
          code: "3.1",
          title: "The function eˣ",
          points: ["Know the graph of y = eˣ, and sketch graphs such as y = e^(ax + b) + c."],
        },
        {
          code: "3.2",
          title: "The function ln x",
          points: ["Know ln x as the inverse of eˣ and sketch its graph.", "Solve equations of the form e^(ax + b) = p and ln(ax + b) = q."],
        },
        {
          code: "3.3",
          title: "Logarithmic graphs",
          points: [
            "For y = axⁿ, plot log y against log x: the gradient is n and the intercept is log a.",
            "For y = kbˣ, plot log y against x: the gradient is log b and the intercept is log k.",
          ],
          formulas: ["\\log y = \\log a + n\\log x", "\\log y = \\log k + x\\log b"],
        },
      ],
    },
    {
      code: "4",
      title: "Differentiation",
      subtopics: [
        {
          code: "4.1",
          title: "Standard derivatives",
          points: ["Differentiate e^(kx), ln kx, sin kx, cos kx and tan kx, and their sums and differences."],
          formulas: ["\\dfrac{d}{dx}e^{kx} = ke^{kx}", "\\dfrac{d}{dx}\\ln kx = \\dfrac1x", "\\dfrac{d}{dx}\\sin kx = k\\cos kx"],
        },
        {
          code: "4.2",
          title: "Product, quotient and chain rules",
          points: ["Differentiate products, quotients and composite functions, such as e^(3x)/x, cos x² and tan² 2x.", "Differentiate sec x, cosec x and cot x."],
          formulas: ["\\dfrac{d}{dx}(uv) = u\\dfrac{dv}{dx} + v\\dfrac{du}{dx}", "\\dfrac{dy}{dx} = \\dfrac{dy}{du}\\cdot\\dfrac{du}{dx}"],
        },
        {
          code: "4.3",
          title: "Using dy/dx = 1 ÷ dx/dy",
          points: ["Find dy/dx when x is given as a function of y, for example x = sin 3y."],
          formulas: ["\\dfrac{dy}{dx} = \\dfrac{1}{\\frac{dx}{dy}}"],
        },
        {
          code: "4.4",
          title: "Exponential growth and decay",
          points: [
            "Use exponential models: interpret the initial value at t = 0 and long-term behaviour.",
            "Judge whether a model's predictions are sensible, and consider an improved model.",
            "Know and use the derivative of aˣ.",
          ],
          formulas: ["\\dfrac{d}{dx}a^x = a^x\\ln a"],
        },
      ],
    },
    {
      code: "5",
      title: "Integration",
      subtopics: [
        {
          code: "5.1",
          title: "Standard integrals",
          points: ["Integrate e^(kx), 1/x, sin kx and cos kx, and their sums and differences."],
          formulas: ["\\int \\dfrac1x\\,dx = \\ln|x| + c", "\\int e^{kx}\\,dx = \\dfrac1k e^{kx} + c"],
        },
        {
          code: "5.2",
          title: "Integration by recognition",
          points: [
            "Recognise integrals of the forms f′(x)/f(x) and f′(x)[f(x)]ⁿ, including tan x and sec² 2x.",
            "Use trigonometric identities to integrate expressions such as sin²x, tan²x and cos²3x.",
          ],
          formulas: ["\\int \\dfrac{f'(x)}{f(x)}\\,dx = \\ln|f(x)| + c", "\\int f'(x)[f(x)]^n\\,dx = \\dfrac{[f(x)]^{n+1}}{n+1} + c"],
        },
      ],
    },
    {
      code: "6",
      title: "Numerical methods",
      subtopics: [
        {
          code: "6.1",
          title: "Locating roots",
          points: ["Locate a root of f(x) = 0 by a change of sign on an interval where f is continuous."],
        },
        {
          code: "6.2",
          title: "Iteration",
          points: ["Find approximate solutions using iteration xₙ₊₁ = f(xₙ). The rearrangement to use is given in the question."],
        },
      ],
    },
  ],
};

export const P4: UnitDef = {
  id: "WMA14",
  shortCode: "P4",
  name: "Pure Mathematics 4",
  subjectId: "mathematics",
  level: "A2",
  kind: "pure",
  defaultStatus: "included",
  assumes: ["WMA11", "WMA12", "WMA13"],
  assessment: {
    paperCode: "WMA14/01",
    durationMinutes: 90,
    marks: 75,
    format: "Written paper of structured questions. All questions compulsory. Assumes P1 to P3 content.",
    series: MATHS_SERIES,
    weighting: "16⅔% of IAL",
  },
  verification: "spec-verified",
  verificationNote:
    "Compared line by line with the Pearson Edexcel IAL Mathematics, Further Mathematics and Pure Mathematics specification, Issue 3 (April 2019). Specification points are paraphrased.",
  teachingNotes: pureTeaching,
  topics: [
    {
      code: "1",
      title: "Proof",
      subtopics: [
        {
          code: "1.1",
          title: "Proof by contradiction",
          points: ["Prove results by contradiction, including that √2 is irrational and that there are infinitely many primes.", "Apply the method to unfamiliar statements."],
        },
      ],
    },
    {
      code: "2",
      title: "Algebra and functions",
      subtopics: [
        {
          code: "2.1",
          title: "Partial fractions",
          points: [
            "Split rational functions into partial fractions with up to three distinct linear factors, or a repeated linear factor, in the denominator.",
            "Handle a numerator whose degree equals or exceeds the denominator's by dividing first.",
            "Use partial fractions in integration, differentiation and series expansions. Quadratic factors such as (x² + a) are not required.",
          ],
        },
      ],
    },
    {
      code: "3",
      title: "Coordinate geometry in the (x, y) plane",
      subtopics: [
        {
          code: "3.1",
          title: "Parametric equations",
          points: ["Use parametric equations of curves and convert between parametric and Cartesian forms."],
        },
      ],
    },
    {
      code: "4",
      title: "Binomial expansion",
      subtopics: [
        {
          code: "4.1",
          title: "Binomial series for rational n",
          points: ["Expand (ax + b)ⁿ for rational n and state the range |x| < b/a for which it is valid.", "Expand rational functions by first splitting them into partial fractions."],
          formulas: ["(1+x)^n = 1 + nx + \\dfrac{n(n-1)}{2!}x^2 + \\dfrac{n(n-1)(n-2)}{3!}x^3 + \\dots,\\ |x| < 1"],
        },
      ],
    },
    {
      code: "5",
      title: "Differentiation",
      subtopics: [
        {
          code: "5.1",
          title: "Implicit and parametric differentiation",
          points: ["Differentiate curves defined implicitly or parametrically.", "Find equations of tangents and normals to these curves."],
          formulas: ["\\dfrac{dy}{dx} = \\dfrac{dy/dt}{dx/dt}"],
        },
        {
          code: "5.2",
          title: "Forming differential equations",
          points: ["Form simple differential equations from a description.", "Solve problems on connected rates of change."],
        },
      ],
    },
    {
      code: "6",
      title: "Integration",
      subtopics: [
        {
          code: "6.1",
          title: "Volumes of revolution",
          points: ["Find volumes of revolution about the x-axis using π∫y² dx, including from parametric equations. Rotation about the y-axis is not required."],
          formulas: ["V = \\pi\\int_a^b y^2\\,dx"],
        },
        {
          code: "6.2",
          title: "Integration by substitution and by parts",
          points: [
            "Understand substitution and parts as the reverses of the chain and product rules.",
            "Integrate by substitution. In harder cases the substitution is given.",
            "Integrate by parts, including ∫ln x dx and repeated use such as ∫x²eˣ dx and ∫eˣ sin x dx.",
          ],
          formulas: ["\\int u\\dfrac{dv}{dx}\\,dx = uv - \\int v\\dfrac{du}{dx}\\,dx"],
        },
        {
          code: "6.3",
          title: "Integration using partial fractions",
          points: ["Integrate rational functions by splitting them into partial fractions."],
        },
        {
          code: "6.4",
          title: "Separable differential equations",
          points: ["Solve first-order differential equations with separable variables.", "Find general and particular solutions."],
        },
        {
          code: "6.5",
          title: "Area under a parametric curve",
          points: ["Find the area under a curve given parametrically. Sketching a curve from its parametric equations is not expected."],
          formulas: ["A = \\int y\\,\\dfrac{dx}{dt}\\,dt"],
        },
      ],
    },
    {
      code: "7",
      title: "Vectors",
      subtopics: [
        {
          code: "7.1",
          title: "Vectors in two and three dimensions",
          points: ["Use vectors in two and three dimensions, in column form and with i, j and k."],
        },
        {
          code: "7.2",
          title: "Magnitude of a vector",
          points: ["Find the magnitude |a| of a vector and a unit vector in the direction of a."],
          formulas: ["|a\\mathbf{i} + b\\mathbf{j} + c\\mathbf{k}| = \\sqrt{a^2+b^2+c^2}"],
        },
        {
          code: "7.3",
          title: "Adding vectors and multiplying by scalars",
          points: ["Add vectors and multiply them by scalars, and interpret these operations geometrically."],
        },
        {
          code: "7.4",
          title: "Position vectors",
          points: ["Use position vectors, with AB = b − a."],
        },
        {
          code: "7.5",
          title: "Distance between two points",
          points: ["Find the distance between two points in three dimensions."],
          formulas: ["d^2 = (x_1-x_2)^2 + (y_1-y_2)^2 + (z_1-z_2)^2"],
        },
        {
          code: "7.6",
          title: "Vector equations of lines",
          points: ["Write lines in the forms r = a + tb and r = c + t(d − c).", "Decide whether two lines are parallel, intersect or are skew."],
        },
        {
          code: "7.7",
          title: "The scalar product",
          points: ["Calculate the scalar product and use it to find the angle between two lines.", "Use a·b = 0 for perpendicular non-zero vectors, for example to find where a perpendicular from a point meets a line."],
          formulas: ["\\mathbf{a}\\cdot\\mathbf{b} = a_1b_1 + a_2b_2 + a_3b_3", "\\cos\\theta = \\dfrac{\\mathbf{a}\\cdot\\mathbf{b}}{|\\mathbf{a}||\\mathbf{b}|}"],
        },
      ],
    },
  ],
};

export const S1: UnitDef = {
  id: "WST01",
  shortCode: "S1",
  name: "Statistics 1",
  subjectId: "mathematics",
  level: "AS",
  kind: "statistics",
  defaultStatus: "included",
  statusNote: "Applied unit for Mathematics (pair S1 and M1).",
  assessment: {
    paperCode: "WST01/01",
    durationMinutes: 90,
    marks: 75,
    format: "Written paper of structured questions, many set in context. Statistical tables and a formula booklet are provided.",
    series: MATHS_SERIES,
    weighting: "33⅓% of IAS, 16⅔% of IAL",
  },
  verification: "spec-verified",
  verificationNote:
    "Compared line by line with the Pearson Edexcel IAL Mathematics, Further Mathematics and Pure Mathematics specification, Issue 3 (April 2019). Specification points are paraphrased. The specification numbers the Normal distribution point 5.1 under heading 6; it is listed here as 6.1.",
  teachingNotes: [
    "Define random variables and state distributions and parameters before calculating.",
    "Show the standardisation step for Normal calculations, including the z-value used from the tables.",
    "Interpret results in the context of the question; a calculation without a comment can lose the final mark.",
    "Give answers to three significant figures unless the question says otherwise.",
  ],
  topics: [
    {
      code: "1",
      title: "Mathematical models in probability and statistics",
      subtopics: [
        {
          code: "1.1",
          title: "Statistical modelling",
          points: ["Describe how a probability or statistical model is built, tested against data and refined.", "Discuss the strengths and limitations of a model."],
        },
      ],
    },
    {
      code: "2",
      title: "Representation and summary of data",
      subtopics: [
        {
          code: "2.1",
          title: "Histograms, stem and leaf diagrams and box plots",
          points: [
            "Use histograms, stem and leaf diagrams (including back-to-back) and box plots to compare distributions.",
            "Read and interpret these diagrams. Drawing them is not usually the main focus of a question.",
          ],
          formulas: ["\\text{frequency density} = \\dfrac{\\text{frequency}}{\\text{class width}}"],
        },
        {
          code: "2.2",
          title: "Measures of location",
          points: [
            "Find and interpret the mean, median and mode for discrete, continuous, grouped and ungrouped data.",
            "Draw simple conclusions from measures of location and spread. Significance tests are not expected.",
            "Use coding to simplify calculations.",
          ],
          formulas: ["\\bar x = \\dfrac{\\sum fx}{\\sum f}"],
        },
        {
          code: "2.3",
          title: "Measures of dispersion",
          points: ["Find and interpret the variance, standard deviation, range, interquartile range and interpercentile ranges.", "Use simple interpolation for grouped data."],
          formulas: ["\\sigma^2 = \\dfrac{\\sum fx^2}{\\sum f} - \\bar x^2", "S_{xx} = \\sum x^2 - \\dfrac{(\\sum x)^2}{n}"],
        },
        {
          code: "2.4",
          title: "Skewness and outliers",
          points: ["Describe skewness, for example from quartiles or from the mean, median and mode.", "Identify outliers using the rule given in the question, and show them on a box plot."],
        },
      ],
    },
    {
      code: "3",
      title: "Probability",
      subtopics: [
        {
          code: "3.1",
          title: "Elementary probability",
          points: ["Calculate probabilities of simple events."],
        },
        {
          code: "3.2",
          title: "Sample spaces, exclusive events and conditional probability",
          points: ["List sample spaces.", "Use mutually exclusive and complementary events.", "Calculate conditional probabilities."],
          formulas: ["P(A') = 1 - P(A)", "P(A \\cup B) = P(A) + P(B) - P(A \\cap B)", "P(A \\cap B) = P(A)\\,P(B \\mid A)"],
        },
        {
          code: "3.3",
          title: "Independent events",
          points: ["Test whether two events are independent and use independence in calculations."],
          formulas: ["P(A \\cap B) = P(A)\\,P(B)", "P(B \\mid A) = P(B)"],
        },
        {
          code: "3.4",
          title: "Sum and product laws",
          points: ["Use tree diagrams and Venn diagrams.", "Handle sampling with and without replacement."],
        },
      ],
    },
    {
      code: "4",
      title: "Correlation and regression",
      subtopics: [
        {
          code: "4.1",
          title: "Scatter diagrams and linear regression",
          points: ["Find the least squares regression line and draw it on a scatter diagram."],
          formulas: ["b = \\dfrac{S_{xy}}{S_{xx}}", "a = \\bar y - b\\bar x"],
        },
        {
          code: "4.2",
          title: "Explanatory and response variables",
          points: [
            "Identify the explanatory and response variables.",
            "Make predictions within the range of the data and explain the danger of extrapolation.",
            "Interpret the regression coefficients in context, including after a linear change of variable.",
          ],
        },
        {
          code: "4.3",
          title: "Product moment correlation coefficient",
          points: ["Calculate and interpret the product moment correlation coefficient and know its limitations. Derivations and significance tests are not required."],
          formulas: ["r = \\dfrac{S_{xy}}{\\sqrt{S_{xx}S_{yy}}}"],
        },
      ],
    },
    {
      code: "5",
      title: "Discrete random variables",
      subtopics: [
        {
          code: "5.1",
          title: "Discrete random variables",
          points: ["Understand what a discrete random variable is."],
        },
        {
          code: "5.2",
          title: "Probability and cumulative distribution functions",
          points: ["Use a probability function p(x) = P(X = x).", "Use the cumulative distribution function F(x₀) = P(X ≤ x₀)."],
        },
        {
          code: "5.3",
          title: "Mean and variance",
          points: ["Find E(X) and use E(X²) to find Var(X).", "Use E(aX + b) and Var(aX + b)."],
          formulas: ["\\operatorname{Var}(X) = E(X^2) - [E(X)]^2", "E(aX+b) = aE(X) + b", "\\operatorname{Var}(aX+b) = a^2\\operatorname{Var}(X)"],
        },
        {
          code: "5.4",
          title: "Discrete uniform distribution",
          points: ["Use the discrete uniform distribution and its mean and variance."],
        },
      ],
    },
    {
      code: "6",
      title: "The Normal distribution",
      subtopics: [
        {
          code: "6.1",
          title: "The Normal distribution",
          points: [
            "Know the shape and symmetry of the Normal distribution. The probability density function is not required.",
            "Standardise and use tables of the cumulative distribution function. Interpolation is not needed.",
            "Find an unknown mean or standard deviation, including by solving simultaneous equations.",
          ],
          formulas: ["Z = \\dfrac{X - \\mu}{\\sigma}"],
        },
      ],
    },
  ],
};

export const M1: UnitDef = {
  id: "WME01",
  shortCode: "M1",
  name: "Mechanics 1",
  subjectId: "mathematics",
  level: "AS",
  kind: "mechanics",
  defaultStatus: "included",
  statusNote: "Applied unit for Mathematics (pair S1 and M1).",
  assessment: {
    paperCode: "WME01/01",
    durationMinutes: 90,
    marks: 75,
    format: "Written paper of structured questions set in physical contexts. Use g = 9.8 m s⁻² unless told otherwise.",
    series: MATHS_SERIES,
    weighting: "33⅓% of IAS, 16⅔% of IAL",
  },
  verification: "spec-verified",
  verificationNote:
    "Compared line by line with the Pearson Edexcel IAL Mathematics, Further Mathematics and Pure Mathematics specification, Issue 3 (April 2019). Specification points are paraphrased.",
  teachingNotes: [
    "Start with a clear force diagram and state the direction you resolve in.",
    "Write each equation of motion with its source (for example 'R(→): F = ma for P').",
    "After using g = 9.8, give answers to 2 or 3 significant figures.",
    "State modelling assumptions in the context of the question, not as generic phrases.",
  ],
  topics: [
    {
      code: "1",
      title: "Mathematical models in mechanics",
      subtopics: [
        {
          code: "1.1",
          title: "Modelling assumptions",
          points: [
            "Use the standard modelling terms: particle, lamina, rigid body, rod (light, uniform or non-uniform), inextensible string, smooth and rough surfaces, light smooth pulley, bead, wire and peg.",
            "State the assumptions each model makes and their effect on the answer.",
          ],
        },
      ],
    },
    {
      code: "2",
      title: "Vectors in mechanics",
      subtopics: [
        {
          code: "2.1",
          title: "Magnitude, direction and resultants",
          points: ["Find the magnitude and direction of a vector and the resultant of vectors.", "Resolve a vector into two components, use vector diagrams, and work with i and j."],
        },
        {
          code: "2.2",
          title: "Displacement, velocity, acceleration and force as vectors",
          points: [
            "Apply vectors to displacement, velocity, acceleration and force in a plane.",
            "Use velocity = change of displacement ÷ time for constant velocity, and acceleration = change of velocity ÷ time for constant acceleration.",
          ],
          formulas: ["\\mathbf{r} = \\mathbf{r}_0 + \\mathbf{v}t", "\\mathbf{v} = \\mathbf{u} + \\mathbf{a}t"],
        },
      ],
    },
    {
      code: "3",
      title: "Kinematics of a particle moving in a straight line",
      subtopics: [
        {
          code: "3.1",
          title: "Constant acceleration",
          points: [
            "Know and use the constant acceleration formulae.",
            "Use displacement-time, velocity-time, speed-time and acceleration-time graphs, including graphical solutions.",
          ],
          formulas: ["v = u + at", "s = ut + \\tfrac12 at^2", "s = \\tfrac12(u+v)t", "v^2 = u^2 + 2as"],
        },
      ],
    },
    {
      code: "4",
      title: "Dynamics of a particle moving in a straight line or plane",
      subtopics: [
        {
          code: "4.1",
          title: "Forces and Newton's laws",
          points: ["Apply Newton's laws with constant acceleration, in scalar form or as a vector ai + bj."],
          formulas: ["\\mathbf{F} = m\\mathbf{a}"],
        },
        {
          code: "4.2",
          title: "Connected particles and inclined planes",
          points: [
            "Solve problems on two connected particles moving in a line or under gravity, including over smooth fixed pulleys and pegs.",
            "Handle a force that changes from one constant value to another, for example when a particle hits the ground.",
            "Solve problems on motion up or down a smooth or rough inclined plane.",
          ],
        },
        {
          code: "4.3",
          title: "Momentum and impulse",
          points: [
            "Use the impulse-momentum principle.",
            "Apply conservation of momentum to two particles colliding directly, in one dimension. Newton's law of restitution is not required.",
          ],
          formulas: ["I = mv - mu", "m_1u_1 + m_2u_2 = m_1v_1 + m_2v_2"],
        },
        {
          code: "4.4",
          title: "Friction on a moving particle",
          points: ["Use F = μR when a particle is moving."],
          formulas: ["F = \\mu R"],
        },
      ],
    },
    {
      code: "5",
      title: "Statics of a particle",
      subtopics: [
        {
          code: "5.1",
          title: "Resolving forces",
          points: ["Treat forces as vectors and resolve them in perpendicular directions."],
        },
        {
          code: "5.2",
          title: "Equilibrium of a particle",
          points: ["Apply the conditions for equilibrium under coplanar forces, including weight, normal reaction, tension, thrust and friction."],
        },
        {
          code: "5.3",
          title: "Friction in equilibrium",
          points: ["Use F ≤ μR in equilibrium, with F = μR when equilibrium is limiting."],
          formulas: ["F \\le \\mu R"],
        },
      ],
    },
    {
      code: "6",
      title: "Moments",
      subtopics: [
        {
          code: "6.1",
          title: "Moment of a force",
          points: ["Take moments of coplanar parallel forces.", "Solve equilibrium problems for rods and beams, including when a body is on the point of tilting."],
          formulas: ["\\text{moment} = \\text{force} \\times \\text{perpendicular distance}"],
        },
      ],
    },
  ],
};

export const mathematics: SubjectDef = {
  id: "mathematics",
  name: "Mathematics",
  qualification: "Pearson Edexcel International Advanced Level in Mathematics",
  qualificationCode: "YMA01",
  asCode: "XMA01",
  specification: "International Advanced Level Mathematics, Further Mathematics and Pure Mathematics (first teaching September 2018)",
  specificationUrl:
    "https://qualifications.pearson.com/en/qualifications/edexcel-international-advanced-levels/mathematics-2018.html",
  structure: [
    "Six units: P1, P2, P3, P4 and two applied units.",
    "Permitted applied pairs: M1 and S1, M1 and D1, M1 and M2, S1 and D1, S1 and S2.",
    "Configured applied pair: S1 and M1.",
    "International AS (XMA01): P1, P2 and one applied unit.",
  ],
  units: [P1, P2, P3, P4, S1, M1],
};
