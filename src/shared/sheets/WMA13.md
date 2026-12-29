## Rational expressions and algebraic division [1.1]

### Must know
- **Factorise first**, then cancel. You can only cancel a **factor** of the whole top and the whole bottom.
- Useful: $a^2 - b^2 = (a-b)(a+b)$ and $x^3 + 1 = (x+1)(x^2 - x + 1)$.
- To **divide** by a fraction, multiply by its reciprocal.

### Method: write as a single fraction
1. Factorise every denominator.
2. Find the **lowest** common denominator. Do not just multiply them all together.
3. Write each fraction over it. Put brackets round every numerator.
4. Expand and simplify the numerator.
5. Factorise the numerator and cancel.

### Method: algebraic division
A fraction is **improper** if the degree of the top is the same as, or more than, the degree of the bottom. Divide first:

$$\frac{\text{top}}{\text{bottom}} = \text{quotient} + \frac{\text{remainder}}{\text{bottom}}$$

You can use long division, or compare coefficients. Dividing by a **quadratic** gives a remainder of the form $Cx + D$.

**Why divide?** The result is easier to differentiate or integrate.

### Common mistakes
- Cancelling **terms**: $\dfrac{x^2 + 3}{x^2}$ is not 3.
- Losing a minus sign: $-(x - 2) = -x + 2$.
- Leaving out $0x^2$ or $0x$ when a power is missing in long division.
- Stopping before the fraction is fully simplified.
- "Show that" questions: skipping the line with the common denominator.

### Worked examples
**1.** Simplify $\dfrac{4x}{x^2 - 9} - \dfrac{2}{x+3}$.

$$\frac{4x - 2(x - 3)}{(x-3)(x+3)}$$

$$= \frac{2x + 6}{(x-3)(x+3)} = \frac{2}{x - 3}$$

**2.** Write $\dfrac{x^3 + 2x^2 + 5x + 1}{x^2 + 4}$ in the form $Ax + B + \dfrac{Cx + D}{x^2 + 4}$.

Compare coefficients in $(Ax + B)(x^2 + 4) + Cx + D$:
- $x^3$: $A = 1$. $x^2$: $B = 2$.
- $x$: $4A + C = 5$, so $C = 1$.
- Number: $4B + D = 1$, so $D = -7$.

$$x + 2 + \frac{x - 7}{x^2 + 4}$$

Sources: Pearson IAL Mathematics specification Issue 3, P3 point 1.1. Mark schemes and examiner reports WMA13 October 2022 Q1, January 2023 Q4, January 2025 Q4, June 2025 Q4.

## Functions, composites and inverses [1.2]

### Definitions
- **Function**: a rule that gives **one** output for each input in its domain.
- **Domain**: the set of inputs, $x$. **Range**: the set of outputs, $f(x)$.
- **One-one**: each output comes from one input. **Many-one**: some output comes from two or more.
- A function has an inverse only if it is **one-one**.

### Finding a range
Sketch the graph over the **domain given**. Check the ends, turning points and asymptotes. Write the answer with $f(x)$ or $y$, never $x$.

| Function | Range |
|---|---|
| $e^x + 2$ | $f(x) > 2$ |
| $(x-3)^2 - 5$ | $f(x) \geq -5$ |
| $\ln x$, $x > 0$ | all real numbers |

### Composite functions
$fg(x)$ means **do g first**, then f: put $g(x)$ in place of $x$ in $f$. In general $fg \neq gf$. $f^2(x)$ means $ff(x)$.

### Inverse functions
1. Write $y = f(x)$.
2. Make $x$ the subject.
3. Swap: write $f^{-1}(x) = \ldots$ in terms of $x$.
4. State the **domain**. It is the **range of f**.

- The range of $f^{-1}$ is the domain of f.
- The graph of $y = f^{-1}(x)$ is a **reflection** of $y = f(x)$ in $y = x$.
- $ff^{-1}(x) = x$.
- To solve $f(x) = f^{-1}(x)$ for an increasing function, solve $f(x) = x$.

### Common mistakes
- Leaving out the **domain** of $f^{-1}$. A function is a rule **and** a domain. Reports mention this often.
- The domain written as $f^{-1}(x) > \ldots$. Use $x$.
- $>$ in place of $\geq$ at an end that is included.
- Doing $f$ first in $fg$.
- Reading $f^{-1}(x)$ as $\dfrac{1}{f(x)}$.
- Giving one end of a range that has two.

### Worked example
$f(x) = \dfrac{3x + 1}{x - 2}$, $x > 2$.

**Range**: $f(x) = 3 + \dfrac{7}{x - 2}$. The fraction is positive for $x > 2$, so $f(x) > 3$.

**Inverse**: $y(x - 2) = 3x + 1$, so $x(y - 3) = 2y + 1$.

