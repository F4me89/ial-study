## Complex numbers and the Argand diagram [1.1, 1.3]

### Definitions
For $z = a + bi$, with $a$ and $b$ real and $i^2 = -1$:

| Word | Meaning |
|---|---|
| **Real part** | $\text{Re}(z) = a$ |
| **Imaginary part** | $\text{Im}(z) = b$, with no $i$ |
| **Conjugate** | $z^* = a - bi$ |
| **Modulus** | $\lvert z \rvert = \sqrt{a^2 + b^2}$, the distance from O |
| **Argument** | the angle from the **positive real axis**, anticlockwise |

**Modulus-argument form**, with $r = \lvert z \rvert$ and $\theta = \arg z$:

$$z = r(\cos\theta + i\sin\theta)$$

None of these is in the booklet.

### Method: argument
1. **Sketch** the point.
2. Find the acute angle $\alpha = \tan^{-1}\left\lvert \dfrac ba \right\rvert$
3. Use the quadrant. Give the answer in $-\pi < \theta \leq \pi$ and in **radians**, unless told otherwise.

| Quadrant | $a$, $b$ | $\arg z$ |
|---|---|---|
| 1st | $+$, $+$ | $\alpha$ |
| 2nd | $-$, $+$ | $\pi - \alpha$ |
| 3rd | $-$, $-$ | $-(\pi - \alpha)$ |
| 4th | $+$, $-$ | $-\alpha$ |

### Argand diagram
- Real axis across, imaginary axis up. **Label** both.
- $a + bi$ is the point $(a, b)$ or the vector from O to it.
- $z$ and $z^*$ are **reflections** in the real axis.
- $z_1 + z_2$ completes a **parallelogram** with O.
- $\lvert z_1 - z_2 \rvert$ is the **distance** between the two points.
- $-z$ is $z$ rotated by 180° about O.

### Common mistakes
- $\arg(-2 + 3i)$ given as $\tan^{-1}\left(-\dfrac32\right)$. The calculator gives the wrong quadrant.
- Axes labelled the wrong way round.
- Conjugate roots drawn at different distances from the real axis.
- Points out of proportion. The point furthest from an axis must look furthest.
- $\sqrt{a^2 + (bi)^2}$ for the modulus. There is no $i$ in it.
- Degrees when radians are needed.

### Worked example
Write $z = -2 + 2\sqrt3\,i$ in modulus-argument form.
- $\lvert z \rvert = \sqrt{4 + 12} = 4$
- $\alpha = \tan^{-1}\dfrac{2\sqrt3}{2} = \dfrac{\pi}{3}$
- 2nd quadrant: $\arg z = \pi - \dfrac{\pi}{3} = \dfrac{2\pi}{3}$

$$z = 4\left(\cos\frac{2\pi}{3} + i\sin\frac{2\pi}{3}\right)$$

Sources: Pearson IAL Mathematics specification Issue 3, FP1 points 1.1 and 1.3. Mark schemes and examiner reports WFM01 January 2020 Q4, October 2020 Q3, June 2021 Q5, October 2021 Q4, January 2022 Q2, June 2022 Q1, January 2023 Q3, June 2023 Q6, January 2024 Q2 and Q9, June 2024 Q2, January 2025 Q4, June 2025 Q5.

## Calculating with complex numbers [1.2]

### Rules
- **Add or subtract**: real parts together, imaginary parts together.
- **Multiply**: expand the brackets. Replace $i^2$ with $-1$.
- **Divide**: multiply top and bottom by the **conjugate of the bottom**.
- **Equal** complex numbers have equal real parts **and** equal imaginary parts.

### Facts to learn

$$zz^* = a^2 + b^2 = \lvert z \rvert^2$$
$$\lvert z_1z_2 \rvert = \lvert z_1 \rvert\,\lvert z_2 \rvert$$

$$\left\lvert \frac{z_1}{z_2} \right\rvert = \frac{\lvert z_1 \rvert}{\lvert z_2 \rvert}$$

- $z + z^* = 2a$, which is real
- $z - z^* = 2bi$, which is imaginary
- $i^3 = -i$ and $i^4 = 1$

You do not need the rule for the argument of a product in FP1.

### Method: equations with $z$ and $z^*$
1. Let $z = x + yi$, so $z^* = x - yi$.
2. Expand and collect.
3. Compare **real** parts. Compare **imaginary** parts.
4. Solve the two equations.

### Method: square root of a complex number
1. Let $(a + bi)^2 = p + qi$, with $a$, $b$ **real**.
2. $a^2 - b^2 = p$ and $2ab = q$
3. Substitute $b = \dfrac{q}{2a}$ and solve the quadratic in $a^2$.
4. Reject a negative value of $a^2$. There are **two** answers.

### Common mistakes
- $(3i)^2 = 9$. It is $-9$.
- No working. "Show all stages" means a calculator answer scores nothing. Show the multiplication by the conjugate.
- $\lvert z \rvert$ treated as "make it positive". The modulus of $3 - 4i$ is 5.
- Bottom line of a division as $a^2 - b^2$. It is $a^2 + b^2$.
- Real and imaginary parts mixed in one equation.
- An answer such as $\dfrac{7 + 17i}{13}$ when the question asks for $a + bi$. Split it.

