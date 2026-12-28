## Proof [1.1, 1.2, 1.3]

### Structure of a proof
1. Start from what is given or known. State any assumption, such as "$n$ is an integer".
2. Go step by step. Each line follows from the one before.
3. End with a **conclusion** that repeats what was to be proved.

### Algebraic building blocks

| Words | Write |
|---|---|
| even number | $2k$ |
| odd number | $2k + 1$ |
| two **different** odd numbers | $2m + 1$ and $2n + 1$ |
| multiple of 3 | $3k$ |
| not a multiple of 3 | $3k + 1$ or $3k + 2$ |
| consecutive integers | $n,\ n + 1$ |

$k$, $m$ and $n$ are integers.

### Proof by exhaustion
Split into a complete list of cases and prove **each** one. Common splits: odd and even; multiples of 3 and the two other types; or every value in a small list. Then state that all cases are covered.

### Disproof by counter-example
One example that makes the statement false is enough. Show the calculation, then say why it fails.

### Useful ideas
- To prove an expression is even, write it as $2(\ldots)$ with an integer in the bracket.
- To prove an expression is positive, complete the square: $(x - a)^2 \geq 0$.
- $x^2 \geq 0$ for real $x$, so $(a - b)^2 \geq 0$ gives $a^2 + b^2 \geq 2ab$.

### Common mistakes
- Testing some numbers and calling it a proof.
- Using a value the statement does not allow. 1 is not prime.
- No conclusion. It loses the last mark.
- Using the same letter for two numbers that can differ.
- Starting from the result you want to prove.

### Worked examples
**1.** Prove that $n^2 + n$ is even for every positive integer $n$.
- $n = 2k$: $4k^2 + 2k = 2(2k^2 + k)$, even.
- $n = 2k + 1$: $(2k+1)(2k+2) = 2(2k+1)(k+1)$, even.

Every integer is even or odd, so $n^2 + n$ is always even.

**2.** Show that "$n^2 - n + 1$ is prime for all $n$" is false.
$n = 5$ gives $25 - 5 + 1 = 21 = 3 \times 7$, which is not prime. So the statement is not true.

Sources: Pearson IAL Mathematics specification Issue 3, P2 points 1.1 to 1.3 (example 2 is the statement in the specification). Mark schemes and examiner reports WMA12 June 2021 Q3, January 2022 Q10, June 2023 Q8, October 2023 Q1, January 2024 Q8, June 2024 Q5, October 2024 Q11, January 2025 Q8, June 2025 Q10.

## Factor theorem, remainder theorem and division [2.1]

### Theorems (not in the formula booklet)
- **Factor theorem**: if $f\left(\frac ba\right) = 0$ then $(ax - b)$ is a factor of $f(x)$. If $(ax - b)$ is a factor then $f\left(\frac ba\right) = 0$.
- **Remainder theorem**: when $f(x)$ is divided by $(ax - b)$ the remainder is $f\left(\frac ba\right)$.

| Divide by | Substitute |
|---|---|
| $x - 3$ | $x = 3$ |
| $x + 3$ | $x = -3$ |
| $2x - 1$ | $x = \frac12$ |
| $3x + 2$ | $x = -\frac23$ |

### Division
$$f(x) = \text{divisor} \times \text{quotient} + \text{remainder}$$
Use long division, or write $(ax - b)(px^2 + qx + r)$ and compare coefficients. Put $0x^2$ or $0x$ in for a missing term.

### Method: factorise a cubic
1. Show $f$ of the correct value is 0. Write the substitution out, then write "so $(x - a)$ is a factor".
2. Divide to get the quadratic.
3. Factorise the quadratic and write all the factors as a **product**.

### Method: find unknown constants
Each piece of information gives one equation. "$(x + 3)$ is a factor" gives $f(-3) = 0$. "Remainder 5" gives $f(\ldots) = 5$. Write "$= 0$" or "$= 5$". Then solve the simultaneous equations.

### How many real roots?
If the quadratic factor has $b^2 - 4ac < 0$, it has no real roots, so the cubic has only one.

