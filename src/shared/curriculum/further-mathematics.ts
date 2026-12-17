import type { SubjectDef, UnitDef } from "./types";

// Pearson Edexcel International Advanced Level in Further Mathematics (YFM01), specification
// first taught September 2018. Six units: FP1, plus FP2 or FP3, plus four other units not used
// for Mathematics. Configured applied units: S2, M2 and D1. The sixth unit is FP2, FP3, M3 or S3;
// M3 and S3 are not in this app, so FP2 and FP3 default to optional until the student confirms.

// From the specification's availability table: FP1 to FP3 and D1 are sat in January and June;
// S2 and M2 are also sat in October.
const FM_SERIES = ["January", "June"];
const APPLIED_SERIES = ["January", "June", "October"];

const fpTeaching = [
  "Further Pure answers need complete, justified working; state theorems and results used.",
  "Use precise notation (for example arg z, |z|, matrix dimensions) and give exact answers where possible.",
  "Do not reuse a P-unit method where a Further Pure method is expected (for example use the method of differences, not trial summation).",
];

const fpStatusNote =
  "Further Mathematics is six units: FP1, FP2 or FP3, and four more. With S2, M2 and D1, the sixth unit is the other Further Pure unit, M3 or S3 (M3 and S3 are not in this app). FP2 and FP3 start as Maybe until you confirm which you are taking.";