### Worked example
**1.** Write $\dfrac{5 + i}{2 - 3i}$ in the form $a + bi$.
- $\dfrac{(5 + i)(2 + 3i)}{(2 - 3i)(2 + 3i)} = \dfrac{10 + 15i + 2i + 3i^2}{4 + 9}$
- $= \dfrac{7 + 17i}{13} = \dfrac{7}{13} + \dfrac{17}{13}i$

**2.** Solve $z + 2z^* = 9 - 4i$.
- $x + yi + 2x - 2yi = 3x - yi$
- Real: $3x = 9$. Imaginary: $-y = -4$.
- $z = 3 + 4i$

**3.** Find the square roots of $5 - 12i$.
- $a^2 - b^2 = 5$ and $ab = -6$
- $a^2 - \dfrac{36}{a^2} = 5$, so $a^4 - 5a^2 - 36 = 0$
- $(a^2 - 9)(a^2 + 4) = 0$, so $a = \pm3$, $b = \mp2$
- Answers: $3 - 2i$ and $-3 + 2i$

Sources: Pearson IAL Mathematics specification Issue 3, FP1 point 1.2. Mark schemes and examiner reports WFM01 January 2021 Q6, June 2021 Q2, June 2023 Q6, June 2024 Q4. Square roots are an application of comparing parts, not named in the specification.

## Complex roots of polynomials [1.4, 1.5, 1.6]

### The main fact
If the coefficients are **real** and $p + qi$ is a root, then $p - qi$ is also a root. Complex roots come in **conjugate pairs**.

| Degree | Possible roots |
|---|---|
| **Quadratic** | 2 real, or 1 pair |
| **Cubic** | 3 real, or 1 real and 1 pair |
| **Quartic** | 4 real, or 2 real and 1 pair, or 2 pairs |

A cubic always has **at least one real root**.

### Quadratics
If $b^2 - 4ac < 0$, use the formula with $\sqrt{-k} = i\sqrt{k}$, or complete the square:
$z^2 + 2z + 10 = 0$ gives $(z + 1)^2 = -9$, so $z = -1 \pm 3i$.

### From a pair to a quadratic factor
For roots $p \pm qi$:

$$z^2 - 2pz + (p^2 + q^2)$$

This is $z^2 - (\text{sum})z + (\text{product})$. Learn it.

### Method: given one complex root
1. Write down the **conjugate** root.
2. Make the quadratic factor.
3. Find the other factor by **comparing coefficients** or by division.
4. Solve the other factor $= 0$.
5. **List all** the roots.

### Method: given a real root $a$
Take out $(z - a)$. If two real roots are given, take out both. Then solve the quadratic that is left.

### Unknown coefficients
Multiply out the factors and compare with $f(z)$. This is quicker than putting the complex root into $f(z)$. If you do substitute, set the real part **and** the imaginary part equal to 0.

### Common mistakes
- Stopping at the quadratic factors. "Solve completely" means state the **roots**.
- Constant term $p^2 - q^2$ in the quadratic factor. For $5 \pm i$ it is $25 + 1 = 26$.
- Root $-3$ written for the factor $(z - 3)$.
- A factor $2z - 1$ found, but the root $\frac12$ not stated.
- Imaginary roots drawn on the **real** axis of an Argand diagram.
- Leading coefficient forgotten. If $f(z)$ starts with $6z^3$, the factors must multiply to $6z^3$.

### Worked example
$f(z) = z^4 - 2z^3 + 7z^2 - 30z + 50$. Given that $2 + i$ is a root, solve $f(z) = 0$.
- $2 - i$ is also a root. Sum 4, product $4 + 1 = 5$.
- Factor: $z^2 - 4z + 5$
- $f(z) = (z^2 - 4z + 5)(z^2 + Az + 10)$, since $5 \times 10 = 50$
- $z^3$ terms: $A - 4 = -2$, so $A = 2$
- Check $z$: $5A - 40 = -30$. Correct.
- $z^2 + 2z + 10 = 0$ gives $z = -1 \pm 3i$

Roots: $2 + i$, $2 - i$, $-1 + 3i$, $-1 - 3i$

Sources: Pearson IAL Mathematics specification Issue 3, FP1 points 1.4 to 1.6. Mark schemes and examiner reports WFM01 June 2019 Q7, January 2020 Q2, January 2021 Q2, October 2021 Q4, January 2022 Q4, June 2022 Q4, January 2023 Q3, June 2023 Q2, January 2024 Q2, January 2025 Q4, June 2025 Q7.

## Roots of quadratic equations [2.1, 2.2, 2.3]

### Learn this
For $ax^2 + bx + c = 0$ with roots $\alpha$ and $\beta$:

$$\alpha + \beta = -\frac ba \qquad \alpha\beta = \frac ca$$

It is **not** in the booklet.

### Identities

| Expression | In terms of sum and product |
|---|---|
| $\alpha^2 + \beta^2$ | $(\alpha+\beta)^2 - 2\alpha\beta$ |
| $\alpha^3 + \beta^3$ | $(\alpha+\beta)^3 - 3\alpha\beta(\alpha+\beta)$ |
| $(\alpha - \beta)^2$ | $(\alpha+\beta)^2 - 4\alpha\beta$ |
| $\dfrac1\alpha + \dfrac1\beta$ | $\dfrac{\alpha+\beta}{\alpha\beta}$ |
| $\dfrac\alpha\beta + \dfrac\beta\alpha$ | $\dfrac{\alpha^2+\beta^2}{\alpha\beta}$ |