### Common mistakes
- Using division when the question says "use the factor theorem".
- $f(-4) = 0$ with no working and no conclusion.
- Wrong sign: for $(x + 4)$ use $-4$.
- Setting the remainder equation equal to 0.
- Stopping at $(x-2)(\text{quadratic})$ when the quadratic factorises.

### Worked example
$f(x) = 6x^3 + 11x^2 - x - 6$. Show that $(x + 1)$ is a factor and factorise fully.
$$f(-1) = -6 + 11 + 1 - 6 = 0$$
so $(x + 1)$ is a factor.
$$f(x) = (x + 1)(6x^2 + 5x - 6)$$
$$f(x) = (x + 1)(3x - 2)(2x + 3)$$
Remainder when $f(x)$ is divided by $(x - 1)$: $f(1) = 6 + 11 - 1 - 6 = 10$.

Sources: Pearson IAL Mathematics specification Issue 3, P2 point 2.1 (the cubic is one named in the specification). Mark schemes and examiner reports WMA12 June 2024 Q4, October 2024 Q3, January 2025 Q5, June 2025 Q4, October 2025 Q4.

## Circles [3.1]

### Learn (not in the formula booklet)
$$(x - a)^2 + (y - b)^2 = r^2$$
Centre $(a, b)$, radius $r$.

### Expanded form
For $x^2 + y^2 + px + qy + s = 0$, complete the square in $x$ and in $y$. Move the constants to the right. The right side is $r^2$, so take the square root.

### Circle facts
- The angle in a semicircle is 90°. If angle $APB = 90°$ then $AB$ is a diameter.
- The perpendicular from the centre to a chord **bisects** the chord.
- A tangent is **perpendicular** to the radius at the point of contact.

### Methods
**Equation from a diameter $AB$**: centre is the midpoint. Radius is the distance from the centre to $A$.

**Tangent at $P$**: find the gradient of the radius $CP$. Tangent gradient is $-1 \div$ that. Use $y - y_1 = m(x - x_1)$.

**Line and circle**: substitute the line into the circle to get a quadratic.
- $b^2 - 4ac > 0$: two points. $= 0$: tangent. $< 0$: they do not meet.

**Length of a chord**: distance $d$ from centre to chord, then half the chord $= \sqrt{r^2 - d^2}$.

**Two circles**: compare the distance between centres with $r_1 + r_2$. Equal means they touch externally. Greater means they do not meet.

### Common mistakes
- Centre signs reversed. $(x + 3)^2$ means $a = -3$.
- Giving $r^2$ as the radius.
- Mixing up radius and diameter.
- Forgetting to subtract the squares when completing the square.
- Working without a sketch. Draw one.

### Worked example
Circle $C$: $x^2 + y^2 - 6x + 4y - 12 = 0$. Find the centre, the radius and the tangent at $P(6, 2)$.
$$(x-3)^2 - 9 + (y+2)^2 - 4 - 12 = 0$$
$$(x-3)^2 + (y+2)^2 = 25$$
Centre $(3, -2)$, radius 5.

Gradient of $CP = \dfrac{2 - (-2)}{6 - 3} = \dfrac43$. Tangent gradient $= -\dfrac34$.
$$y - 2 = -\tfrac34(x - 6)$$
$$3x + 4y - 26 = 0$$

Sources: Pearson IAL Mathematics specification Issue 3, P2 point 3.1. Mark schemes and examiner reports WMA12 June 2024 Q7, October 2024 Q10, January 2025 Q6, June 2025 Q2, October 2025 Q6.

## Sequences and arithmetic series [4.1, 4.2, 4.3]

### Sequences
- **nth term formula**: substitute $n$. Example $u_n = 3n + 2$.
- **Recurrence relation**: $u_{n+1} = f(u_n)$ with a first term. Work out one term at a time.
- **Increasing**: $u_{n+1} > u_n$ for all $n$. **Decreasing**: $u_{n+1} < u_n$ for all $n$.
- **Periodic**: the terms repeat. The **order** is how many terms before they repeat. Give a reason, such as $u_4 = u_1$.

### Sigma notation
$\sum_{r=1}^{n} u_r$ means add $u_1$ to $u_n$. From $r = 1$ to $r = n$ there are $n$ terms. From $r = m$ to $r = n$ there are $n - m + 1$.