$$f^{-1}(x) = \frac{2x + 1}{x - 3}, \quad x > 3$$

**Check**: $f(3) = 10$ and $f^{-1}(10) = \dfrac{21}{7} = 3$.

Sources: Pearson IAL Mathematics specification Issue 3, P3 point 1.2. Mark schemes and examiner reports WMA13 January 2022 Q6, June 2023 Q4, January 2024 Q4, June 2024 Q5, October 2024 Q6, January 2025 Q6, June 2025 Q1, October 2025 Q1.

## The modulus function [1.3]

### Definition
$|x|$ is the size of $x$ without its sign: $|x| = x$ if $x \geq 0$, and $|x| = -x$ if $x < 0$.

### Graphs

| Graph | How to draw it from $y = f(x)$ |
|---|---|
| $y = \lvert f(x) \rvert$ | reflect the parts **below** the x-axis in the x-axis |
| $y = f(\lvert x \rvert)$ | keep the part with $x \geq 0$; reflect it in the **y-axis** |

$y = |ax + b|$ is a **V** with its vertex at $\left(-\dfrac ba, 0\right)$ and gradients $\pm a$. $y = |ax + b| + c$ moves the vertex up by $c$.

### Method: solve an equation
1. **Sketch both graphs**. Count the crossings and see which branch each is on.
2. **Right branch**: take the bracket as it is.
3. **Left branch**: change the sign of the **whole** bracket.
4. Solve each one.
5. **Reject** any answer that isn't on its branch, or that makes the modulus equal a negative number.

### Method: solve an inequality
1. Find the critical values as above.
2. Use the sketch to see where one graph is above the other.
3. Write "$x < a$ **or** $x > b$" for two outside parts, or "$a < x < b$" for one inside part.

### Lines that cross a V
For $y = kx + c$ to cross a V twice, compare its gradient with the V's two gradients and with the line through the **vertex**.

### Common mistakes
- Giving two answers when the sketch shows **one**. Always check.
- $-|3x - 5|$ written as $|-3x + 5|$. The minus sign is **outside**.
- Changing the sign of only the first term.
- Labels missing: give the vertex and the crossing of the y-axis.
- Mixing up $|f(x)|$ and $f(|x|)$.
- Not showing which branch you used in a "show that" question.

### Worked example
Solve $|2x - 1| > x + 5$.
- Right branch: $2x - 1 = x + 5$, so $x = 6$.
- Left branch: $-(2x - 1) = x + 5$, so $-3x = 4$ and $x = -\dfrac43$.

Both fit their branches. The V is above the line **outside** these values:

$$x < -\frac43 \quad \text{or} \quad x > 6$$

**Check** $x = 0$: $1 > 5$ is false, so the inside part is not included.

Sources: Pearson IAL Mathematics specification Issue 3, P3 point 1.3 (the example is the inequality named in the specification). Mark schemes and examiner reports WMA13 October 2021 Q2, January 2022 Q7, June 2023 Q6, October 2023 Q9, June 2024 Q1, October 2024 Q3, January 2025 Q7, June 2025 Q10, October 2025 Q8.

## Combining transformations [1.4]

### The four transformations

| Graph | What happens to $(x, y)$ |
|---|---|
| $y = f(x) + a$ | moves **up** $a$: $(x,\ y + a)$ |
| $y = f(x + a)$ | moves **left** $a$: $(x - a,\ y)$ |
| $y = af(x)$ | vertical stretch, scale factor $a$: $(x,\ ay)$ |
| $y = f(ax)$ | horizontal stretch, scale factor $\frac1a$: $\left(\frac xa,\ y\right)$ |

- $y = -f(x)$ reflects in the **x-axis**.
- $y = f(-x)$ reflects in the **y-axis**.

**Inside** the bracket changes $x$, and does the opposite of what it looks like. **Outside** changes $y$, just as it looks.

### Method
1. Deal with $x$ and $y$ separately.
2. For $y$: **multiply first**, then add. $y = 2f(x) + 3$ sends $y$ to $2y + 3$.
3. Transform every important point: turning points, crossings **and the origin**.
4. Transform the asymptotes too.
5. Sketch, and label the new coordinates.

A graph of $y = f(ax + b)$ is not required.

### With modulus
$y = |f(x)|$ sends $(x, y)$ to $(x, |y|)$. Do any change inside the modulus first.

### Trigonometric graphs

| Graph | Range | Period |
|---|---|---|
| $y = 3 + \sin 2x$ | $2 \leq y \leq 4$ | $\pi$ |
| $y = -\cos\left(x + \frac\pi4\right)$ | $-1 \leq y \leq 1$ | $2\pi$ |