Also useful:
- $\alpha^2\beta + \alpha\beta^2 = \alpha\beta(\alpha + \beta)$
- $\alpha^4 + \beta^4 = (\alpha^2 + \beta^2)^2 - 2(\alpha\beta)^2$

### Method: equation with new roots
1. Write $\alpha + \beta$ and $\alpha\beta$ from the first equation.
2. Find the **new sum**. Put it over one denominator, then use the identities.
3. Find the **new product**. Multiply out and simplify.
4. Write $x^2 - (\text{new sum})x + (\text{new product}) = 0$
5. Multiply **every term** to get **integer** coefficients.

### Common mistakes
- $\alpha + \beta = +\dfrac ba$. The sum has a minus sign.
- Solving the equation when told "**without solving**". This scores no marks.
- Leaving out **= 0**. An equation was asked for.
- $+$ (sum) in the new equation. It is $-$ (sum), $+$ (product).
- Fractions left when the question says integers.
- Roots given as $\dfrac1p$ and $\dfrac1q$, but used as $p$ and $q$.
- $\alpha^2 + \beta^2$ written as $(\alpha + \beta)^2$.
- Not using an answer from part (a) in part (b).

### Worked example
$2x^2 - 5x + 4 = 0$ has roots $\alpha$ and $\beta$. Without solving it:

**(a)** Find $\alpha^2 + \beta^2$ and $\alpha^3 + \beta^3$.
- $\alpha + \beta = \dfrac52$ and $\alpha\beta = 2$
- $\alpha^2 + \beta^2 = \dfrac{25}{4} - 4 = \dfrac94$
- $\alpha^3 + \beta^3 = \dfrac{125}{8} - 3(2)\left(\dfrac52\right) = \dfrac58$

**(b)** Find an equation with integer coefficients and roots $\dfrac{\alpha}{\beta}$ and $\dfrac{\beta}{\alpha}$.
- Sum: $\dfrac{\alpha^2 + \beta^2}{\alpha\beta} = \dfrac94 \div 2 = \dfrac98$
- Product: $\dfrac\alpha\beta \times \dfrac\beta\alpha = 1$
- $x^2 - \dfrac98x + 1 = 0$
- $8x^2 - 9x + 8 = 0$

Sources: Pearson IAL Mathematics specification Issue 3, FP1 points 2.1 to 2.3. Mark schemes and examiner reports WFM01 June 2019 Q6, January 2020 Q7, October 2020 Q2, January 2021 Q4, October 2021 Q3 and Q6, January 2022 Q6, June 2022 Q5, January 2023 Q5, June 2023 Q5, January 2024 Q5, June 2024 Q5, January 2025 Q3, June 2025 Q6.

## Numerical solution of equations [3.1]

### Show there is a root
1. Work out $f(a)$ and $f(b)$. **Write the values.**
2. Conclude: "**sign change**, and $f(x)$ is **continuous**, so there is a root between $a$ and $b$."

All three parts are needed: sign change, continuous, root.

### Interval bisection
Find $f$ at the **middle** of the interval. Keep the half where the sign changes. Repeat. State the final interval.

### Linear interpolation
Join the points $(a, f(a))$ and $(b, f(b))$ with a straight line. It crosses the axis at $\alpha$. By similar triangles, with **positive** lengths:

$$\frac{\alpha - a}{\lvert f(a) \rvert} = \frac{b - \alpha}{\lvert f(b) \rvert}$$

Not in the booklet. Learn it or draw the triangles.

### Newton-Raphson
**In the booklet**:

$$x_{n+1} = x_n - \frac{f(x_n)}{f'(x_n)}$$

1. Differentiate. Write $f'(x)$ down.
2. Show $x_0 - \dfrac{f(x_0)}{f'(x_0)}$ with numbers in it.
3. Round as asked.

It **fails** if $f'(x_0) = 0$. The tangent is parallel to the $x$-axis, so it never meets it.

### Common mistakes
- "Continuous" missing from the conclusion.
- A **negative** length in linear interpolation. Change its sign.
- Giving $\alpha - a$ as the answer. Add $a$.
- Calculator in **degrees** with $\sin x$ or $\cos x$. Use radians.
- Only the final value, with no method. If it is wrong, it scores 0.
- 3 significant figures given instead of 3 decimal places.
- Rounding too early.
- A sign slip when differentiating a term such as $-\dfrac{3}{x^2}$.

### Worked example
$f(x) = x^3 - 3x - 5$

**Root in [2, 3]**: $f(2) = -3$, $f(3) = 13$. Sign change, and $f(x)$ is continuous, so there is a root.

**Bisection, twice**
- $f(2.5) = 3.125 > 0$, so the root is in $[2, 2.5]$
- $f(2.25) = -0.359\ldots < 0$, so it is in $[2.25, 2.5]$

**Interpolation on [2, 3]**
- $\dfrac{\alpha - 2}{3} = \dfrac{3 - \alpha}{13}$
- $13\alpha - 26 = 9 - 3\alpha$
- $\alpha = \dfrac{35}{16} = 2.19$ (2 d.p.)

**Newton-Raphson, $x_0 = 2.3$**
- $f'(x) = 3x^2 - 3$
- $x_1 = 2.3 - \dfrac{0.267}{12.87} = 2.279$ (3 d.p.)

Sources: Pearson IAL Mathematics specification Issue 3, FP1 point 3.1. Mark schemes and examiner reports WFM01 June 2019 Q1, January 2020 Q5, October 2020 Q1, January 2021 Q1, June 2021 Q1, October 2021 Q2, January 2022 Q8, June 2022 Q2, January 2023 Q4, June 2023 Q7, January 2024 Q6, June 2024 Q3, January 2025 Q2, June 2025 Q3.

## Parabola and rectangular hyperbola [4.1, 4.2, 4.3]

### The curves

| | Parabola | Rectangular hyperbola |
|---|---|---|
| **Equation** | $y^2 = 4ax$ | $xy = c^2$ |
| **General point** | $(at^2, 2at)$ | $\left(ct, \dfrac ct\right)$ |
| **Shape** | opens to the right; symmetrical about the $x$-axis | two parts, in the 1st and 3rd quadrants |
| **Focus** | $(a, 0)$ | not required |
| **Directrix** | $x = -a$ | not required |
| **Asymptotes** | none | $x = 0$ and $y = 0$ |

These **are in the booklet**.

### Focus and directrix
A parabola is the set of points that are the **same distance** from the **focus** S and from the **directrix**.

For a point P on the curve, with M the foot of the perpendicular from P to the directrix:

$$PS = PM = x_P + a$$

This is often the quickest way to a distance.

### Methods
- **Find $a$**: compare with $4ax$. For $y^2 = 12x$, $4a = 12$, so $a = 3$.
- **Parametric to Cartesian**: remove $t$. $x = 6t$, $y = \dfrac6t$ gives $xy = 36$.
- **Where a line meets the curve**: put the **general point** into the line. You get a quadratic in $t$.
- **Always sketch**: mark S, the directrix and the points.

### Areas of triangles
Use a side on or parallel to an **axis** as the base. The height is then a difference of coordinates. If a point is below the $x$-axis, use the **positive** length.

### Common mistakes
- $a$ given as 12 for $y^2 = 12x$.
- Directrix written as $y = -a$ or as "$-a$". It is a **line**: $x = -a$.
- Negative $y$ missed. $y^2 = 144$ gives **two** points.
- Distance by a long square root when $PS = x + a$ is enough.
- The wrong triangle. A sketch prevents this.
- Missing a step before a given answer. Show the substitution.

### Worked example
The parabola $y^2 = 12x$ has focus S. P is on the curve, above the $x$-axis, and $PS = 15$. M is the foot of the perpendicular from P to the directrix.
- $a = 3$, so S is $(3, 0)$ and the directrix is $x = -3$
- $PS = PM$: $x + 3 = 15$, so $x = 12$
- $y^2 = 144$ and $y > 0$, so P is $(12, 12)$
- M is $(-3, 12)$

**Area of triangle PSM**: base $PM = 15$, height 12.

$$\tfrac12 \times 15 \times 12 = 90$$

**Value of $t$ at P**: $2at = 6t = 12$, so $t = 2$. Check: $3t^2 = 12$.

Sources: Pearson IAL Mathematics specification Issue 3, FP1 points 4.1 to 4.3, and the IAL formulae booklet. Mark schemes and examiner reports WFM01 January 2019 Q1, October 2020 Q7, June 2021 Q4, January 2022 Q3, January 2023 Q8, June 2023 Q8, January 2024 Q3, January 2025 Q6, June 2025 Q9.

## Tangents and normals to these curves [4.4]

### Gradients
**Parabola**: $y = 2a^{\frac12}x^{\frac12}$

$$\frac{dy}{dx} = a^{\frac12}x^{-\frac12} = \frac1t \text{ at } (at^2, 2at)$$

**Hyperbola**: $y = c^2x^{-1}$

$$\frac{dy}{dx} = -\frac{c^2}{x^2} = -\frac{1}{t^2} \text{ at } \left(ct, \tfrac ct\right)$$

### The four results

| Curve | Tangent | Normal |
|---|---|---|
| $y^2 = 4ax$ | $ty = x + at^2$ | $y + tx = 2at + at^3$ |
| $xy = c^2$ | $x + t^2y = 2ct$ | $t^3x - ty = c(t^4 - 1)$ |

They are **not in the booklet**. Questions often say "show that", so learn the method. Use the results as a check.

### Method
1. Differentiate. Show it.
2. Put in the point to get the gradient $m$.
3. For a normal, use $-\dfrac1m$.
4. Use $y - y_1 = m(x - x_1)$.
5. Multiply out. Show **one more line** before the given answer.

### Where a line meets the curve again
Solve the line with the curve. You already know **one** root: the point you started from. So the quadratic factorises.

### Common mistakes
- Tangent gradient used for the normal, or the reverse.
- $c^2$ or $a$ treated as a variable. They are **constants**.
- Stopping with $x$ when the question wants the **point**.
- Giving the starting point as the second intersection.
- Midpoint with a minus sign. It is $\left(\dfrac{x_1 + x_2}{2}, \dfrac{y_1 + y_2}{2}\right)$.
- Squaring $4x - 30 = 6\sqrt x$ term by term.
- Proving a given result by working backwards from it.

### Worked example
**1.** P$(1, 4)$ is on $y^2 = 16x$. The normal at P meets the curve again at Q. Find Q.
- $y = 4x^{\frac12}$, so $\dfrac{dy}{dx} = 2x^{-\frac12} = 2$ at P
- Normal: $y - 4 = -\dfrac12(x - 1)$, so $x = 9 - 2y$
- In the curve: $y^2 = 16(9 - 2y)$
- $y^2 + 32y - 144 = 0$, so $(y - 4)(y + 36) = 0$
- $y = -36$, $x = 9 + 72 = 81$. Q is $(81, -36)$.

**2.** The tangent to $xy = 9$ at $\left(3t, \dfrac3t\right)$ meets the axes at A and B. Find the area of OAB.
- Tangent: $x + t^2y = 6t$
- A is $(6t, 0)$ and B is $\left(0, \dfrac6t\right)$
- Area $= \dfrac12 \times 6t \times \dfrac6t = 18$, for every $t > 0$

Sources: Pearson IAL Mathematics specification Issue 3, FP1 point 4.4. Mark schemes and examiner reports WFM01 June 2019 Q9, January 2020 Q8, October 2020 Q5, January 2021 Q8, June 2021 Q6, October 2021 Q8, January 2022 Q7, June 2022 Q6, January 2023 Q6, June 2023 Q3, January 2024 Q7, June 2024 Q9, January 2025 Q9, June 2025 Q4.

## Adding and multiplying matrices [5.1, 5.2, 5.3]

### Size
A matrix with 2 rows and 3 columns is **2 × 3**. Rows first.

### Add, subtract, multiply by a number
- Add or subtract **matching** entries. The sizes must be the **same**.
- For $k\mathbf{A}$, multiply **every** entry by $k$.

### Multiply two matrices
$\mathbf{AB}$ exists only if the number of **columns of A** equals the number of **rows of B**.

$$(m \times n)(n \times p) = (m \times p)$$

Go **along a row** of the first and **down a column** of the second. Multiply pairs and add.

$$\begin{pmatrix} a & b \\ c & d \end{pmatrix}\begin{pmatrix} e \\ f \end{pmatrix} = \begin{pmatrix} ae + bf \\ ce + df \end{pmatrix}$$

### Rules

| True | Not true |
|---|---|
| $\mathbf{A} + \mathbf{B} = \mathbf{B} + \mathbf{A}$ | $\mathbf{AB} = \mathbf{BA}$ in general |
| $(\mathbf{AB})\mathbf{C} = \mathbf{A}(\mathbf{BC})$ | $(\mathbf{A} + \mathbf{B})^2 = \mathbf{A}^2 + 2\mathbf{AB} + \mathbf{B}^2$ |
| $\mathbf{AI} = \mathbf{IA} = \mathbf{A}$ | $\mathbf{A}^2$ = the square of each entry |

**Identity matrix**: $\mathbf{I} = \begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix}$

### Unknowns in a matrix
Multiply out. Set **matching entries** equal. If you have more equations than unknowns, check that the answer works in **all** of them.

### Common mistakes
- Multiplying in the wrong **order**.
- $\mathbf{A}^2$ found by squaring entries.
- Adding a number to a matrix. $\mathbf{A} + 3$ has no meaning. Use $\mathbf{A} + 3\mathbf{I}$.
- Sign slips with negative entries. Write each product in full.
- Solving one equation and not testing the value in the other.

### Worked example
$\mathbf{A} = \begin{pmatrix} 2 & -1 \\ 3 & 4 \end{pmatrix}$ and $\mathbf{B} = \begin{pmatrix} 1 & 5 \\ -2 & 0 \end{pmatrix}$

**AB**

$$\begin{pmatrix} 2 + 2 & 10 + 0 \\ 3 - 8 & 15 + 0 \end{pmatrix} = \begin{pmatrix} 4 & 10 \\ -5 & 15 \end{pmatrix}$$

**BA**

$$\begin{pmatrix} 2 + 15 & -1 + 20 \\ -4 + 0 & 2 + 0 \end{pmatrix} = \begin{pmatrix} 17 & 19 \\ -4 & 2 \end{pmatrix}$$

So $\mathbf{AB} \neq \mathbf{BA}$.

**$\mathbf{A}^2 - 2\mathbf{B}$**
- $\mathbf{A}^2 = \begin{pmatrix} 4 - 3 & -2 - 4 \\ 6 + 12 & -3 + 16 \end{pmatrix} = \begin{pmatrix} 1 & -6 \\ 18 & 13 \end{pmatrix}$
- $2\mathbf{B} = \begin{pmatrix} 2 & 10 \\ -4 & 0 \end{pmatrix}$
- Answer: $\begin{pmatrix} -1 & -16 \\ 22 & 13 \end{pmatrix}$

Sources: Pearson IAL Mathematics specification Issue 3, FP1 points 5.1 to 5.3. Mark schemes and examiner reports WFM01 January 2022 Q5, June 2022 Q3, January 2023 Q7, January 2025 Q7.

## Determinants and inverse matrices [5.4, 5.5]

### Formulas to learn
For $\mathbf{M} = \begin{pmatrix} a & b \\ c & d \end{pmatrix}$:

$$\det\mathbf{M} = ad - bc$$

$$\mathbf{M}^{-1} = \frac{1}{ad - bc}\begin{pmatrix} d & -b \\ -c & a \end{pmatrix}$$

**Swap** $a$ and $d$. **Change the signs** of $b$ and $c$. Divide by the determinant. Neither formula is in the booklet.

### Words
- **Singular**: $\det\mathbf{M} = 0$. There is **no inverse**.
- **Non-singular**: $\det\mathbf{M} \neq 0$. The inverse exists.

### Rules

$$\mathbf{MM}^{-1} = \mathbf{M}^{-1}\mathbf{M} = \mathbf{I}$$
$$(\mathbf{AB})^{-1} = \mathbf{B}^{-1}\mathbf{A}^{-1}$$
$$\det(\mathbf{AB}) = \det\mathbf{A} \times \det\mathbf{B}$$

The order **reverses** for the inverse of a product.

### Solving matrix equations
Put the inverse on the **same side** as the matrix you remove.

| Equation | Answer |
|---|---|
| $\mathbf{AX} = \mathbf{B}$ | $\mathbf{X} = \mathbf{A}^{-1}\mathbf{B}$ |
| $\mathbf{XA} = \mathbf{B}$ | $\mathbf{X} = \mathbf{BA}^{-1}$ |

### Method: show M is always non-singular
1. Find $\det\mathbf{M}$ as a quadratic in $k$.
2. **Complete the square**, or show the discriminant is negative.
3. State that it can never be 0, **so M is non-singular**.

### Common mistakes
- No conclusion. Write the word "non-singular".
- $ad + bc$. Take care when $b$ or $c$ is negative.
- $(\mathbf{AB})^{-1}$ found as $\mathbf{A}^{-1}\mathbf{B}^{-1}$.
- $\mathbf{M}$ used instead of the swapped matrix.
- Multiplying on the wrong side.

### Worked example
**1.** $\mathbf{M} = \begin{pmatrix} k & -2 \\ 3 & k + 2 \end{pmatrix}$. Show that M is non-singular for all real $k$, and find $\mathbf{M}^{-1}$.
- $\det\mathbf{M} = k(k + 2) + 6 = (k + 1)^2 + 5$
- $(k + 1)^2 \geq 0$, so $\det\mathbf{M} \geq 5$. It is never 0, so M is non-singular.

$$\mathbf{M}^{-1} = \frac{1}{k^2 + 2k + 6}\begin{pmatrix} k + 2 & 2 \\ -3 & k \end{pmatrix}$$

**2.** Find X if $\begin{pmatrix} 2 & 1 \\ 5 & 3 \end{pmatrix}\mathbf{X} = \begin{pmatrix} 4 & 1 \\ 9 & 2 \end{pmatrix}$.
- $\det = 6 - 5 = 1$, so the inverse is $\begin{pmatrix} 3 & -1 \\ -5 & 2 \end{pmatrix}$
- $\mathbf{X} = \begin{pmatrix} 3 & -1 \\ -5 & 2 \end{pmatrix}\begin{pmatrix} 4 & 1 \\ 9 & 2 \end{pmatrix} = \begin{pmatrix} 3 & 1 \\ -2 & -1 \end{pmatrix}$

Sources: Pearson IAL Mathematics specification Issue 3, FP1 points 5.4 and 5.5. Mark schemes and examiner reports WFM01 June 2019 Q2, January 2020 Q1, January 2021 Q3, October 2021 Q1, January 2022 Q1 and Q5, June 2022 Q3, January 2023 Q1, June 2023 Q4, January 2024 Q1, June 2024 Q1, January 2025 Q1, June 2025 Q1.

## Matrices of transformations [6.1, 6.2]

### The idea
A 2 × 2 matrix moves the point $(x, y)$. Write points as **columns**. The matrix goes on the **left**.

The **columns** of the matrix are the images of $\begin{pmatrix} 1 \\ 0 \end{pmatrix}$ and $\begin{pmatrix} 0 \\ 1 \end{pmatrix}$. The origin never moves.

To transform a shape, put the corners side by side in one matrix.

### Matrices to know

| Transformation | Matrix | Transformation | Matrix |
|---|---|---|---|
| Reflection in the $x$-axis | $\begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix}$ | Reflection in the $y$-axis | $\begin{pmatrix} -1 & 0 \\ 0 & 1 \end{pmatrix}$ |
| Reflection in $y = x$ | $\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$ | Reflection in $y = -x$ | $\begin{pmatrix} 0 & -1 \\ -1 & 0 \end{pmatrix}$ |
| Stretch, scale factor $k$, parallel to the $x$-axis | $\begin{pmatrix} k & 0 \\ 0 & 1 \end{pmatrix}$ | Stretch, scale factor $k$, parallel to the $y$-axis | $\begin{pmatrix} 1 & 0 \\ 0 & k \end{pmatrix}$ |
| Enlargement, scale factor $k$, centre O | $\begin{pmatrix} k & 0 \\ 0 & k \end{pmatrix}$ | Rotation by $\theta$ anticlockwise about O | $\begin{pmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{pmatrix}$ |

The **rotation** matrix is in the booklet. Learn the others, or find them from the images of $(1, 0)$ and $(0, 1)$.

### How to describe fully

| Type | Say |
|---|---|
| **Rotation** | angle, direction, centre (0, 0) |
| **Reflection** | in which line |
| **Stretch** | scale factor, parallel to which axis |
| **Enlargement** | scale factor, centre (0, 0) |

### Recognising a rotation
Top left equals bottom right, and the other two have **opposite signs**. Find $\theta$ from **both** $\cos\theta$ and $\sin\theta$.

### Common mistakes
- "Enlargement in the $y$ direction". The word is **stretch**.
- No **centre** for a rotation or enlargement.
- Two transformations given when the question asks for a **single** one.
- The angle found from cos only. The sign of sin gives the direction.
- "Stretch in the $x$-axis". Say **parallel to** the $x$-axis.

### Worked example
Describe fully the transformation with this matrix:

$$\begin{pmatrix} -\frac12 & -\frac{\sqrt3}{2} \\ \frac{\sqrt3}{2} & -\frac12 \end{pmatrix}$$

- Compare: $\cos\theta = -\dfrac12$ and $\sin\theta = \dfrac{\sqrt3}{2}$
- cos is negative and sin is positive, so $\theta = 120°$
- **Rotation, 120° anticlockwise, about (0, 0)**

Sources: Pearson IAL Mathematics specification Issue 3, FP1 points 6.1 and 6.2, and the IAL formulae booklet. Mark schemes and examiner reports WFM01 January 2019 Q7, June 2019 Q5, October 2020 Q6, January 2021 Q7, June 2021 Q3, October 2021 Q7, June 2022 Q7, January 2023 Q7, January 2024 Q4, January 2025 Q7, June 2025 Q2.

## Combined and inverse transformations [6.3, 6.4]

### Order
$\mathbf{AB}$ means **B first, then A**. The first transformation is written **next to the point**.

"P followed by Q" is $\mathbf{QP}$.

### Area

$$\text{area of image} = \lvert \det\mathbf{M} \rvert \times \text{area of object}$$

- A **negative** determinant means the shape is also turned over, as in a reflection. Use the positive value for area.
- $\det(\mathbf{AB}) = \det\mathbf{A} \times \det\mathbf{B}$, so area factors multiply.

### Undoing a transformation
$\mathbf{M}^{-1}$ takes the image back to the object. If $\mathbf{M} = \mathbf{QP}$, then $\mathbf{M}^{-1} = \mathbf{P}^{-1}\mathbf{Q}^{-1}$: undo the **last** one first.

A **singular** matrix can't be undone. It squashes shapes to area 0.

### Methods

| Question | Do this |
|---|---|
| Find the image of a point | $\mathbf{M}$ × point |
| Find the **object** from the image | $\mathbf{M}^{-1}$ × image |
| Find the object's area | image area **÷** $\lvert \det\mathbf{M} \rvert$ |
| Rotation of 60° done $n$ times | rotation of $60n$° |
| Find B when $\mathbf{C} = \mathbf{AB}$ | $\mathbf{B} = \mathbf{A}^{-1}\mathbf{C}$ |

For powers of a **rotation** matrix, add the angles. Take off full turns of 360°.

### Common mistakes
- $\mathbf{PQ}$ for "P followed by Q". It is $\mathbf{QP}$.
- Multiplying by the determinant when the **image** area is given. Divide.
- A negative area.
- $2 \times 7^2 - (-1)(-2)$ worked out as 100. It is $98 - 2 = 96$.
- Forgetting that $\det(k\mathbf{M}) = k^2\det\mathbf{M}$ for a 2 × 2 matrix.
- Two answers from a quadratic in area. Check if the question limits the unknown.

### Worked example
P is a rotation of 90° anticlockwise about O. Q is a stretch, scale factor 3, parallel to the $y$-axis. R is P followed by Q.

$$\mathbf{R} = \mathbf{QP} = \begin{pmatrix} 1 & 0 \\ 0 & 3 \end{pmatrix}\begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix} = \begin{pmatrix} 0 & -1 \\ 3 & 0 \end{pmatrix}$$

