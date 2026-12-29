## Proof by contradiction [1.1]

### Structure
1. **Assume the opposite** of the statement. Write it out in full, with its conditions.
2. Use algebra or logic, one step at a time.
3. Reach something **impossible**, or something that disagrees with the assumption.
4. **Conclude**: "This is a contradiction, so the assumption is false. So [the statement] is true."

### Writing the opposite

| Statement | Assumption |
|---|---|
| $\sqrt2$ is irrational | $\sqrt2 = \frac ab$, where $a$ and $b$ are integers with **no common factor** |
| There are infinitely many primes | There is a **finite** number of primes |
| If $n^2$ is even, $n$ is even | There is an $n$ with $n^2$ even and $n$ **odd** |
| $f(x) \geq 2$ for all $x > 0$ | There **exists** an $x > 0$ with $f(x) < 2$ |

The opposite of "for all" is "there exists". The opposite of $\geq$ is $<$.

### Proof 1: $\sqrt2$ is irrational
- Assume $\sqrt2 = \frac ab$, with $a$, $b$ integers with no common factor.
- Then $a^2 = 2b^2$, so $a^2$ is even, so $a$ is even. Let $a = 2k$.
- $4k^2 = 2b^2$, so $b^2 = 2k^2$. So $b^2$ is even and $b$ is even.
- $a$ and $b$ both have a factor of 2. This contradicts "no common factor".
- So $\sqrt2$ is irrational.

### Proof 2: infinitely many primes
- Assume there is a finite number, $p_1, p_2, \ldots, p_n$.
- Let $N = p_1p_2\cdots p_n + 1$.
- Dividing $N$ by any prime in the list leaves remainder 1, so none of them is a factor.
- So $N$ is prime, or has a prime factor **not in the list**. Contradiction.
- So there are infinitely many primes.

### Inequality proofs
Multiply up only by something you know is **positive**, and say so. Then collect terms on one side and make a perfect square: $(a - b)^2 < 0$ is impossible for real numbers.

### Common mistakes
- Leaving the conditions out of the assumption, such as "$a$ and $b$ positive".
- Testing numbers. That proves nothing.
- Leaving out "no common factor".
- Saying "$N$ is prime". It might not be. It has a prime factor not in the list.
- No final conclusion.

### Worked example
Prove that $x + \dfrac9x \geq 6$ for $x > 0$.
- Assume there is an $x > 0$ with $x + \dfrac9x < 6$.
- $x > 0$, so multiply by $x$: $x^2 + 9 < 6x$
- $x^2 - 6x + 9 < 0$, so $(x - 3)^2 < 0$
- A square can't be negative. Contradiction, so $x + \dfrac9x \geq 6$ for all $x > 0$.

Sources: Pearson IAL Mathematics specification Issue 3, P4 point 1.1. Mark schemes and examiner reports WMA14 June 2021 Q9, October 2021 Q10, January 2022 Q6, June 2022 Q9, October 2022 Q8, January 2023 Q9, June 2023 Q7, October 2023 Q4, January 2024 Q8, June 2024 Q8, October 2024 Q2, January 2025 Q6, June 2025 Q10, October 2025 Q10.

## Partial fractions [2.1]

### Forms

| Denominator | Write as |
|---|---|
| $(x+a)(x+b)$ | $\dfrac{A}{x+a} + \dfrac{B}{x+b}$ |
| $(x+a)(x+b)(x+c)$ | $\dfrac{A}{x+a} + \dfrac{B}{x+b} + \dfrac{C}{x+c}$ |
| $(x+a)(x+b)^2$ | $\dfrac{A}{x+a} + \dfrac{B}{x+b} + \dfrac{C}{(x+b)^2}$ |

A **repeated** factor needs **two** fractions. Quadratic factors such as $x^2 + 4$ are not required.

### Method
1. **Factorise** the denominator.
2. Compare degrees. If the top is the same or higher, **divide first**, or add the quotient: $P + \dfrac{A}{x+a} + \ldots$
3. Write the correct form.
4. Multiply both sides by the whole denominator.
5. **Substitute** values of $x$ that make brackets zero.
6. For the last constant, **compare coefficients** or put in $x = 0$.
7. Write the answer out as fractions.
8. Check with one more value of $x$.

### Finding the quotient
- Same degree: the quotient is a **number**, the ratio of the leading coefficients.
- Top one degree higher: the quotient is $Px + Q$.

### What they are used for
- Integration: each part gives ln, or a power.
- Binomial expansion: expand each part, then add.
- Differentiation: each part is one step.

### Common mistakes
- Only $\dfrac{C}{(x+b)^2}$ for a repeated factor. You need $\dfrac{B}{x+b}$ too.
- Not noticing that the fraction is **improper**.
- Multiplying the repeated factor in twice: $A$ goes with $(x+b)^2$, $B$ with $(x+a)(x+b)$, $C$ with $(x+a)$.
- $x = 2$ put in for the factor $(x + 2)$. Use $x = -2$.
- Finding $A$, $B$, $C$ but never writing the fractions.

