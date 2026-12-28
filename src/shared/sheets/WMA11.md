## Indices and surds [1.1, 1.2]

### Rules to learn (not in the formula booklet)
- $a^m \times a^n = a^{m+n}$ and $a^m \div a^n = a^{m-n}$
- $(a^m)^n = a^{mn}$ and $(ab)^n = a^n b^n$
- $a^0 = 1$ and $a^{-n} = \dfrac{1}{a^n}$
- $a^{\frac{m}{n}} = \sqrt[n]{a^m} = \left(\sqrt[n]{a}\right)^m$
- $\sqrt{ab} = \sqrt a \sqrt b$ and $\sqrt{\dfrac ab} = \dfrac{\sqrt a}{\sqrt b}$

### Method: equations with powers
1. Write every term as a power of the same **prime** base. For example $9^x = 3^{2x}$.
2. Combine each side into one power.
3. Equate the indices and solve.

### Method: hidden quadratics
If the powers of $x$ are double each other, such as $x^4$ and $x^2$ or $x$ and $\sqrt x$, let $u$ be the smaller power. Solve for $u$, then go back to $x$.

### Method: rationalise a denominator
- $\dfrac{1}{\sqrt a}$: multiply top and bottom by $\sqrt a$.
- $\dfrac{1}{a + \sqrt b}$: multiply top and bottom by $a - \sqrt b$. The bottom becomes $a^2 - b$.
- Show this line. "Show that" and "not relying on calculator technology" questions give marks for it.

### Common mistakes
- $3 \times 3^p$ is $3^{p+1}$, not $9^p$.
- $(2x)^3 = 8x^3$, not $2x^3$.
- Leaving a surd unsimplified: $\sqrt{8} = 2\sqrt2$.
- Stopping at $u$, or forgetting the negative root when $x^2 = u$.
- Keeping a negative value for $\sqrt x$ or $x^2$. Reject it and say why.

### Worked examples
**1.** Solve $9^{x} = 3 \times 27^{x-1}$.
$$3^{2x} = 3^{1 + 3(x-1)} = 3^{3x-2}$$
So $2x = 3x - 2$ and $x = 2$.

**2.** Simplify $\dfrac{4}{3 - \sqrt5}$.
$$\frac{4(3+\sqrt5)}{(3-\sqrt5)(3+\sqrt5)} = \frac{4(3+\sqrt5)}{4} = 3 + \sqrt5$$

**3.** Solve $x^4 - 3x^2 - 40 = 0$. Let $u = x^2$: $(u-8)(u+5) = 0$. $x^2 = -5$ has no real roots, so $x^2 = 8$ and $x = \pm 2\sqrt2$.

Sources: Pearson IAL Mathematics specification Issue 3, P1 points 1.1 and 1.2. Mark schemes and examiner reports WMA11 June 2023 Q6, October 2023 Q2 and Q3, June 2024 Q2, October 2024 Q2, January 2025 Q2 and Q4, June 2025 Q1, October 2025 Q4.

## Quadratics [1.3, 1.4, 1.5]

### Learn (not in the formula booklet)
$ax^2 + bx + c = 0$ has roots
$$x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}$$

**Discriminant** $b^2 - 4ac$

| Value | Roots | Graph and x-axis |
|---|---|---|
| $b^2 - 4ac > 0$ | two distinct real | crosses twice |
| $b^2 - 4ac = 0$ | one repeated (equal roots) | touches |
| $b^2 - 4ac < 0$ | no real roots | does not meet |

"Real roots" with no other word means $b^2 - 4ac \geq 0$.

### Completing the square
$$ax^2 + bx + c = a\left(x + \frac{b}{2a}\right)^2 + c - \frac{b^2}{4a}$$
1. Take $a$ out of the $x^2$ and $x$ terms only.
2. Halve the coefficient of $x$ inside the bracket and square. Subtract that square.
3. Multiply out by $a$ and tidy the constant.

$y = a(x+p)^2 + q$ has its turning point at $(-p, q)$. It is a minimum if $a > 0$ and a maximum if $a < 0$. The line of symmetry is $x = -p$.