**(a)** Triangle T has area 5. Find the area of its image under R.
- $\det\mathbf{R} = 0 - (-1)(3) = 3$
- Area $= 3 \times 5 = 15$

**(b)** R maps the point A to $(-4, 6)$. Find A.
- $\mathbf{R}^{-1} = \dfrac13\begin{pmatrix} 0 & 1 \\ -3 & 0 \end{pmatrix}$
- $\dfrac13\begin{pmatrix} 0 & 1 \\ -3 & 0 \end{pmatrix}\begin{pmatrix} -4 \\ 6 \end{pmatrix} = \dfrac13\begin{pmatrix} 6 \\ 12 \end{pmatrix}$
- A is $(2, 4)$

Sources: Pearson IAL Mathematics specification Issue 3, FP1 points 6.3 and 6.4. Mark schemes and examiner reports WFM01 June 2019 Q5, January 2020 Q6, October 2020 Q6, January 2021 Q7, October 2021 Q7, June 2022 Q7, January 2023 Q7, January 2024 Q4, June 2024 Q6, January 2025 Q7.

## Series [7.1]

### Standard results

| Sum from $r = 1$ to $n$ | Result | In the booklet? |
|---|---|---|
| $\sum 1$ | $n$ | **learn** |
| $\sum r$ | $\frac12n(n+1)$ | **learn** |
| $\sum r^2$ | $\frac16n(n+1)(2n+1)$ | given |
| $\sum r^3$ | $\frac14n^2(n+1)^2$ | given |

