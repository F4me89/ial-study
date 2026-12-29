## Inequalities [1.1]

### The rule that matters
**Never multiply an inequality by something that could be negative.** You do not know the sign of $x - 3$. You do know that $(x - 3)^2$ is positive.

### Method: fractions
1. Multiply both sides by the **square** of each denominator, or take everything to one side over a **common denominator**.
2. Take everything to one side. **Factorise. Do not expand.**
3. Write the **critical values**. The values that make a denominator zero count too.
4. **Sketch** the graph, or test a value in each region.
5. Write the regions. Never include a value that makes a denominator **zero**.

### Method: modulus
1. **Sketch** both sides.
2. Solve with the inside **positive**, and again with the inside **negative**.
3. **Reject** any value that does not fit the sketch, such as one that makes the modulus equal a negative number.
4. Read the regions from the sketch.

You may **square** both sides only if both are positive or zero, as in $\lvert x - 1 \rvert < \lvert 2x + 3 \rvert$.

### Writing the answer
- Two separate regions: $x < 1$ **or** $x > 4$
- One region: $1 < x < 4$
- Strict sign in the question means a strict sign in the answer.

### Common mistakes
- Cross-multiplying and keeping the inequality sign. This finds critical values, but not the regions.
- Leaving out the critical value from the denominator.
- Cancelling a factor. You lose a critical value.
- Using all four values from a modulus equation. Some do not work.
- $4 < x < 1$. This is impossible.
- Answers from a calculator with no algebra when the question says to show all stages.

### Worked example
**1.** Solve $\dfrac{2}{x - 1} < x$.
- Multiply by $(x-1)^2$: $2(x - 1) < x(x - 1)^2$
- $(x - 1)\left[x(x - 1) - 2\right] > 0$
- $(x - 1)(x - 2)(x + 1) > 0$
- Critical values: $-1$, $1$, $2$
- Cubic graph above the axis: $-1 < x < 1$ or $x > 2$

**2.** Solve $\lvert x^2 - 4 \rvert > 3x$.
- $x^2 - 4 = 3x$: $(x - 4)(x + 1) = 0$, so $x = 4$ or $-1$
- $4 - x^2 = 3x$: $(x + 4)(x - 1) = 0$, so $x = 1$ or $-4$
- $\lvert x^2 - 4 \rvert$ can't equal a negative $3x$. Reject $-1$ and $-4$.
- From the sketch: $x < 1$ or $x > 4$

Sources: Pearson IAL Mathematics specification Issue 3, FP2 point 1.1. Mark schemes and examiner reports WFM02 October 2020 Q3, January 2021 Q3, June 2021 Q5, October 2021 Q2, January 2022 Q3, June 2022 Q2, January 2023 Q5, June 2023 Q3, January 2024 Q1, June 2024 Q5, January 2025 Q2, June 2025 Q8.

## Method of differences [2.1]

### The idea
Write each term as a **difference**, $f(r) - f(r+1)$. Add the terms. The middle ones cancel.

$$\sum_{r=1}^{n}\left[f(r) - f(r+1)\right] = f(1) - f(n+1)$$

### Method
1. Use **partial fractions**, or the identity in part (a).
2. Write out the terms for $r = 1, 2, 3$ in a **column**.
3. Write out the terms for $r = n - 1$ and $r = n$.
4. Cross out what cancels. Show this.
5. Add what is left: some at the **start**, some at the **end**.
6. Combine into one fraction. Factorise.

### How many terms are left?

| Term | Left at the start | Left at the end |
|---|---|---|
| $\dfrac1r - \dfrac{1}{r+1}$ | 1 | 1 |
| $\dfrac1r - \dfrac{1}{r+2}$ | 2 | 2 |
| three fractions | write out at least 3 rows at each end | |

### Sums that do not start at 1

$$\sum_{r=m}^{n} = \sum_{r=1}^{n} - \sum_{r=1}^{m-1}$$

### Other forms
- **Logs**: $\ln\dfrac{r+1}{r} = \ln(r+1) - \ln r$
- **Cubes**: $(r+1)^3 - r^3 = 3r^2 + 3r + 1$ can be used to prove the formula for $\sum r^2$.
- **Sum to infinity**: let $n \to \infty$. Fractions with $n$ below go to 0.

### Common mistakes
- Too few rows. The marks are for seeing the cancelling.
- Only one term kept at each end when the gap is 2.
- A factor of $\frac12$ in front lost.
- For a sum from $n + 1$ to $2n$, taking off the sum to $n + 1$. Take off the sum to $n$.
- Using a **standard result** when the question says differences.
- $n$ negative or not a whole number.

### Worked example
Find $\displaystyle\sum_{r=1}^{n}\frac{2}{r(r+2)}$.

Partial fractions: $\dfrac{2}{r(r+2)} = \dfrac1r - \dfrac{1}{r+2}$

- $r = 1$: $\quad1 - \dfrac13$
- $r = 2$: $\quad\dfrac12 - \dfrac14$
- $r = 3$: $\quad\dfrac13 - \dfrac15$
- $\ldots$
- $r = n-1$: $\quad\dfrac{1}{n-1} - \dfrac{1}{n+1}$
- $r = n$: $\quad\dfrac1n - \dfrac{1}{n+2}$