For a periodic sequence, find the sum of one cycle, multiply by the number of full cycles, then add what is left.

### Arithmetic series (first term $a$, common difference $d$, last term $l$)

| Formula | Booklet |
|---|---|
| $u_n = a + (n - 1)d$ | given |
| $S_n = \frac n2 [2a + (n-1)d]$ | given |
| $S_n = \frac n2 (a + l)$ | given |
| $1 + 2 + \ldots + n = \frac12 n(n+1)$ | learn |

### Proof of the sum (you must know it)
$$S_n = a + (a + d) + \ldots + (l - d) + l$$
$$S_n = l + (l - d) + \ldots + (a + d) + a$$
Add: each of the $n$ pairs is $a + l$, so $2S_n = n(a + l)$ and $S_n = \frac n2(a + l)$. With $l = a + (n-1)d$, $S_n = \frac n2[2a + (n-1)d]$.

### Common mistakes
- $78 + 17 - 3$ in place of $78 + 17(-3)$. Use brackets for a negative $d$.
- Mixing up $u_n$ (one term) and $S_n$ (a total).
- Saying "periodic" with no reason.
- Using $n$ that is not a whole number. Test the integers on each side.
- Leaving out steps, or the reversed line, in the proof.

### Worked examples
**1.** Arithmetic series with $a = 78$, $d = -3$. Find $u_{18}$ and $S_{18}$.
$$u_{18} = 78 + 17(-3) = 27$$
$$S_{18} = \tfrac{18}{2}(78 + 27) = 945$$

**2.** $u_1 = 3$, $u_{n+1} = \dfrac{6}{u_n}$. Then $u_2 = 2$, $u_3 = 3$. The sequence has order 2, because $u_3 = u_1$.
$$\sum_{r=1}^{25} u_r = 12(3 + 2) + 3 = 63$$

Sources: Pearson IAL Mathematics specification Issue 3, P2 points 4.1 to 4.3; Pearson formula booklet Issue 2. Mark schemes and examiner reports WMA12 October 2022 Q3, June 2023 Q11, October 2023 Q2 and Q8, January 2024 Q7, June 2024 Q2, October 2024 Q2, January 2025 Q1, June 2025 Q5, October 2025 Q1.

## Geometric series [4.4]

### Formulas (all given in the booklet)
First term $a$, common ratio $r$.
$$u_n = ar^{n-1}$$
$$S_n = \frac{a(1 - r^n)}{1 - r}$$
$$S_\infty = \frac{a}{1 - r}, \quad |r| < 1$$

- $r = \dfrac{u_2}{u_1} = \dfrac{u_3}{u_2}$. Three terms $p, q, s$ are geometric if $\dfrac qp = \dfrac sq$, so $q^2 = ps$.
- A geometric series is **convergent** only if $|r| < 1$. State this when asked why $S_\infty$ exists.

### Proof of the sum (you must know it)
$$S_n = a + ar + ar^2 + \ldots + ar^{n-1}$$
$$rS_n = ar + ar^2 + \ldots + ar^{n-1} + ar^n$$
Subtract: $S_n - rS_n = a - ar^n$
$$S_n(1 - r) = a(1 - r^n) \Rightarrow S_n = \frac{a(1-r^n)}{1-r}$$
Show at least three terms, including the first and last.

### Method: find $n$ with logs
1. Write the inequality and make $r^n$ or $r^{n-1}$ the subject.
2. Take logs of both sides.
3. Divide by $\log r$. If $r < 1$, $\log r$ is negative, so **reverse the inequality**.
4. Give the smallest or largest whole number that fits.

### Percentages
An increase of 4% a year means $r = 1.04$. A decrease of 15% means $r = 0.85$. Check if "year 1" is $a$ or $ar$.

### Common mistakes
- Using $ar^n$ for the $n$th term.
- Finding $r$ upside down.
- $10 \times 0.8^{k-1}$ is **not** $8^{k-1}$.
- Rounding $r$ early, then using it again.
- Not reversing the inequality.
- Using $S_n$ when the question asks for a single term.