### Rules
- A constant can come out: $\sum 5r^2 = 5\sum r^2$
- Sums can be split: $\sum(r^2 + 3r) = \sum r^2 + 3\sum r$
- $\sum k = kn$, not $k$

### Method: "show that"
1. **Expand** the bracket.
2. Split into standard sums.
3. Put in the formulas.
4. Take out common factors **straight away**: $n(n+1)$ and the fraction.
5. Simplify what is left. Factorise it.

### Sums that do not start at 1

$$\sum_{r=m}^{n} f(r) = \sum_{r=1}^{n} f(r) - \sum_{r=1}^{m-1} f(r)$$

Take off the sum to **$m - 1$**, not to $m$.

### Upper limit of $2n$ or $3n$
Replace **every** $n$ in the formula: $\displaystyle\sum_{r=1}^{2n} r = \tfrac12(2n)(2n + 1) = n(2n + 1)$

### Common mistakes
- $\sum 3 = 3$. It is $3n$.
- Expanding to a cubic or quartic and then failing to factorise.
- Taking off the sum to 10 for a sum that starts at 10.
- Not showing the numbers put into the formula.
- $\sum r(r + 3)$ as $\sum r \times \sum(r + 3)$.
- Finding $n$ from an equation and keeping a **negative** or fractional value. $n$ is a positive integer.
- Proving by induction when the question says to use the standard results, or the reverse.