### Worked examples
**1.** $\dfrac{3x^2 - 3x + 3}{(x+1)(x-2)^2}$

$$= \frac{A}{x+1} + \frac{B}{x-2} + \frac{C}{(x-2)^2}$$

Top: $A(x-2)^2 + B(x+1)(x-2) + C(x+1)$
- $x = -1$: $9 = 9A$, so $A = 1$
- $x = 2$: $9 = 3C$, so $C = 3$
- $x^2$: $3 = A + B$, so $B = 2$

$$\frac{1}{x+1} + \frac{2}{x-2} + \frac{3}{(x-2)^2}$$

**2.** $\dfrac{2x^2 + 5}{(x-1)(x+2)}$ has equal degrees, so the quotient is 2.

$2x^2 + 5 = 2(x-1)(x+2) + A(x+2) + B(x-1)$
- $x = 1$: $7 = 3A$. $x = -2$: $13 = -3B$.

$$2 + \frac{7}{3(x-1)} - \frac{13}{3(x+2)}$$

Sources: Pearson IAL Mathematics specification Issue 3, P4 point 2.1. Mark schemes and examiner reports WMA14 October 2021 Q3, June 2022 Q2, October 2022 Q2, June 2023 Q3, October 2023 Q7, January 2025 Q5, June 2025 Q4.

## Parametric equations [3.1]

### Must know
- $x$ and $y$ are both given in terms of a **parameter**, such as $t$ or $\theta$.
- Each value of the parameter gives **one point**.
- The **domain** of the Cartesian equation is the range of $x$ values. The **range** is the range of $y$ values.

### Method: change to a Cartesian equation

| Equations contain | Do this |
|---|---|
| simple powers of $t$ | make $t$ the subject of one; substitute in the other |
| $e^t$ or $\ln t$ | same, using logs or powers |
| $\sin t$ and $\cos t$ | $\sin^2 t + \cos^2 t \equiv 1$ |
| $\tan t$ and $\sec t$ | $\sec^2 t \equiv 1 + \tan^2 t$ |
| $\cot t$ and $\cosec t$ | $\cosec^2 t \equiv 1 + \cot^2 t$ |
| $\sin t$ and $\cos 2t$ | $\cos 2t \equiv 1 - 2\sin^2 t$ |
| $\sin 2t$ | $2\sin t\cos t$, then square |

Then state the values of $x$ allowed.

### Method: points
- **Crosses the x-axis**: put $y = 0$, find $t$, then find $x$.
- **Crosses the y-axis**: put $x = 0$, find $t$, then find $y$.
- **Meets a line or curve**: put both parametric equations into its equation. Solve for $t$.
- Check that each $t$ is in the interval given.

### Common shapes
- $x = a + r\cos t$, $y = b + r\sin t$ is a **circle**, centre $(a, b)$, radius $r$.
- $x = at + b$, $y = ct + d$ is a **straight line**.

### Common mistakes
- Giving $t$ as the answer when the question asks for coordinates.
- Leaving out the domain.
- The range of $f$ given with $x$. Use $y$ or $f(x)$.
- Using only the end values of $t$ for the range. There can be a **turning point** between them.
- Losing solutions when dividing by $\sin t$ or $t$.
- Squaring $2\sin t\cos t$ and forgetting to square the 2.

### Worked example
$x = 3\sin t$, $y = 2\cos 2t$, $0 \leq t \leq 2\pi$. Find a Cartesian equation.
- $\sin t = \dfrac x3$
- $y = 2(1 - 2\sin^2 t) = 2 - 4 \times \dfrac{x^2}{9}$

$$y = 2 - \frac{4x^2}{9}, \quad -3 \leq x \leq 3$$

The range is $-2 \leq y \leq 2$.

**Where does it cross the x-axis?** $\dfrac{4x^2}{9} = 2$, so $x = \pm\dfrac{3}{\sqrt2}$.

Sources: Pearson IAL Mathematics specification Issue 3, P4 point 3.1. Mark schemes and examiner reports WMA14 October 2020 Q4, January 2021 Q4, October 2021 Q5, January 2022 Q3, October 2022 Q1 and Q6, January 2023 Q2 and Q8, October 2024 Q3, June 2025 Q5, October 2025 Q3 and Q9.

## Binomial series [4.1]

### Formula (given in the booklet)
For $|x| < 1$ and any rational $n$:

$$(1+x)^n = 1 + nx + \frac{n(n-1)}{2!}x^2$$
$$+\ \frac{n(n-1)(n-2)}{3!}x^3 + \ldots$$

The first number in the bracket must be **1**.

### Method: $(a + bx)^n$
1. **Take out $a$**: $a^n\left(1 + \dfrac{bx}{a}\right)^n$. Remember the power on $a$.
2. Expand with $\dfrac{bx}{a}$ in place of $x$. Keep it in **brackets** so that squares and cubes are right.
3. Simplify each term.
4. Multiply **every** term by $a^n$.
5. State when it is valid.