### Sketching
Show the shape, the y-intercept $(0, c)$, the roots and the turning point.

### "Does not meet", "tangent" or "crosses twice"
1. Put the line equal to the curve. Collect to $ax^2 + bx + c = 0$.
2. Write $b^2 - 4ac$ with the correct sign: $<0$, $=0$ or $>0$.
3. Solve for the constant, often with a quadratic inequality.

### Common mistakes
- Leaving $x$ in the discriminant.
- Sign errors when $a$ is negative. Take $-1$ out as part of $a$.
- Using a calculator to solve when the question forbids it. Show factors, the formula or the completed square.
- Finding the critical values and stopping. The answer is a range.

### Worked examples
**1.** Write $2x^2 - 12x + 7$ in the form $a(x+b)^2 + c$.
$$2(x^2 - 6x) + 7 = 2[(x-3)^2 - 9] + 7$$
$$= 2(x-3)^2 - 11$$
Minimum at $(3, -11)$.

**2.** Find the values of $k$ for which $x^2 + kx + 9 = 0$ has no real roots.
$$k^2 - 36 < 0 \Rightarrow -6 < k < 6$$

Sources: Pearson IAL Mathematics specification Issue 3, P1 points 1.3 to 1.5. Mark schemes and examiner reports WMA11 January 2020 Q8, January 2023 Q4, June 2023 Q2 and Q10, October 2023 Q6 and Q8, January 2024 Q4 and Q9, June 2024 Q4, June 2025 Q7 and Q10, October 2025 Q5.

## Simultaneous equations and inequalities [1.6, 1.7, 1.8, 1.9]

### One linear, one quadratic
1. Make $x$ or $y$ the subject of the **linear** equation.
2. Substitute into the other. Expand with brackets.
3. Collect to a quadratic equal to 0 and solve, showing the method.
4. Substitute back into the **linear** equation. Pair each $x$ with its $y$.

The solutions are the points where the graphs meet.

### Linear inequalities
Solve like an equation. **Reverse the sign** if you multiply or divide by a negative number.

### Quadratic inequalities
1. Get 0 on one side.
2. Find the critical values.
3. Sketch the curve. Choose the part above or below the x-axis.

For $a > 0$ and roots $p < q$:
- $< 0$ is **between**: $p < x < q$
- $> 0$ is **outside**: $x < p$ or $x > q$

### Inequalities with $x$ in a denominator
Multiply by $x^2$, not $x$, because $x$ may be negative and $x^2$ is always positive. Then collect and factorise.

### Regions
- Solid line for $\leq$ or $\geq$. Dotted line for $<$ or $>$.
- $y > f(x)$ is above the graph. $y < f(x)$ is below.
- To define a region, give one inequality for **each** boundary, including lines such as $x = 0$. Use the same type (strict or not) throughout.
- $f(x) < g(x)$ means the x-values where the graph of $f$ is below the graph of $g$.

### Common mistakes
- Writing $q < x < p$ for an outside region. Use two separate inequalities.
- Joining an outside region with "and". Use "or".
- Missing a boundary when defining a region.
- Giving only $x$ in simultaneous equations.
- $(2x)^2$ written as $2x^2$.

### Worked examples
**1.** Solve $y = x + 3$ and $x^2 + y^2 = 29$.
$$x^2 + (x+3)^2 = 29 \Rightarrow x^2 + 3x - 10 = 0$$
$(x+5)(x-2) = 0$, so $x = -5,\ y = -2$ or $x = 2,\ y = 5$.

**2.** Solve $\dfrac{6}{x} < 2$. Multiply by $x^2$:
$$6x < 2x^2 \Rightarrow 2x(x - 3) > 0$$
So $x < 0$ or $x > 3$.

Sources: Pearson IAL Mathematics specification Issue 3, P1 points 1.6 to 1.9. Mark schemes and examiner reports WMA11 October 2021 Q3 and Q5, January 2022 Q4 and Q7, June 2022 Q5 and Q6, October 2022 Q3 and Q7, June 2023 Q1 and Q7, June 2024 Q6, January 2025 Q3 and Q6, October 2025 Q2 and Q5.

