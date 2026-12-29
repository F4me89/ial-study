## Hyperbolic functions [1.1]

### Definitions
Learn these. They are not in the booklet.

$$\sinh x = \frac{e^x - e^{-x}}{2} \qquad \cosh x = \frac{e^x + e^{-x}}{2}$$

$$\tanh x = \frac{\sinh x}{\cosh x} = \frac{e^{2x} - 1}{e^{2x} + 1}$$

$\text{cosech}\,x = \dfrac{1}{\sinh x}$, $\quad\text{sech}\,x = \dfrac{1}{\cosh x}$, $\quad\coth x = \dfrac{1}{\tanh x}$

### Graphs

| Function | Shape | Range |
|---|---|---|
| $\sinh x$ | through O, always rising | all real |
| $\cosh x$ | U shape, lowest at $(0, 1)$ | $y \geq 1$ |
| $\tanh x$ | through O, asymptotes $y = \pm1$ | $-1 < y < 1$ |
| $\text{sech}\,x$ | hump, highest at $(0, 1)$ | $0 < y \leq 1$ |
| $\text{cosech}\,x$ | two branches, asymptotes $x = 0$, $y = 0$ | $y \neq 0$ |
| $\coth x$ | two branches, asymptotes $x = 0$, $y = \pm1$ | $y < -1$ or $y > 1$ |

### Identities
**In the booklet**:
- $\cosh^2x - \sinh^2x = 1$
- $\sinh2x = 2\sinh x\cosh x$
- $\cosh2x = \cosh^2x + \sinh^2x$

Divide the first by $\cosh^2x$: $1 - \tanh^2x = \text{sech}^2x$

### Method: solve an equation
**$a\cosh x + b\sinh x = c$**: put in the exponentials. Multiply by $e^x$. Solve the quadratic in $e^x$.

**With a square or $2x$**: use an identity to get a quadratic in **one** function. Then use the log form of the inverse.

### Method: prove from the definitions
Start from **one side**. Write every function in exponentials. Finish at the other side.

### Common mistakes
- Using other identities when the question says "from the definitions".
- One value from $\cosh x = k$. For $k > 1$ there are **two**: $\pm$.
- Keeping $e^x < 0$ or $\cosh x < 1$. Reject them, with a reason.
- The sign in $\cosh^2x - \sinh^2x$.
- No bracket: $\ln(2 + \sqrt3)$, not $\ln2 + \sqrt3$.

### Worked example
**1.** Solve $5\cosh x + 3\sinh x = 5$.
- $\frac52(e^x + e^{-x}) + \frac32(e^x - e^{-x}) = 5$
- $4e^x + e^{-x} = 5$, so $4e^{2x} - 5e^x + 1 = 0$
- $(4e^x - 1)(e^x - 1) = 0$
- $x = 0$ or $x = \ln\frac14 = -\ln4$

**2.** Solve $\sinh^2x - 3\cosh x + 3 = 0$.
- $\cosh^2x - 1 - 3\cosh x + 3 = 0$
- $(\cosh x - 1)(\cosh x - 2) = 0$
- $x = 0$ or $x = \pm\ln(2 + \sqrt3)$

Sources: Pearson IAL Mathematics specification Issue 3, FP3 point 1.1, and the IAL formulae booklet. Mark schemes and examiner reports WFM03 June 2019 Q2, October 2020 Q1, June 2021 Q1, January 2022 Q1, June 2022 Q1, January 2023 Q3, June 2023 Q1, January 2024 Q5, June 2024 Q4, January 2025 Q1, June 2025 Q1.

## Inverse hyperbolic functions [1.2]

### Log forms
**In the booklet**:

| Function | Log form | Domain |
|---|---|---|
| $\text{arsinh}\,x$ | $\ln\left(x + \sqrt{x^2 + 1}\right)$ | all real |
| $\text{arcosh}\,x$ | $\ln\left(x + \sqrt{x^2 - 1}\right)$ | $x \geq 1$ |
| $\text{artanh}\,x$ | $\dfrac12\ln\left(\dfrac{1 + x}{1 - x}\right)$ | $\lvert x \rvert < 1$ |

### Graphs
Reflect the graph of the function in $y = x$.
- $\text{arsinh}\,x$: through O, always rising
- $\text{arcosh}\,x$: starts at $(1, 0)$ and rises. Only $y \geq 0$, so that it is a function.
- $\text{artanh}\,x$: through O, asymptotes $x = \pm1$

### Method: prove a log form
1. Write $y = \text{arsinh}\,x$ as $x = \sinh y$.
2. Put in the **exponentials**.
3. Multiply by $e^y$. This gives a quadratic in $e^y$.
4. Use the quadratic formula.
5. **Choose the sign and say why.**
6. Take logs.

### Which sign?
- **arsinh**: $x - \sqrt{x^2 + 1}$ is negative, and $e^y > 0$. So take $+$.
- **arcosh**: both signs give $e^y > 0$. Take $+$ because $y \geq 0$. The other sign gives $-\text{arcosh}\,x$.

### Useful facts
- $\cosh x = k$ has two solutions: $x = \pm\text{arcosh}\,k$.
- $\text{arsech}\,x = \text{arcosh}\,\dfrac1x$, and the same idea works for the other two.

### Common mistakes
- No reason for the sign in a proof.
- Starting from the log form when asked to prove it.
- $\dfrac12$ missing in $\text{artanh}$.
- $+1$ and $-1$ under the root swapped.
- A question that says $y < 0$ needs the **minus** sign.
- Not simplifying: $\ln(2 - \sqrt3) = -\ln(2 + \sqrt3)$.

### Worked example
**1.** Prove that $\text{arcosh}\,x = \ln\left(x + \sqrt{x^2 - 1}\right)$.
- $y = \text{arcosh}\,x$, so $x = \dfrac{e^y + e^{-y}}{2}$ with $y \geq 0$
- $e^{2y} - 2xe^y + 1 = 0$
- $e^y = \dfrac{2x \pm \sqrt{4x^2 - 4}}{2} = x \pm \sqrt{x^2 - 1}$
- The product of the roots is 1, so one root is at least 1 and the other is at most 1.
- $y \geq 0$ means $e^y \geq 1$, so take $+$.
- $y = \ln\left(x + \sqrt{x^2 - 1}\right)$

**2.** Exact values:
- $\text{arsinh}\,\dfrac34 = \ln\left(\dfrac34 + \sqrt{\dfrac{25}{16}}\right) = \ln2$
- $\text{artanh}\,\dfrac35 = \dfrac12\ln\left(\dfrac{8/5}{2/5}\right) = \dfrac12\ln4 = \ln2$

Sources: Pearson IAL Mathematics specification Issue 3, FP3 point 1.2, and the IAL formulae booklet. Mark schemes and examiner reports WFM03 October 2021 Q2, January 2022 Q3, June 2024 Q3, June 2025 Q4.

## The ellipse and hyperbola [2.1, 2.2]

### Equations
All of these are **in the booklet**.