### When is it valid?
$\left|\dfrac{bx}{a}\right| < 1$, so $|x| < \left|\dfrac ab\right|$. For two expansions together, use the **smaller** range.

### Rewriting first

| Expression | Write as |
|---|---|
| $\dfrac{1}{(2+x)^3}$ | $(2+x)^{-3}$ |
| $\sqrt{4 - x}$ | $(4-x)^{1/2}$ |
| $\dfrac{3+x}{\sqrt{1-2x}}$ | $(3+x)(1-2x)^{-1/2}$ |
| two linear factors | partial fractions, then expand each |

### Using an expansion for a value
1. Find the $x$ that makes the bracket the number you need. Check it is in the valid range.
2. Substitute into the **series**, not the original.
3. Undo any factor to get the value asked for.

### Common mistakes
- Taking out $4$ from $(4 + x)^{1/2}$ as 4, not $4^{1/2} = 2$.
- $\left(\dfrac{2x}{9}\right)^2$ written as $\dfrac{2x^2}{9}$.
- Sign errors with negative $n$.
- Validity as $x < \dfrac92$ with no modulus.
- "Hence" ignored: use your earlier expansion.
- Missing the 2! or 3!.

### Worked example
Expand $\sqrt{9 - 2x}$ up to $x^2$. Use it to estimate $\sqrt7$.

$$3\left(1 - \frac{2x}{9}\right)^{1/2}$$

- $nx$ term: $\dfrac12 \times \left(-\dfrac{2x}{9}\right) = -\dfrac x9$
- $x^2$ term: $\dfrac{\frac12 \times (-\frac12)}{2} \times \dfrac{4x^2}{81} = -\dfrac{x^2}{162}$

$$\sqrt{9 - 2x} \approx 3 - \frac x3 - \frac{x^2}{54}$$

Valid for $|x| < \dfrac92$.

$9 - 2x = 7$ gives $x = 1$. So $\sqrt7 \approx 3 - \dfrac13 - \dfrac{1}{54} = 2.648$. The true value is 2.6458.

Sources: Pearson IAL Mathematics specification Issue 3, P4 point 4.1; Mathematical Formulae and Statistical Tables Issue 2, P4. Mark schemes and examiner reports WMA14 January 2021 Q1, June 2021 Q1, October 2021 Q4, January 2022 Q2, June 2022 Q1, October 2022 Q4, January 2023 Q1, June 2023 Q1, October 2023 Q1, January 2024 Q1, October 2024 Q1, January 2025 Q3, June 2025 Q8, October 2025 Q1.

## Implicit and parametric differentiation [5.1]

### Implicit: rules
Differentiate each term with respect to $x$. When you differentiate a term in $y$, multiply by $\dfrac{dy}{dx}$.

| Term | Derivative |
|---|---|
| $y^3$ | $3y^2\dfrac{dy}{dx}$ |
| $xy$ (product rule) | $y + x\dfrac{dy}{dx}$ |
| $x^2y$ | $2xy + x^2\dfrac{dy}{dx}$ |
| $e^{2y}$ | $2e^{2y}\dfrac{dy}{dx}$ |
| $3^x$ | $3^x\ln 3$ |
| a constant | 0 |

### Implicit: method
1. Differentiate **both** sides. A number on the right becomes 0.
2. Collect the $\dfrac{dy}{dx}$ terms on one side.
3. Factorise and divide.
4. For a gradient at a point, put in **both** $x$ and $y$. It is quicker to do this before rearranging.

### Parametric

$$\frac{dy}{dx} = \frac{dy/dt}{dx/dt}$$

Find the value of $t$ at the point first.

### Tangents and normals
- Tangent: $y - y_1 = m(x - x_1)$.
- Normal gradient: $-\dfrac1m$.
- **Parallel to the x-axis**: numerator of $\dfrac{dy}{dx}$ is 0.
- **Parallel to the y-axis**: denominator of $\dfrac{dy}{dx}$ is 0. Then use the curve's equation to find the points.

### Common mistakes
- Forgetting the product rule for $xy$.
- $-3xy$ giving $-3y + 3x\dfrac{dy}{dx}$. The minus goes with **both** terms.
- Leaving the constant on the right-hand side after differentiating.
- Differentiating $3^x$ as $x3^{x-1}$.
- An extra "$\dfrac{dy}{dx} =$" at the start of the line.
- $\dfrac{dx}{dt} \div \dfrac{dy}{dt}$: upside down.
- Using the wrong value of $t$ for the point.

### Worked examples
**1.** Find the tangent to $x^2 + 3xy - y^2 = 3$ at $(1, 2)$.

$$2x + 3y + 3x\frac{dy}{dx} - 2y\frac{dy}{dx} = 0$$

At $(1, 2)$: $2 + 6 + 3\dfrac{dy}{dx} - 4\dfrac{dy}{dx} = 0$, so $\dfrac{dy}{dx} = 8$.

Tangent: $y - 2 = 8(x - 1)$, so $y = 8x - 6$.

**2.** $x = t^2$, $y = t^3 - 3t$. Find the gradient at $t = 2$.