## Polynomials and curve sketching [1.10, 1.11]

### Expanding and factorising
- Take out a common factor first: $x^3 + 4x^2 + 3x = x(x+1)(x+3)$.
- Difference of two squares: $a^2 - b^2 = (a-b)(a+b)$.
- For three brackets, expand two, then multiply by the third.

### Cubic graphs
- $x^3$ positive: starts bottom left, ends top right. Negative: the other way.
- Factor $(x - a)$: crosses the x-axis at $a$.
- Factor $(x - a)^2$: **touches** the x-axis at $a$ (turning point there).
- Put $x = 0$ for the y-intercept.

### Reciprocal graphs
- $y = \dfrac{k}{x}$: two branches. For $k > 0$, in quadrants 1 and 3. For $k < 0$, in quadrants 2 and 4.
- $y = \dfrac{k}{x^2}$: for $k > 0$, both branches are above the x-axis. For $k < 0$, both below.
- **Asymptote**: a line the curve gets closer and closer to but does not meet. Here $x = 0$ and $y = 0$.
- $y = \dfrac{k}{x - a} + b$ has asymptotes $x = a$ and $y = b$.

### Solving with graphs
The number of times $y = f(x)$ meets $y = g(x)$ is the number of real solutions of $f(x) = g(x)$. Say this in words when asked for a reason.

### Sketch checklist
Right shape, position in the right quadrants, all intercepts labelled as values or coordinates, asymptotes drawn **and** labelled with equations.

### Common mistakes
- Labelling the asymptote $x = 2$ when the denominator is $x + 2$. Set the denominator to zero.
- Letting a branch curl away from its asymptote.
- Drawing a repeated root as a crossing.
- Cancelling parts of an algebraic fraction before clearing it.
- Missing a condition in the question, such as "$k$ is a positive constant".

### Worked examples
**1.** Sketch $y = x^2(3 - x)$. It touches the x-axis at $(0, 0)$ and crosses at $(3, 0)$. The $x^3$ term is negative, so it goes from top left to bottom right.

**2.** $y = \dfrac{1}{x - 2} + 3$. Asymptotes $x = 2$ and $y = 3$.
- $x = 0$: $y = -\frac12 + 3 = \frac52$
- $y = 0$: $x - 2 = -\frac13$, so $x = \frac53$

Sources: Pearson IAL Mathematics specification Issue 3, P1 points 1.10 and 1.11. Mark schemes and examiner reports WMA11 June 2019 Q5, January 2021 Q8, October 2022 Q2, January 2024 Q1, October 2024 Q4, Q6 and Q7, January 2025 Q7, June 2025 Q4, October 2025 Q6.

## Transformations of graphs [1.12]

### The four transformations

| New equation | What happens to $y = f(x)$ | Point $(x, y)$ goes to |
|---|---|---|
| $y = f(x) + a$ | translation by $a$ **up** | $(x,\ y + a)$ |
| $y = f(x + a)$ | translation by $a$ to the **left** | $(x - a,\ y)$ |
| $y = af(x)$ | stretch in the y direction, scale factor $a$ | $(x,\ ay)$ |
| $y = f(ax)$ | stretch in the x direction, scale factor $\frac1a$ | $(\frac xa,\ y)$ |

- $y = -f(x)$ is a reflection in the x-axis. $y = f(-x)$ is a reflection in the y-axis.
- Change outside the bracket: moves $y$, as you expect. Change inside the bracket: moves $x$, the opposite way.

### What stays the same
- $af(x)$: points on the x-axis do not move.
- $f(ax)$: points on the y-axis do not move.

### Asymptotes
Transform them too. If $y = f(x)$ has asymptote $y = 2$, then $y = 3f(x)$ has asymptote $y = 6$ and $y = f(x) - 5$ has $y = -3$.

### Describing a transformation
Use the exact words.
- **Translation** by the vector $\begin{pmatrix} a \\ b \end{pmatrix}$, or "3 units in the negative x direction".
- **Stretch**, with the **direction** and the **scale factor**.