| | Ellipse | Hyperbola |
|---|---|---|
| Equation | $\dfrac{x^2}{a^2} + \dfrac{y^2}{b^2} = 1$ | $\dfrac{x^2}{a^2} - \dfrac{y^2}{b^2} = 1$ |
| Point | $x = a\cos\theta$, $y = b\sin\theta$ | $x = a\sec\theta$, $y = b\tan\theta$ |
| Eccentricity | $e < 1$ | $e > 1$ |
| Link | $b^2 = a^2(1 - e^2)$ | $b^2 = a^2(e^2 - 1)$ |
| Foci | $(\pm ae, 0)$ | $(\pm ae, 0)$ |
| Directrices | $x = \pm\dfrac ae$ | $x = \pm\dfrac ae$ |
| Asymptotes | none | $\dfrac xa = \pm\dfrac yb$ |

Another form for the hyperbola: $x = \pm a\cosh\theta$, $y = b\sinh\theta$

### Focus and directrix
S is a focus. PM is the distance from P to the **directrix on the same side**. For every point P on the curve:

$$SP = e \times PM$$

### Sum of distances for an ellipse
Let the foci be $S_1$ and $S_2$. For P at $(x, y)$:

$$S_1P + S_2P = e\left(\frac ae - x\right) + e\left(\frac ae + x\right) = 2a$$

The sum is the same for **every** P. You may have to prove this.

### Method
1. Write the equation in **standard form**, equal to 1.
2. Read $a^2$ and $b^2$. Square root to get $a$ and $b$.
3. Use the link to find $e$. Take the **positive** root.
4. Work out $ae$ and $\dfrac ae$.

If you are given a focus and a directrix, use $ae$ and $\dfrac ae$ together. Their product is $a^2$.

### Common mistakes
- $a^2$ used as $a$.
- The ellipse link used for a hyperbola.
- The equation of a directrix written as a number. Write $x = \ldots$
- Both directrices or both foci given when the question asks for **one**.
- Foci given as a number. Write coordinates.
- $e < 0$ kept.

### Worked example
**1.** $9x^2 + 25y^2 = 225$
- $\dfrac{x^2}{25} + \dfrac{y^2}{9} = 1$: ellipse, $a = 5$, $b = 3$
- $9 = 25(1 - e^2)$, so $e^2 = \dfrac{16}{25}$ and $e = \dfrac45$
- Foci $(\pm4, 0)$, directrices $x = \pm\dfrac{25}{4}$

**2.** $\dfrac{x^2}{16} - \dfrac{y^2}{9} = 1$
- Hyperbola, $a = 4$, $b = 3$
- $9 = 16(e^2 - 1)$, so $e^2 = \dfrac{25}{16}$ and $e = \dfrac54$
- Foci $(\pm5, 0)$, directrices $x = \pm\dfrac{16}{5}$
- Asymptotes $y = \pm\dfrac34x$

Sources: Pearson IAL Mathematics specification Issue 3, FP3 points 2.1 and 2.2, and the IAL formulae booklet. Mark schemes and examiner reports WFM03 June 2019 Q1, January 2021 Q9, June 2021 Q8, October 2021 Q7, January 2022 Q8, January 2023 Q2 and Q9, January 2024 Q3, June 2024 Q1, January 2025 Q2, June 2025 Q9.

## Tangents, normals and loci of conics [2.3, 2.4]

### Gradient at a point

| Curve | Point | $\dfrac{dy}{dx}$ |
|---|---|---|
| Ellipse | $(a\cos\theta, b\sin\theta)$ | $-\dfrac{b\cos\theta}{a\sin\theta}$ |
| Hyperbola | $(a\sec\theta, b\tan\theta)$ | $\dfrac{b\sec\theta}{a\tan\theta}$ |

Use $\dfrac{dy}{d\theta} \div \dfrac{dx}{d\theta}$, or differentiate the equation implicitly. **Show the calculus.**

### Equations you should reach

| | Tangent |
|---|---|
| Ellipse | $\dfrac{x\cos\theta}{a} + \dfrac{y\sin\theta}{b} = 1$ |
| Hyperbola | $\dfrac{x\sec\theta}{a} - \dfrac{y\tan\theta}{b} = 1$ |

For the **normal**, use gradient $-\dfrac{1}{m}$ at the same point.

### When is $y = mx + c$ a tangent?
Not in the booklet. Learn:
- **Ellipse**: $c^2 = a^2m^2 + b^2$
- **Hyperbola**: $c^2 = a^2m^2 - b^2$

**Proof**: put $y = mx + c$ into the curve. A tangent meets it once, so $b^2 - 4ac = 0$ for the quadratic in $x$.

### Method: loci
1. Find the coordinates of the moving point, $x = f(\theta)$ and $y = g(\theta)$.
2. Make $\cos\theta$ and $\sin\theta$ the subject.
3. Remove $\theta$ with $\cos^2\theta + \sin^2\theta = 1$, or $\sec^2\theta - \tan^2\theta = 1$.
4. Tidy into the form asked for.

If the moving part is a gradient $m$, remove $m$ in the same way.

### Common mistakes
- Quoting the tangent when the question says "use calculus".
- Gradient of the tangent used for the normal.
- An intercept on the wrong axis. On the $x$-axis, $y = 0$.
- A negative coordinate used as a **length** in an area.
- $\theta$ left in the locus.
- The tangency condition for the wrong curve.
- No conclusion: name the line or curve you were asked to show.

### Worked example
P is $(3\cos\theta, 2\sin\theta)$ on $\dfrac{x^2}{9} + \dfrac{y^2}{4} = 1$. The normal at P meets the axes at A and B. Find the locus of the midpoint of AB.
- $\dfrac{dy}{dx} = -\dfrac{2\cos\theta}{3\sin\theta}$, so the normal has gradient $\dfrac{3\sin\theta}{2\cos\theta}$
- $y - 2\sin\theta = \dfrac{3\sin\theta}{2\cos\theta}(x - 3\cos\theta)$
- $3x\sin\theta - 2y\cos\theta = 5\sin\theta\cos\theta$
- A is $\left(\dfrac53\cos\theta, 0\right)$, B is $\left(0, -\dfrac52\sin\theta\right)$
- Midpoint: $x = \dfrac56\cos\theta$, $y = -\dfrac54\sin\theta$
- $\left(\dfrac{6x}{5}\right)^2 + \left(\dfrac{4y}{5}\right)^2 = 1$
- Locus: $36x^2 + 16y^2 = 25$

Sources: Pearson IAL Mathematics specification Issue 3, FP3 points 2.3 and 2.4. Mark schemes and examiner reports WFM03 June 2019 Q8, October 2020 Q5, January 2021 Q9, June 2021 Q8, October 2021 Q3, January 2022 Q8, June 2022 Q9, June 2023 Q6, June 2024 Q6, January 2025 Q7, June 2025 Q9.

## Differentiating hyperbolic and inverse functions [3.1, 3.2]

### In the booklet