Left: $1 + \dfrac12 - \dfrac{1}{n+1} - \dfrac{1}{n+2}$

- $= \dfrac{3(n+1)(n+2) - 2(2n+3)}{2(n+1)(n+2)}$
- $= \dfrac{n(3n+5)}{2(n+1)(n+2)}$

**Check** $n = 1$: $\dfrac{8}{12} = \dfrac23$, and the first term is $\dfrac{2}{3}$. Correct.

Sources: Pearson IAL Mathematics specification Issue 3, FP2 point 2.1. Mark schemes and examiner reports WFM02 October 2020 Q2, January 2021 Q2, June 2021 Q1, October 2021 Q9, January 2022 Q6, June 2022 Q1, January 2023 Q2, June 2023 Q1, January 2024 Q3, June 2024 Q3, January 2025 Q4, June 2025 Q5.

## Euler's relation and exponential form [3.1]

### Euler's relation
**In the booklet**:

$$e^{i\theta} = \cos\theta + i\sin\theta$$

So any complex number can be written $z = re^{i\theta}$, with $r = \lvert z \rvert > 0$ and $\theta = \arg z$ in **radians**.

### Three forms

| Form | Best for |
|---|---|
| $a + bi$ | adding, subtracting |
| $r(\cos\theta + i\sin\theta)$ | moving between the other two |
| $re^{i\theta}$ | multiplying, dividing, powers, roots |

### Rules

$$r_1e^{i\theta_1} \times r_2e^{i\theta_2} = r_1r_2e^{i(\theta_1 + \theta_2)}$$

$$\frac{r_1e^{i\theta_1}}{r_2e^{i\theta_2}} = \frac{r_1}{r_2}e^{i(\theta_1 - \theta_2)}$$

- Conjugate: $z^* = re^{-i\theta}$
- Adding $2\pi$ to $\theta$ gives the **same** number.
- $e^{i\pi} = -1$, $\quad e^{i\frac{\pi}{2}} = i$

### Sine and cosine
Not in the booklet. Learn:

$$\cos\theta = \tfrac12\left(e^{i\theta} + e^{-i\theta}\right)$$

$$\sin\theta = \tfrac{1}{2i}\left(e^{i\theta} - e^{-i\theta}\right)$$

These come from adding and subtracting $e^{i\theta}$ and $e^{-i\theta}$.

### If the argument is out of range
Add or subtract $2\pi$ until $-\pi < \theta \leq \pi$. For example, $\dfrac{17\pi}{12} - 2\pi = -\dfrac{7\pi}{12}$.

### Common mistakes
- $r$ negative. The modulus is always **positive**. Change the angle instead.
- The wrong quadrant for the argument. **Sketch** the point.
- Degrees in an exponent.
- $2$ used in place of $2i$ in the formula for $\sin\theta$.
- Adding numbers in exponential form.
- $\cos\theta - i\sin\theta$ used in the rules without changing it. It is $e^{-i\theta}$.

### Worked example
**1.** Write $z = -1 + i$ in exponential form. Then find $zw$, where $w = 3e^{i\frac{2\pi}{3}}$.
- $r = \sqrt{1 + 1} = \sqrt2$
- 2nd quadrant: $\theta = \pi - \dfrac\pi4 = \dfrac{3\pi}{4}$
- $z = \sqrt2\,e^{i\frac{3\pi}{4}}$
- $zw = 3\sqrt2\,e^{i\left(\frac{3\pi}{4} + \frac{2\pi}{3}\right)} = 3\sqrt2\,e^{i\frac{17\pi}{12}}$
- In range: $zw = 3\sqrt2\,e^{-i\frac{7\pi}{12}}$

**2.** Use exponentials to show that $\cos^2\theta = \frac12(1 + \cos2\theta)$.
- $\cos^2\theta = \frac14\left(e^{i\theta} + e^{-i\theta}\right)^2$
- $= \frac14\left(e^{2i\theta} + 2 + e^{-2i\theta}\right)$
- $= \frac14(2\cos2\theta + 2) = \frac12(1 + \cos2\theta)$

Sources: Pearson IAL Mathematics specification Issue 3, FP2 point 3.1, and the IAL formulae booklet. Mark schemes and examiner reports WFM02 January 2022 Q1, January 2024 Q2, June 2025 Q1.

## De Moivre's theorem [3.2]

### The theorem
**In the booklet**. True for any integer $n$:

$$\left[r(\cos\theta + i\sin\theta)\right]^n = r^n(\cos n\theta + i\sin n\theta)$$

**Proof** for positive $n$: induction. The step uses $\cos(A + B)$ and $\sin(A + B)$. For negative $n$, write $n = -m$ and multiply $\dfrac{1}{\cos m\theta + i\sin m\theta}$ by the conjugate.

### Use 1: $\cos n\theta$ or $\sin n\theta$ in powers
1. Expand $(c + is)^n$ with the **binomial** theorem.
2. Compare **real** parts for $\cos n\theta$, or **imaginary** parts for $\sin n\theta$.
3. Use $s^2 = 1 - c^2$ or $c^2 = 1 - s^2$.