$$\frac{dy}{dx} = \frac{3t^2 - 3}{2t} = \frac94$$

The point is $(4, 2)$.

Sources: Pearson IAL Mathematics specification Issue 3, P4 point 5.1. Mark schemes and examiner reports WMA14 June 2022 Q4, October 2022 Q11, January 2023 Q5, June 2023 Q2, October 2023 Q2 and Q5, January 2024 Q3 and Q9, June 2024 Q3, October 2024 Q4, January 2025 Q2 and Q9, June 2025 Q1, October 2025 Q4.

## Connected rates and forming differential equations [5.2]

### Connected rates
Join rates with the chain rule. The middle variable "cancels":

$$\frac{dr}{dt} = \frac{dr}{dV} \times \frac{dV}{dt}$$

and $\dfrac{dr}{dV} = 1 \div \dfrac{dV}{dr}$.

### Method
1. Write what you **know** as a derivative. "Volume increases at 50 cm³ s⁻¹" is $\dfrac{dV}{dt} = 50$.
2. Write what you **want**.
3. Find a **formula** that links the two variables. Make it have one variable only.
4. Differentiate it.
5. Use the chain rule. Put the numbers in at the end.

### Volumes and areas to know

| Shape | Volume | Surface area |
|---|---|---|
| Sphere | $\frac43\pi r^3$ | $4\pi r^2$ |
| Cone | $\frac13\pi r^2h$ | curved: $\pi rl$ |
| Cylinder | $\pi r^2h$ | curved: $2\pi rh$ |
| Cube | $x^3$ | $6x^2$ |

**Cone filling with water**: use similar triangles to write $r$ in terms of $h$ first.

### Turning words into an equation

| Words | Equation |
|---|---|
| rate of change of $P$ is proportional to $P$ | $\dfrac{dP}{dt} = kP$ |
| $h$ **decreases** at a rate proportional to $\sqrt h$ | $\dfrac{dh}{dt} = -k\sqrt h$ |
| rate is **inversely** proportional to $r^2$ | $\dfrac{dr}{dt} = \dfrac{k}{r^2}$ |
| water flows in at 40 and out at $0.2V$ | $\dfrac{dV}{dt} = 40 - 0.2V$ |

$k$ is a positive constant. The sign shows increase or decrease.

### Common mistakes
- Differentiating $V$ while it still has two variables in it.
- Using the volume formula for area, or the other way round.
- Missing the minus sign for a decrease.
- $\dfrac{dV}{dr}$ used where $\dfrac{dr}{dV}$ is needed.
- "Show that it is inversely proportional" with no reason. Write the rate as $\dfrac{k}{r^2}$ and say $k$ is **constant**.
- No units.

### Worked example
Air enters a sphere at 50 cm³ s⁻¹. How fast is the radius growing when $r = 5$ cm?
- Know: $\dfrac{dV}{dt} = 50$. Want: $\dfrac{dr}{dt}$.
- $V = \frac43\pi r^3$, so $\dfrac{dV}{dr} = 4\pi r^2$

$$\frac{dr}{dt} = \frac{1}{4\pi r^2} \times 50$$

At $r = 5$: $\dfrac{50}{100\pi} = 0.159$ cm s⁻¹.

Sources: Pearson IAL Mathematics specification Issue 3, P4 point 5.2. Mark schemes and examiner reports WMA14 June 2021 Q3, January 2022 Q4, June 2022 Q3, October 2022 Q10, January 2024 Q4, June 2024 Q4, June 2025 Q2.

## Volumes and parametric areas [6.1, 6.5]

### Formulas to learn (not in the booklet)
**Volume** when a region is rotated through $2\pi$ about the **x-axis**:

$$V = \pi\int_a^b y^2\,dx$$

**Area** under a parametric curve:

$$A = \int_{t_1}^{t_2} y\,\frac{dx}{dt}\,dt$$

**Volume** from parametric equations:

$$V = \pi\int_{t_1}^{t_2} y^2\,\frac{dx}{dt}\,dt$$

Rotation about the y-axis is not required.

### Method: volume
1. **Square $y$ first**. Square the number in front as well.
2. Simplify until you can integrate: expand, divide, or use an identity such as $\sin^2 x = \frac12(1 - \cos 2x)$.
3. Integrate. Show the limits being substituted.
4. Multiply by $\pi$. Leave $\pi$ in an exact answer.

**Region between two curves**: volume = outer − inner. Square **separately**: $\pi\int (y_1^2 - y_2^2)\,dx$.

**Region with a line**: a cone or cylinder may be quicker to subtract.

### Method: parametric
1. Find $\dfrac{dx}{dt}$.
2. Change the **limits from $x$ to $t$**. Left end of the region at the bottom, right end at the top.
3. Multiply $y$ (or $y^2$) by $\dfrac{dx}{dt}$. Simplify.
4. Integrate with respect to $t$.

If a bigger $t$ gives a smaller $x$, the limits look upside down. That is correct. Swapping them changes the sign.