### Worked example
A geometric series has $u_2 = 24$ and $u_5 = 3$. Find $r$, $a$ and $S_\infty$, and the least $n$ for which $S_\infty - S_n < 0.01$.
$$r^3 = \frac{3}{24} = \frac18 \Rightarrow r = \tfrac12,\ a = 48$$
$$S_\infty = \frac{48}{1 - \frac12} = 96$$
$S_\infty - S_n = 96\left(\frac12\right)^n < 0.01$, so $n > \dfrac{\log(0.01 \div 96)}{\log 0.5} = 13.2$. Least $n = 14$.

Sources: Pearson IAL Mathematics specification Issue 3, P2 point 4.4; Pearson formula booklet Issue 2. Mark schemes and examiner reports WMA12 June 2024 Q10, October 2024 Q7, January 2025 Q4, June 2025 Q7, October 2025 Q8 and Q9.

## Binomial expansion [4.5]

### Formulas (given in the booklet)
$$(a+b)^n = a^n + \binom n1 a^{n-1}b$$
$$\qquad + \binom n2 a^{n-2}b^2 + \ldots + b^n$$
$$\binom nr = {}^nC_r = \frac{n!}{r!(n-r)!}$$
Here $n$ is a **positive integer**, so the expansion has $n + 1$ terms and stops.

The general term is $\dbinom nr a^{n-r} b^r$. The powers of $a$ and $b$ add to $n$.

### Method: first terms of $(p + qx)^n$
1. Write $a = p$ and $b = (qx)$, with the bracket and the sign.
2. Write out each term unsimplified.
3. Raise **both** the number and $x$ to the power.
4. Simplify each term.

### Method: one coefficient
Pick the $r$ that gives the power of $x$ you need. Work out only that term. "Coefficient" means the number, with no $x$.

### Method: a product such as $(c + dx)(p + qx)^n$
List every pair of terms that makes the power you need, then add.

### Method: an approximation
Choose $x$ so that $p + qx$ equals the number. Substitute that $x$ into your expansion. Do not use the calculator's value for the power.

### Method: unknown constants
Write the coefficients in terms of the unknown. Use the information given to form an equation. Reject values that do not fit the conditions.

### Common mistakes
- $(3x)^2$ written as $3x^2$. It is $9x^2$.
- Losing the minus sign. Odd powers of a negative stay negative.
- Leaving $1^7$ or $+ {-28}x$ unsimplified.
- Using $(1 + x)^n$ without taking the factor out of $(p + qx)^n$ first.
- Missing one of the two products in $(c + dx)(\ldots)$.

### Worked example
Find the first 4 terms of $(2 - 3x)^6$ in ascending powers of $x$, simplified.
- $2^6 = 64$
- $\binom61 2^5(-3x) = 6 \times 32 \times (-3)x = -576x$
- $\binom62 2^4(-3x)^2 = 15 \times 16 \times 9x^2 = 2160x^2$
- $\binom63 2^3(-3x)^3 = 20 \times 8 \times (-27)x^3 = -4320x^3$

Coefficient of $x^2$ in $(1 + 2x)(2 - 3x)^6$:
$$2160 + 2(-576) = 1008$$

Sources: Pearson IAL Mathematics specification Issue 3, P2 point 4.5; Pearson formula booklet Issue 2. Mark schemes and examiner reports WMA12 June 2024 Q1, October 2024 Q5, January 2025 Q2, June 2025 Q1, October 2025 Q2.

## Exponentials and logarithms [5.1, 5.2, 5.3]

### The graph of $y = a^x$ ($a > 0$, $a \neq 1$)
- Passes through $(0, 1)$. Always above the x-axis. Asymptote $y = 0$.
- $a > 1$: increasing. $0 < a < 1$: decreasing.

### Definition
$$\log_a n = x \iff a^x = n$$

### Laws of logs

| Law | Booklet |
|---|---|
| $\log_a x + \log_a y = \log_a(xy)$ | learn |
| $\log_a x - \log_a y = \log_a\left(\frac xy\right)$ | learn |
| $k\log_a x = \log_a(x^k)$ | learn |
| $\log_a a = 1$ and $\log_a 1 = 0$ | learn |
| $\log_a x = \dfrac{\log_b x}{\log_b a}$ | given |