| $f(x)$ | $f'(x)$ | $f(x)$ | $f'(x)$ |
|---|---|---|---|
| $\sinh x$ | $\cosh x$ | $\arcsin x$ | $\dfrac{1}{\sqrt{1 - x^2}}$ |
| $\cosh x$ | $\sinh x$ | $\arccos x$ | $-\dfrac{1}{\sqrt{1 - x^2}}$ |
| $\tanh x$ | $\text{sech}^2x$ | $\arctan x$ | $\dfrac{1}{1 + x^2}$ |
| $\text{arsinh}\,x$ | $\dfrac{1}{\sqrt{1 + x^2}}$ | $\text{artanh}\,x$ | $\dfrac{1}{1 - x^2}$ |
| $\text{arcosh}\,x$ | $\dfrac{1}{\sqrt{x^2 - 1}}$ | | |

### Learn, or work out with the quotient rule
- $\text{sech}\,x \to -\text{sech}\,x\tanh x$
- $\text{cosech}\,x \to -\text{cosech}\,x\coth x$
- $\coth x \to -\text{cosech}^2x$

### Chain rule
If $u$ is a function of $x$:

$$\frac{d}{dx}(\text{arsinh}\,u) = \frac{1}{\sqrt{1 + u^2}} \times \frac{du}{dx}$$

Do the same for every function in the table.

### Method: prove the derivative of an inverse
1. $y = \text{arsinh}\,x$, so $\sinh y = x$
2. Differentiate: $\cosh y\dfrac{dy}{dx} = 1$
3. Use an identity: $\cosh y = \sqrt{1 + \sinh^2y}$
4. $\dfrac{dy}{dx} = \dfrac{1}{\sqrt{1 + x^2}}$

Say why the root is positive: $\cosh y > 0$.

### Common mistakes
- **Chain rule forgotten**: $\text{arsinh}\,2x \to \dfrac{2}{\sqrt{1 + 4x^2}}$, with a 2 on top.
- $u^2$ wrong: $(2x)^2 = 4x^2$.
- The derivatives of $\arctan$ and $\text{artanh}$ mixed up. Only one has a plus sign.
- A minus sign for $\cosh x \to \sinh x$. There isn't one.
- Product rule missed on $x\,\text{arcosh}\,x$.
- Stopping early in "show that". Combine the roots and simplify.

### Worked example
**1.** $y = \arctan(\sinh x)$
- $\dfrac{dy}{dx} = \dfrac{1}{1 + \sinh^2x} \times \cosh x = \dfrac{\cosh x}{\cosh^2x} = \text{sech}\,x$

**2.** $y = x\sinh^2x$
- $\dfrac{dy}{dx} = \sinh^2x + x \times 2\sinh x\cosh x$
- $= \sinh^2x + x\sinh2x$

**3.** $y = \text{artanh}(x^2)$
- $\dfrac{dy}{dx} = \dfrac{1}{1 - (x^2)^2} \times 2x = \dfrac{2x}{1 - x^4}$

**4.** $y = \arcsin x + x\sqrt{1 - x^2}$
- $\dfrac{dy}{dx} = \dfrac{1}{\sqrt{1 - x^2}} + \sqrt{1 - x^2} - \dfrac{x^2}{\sqrt{1 - x^2}}$
- $= \dfrac{1 - x^2}{\sqrt{1 - x^2}} + \sqrt{1 - x^2} = 2\sqrt{1 - x^2}$

Sources: Pearson IAL Mathematics specification Issue 3, FP3 points 3.1 and 3.2, and the IAL formulae booklet. Mark schemes and examiner reports WFM03 January 2021 Q2, June 2021 Q4, January 2022 Q3, June 2022 Q4, January 2023 Q1, June 2023 Q8, January 2024 Q7, June 2024 Q3, January 2025 Q8, June 2025 Q4.

## Integrating hyperbolic and inverse functions [4.1, 4.2]

### In the booklet
- $\sinh x \to \cosh x$
- $\cosh x \to \sinh x$
- $\tanh x \to \ln\cosh x$

### Work these out

| Integral | Use |
|---|---|
| $\displaystyle\int\sinh^2x\,dx$ | $\sinh^2x = \frac12(\cosh2x - 1)$ |
| $\displaystyle\int\cosh^2x\,dx$ | $\cosh^2x = \frac12(\cosh2x + 1)$ |
| $\displaystyle\int\tanh^2x\,dx$ | $\tanh^2x = 1 - \text{sech}^2x$ |
| $\displaystyle\int\coth x\,dx$ | $\dfrac{\cosh x}{\sinh x}$, so $\ln\lvert\sinh x\rvert$ |
| $\displaystyle\int\sinh^3x\,dx$ | $(\cosh^2x - 1)\sinh x$ |

**With $e^x$**: $\displaystyle\int e^x\sinh x\,dx$ goes round in circles by parts. Write $\sinh x$ in **exponentials**.

### Inverse functions: by parts with 1
1. Write $\displaystyle\int 1 \times f(x)\,dx$.
2. $u = f(x)$ and $\dfrac{dv}{dx} = 1$, so $v = x$.
3. The integral left has $x$ on top. It is a **reverse chain rule**.

### Results you should reach

| $f(x)$ | $\displaystyle\int f(x)\,dx$, plus $c$ |
|---|---|
| $\text{arsinh}\,x$ | $x\,\text{arsinh}\,x - \sqrt{1 + x^2}$ |
| $\text{arcosh}\,x$ | $x\,\text{arcosh}\,x - \sqrt{x^2 - 1}$ |
| $\arctan x$ | $x\arctan x - \frac12\ln(1 + x^2)$ |
| $\arcsin x$ | $x\arcsin x + \sqrt{1 - x^2}$ |

### Common mistakes
- $\cosh2x$ integrated to $\sinh2x$. It is $\frac12\sinh2x$.
- $\cosh\dfrac x3$ integrated to $\sinh\dfrac x3$. It is $3\sinh\dfrac x3$.
- The chain rule missed for $\text{arcosh}\,3x$ inside the parts.
- Limits put into only one part.
- Stopping when the new integral is found. Go back and add the $[uv]$ part.
- $\sinh^2x = \frac12(1 - \cosh2x)$. The signs differ from trig.

### Worked example
**1.** $\displaystyle\int_0^1\text{arsinh}\,x\,dx$
- $u = \text{arsinh}\,x$, $v = x$
- $= \left[x\,\text{arsinh}\,x\right]_0^1 - \displaystyle\int_0^1\frac{x}{\sqrt{1 + x^2}}\,dx$
- $= \text{arsinh}\,1 - \left[\sqrt{1 + x^2}\right]_0^1$
- $= \ln(1 + \sqrt2) - \sqrt2 + 1$

**2.** $\displaystyle\int e^x\sinh x\,dx$
- $= \displaystyle\int\tfrac12(e^{2x} - 1)\,dx$
- $= \frac14e^{2x} - \frac12x + c$

**3.** $\displaystyle\int\sinh^3x\,dx$
- $= \displaystyle\int(\cosh^2x\sinh x - \sinh x)\,dx$
- $= \frac13\cosh^3x - \cosh x + c$

Sources: Pearson IAL Mathematics specification Issue 3, FP3 points 4.1 and 4.2, and the IAL formulae booklet. Mark schemes and examiner reports WFM03 June 2019 Q4, October 2020 Q7, October 2021 Q8, June 2023 Q8, June 2024 Q7, June 2025 Q2.

## Integrals with squares and roots [4.3, 4.4]