### Use 2: powers in multiple angles
Let $z = \cos\theta + i\sin\theta$. Learn:

$$z^n + \frac{1}{z^n} = 2\cos n\theta \qquad z^n - \frac{1}{z^n} = 2i\sin n\theta$$

1. Expand $\left(z + \dfrac1z\right)^n = (2\cos\theta)^n$, or $\left(z - \dfrac1z\right)^n = (2i\sin\theta)^n$.
2. **Group** the terms in pairs. Show this step.
3. Replace each pair. Divide.

### Use 3: roots, $z^n = w$
1. Write $w = re^{i\theta}$. Sketch to get $\theta$.
2. Add $2k\pi$ to the argument.
3. Take the $n$th root: $z = r^{\frac1n}e^{i\frac{\theta + 2k\pi}{n}}$
4. Use $n$ values of $k$ to get **$n$ roots**.

The roots lie on a **circle**, equally spaced by $\dfrac{2\pi}{n}$.

### Common mistakes
- Only one root given.
- Raising to the power 5 when the fifth **root** is needed.
- $i^2$, $i^3$ and $i^4$ not simplified.
- $(2i\sin\theta)^4 = 16\sin^4\theta$, but $(2i\sin\theta)^3 = -8i\sin^3\theta$.
- Dividing an equation by $\sin\theta$ and losing the solution $\sin\theta = 0$.
- $(1 - s^2)^2$ expanded with only two terms.

### Worked example
**1.** $\cos^4\theta$ in multiple angles:
- $(2\cos\theta)^4 = \left(z + \dfrac1z\right)^4$
- $= \left(z^4 + \dfrac{1}{z^4}\right) + 4\left(z^2 + \dfrac{1}{z^2}\right) + 6$
- $16\cos^4\theta = 2\cos4\theta + 8\cos2\theta + 6$
- $\cos^4\theta = \frac18(\cos4\theta + 4\cos2\theta + 3)$

**2.** Solve $z^3 = 4\sqrt2(1 + i)$.
- Modulus $4\sqrt2 \times \sqrt2 = 8$, argument $\dfrac\pi4$
- $z = 2e^{i\left(\frac{\pi}{12} + \frac{2k\pi}{3}\right)}$
- $k = 0, 1, -1$: $\quad2e^{i\frac{\pi}{12}},\; 2e^{i\frac{3\pi}{4}},\; 2e^{-i\frac{7\pi}{12}}$

Sources: Pearson IAL Mathematics specification Issue 3, FP2 point 3.2, and the IAL formulae booklet. Mark schemes and examiner reports WFM02 October 2020 Q4, January 2021 Q8, June 2021 Q7, October 2021 Q1, January 2022 Q1, June 2022 Q8, January 2023 Q7, June 2023 Q2, January 2024 Q2, June 2024 Q9, January 2025 Q7, June 2025 Q1 and Q9.

## Loci and regions in the Argand diagram [3.3]

### Loci to know
$\lvert z - a \rvert$ is the **distance** from $z$ to the point $a$.

| Equation | Locus |
|---|---|
| $\lvert z - a \rvert = b$ | **circle**, centre $a$, radius $b$ |
| $\lvert z - a \rvert = \lvert z - b \rvert$ | **perpendicular bisector** of the line from $a$ to $b$ |
| $\lvert z - a \rvert = k\lvert z - b \rvert$, $k \neq 1$ | **circle**. Find it with algebra |
| $\arg(z - a) = \beta$ | **half-line** from $a$ at angle $\beta$ to the positive real direction. Open circle at $a$ |
| $\arg\left(\dfrac{z - a}{z - b}\right) = \beta$ | **arc** of a circle with ends $a$ and $b$ (not included) |

$\lvert z + 2 - 3i \rvert$ means $\lvert z - (-2 + 3i) \rvert$. The centre is $-2 + 3i$.

### The arc
$\arg(z - a) - \arg(z - b) = \beta$ is the **angle at $z$** between the lines to $a$ and $b$.

| $\beta$ | Arc |
|---|---|
| less than $\dfrac\pi2$ | **major** arc |
| $\dfrac\pi2$ | **semicircle** |
| more than $\dfrac\pi2$ | **minor** arc |

Test a point to decide which **side** the arc is on.

### Regions
Draw the boundary. Test one point. Shade.
- $\leq$ or $\geq$: **solid** line
- $<$ or $>$: **dashed** line

### Method: Cartesian equation
1. Let $z = x + yi$. Group real and imaginary parts.
2. **Square** both sides. $k$ becomes $k^2$.
3. Collect terms. Complete the square.

### Greatest and least $\lvert z \rvert$ on a circle
Distance from O to the centre, **plus** or **minus** the radius.

### Common mistakes
- $k$ not squared.
- A sketch with no centre, radius or intercepts marked.
- A full line drawn for $\arg(z - a) = \beta$.
- Signs of the centre wrong.
- A full circle drawn for an arc.
- Radius given as $r^2$.