export const FP1: UnitDef = {
  id: "WFM01",
  shortCode: "FP1",
  name: "Further Pure Mathematics 1",
  subjectId: "further-mathematics",
  level: "AS",
  kind: "pure",
  defaultStatus: "included",
  statusNote: "Compulsory for Further Mathematics.",
  assumes: ["WMA11", "WMA12"],
  assessment: {
    paperCode: "WFM01/01",
    durationMinutes: 90,
    marks: 75,
    format: "Written paper of structured questions. All questions compulsory.",
    series: FM_SERIES,
    weighting: "33⅓% of IAS, 16⅔% of IAL",
  },
  verification: "spec-verified",
  verificationNote:
    "Compared line by line with the Pearson Edexcel IAL Mathematics, Further Mathematics and Pure Mathematics specification, Issue 3 (April 2019). Specification points are paraphrased.",
  teachingNotes: fpTeaching,
  topics: [
    {
      code: "1",
      title: "Complex numbers",
      subtopics: [
        {
          code: "1.1",
          title: "Forms of a complex number",
          points: [
            "Write complex numbers as a + ib and as r cos θ + ir sin θ.",
            "Know the meaning of conjugate, modulus, argument, real part and imaginary part, and when two complex numbers are equal.",
          ],
          formulas: ["i^2 = -1", "|z| = \\sqrt{a^2+b^2}", "z z^* = |z|^2"],
        },
        {
          code: "1.2",
          title: "Sums, products and quotients",
          points: ["Add, subtract, multiply and divide complex numbers.", "Use |z₁z₂| = |z₁||z₂|. The result for arg(z₁z₂) is not required in FP1."],
        },
        {
          code: "1.3",
          title: "The Argand diagram",
          points: ["Show complex numbers on an Argand diagram, including sums, products and quotients."],
        },
        {
          code: "1.4",
          title: "Quadratic equations with complex roots",
          points: ["Solve quadratic equations with real coefficients that have complex roots."],
        },
        {
          code: "1.5",
          title: "Roots of cubic equations",
          points: ["Find the conjugate complex roots and the real root of a cubic with integer coefficients.", "Use the fact that if z₁ is a root of f(z) = 0, so is z₁*."],
        },
        {
          code: "1.6",
          title: "Roots of quartic equations",
          points: ["Find the complex and real roots of a quartic with real coefficients, given one root or some real factors."],
        },
      ],
    },
    {
      code: "2",
      title: "Roots of quadratic equations",
      subtopics: [
        {
          code: "2.1",
          title: "Sum and product of roots",
          points: ["Use the sum and product of the roots α and β of ax² + bx + c = 0."],
          formulas: ["\\alpha+\\beta = -\\dfrac ba", "\\alpha\\beta = \\dfrac ca"],
        },
        {
          code: "2.2",
          title: "Expressions in α and β",
          points: ["Rewrite symmetric expressions in terms of α + β and αβ."],
          formulas: ["\\alpha^2+\\beta^2 = (\\alpha+\\beta)^2 - 2\\alpha\\beta", "\\alpha^3+\\beta^3 = (\\alpha+\\beta)^3 - 3\\alpha\\beta(\\alpha+\\beta)"],
        },
        {
          code: "2.3",
          title: "Equations with new roots",
          points: ["Form a quadratic whose roots are related to α and β, such as α³ and β³, or 1/α and 1/β."],
        },
      ],
    },
    {
      code: "3",
      title: "Numerical solution of equations",
      subtopics: [
        {
          code: "3.1",
          title: "Interval bisection, linear interpolation and Newton-Raphson",
          points: [
            "Solve f(x) = 0 numerically by interval bisection, by linear interpolation and by the Newton-Raphson process.",
            "Functions, and any differentiation needed, are limited to P1 and P2.",
          ],
          formulas: ["x_{n+1} = x_n - \\dfrac{f(x_n)}{f'(x_n)}"],
        },
      ],
    },
    {
      code: "4",
      title: "Coordinate systems",
      subtopics: [
        {
          code: "4.1",
          title: "The parabola and rectangular hyperbola",
          points: ["Use the Cartesian equations y² = 4ax and xy = c², and the parametric forms x = at², y = 2at and x = ct, y = c/t."],
        },
        {
          code: "4.2",
          title: "Parametric points",
          points: ["Use (at², 2at) as a general point on the parabola and (ct, c/t) on the rectangular hyperbola."],
        },
        {
          code: "4.3",
          title: "Focus and directrix of a parabola",
          points: ["Know the focus (a, 0) and directrix x = −a of y² = 4ax, and that the parabola is the locus of points equidistant from them."],
        },
        {
          code: "4.4",
          title: "Tangents and normals",
          points: [
            "Find tangents and normals to these curves by differentiating y = 2a^½ x^½ or y = c²/x.",
            "Parametric differentiation is not required.",
          ],
        },
      ],
    },
    {
      code: "5",
      title: "Matrix algebra",
      subtopics: [
        {
          code: "5.1",
          title: "Adding and subtracting matrices",
          points: ["Add and subtract matrices of the same size."],
        },
        {
          code: "5.2",
          title: "Multiplying by a scalar",
          points: ["Multiply a matrix by a scalar."],
        },
        {
          code: "5.3",
          title: "Matrix products",
          points: ["Multiply matrices and know when a product is defined."],
        },
        {
          code: "5.4",
          title: "2 × 2 determinants",
          points: ["Find 2 × 2 determinants and identify singular and non-singular matrices."],
          formulas: ["\\det\\begin{pmatrix} a & b \\\\ c & d\\end{pmatrix} = ad - bc"],
        },
        {
          code: "5.5",
          title: "Inverse of a 2 × 2 matrix",
          points: ["Find the inverse of a 2 × 2 matrix and use (AB)⁻¹ = B⁻¹A⁻¹."],
          formulas: ["\\begin{pmatrix} a & b \\\\ c & d\\end{pmatrix}^{-1} = \\dfrac{1}{ad-bc}\\begin{pmatrix} d & -b \\\\ -c & a\\end{pmatrix}"],
        },
      ],
    },
    {
      code: "6",
      title: "Transformations using matrices",
      subtopics: [
        {
          code: "6.1",
          title: "Linear transformations",
          points: ["Represent linear transformations of column vectors in two dimensions by matrices.", "Know that AB means apply B first, then A."],
        },
        {
          code: "6.2",
          title: "Matrices of geometric transformations",
          points: [
            "Identify and use matrices for reflections in the axes and in y = ±x, rotations about the origin through any angle, stretches parallel to the axes, and enlargements centre (0, 0) with scale factor k ≠ 0.",
          ],
          formulas: ["\\begin{pmatrix} \\cos\\theta & -\\sin\\theta \\\\ \\sin\\theta & \\cos\\theta\\end{pmatrix}"],
        },
        {
          code: "6.3",
          title: "Combined transformations",
          points: ["Find and use the matrix of a combination of transformations."],
        },
        {
          code: "6.4",
          title: "Inverse transformations",
          points: ["Find the inverse of a transformation when it exists.", "Use the determinant as an area scale factor."],
        },
      ],
    },
    {
      code: "7",
      title: "Series",
      subtopics: [
        {
          code: "7.1",
          title: "Sums of simple finite series",
          points: ["Use standard results to sum series such as Σr, Σr² and Σr(r² + 2).", "The method of differences is not required in FP1."],
          formulas: ["\\sum_{r=1}^n r = \\tfrac12 n(n+1)", "\\sum_{r=1}^n r^2 = \\tfrac16 n(n+1)(2n+1)", "\\sum_{r=1}^n r^3 = \\tfrac14 n^2(n+1)^2"],
        },
      ],
    },
    {
      code: "8",
      title: "Proof",
      subtopics: [
        {
          code: "8.1",
          title: "Proof by mathematical induction",
          points: [
            "Prove results by induction for sums of series, divisibility, general terms of sequences and powers of matrices.",
            "Write the basis, the assumption, the inductive step and a conclusion.",
          ],
        },
      ],
    },
  ],
};