### Common mistakes
- $(12\sqrt x)^2 = 12x$. It is $144x$.
- Using $2\pi$ in place of $\pi$. Or losing $\pi$.
- $(y_1 - y_2)^2$ for a region between two curves.
- Keeping $x$ limits in a $t$ integral.
- Forgetting $\dfrac{dx}{dt}$.
- A negative area. Check the order of the limits.
- Sign errors with the lower limit. Use brackets.

### Worked examples
**1.** Rotate the region under $y = \dfrac{6}{2x+1}$ from $x = 0$ to $x = 1$ about the x-axis.

$$V = \pi\int_0^1 \frac{36}{(2x+1)^2}\,dx$$

$$= 36\pi\left[\frac{-1}{2(2x+1)}\right]_0^1$$

$$= 36\pi\left(-\tfrac16 + \tfrac12\right) = 12\pi$$

**2.** $x = t^2$, $y = 4t - t^2$, $0 \leq t \leq 4$. Find the area under the curve.

$$A = \int_0^4 (4t - t^2)(2t)\,dt$$

$$= \left[\frac{8t^3}{3} - \frac{t^4}{2}\right]_0^4 = \frac{128}{3}$$

Sources: Pearson IAL Mathematics specification Issue 3, P4 points 6.1 and 6.5. Mark schemes and examiner reports WMA14 January 2021 Q9, June 2021 Q2 and Q6, January 2022 Q5, January 2023 Q3, June 2023 Q8, October 2023 Q8, June 2024 Q5, October 2024 Q5 and Q7, January 2025 Q1, June 2025 Q9, October 2025 Q2 and Q6.

## Integration by substitution and by parts [6.2]

### Substitution: method
1. Write $u = \ldots$ and find $\dfrac{du}{dx}$.
2. Replace $dx$. Example: $dx = \dfrac{du}{2x}$.
3. Replace **every** $x$. Some may cancel.
4. Change the **limits** to $u$ values.
5. Integrate. With new limits, don't change back to $x$.
6. With no limits, write the answer in $x$ and add $c$.

Harder substitutions are given in the question. With $x = \sin\theta$, use $1 - \sin^2\theta \equiv \cos^2\theta$.

### Parts: formula (given)

$$\int u\frac{dv}{dx}\,dx = uv - \int v\frac{du}{dx}\,dx$$

### What to choose for $u$

| Integral | $u$ |
|---|---|
| $x^n\ln x$ or $\ln x$ | $\ln x$ |
| $x^ne^{kx}$, $x^n\sin kx$ | $x^n$ |
| $e^x\sin x$ | either; do parts **twice** |

- $\int x^2e^x\,dx$ needs parts twice. The power falls each time.
- For $\int \ln x\,dx$, write it as $\int 1 \times \ln x\,dx$ with $u = \ln x$.
- For $\int e^x\sin x\,dx$, the first integral comes back after two steps. Call it $I$ and solve for $I$.

### Results to know how to show

$$\int \ln x\,dx = x\ln x - x + c$$

$$\int e^x\sin x\,dx = \tfrac12e^x(\sin x - \cos x) + c$$

### Common mistakes
- Old $x$ limits left on a $u$ integral.
- Losing the minus sign in $dx = -\ldots\,du$. Swapping the limits also changes the sign.
- Differentiating $e^{4x}$ when you should integrate: $\frac14e^{4x}$.
- Minus times minus in the last term of parts. Use brackets.
- Choosing $u$ so that the power of $x$ goes **up**.
- A number taken outside and then forgotten.
- Leaving the answer in $u$.

### Worked examples
**1.** Find $\displaystyle\int_2^6 x\sqrt{x - 2}\,dx$ with $u = x - 2$.

$dx = du$, $x = u + 2$. Limits: 0 and 4.

$$\int_0^4 (u + 2)u^{1/2}\,du$$

$$= \left[\tfrac25u^{5/2} + \tfrac43u^{3/2}\right]_0^4 = \frac{352}{15}$$

**2.** Find $\displaystyle\int xe^{2x}\,dx$.

$u = x$, $\dfrac{dv}{dx} = e^{2x}$, so $v = \frac12e^{2x}$.

$$\tfrac12xe^{2x} - \int \tfrac12e^{2x}\,dx$$

$$= \tfrac12xe^{2x} - \tfrac14e^{2x} + c$$

Sources: Pearson IAL Mathematics specification Issue 3, P4 point 6.2 (the integrals listed there); Mathematical Formulae and Statistical Tables Issue 2, P4. Mark schemes and examiner reports WMA14 January 2023 Q4, June 2023 Q5, October 2023 Q3, January 2024 Q2, Q5 and Q7, June 2024 Q1 and Q9, October 2024 Q6 and Q10, January 2025 Q5 and Q7, June 2025 Q7, October 2025 Q6 and Q8.

## Integration using partial fractions [6.3]

### Which integral is it?