### Common mistakes
- $f(2x)$ stretched by 2. The scale factor is $\dfrac12$.
- $f(x + 3)$ moved to the right.
- $2f(x) - 6$ done as $2(y - 6)$.
- Moving $x$ when the number is outside the bracket.
- Changing both signs for $f(-x)$. Only $x$ changes.
- "Squash" in a description. Say **stretch, scale factor $\frac12$, parallel to the x-axis**.

### Worked example
$P(6, -4)$ is a point on $y = f(x)$. Find its image on each curve.

| Curve | Image of P |
|---|---|
| $y = 2f(3x) + 8$ | $(2,\ 0)$ |
| $y = f(-x) + 1$ | $(-6,\ -3)$ |
| $y = \lvert f(x + 2) \rvert$ | $(4,\ 4)$ |

First row: $x = 6 \div 3 = 2$ and $y = 2 \times (-4) + 8 = 0$.

Sources: Pearson IAL Mathematics specification Issue 3, P3 point 1.4. Mark schemes and examiner reports WMA13 January 2020 Q9, January 2021 Q2, January 2024 Q1, January 2025 Q6.

## Sec, cosec, cot and inverse trig functions [2.1, 2.2]

### Definitions to learn

$$\sec\theta = \frac{1}{\cos\theta} \qquad \cosec\theta = \frac{1}{\sin\theta}$$

$$\cot\theta = \frac{1}{\tan\theta} = \frac{\cos\theta}{\sin\theta}$$

Third letter: se**c** goes with cos, co**s**ec with sin, co**t** with tan.

### Identities to learn (not in the booklet)

$$\sec^2\theta \equiv 1 + \tan^2\theta$$

$$\cosec^2\theta \equiv 1 + \cot^2\theta$$

Forgot one? Divide $\sin^2\theta + \cos^2\theta \equiv 1$ by $\cos^2\theta$ or $\sin^2\theta$.

### Graphs

| Graph | Asymptotes | Range |
|---|---|---|
| $\sec x$ | where $\cos x = 0$: $90°, 270°$ | $y \leq -1$ or $y \geq 1$ |
| $\cosec x$ | where $\sin x = 0$: $0°, 180°$ | $y \leq -1$ or $y \geq 1$ |
| $\cot x$ | where $\sin x = 0$: $0°, 180°$ | all real numbers |

### Inverse functions

| Function | Domain | Range |
|---|---|---|
| $\arcsin x$ | $-1 \leq x \leq 1$ | $-\frac\pi2 \leq y \leq \frac\pi2$ |
| $\arccos x$ | $-1 \leq x \leq 1$ | $0 \leq y \leq \pi$ |
| $\arctan x$ | all real numbers | $-\frac\pi2 < y < \frac\pi2$ |

Each graph is a reflection in $y = x$.

### Method: solve an equation
1. If you see $\sec^2$ and $\tan$, or $\cosec^2$ and $\cot$, use an identity to get **one** function.
2. Solve the quadratic. Show the factors or the formula.
3. Change to sin, cos or tan with the **reciprocal**.
4. Reject values with no solution, such as $\sec\theta = \frac12$.
5. Find **every** angle in the interval.

### Method: prove an identity
Start with one side. Change to sin and cos if nothing else is clear. Show every step.

### Common mistakes
- $\tan^2\theta = \sec^2\theta + 1$. The sign is wrong.
- $\sin^{-1}x$ read as $\cosec x$. $\sin^{-1}x$ is **arcsin**.
- Dividing by $\sin\theta$ and losing solutions. **Factorise**.
- Missing the second angle.
- Changing the letter from $\theta$ to $x$ in a proof.
- Rounding too early.

### Worked example
Solve $2\sec^2\theta = 5 + \tan\theta$ for $0 \leq \theta < 180°$, to 1 decimal place.

$$2(1 + \tan^2\theta) = 5 + \tan\theta$$

$$2\tan^2\theta - \tan\theta - 3 = 0$$

$$(2\tan\theta - 3)(\tan\theta + 1) = 0$$

- $\tan\theta = 1.5$: $\theta = 56.3°$
- $\tan\theta = -1$: $\theta = 135°$

Sources: Pearson IAL Mathematics specification Issue 3, P3 points 2.1 and 2.2 and the list of formulae to learn. Mark schemes and examiner reports WMA13 October 2021 Q8, January 2022 Q2 and Q9, June 2022 Q7, January 2023 Q5, October 2023 Q8, October 2024 Q1, June 2025 Q8, October 2025 Q9.

## Addition formulae, double angles and R form [2.3]

### Given in the booklet
$\sin(A \pm B)$, $\cos(A \pm B)$ and $\tan(A \pm B)$. In the cos formula, the sign **changes**.

### Double angles: learn these

$$\sin 2A \equiv 2\sin A\cos A$$