### Common mistakes
- Moving $f(x + 3)$ to the right. It moves **left** 3.
- Stretching $f(2x)$ by 2. The scale factor is $\frac12$.
- Saying "squash", "move" or "shift". Say stretch or translation.
- Leaving out the scale factor or the direction.
- Forgetting to transform asymptotes and intercepts on the sketch.
- Swapping the coordinates.

### Worked example
$y = f(x)$ has a minimum at $(4, -6)$. Find the minimum of each curve.
- $y = f(x - 1)$: $(5, -6)$
- $y = f(2x)$: $(2, -6)$
- $y = \frac12 f(x)$: $(4, -3)$
- $y = f(x) + 6$: $(4, 0)$, so this curve touches the x-axis.

Sources: Pearson IAL Mathematics specification Issue 3, P1 point 1.12. Mark schemes and examiner reports WMA11 June 2023 Q9, June 2024 Q3, October 2024 Q9, June 2025 Q9, October 2025 Q9.

## Straight lines [2.1, 2.2]

### Learn (not in the formula booklet)
- Gradient through $(x_1, y_1)$ and $(x_2, y_2)$: $m = \dfrac{y_2 - y_1}{x_2 - x_1}$
- Equation: $y - y_1 = m(x - x_1)$
- Other forms: $y = mx + c$ and $ax + by + c = 0$
- Distance: $\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$
- Midpoint: $\left(\dfrac{x_1 + x_2}{2}, \dfrac{y_1 + y_2}{2}\right)$

### Parallel and perpendicular
- **Parallel**: equal gradients.
- **Perpendicular**: $m_1 m_2 = -1$, so $m_2 = -\dfrac{1}{m_1}$.

To show two lines are perpendicular, find both gradients, multiply them, get $-1$ and **state** the conclusion.

### Method: equation of a line
1. Find the gradient. If the line is given as $ax + by + c = 0$, make $y$ the subject first.
2. Change it if the new line is perpendicular.
3. Use $y - y_1 = m(x - x_1)$ with a point on the line.
4. Give the form asked for. "Integer coefficients" means clear every fraction and put all terms on one side.

### Areas
- Put $x = 0$ or $y = 0$ to find where lines meet the axes.
- Area of a triangle $= \frac12 \times$ base $\times$ height. Use a side on an axis, or two perpendicular sides.
- A sketch saves time and shows which point is which.

### Common mistakes
- Reading the gradient of $3x + 4y = 18$ as 3. It is $-\frac34$.
- Using $\dfrac{x_2 - x_1}{y_2 - y_1}$.
- Changing the sign or inverting, but not both, for a perpendicular line.
- Leaving fractions when integers were asked for.
- Sign errors with negative coordinates. Use brackets.

### Worked example
Find the line perpendicular to $3x + 4y = 18$ through $(2, 3)$. Give it as $ax + by + c = 0$ with integer coefficients.

$y = -\frac34 x + \frac92$, so the perpendicular gradient is $\frac43$.
$$y - 3 = \tfrac43 (x - 2)$$
$$3y - 9 = 4x - 8$$
$$4x - 3y + 1 = 0$$
Check: $4(2) - 3(3) + 1 = 0$.

Sources: Pearson IAL Mathematics specification Issue 3, P1 points 2.1 and 2.2 (the example is the one in the specification, taken further). Mark schemes and examiner reports WMA11 January 2023 Q8, October 2023 Q11, January 2024 Q5, June 2024 Q9, October 2024 Q1, June 2025 Q5.

## Sine rule, cosine rule and area [3.1]

### Formulas

| Formula | In the booklet? |
|---|---|
| $a^2 = b^2 + c^2 - 2bc\cos A$ | given |
| $\cos A = \dfrac{b^2 + c^2 - a^2}{2bc}$ | learn (rearranged) |
| $\dfrac{a}{\sin A} = \dfrac{b}{\sin B} = \dfrac{c}{\sin C}$ | learn |
| $\text{Area} = \frac12 ab\sin C$ | learn |