export const FP2: UnitDef = {
  id: "WFM02",
  shortCode: "FP2",
  name: "Further Pure Mathematics 2",
  subjectId: "further-mathematics",
  level: "A2",
  kind: "pure",
  defaultStatus: "optional",
  statusNote: fpStatusNote,
  assumes: ["WMA11", "WMA12", "WMA13", "WMA14", "WFM01"],
  assessment: {
    paperCode: "WFM02/01",
    durationMinutes: 90,
    marks: 75,
    format: "Written paper of structured questions. All questions compulsory.",
    series: FM_SERIES,
    weighting: "33⅓% of IAS, 16⅔% of IAL",
  },
  verification: "spec-verified",
  verificationNote:
    "Compared line by line with the Pearson Edexcel IAL Mathematics, Further Mathematics and Pure Mathematics specification, Issue 3 (April 2019). Specification points are paraphrased. The specification numbers both polar coordinate points 7.1; they are listed here as 7.1 and 7.2.",
  teachingNotes: fpTeaching,
  topics: [
    {
      code: "1",
      title: "Inequalities",
      subtopics: [
        {
          code: "1.1",
          title: "Algebraic inequalities",
          points: [
            "Solve inequalities involving rational expressions, such as 1/(x − a) > x/(x − b), without multiplying by an expression of unknown sign.",
            "Solve inequalities involving the modulus sign, such as |x² − 1| > 2(x + 1).",
          ],
        },
      ],
    },
    {
      code: "2",
      title: "Series",
      subtopics: [
        {
          code: "2.1",
          title: "Method of differences",
          points: ["Sum finite series by the method of differences, using partial fractions such as 1/(r(r + 1)) = 1/r − 1/(r + 1)."],
        },
      ],
    },
    {
      code: "3",
      title: "Further complex numbers",
      subtopics: [
        {
          code: "3.1",
          title: "Euler's relation",
          points: ["Use e^(iθ) = cos θ + i sin θ, and write cos θ and sin θ in exponential form."],
          formulas: ["e^{i\\theta} = \\cos\\theta + i\\sin\\theta", "\\cos\\theta = \\tfrac12\\left(e^{i\\theta} + e^{-i\\theta}\\right)", "\\sin\\theta = \\tfrac{1}{2i}\\left(e^{i\\theta} - e^{-i\\theta}\\right)"],
        },
        {
          code: "3.2",
          title: "De Moivre's theorem",
          points: [
            "Prove de Moivre's theorem for any integer n.",
            "Express cos nθ and sin nθ in powers of sin θ and cos θ, and powers of sin θ and cos θ in terms of multiple angles.",
            "Find the nth roots of a complex number.",
          ],
          formulas: ["\\left[r(\\cos\\theta + i\\sin\\theta)\\right]^n = r^n(\\cos n\\theta + i\\sin n\\theta)"],
        },
        {
          code: "3.3",
          title: "Loci and regions in the Argand diagram",
          points: [
            "Sketch loci such as |z − a| = b, |z − a| = k|z − b|, arg(z − a) = β and arg((z − a)/(z − b)) = β.",
            "Shade regions such as |z − a| ≤ |z − b| and |z − a| ≤ b.",
          ],
        },
        {
          code: "3.4",
          title: "Transformations from the z-plane to the w-plane",
          points: ["Find the image of a locus under transformations such as w = z² and w = (az + b)/(cz + d), where a, b, c and d are complex."],
        },
      ],
    },
    {
      code: "4",
      title: "First order differential equations",
      subtopics: [
        {
          code: "4.1",
          title: "Separable equations",
          points: ["Form and solve first-order equations with separable variables.", "Find particular solutions and sketch members of the family of solution curves."],
        },
        {
          code: "4.2",
          title: "Integrating factor",
          points: ["Solve dy/dx + Py = Q, where P and Q are functions of x, using an integrating factor. The integrating factor may be quoted without proof."],
          formulas: ["\\text{IF} = e^{\\int P\\,dx}"],
        },
        {
          code: "4.3",
          title: "Reducible equations",
          points: ["Use a given substitution to reduce an equation to one of these types."],
        },
      ],
    },
    {
      code: "5",
      title: "Second order differential equations",
      subtopics: [
        {
          code: "5.1",
          title: "Linear equations with constant coefficients",
          points: [
            "Solve a d²y/dx² + b dy/dx + cy = f(x) where the auxiliary equation has real distinct, equal or complex roots.",
            "Find a complementary function and a particular integral when f(x) is k e^(px), A + Bx, p + qx + cx² or m cos ωx + n sin ωx, including cases such as d²y/dx² + 4y = sin 2x.",
            "Use initial conditions to find a particular solution.",
          ],
        },
        {
          code: "5.2",
          title: "Reducible equations",
          points: ["Use a given substitution to reduce an equation to this type."],
        },
      ],
    },
    {
      code: "6",
      title: "Maclaurin and Taylor series",
      subtopics: [
        {
          code: "6.1",
          title: "Higher derivatives",
          points: ["Find third and higher derivatives."],
        },
        {
          code: "6.2",
          title: "Maclaurin series",
          points: ["Derive and use Maclaurin series, including those for eˣ, sin x, cos x and ln(1 + x)."],
          formulas: ["f(x) = f(0) + xf'(0) + \\dfrac{x^2}{2!}f''(0) + \\dots"],
        },
        {
          code: "6.3",
          title: "Taylor series",
          points: ["Derive and use Taylor series, for example sin x in powers of (x − π)."],
          formulas: ["f(x) = f(a) + (x-a)f'(a) + \\dfrac{(x-a)^2}{2!}f''(a) + \\dots"],
        },
        {
          code: "6.4",
          title: "Series solutions of differential equations",
          points: ["Use the Taylor series method to find a series solution of a differential equation, for example up to the term in x⁴."],
        },
      ],
    },
    {
      code: "7",
      title: "Polar coordinates",
      subtopics: [
        {
          code: "7.1",
          title: "Polar curves",
          points: [
            "Use polar coordinates (r, θ) with r ≥ 0 and convert to and from Cartesian form.",
            "Sketch curves such as θ = α, r = p sec(α − θ), r = a, r = 2a cos θ, r = kθ, r = a(1 ± cos θ), r = a(3 + 2 cos θ), r = a cos 2θ and r² = a² cos 2θ.",
          ],
          formulas: ["x = r\\cos\\theta,\\ y = r\\sin\\theta"],
        },
        {
          code: "7.2",
          title: "Areas and tangents",
          points: ["Find areas enclosed by polar curves.", "Find tangents parallel or perpendicular to the initial line."],
          formulas: ["A = \\tfrac12\\int_\\alpha^\\beta r^2\\,d\\theta"],
        },
      ],
    },
  ],
};