$$\cos 2A \equiv \cos^2 A - \sin^2 A$$

$$\cos 2A \equiv 2\cos^2 A - 1 \equiv 1 - 2\sin^2 A$$

$$\tan 2A \equiv \frac{2\tan A}{1 - \tan^2 A}$$

They work for any angle and its half: $\sin 6x \equiv 2\sin 3x\cos 3x$.

**Rearranged**, for integration:

$$\sin^2 A \equiv \tfrac12(1 - \cos 2A)$$

$$\cos^2 A \equiv \tfrac12(1 + \cos 2A)$$

### R form
To write $a\cos\theta + b\sin\theta$ as $R\cos(\theta - \alpha)$:
1. Expand: $R\cos\theta\cos\alpha + R\sin\theta\sin\alpha$.
2. Compare: $R\cos\alpha = a$ and $R\sin\alpha = b$.
3. $R = \sqrt{a^2 + b^2}$ and $\tan\alpha = \dfrac ba$.

The question tells you which form to use. For $R\sin(\theta \pm \alpha)$, compare again: do not assume $\tan\alpha = \frac ba$.

### Using R form
- **Maximum** is $R$, when $\cos(\ldots) = 1$. **Minimum** is $-R$, when $\cos(\ldots) = -1$.
- $\dfrac{1}{\ldots}$ is smallest when its positive bottom line is **largest**.
- **Solve**: write $\cos(\theta - \alpha) = \dfrac cR$. Change the **interval** to match the bracket. Find all values, then add $\alpha$.

### Common mistakes
- Giving $R$ as a decimal when "exact" is asked.
- Degrees when the question uses **radians**.
- The second angle found after adding $\alpha$, not before.
- $\sin 2x = 2\sin x$.
- For $f(3x)$, forgetting to divide the whole bracket by 3.
- In "hence" questions, starting again.

### Worked example
Write $5\cos\theta + 12\sin\theta$ as $R\cos(\theta - \alpha)$. Then solve $5\cos\theta + 12\sin\theta = 6$ for $0 \leq \theta < 360°$.
- $R = \sqrt{25 + 144} = 13$. $\tan\alpha = \frac{12}{5}$, so $\alpha = 67.38°$.
- $\cos(\theta - 67.38°) = \frac{6}{13}$, with $-67.38° \leq \theta - 67.38° < 292.62°$
- $\theta - 67.38° = 62.51°$ or $-62.51°$
- $\theta = 129.9°$ or $4.9°$

**Maximum** value 13, at $\theta = 67.4°$.

Sources: Pearson IAL Mathematics specification Issue 3, P3 point 2.3 and the list of formulae to learn; Mathematical Formulae and Statistical Tables Issue 2, P3. Mark schemes and examiner reports WMA13 June 2023 Q5 and Q9, October 2023 Q3, January 2024 Q9, June 2024 Q4 and Q9, October 2024 Q5, January 2025 Q8, June 2025 Q2 and Q9, October 2025 Q4 and Q9.

## Exponential and natural log functions [3.1, 3.2]

### Must know
- $e \approx 2.718$. The gradient of $y = e^x$ at any point equals $e^x$.
- $\ln x$ is the **inverse** of $e^x$: $\ln e^x = x$ and $e^{\ln x} = x$.
- $\ln 1 = 0$ and $\ln e = 1$.

### Graphs

| | $y = e^x$ | $y = \ln x$ |
|---|---|---|
| Domain | all real numbers | $x > 0$ |
| Range | $y > 0$ | all real numbers |
| Crosses | $(0, 1)$ | $(1, 0)$ |
| Asymptote | $y = 0$ | $x = 0$ |

They are reflections of each other in $y = x$.

**$y = e^{ax + b} + c$** has asymptote $y = c$. It crosses the y-axis at $e^b + c$. If $a < 0$ it is a **decay** curve.

### Log laws

$$\ln a + \ln b = \ln ab$$

$$\ln a - \ln b = \ln\frac ab$$

$$k\ln a = \ln a^k$$

Given in the booklet: $e^{x\ln a} = a^x$.

### Method: solve $e^{ax+b} = p$
Take ln of both sides: $ax + b = \ln p$. Then rearrange.

### Method: solve $\ln(ax + b) = q$
Take e of both sides: $ax + b = e^q$. Then rearrange.

### Method: hidden quadratic
$e^{2x}$ is $(e^x)^2$. Let $u = e^x$, solve the quadratic, then **reject** $u \leq 0$ because $e^x > 0$. If there is an $e^{-x}$ term, multiply by $e^x$ first.

### Common mistakes
- $\ln(a + b) = \ln a + \ln b$. There is no such law.
- $\ln(3e^{2x}) = 6x$. It is $\ln 3 + 2x$.
- A decimal when the question says **exact**.
- Not multiplying **every** term by $e^x$.
- Keeping an $x$ that makes the inside of a log negative.
- Forgetting the asymptote's **equation** on a sketch.