### Which rule?
- A side and its **opposite angle** known: sine rule.
- Two sides and the angle **between** them: cosine rule for the third side.
- Three sides: cosine rule for an angle.
- Area: two sides and the angle between them.

### The ambiguous case
When you find an angle with the sine rule, $\sin B = k$ has two answers: $B$ and $180° - B$ (or $\pi - B$ in radians).
- Keep both if both fit: the angles must add to less than $180°$.
- "Obtuse" or "the longest side" in the question tells you which one to use.
- The largest angle is opposite the longest side.

### Exact answers
Learn $\sin$, $\cos$ and $\tan$ of $30°, 45°, 60°$. If $\cos A = \frac pq$ then $\sin A = \sqrt{1 - \frac{p^2}{q^2}}$ for an angle in a triangle.

### Common mistakes
- Not noticing the word **obtuse**.
- Using an angle that is not between the two sides in $\frac12 ab\sin C$.
- Leaving out the $\frac12$.
- Calculator in degrees when the angle is in radians, or the reverse.
- Rounding too soon. Keep the full value until the end.
- Working out $(b^2 + c^2 - 2bc)\cos A$. Only $2bc$ is multiplied by $\cos A$.

### Worked example
In triangle $ABC$, $AB = 9$ cm, $AC = 6$ cm and angle $BAC = 40°$. Find $BC$ and the area.
$$BC^2 = 9^2 + 6^2 - 2(9)(6)\cos 40° = 34.267$$
$$BC = 5.85 \text{ cm}$$
$$\text{Area} = \tfrac12 (9)(6)\sin 40° = 17.4 \text{ cm}^2$$
Largest angle is $C$, opposite $AB$:
$$\cos C = \frac{6^2 + 5.854^2 - 9^2}{2(6)(5.854)} = -0.153$$
$C = 98.8°$. The sine rule would give $81.2°$ first, so take $180° - 81.2°$.

Sources: Pearson IAL Mathematics specification Issue 3, P1 point 3.1; Pearson formula booklet Issue 2. Mark schemes and examiner reports WMA11 October 2023 Q5, January 2024 Q2, June 2024 Q5, January 2025 Q8, October 2025 Q3.

## Radians, arcs and sectors [3.2]

### Learn (not in the formula booklet)
$$\pi \text{ radians} = 180°$$
- Degrees to radians: multiply by $\dfrac{\pi}{180}$. Radians to degrees: multiply by $\dfrac{180}{\pi}$.
- Arc length: $s = r\theta$
- Area of sector: $A = \frac12 r^2 \theta$
- Area of triangle in the sector: $\frac12 r^2 \sin\theta$
- Area of segment: $\frac12 r^2(\theta - \sin\theta)$

$\theta$ must be in **radians** in all of these.

| Degrees | 30° | 45° | 60° | 90° | 180° |
|---|---|---|---|---|---|
| Radians | $\frac\pi6$ | $\frac\pi4$ | $\frac\pi3$ | $\frac\pi2$ | $\pi$ |

### Method: composite shapes
1. Mark every length and angle on the diagram.
2. Split the shape into sectors and triangles. Add or subtract.
3. Use the sine or cosine rule for a missing length or angle.
4. **Perimeter**: list every edge, curved and straight, then add.

### Useful facts
- Angles in a triangle add to $\pi$. Angles at a point add to $2\pi$.
- A tangent meets the radius at $\frac\pi2$.

### Common mistakes
- Forgetting the straight edges in a perimeter.
- Leaving out units. Some questions give a mark for cm or cm².
- Converting to degrees and back. Stay in radians.
- Using too few decimal places in the working. Keep at least 4 significant figures.
- Calculator in degree mode.

### Worked example
A sector has radius 8 cm and angle 1.2 radians. Find its perimeter, its area and the area of the segment.
- Perimeter $= 8(1.2) + 8 + 8 = 25.6$ cm
- Sector $= \frac12 (8^2)(1.2) = 38.4$ cm²
- Triangle $= \frac12 (8^2)\sin 1.2 = 29.8$ cm²
- Segment $= 38.4 - 29.825 = 8.57$ cm²