### Worked example
Find the locus $\lvert z - 6 \rvert = 2\lvert z + 3i \rvert$.
- $(x - 6)^2 + y^2 = 4\left[x^2 + (y + 3)^2\right]$
- $x^2 - 12x + 36 + y^2 = 4x^2 + 4y^2 + 24y + 36$
- $3x^2 + 3y^2 + 12x + 24y = 0$
- $x^2 + y^2 + 4x + 8y = 0$
- $(x + 2)^2 + (y + 4)^2 = 20$

**Circle**, centre $-2 - 4i$, radius $2\sqrt5$.

Greatest $\lvert z \rvert$: $\sqrt{4 + 16} + 2\sqrt5 = 4\sqrt5$

Sources: Pearson IAL Mathematics specification Issue 3, FP2 point 3.3. Mark schemes and examiner reports WFM02 October 2021 Q6, January 2023 Q6, June 2024 Q1, June 2025 Q3.

## Transformations from the z-plane to the w-plane [3.4]

### The idea
A formula takes each point $z = x + yi$ to a point $w = u + vi$. You are given the locus of $z$. Find the locus of $w$.

### Simple transformations

| Formula | Effect |
|---|---|
| $w = z + a$ | translation by $a$ |
| $w = kz$, $k > 0$ | enlargement, scale factor $k$, centre O |
| $w = e^{i\theta}z$ | rotation by $\theta$ about O |
| $w = z^2$ | modulus is **squared**, argument is **doubled** |

### Method for $w = \dfrac{az + b}{cz + d}$
1. **Make $z$ the subject.**
 - $w(cz + d) = az + b$
 - $z(cw - a) = b - dw$
2. Use the condition on $z$:
 - $\lvert z \rvert = k$: take the **modulus** of both sides.
 - $z$ on the real axis: **imaginary part** of $z$ is 0.
 - $z$ on the imaginary axis: **real part** of $z$ is 0.
 - $z$ on a line such as $y = x$: put in $w = u + vi$ and find $x$ and $y$.
3. Let $w = u + vi$. For real and imaginary parts, multiply by the **conjugate** of the bottom.
4. Tidy up to a line or a circle in $u$ and $v$.

### Reading the answer
- $u^2$ and $v^2$ have **equal** coefficients: a **circle**. Divide by the coefficient, then complete the square.
- No squared terms: a **straight line**.

### Common mistakes
- Rearranging wrongly. Check by putting a number in.
- Multiplying by something that is not the conjugate.
- Real and imaginary parts swapped.
- Completing the square before dividing by the coefficient of $u^2$.
- Centre given with the wrong signs, or as a point when the question wants a complex number.
- In "show that", missing the step that combines the parts.
- Answer left in $x$ and $y$.

### Worked example
$w = \dfrac{z}{z + i}$, $z \neq -i$. The point $z$ moves on $\lvert z \rvert = 2$. Show that $w$ moves on a circle. Find its centre and radius.
- $wz + wi = z$, so $z(1 - w) = wi$
- $z = \dfrac{wi}{1 - w}$
- $\lvert z \rvert = 2$: $\dfrac{\lvert w \rvert\lvert i \rvert}{\lvert 1 - w \rvert} = 2$, so $\lvert w \rvert = 2\lvert w - 1 \rvert$
- $u^2 + v^2 = 4\left[(u - 1)^2 + v^2\right]$
- $3u^2 - 8u + 4 + 3v^2 = 0$
- $u^2 - \dfrac83u + v^2 + \dfrac43 = 0$
- $\left(u - \dfrac43\right)^2 + v^2 = \dfrac{16}{9} - \dfrac{12}{9} = \dfrac49$

**Circle**, centre $\left(\dfrac43, 0\right)$, radius $\dfrac23$.

**Check** with one point: $z = 2i$ gives $w = \dfrac{2i}{3i} = \dfrac23$. Its distance from $\dfrac43$ is $\dfrac23$. Correct.

Sources: Pearson IAL Mathematics specification Issue 3, FP2 point 3.4. Mark schemes and examiner reports WFM02 October 2020 Q5, January 2021 Q1, June 2021 Q2, October 2021 Q3, January 2022 Q7, June 2022 Q3, June 2023 Q5, January 2024 Q7, June 2024 Q6, January 2025 Q8.

## First order differential equations [4.1, 4.2]

### Which method?

| Form | Method |
|---|---|
| $\dfrac{dy}{dx} = f(x)g(y)$ | **separate** the variables |
| $\dfrac{dy}{dx} + Py = Q$, with $P$, $Q$ functions of $x$ | **integrating factor** |

### Separable

$$\int\frac{1}{g(y)}\,dy = \int f(x)\,dx$$

Put in **one** constant. $\ln y = f(x) + c$ becomes $y = Ae^{f(x)}$.

**Family of curves**: each value of the constant gives one solution curve. Sketch a few, for $A > 0$, $A = 0$ and $A < 0$.

### Integrating factor
1. **Divide** so that $\dfrac{dy}{dx}$ has coefficient **1**.
2. Find $P$ **with its sign**.
3. $I = e^{\int P\,dx}$
4. Write

$$Iy = \int IQ\,dx$$

5. Integrate. Add $c$ **now**.
6. Divide **every** term by $I$, the constant too.
7. Put in the given values to find $c$.

The factor is **not in the booklet**. You may quote it.

### Common integrating factors