### Standard integrals
**In the booklet**:

| Integral of | Gives |
|---|---|
| $\dfrac{1}{\sqrt{a^2 - x^2}}$ | $\arcsin\dfrac xa$ |
| $\dfrac{1}{a^2 + x^2}$ | $\dfrac1a\arctan\dfrac xa$ |
| $\dfrac{1}{\sqrt{x^2 - a^2}}$ | $\text{arcosh}\,\dfrac xa$ |
| $\dfrac{1}{\sqrt{a^2 + x^2}}$ | $\text{arsinh}\,\dfrac xa$ |

### Method: quadratic
1. **Complete the square.** Take out any number in front of $x^2$ first.
2. Match to a standard form.
3. If you have $(2x + p)$, **divide** by 2.

### Method: number and $x$ on top
Split it. One part is a **reverse chain rule**. The other is standard.

### Method: substitution

| You see | Try | Because |
|---|---|---|
| $\sqrt{a^2 - x^2}$ | $x = a\sin\theta$ | $1 - \sin^2\theta = \cos^2\theta$ |
| $\sqrt{a^2 + x^2}$ | $x = a\sinh u$ | $1 + \sinh^2u = \cosh^2u$ |
| $\sqrt{x^2 - a^2}$ | $x = a\cosh u$ | $\cosh^2u - 1 = \sinh^2u$ |
| $a^2 + x^2$ | $x = a\tan\theta$ | $1 + \tan^2\theta = \sec^2\theta$ |

Change $dx$, the function **and** the limits.

### Common mistakes
- Signs in completing the square: $5 - 4x - x^2 = 9 - (x + 2)^2$.
- $\dfrac1a$ missing with $\arctan$, or put in with $\arcsin$.
- The $\frac12$ missing when the bracket has $2x$.
- The root lost, so the wrong standard form.
- $dx$ not changed in a substitution.
- The answer left in $u$ or $\theta$.

### Worked example
**1.** $\displaystyle\int\frac{1}{\sqrt{x^2 + 4x + 13}}\,dx = \int\frac{1}{\sqrt{(x + 2)^2 + 9}}\,dx$
- $= \text{arsinh}\left(\dfrac{x + 2}{3}\right) + c$

**2.** $\displaystyle\int\frac{1}{4x^2 + 4x + 5}\,dx = \int\frac{1}{(2x + 1)^2 + 4}\,dx$
- $= \dfrac12 \times \dfrac12\arctan\left(\dfrac{2x + 1}{2}\right) + c$

**3.** $\displaystyle\int\frac{2x + 5}{\sqrt{x^2 + 9}}\,dx = 2\sqrt{x^2 + 9} + 5\,\text{arsinh}\,\dfrac x3 + c$

**4.** $\displaystyle\int\sqrt{x^2 + 4}\,dx$ with $x = 2\sinh u$, $dx = 2\cosh u\,du$
- $= \displaystyle\int4\cosh^2u\,du = \int(2 + 2\cosh2u)\,du$
- $= 2u + \sinh2u + c = 2u + 2\sinh u\cosh u + c$
- $= 2\,\text{arsinh}\,\dfrac x2 + \dfrac x2\sqrt{x^2 + 4} + c$

Sources: Pearson IAL Mathematics specification Issue 3, FP3 points 4.3 and 4.4, and the IAL formulae booklet. Mark schemes and examiner reports WFM03 June 2019 Q3, October 2020 Q2, January 2021 Q4, June 2021 Q7, January 2022 Q5, June 2022 Q2, January 2023 Q4, January 2024 Q1, June 2024 Q5, January 2025 Q3, June 2025 Q2.

## Reduction formulae [4.5]

### The idea
$I_n$ is an integral with a power $n$. A **reduction formula** links $I_n$ to $I_{n-1}$ or $I_{n-2}$. Use it again and again until you reach $I_0$ or $I_1$.

### Method: prove the formula
1. **Split** the function into two factors (see the table).
2. Integrate **by parts**.
3. Put the limits into $[uv]$. **Show this**, even if it is 0.
4. Use an identity to turn what is left into $I_n$ and $I_{n-2}$.
5. Collect the $I_n$ terms on one side.

| $I_n = \displaystyle\int\ldots$ | Split, or first step |
|---|---|
| $\sin^nx$ | $\sin^{n-1}x \times \sin x$ |
| $\cosh^nx$ | $\cosh^{n-1}x \times \cosh x$ |
| $x^ne^x$, $\;x^n\cos x$ | $u = x^n$. For $\cos x$, by parts twice |
| $\dfrac{x^n}{\sqrt{x^2 + a^2}}$ | $x^{n-1} \times \dfrac{x}{\sqrt{x^2 + a^2}}$ |
| $\sec^nx$ | $\sec^{n-2}x \times \sec^2x$ |
| $\tan^nx$, $\;\tanh^nx$ | Take out a square and use an identity. No parts |
| $\dfrac{\sin nx}{\sin x}$ | Start from $I_{n+2} - I_n$ |

### Method: use the formula
1. Write it for **each** value of $n$: $I_5$ from $I_3$, then $I_3$ from $I_1$.
2. Work out the last one directly.
3. Substitute back.

### Common mistakes
- **Chain rule** missed: $\sin^{n-1}x \to (n-1)\sin^{n-2}x\cos x$.
- $I_0 = 0$. It is the integral of 1, so $I_0 = [x]$.
- By parts the wrong way round, so the power goes **up**.
- No line before the printed answer.
- Limits not used on $[uv]$.
- The formula used below its smallest $n$.

### Worked example
$I_n = \displaystyle\int_0^{\frac\pi2}\sin^nx\,dx$. Show that $nI_n = (n - 1)I_{n-2}$ for $n \geq 2$. Find $I_5$.
- $u = \sin^{n-1}x$, $\dfrac{dv}{dx} = \sin x$, $v = -\cos x$
- $I_n = \left[-\sin^{n-1}x\cos x\right]_0^{\frac\pi2} + (n - 1)\displaystyle\int_0^{\frac\pi2}\sin^{n-2}x\cos^2x\,dx$
- The bracket is $0 - 0 = 0$.
- $\cos^2x = 1 - \sin^2x$: $\;I_n = (n - 1)(I_{n-2} - I_n)$
- $nI_n = (n - 1)I_{n-2}$

$I_1 = \left[-\cos x\right]_0^{\frac\pi2} = 1$, $\quad I_3 = \dfrac23$, $\quad I_5 = \dfrac45 \times \dfrac23 = \dfrac{8}{15}$

Sources: Pearson IAL Mathematics specification Issue 3, FP3 point 4.5 (the worked example is the first one given there). Mark schemes and examiner reports WFM03 June 2019 Q7, October 2020 Q4, January 2021 Q6, June 2021 Q5, October 2021 Q6, January 2022 Q6, June 2022 Q7, January 2023 Q8, June 2023 Q7, January 2024 Q5, June 2024 Q8, June 2025 Q5.

## Arc length and surface area [4.6]

### Arc length
**In the booklet**:

$$s = \int\sqrt{1 + \left(\frac{dy}{dx}\right)^2}\,dx$$