You can only take the log of a **positive** number.

### Method: $a^x = b$
Take logs of both sides: $x\log a = \log b$, so $x = \dfrac{\log b}{\log a}$.

If the powers differ, such as $2^{x+1} = 5^x$, take logs, expand the bracket, collect the $x$ terms, factorise and divide.

### Method: quadratics in $a^x$
$a^{2x} = (a^x)^2$ and $a^{x+1} = a \times a^x$. Let $u = a^x$ and solve. Reject $u \leq 0$, because $a^x > 0$.

### Method: log equations
1. Use the power law first.
2. Combine into one log on one side. Replace a number: $1 = \log_a a$.
3. Remove the log: $\log_a A = k \Rightarrow A = a^k$.
4. Solve, then **check** each answer in the original. Reject any that gives a log of a negative number or zero.

### Common mistakes
- $\log(a + b)$ is **not** $\log a + \log b$.
- $(\log_5 y)^2$ is **not** $\log_5 y^2$.
- $\dfrac{\log x}{\log y}$ is **not** $\log x - \log y$.
- Keeping an answer that is not allowed.
- Rounding before the end.

### Worked examples
**1.** Solve $2\log_3 x - \log_3(x - 2) = 2$.
$$\log_3 \frac{x^2}{x-2} = 2 \Rightarrow \frac{x^2}{x - 2} = 9$$
$$x^2 - 9x + 18 = 0 \Rightarrow x = 3 \text{ or } 6$$
Both make $x - 2$ positive, so both are valid.

**2.** Solve $3^{2x} - 10(3^x) + 9 = 0$. Let $u = 3^x$: $(u-1)(u-9) = 0$, so $x = 0$ or $x = 2$.

Sources: Pearson IAL Mathematics specification Issue 3, P2 points 5.1 to 5.3; Pearson formula booklet Issue 2. Mark schemes and examiner reports WMA12 June 2021 Q2, June 2022 Q9, June 2023 Q6, October 2023 Q5, January 2024 Q6, June 2024 Q3, October 2024 Q6, June 2025 Q6, October 2025 Q9.

## Trigonometric identities and equations [6.1, 6.2]

### Learn (not in the formula booklet)
$$\sin^2\theta + \cos^2\theta \equiv 1$$
$$\tan\theta \equiv \frac{\sin\theta}{\cos\theta}$$

### All solutions in one turn
Let PV be the value from your calculator.

| Equation | Solutions |
|---|---|
| $\sin\theta = k$ | PV and $180° - $ PV |
| $\cos\theta = k$ | PV and $360° - $ PV |
| $\tan\theta = k$ | PV and PV $+ 180°$ |

Add or subtract 360° (180° for tan) for more. In radians use $\pi$ for 180°.

### Method: $\sin(2x + 30°) = k$
1. Change the interval to match the bracket.
2. Find PV and **all** solutions for the bracket in that new interval.
3. Undo the bracket for each one: subtract, then divide.
4. Check that each is in the original interval.

### Method: quadratics
1. If there are $\sin^2$ and $\cos$ (or the reverse), use the identity to get one function.
2. If there is $\tan\theta$ and $\sin\theta$ or $\cos\theta$, write $\tan\theta = \frac{\sin\theta}{\cos\theta}$.
3. Factorise or use the formula. Reject values outside $-1$ to $1$ for sin and cos.

### Proving an identity
Start with one side. Change it step by step until it is the other side. Put fractions over a common denominator.

### Common mistakes
- **Dividing by $\sin\theta$ or $\cos\theta$.** You lose solutions. Take it out as a factor.
- Stopping at the first solution.
- Finding extra solutions after undoing the bracket. Do it before.
- Answers in degrees when the interval is in radians.
- Truncating, not rounding, the last figure.
- Writing "sin" or "cos" with no angle.
- Squaring both sides without checking for false solutions.