| $P$ | $I$ |
|---|---|
| $k$ | $e^{kx}$ |
| $\dfrac nx$ | $x^n$ |
| $\tan x$ | $\sec x$ |
| $\cot x$ | $\sin x$ |
| $-\tan x$ | $\cos x$ |

They come from $e^{\ln f(x)} = f(x)$.

### Common mistakes
- Not dividing first.
- The sign of $P$ lost: $\sin x$ found when it should be $\text{cosec}\,x$.
- $Q$ not multiplied by $I$.
- $c$ left out, or added at the end: $y = \ldots + c$ is wrong if $I$ is not 1.
- $e^{2\ln x}$ written as $2x$. It is $x^2$.
- $y$ not made the subject when the question asks for $y = f(x)$.

### Worked example
Solve $x\dfrac{dy}{dx} + 2y = 4x^2$ for $x > 0$, given $y = 3$ at $x = 1$.
- Divide by $x$: $\dfrac{dy}{dx} + \dfrac2xy = 4x$
- $I = e^{\int\frac2x\,dx} = e^{2\ln x} = x^2$
- $x^2y = \displaystyle\int 4x^3\,dx = x^4 + c$
- $y = x^2 + \dfrac{c}{x^2}$
- $x = 1$, $y = 3$: $3 = 1 + c$, so $c = 2$

$$y = x^2 + \frac{2}{x^2}$$

**Check**: put $y$ and $\dfrac{dy}{dx} = 2x - \dfrac{4}{x^3}$ back into the equation.

Sources: Pearson IAL Mathematics specification Issue 3, FP2 points 4.1 and 4.2. Mark schemes and examiner reports WFM02 October 2020 Q6, October 2021 Q4, January 2022 Q8, June 2022 Q4, January 2023 Q3, June 2023 Q7, January 2024 Q8, June 2024 Q4, January 2025 Q1, June 2025 Q6.

## Differential equations with a substitution [4.3, 5.2]

The substitution is **given**. The new equation is one you can solve.

### Method: first order
1. Write $y$ in terms of the new variable.
2. **Differentiate** with the product rule or chain rule.
3. Replace **every** $y$ and $\dfrac{dy}{dx}$. Show the algebra.
4. Solve by separating or with an integrating factor.
5. Change **back** to $y$ and $x$.

| Substitution | Derivative |
|---|---|
| $y = vx$ | $\dfrac{dy}{dx} = v + x\dfrac{dv}{dx}$ |
| $z = y^{-2}$ | $\dfrac{dz}{dx} = -2y^{-3}\dfrac{dy}{dx}$ |
| $z = x + y$ | $\dfrac{dz}{dx} = 1 + \dfrac{dy}{dx}$ |

### Method: second order, $x = e^t$
- $\dfrac{dy}{dt} = \dfrac{dy}{dx} \times \dfrac{dx}{dt} = x\dfrac{dy}{dx}$
- Differentiate again with respect to $t$, using the **product rule**:

$$\frac{d^2y}{dt^2} = x^2\frac{d^2y}{dx^2} + x\frac{dy}{dx}$$

So $x\dfrac{dy}{dx} = \dfrac{dy}{dt}$ and $x^2\dfrac{d^2y}{dx^2} = \dfrac{d^2y}{dt^2} - \dfrac{dy}{dt}$.

### Common mistakes
- Missing the **product rule** in the second derivative.
- Forgetting the chain rule: $\dfrac{d}{dx}(y^{-2}) = -2y^{-3}\dfrac{dy}{dx}$.
- Leaving the answer in $v$, $z$ or $t$.
- Working backwards from the given equation. Find the derivatives first, then substitute.
- An integrating factor in $t$ when the variable is $x$.
- Missing steps in "show that".

### Worked example
**1.** Use $y = vx$ to solve $\dfrac{dy}{dx} = \dfrac{x^2 + 3y^2}{2xy}$, $x > 0$.
- $v + x\dfrac{dv}{dx} = \dfrac{1 + 3v^2}{2v}$
- $x\dfrac{dv}{dx} = \dfrac{1 + 3v^2 - 2v^2}{2v} = \dfrac{1 + v^2}{2v}$
- $\displaystyle\int\frac{2v}{1 + v^2}\,dv = \int\frac1x\,dx$
- $\ln(1 + v^2) = \ln x + c$, so $1 + v^2 = Ax$
- $v = \dfrac yx$: $\quad y^2 = x^2(Ax - 1)$

**2.** Use $x = e^t$ to solve $x^2\dfrac{d^2y}{dx^2} - 2x\dfrac{dy}{dx} + 2y = 0$.
- $\dfrac{d^2y}{dt^2} - \dfrac{dy}{dt} - 2\dfrac{dy}{dt} + 2y = 0$
- $m^2 - 3m + 2 = 0$, so $m = 1$ or $2$
- $y = Ae^t + Be^{2t}$
- $e^t = x$: $\quad y = Ax + Bx^2$

Sources: Pearson IAL Mathematics specification Issue 3, FP2 points 4.3 and 5.2. Mark schemes and examiner reports WFM02 October 2020 Q8, January 2021 Q4, June 2021 Q8, October 2021 Q7, January 2022 Q8, January 2023 Q3 and Q9, June 2023 Q7, January 2024 Q8, June 2024 Q4 and Q8, June 2025 Q6.