$$s = \int\sqrt{\left(\frac{dx}{dt}\right)^2 + \left(\frac{dy}{dt}\right)^2}\,dt$$

### Surface area
The curve turns through $2\pi$ about the **$x$-axis**. **In the booklet**:

$$S = 2\pi\int y\sqrt{1 + \left(\frac{dy}{dx}\right)^2}\,dx$$

$$S = 2\pi\int y\sqrt{\left(\frac{dx}{dt}\right)^2 + \left(\frac{dy}{dt}\right)^2}\,dt$$

Curves in polar form are not set.

### Method
1. Differentiate.
2. Square and add. **Simplify before you take the root.**
3. Look for a **perfect square**:
 - $1 + \sinh^2x = \cosh^2x$
 - $1 + \tan^2x = \sec^2x$
 - $1 - \cos\theta = 2\sin^2\dfrac\theta2$
 - $1 + \left(\dfrac{A - B}{2}\right)^2 = \left(\dfrac{A + B}{2}\right)^2$ when $AB = 1$
4. Take the root. It must be **positive** between the limits.
5. For surface area, multiply by $y$ and $2\pi$.
6. Integrate.

If no perfect square appears, substitute with $\sinh$ or use the one you are given.

### Common mistakes
- $y$ or $2\pi$ missing from surface area.
- $\pi\displaystyle\int y^2\,dx$ used. That is **volume**.
- $\sqrt{A^2 + B^2}$ written as $A + B$.
- Rooting before simplifying.
- $dx$ not changed in a substitution, so two variables in one integral.
- For a **perimeter**, the straight edges left out.
- No working, or a calculator answer. Show the integration.

### Worked example
$C$ is $y = \cosh x$ for $0 \leq x \leq \ln2$.

**(a) Length**
- $1 + \left(\dfrac{dy}{dx}\right)^2 = 1 + \sinh^2x = \cosh^2x$
- $s = \displaystyle\int_0^{\ln2}\cosh x\,dx = \left[\sinh x\right]_0^{\ln2}$
- $= \dfrac{2 - \frac12}{2} = \dfrac34$

**(b) Surface area, about the $x$-axis**
- $S = 2\pi\displaystyle\int_0^{\ln2}\cosh x \times \cosh x\,dx$
- $= \pi\displaystyle\int_0^{\ln2}(1 + \cosh2x)\,dx$
- $= \pi\left[x + \tfrac12\sinh2x\right]_0^{\ln2}$
- $\sinh(2\ln2) = \dfrac{4 - \frac14}{2} = \dfrac{15}{8}$
- $S = \pi\left(\ln2 + \dfrac{15}{16}\right)$

Sources: Pearson IAL Mathematics specification Issue 3, FP3 point 4.6, and the IAL formulae booklet. Mark schemes and examiner reports WFM03 June 2019 Q4, October 2020 Q7, January 2021 Q8, June 2021 Q2, October 2021 Q1, January 2022 Q2, June 2022 Q5, January 2023 Q6, June 2023 Q3, January 2024 Q8, June 2024 Q7, January 2025 Q5, June 2025 Q7.

## Vector product and triple scalar product [5.1]

### Vector product
**In the booklet**:

$$\mathbf a \times \mathbf b = \begin{pmatrix} a_2b_3 - a_3b_2 \\ a_3b_1 - a_1b_3 \\ a_1b_2 - a_2b_1 \end{pmatrix}$$

- It is a **vector**, perpendicular to **both** $\mathbf a$ and $\mathbf b$.
- Its size is $\lvert\mathbf a\rvert\lvert\mathbf b\rvert\sin\theta$.
- $\mathbf b \times \mathbf a = -\mathbf a \times \mathbf b$. **Order matters.**
- $\mathbf a \times \mathbf b = \mathbf 0$ if the vectors are **parallel**. So $\mathbf a \times \mathbf a = \mathbf 0$.

### Triple scalar product
$\mathbf a \cdot (\mathbf b \times \mathbf c)$ is a **number**. It equals the determinant with rows $\mathbf a$, $\mathbf b$, $\mathbf c$ (in the booklet).

If it is **0**, the three vectors lie in one plane.

### Areas and volumes
Not in the booklet. Learn:

| Shape | Formula |
|---|---|
| Parallelogram | $\lvert\mathbf a \times \mathbf b\rvert$ |
| Triangle | $\frac12\lvert\mathbf a \times \mathbf b\rvert$ |
| Parallelepiped (slanted box) | $\lvert\mathbf a \cdot (\mathbf b \times \mathbf c)\rvert$ |
| Tetrahedron | $\frac16\lvert\mathbf a \cdot (\mathbf b \times \mathbf c)\rvert$ |

The vectors are **edges from the same corner**.

### Method
1. Choose one corner. Find the edge vectors from it, such as $\overrightarrow{AB} = \mathbf b - \mathbf a$.
2. Find the vector product.
3. **Check** it: its scalar product with each edge must be 0.
4. Put it into the formula.

### Common mistakes
- Sign of the **j** component. This is the most common slip.
- Position vectors used in place of edges.
- $\frac12$ or $\frac16$ forgotten.
- A negative volume. Take the **modulus**.
- With an unknown $k$: the modulus gives **two** cases, $+$ and $-$.
- $\mathbf a \cdot \mathbf b$ used when the question needs $\mathbf a \times \mathbf b$.

### Worked example
A $(1, 0, 2)$, B $(3, 1, 2)$, C $(1, 2, 3)$, D $(2, 1, 5)$

**(a) Area of triangle ABC**
- $\overrightarrow{AB} = \begin{pmatrix} 2 \\ 1 \\ 0 \end{pmatrix}$, $\overrightarrow{AC} = \begin{pmatrix} 0 \\ 2 \\ 1 \end{pmatrix}$
- $\overrightarrow{AB} \times \overrightarrow{AC} = \begin{pmatrix} 1 \times 1 - 0 \times 2 \\ 0 \times 0 - 2 \times 1 \\ 2 \times 2 - 1 \times 0 \end{pmatrix} = \begin{pmatrix} 1 \\ -2 \\ 4 \end{pmatrix}$
- Area $= \frac12\sqrt{1 + 4 + 16} = \dfrac{\sqrt{21}}{2}$

**(b) Volume of tetrahedron ABCD**
- $\overrightarrow{AD} = \begin{pmatrix} 1 \\ 1 \\ 3 \end{pmatrix}$
- $\overrightarrow{AD} \cdot (\overrightarrow{AB} \times \overrightarrow{AC}) = 1 - 2 + 12 = 11$
- Volume $= \dfrac{11}{6}$

Sources: Pearson IAL Mathematics specification Issue 3, FP3 point 5.1, and the IAL formulae booklet. Mark schemes and examiner reports WFM03 January 2021 Q1, October 2021 Q4 and Q5, January 2024 Q6, June 2024 Q9, June 2025 Q8.

## Lines and planes: distances and intersections [5.2]

### Equations of a line
Point $\mathbf a$, direction $\mathbf b$:

| Form | Equation |
|---|---|
| Vector | $\mathbf r = \mathbf a + \lambda\mathbf b$ |
| Vector product | $(\mathbf r - \mathbf a) \times \mathbf b = \mathbf 0$ |
| Cartesian (in the booklet) | $\dfrac{x - a_1}{b_1} = \dfrac{y - a_2}{b_2} = \dfrac{z - a_3}{b_3}$ |

$\mathbf r \times \mathbf b = \mathbf a \times \mathbf b$ is the same line as the second form.

### Methods

**Line meets plane**: write $x$, $y$, $z$ of the line in terms of $\lambda$. Put them into the plane. Solve for $\lambda$.

**Line where two planes meet**
1. Direction: $\mathbf n_1 \times \mathbf n_2$
2. Point: let $z = 0$ in both planes. Solve for $x$ and $y$.

**Angle between a line and a plane**

$$\sin\theta = \frac{\lvert\mathbf b \cdot \mathbf n\rvert}{\lvert\mathbf b\rvert\lvert\mathbf n\rvert}$$

If you use $\cos$, you get the angle to the **normal**. Take it from 90°.

**Shortest distance between skew lines**

$$d = \frac{\lvert(\mathbf a_2 - \mathbf a_1) \cdot (\mathbf b_1 \times \mathbf b_2)\rvert}{\lvert\mathbf b_1 \times \mathbf b_2\rvert}$$

Not in the booklet. Learn it.

**Reflect a point in a plane**: draw the line through the point in the direction $\mathbf n$. Find $\lambda$ where it meets the plane. Use $2\lambda$.

### Common mistakes
- $l = \ldots$ written in place of $\mathbf r = \ldots$ The mark needs **r**.
- The angle to the normal given as the final answer.
- Point and direction swapped when reading a Cartesian line.
- $\dfrac{3 - x}{2}$ read as direction 2. It is $-2$.
- A **point** on a line scaled up. Only a direction can be scaled.

### Worked example
**1.** Where do $x + y + z = 4$ and $2x - y + z = 5$ meet?
- $\begin{pmatrix} 1 \\ 1 \\ 1 \end{pmatrix} \times \begin{pmatrix} 2 \\ -1 \\ 1 \end{pmatrix} = \begin{pmatrix} 2 \\ 1 \\ -3 \end{pmatrix}$
- $z = 0$: $x + y = 4$, $2x - y = 5$, so $x = 3$, $y = 1$
- $\mathbf r = 3\mathbf i + \mathbf j + \lambda(2\mathbf i + \mathbf j - 3\mathbf k)$

**2.** Shortest distance between $\mathbf r = \mathbf i + \lambda(\mathbf i + \mathbf j)$ and $\mathbf r = \mathbf j + 3\mathbf k + \mu(\mathbf j + \mathbf k)$
- $\mathbf b_1 \times \mathbf b_2 = \mathbf i - \mathbf j + \mathbf k$, size $\sqrt3$
- $\mathbf a_2 - \mathbf a_1 = -\mathbf i + \mathbf j + 3\mathbf k$
- $d = \dfrac{\lvert -1 - 1 + 3\rvert}{\sqrt3} = \dfrac{1}{\sqrt3}$

Sources: Pearson IAL Mathematics specification Issue 3, FP3 point 5.2, and the IAL formulae booklet. Mark schemes and examiner reports WFM03 June 2019 Q5, October 2020 Q8, January 2021 Q7, June 2021 Q6, October 2021 Q5, January 2022 Q7, June 2022 Q8, January 2023 Q7, June 2023 Q4, January 2024 Q6, June 2024 Q9, January 2025 Q6, June 2025 Q8.

## Equations of planes [5.3]

### Three forms

| Form | Equation | You need |
|---|---|---|
| Scalar product | $\mathbf r \cdot \mathbf n = p$ | a normal and a point |
| Cartesian | $n_1x + n_2y + n_3z = p$ | the same |
| Two directions | $\mathbf r = \mathbf a + s\mathbf b + t\mathbf c$ | a point and two directions in the plane |

$\mathbf n$ is **perpendicular** to the plane. $p = \mathbf a \cdot \mathbf n$ for any point $\mathbf a$ in the plane.

The **coefficients** of $x$, $y$, $z$ are the normal.

### Method: change to $\mathbf r \cdot \mathbf n = p$
1. $\mathbf n = \mathbf b \times \mathbf c$
2. Divide by any common factor.
3. $p = \mathbf a \cdot \mathbf n$
4. **Check** with another point in the plane.

### What gives you the plane?

| Given | Do |
|---|---|
| 3 points A, B, C | $\mathbf n = \overrightarrow{AB} \times \overrightarrow{AC}$ |
| A line and a point P | direction of the line $\times$ the vector from the line to P |
| Two lines that meet | $\mathbf b_1 \times \mathbf b_2$ |
| Perpendicular to a line | $\mathbf n$ is the direction of the line |
| Perpendicular to 2 planes | $\mathbf n_1 \times \mathbf n_2$ |

### Distance from a point
Point $(\alpha, \beta, \gamma)$ to $n_1x + n_2y + n_3z + d = 0$. **In the booklet**:

$$\frac{\lvert n_1\alpha + n_2\beta + n_3\gamma + d\rvert}{\sqrt{n_1^2 + n_2^2 + n_3^2}}$$

**Two parallel planes**: write both with the same $\mathbf n$. Distance $= \dfrac{\lvert p_1 - p_2\rvert}{\lvert\mathbf n\rvert}$

### Angle between two planes
This is the angle between the **normals**:

$$\cos\theta = \frac{\lvert\mathbf n_1 \cdot \mathbf n_2\rvert}{\lvert\mathbf n_1\rvert\lvert\mathbf n_2\rvert}$$

### Common mistakes
- Sign slips in the vector product.
- The booklet uses $+ d = 0$. So $d = -p$.
- An obtuse angle given when the question says **acute**.
- The modulus missing in a distance.
- $\mathbf r =$ missing.
- The wrong form for the answer. Read the question.

### Worked example
Plane $\Pi$ contains A $(1, 0, 2)$, B $(3, 1, 2)$ and C $(1, 2, 3)$.

**(a) Cartesian equation**
- $\overrightarrow{AB} \times \overrightarrow{AC} = \begin{pmatrix} 2 \\ 1 \\ 0 \end{pmatrix} \times \begin{pmatrix} 0 \\ 2 \\ 1 \end{pmatrix} = \begin{pmatrix} 1 \\ -2 \\ 4 \end{pmatrix}$
- $p = 1 - 0 + 8 = 9$
- $x - 2y + 4z = 9$
- **Check** B: $3 - 2 + 8 = 9$. Correct.

**(b) Distance from D $(2, 1, 5)$**
- $\dfrac{\lvert 2 - 2 + 20 - 9\rvert}{\sqrt{1 + 4 + 16}} = \dfrac{11}{\sqrt{21}}$

Sources: Pearson IAL Mathematics specification Issue 3, FP3 points 5.2 and 5.3, and the IAL formulae booklet. Mark schemes and examiner reports WFM03 January 2021 Q7, June 2021 Q6, October 2021 Q5, June 2022 Q8, January 2024 Q6, June 2024 Q9, January 2025 Q6, June 2025 Q8.

## Transformations in three dimensions [6.1, 6.2, 6.3]