export const FP3: UnitDef = {
  id: "WFM03",
  shortCode: "FP3",
  name: "Further Pure Mathematics 3",
  subjectId: "further-mathematics",
  level: "A2",
  kind: "pure",
  defaultStatus: "optional",
  statusNote: fpStatusNote,
  assumes: ["WMA11", "WMA12", "WMA13", "WMA14", "WFM01"],
  assessment: {
    paperCode: "WFM03/01",
    durationMinutes: 90,
    marks: 75,
    format: "Written paper of structured questions. All questions compulsory.",
    series: FM_SERIES,
    weighting: "33⅓% of IAS, 16⅔% of IAL",
  },
  verification: "spec-verified",
  verificationNote:
    "Compared line by line with the Pearson Edexcel IAL Mathematics, Further Mathematics and Pure Mathematics specification, Issue 3 (April 2019). Specification points are paraphrased.",
  teachingNotes: fpTeaching,
  topics: [
    {
      code: "1",
      title: "Hyperbolic functions",
      subtopics: [
        {
          code: "1.1",
          title: "Definitions, graphs and identities",
          points: [
            "Define the six hyperbolic functions in terms of exponentials, and know their graphs and properties.",
            "Derive and use identities such as cosh²x − sinh²x ≡ 1 and cosh²x + sinh²x ≡ cosh 2x.",
            "Solve equations such as a cosh x + b sinh x = c.",
          ],
          formulas: ["\\cosh x = \\tfrac12\\left(e^x + e^{-x}\\right)", "\\sinh x = \\tfrac12\\left(e^x - e^{-x}\\right)", "\\cosh^2 x - \\sinh^2 x = 1"],
        },
        {
          code: "1.2",
          title: "Inverse hyperbolic functions",
          points: ["Know the graphs and properties of the inverse hyperbolic functions.", "Prove and use their logarithmic forms."],
          formulas: ["\\operatorname{arsinh} x = \\ln\\left(x + \\sqrt{1+x^2}\\right)"],
        },
      ],
    },
    {
      code: "2",
      title: "Further coordinate systems",
      subtopics: [
        {
          code: "2.1",
          title: "The ellipse and hyperbola",
          points: [
            "Use the Cartesian equations x²/a² + y²/b² = 1 and x²/a² − y²/b² = 1.",
            "Use the parametric forms x = a cos t, y = b sin t for the ellipse, and x = a sec t, y = b tan t or x = a cosh t, y = b sinh t for the hyperbola.",
          ],
        },
        {
          code: "2.2",
          title: "Focus, directrix and eccentricity",
          points: ["Use the focus-directrix properties of the ellipse and hyperbola, including the eccentricity e.", "Find the foci (±ae, 0) and the directrices x = ±a/e."],
          formulas: ["b^2 = a^2(1 - e^2)\\ \\text{(ellipse)}", "b^2 = a^2(e^2 - 1)\\ \\text{(hyperbola)}"],
        },
        {
          code: "2.3",
          title: "Tangents and normals",
          points: ["Find tangents and normals to the ellipse and hyperbola.", "Know the condition for y = mx + c to be a tangent."],
        },
        {
          code: "2.4",
          title: "Loci",
          points: ["Solve simple locus problems involving these curves."],
        },
      ],
    },
    {
      code: "3",
      title: "Differentiation",
      subtopics: [
        {
          code: "3.1",
          title: "Hyperbolic functions",
          points: ["Differentiate hyperbolic functions and expressions involving them, such as tanh 3x and x sinh²x."],
        },
        {
          code: "3.2",
          title: "Inverse functions",
          points: ["Differentiate inverse trigonometric and inverse hyperbolic functions, such as arcsin x and artanh x²."],
        },
      ],
    },
    {
      code: "4",
      title: "Integration",
      subtopics: [
        {
          code: "4.1",
          title: "Hyperbolic functions",
          points: ["Integrate hyperbolic functions and expressions involving them."],
        },
        {
          code: "4.2",
          title: "Inverse functions",
          points: ["Integrate inverse trigonometric and hyperbolic functions, such as arsinh x and arctan x."],
        },
        {
          code: "4.3",
          title: "Hyperbolic and trigonometric substitutions",
          points: ["Integrate 1/√(a² − x²), 1/(a² + x²), 1/√(a² + x²) and 1/√(x² − a²) using suitable substitutions."],
        },
        {
          code: "4.4",
          title: "Integrals with quadratic surds",
          points: ["Use substitutions for integrals involving quadratic surds. In more complicated cases the substitution is given."],
        },
        {
          code: "4.5",
          title: "Reduction formulae",
          points: ["Derive and use simple reduction formulae, for example for ∫sinⁿx dx."],
        },
        {
          code: "4.6",
          title: "Arc length and surface area",
          points: ["Find arc lengths and areas of surfaces of revolution for curves in Cartesian or parametric form. Polar curves are not set."],
          formulas: ["s = \\int \\sqrt{1 + \\left(\\dfrac{dy}{dx}\\right)^2}\\,dx", "S = 2\\pi\\int y\\,\\sqrt{\\left(\\dfrac{dx}{dt}\\right)^2 + \\left(\\dfrac{dy}{dt}\\right)^2}\\,dt"],
        },
      ],
    },
    {
      code: "5",
      title: "Vectors",
      subtopics: [
        {
          code: "5.1",
          title: "Vector product and triple scalar product",
          points: ["Calculate a × b and a·b × c.", "Interpret |a × b| as an area and a·b × c as a volume."],
        },
        {
          code: "5.2",
          title: "Lines",
          points: [
            "Use the line equation (r − a) × b = 0 and equivalent Cartesian forms.",
            "Find the distance from a point to a plane, the line of intersection of two planes, and the shortest distance between two skew lines.",
          ],
        },
        {
          code: "5.3",
          title: "Planes",
          points: ["Use the plane equations r·n = p and r = a + sb + tc, and equivalent Cartesian forms."],
        },
      ],
    },
    {
      code: "6",
      title: "Further matrix algebra",
      subtopics: [
        {
          code: "6.1",
          title: "Linear transformations in two and three dimensions",
          points: ["Represent linear transformations of column vectors in two and three dimensions by matrices."],
        },
        {
          code: "6.2",
          title: "Combining transformations",
          points: ["Multiply matrices to combine transformations, where AB means apply B first, then A."],
        },
        {
          code: "6.3",
          title: "Transpose",
          points: ["Find the transpose of a matrix and use (AB)ᵀ = BᵀAᵀ."],
        },
        {
          code: "6.4",
          title: "3 × 3 determinants",
          points: ["Evaluate 3 × 3 determinants and identify singular and non-singular matrices."],
        },
        {
          code: "6.5",
          title: "Inverse of a 3 × 3 matrix",
          points: ["Find the inverse of a 3 × 3 matrix and use (AB)⁻¹ = B⁻¹A⁻¹."],
        },
        {
          code: "6.6",
          title: "Inverse transformations",
          points: ["Find the inverse of a transformation or combination of transformations when it exists."],
        },
        {
          code: "6.7",
          title: "Eigenvalues and eigenvectors",
          points: ["Find eigenvalues and eigenvectors of 2 × 2 and 3 × 3 matrices, normalising eigenvectors when asked."],
        },
        {
          code: "6.8",
          title: "Diagonalising symmetric matrices",
          points: ["Find an orthogonal matrix P such that PᵀAP is diagonal for a symmetric matrix A."],
        },
      ],
    },
  ],
};