| Form | Integral |
|---|---|
| $\dfrac{A}{ax+b}$ | $\dfrac Aa\ln\lvert ax+b\rvert$ |
| $\dfrac{A}{(ax+b)^2}$ | $-\dfrac{A}{a(ax+b)}$ |
| $\dfrac{x}{x^2+5}$ | $\dfrac12\ln(x^2+5)$ |
| two linear factors below | **partial fractions** first |

Look for the third form before you start partial fractions. If the top is a multiple of the derivative of the bottom, it is a log.

### Method
1. Is it improper? **Divide** first.
2. Find the partial fractions.
3. Integrate each part. **Divide by the coefficient of $x$**.
4. Put in the limits. Show them.
5. Combine the logs into the form asked.

### Combining logs

$$\ln a + \ln b = \ln ab$$

$$\ln a - \ln b = \ln\frac ab$$

$$n\ln a = \ln a^n$$

Powers first, then products and quotients. $\ln 1 = 0$.

### Common mistakes
- $\displaystyle\int\frac{2}{3x+5}\,dx = 2\ln|3x+5|$. You must divide by 3.
- A log for $\dfrac{3}{(x-1)^2}$. It is $-\dfrac{3}{x-1}$.
- Losing the minus sign when integrating $\dfrac{1}{5 - x}$. It is $-\ln|5-x|$.
- $\ln 6 - \ln 2 = \dfrac{\ln 6}{\ln 2}$. It is $\ln 3$.
- Decimals when the question asks for $\ln$ form.
- Forgetting to integrate the quotient of an improper fraction.

### Worked examples
**1.** Find $\displaystyle\int_2^4 \frac{3}{(x-1)(x+2)}\,dx$ in the form $\ln k$.

Partial fractions: $\dfrac{1}{x-1} - \dfrac{1}{x+2}$

$$\Big[\ln|x-1| - \ln|x+2|\Big]_2^4$$

$$= (\ln 3 - \ln 6) - (\ln 1 - \ln 4)$$

$$= \ln\frac{3 \times 4}{6} = \ln 2$$

**2.** Find $\displaystyle\int \frac{2}{3x+5} + \frac{3}{(x-1)^2}\,dx$.

$$\tfrac23\ln|3x+5| - \frac{3}{x-1} + c$$

Sources: Pearson IAL Mathematics specification Issue 3, P4 point 6.3 (example 2 uses the two fractions named there). Mark schemes and examiner reports WMA14 June 2022 Q2, October 2022 Q2, June 2023 Q3, October 2023 Q7, October 2025 Q7.

## Separable differential equations [6.4]

### Method
1. **Separate**: all $y$ with $dy$ on one side, all $x$ with $dx$ on the other. Only multiply or divide.

$$\int \frac{1}{g(y)}\,dy = \int f(x)\,dx$$

2. **Write the integral signs** and $dy$, $dx$.
3. Integrate both sides. Use partial fractions, an identity or parts if needed.
4. Put **$+\,c$** on one side, at once.
5. Use the condition given to find $c$.
6. Rearrange to the form asked.

- **General solution**: keeps $c$.
- **Particular solution**: $c$ found from a condition.

### Removing logs
If $\ln|y| = f(x) + c$ then

$$y = e^{f(x) + c} = Ae^{f(x)}$$

where $A = e^c$. The constant becomes a **multiplier**.

If every term is a log, write the constant as $\ln k$ and combine.

### In context
- Find $c$ from the **initial** condition ($t = 0$).
- Use a second pair of values for $k$.
- "How long until…": substitute, then solve for $t$.
- **Long term**: let $t$ be very large, or put $\dfrac{dy}{dt} = 0$ for a limiting value.

### Common mistakes
- Adding $c$ at the end, after taking exponentials. That is wrong.
- $e^{f(x) + c} = e^{f(x)} + e^c$. It is a **product**.
- No integral signs.
- $\displaystyle\int \frac{1}{y^2}\,dy = \ln y^2$. It is $-\dfrac1y$.
- Not dividing by the coefficient: $\displaystyle\int\frac{1}{40 - 0.2V}\,dV = -5\ln|40 - 0.2V|$.
- Moving a term by adding or subtracting. You can't separate that way.
- Units or a final sentence missing in a context question.

### Worked example
Solve $\dfrac{dy}{dx} = \dfrac{xy}{x^2 + 1}$, given $y = 3$ at $x = 0$ and $y > 0$.

$$\int \frac1y\,dy = \int \frac{x}{x^2+1}\,dx$$

$$\ln y = \tfrac12\ln(x^2+1) + c$$

$x = 0$, $y = 3$: $c = \ln 3$.

$$\ln y = \ln\left(3\sqrt{x^2+1}\right)$$

$$y = 3\sqrt{x^2+1}$$

**Check**: $\dfrac{dy}{dx} = \dfrac{3x}{\sqrt{x^2+1}}$ and $\dfrac{xy}{x^2+1} = \dfrac{3x}{\sqrt{x^2+1}}$.

Sources: Pearson IAL Mathematics specification Issue 3, P4 point 6.4. Mark schemes and examiner reports WMA14 October 2020 Q9, January 2021 Q10, June 2021 Q8, October 2021 Q2 and Q9, January 2022 Q9, January 2023 Q7, June 2023 Q6, June 2024 Q7, October 2024 Q9, January 2025 Q4, June 2025 Q3, October 2025 Q7.