### Matrices as transformations
The **columns** are the images of $\mathbf i$, $\mathbf j$ and $\mathbf k$.

| Transformation | Matrix |
|---|---|
| Rotation by $\theta$ about the $z$-axis | $\begin{pmatrix} \cos\theta & -\sin\theta & 0 \\ \sin\theta & \cos\theta & 0 \\ 0 & 0 & 1 \end{pmatrix}$ |
| Reflection in the plane $z = 0$ | $\begin{pmatrix} 1 & 0 & 0 \\ 0 & 1 & 0 \\ 0 & 0 & -1 \end{pmatrix}$ |
| Enlargement, scale factor $k$ | $\begin{pmatrix} k & 0 & 0 \\ 0 & k & 0 \\ 0 & 0 & k \end{pmatrix}$ |

The origin never moves.

**Volume scale factor** $= \lvert\det\mathbf M\rvert$

### Image of a line
The line $\mathbf r = \mathbf a + \lambda\mathbf b$ becomes

$$\mathbf r = \mathbf M\mathbf a + \lambda\mathbf M\mathbf b$$

Or multiply the general point $(a_1 + \lambda b_1, \ldots)$. For a plane, do the same with $\mathbf r = \mathbf a + s\mathbf b + t\mathbf c$.

### Combined transformations
$\mathbf{AB}$ means **B first, then A**. Read from right to left.

Multiply **rows** by **columns**. In general $\mathbf{AB} \neq \mathbf{BA}$.

### Transpose
$\mathbf A^T$: the rows become the columns.
- $(\mathbf{AB})^T = \mathbf B^T\mathbf A^T$. The order **reverses**.
- $(\mathbf A^T)^T = \mathbf A$
- **Symmetric** matrix: $\mathbf A^T = \mathbf A$

### Common mistakes
- $\mathbf{AB}$ read as A first.
- $(\mathbf{AB})^T$ written as $\mathbf A^T\mathbf B^T$.
- The matrix used when you need the **inverse**. Are you given the start or the image?
- The image of a direction found, but the image of the **point** forgotten.
- Only $+$ tried for a volume with an unknown $k$. $\det\mathbf M$ may be negative.

### Worked example
**1.** Find the image of $\mathbf r = \begin{pmatrix} 1 \\ 2 \\ 0 \end{pmatrix} + \lambda\begin{pmatrix} 1 \\ 0 \\ 1 \end{pmatrix}$ under $\mathbf M = \begin{pmatrix} 1 & 0 & 2 \\ 0 & 1 & 0 \\ 1 & 0 & 1 \end{pmatrix}$.
- $\mathbf M\mathbf a = \begin{pmatrix} 1 \\ 2 \\ 1 \end{pmatrix}$, $\quad\mathbf M\mathbf b = \begin{pmatrix} 3 \\ 0 \\ 2 \end{pmatrix}$
- Image: $\mathbf r = \begin{pmatrix} 1 \\ 2 \\ 1 \end{pmatrix} + \lambda\begin{pmatrix} 3 \\ 0 \\ 2 \end{pmatrix}$

**2.** $\mathbf A = \begin{pmatrix} 1 & 2 \\ 0 & 3 \end{pmatrix}$, $\mathbf B = \begin{pmatrix} 4 & 0 \\ 1 & 5 \end{pmatrix}$. Check that $(\mathbf{AB})^T = \mathbf B^T\mathbf A^T$.
- $\mathbf{AB} = \begin{pmatrix} 6 & 10 \\ 3 & 15 \end{pmatrix}$, so $(\mathbf{AB})^T = \begin{pmatrix} 6 & 3 \\ 10 & 15 \end{pmatrix}$
- $\mathbf B^T\mathbf A^T = \begin{pmatrix} 4 & 1 \\ 0 & 5 \end{pmatrix}\begin{pmatrix} 1 & 0 \\ 2 & 3 \end{pmatrix} = \begin{pmatrix} 6 & 3 \\ 10 & 15 \end{pmatrix}$

Sources: Pearson IAL Mathematics specification Issue 3, FP3 points 6.1 to 6.3. Mark schemes and examiner reports WFM03 June 2019 Q6, October 2021 Q4, January 2024 Q2, June 2024 Q2.

## Determinant and inverse of a 3 × 3 matrix [6.4, 6.5, 6.6]

### Determinant

$$\begin{vmatrix} a & b & c \\ d & e & f \\ g & h & i \end{vmatrix}$$

$$= a(ei - fh) - b(di - fg) + c(dh - eg)$$

**Signs**: $+\;-\;+$. You can expand along **any** row or column. Pick one with zeros. The signs follow this pattern:

$$\begin{pmatrix} + & - & + \\ - & + & - \\ + & - & + \end{pmatrix}$$

- $\det = 0$: **singular**, no inverse
- $\det \neq 0$: **non-singular**, has an inverse

### Method: inverse
Not in the booklet. Show every stage.
1. **Determinant**
2. **Minors**: for each entry, cover its row and column. Find the 2 × 2 determinant left.
3. **Cofactors**: change signs using the pattern above.
4. **Transpose**: swap rows and columns.
5. Divide by the determinant.
6. **Check**: $\mathbf A\mathbf A^{-1} = \mathbf I$

### Inverse transformations
- $\mathbf A^{-1}$ **undoes** $\mathbf A$.
- $(\mathbf{AB})^{-1} = \mathbf B^{-1}\mathbf A^{-1}$. The order **reverses**.
- Given the **image** of a line or point, multiply by $\mathbf A^{-1}$ to find the original.
- If $\mathbf{TU} = \mathbf I$, then $\mathbf T^{-1} = \mathbf U$. No more work is needed.

### Common mistakes
- Stopping at the minors.
- The transpose done but the signs forgotten, or the reverse.
- The sign of the **middle** term in the determinant.
- $\mathbf A$ used when you need $\mathbf A^{-1}$.
- $(\mathbf{AB})^{-1} = \mathbf A^{-1}\mathbf B^{-1}$.
- "Show that A is non-singular for all $x$": complete the square or use the discriminant, then **say** $\det\mathbf A \neq 0$.

### Worked example
$\mathbf A = \begin{pmatrix} 1 & 2 & 0 \\ 0 & 1 & 3 \\ 1 & 0 & k \end{pmatrix}$

**(a) When is A singular?**
- $\det\mathbf A = 1(k - 0) - 2(0 - 3) + 0 = k + 6$
- Singular when $k = -6$

**(b) Find $\mathbf A^{-1}$ for $k \neq -6$**
- Minors: $\begin{pmatrix} k & -3 & -1 \\ 2k & k & -2 \\ 6 & 3 & 1 \end{pmatrix}$
- Cofactors: $\begin{pmatrix} k & 3 & -1 \\ -2k & k & 2 \\ 6 & -3 & 1 \end{pmatrix}$
- Transpose and divide:

$$\mathbf A^{-1} = \frac{1}{k + 6}\begin{pmatrix} k & -2k & 6 \\ 3 & k & -3 \\ -1 & 2 & 1 \end{pmatrix}$$

**Check** row 1 of $\mathbf A$ with column 1: $k + 2 \times 3 = k + 6$. Correct.