export const S2: UnitDef = {
  id: "WST02",
  shortCode: "S2",
  name: "Statistics 2",
  subjectId: "further-mathematics",
  level: "A2",
  kind: "statistics",
  defaultStatus: "included",
  statusNote: "Applied unit for Further Mathematics.",
  assumes: ["WST01"],
  assessment: {
    paperCode: "WST02/01",
    durationMinutes: 90,
    marks: 75,
    format: "Written paper of structured questions set in context. Statistical tables and a formula booklet are provided.",
    series: APPLIED_SERIES,
    weighting: "33⅓% of IAS, 16⅔% of IAL",
  },
  verification: "spec-verified",
  verificationNote:
    "Compared line by line with the Pearson Edexcel IAL Mathematics, Further Mathematics and Pure Mathematics specification, Issue 3 (April 2019). Specification points are paraphrased.",
  teachingNotes: [
    "Define the random variable and its distribution with parameters (for example X ~ B(20, 0.3)).",
    "For hypothesis tests: state H₀ and H₁ with the parameter, give the critical region or p-value, and conclude in context without claiming proof.",
    "Show continuity corrections explicitly when approximating a discrete distribution with a Normal distribution.",
    "S2 builds on S1: do not reuse S1 methods where an S2 distribution is needed.",
  ],
  topics: [
    {
      code: "1",
      title: "The binomial and Poisson distributions",
      subtopics: [
        {
          code: "1.1",
          title: "Binomial and Poisson models",
          points: [
            "Use B(n, p) and Po(λ) to model real situations and comment critically on whether each model is appropriate.",
            "Find probabilities, including cumulative probabilities, by calculation or from tables.",
            "Use the additive property of the Poisson distribution: if events per minute ~ Po(λ), events per 5 minutes ~ Po(5λ).",
          ],
          formulas: ["P(X = r) = \\binom{n}{r}p^r(1-p)^{n-r}", "P(X = r) = \\dfrac{e^{-\\lambda}\\lambda^r}{r!}"],
        },
        {
          code: "1.2",
          title: "Mean and variance",
          points: ["Use the mean and variance of the binomial and Poisson distributions. Derivations are not required."],
          formulas: ["E(X) = np,\\ \\operatorname{Var}(X) = np(1-p)", "E(X) = \\operatorname{Var}(X) = \\lambda"],
        },
        {
          code: "1.3",
          title: "Poisson approximation to the binomial",
          points: ["Approximate B(n, p) by Po(np) when n is large and p is small, and say why the approximation is suitable."],
        },
      ],
    },
    {
      code: "2",
      title: "Continuous random variables",
      subtopics: [
        {
          code: "2.1",
          title: "Continuous random variables",
          points: ["Understand what a continuous random variable is."],
        },
        {
          code: "2.2",
          title: "Probability density and cumulative distribution functions",
          points: [
            "Find probabilities by integrating a probability density function f(x).",
            "Find and use the cumulative distribution function F(x₀) = P(X ≤ x₀).",
            "Functions are simple polynomials, possibly defined piecewise.",
          ],
          formulas: ["P(a < X \\le b) = \\int_a^b f(x)\\,dx", "F(x_0) = \\int_{-\\infty}^{x_0} f(x)\\,dx"],
        },
        {
          code: "2.3",
          title: "Linking density and distribution functions",
          points: ["Find f(x) from F(x) by differentiating, and F(x) from f(x) by integrating."],
          formulas: ["f(x) = \\dfrac{d}{dx}F(x)"],
        },
        {
          code: "2.4",
          title: "Mean and variance",
          points: ["Find the mean and variance of a continuous random variable."],
          formulas: ["E(X) = \\int x f(x)\\,dx", "\\operatorname{Var}(X) = \\int x^2 f(x)\\,dx - [E(X)]^2"],
        },
        {
          code: "2.5",
          title: "Mode, median and quartiles",
          points: ["Find the mode, median and quartiles of a continuous random variable."],
        },
      ],
    },
    {
      code: "3",
      title: "Continuous distributions",
      subtopics: [
        {
          code: "3.1",
          title: "The continuous uniform distribution",
          points: ["Use the continuous uniform (rectangular) distribution.", "Derive its mean, variance and cumulative distribution function."],
          formulas: ["E(X) = \\dfrac{a+b}{2}", "\\operatorname{Var}(X) = \\dfrac{(b-a)^2}{12}"],
        },
        {
          code: "3.2",
          title: "Normal approximations",
          points: ["Approximate the binomial and Poisson distributions by a Normal distribution, applying a continuity correction."],
        },
      ],
    },
    {
      code: "4",
      title: "Hypothesis tests",
      subtopics: [
        {
          code: "4.1",
          title: "Populations and samples",
          points: ["Use the terms population, census, sample, sampling unit and sampling frame.", "Give advantages and disadvantages of a census and of a sample survey."],
        },
        {
          code: "4.2",
          title: "Statistics and sampling distributions",
          points: ["Understand what a statistic is and what its sampling distribution is."],
        },
        {
          code: "4.3",
          title: "Hypothesis tests",
          points: ["Understand and interpret a hypothesis test, with null and alternative hypotheses.", "Use tests to refine mathematical models."],
        },
        {
          code: "4.4",
          title: "Critical regions",
          points: ["Find critical regions and use a statistic as a test statistic.", "State the actual significance level of a test."],
        },
        {
          code: "4.5",
          title: "One-tailed and two-tailed tests",
          points: ["Choose and carry out one-tailed and two-tailed tests."],
        },
        {
          code: "4.6",
          title: "Tests for a binomial proportion and a Poisson mean",
          points: [
            "Test the parameter p of a binomial distribution and the mean of a Poisson distribution, using tables or direct calculation.",
            "Use a Normal approximation in tests for p when appropriate, and state conclusions in context.",
          ],
        },
      ],
    },
  ],
};