## Vectors: magnitude, position and distance [7.1, 7.2, 7.3, 7.4, 7.5]

### Notation
$a\mathbf i + b\mathbf j + c\mathbf k$ is the same as the column vector $\begin{pmatrix} a \\ b \\ c \end{pmatrix}$. In a column, write **numbers only**, with no $\mathbf i$, $\mathbf j$, $\mathbf k$. Underline vectors when you write by hand.

### Formulas to learn (not in the booklet)
**Magnitude**
$$|\mathbf a| = \sqrt{a_1^2 + a_2^2 + a_3^2}$$

**Unit vector** in the direction of $\mathbf a$: $\dfrac{\mathbf a}{|\mathbf a|}$

**From A to B**
$$\overrightarrow{AB} = \overrightarrow{OB} - \overrightarrow{OA} = \mathbf b - \mathbf a$$

**Distance** between two points: find $\overrightarrow{AB}$, then its magnitude.
$$d^2 = (x_1 - x_2)^2 + (y_1 - y_2)^2 + (z_1 - z_2)^2$$

### Geometry with vectors

| Fact | In vectors |
|---|---|
| Parallel | one is a **scalar multiple** of the other |
| A, B, C on one line | $\overrightarrow{AB} = k\overrightarrow{BC}$: parallel **and** they share point B |
| ABCD is a parallelogram | $\overrightarrow{AB} = \overrightarrow{DC}$ |
| M is the midpoint of AB | $\overrightarrow{OM} = \frac12(\mathbf a + \mathbf b)$ |
| P divides AB so that AP : PB = $m : n$ | $\overrightarrow{OP} = \mathbf a + \dfrac{m}{m+n}\overrightarrow{AB}$ |

### Vector of a given length
To get length 10 in the direction of $\mathbf a$: $10 \times \dfrac{\mathbf a}{|\mathbf a|}$. There are two if the direction can be either way ($\pm$).

### Common mistakes
- $\mathbf a - \mathbf b$ for $\overrightarrow{AB}$. It is **end minus start**.
- $(-3)^2 = -9$ on the calculator. Use brackets.
- Adding position vectors to find a distance.
- Letters in the wrong order: in parallelogram ABCD, $\overrightarrow{AB} = \overrightarrow{DC}$, not $\overrightarrow{CD}$.
- Showing vectors are parallel but not saying they **share a point**.
- Mixing coordinates and vectors. Give a point as $(x, y, z)$ if asked for coordinates.

### Worked example
A is $(1, 2, -1)$ and B is $(3, 1, 1)$.
- $\overrightarrow{AB} = \begin{pmatrix} 2 \\ -1 \\ 2 \end{pmatrix}$
- $|\overrightarrow{AB}| = \sqrt{4 + 1 + 4} = 3$
- Unit vector: $\frac13(2\mathbf i - \mathbf j + 2\mathbf k)$
- C is on AB extended, with AC = 9. So $\overrightarrow{AC} = 3\overrightarrow{AB}$ and C is $(7, -1, 5)$.

Sources: Pearson IAL Mathematics specification Issue 3, P4 points 7.1 to 7.5. Mark schemes and examiner reports WMA14 October 2021 Q7, October 2024 Q8, January 2025 Q8, June 2025 Q6, October 2025 Q5.

## Vector equations of lines [7.6]

### Forms (not in the booklet)

$$\mathbf r = \mathbf a + \lambda\mathbf b$$

- $\mathbf a$ is the position vector of a **point on the line**.
- $\mathbf b$ is a **direction**, parallel to the line.
- $\lambda$ is a scalar. Each value gives one point.

Through two points C and D: $\mathbf r = \mathbf c + \lambda(\mathbf d - \mathbf c)$.

Start with "**$\mathbf r =$**". Writing "$l =$" loses the mark.

### Is a point on the line?
Put its coordinates equal to $\mathbf a + \lambda\mathbf b$. All **three** equations must give the same $\lambda$.

### Two lines

| | Directions | Meet? |
|---|---|---|
| **Parallel** | multiples of each other | no (or the same line) |
| **Intersecting** | not multiples | one point |
| **Skew** | not multiples | no |

### Method: where do they meet?
1. Use **different letters**, $\lambda$ and $\mu$.
2. Set the $x$, $y$ and $z$ parts equal: three equations.
3. Solve **two** of them.
4. **Check in the third**.
5. If it works, put $\lambda$ into its line to find the point. Check with $\mu$.
6. If it fails, the lines do **not** meet.

### Method: show lines are skew
Say **both** things:
- The directions are not multiples, so the lines are **not parallel**.
- The third equation fails, so they **do not intersect**.

So the lines are skew.

### Points a given distance along
$|\mathbf b|$ is the distance for each 1 of $\lambda$. If $|\mathbf b| = 3$, a point 12 from A has $\lambda = \pm4$.