Sources: Pearson IAL Mathematics specification Issue 3, FP3 points 6.4 to 6.6. Mark schemes and examiner reports WFM03 October 2020 Q6, January 2021 Q3, June 2021 Q3, October 2021 Q4, June 2022 Q6, June 2023 Q2, January 2024 Q2, June 2025 Q6.

## Eigenvalues and eigenvectors [6.7]

### Meaning

$$\mathbf M\mathbf v = \lambda\mathbf v, \quad \mathbf v \neq \mathbf 0$$

$\mathbf v$ is an **eigenvector**. $\lambda$ is its **eigenvalue**. The matrix only stretches $\mathbf v$. It does not change the line that $\mathbf v$ is on.

### Method: eigenvalues
1. Write $\mathbf M - \lambda\mathbf I$. Take $\lambda$ from the **main diagonal**.
2. Solve $\det(\mathbf M - \lambda\mathbf I) = 0$. This is the **characteristic equation**.
3. For a 3 × 3 matrix, expand along a row or column with zeros. **Look for a common factor** before you multiply out.

### Method: eigenvectors
1. For each $\lambda$, write $(\mathbf M - \lambda\mathbf I)\mathbf v = \mathbf 0$ as equations in $x$, $y$, $z$.
2. Two of them are enough. Choose a value for one letter. Find the others.
3. Write the answer as a **vector**. Any multiple is right.

### Given an eigenvector
Work out $\mathbf M\mathbf v$. Compare it with $\mathbf v$. This gives $\lambda$ and any unknowns quickly.

### Normalised eigenvector
**Divide** by its length, so the new length is 1.

### Repeated eigenvalue
Factorise as $(\lambda - p)(\lambda^2 + \ldots) = 0$. Then **either** the quadratic has equal roots, **or** $\lambda = p$ is also a root of it. Check both.

### Common mistakes
- $\lambda$ taken from every entry.
- $\mathbf v = \mathbf 0$ given. It is never an eigenvector.
- $x$, $y$, $z$ listed but no vector written.
- Multiplying by the length when normalising.
- A cubic with sign slips. Take out the factor first.
- Only one case for a repeated eigenvalue.

### Worked example
$\mathbf M = \begin{pmatrix} 4 & 1 & 0 \\ 2 & 3 & 0 \\ 1 & 1 & 1 \end{pmatrix}$

**(a) Eigenvalues**. Expand down column 3:
- $(1 - \lambda)\left[(4 - \lambda)(3 - \lambda) - 2\right] = 0$
- $(1 - \lambda)(\lambda^2 - 7\lambda + 10) = 0$
- $(1 - \lambda)(\lambda - 2)(\lambda - 5) = 0$
- $\lambda = 1, 2, 5$

**(b) Normalised eigenvector for $\lambda = 5$**
- $-x + y = 0$, so $y = x$
- $x + y - 4z = 0$, so $2x = 4z$ and $x = 2z$
- $z = 1$: $\begin{pmatrix} 2 \\ 2 \\ 1 \end{pmatrix}$, length $\sqrt{4 + 4 + 1} = 3$
- Normalised: $\dfrac13\begin{pmatrix} 2 \\ 2 \\ 1 \end{pmatrix}$

**Check**: $\mathbf M\begin{pmatrix} 2 \\ 2 \\ 1 \end{pmatrix} = \begin{pmatrix} 10 \\ 10 \\ 5 \end{pmatrix} = 5\begin{pmatrix} 2 \\ 2 \\ 1 \end{pmatrix}$. Correct.

Sources: Pearson IAL Mathematics specification Issue 3, FP3 point 6.7. Mark schemes and examiner reports WFM03 June 2019 Q6, October 2020 Q3, January 2021 Q5, January 2022 Q4, June 2022 Q3, January 2023 Q5, June 2023 Q5, January 2024 Q4, June 2024 Q2, January 2025 Q4, June 2025 Q3.

## Diagonalising a symmetric matrix [6.8]

### The result
$\mathbf M$ is **symmetric** ($\mathbf M^T = \mathbf M$). Then you can find $\mathbf P$ and $\mathbf D$ so that

$$\mathbf P^T\mathbf M\mathbf P = \mathbf D$$

- $\mathbf P$ is **orthogonal**. Its columns are the **normalised** eigenvectors.
- $\mathbf D$ is **diagonal**. It has the eigenvalues on the main diagonal and 0 everywhere else.

### Orthogonal matrix
- $\mathbf P^T\mathbf P = \mathbf I$, so $\mathbf P^{-1} = \mathbf P^T$
- Every column has length **1**.
- The columns are **perpendicular** to each other.

For a symmetric matrix, eigenvectors with different eigenvalues are always perpendicular. Use this as a check.

### Method
1. Find the eigenvalues.
2. Find an eigenvector for each one.
3. **Normalise** each eigenvector.
4. Put them side by side as the columns of $\mathbf P$.
5. Write $\mathbf D$ with the eigenvalues **in the same order**.

### Common mistakes
- Eigenvectors **not normalised**.
- The order in $\mathbf D$ does not match $\mathbf P$.
- Eigenvectors written as rows of $\mathbf P$.
- $\mathbf P\mathbf M\mathbf P^T$ in place of $\mathbf P^T\mathbf M\mathbf P$.
- $\mathbf D$ and $\mathbf P$ not labelled.

### Worked example
$\mathbf M = \begin{pmatrix} 2 & 0 & -1 \\ 0 & 2 & -1 \\ -1 & -1 & 3 \end{pmatrix}$

**Eigenvalues**
- $(2 - \lambda)\left[(2 - \lambda)(3 - \lambda) - 1\right] - (2 - \lambda) = 0$
- $(2 - \lambda)\left[\lambda^2 - 5\lambda + 4\right] = 0$
- $\lambda = 1, 2, 4$

**Eigenvectors**

| $\lambda$ | Equations | Vector | Length |
|---|---|---|---|
| 1 | $x = z$, $y = z$ | $(1, 1, 1)$ | $\sqrt3$ |
| 2 | $z = 0$, $x + y = 0$ | $(1, -1, 0)$ | $\sqrt2$ |
| 4 | $z = -2x$, $z = -2y$ | $(1, 1, -2)$ | $\sqrt6$ |

**Check**: each pair has scalar product 0. For example, $1 + 1 - 2 = 0$.

$$\mathbf P = \begin{pmatrix} \frac{1}{\sqrt3} & \frac{1}{\sqrt2} & \frac{1}{\sqrt6} \\[6pt] \frac{1}{\sqrt3} & -\frac{1}{\sqrt2} & \frac{1}{\sqrt6} \\[6pt] \frac{1}{\sqrt3} & 0 & -\frac{2}{\sqrt6} \end{pmatrix}$$

$$\mathbf D = \begin{pmatrix} 1 & 0 & 0 \\ 0 & 2 & 0 \\ 0 & 0 & 4 \end{pmatrix}$$

Sources: Pearson IAL Mathematics specification Issue 3, FP3 points 6.3, 6.7 and 6.8. Mark schemes and examiner reports WFM03 January 2021 Q5, June 2022 Q3, January 2024 Q4, January 2025 Q4.