export const M2: UnitDef = {
  id: "WME02",
  shortCode: "M2",
  name: "Mechanics 2",
  subjectId: "further-mathematics",
  level: "A2",
  kind: "mechanics",
  defaultStatus: "included",
  statusNote: "Applied unit for Further Mathematics.",
  assumes: ["WME01", "WMA11", "WMA12"],
  assessment: {
    paperCode: "WME02/01",
    durationMinutes: 90,
    marks: 75,
    format: "Written paper of structured questions set in physical contexts. Use g = 9.8 m s⁻² unless told otherwise.",
    series: APPLIED_SERIES,
    weighting: "33⅓% of IAS, 16⅔% of IAL",
  },
  verification: "spec-verified",
  verificationNote:
    "Compared line by line with the Pearson Edexcel IAL Mathematics, Further Mathematics and Pure Mathematics specification, Issue 3 (April 2019). Specification points are paraphrased.",
  teachingNotes: [
    "Use calculus for variable acceleration; constant acceleration formulae only apply when acceleration is constant.",
    "For energy questions, write the work-energy equation with each term named before substituting.",
    "For collisions, draw before and after diagrams with directions and use both conservation of momentum and Newton's law of restitution.",
    "M2 builds on M1: moments problems now include ladders and friction at more than one contact.",
  ],
  topics: [
    {
      code: "1",
      title: "Kinematics of a particle moving in a straight line or plane",
      subtopics: [
        {
          code: "1.1",
          title: "Motion in a vertical plane",
          points: ["Model motion in a vertical plane with constant acceleration, for example under gravity."],
        },
        {
          code: "1.2",
          title: "Projectiles",
          points: ["Solve simple projectile problems by treating horizontal and vertical motion separately.", "Find time of flight, range, greatest height and the velocity at a point."],
        },
        {
          code: "1.3",
          title: "Variable acceleration",
          points: ["Find velocity and acceleration when displacement is a function of time.", "Set up and solve dx/dt = f(t) or dv/dt = g(t) using calculus from P1 to P4."],
          formulas: ["v = \\dfrac{dx}{dt}", "a = \\dfrac{dv}{dt}", "x = \\int v\\,dt"],
        },
        {
          code: "1.4",
          title: "Calculus with vectors",
          points: ["Differentiate and integrate a vector with respect to time, for example to find velocity and acceleration from r = f(t)i + g(t)j."],
        },
      ],
    },
    {
      code: "2",
      title: "Centres of mass",
      subtopics: [
        {
          code: "2.1",
          title: "Discrete mass distributions",
          points: ["Find the centre of mass of particles in one and two dimensions."],
          formulas: ["\\bar x = \\dfrac{\\sum m_i x_i}{\\sum m_i}"],
        },
        {
          code: "2.2",
          title: "Plane figures and composite figures",
          points: [
            "Find centres of mass of uniform plane figures and simple composite figures, using symmetry where possible.",
            "Quote results from the formula booklet without proof. Integration is not required.",
          ],
        },
        {
          code: "2.3",
          title: "Equilibrium of a lamina",
          points: ["Solve equilibrium problems for a lamina suspended from a fixed point, free to rotate about a fixed horizontal axis, or resting on an inclined plane."],
        },
      ],
    },
    {
      code: "3",
      title: "Work and energy",
      subtopics: [
        {
          code: "3.1",
          title: "Energy, work and power",
          points: [
            "Use kinetic and potential energy, work done and power.",
            "Apply the work-energy principle and conservation of mechanical energy, including motion against a constant resistance and on inclined planes.",
          ],
          formulas: ["\\text{KE} = \\tfrac12 mv^2", "\\text{PE} = mgh", "P = Fv"],
        },
      ],
    },
    {
      code: "4",
      title: "Collisions",
      subtopics: [
        {
          code: "4.1",
          title: "Momentum and impulse as vectors",
          points: ["Treat momentum and impulse as vectors.", "Apply conservation of linear momentum."],
          formulas: ["\\mathbf{I} = m\\mathbf{v} - m\\mathbf{u}"],
        },
        {
          code: "4.2",
          title: "Direct impact and restitution",
          points: ["Apply Newton's law of restitution to direct impacts, using 0 ≤ e ≤ 1.", "Find the loss of mechanical energy in an impact."],
          formulas: ["e = \\dfrac{\\text{speed of separation}}{\\text{speed of approach}}"],
        },
        {
          code: "4.3",
          title: "Successive impacts",
          points: ["Solve problems with successive impacts of up to three particles, or two particles and a smooth plane surface. Impacts with a plane are not oblique."],
        },
      ],
    },
    {
      code: "5",
      title: "Statics of rigid bodies",
      subtopics: [
        {
          code: "5.1",
          title: "Moment of a force",
          points: ["Find the moment of a force about a point, including forces that are not perpendicular to the body."],
        },
        {
          code: "5.2",
          title: "Equilibrium of rigid bodies",
          points: [
            "Solve equilibrium problems with parallel and non-parallel coplanar forces.",
            "Include rods and ladders against smooth or rough walls and on smooth or rough ground.",
          ],
        },
      ],
    },
  ],
};