### Worked example
Solve $6\cos^2 x + \sin x - 5 = 0$ for $0 \leq x < 360°$.
$$6(1 - \sin^2 x) + \sin x - 5 = 0$$
$$6\sin^2 x - \sin x - 1 = 0$$
$$(3\sin x + 1)(2\sin x - 1) = 0$$
- $\sin x = \frac12$: $x = 30°, 150°$
- $\sin x = -\frac13$: PV $= -19.5°$, so $x = 199.5°, 340.5°$

Sources: Pearson IAL Mathematics specification Issue 3, P2 points 6.1 and 6.2 (the example is an equation named in the specification). Mark schemes and examiner reports WMA12 January 2020 Q7, October 2020 Q7, October 2023 Q3, January 2024 Q9, June 2024 Q8, October 2024 Q9, January 2025 Q10, June 2025 Q8, October 2025 Q5.

## Stationary points and optimisation [7.1]

### Must know
- **Stationary point**: $\dfrac{dy}{dx} = 0$.
- **Increasing** function: $f'(x) > 0$. **Decreasing** function: $f'(x) < 0$.

| $\dfrac{d^2y}{dx^2}$ at the point | Type |
|---|---|
| positive | minimum |
| negative | maximum |
| zero | the test does not decide; check $\frac{dy}{dx}$ on each side |

A **point of inflexion** that is stationary has the same sign of $\dfrac{dy}{dx}$ on both sides.

### Method: stationary points
1. Differentiate. Set $\dfrac{dy}{dx} = 0$ and write it down.
2. Solve for $x$. Substitute into the **curve** for $y$.
3. Find $\dfrac{d^2y}{dx^2}$, substitute $x$, state its sign and the type.

### Method: increasing or decreasing
Solve $f'(x) > 0$ or $< 0$. It is often a quadratic inequality, so sketch it.

### Method: practical problems
1. Write the quantity to optimise, using two variables.
2. Use the fixed amount (volume, perimeter) to get a second equation. Make one variable the subject.
3. Substitute, so the quantity depends on **one** variable. This is usually a "show that": show every step.
4. Differentiate, set to 0 and solve. Reject values that cannot be a length.
5. Show it is a maximum or minimum.
6. Answer the question. It may ask for the **quantity**, not $x$.

### Common mistakes
- Stopping at $x$ when the maximum or minimum value is asked for.
- Saying "minimum" with no value or sign for $\dfrac{d^2y}{dx^2}$.
- Not writing $\dfrac{dy}{dx} = 0$.
- Missing a face when finding surface area, or the $\frac12$ in a triangle.
- $\dfrac{250}{x}$ differentiates to $-\dfrac{250}{x^2}$.

### Worked example
A closed box has a square base of side $x$ cm and volume 1000 cm³. Find the least surface area.

Height $h = \dfrac{1000}{x^2}$
$$S = 2x^2 + 4xh = 2x^2 + \frac{4000}{x}$$
$$\frac{dS}{dx} = 4x - \frac{4000}{x^2} = 0 \Rightarrow x^3 = 1000$$
$x = 10$ and $S = 200 + 400 = 600$ cm².
$$\frac{d^2S}{dx^2} = 4 + \frac{8000}{x^3} = 12 > 0$$
so this is a minimum.

Sources: Pearson IAL Mathematics specification Issue 3, P2 point 7.1. Mark schemes and examiner reports WMA12 June 2023 Q7, June 2024 Q9, October 2024 Q4, January 2025 Q3, June 2025 Q9, October 2025 Q10.

## Definite integrals and area [8.1, 8.2]

### Must know
$$\int_a^b f'(x)\,dx = f(b) - f(a)$$
Area between the curve and the x-axis from $a$ to $b$ (for $y \geq 0$):
$$\text{Area} = \int_a^b y\,dx$$
This is not in the booklet. No $+c$ is needed.

### Area below the axis
The integral is **negative** where the curve is below the x-axis. The area is the positive value. If the curve crosses the axis between $a$ and $b$, integrate each part separately, then add the positive values.

### Area between a curve and a line, or two curves
1. Put them equal to find where they meet.
2. Area $= \displaystyle\int_a^b (\text{top} - \text{bottom})\,dx$