### Worked example
**(a)** Use standard results to show that

$$\sum_{r=1}^{n} r(r + 3) = \tfrac13n(n + 1)(n + 5)$$

- $\sum r^2 + 3\sum r$
- $= \frac16n(n+1)(2n+1) + \frac32n(n+1)$
- $= \frac16n(n+1)\left[(2n + 1) + 9\right]$
- $= \frac16n(n+1)(2n + 10)$
- $= \frac13n(n+1)(n + 5)$

**(b)** Find $\displaystyle\sum_{r=10}^{20} r(r + 3)$.
- Sum to 20: $\frac13(20)(21)(25) = 3500$
- Sum to 9: $\frac13(9)(10)(14) = 420$
- Answer: $3500 - 420 = 3080$

Sources: Pearson IAL Mathematics specification Issue 3, FP1 point 7.1, and the IAL formulae booklet. Mark schemes and examiner reports WFM01 January 2019 Q3, June 2019 Q4, January 2020 Q3, October 2020 Q4, January 2021 Q5, June 2021 Q7, October 2021 Q5, June 2022 Q8, January 2023 Q2, June 2023 Q1, June 2024 Q7, January 2025 Q5.

## Proof by induction [8.1]

### Structure
1. **Basis**: show it is true for $n = 1$. Put 1 into **both sides** and write the values.
2. **Assume** it is true for $n = k$. Write the statement with $k$.
3. **Induction**: use the assumption to show it is true for $n = k + 1$.
4. **Conclusion**: write all of this.