export const D1: UnitDef = {
  id: "WDM11",
  shortCode: "D1",
  name: "Decision Mathematics 1",
  subjectId: "further-mathematics",
  level: "AS",
  kind: "decision",
  defaultStatus: "included",
  statusNote: "Applied unit for Further Mathematics.",
  assessment: {
    paperCode: "WDM11/01",
    durationMinutes: 90,
    marks: 75,
    format: "Written paper with a separate answer book containing printed diagrams and tables. All questions compulsory.",
    series: FM_SERIES,
    weighting: "33⅓% of IAS, 16⅔% of IAL",
  },
  verification: "spec-verified",
  verificationNote:
    "Compared line by line with the Pearson Edexcel IAL Mathematics, Further Mathematics and Pure Mathematics specification, Issue 3 (April 2019). Specification points are paraphrased.",
  teachingNotes: [
    "Show every stage of an algorithm in the form the question asks for (for example the order arcs are added in Kruskal's algorithm, or working values at each vertex in Dijkstra's algorithm).",
    "State results clearly: the total weight, the route, the critical path, the optimal value.",
    "Answers are written in an answer book with printed diagrams; describe in words what you would draw when typing.",
  ],
  topics: [
    {
      code: "1",
      title: "Algorithms",
      subtopics: [
        {
          code: "1.1",
          title: "Algorithms, flow charts and text",
          points: [
            "Understand what an algorithm is and carry out one given as a flow chart or in words, recording each step.",
            "Find the middle item of a list with the specification's rule: position ½(N + 1) when N is odd and ½(N + 2) when N is even.",
            "The order (efficiency) of an algorithm is not required.",
          ],
        },
        {
          code: "1.2",
          title: "Bin packing, sorting and searching",
          points: [
            "Apply bin packing algorithms such as first-fit, first-fit decreasing and full-bin packing, and find a lower bound for the number of bins.",
            "Sort a list with a bubble sort and with a quick sort, choosing the middle item as the pivot.",
            "Search an ordered list with a binary search.",
          ],
        },
      ],
    },
    {
      code: "2",
      title: "Algorithms on graphs",
      summary:
        "Know the terms in the D1 glossary: graph, vertex, edge, subgraph, weighted graph (network), degree or valency, odd and even vertices, path, cycle, connected, digraph, tree, spanning tree, minimum spanning tree and complete graph.",
      subtopics: [
        {
          code: "2.1",
          title: "Minimum spanning trees",
          points: [
            "Find a minimum spanning tree (minimum connector) with Prim's and Kruskal's algorithms.",
            "Apply Prim's algorithm to a distance matrix.",
            "Draw a network from a matrix and write down the matrix for a network.",
          ],
        },
        {
          code: "2.2",
          title: "Dijkstra's algorithm",
          points: ["Find the shortest path between two vertices with Dijkstra's algorithm, showing the order of labelling and working values."],
        },
      ],
    },
    {
      code: "3",
      title: "Algorithms on graphs II",
      summary:
        "Glossary terms for this topic: walk, tour, the classical and practical travelling salesman problems, and the triangle inequality.",
      subtopics: [
        {
          code: "3.1",
          title: "Route inspection (Chinese postman)",
          points: [
            "Find the shortest route that travels along every edge at least once and returns to the start vertex.",
            "Networks have up to four odd nodes. Consider every pairing of odd nodes by inspection. Floyd's algorithm is not required.",
          ],
        },
        {
          code: "3.2",
          title: "Travelling salesman problems",
          points: [
            "Distinguish the practical problem, where vertices may be revisited, from the classical problem, where each vertex is visited once.",
            "Use the triangle inequality for complete graphs in the classical problem.",
            "Use short cuts to improve an upper bound.",
          ],
        },
        {
          code: "3.3",
          title: "Upper and lower bounds",
          points: [
            "Find an upper bound from a minimum spanning tree (doubling its weight, then using short cuts).",
            "Find a lower bound by removing a vertex, finding a minimum spanning tree of the rest, and adding the two shortest edges to the removed vertex.",
            "Convert a network into a complete network of shortest distances.",
          ],
        },
        {
          code: "3.4",
          title: "Nearest neighbour algorithm",
          points: ["Use the nearest neighbour algorithm to find a tour and an upper bound."],
        },
      ],
    },
    {
      code: "4",
      title: "Critical path analysis",
      subtopics: [
        {
          code: "4.1",
          title: "Activity networks",
          points: [
            "Draw an activity-on-arc network from a precedence table, which lists immediate predecessors only.",
            "Use dummy activities where they are needed.",
          ],
        },
        {
          code: "4.2",
          title: "Precedence tables",
          points: ["Complete a precedence table from a given activity network."],
        },
        {
          code: "4.3",
          title: "Critical path",
          points: [
            "Find earliest and latest event times with forward and backward passes.",
            "Find earliest and latest start and finish times for activities, and identify the critical path.",
          ],
        },
        {
          code: "4.4",
          title: "Float, Gantt charts and scheduling",
          points: [
            "Calculate total float.",
            "Draw and interpret Gantt (cascade) charts.",
            "Schedule activities with a given number of workers, or find the minimum number of workers needed.",
          ],
          formulas: ["F(i, j) = l_j - e_i - \\text{duration}(i, j)"],
        },
      ],
    },
    {
      code: "5",
      title: "Linear programming",
      subtopics: [
        {
          code: "5.1",
          title: "Formulating linear programs",
          points: ["Define decision variables, and write the objective function and constraints for a problem in context."],
        },
        {
          code: "5.2",
          title: "Graphical solution",
          points: ["Draw constraints and identify the feasible region for two-variable problems.", "Find the optimal point with the objective line (ruler) method and with the vertex method."],
        },
        {
          code: "5.3",
          title: "Integer solutions",
          points: ["Find the best solution when the variables must take integer values."],
        },
      ],
    },
  ],
};

export const furtherMathematics: SubjectDef = {
  id: "further-mathematics",
  name: "Further Mathematics",
  qualification: "Pearson Edexcel International Advanced Level in Further Mathematics",
  qualificationCode: "YFM01",
  asCode: "XFM01",
  specification: "International Advanced Level Mathematics, Further Mathematics and Pure Mathematics (first teaching September 2018)",
  specificationUrl:
    "https://qualifications.pearson.com/en/qualifications/edexcel-international-advanced-levels/mathematics-2018.html",
  structure: [
    "Six units. FP1 is compulsory, plus FP2 or FP3, plus four further units from FP2, FP3, M1–M3, S1–S3 and D1.",
    "Units counted for Mathematics (here S1 and M1) cannot be counted again.",
    "Configured applied units: S2, M2 and D1.",
    "The sixth unit is FP2, FP3, M3 or S3. FP2 and FP3 start as Maybe until you confirm them on the Subjects page. M3 and S3 are not in this app.",
  ],
  units: [FP1, FP2, FP3, S2, M2, D1],
};