### Worked examples
**1.** Solve $e^{2x} - 5e^x + 6 = 0$.
$(e^x - 2)(e^x - 3) = 0$, so $x = \ln 2$ or $x = \ln 3$.

**2.** Solve $\ln(3x + 1) = 2$.
$3x + 1 = e^2$, so $x = \dfrac{e^2 - 1}{3} \approx 2.13$.

**3.** Solve $\ln(x + 2) + \ln x = \ln 8$.
$x(x + 2) = 8$, so $(x + 4)(x - 2) = 0$. Since $x > 0$, $x = 2$.

Sources: Pearson IAL Mathematics specification Issue 3, P3 points 3.1 and 3.2; Mathematical Formulae and Statistical Tables Issue 2, P3. Mark schemes and examiner reports WMA13 October 2021 Q3, January 2025 Q5 and Q9, June 2025 Q6, October 2025 Q1 and Q6.

## Straight-line log graphs [3.3]

### Two models

| | $y = ax^n$ | $y = kb^x$ |
|---|---|---|
| Take logs | $\log y = \log a + n\log x$ | $\log y = \log k + x\log b$ |
| Plot | $\log y$ against $\log x$ | $\log y$ against $x$ |
| Gradient | $n$ | $\log b$ |
| Intercept | $\log a$ | $\log k$ |

Compare each with $Y = mX + c$. Look at the **horizontal axis** to see which model it is.

### Method: from the graph to the model
1. Find the gradient $m$ and intercept $c$ from two points on the line.
2. Write the line with **logs** in it: $\log_{10} y = mx + c$.
3. Take powers of 10 of both sides.
4. Split with index laws: $10^{mx + c} = 10^c \times (10^m)^x$.
5. Write the model with its numbers and the right letters.

If the logs are ln, use $e$ in place of 10.

### Method: from the model to the graph
Show the working: take logs of both sides, use $\log(ab) = \log a + \log b$, then $\log b^x = x\log b$.

### Interpreting the constants
- $k$ is the value of $y$ when $x = 0$: the **initial** value.
- $b$ is what $y$ is **multiplied by** each time $x$ goes up by 1. $b = 1.12$ means a **12% rise** each time. $b = 0.9$ means a 10% fall.
- $a$ is the value of $y$ when $x = 1$.

### Rate of change
$$\frac{d}{dt}(kb^t) = kb^t\ln b$$

### Common mistakes
- Writing $10^{c + mt}$ as $10^c + 10^{mt}$. It is a **product**.
- Forgetting the logs: $y = mx + c$ in place of $\log y = mx + c$.
- Using $a$ where you need $\log a$.
- Using $x$ and $y$ when the question uses $t$ and $V$.
- Differentiating $kb^t$ to $ktb^{t-1}$.
- A decimal for $n$ when a fraction is asked for.

### Worked example
The graph of $\log_{10} N$ against $t$ is a line through $(0, 3)$ and $(4, 3.6)$. Find $N$ in the form $kb^t$.
- Gradient $= \dfrac{3.6 - 3}{4} = 0.15$, so $\log_{10} N = 0.15t + 3$
- $k = 10^3 = 1000$ and $b = 10^{0.15} = 1.41$

$$N = 1000 \times 1.41^t$$

$N$ starts at 1000 and rises by 41% for each unit of time.

Sources: Pearson IAL Mathematics specification Issue 3, P3 point 3.3. Mark schemes and examiner reports WMA13 October 2020 Q2, June 2021 Q5, October 2021 Q7, January 2022 Q8, June 2022 Q4, January 2023 Q3, June 2023 Q2, January 2024 Q3, June 2024 Q3, October 2024 Q4, January 2025 Q2, June 2025 Q3, October 2025 Q3.

## Differentiation: standard results and rules [4.1, 4.2]

### Standard results

| $f(x)$ | $f'(x)$ | In the booklet? |
|---|---|---|
| $e^{kx}$ | $ke^{kx}$ | no, **learn** |
| $\ln kx$ | $\dfrac1x$ | no, **learn** |
| $\sin kx$ | $k\cos kx$ | no, **learn** |
| $\cos kx$ | $-k\sin kx$ | no, **learn** |
| $a^x$ | $a^x\ln a$ | no, **learn** |
| $\tan kx$ | $k\sec^2 kx$ | yes |
| $\sec x$ | $\sec x\tan x$ | yes |
| $\cosec x$ | $-\cosec x\cot x$ | yes |
| $\cot x$ | $-\cosec^2 x$ | yes |

Angles must be in **radians**.