### Common mistakes
- Forgetting "not parallel" when showing skew.
- Not writing a conclusion after the third equation.
- The same parameter for both lines.
- Using the position vectors as directions.
- Stopping at $\lambda$ and $\mu$. Give the **point**.

### Worked example
$$l_1: \mathbf r = \begin{pmatrix} 1 \\ 2 \\ 3 \end{pmatrix} + \lambda\begin{pmatrix} 1 \\ -1 \\ 2 \end{pmatrix}$$

$$l_2: \mathbf r = \begin{pmatrix} 1 \\ -1 \\ 8 \end{pmatrix} + \mu\begin{pmatrix} 2 \\ 1 \\ -1 \end{pmatrix}$$

- $1 + \lambda = 1 + 2\mu$, so $\lambda = 2\mu$
- $2 - \lambda = -1 + \mu$, so $3 = 3\mu$. Then $\mu = 1$ and $\lambda = 2$.
- Third: $3 + 2(2) = 7$ and $8 - 1 = 7$. They agree.

The lines meet at $(3, 0, 7)$.

Sources: Pearson IAL Mathematics specification Issue 3, P4 point 7.6. Mark schemes and examiner reports WMA14 January 2021 Q8, June 2021 Q7, October 2022 Q9, June 2025 Q6, October 2025 Q5.

## The scalar product [7.7]

### Formulas to learn (not in the booklet)

$$\mathbf a \cdot \mathbf b = a_1b_1 + a_2b_2 + a_3b_3$$

$$\cos\theta = \frac{\mathbf a \cdot \mathbf b}{|\mathbf a||\mathbf b|}$$

- The answer to $\mathbf a \cdot \mathbf b$ is a **number**, not a vector.
- $\mathbf a \cdot \mathbf b = 0$ means **perpendicular**, if neither is zero.
- Negative means the angle is **obtuse**.

### Method: angle between two lines
Use the **direction** vectors only. If you get an obtuse angle and the question asks for the acute one, take it from 180°.

### Method: angle ABC
Both vectors must **start at B**: use $\overrightarrow{BA}$ and $\overrightarrow{BC}$.

### Method: shortest distance from a point to a line
1. Let P be a general point on the line, in terms of $\lambda$.
2. Find $\overrightarrow{AP}$.
3. Set $\overrightarrow{AP} \cdot \mathbf b = 0$, where $\mathbf b$ is the direction. Solve for $\lambda$.
4. Put $\lambda$ back to find P. P is the **foot of the perpendicular**.
5. The distance is $|\overrightarrow{AP}|$.

**Reflection** of A in the line: $\overrightarrow{OA'} = \overrightarrow{OA} + 2\overrightarrow{AP}$.

### Areas
- Triangle ABC: $\frac12|\overrightarrow{AB}||\overrightarrow{AC}|\sin A$.
- Parallelogram: twice that.
- For an exact area, use $\sin^2 A = 1 - \cos^2 A$.

### Common mistakes
- Using a **position** vector where you need a direction.
- $\overrightarrow{AB}$ and $\overrightarrow{BC}$ for angle ABC. That gives 180° minus the angle.
- Giving the obtuse angle when asked for acute.
- Setting $\overrightarrow{OP} \cdot \mathbf b = 0$ in place of $\overrightarrow{AP} \cdot \mathbf b = 0$.
- Sign errors: write each product, then add.
- Showing only the calculator answer. Write the scalar product and both magnitudes.

### Worked examples
**1.** Find the acute angle between lines with directions $\mathbf i - \mathbf j + 2\mathbf k$ and $2\mathbf i + \mathbf j - \mathbf k$.
- Scalar product: $2 - 1 - 2 = -1$
- Both magnitudes: $\sqrt6$

$$\cos\theta = -\frac16, \quad \theta = 99.6°$$

Acute angle: $180° - 99.6° = 80.4°$.

**2.** A is $(4, 0, 5)$. The line is $\mathbf r = \begin{pmatrix} 1 \\ 0 \\ 2 \end{pmatrix} + \lambda\begin{pmatrix} 1 \\ 2 \\ 2 \end{pmatrix}$. Find the shortest distance.
- $\overrightarrow{AP} = \begin{pmatrix} \lambda - 3 \\ 2\lambda \\ 2\lambda - 3 \end{pmatrix}$
- $(\lambda - 3) + 4\lambda + (4\lambda - 6) = 0$, so $\lambda = 1$
- $\overrightarrow{AP} = \begin{pmatrix} -2 \\ 2 \\ -1 \end{pmatrix}$, so the distance is $\sqrt9 = 3$

Sources: Pearson IAL Mathematics specification Issue 3, P4 point 7.7 and the list of formulae to learn. Mark schemes and examiner reports WMA14 October 2020 Q8, January 2021 Q2, January 2022 Q8, June 2022 Q6, October 2022 Q3, January 2023 Q6, June 2023 Q4, October 2023 Q6, January 2024 Q6, June 2024 Q2 and Q6, October 2024 Q8, January 2025 Q8, June 2025 Q6.