"**If** the result is true for $n = k$, **then** it is true for $n = k + 1$. It is true for $n = 1$, so it is true for all positive integers $n$."

### Step 3 for each type

| Type | How to start |
|---|---|
| **Series** | add the next term: $S_{k+1} = S_k + u_{k+1}$ |
| **Divisibility** | work out $f(k+1) - f(k)$, or $f(k+1) - m\,f(k)$ |
| **Sequence** $u_{n+1} = au_n + b$ | put the formula for $u_k$ into the **rule** |
| **Matrix power** | $\mathbf{M}^{k+1} = \mathbf{M}^k\mathbf{M}$ |

If the rule uses **two** earlier terms ($u_{n+2}$ from $u_{n+1}$ and $u_n$), check $n = 1$ **and** $n = 2$. Assume it is true for $n = k$ **and** $n = k + 1$.

### Tips
- Write the **target** first: the formula with $k + 1$ in place of $n$.
- In a series, take out common factors. Do not expand.
- $3^{2(k+1)} = 9 \times 3^{2k}$

### Common mistakes
- Conclusion says "true for $k$, true for $k + 1$" with no **if ... then**.
- Basis with no numbers shown.
- Answer not written in terms of $(k + 1)$.
- Standard sums used instead of induction.
- For divisibility, not saying $f(k+1) = f(k) + 8(\ldots)$.

### Worked example
**1. Series.** Prove $\displaystyle\sum_{r=1}^{n} r(r+1) = \tfrac13n(n+1)(n+2)$.
- $n = 1$: left $1 \times 2 = 2$, right $\frac13(1)(2)(3) = 2$. True.
- Assume $\displaystyle\sum_{r=1}^{k} r(r+1) = \tfrac13k(k+1)(k+2)$
- Add the next term: $\frac13k(k+1)(k+2) + (k+1)(k+2)$
- $= \frac13(k+1)(k+2)(k+3)$
- This is the formula with $n = k + 1$. Then write the conclusion.

**2. Divisibility.** Prove $f(n) = 3^{2n} + 7$ is divisible by 8.
- $f(1) = 9 + 7 = 16 = 8 \times 2$. True.
- Assume $f(k)$ is divisible by 8.
- $f(k+1) - f(k) = 9 \times 3^{2k} - 3^{2k} = 8 \times 3^{2k}$
- $f(k+1) = f(k) + 8 \times 3^{2k}$. Both parts divide by 8, so $f(k+1)$ does. Then conclude.

**3. Sequence.** $u_1 = 1$, $u_{n+1} = 2u_n + 3$. Prove $u_n = 2^{n+1} - 3$.
- $n = 1$: $2^2 - 3 = 1$. True.
- Assume $u_k = 2^{k+1} - 3$
- $u_{k+1} = 2(2^{k+1} - 3) + 3 = 2^{k+2} - 3$. Then conclude.

Sources: Pearson IAL Mathematics specification Issue 3, FP1 point 8.1. Mark schemes and examiner reports WFM01 January 2019 Q8, June 2019 Q8, January 2020 Q9, October 2020 Q8, January 2021 Q9, June 2021 Q8, October 2021 Q9, January 2022 Q9, June 2022 Q9, January 2023 Q9, June 2023 Q9, January 2024 Q10, June 2024 Q6 and Q8, January 2025 Q8, June 2025 Q8.