Sources: Pearson IAL Mathematics specification Issue 3, P1 point 3.2. Mark schemes and examiner reports WMA11 January 2024 Q8, June 2024 Q11, October 2024 Q5, June 2025 Q6, October 2025 Q7.

## Graphs of sine, cosine and tangent [3.3]

### Basic graphs

| | $\sin x$ | $\cos x$ | $\tan x$ |
|---|---|---|---|
| Period | 360° or $2\pi$ | 360° or $2\pi$ | 180° or $\pi$ |
| Range | $-1$ to $1$ | $-1$ to $1$ | all values |
| At $x = 0$ | 0 | 1 (maximum) | 0 |
| Zeros | 0°, 180°, 360° | 90°, 270° | 0°, 180°, 360° |
| Asymptotes | none | none | $x = 90°, 270°$ |

- Maximum of $\sin x$ at 90°, minimum at 270°. Minimum of $\cos x$ at 180°.
- $\cos x$ is symmetrical in the y-axis: $\cos(-x) = \cos x$.
- $\sin(-x) = -\sin x$ and $\tan(-x) = -\tan x$.
- $\sin(180° - x) = \sin x$ and $\cos(360° - x) = \cos x$.

### Transformed graphs
- $y = a\sin x$: amplitude $a$, so the range is $-a$ to $a$. Period unchanged.
- $y = \sin(kx)$: period $\dfrac{360°}{k}$ or $\dfrac{2\pi}{k}$.
- $y = \tan(kx)$: period $\dfrac{180°}{k}$.
- $y = \sin(x + \alpha)$: moves left by $\alpha$.
- $y = \sin x + b$: moves up by $b$.

### Method: find constants from a graph
1. Read the maximum and minimum to get the amplitude and any vertical shift.
2. Read the period to get $k$.
3. Use one clear point, such as a zero or a maximum, for the shift.

### Counting solutions
Draw the horizontal line $y = c$. Count the crossings in **one** period, then multiply by the number of periods in the interval. Check the end points.

### Common mistakes
- Using a period of 360° for tan.
- Mixing units: if the question says radians, use $\pi$.
- Period of $\sin 2x$ given as 720°. It is 180°.
- Coordinates written the wrong way round.

### Worked example
$y = 3\cos 2x$ for $0 \leq x \leq 2\pi$.
- Range: $-3 \leq y \leq 3$. Period: $\pi$.
- First minimum at $2x = \pi$, so $\left(\frac\pi2, -3\right)$.
- $3\cos 2x = 2$ has 2 solutions in each period and there are 2 periods, so 4 solutions.

Sources: Pearson IAL Mathematics specification Issue 3, P1 point 3.3. Mark schemes and examiner reports WMA11 June 2022 Q9, January 2023 Q9, October 2023 Q10, January 2024 Q6, January 2025 Q9, June 2025 Q3.

## Differentiation, tangents and normals [4.1, 4.2, 4.3]

### Learn (not in the formula booklet)
$$y = ax^n \Rightarrow \frac{dy}{dx} = anx^{n-1}$$
Multiply by the power, then take 1 from the power. A constant differentiates to 0, and $ax$ to $a$.
- $\dfrac{dy}{dx}$ or $f'(x)$ is the **gradient of the tangent** to the curve at a point.
- It is also the **rate of change** of $y$ with respect to $x$.
- $\dfrac{d^2y}{dx^2}$ or $f''(x)$: differentiate twice.

### Get every term into the form $ax^n$ first
- $\sqrt x = x^{\frac12}$, $\dfrac{1}{x^2} = x^{-2}$, $\dfrac{3}{2\sqrt x} = \frac32 x^{-\frac12}$
- Expand brackets.
- Divide each term of a fraction by the denominator:
$$\frac{x^2 + 5x - 3}{3\sqrt x} = \tfrac13 x^{\frac32} + \tfrac53 x^{\frac12} - x^{-\frac12}$$

### Tangent and normal at $x = a$
1. Differentiate.
2. Put $x = a$ into $\dfrac{dy}{dx}$ to get $m$.
3. Put $x = a$ into the **curve** to get $y$.
4. Tangent: gradient $m$. Normal: gradient $-\dfrac1m$.
5. Use $y - y_1 = m(x - x_1)$.