Or find the area under the curve and subtract (or add) a triangle, rectangle or trapezium.

### Setting out
1. Write the integral with its limits.
2. Integrate, in square brackets with the limits.
3. Show the substitution of both limits.
4. Give the exact value unless told otherwise.

When the question says "algebraic integration" or "calculators not allowed", an answer alone scores nothing.

### Using a known integral
If $\displaystyle\int_a^b f(x)\,dx = k$ then $\displaystyle\int_a^b 3f(x)\,dx = 3k$ and $\displaystyle\int_a^b (f(x) + 2)\,dx = k + 2(b - a)$.

### Common mistakes
- Subtracting in the wrong order. Do upper limit minus lower limit.
- Dropping brackets when the lower limit is negative.
- Adding a region that should be subtracted. Shade a sketch.
- Using the wrong limits, such as the y-values.
- Rewriting $\sqrt x$ or $\frac{1}{x^2}$ wrongly before integrating.

### Worked example
Find the area enclosed by $y = 6x - x^2$ and $y = 2x$.

They meet where $6x - x^2 = 2x$, so $x(4 - x) = 0$ and $x = 0, 4$.
$$\text{Area} = \int_0^4 (6x - x^2 - 2x)\,dx$$
$$= \left[2x^2 - \frac{x^3}{3}\right]_0^4 = 32 - \frac{64}{3} = \frac{32}{3}$$

Sources: Pearson IAL Mathematics specification Issue 3, P2 points 8.1 and 8.2 (the example is the one in the specification). Mark schemes and examiner reports WMA12 June 2019 Q10, January 2024 Q10, October 2024 Q8, January 2025 Q9, June 2025 Q3, October 2025 Q7 and Q8.

## The trapezium rule [8.3]

### Formula (given in the booklet)
$\displaystyle\int_a^b y\,dx$ is approximately
$$\tfrac12 h\{(y_0 + y_n) + 2(y_1 + \ldots + y_{n-1})\}$$
$$h = \frac{b - a}{n}$$
$n$ is the number of **strips**. There are $n + 1$ y-values.

### Method
1. Find $h$. If a table is given, $h$ is the gap between x-values.
2. Find the missing y-values to the accuracy asked for.
3. First and last once, all the others doubled.
4. Write the full bracket before you use the calculator.

### Over or under?
- Curve bends **upwards** (gradient increasing): trapezia lie above the curve, so it is an **overestimate**.
- Curve bends **downwards**: trapezia lie below, so it is an **underestimate**.

A sketch with one trapezium is a good reason.

### More accuracy
Use **more strips**, so each one is narrower.

### Using your answer for a related integral
Do not start again. Change the integral into the one you have.
- $\displaystyle\int 3f(x)\,dx = 3 \times$ your answer
- $\displaystyle\int_a^b (f(x) + 2)\,dx =$ your answer $+\ 2(b - a)$
- With logs or powers, use the laws first: $\log_2 (8x) = 3 + \log_2 x$.

### Percentage error
$$\frac{|\text{estimate} - \text{exact}|}{\text{exact}} \times 100$$

### Common mistakes
- Taking $n$ as the number of y-values. 5 values means 4 strips.
- Leaving out the outer bracket, so that $\frac12 h$ multiplies only the first part.
- Doubling the first or last value.
- Repeating the rule when the question says "use your answer to part (a)".

### Worked example
Use 4 strips to estimate $\displaystyle\int_0^1 \sqrt{2x + 1}\,dx$.

$h = 0.25$

| $x$ | 0 | 0.25 | 0.5 | 0.75 | 1 |
|---|---|---|---|---|---|
| $y$ | 1 | 1.2247 | 1.4142 | 1.5811 | 1.7321 |

$$\tfrac12(0.25)\{2.7321 + 2(4.2200)\} = 1.40$$
The curve bends downwards, so this is an underestimate.

Sources: Pearson IAL Mathematics specification Issue 3, P2 point 8.3; Pearson formula booklet Issue 2. Mark schemes and examiner reports WMA12 June 2024 Q6, October 2024 Q1, January 2025 Q7, June 2025 Q5, October 2025 Q3.