## Second order differential equations [5.1]

$$a\frac{d^2y}{dx^2} + b\frac{dy}{dx} + cy = f(x)$$

**General solution = complementary function (CF) + particular integral (PI)**

### Step 1: CF
Solve the **auxiliary equation** $am^2 + bm + c = 0$.

| Roots | CF |
|---|---|
| Two real: $m_1$, $m_2$ | $Ae^{m_1x} + Be^{m_2x}$ |
| Equal: $m$ | $(A + Bx)e^{mx}$ |
| Complex: $p \pm qi$ | $e^{px}(A\cos qx + B\sin qx)$ |

### Step 2: PI
Try the same **type** of function as $f(x)$.

| $f(x)$ | Try |
|---|---|
| $ke^{px}$ | $\lambda e^{px}$ |
| $A + Bx$ | $\lambda + \mu x$ |
| $p + qx + cx^2$ | $\lambda + \mu x + \nu x^2$ |
| $m\cos\omega x + n\sin\omega x$ | $\lambda\cos\omega x + \mu\sin\omega x$, **both** |

**If your trial is already in the CF, multiply it by $x$.** If that is in the CF too, use $x^2$.

Differentiate twice, put it into the equation, and **compare coefficients**.

### Step 3: constants
Find A and B **last**, from the **full** general solution. Use $y$ and $\dfrac{dy}{dx}$ at the given $x$.

### Common mistakes
- A and B found from the CF only.
- The trial not multiplied by $x$ when it is in the CF.
- Only $\sin$ tried when $f(x)$ has only $\sin$. You need both.
- Only $\mu x$ tried for $f(x) = 4x$. Include the constant.
- Missing "$y =$" in the final answer.
- Product rule forgotten when differentiating $\lambda xe^{px}$.
- $p \pm qi$ with $p$ and $q$ swapped in the CF.

### Worked example
Solve $\dfrac{d^2y}{dx^2} - 3\dfrac{dy}{dx} + 2y = 4x$, with $y = 3$ and $\dfrac{dy}{dx} = 4$ at $x = 0$.
- $m^2 - 3m + 2 = 0$, so $m = 1$ or $2$. CF: $Ae^x + Be^{2x}$
- Try $y = \lambda + \mu x$: $\;0 - 3\mu + 2\lambda + 2\mu x = 4x$
- $\mu = 2$ and $2\lambda = 6$, so $\lambda = 3$
- $y = Ae^x + Be^{2x} + 2x + 3$
- $x = 0$: $A + B + 3 = 3$ and $A + 2B + 2 = 4$
- $B = 2$, $A = -2$

$$y = 2e^{2x} - 2e^x + 2x + 3$$

**If the right side were $e^{2x}$**: $e^{2x}$ is in the CF, so try $\lambda xe^{2x}$. This gives $\lambda = 1$.

Sources: Pearson IAL Mathematics specification Issue 3, FP2 point 5.1. Mark schemes and examiner reports WFM02 October 2020 Q8, January 2021 Q6, June 2021 Q6, October 2021 Q7, January 2022 Q2, June 2022 Q7, January 2023 Q9, June 2023 Q4, January 2024 Q6, June 2024 Q8, January 2025 Q6, June 2025 Q4.

## Maclaurin and Taylor series [6.1, 6.2, 6.3]

### In the booklet
**Maclaurin**: powers of $x$

$$f(x) = f(0) + xf'(0) + \frac{x^2}{2!}f''(0) + \ldots$$

**Taylor**: powers of $h = x - a$

$$f(x) = f(a) + hf'(a) + \frac{h^2}{2!}f''(a) + \ldots$$

The next term has $f'''$ and $3!$. The booklet also has the series for $e^x$, $\ln(1 + x)$, $\sin x$, $\cos x$ and $\arctan x$. $\ln(1 + x)$ needs $-1 < x \leq 1$.

### Method
1. Differentiate as many times as you need. **Simplify** each time.
2. Put in $x = a$ (or 0) for **each** derivative. Write the values.
3. Put them into the formula. **Quote** the formula first.
4. Simplify the factorials.

### Using a standard series
Replace $x$ with the new expression: $e^{2x} = 1 + 2x + \dfrac{(2x)^2}{2!} + \ldots$

For a product, multiply two series. Keep all terms up to the power asked for.

### Approximations
Taylor series work well **near $x = a$**. To estimate $f(b)$, put $x = b$ on both sides.

### Common mistakes
- $2!$ and $3!$ missing.
- Chain rule or product rule missed in higher derivatives.
- $x$ used in place of $(x - a)$.
- Derivatives left as expressions, not numbers.
- $(2x)^2$ written as $2x^2$.
- $f(x) = \ldots$ written when the question calls the function $y$.

### Worked example
**1.** Expand $\tan x$ in powers of $\left(x - \dfrac\pi4\right)$ up to the cubed term.
- $f = \tan x$, value 1
- $f' = \sec^2x$, value 2
- $f'' = 2\sec^2x\tan x$, value 4
- $f''' = 4\sec^2x\tan^2x + 2\sec^4x$, value $8 + 8 = 16$