### Rules
**Product** (learn):
$$(uv)' = u'v + uv'$$

**Quotient** (given):
$$\left(\frac uv\right)' = \frac{u'v - uv'}{v^2}$$

**Chain** (learn): differentiate the outside, then multiply by the derivative of the inside.

| $y$ | $\dfrac{dy}{dx}$ |
|---|---|
| $[f(x)]^n$ | $n[f(x)]^{n-1}f'(x)$ |
| $e^{f(x)}$ | $f'(x)e^{f(x)}$ |
| $\ln f(x)$ | $\dfrac{f'(x)}{f(x)}$ |

### Method: stationary points
1. Differentiate.
2. Take out common factors, such as $e^{2x}$.
3. Set to 0. Say $e^{2x} \neq 0$, so the other factor is 0.
4. Find $y$ as well if asked for a **point**.

**Increasing**: solve $\dfrac{dy}{dx} > 0$. **Tangent**: use $y - y_1 = m(x - x_1)$.

### Common mistakes
- Multiplying $u' \times v'$ for a product.
- Quotient rule with the top the wrong way round, or $v$ not squared.
- $\ln 5x$ to $\dfrac{1}{5x}$. It is $\dfrac1x$.
- Losing the inside derivative: $\cos x^2$ gives $-2x\sin x^2$.
- $\tan^2 2x$ is $(\tan 2x)^2$. It needs the chain rule **twice**.
- Dividing by $x$ and losing the solution $x = 0$.
- Decimals when the answer must be exact.

### Worked examples
**1.** $y = \tan^2 2x$

$$\frac{dy}{dx} = 2\tan 2x \times 2\sec^2 2x$$

$$= 4\tan 2x\sec^2 2x$$

**2.** Find the stationary point of $y = xe^{-2x}$.

$$\frac{dy}{dx} = e^{-2x} - 2xe^{-2x} = e^{-2x}(1 - 2x)$$

$e^{-2x} \neq 0$, so $x = \dfrac12$ and $y = \dfrac{1}{2e}$.

Sources: Pearson IAL Mathematics specification Issue 3, P3 points 4.1 and 4.2 and the list of formulae to learn; Mathematical Formulae and Statistical Tables Issue 2, P3. Mark schemes and examiner reports WMA13 June 2022 Q1 and Q6, October 2022 Q3 and Q6, June 2023 Q8 and Q10, October 2023 Q5 and Q7, January 2024 Q6, October 2024 Q7, January 2025 Q3 and Q9, June 2025 Q4, October 2025 Q7.

## Using dx/dy [4.3]

### Must know (learn it)

$$\frac{dy}{dx} = \frac{1}{\dfrac{dx}{dy}}$$

Use it when the curve is given as **$x$ in terms of $y$**, such as $x = \sin 3y$.

### Method
1. Differentiate $x$ with respect to $y$. Call it $\dfrac{dx}{dy}$.
2. Turn the **whole** thing upside down.
3. If the answer must be in terms of $x$, use an identity to replace $y$.

### Getting an answer in $x$

| Curve | Identity to use |
|---|---|
| $x = \sin ky$ or $x = \cos ky$ | $\sin^2 + \cos^2 \equiv 1$ |
| $x = \tan ky$ | $\sec^2 \equiv 1 + \tan^2$ |
| $x = \sec ky$ | $\tan^2 \equiv \sec^2 - 1$ |

Check the **sign** of the square root with the range of $y$ given.

### Tangents and normals
- Find the gradient at the point using the **$y$ coordinate**.
- The gradient of the normal is $-\dfrac{dx}{dy}$ at that point.
- A tangent parallel to the y-axis has $\dfrac{dx}{dy} = 0$.

### Common mistakes
- Turning each term upside down: $\dfrac{1}{4y + 5}$ is not $\dfrac{1}{4y} + \dfrac15$.
- Writing $\dfrac{dy}{dx}$ when you have found $\dfrac{dx}{dy}$.
- Rearranging to $y = \arcsin\ldots$ when the question says "hence". That gains nothing.
- Putting the $x$ coordinate into an expression in $y$.
- Working in degrees. Calculus needs **radians**.
- $\sin^2 4y = \frac14$ needs a square root first, then arcsin. Keep $\pm$ if the range allows it.

### Worked example
$x = \sin 3y$, $-\dfrac\pi6 < y < \dfrac\pi6$. Find $\dfrac{dy}{dx}$ in terms of $x$.

$$\frac{dx}{dy} = 3\cos 3y$$

$$\frac{dy}{dx} = \frac{1}{3\cos 3y}$$

$\cos^2 3y = 1 - \sin^2 3y = 1 - x^2$. In this range $\cos 3y > 0$, so take the positive root:

$$\frac{dy}{dx} = \frac{1}{3\sqrt{1 - x^2}}$$

Sources: Pearson IAL Mathematics specification Issue 3, P3 point 4.3 (the curve is the example named in the specification). Mark schemes and examiner reports WMA13 January 2021 Q10, June 2021 Q7, October 2022 Q4, January 2023 Q7, October 2023 Q10, October 2024 Q2, January 2025 Q10, June 2025 Q9.

## Exponential growth and decay [4.4]

### The models

| Model | What it does |
|---|---|
| $N = Ae^{kt}$ | growth with no limit |
| $N = Ae^{-kt}$ | decay towards 0 |
| $\theta = c + Ae^{-kt}$ | falls from $c + A$ towards $c$ |
| $N = \dfrac{ae^{kt}}{b + e^{kt}}$ | grows towards a limit of $a$ |

$k$ and $A$ are positive here.

### Words to translate
- **Initial**: $t = 0$, and $e^0 = 1$.
- **Rate of increase**: $\dfrac{dN}{dt}$. **Rate of decrease**: $-\dfrac{dN}{dt}$, a positive number.
- **In the long term**: let $t$ be very large. $e^{-kt}$ goes to 0.
- **Limiting value**: the value the model gets close to but never reaches.

### Method: find the constants
1. Put in $t = 0$ to find $A$.
2. Put in the second pair of values.
3. Isolate the exponential, then take ln.
4. Give $k$ exactly, such as $\dfrac15\ln 2$, if asked.

### Rates

$$\frac{d}{dt}(Ae^{kt}) = kAe^{kt}$$

$$\frac{d}{dt}(a^t) = a^t\ln a$$

**Useful**: if $\theta = c + Ae^{-kt}$, then $\dfrac{d\theta}{dt} = -k(\theta - c)$.

For the fourth model use the quotient rule. Or divide top and bottom by $e^{kt}$ first.

### Judging a model
Compare its value with the data. Ask whether its long-term value makes sense. Say what would improve it, such as an upper limit on a population.

### Common mistakes
- $e^0 = 0$. It is **1**.
- Ignoring a minus sign so that the log exists.
- Answering with $t$ when the question asks for $N$.
- Units left out, or the number of people or animals not a whole number.
- Hours and minutes not converted: 2.19 hours is not 2 hours 19 minutes.
- Taking ln term by term: $\ln(21 + 54e^{-kt})$ does not split.

### Worked example
$\theta = 20 + Ae^{-kt}$. $\theta = 80$ at $t = 0$, and $\theta = 50$ at $t = 10$.
- $80 = 20 + A$, so $A = 60$
- $50 = 20 + 60e^{-10k}$, so $e^{-10k} = \frac12$ and $k = \frac{1}{10}\ln 2$
- At $t = 10$: $\dfrac{d\theta}{dt} = -60ke^{-10k} = -30k = -2.08$

The temperature is falling at 2.08 °C per minute, if $t$ is in minutes. In the long term it approaches 20 °C.

Sources: Pearson IAL Mathematics specification Issue 3, P3 point 4.4. Mark schemes and examiner reports WMA13 January 2020 Q1, January 2021 Q5, June 2021 Q8, October 2021 Q3, January 2022 Q4, January 2023 Q10, June 2023 Q7, October 2023 Q4 and Q6, January 2024 Q5, January 2025 Q5, June 2025 Q6, October 2025 Q5.

## Integration [5.1, 5.2]

### Standard results ($+\,c$ each time)

| $f(x)$ | $\int f(x)\,dx$ | In the booklet? |
|---|---|---|
| $e^{kx}$ | $\dfrac1k e^{kx}$ | no, **learn** |
| $\dfrac1x$ | $\ln\lvert x \rvert$ | no, **learn** |
| $\sin kx$ | $-\dfrac1k\cos kx$ | no, **learn** |
| $\cos kx$ | $\dfrac1k\sin kx$ | no, **learn** |
| $a^x$ | $\dfrac{a^x}{\ln a}$ | no, **learn** |
| $\sec^2 kx$ | $\dfrac1k\tan kx$ | yes |
| $\tan x$ | $\ln\lvert\sec x\rvert$ | yes |
| $\cot x$ | $\ln\lvert\sin x\rvert$ | yes |

### Integration by recognition: learn both

$$\int \frac{f'(x)}{f(x)}\,dx = \ln|f(x)| + c$$

$$\int f'(x)[f(x)]^n\,dx = \frac{[f(x)]^{n+1}}{n+1} + c$$

**Method**: guess the form, differentiate your guess, then fix the **number** in front. You may only change a constant, never a term in $x$.

$$\int (ax+b)^n\,dx = \frac{(ax+b)^{n+1}}{a(n+1)} + c$$

### Use an identity first

| Integral of | Write as |
|---|---|
| $\sin^2 x$ | $\frac12(1 - \cos 2x)$ |
| $\cos^2 3x$ | $\frac12(1 + \cos 6x)$ |
| $\tan^2 x$ | $\sec^2 x - 1$ |
| $\sin x\cos x$ | $\frac12\sin 2x$ |

### Improper fractions
**Divide first**, then integrate each part.

### Common mistakes
- $\sin^2 x$ to $\frac13\sin^3 x$. Use an identity.
- Multiplying by $k$ in place of dividing.
- Differentiating when you should integrate.
- $\dfrac{1}{(2x+1)^2}$ to a log. Only power $-1$ gives ln.
- No $+\,c$.
- $\ln a - \ln b$ written as $\dfrac{\ln a}{\ln b}$. It is $\ln\dfrac ab$.
- No substitution of limits shown.

### Worked examples
**1.** $\displaystyle\int \frac{6x}{x^2 + 5}\,dx = 3\ln(x^2 + 5) + c$, because the top is 3 times $2x$.

**2.** $\displaystyle\int x(x^2 - 4)^3\,dx = \frac{(x^2 - 4)^4}{8} + c$

**3.**
$$\int_0^{\pi/4} \sin^2 x\,dx = \left[\frac x2 - \frac{\sin 2x}{4}\right]_0^{\pi/4}$$
$$= \frac\pi8 - \frac14$$

Sources: Pearson IAL Mathematics specification Issue 3, P3 points 5.1 and 5.2 and the list of formulae to learn; Mathematical Formulae and Statistical Tables Issue 2, P3. Mark schemes and examiner reports WMA13 October 2020 Q5, June 2021 Q3, October 2021 Q5 and Q10, January 2022 Q3, June 2022 Q3, June 2023 Q3, January 2024 Q7, June 2024 Q2 and Q6, October 2024 Q9, January 2025 Q4, June 2025 Q5, October 2025 Q6.

## Numerical methods: roots and iteration [6.1, 6.2]

### Showing there is a root
Show that $f(x) = 0$ has a root in $[a, b]$:
1. Work out $f(a)$ and $f(b)$. Write both **values**.
2. Write this conclusion, with all three parts:

"There is a **change of sign** and $f(x)$ is **continuous** on $[a, b]$, **so there is a root** in the interval."

The equation must be in the form $f(x) = 0$ first.

### When a sign change can mislead
- A curve can have an **asymptote** in the interval: the sign changes but there is no root.
- An even number of roots in the interval gives **no** sign change.

### Iteration
1. **Rearrange** $f(x) = 0$ to $x = g(x)$. In "show that" questions, write every step.
2. Put $x_1$ into $x_{n+1} = g(x_n)$. **Show the substitution** once.
3. Use the ANS button to repeat.
4. Give each value to the accuracy asked.
5. For the root, carry on until the answer stops changing to that many decimal places.

### Proving a root to 4 decimal places
To show $\alpha = 1.2345$ to 4 decimal places:
1. Use the interval **[1.23445, 1.23455]**.
2. Choose a suitable $f(x)$ and **state it**.
3. Work out $f$ at both ends.
4. Give the full conclusion: change of sign, continuous, so $\alpha = 1.2345$ to 4 decimal places.

More iterations do not prove it.

### Common mistakes
- "Change of sign, so $f(x)$ is continuous." Continuity is a **condition**, not the result.
- "The interval is continuous." The **function** is.
- No conclusion, or no value for one end.
- Calculator in degrees with a trig function. Use **radians**.
- Rounding $x_2$ before finding $x_3$.
- Using $x_3$ as the root. Carry on.
- Giving 1.181 when 4 decimal places are asked: write 1.1810.

### Worked example
$f(x) = x^3 - 3x - 5$. Show that there is a root $\alpha$ in $[2, 3]$. Find it to 3 decimal places with $x_{n+1} = \sqrt[3]{3x_n + 5}$, $x_1 = 2$.
- $f(2) = -3$ and $f(3) = 13$. Change of sign, and $f(x)$ is continuous, so there is a root in $[2, 3]$.
- $x_2 = \sqrt[3]{11} = 2.22398$
- $x_3 = 2.26837$, $x_4 = 2.27697$
- The values settle at $\alpha = 2.279$

Sources: Pearson IAL Mathematics specification Issue 3, P3 points 6.1 and 6.2. Mark schemes and examiner reports WMA13 January 2020 Q7, October 2020 Q6, June 2021 Q1, October 2021 Q9, January 2022 Q5, June 2022 Q8, October 2022 Q5, January 2023 Q9, June 2023 Q1, October 2023 Q1, January 2024 Q2, June 2024 Q8, October 2024 Q8, January 2025 Q1, June 2025 Q7, October 2025 Q2.