If a tangent is parallel to a line, set $\dfrac{dy}{dx}$ equal to the gradient of the line.

### Common mistakes
- $\dfrac{1}{4x^2}$ written as $4x^{-2}$. It is $\frac14 x^{-2}$.
- Power arithmetic: $-\frac12 - 1 = -\frac32$.
- Using the gradient of the tangent when the question asks for the normal.
- Leaving $\dfrac{dy}{dx}$ as an expression in $x$ in the equation of a line.
- Setting $f'(x) = 0$ when the question gives a different gradient.

### Worked example
Find the normal to $y = 2x^2 - \dfrac{8}{x}$ at $x = 2$.
$$\frac{dy}{dx} = 4x + 8x^{-2}$$
At $x = 2$: $\dfrac{dy}{dx} = 8 + 2 = 10$ and $y = 8 - 4 = 4$.

Normal gradient $-\frac1{10}$:
$$y - 4 = -\tfrac{1}{10}(x - 2)$$
$$x + 10y - 42 = 0$$

Sources: Pearson IAL Mathematics specification Issue 3, P1 points 4.1 to 4.3. Mark schemes and examiner reports WMA11 June 2023 Q4, October 2023 Q1, January 2024 Q10, June 2024 Q7, October 2024 Q3 and Q8, January 2025 Q5, October 2025 Q1, Q8 and Q10.

## Integration [5.1, 5.2]

### Learn (not in the formula booklet)
$$\int ax^n \, dx = \frac{a x^{n+1}}{n+1} + c, \quad n \neq -1$$
Add 1 to the power, then divide by the new power.
- Integration is the reverse of differentiation.
- Always write $+\,c$ for an indefinite integral.

### Get every term into the form $ax^n$ first
- Expand brackets: $(x+2)^2 = x^2 + 4x + 4$.
- Split fractions, one term at a time:
$$\frac{(x+2)^2}{\sqrt x} = x^{\frac32} + 4x^{\frac12} + 4x^{-\frac12}$$
- $\dfrac{3}{2x^2} = \frac32 x^{-2}$

### Method: find $f(x)$ from $f'(x)$ and a point
1. Simplify $f'(x)$, then integrate and include $c$.
2. Substitute the point to find $c$.
3. Write the full equation $f(x) = \ldots$ with the value of $c$.

### Dividing by a fraction
$\int x^{\frac12} dx = \dfrac{x^{\frac32}}{\frac32} = \frac23 x^{\frac32}$. Multiply by the reciprocal.

### Common mistakes
- Leaving out $+\,c$. It costs a mark.
- Differentiating instead: check that the power went **up**.
- Negative powers: $x^{-3}$ becomes $\dfrac{x^{-2}}{-2}$, because $-3 + 1 = -2$.
- Multiplying by the new power instead of dividing.
- Integrating top and bottom of a fraction separately.
- A constant such as $1 - 2\sqrt2$ needs brackets: $(1 - 2\sqrt2)x$.
- Not simplifying coefficients such as $\frac{12}{4}$.

### Worked examples
**1.** Find $\displaystyle\int \left(6x^2 - \frac{4}{x^3} + 5\right) dx$.
$$= \frac{6x^3}{3} - \frac{4x^{-2}}{-2} + 5x + c$$
$$= 2x^3 + 2x^{-2} + 5x + c$$

**2.** $f'(x) = 3\sqrt x - 2$ and the curve passes through $(4, 11)$. Find $f(x)$.
$$f(x) = 2x^{\frac32} - 2x + c$$
$11 = 2(8) - 8 + c$, so $c = 3$ and $f(x) = 2x^{\frac32} - 2x + 3$.

Sources: Pearson IAL Mathematics specification Issue 3, P1 points 5.1 and 5.2. Mark schemes and examiner reports WMA11 January 2019 Q1, January 2022 Q6, January 2023 Q3, January 2025 Q1, June 2025 Q2, Q3 and Q8, October 2025 Q2 and Q8.