With $h = x - \dfrac\pi4$: $\quad\tan x = 1 + 2h + 2h^2 + \dfrac83h^3 + \ldots$

**2.** Expand $e^{2x}\cos x$ up to $x^2$.
- $(1 + 2x + 2x^2)\left(1 - \dfrac{x^2}{2}\right)$
- $= 1 + 2x + \dfrac32x^2 + \ldots$

Sources: Pearson IAL Mathematics specification Issue 3, FP2 points 6.1 to 6.3, and the IAL formulae booklet. Mark schemes and examiner reports WFM02 October 2021 Q5, January 2022 Q5, January 2023 Q1 and Q4, June 2023 Q6, January 2024 Q4, June 2024 Q2 and Q7, January 2025 Q3, June 2025 Q2.

## Series solutions of differential equations [6.4]

### The idea
You can't always solve the equation. But you can find $y$, $\dfrac{dy}{dx}$, $\dfrac{d^2y}{dx^2}$, and so on at one point, and put them into a Taylor series:

$$y = y_0 + (x - x_0)y_0' + \frac{(x - x_0)^2}{2!}y_0'' + \ldots$$

The next term is $\dfrac{(x - x_0)^3}{3!}y_0'''$. If $x_0 = 0$, the brackets become $x$.

### Method
1. Write the given values of $x_0$, $y_0$ and perhaps $y_0'$.
2. Use the **equation** to find the next derivative at $x_0$.
3. **Differentiate the whole equation** with respect to $x$. Use the product rule and the chain rule.
4. Put in the numbers to get the next derivative.
5. Repeat until you have enough terms.
6. Put the values into the series.

### Differentiating terms with $y$

| Term | Derivative |
|---|---|
| $y^2$ | $2y\dfrac{dy}{dx}$ |
| $xy$ | $y + x\dfrac{dy}{dx}$ |
| $x\dfrac{dy}{dx}$ | $\dfrac{dy}{dx} + x\dfrac{d^2y}{dx^2}$ |
| $y\dfrac{dy}{dx}$ | $\left(\dfrac{dy}{dx}\right)^2 + y\dfrac{d^2y}{dx^2}$ |
| $\left(\dfrac{dy}{dx}\right)^2$ | $2\dfrac{dy}{dx}\dfrac{d^2y}{dx^2}$ |

### Common mistakes
- $\dfrac{dy}{dx}$ left out when differentiating $y^2$.
- Product rule missed on $x\dfrac{dy}{dx}$.
- Putting in numbers **before** differentiating.
- Factorials forgotten.
- Powers of $x$ used when $x_0$ is not 0.
- Trying to solve the equation with an auxiliary equation. The question asks for a **series**.
- No "$y =$" in the answer.

### Worked example
**1.** $\dfrac{dy}{dx} = x + y^2$, with $y = 1$ at $x = 0$. Find $y$ up to $x^3$.
- $y' = 0 + 1 = 1$
- $y'' = 1 + 2yy' = 1 + 2 = 3$
- $y''' = 2(y')^2 + 2yy'' = 2 + 6 = 8$
- $y = 1 + x + \dfrac{3}{2}x^2 + \dfrac{8}{6}x^3 = 1 + x + \dfrac32x^2 + \dfrac43x^3 + \ldots$

**2.** $\dfrac{d^2y}{dx^2} + x\dfrac{dy}{dx} + y = 0$, with $y = 1$ and $\dfrac{dy}{dx} = 0$ at $x = 0$. Find $y$ up to $x^4$.
- $y'' = -xy' - y = -1$
- $y''' = -xy'' - 2y' = 0$
- $y'''' = -xy''' - 3y'' = 3$
- $y = 1 - \dfrac{x^2}{2} + \dfrac{3x^4}{24} = 1 - \dfrac{x^2}{2} + \dfrac{x^4}{8} + \ldots$

Sources: Pearson IAL Mathematics specification Issue 3, FP2 point 6.4 (example 2 is the equation given there). Mark schemes and examiner reports WFM02 October 2020 Q1, January 2021 Q5, June 2021 Q4, June 2022 Q5, January 2023 Q4, June 2024 Q2, January 2025 Q3, June 2025 Q2.

## Polar coordinates and curves [7.1]

### The system
A point is $(r, \theta)$: $r$ is the distance from the **pole** O, and $\theta$ is the angle from the **initial line**, anticlockwise, in radians. In this unit $r \geq 0$.

### Changing between systems
Learn these. They are not in the booklet.
- $x = r\cos\theta$ and $y = r\sin\theta$
- $r^2 = x^2 + y^2$ and $\tan\theta = \dfrac yx$

### Curves to know

| Equation | Shape |
|---|---|
| $r = a$ | circle, centre O, radius $a$ |
| $\theta = \alpha$ | half-line from O |
| $r = 2a\cos\theta$ | circle through O, centre $(a, 0)$, radius $a$ |
| $r = p\sec(\alpha - \theta)$ | straight line, distance $p$ from O |
| $r = k\theta$ | spiral from O |
| $r = a(1 + \cos\theta)$ | **cardioid** (heart), point at O, widest to the right |
| $r = a(1 - \cos\theta)$ | cardioid, widest to the left |
| $r = a(3 + 2\cos\theta)$ | closed curve round O, slightly dented on the left |
| $r = a\cos2\theta$ | 2 loops along the initial line, since $r \geq 0$ |
| $r^2 = a^2\cos2\theta$ | 2 loops, like a figure 8 |

### Method: sketch
1. Make a table: $\theta = 0, \dfrac\pi2, \pi, \dfrac{3\pi}{2}$ and any $\theta$ where $r = 0$.
2. Find where $r$ is **negative**. There is no curve there.
3. Use symmetry. An equation in $\cos\theta$ only is symmetrical about the **initial line**.
4. Mark $r$ where the curve crosses the axes.

### Method: change to Cartesian
Multiply by $r$ if that makes $r\cos\theta$, $r\sin\theta$ or $r^2$. Then replace.

### Common mistakes
- $\theta$ in degrees.
- Four loops for $r = a\cos2\theta$. Where $r < 0$ there is no curve.
- A cardioid drawn as a circle. It has a sharp point at O.
- $r$ not given when the question asks for polar **coordinates**.
- No values marked on the sketch.

### Worked example
**1.** Find the Cartesian equation of $r = 6\cos\theta$.
- Multiply by $r$: $r^2 = 6r\cos\theta$
- $x^2 + y^2 = 6x$
- $(x - 3)^2 + y^2 = 9$: circle, centre $(3, 0)$, radius 3

**2.** Where do $r = 3$ and $r = 2 + 2\cos\theta$ meet, for $0 \leq \theta \leq \pi$?
- $2 + 2\cos\theta = 3$, so $\cos\theta = \dfrac12$
- $\theta = \dfrac\pi3$. The point is $\left(3, \dfrac\pi3\right)$.

Sources: Pearson IAL Mathematics specification Issue 3, FP2 point 7.1. Mark schemes and examiner reports WFM02 January 2024 Q5, June 2024 Q10, June 2025 Q7.

## Areas and tangents in polar coordinates [7.2]

### Area
**In the booklet**:

$$A = \frac12\int_\alpha^\beta r^2\,d\theta$$

1. Square $r$. Expand fully.
2. Use the **double angle** formulas:
 - $\cos^2\theta = \frac12(1 + \cos2\theta)$
 - $\sin^2\theta = \frac12(1 - \cos2\theta)$
3. Choose the limits from the **sketch**.
4. Integrate. Show the limits going in.

### Area between two curves
1. Find where they meet.
2. Draw the line from O to that point. It cuts the region into **parts**.
3. For each part, ask: which curve is the **outer edge**?
4. Add or subtract. A part may be a **sector** ($\frac12r^2\theta$) or a **triangle**.

### Tangents

| Tangent is | Use | Solve |
|---|---|---|
| **parallel** to the initial line | $y = r\sin\theta$ | $\dfrac{dy}{d\theta} = 0$ |
| **perpendicular** to the initial line | $x = r\cos\theta$ | $\dfrac{dx}{d\theta} = 0$ |

Then find $r$ from the equation of the curve.

### Common mistakes
- $\frac12$ missing, or $r$ not squared.
- $(a + b\cos\theta)^2$ with no middle term.
- The same limits used for both curves. Each part has its **own** limits.
- $\dfrac{dr}{d\theta} = 0$ used for tangents. It is $\dfrac{dy}{d\theta}$ or $\dfrac{dx}{d\theta}$.
- Parallel and perpendicular swapped.
- $r$ not found.
- A whole curve found from half, but not doubled.

### Worked example
$C$: $r = 2(1 + \cos\theta)$, for $0 \leq \theta < 2\pi$

**(a) Area inside $C$**
- $\dfrac12\displaystyle\int_0^{2\pi}4(1 + 2\cos\theta + \cos^2\theta)\,d\theta$
- $= 2\displaystyle\int_0^{2\pi}\left(\tfrac32 + 2\cos\theta + \tfrac12\cos2\theta\right)d\theta$
- $= 2\left[\tfrac32\theta + 2\sin\theta + \tfrac14\sin2\theta\right]_0^{2\pi}$
- $= 6\pi$

**(b) Tangents perpendicular to the initial line**
- $x = 2\cos\theta + 2\cos^2\theta$
- $\dfrac{dx}{d\theta} = -2\sin\theta - 4\cos\theta\sin\theta = -2\sin\theta(1 + 2\cos\theta)$
- $\cos\theta = -\dfrac12$: $\theta = \dfrac{2\pi}{3}$ or $\dfrac{4\pi}{3}$, and $r = 1$
- $\sin\theta = 0$: $\theta = 0$, $r = 4$. At $\theta = \pi$, $r = 0$: this is the sharp point, not one of these tangents.

Sources: Pearson IAL Mathematics specification Issue 3, FP2 point 7.2 (printed as a second 7.1), and the IAL formulae booklet. Mark schemes and examiner reports WFM02 October 2020 Q7, January 2021 Q7, June 2021 Q3, October 2021 Q8, January 2022 Q4, June 2022 Q6, January 2023 Q8, June 2023 Q8, January 2024 Q5, June 2024 Q10, January 2025 Q5, June 2025 Q7.
