## Binomial and Poisson distributions [1.1, 1.2]

### In the booklet

| | Binomial $B(n, p)$ | Poisson $Po(\lambda)$ |
|---|---|---|
| $P(X = x)$ | $\dbinom nx p^x(1-p)^{n-x}$ | $e^{-\lambda}\dfrac{\lambda^x}{x!}$ |
| Mean | $np$ | $\lambda$ |
| Variance | $np(1 - p)$ | $\lambda$ |

The tables give $P(X \leq x)$.

### When can you use them?
**Binomial**: a fixed number of trials, two outcomes, the same probability each time, **independent** trials.

**Poisson**: events happen
- **singly**
- **independently** (or randomly)
- at a **constant average rate**

Write the condition **in context**: "Customers enter the shop independently."

**Check from data**: if the mean and the variance are **close**, a Poisson model may fit.

### Change the interval
The rate scales with the interval. 3 per hour is $Po(3)$ for 1 hour and $Po(1.5)$ for 30 minutes.

### Method: use the tables

| You want | Use |
|---|---|
| $P(X < 5)$ | $P(X \leq 4)$ |
| $P(X \geq 5)$ | $1 - P(X \leq 4)$ |
| $P(X > 5)$ | $1 - P(X \leq 5)$ |
| $P(2 < X \leq 7)$ | $P(X \leq 7) - P(X \leq 2)$ |
| $P(X = 5)$ | the formula |

### Common mistakes
- $1 - P(X \leq 5)$ used for "at least 5".
- $\lambda$ not changed for the new time or area.
- A condition with no context. It gets no mark.
- Missing the **second** distribution. "4 of the 6 days" needs a binomial with your answer as $p$.
- The standard deviation given as the variance.

### Worked example
Calls arrive at a mean rate of 3 per hour, $X \sim Po(3)$.

**(a) Exactly 2 calls in an hour**
- $e^{-3} \times \dfrac{3^2}{2!} = 0.224$

**(b) No calls in 20 minutes**
- $\lambda = 1$: $\; e^{-1} = 0.3679$

**(c) No calls in exactly 2 of 5 separate 20-minute periods**
- $Y \sim B(5, 0.3679)$
- $\dbinom52(0.3679)^2(0.6321)^3 = 0.342$

**(d) Least whole number of minutes $m$ so that $P(\text{no calls}) < 0.05$**
- $\lambda = \dfrac{m}{20}$: $\; e^{-\frac{m}{20}} < 0.05$
- $m > -20\ln0.05 = 59.9$, so $m = 60$

Sources: Pearson IAL Mathematics specification Issue 3, S2 points 1.1 and 1.2, and the IAL formulae booklet. The binomial conditions are the standard textbook list. Mark schemes and examiner reports WST02 January 2019 Q1 and Q2, October 2021 Q4, January 2022 Q3, June 2022 Q1, October 2022 Q1, January 2023 Q1, June 2023 Q7, October 2023 Q1, January 2024 Q1, June 2024 Q1, October 2024 Q2, June 2025 Q2, October 2025 Q2.

## Poisson and normal approximations [1.3, 3.2]

### Which one?

| From | To | When | Continuity correction? |
|---|---|---|---|
| $B(n, p)$ | $Po(np)$ | $n$ **large** and $p$ **small** | **No** |
| $B(n, p)$ | $N(np, np(1-p))$ | $n$ **large** and $p$ **close to 0.5** | **Yes** |
| $Po(\lambda)$ | $N(\lambda, \lambda)$ | $\lambda$ **large** | **Yes** |

If $p$ is close to 1, count the **failures**. Then use the first row.

### Continuity correction
The normal is **continuous**. Whole number 5 becomes 4.5 to 5.5.

| Whole numbers | Normal |
|---|---|
| $P(X \leq 5)$ | $P(Y < 5.5)$ |
| $P(X < 5)$ | $P(Y < 4.5)$ |
| $P(X \geq 5)$ | $P(Y > 4.5)$ |
| $P(X > 5)$ | $P(Y > 5.5)$ |
| $P(X = 5)$ | $P(4.5 < Y < 5.5)$ |

**Tip**: write the first whole number that counts. Go 0.5 outwards from it.

### Method: normal approximation
1. Write the distribution, with the **variance**.
2. Apply the continuity correction.
3. Standardise: $z = \dfrac{x - \mu}{\sigma}$. Use the **standard deviation**.
4. Use the tables.

**Working backwards** to find $n$ or $p$: write $z$ from the tables, form an equation in $\sqrt n$ or $\sqrt p$, and solve the quadratic. **Check** which root fits.

### Common mistakes
- 180 used in place of 179.5.
- The correction in the wrong direction.
- A correction used with a **Poisson** approximation.
- The variance used in $z$ in place of the standard deviation.
- $N(np, np)$ for a binomial.
- Reasons copied from the Poisson **model** ("events occur singly") when asked why the **approximation** works. Say "$n$ is large and $p$ is small".

### Worked example
**1.** $X \sim B(200, 0.02)$. Find $P(X \leq 2)$.
- $n$ is large, $p$ is small: $Po(4)$
- $P(X \leq 2) \approx 0.2381$

**2.** $X \sim B(100, 0.4)$. Find $P(X \geq 46)$.
- $\mu = 40$, $\sigma^2 = 100 \times 0.4 \times 0.6 = 24$
- $P(Y > 45.5) = P\left(Z > \dfrac{45.5 - 40}{\sqrt{24}}\right) = P(Z > 1.12)$
- $= 1 - 0.8686 = 0.1314$

**3.** $X \sim Po(36)$. Find $P(X < 30)$.
- $N(36, 36)$ and $P(Y < 29.5)$
- $P(Z < -1.08) = 1 - 0.8599 = 0.140$

Sources: Pearson IAL Mathematics specification Issue 3, S2 points 1.3 and 3.2. Mark schemes and examiner reports WST02 January 2019 Q6, January 2020 Q1, October 2020 Q3 and Q4, June 2021 Q6, October 2021 Q1, January 2022 Q1 and Q5, January 2023 Q5, June 2023 Q1 and Q4, October 2023 Q7, January 2024 Q1, October 2024 Q1, January 2025 Q6, June 2025 Q3, October 2025 Q5.

## Density and distribution functions [2.1, 2.2, 2.3]

### Continuous random variables
$X$ can take **any** value in an interval. So $P(X = a) = 0$, and $\leq$ and $<$ give the same answer.

### The two functions

| | Density $f(x)$ | Distribution $F(x)$ |
|---|---|---|
| Name | p.d.f. | c.d.f. |
| Gives | height of the curve | $P(X \leq x)$ |
| Probability | **area** under $f(x)$ | $P(a < X < b) = F(b) - F(a)$ |
| Rules | $f(x) \geq 0$, total area 1 | rises from 0 to 1, no jumps |

### Changing between them
Learn: $f(x) = \dfrac{dF(x)}{dx}$

**From $F$ to $f$**: differentiate each part. Write "0 otherwise".

**From $f$ to $F$**
1. Integrate from the **lower end** of the part to $x$. Use $t$ inside the integral.
2. For the second part, **add** $F$ at the end of the first part.
3. Write the full answer, with $F(x) = 0$ below and $F(x) = 1$ above.

### Finding a constant
- For $f$: total area $= 1$. Add the areas of **all** parts.
- For $F$: $F = 1$ at the top end. The parts must **meet** at each join.

### Sketch
Mark both ends and the heights. A straight-line part gives a triangle, rectangle or trapezium. Use the area formula to save time.

### Common mistakes
- $F(x)$ without the lines for 0 and 1.
- The constant forgotten in the second part of $F$.
- $f(x) = 1$ above the top end. It is **0**.
- The value put into the wrong part.
- Treating $X$ as whole numbers: $P(X > 3)$ is not $1 - F(2)$.
- No working for the integral when the question asks for algebra.

### Worked example
$f(x) = \begin{cases} \frac12x & 0 \leq x \leq 1 \\ \frac12 & 1 < x \leq k \\ 0 & \text{otherwise} \end{cases}$

**(a) Find $k$**
- Triangle: $\frac12 \times 1 \times \frac12 = \frac14$
- Rectangle: $\frac12(k - 1) = \frac34$, so $k = 2.5$

**(b) Find $F(x)$**
- $0 \leq x \leq 1$: $\displaystyle\int_0^x\tfrac12t\,dt = \tfrac14x^2$
- $1 < x \leq 2.5$: $\frac14 + \displaystyle\int_1^x\tfrac12\,dt = \tfrac12x - \tfrac14$

$$F(x) = \begin{cases} 0 & x < 0 \\ \frac14x^2 & 0 \leq x \leq 1 \\ \frac12x - \frac14 & 1 < x \leq 2.5 \\ 1 & x > 2.5 \end{cases}$$

**(c) Find $P(0.5 < X < 2)$**
- $F(2) - F(0.5) = 0.75 - 0.0625 = 0.6875$

Sources: Pearson IAL Mathematics specification Issue 3, S2 points 2.1 to 2.3, and the IAL formulae booklet. Mark schemes and examiner reports WST02 January 2019 Q3, January 2020 Q4, October 2020 Q1, January 2021 Q2, October 2021 Q3, June 2022 Q6, October 2022 Q5, June 2023 Q5, October 2023 Q6, January 2024 Q4, June 2024 Q2, October 2024 Q5, June 2025 Q5, October 2025 Q4.

## Mean and variance of a continuous variable [2.4]

### Formulae
**In the booklet**:

$$E(X) = \int x f(x)\,dx$$

$$\text{Var}(X) = \int x^2f(x)\,dx - \mu^2$$

$$E(g(X)) = \int g(x)f(x)\,dx$$

For example, $E(X^2) = \displaystyle\int x^2f(x)\,dx$.

### Rules from S1
- $E(aX + b) = aE(X) + b$
- $\text{Var}(aX + b) = a^2\text{Var}(X)$
- $E(X^2) = \text{Var}(X) + [E(X)]^2$

### Method
1. **Multiply** $f(x)$ by $x$ first. Expand it.
2. Integrate over **each** part. Add the results.
3. Show the limits going in.
4. For the variance, find $E(X^2)$ in the same way.
5. Subtract the mean **squared**.

**Symmetrical graph?** The mean is the line of symmetry. No integration is needed.

**Given $F(x)$?** Differentiate to get $f(x)$ first.

### Common mistakes
- $\displaystyle\int xF(x)\,dx$. Use the **density**.
- $\mu$ not squared.
- $\text{Var}(4X - 1)$ worked out as $4\text{Var}(X) - 1$.
- One part of a piecewise $f(x)$ left out.
- For $Y = X^2$: $E(Y) = E(X^2)$. It is **not** $[E(X)]^2$.
- $E(X)$ integrated for only one part when an unknown constant is in both.
- Answers from a calculator when the question says "use algebraic integration".

### Worked example
$f(x) = \dfrac38x^2$ for $0 \leq x \leq 2$, and 0 otherwise.

**(a) $E(X)$**
- $\displaystyle\int_0^2\tfrac38x^3\,dx = \left[\tfrac{3}{32}x^4\right]_0^2 = 1.5$

**(b) $\text{Var}(X)$**
- $E(X^2) = \displaystyle\int_0^2\tfrac38x^4\,dx = \left[\tfrac{3}{40}x^5\right]_0^2 = 2.4$
- $\text{Var}(X) = 2.4 - 1.5^2 = 0.15$

**(c) $E(4X - 1)$ and $\text{Var}(4X - 1)$**
- $4 \times 1.5 - 1 = 5$
- $16 \times 0.15 = 2.4$

**(d) $P(X < \mu)$**
- $\displaystyle\int_0^{1.5}\tfrac38x^2\,dx = \left[\tfrac18x^3\right]_0^{1.5} = 0.422$

Sources: Pearson IAL Mathematics specification Issue 3, S2 point 2.4, and the IAL formulae booklet. The rules for $aX + b$ come from S1. Mark schemes and examiner reports WST02 January 2020 Q6, October 2020 Q5, January 2021 Q2 and Q4, October 2021 Q6, January 2022 Q7, January 2023 Q4 and Q6, June 2023 Q5, January 2024 Q4, June 2024 Q6, January 2025 Q4, June 2025 Q5.

## Mode, median and quartiles [2.5]

### What to solve

| Measure | Solve |
|---|---|
| Median $m$ | $F(m) = 0.5$ |
| Lower quartile $Q_1$ | $F(Q_1) = 0.25$ |
| Upper quartile $Q_3$ | $F(Q_3) = 0.75$ |
| 90th percentile | $F(x) = 0.9$ |
| Mode | the $x$ where $f(x)$ is **highest** |

Interquartile range $= Q_3 - Q_1$

### Method: median or quartile, two parts
1. Find $F$ at the **join**.
2. Is 0.5 above or below it? This tells you which part to use.
3. Solve in that part.
4. **Reject** any root outside the part.

**"Show that the median is 1.98 to 2 d.p."**: work out $F(1.975)$ and $F(1.985)$. One is below 0.5 and one is above. Say so.

### Method: mode
- **Curve with a maximum**: solve $f'(x) = 0$. Check that it is inside the interval.
- **Always rising or falling**: the mode is at an **end**.
- **Piecewise**: compare the highest point of each part. Sketch it.

If you are given $F$, differentiate **twice**: once to get $f$, once to find its maximum.

### Skewness

| Order | Skew |
|---|---|
| mean < median < mode | **negative** |
| mean > median > mode | **positive** |
| all equal | none |

Compare **two** of them, with numbers.

### Common mistakes
- $F(0.5)$ worked out as the median. You need $F(m) = 0.5$.
- $f(m) = 0.5$ used.
- The **height** $f(x)$ given as the mode. The mode is an $x$ value.
- $F'(x) = 0$ solved for the mode. You need $f'(x) = 0$.
- $[Q_1, Q_3]$ given as the interquartile range.
- "Mean > median" with no values.
- An impossible root kept.

### Worked example
$f(x) = \dfrac14x(4 - x^2)$ for $0 \leq x \leq 2$, and 0 otherwise.

**(a) Mode**
- $f'(x) = \dfrac14(4 - 3x^2) = 0$
- $x = \dfrac{2}{\sqrt3} = 1.155$

**(b) Median**
- $F(x) = \dfrac12x^2 - \dfrac{1}{16}x^4$
- $\dfrac12m^2 - \dfrac{1}{16}m^4 = 0.5$, so $m^4 - 8m^2 + 8 = 0$
- $m^2 = 4 \pm 2\sqrt2$. Only $4 - 2\sqrt2$ gives $m \leq 2$.
- $m = 1.082$

**(c) Skewness**, given that $E(X) = \dfrac{16}{15}$
- $1.067 < 1.082 < 1.155$
- Mean < median < mode, so **negative skew**

Sources: Pearson IAL Mathematics specification Issue 3, S2 point 2.5. Mark schemes and examiner reports WST02 January 2019 Q7, January 2020 Q4, October 2020 Q1, January 2021 Q4, June 2021 Q3, October 2021 Q3 and Q6, January 2022 Q4, October 2022 Q2, June 2023 Q3, October 2023 Q2, January 2024 Q7, October 2024 Q7, January 2025 Q7, June 2025 Q1, October 2025 Q7.

## Continuous uniform distribution [3.1]

### Facts
$X \sim U[a, b]$. Every value between $a$ and $b$ is equally likely. The graph of $f(x)$ is a **rectangle**.

**In the booklet**:

| Quantity | Formula |
|---|---|
| $f(x)$ | $\dfrac{1}{b - a}$ for $a \leq x \leq b$ |
| Mean | $\dfrac12(a + b)$ |
| Variance | $\dfrac{1}{12}(b - a)^2$ |

**Not in the booklet**: $F(x) = \dfrac{x - a}{b - a}$ for $a \leq x \leq b$

### Probability
Use lengths: $P(c < X < d) = \dfrac{d - c}{b - a}$

### Be able to derive
**Mean**: $\displaystyle\int_a^b\frac{x}{b - a}\,dx = \frac{b^2 - a^2}{2(b - a)} = \frac{a + b}{2}$

**Variance**
- $E(X^2) = \dfrac{b^3 - a^3}{3(b - a)} = \dfrac{a^2 + ab + b^2}{3}$
- $\text{Var}(X) = \dfrac{a^2 + ab + b^2}{3} - \dfrac{(a + b)^2}{4} = \dfrac{(b - a)^2}{12}$

### Method: find $a$ and $b$
1. From the mean: $a + b = 2E(X)$
2. From the variance: $b - a = \sqrt{12\text{Var}(X)}$, positive because $b > a$
3. Solve the pair.

### Method: a stick cut at random
1. Let $X$ be the length on **one** side of the cut. $X \sim U[0, L]$.
2. "Shorter piece less than 3" means $X < 3$ **or** $X > L - 3$.
3. For an area such as $X(L - X)$, use $E(X)$ and $E(X^2)$.

### Common mistakes
- $U[0, L]$ written for the shorter piece. That is $U\left[0, \frac L2\right]$.
- "0 otherwise" missing from $f(x)$.
- $E(X^2)$ taken as $[E(X)]^2$. Use $\text{Var}(X) + [E(X)]^2$.
- Subtracting where that rule needs **adding**.
- If the **area** of a square is uniform, its side is **not** uniform.
- $\text{Var}$ with $b - a$ not squared.

### Worked example
**1.** $X \sim U[a, b]$, $E(X) = 5$, $\text{Var}(X) = 3$. Find $a$ and $b$.
- $a + b = 10$
- $(b - a)^2 = 36$, so $b - a = 6$
- $a = 2$, $b = 8$

**2.** A 12 cm stick is cut at a random point. $X$ cm is the length to the left of the cut.
- P(shorter piece < 2) $= P(X < 2) + P(X > 10)$
- $= \dfrac{2}{12} + \dfrac{2}{12} = \dfrac13$

The two pieces are the sides of a rectangle. Find the mean area.
- $E(X) = 6$, $\text{Var}(X) = \dfrac{144}{12} = 12$
- $E(X^2) = 12 + 36 = 48$
- $E(X(12 - X)) = 12 \times 6 - 48 = 24$ cm²

Sources: Pearson IAL Mathematics specification Issue 3, S2 point 3.1, and the IAL formulae booklet. Mark schemes and examiner reports WST02 January 2019 Q5, January 2020 Q3, January 2021 Q5, June 2021 Q5, October 2021 Q2, January 2022 Q2 and Q7, June 2022 Q3, October 2022 Q7, June 2023 Q6, October 2023 Q3, January 2024 Q5, October 2024 Q4, January 2025 Q3, June 2025 Q6, October 2025 Q6.

## Populations, censuses and samples [4.1]

### Definitions

| Term | Meaning |
|---|---|
| **Population** | All the members or items that you want to study |
| **Census** | Data from **every** member of the population |
| **Sample** | Data from **some** members of the population |
| **Sampling unit** | One individual member of the population |
| **Sampling frame** | A **list** of **all** the members (sampling units) |

### Answer in context
A sports club wants the views of its members.
- Sampling frame: "**A list of all the members** of the sports club"
- Sampling units: "The **individual members** of the club"

You need two ideas for the frame: a **list** (or register or database) and **all**.

### Census or sample?

| | Advantages | Disadvantages |
|---|---|---|
| **Census** | More accurate. Unbiased | Takes a long time. Expensive. Hard to include everyone |
| **Sample** | Quicker. Cheaper. Easier to process | Less accurate. May be biased. May not represent the whole population |

A census is **practical** when the population is easy to reach, finite and well defined.

If testing **destroys** the item, a census would leave nothing to sell or use. Take a sample.

### Common mistakes
- The frame given as the group ("all the members") with no **list**.
- The sampling unit given as the **number** of members.
- The thing being tested given as the unit. If a sample of **shops** is taken, the unit is a **shop**, not the system it uses.
- An advantage with no name. Say whether it belongs to the **census** or the **sample**.
- "More uncertain" with no reason. Say "less accurate" or "may not be representative".
- Two advantages given when the question asks for one of each.

### Worked example
A phone maker wants to know how long its batteries last. It tests 50 from a day's production of 4000 numbered batteries.

**(a) Suggest a sampling frame.** A list of the numbers of all 4000 batteries made that day.

**(b) Identify the sampling units.** The individual batteries.

**(c) Why not use a census?** Testing uses up the battery, so there would be none left to sell.

Sources: Pearson IAL Mathematics specification Issue 3, S2 point 4.1. The specification lists these terms without defining them; the wording here follows the mark schemes, and the destructive testing reason is a standard textbook one. Mark schemes and examiner reports WST02 January 2019 Q6, January 2021 Q6, June 2023 Q2, June 2024 Q3, October 2025 Q1.

## Statistics and sampling distributions [4.2]

### Definitions
**Statistic**: a quantity worked out from the **observations in a sample** only. It has **no unknown parameters**.

**Sampling distribution** of a statistic: **all the values of the statistic and their associated probabilities**.

### Is it a statistic?

| Quantity | Statistic? |
|---|---|
| $\bar x$, the sample mean | Yes. It uses only the observations |
| The largest value in the sample | Yes |
| $\mu$, the population mean | No. It is an unknown parameter |
| $\sum(x - \mu)^2$ with $\mu$ unknown | No. It contains $\mu$ |

### Method: find a sampling distribution
1. Turn a **ratio** into probabilities. 2 : 3 : 5 is 0.2, 0.3, 0.5.
2. List **all** the possible samples.
3. Count the **orders** of each: (1, 1, 2) has 3 orders. (1, 2, 5) has 6.
4. Work out the statistic for each sample.
5. Probability = orders × product of the probabilities.
6. **Add** the probabilities for samples with the same value.
7. Make a table. **Check that the total is 1.**

### With or without replacement?
- "A **large** number of counters": the probabilities stay the same.
- "A bag contains **10** counters", sample not replaced: the probabilities **change** each time.

### Common mistakes
- The orders forgotten: P(1, 2) needs $\times 2$.
- One value of the statistic missed. For a **range**, do not forget 0.
- The median of 3 taken without putting the values in order.
- Total not 1 and not noticed.
- The mean found when the question asks for the **total**, or the other way round.
- The definition with only "all the values". You need the **probabilities** too.

### Worked example
A bag has a large number of coins. 60% are 1p and 40% are 2p. A random sample of 3 coins is taken.

| Sample | Orders | Probability | Mean | Median |
|---|---|---|---|---|
| 1, 1, 1 | 1 | $0.6^3 = 0.216$ | 1 | 1 |
| 1, 1, 2 | 3 | $3 \times 0.6^2 \times 0.4 = 0.432$ | $\frac43$ | 1 |
| 1, 2, 2 | 3 | $3 \times 0.6 \times 0.4^2 = 0.288$ | $\frac53$ | 2 |
| 2, 2, 2 | 1 | $0.4^3 = 0.064$ | 2 | 2 |

**Check**: $0.216 + 0.432 + 0.288 + 0.064 = 1$

**Sampling distribution of the median, $M$**

| $m$ | 1 | 2 |
|---|---|---|
| $P(M = m)$ | $0.648$ | $0.352$ |

Sources: Pearson IAL Mathematics specification Issue 3, S2 point 4.2. Mark schemes and examiner reports WST02 January 2019 Q6, October 2020 Q6, January 2021 Q6, June 2021 Q4, October 2021 Q5, January 2022 Q6, June 2022 Q7, October 2022 Q6, January 2023 Q2, June 2023 Q2, October 2023 Q4, January 2024 Q6, June 2024 Q4, October 2024 Q6, January 2025 Q2, June 2025 Q4, October 2025 Q3.

## Hypothesis tests: the language [4.3, 4.5]

### Terms

| Term | Meaning |
|---|---|
| **Null hypothesis**, $H_0$ | What you assume is true. Always has $=$ |
| **Alternative hypothesis**, $H_1$ | What you suspect. Has $<$, $>$ or $\neq$ |
| **Test statistic** | The value from the sample that you use to decide |
| **Significance level** | How small a probability must be before you reject $H_0$. Often 5% |

### The idea
Assume $H_0$ is true. Find the probability of a result **this extreme or more extreme**. If it is very small, $H_0$ is hard to believe, so reject it.

### One tail or two?

| Words in the question | $H_1$ | Tails |
|---|---|---|
| increased, more than, improved (upwards) | $p > \ldots$ | one |
| decreased, fewer than, reduced | $p < \ldots$ | one |
| changed, different, "is the claim right?" | $p \neq \ldots$ | **two** |

**Two-tailed**: put **half** the significance level in each tail. For a 5% test, compare with 2.5%.

### Writing hypotheses
- Binomial: use $p$. $\quad H_0: p = 0.3 \quad H_1: p > 0.3$
- Poisson: use $\lambda$ or $\mu$. $\quad H_0: \lambda = 6 \quad H_1: \lambda < 6$
- The number comes from the **old** value or the claim. It is **not** the sample result.

### Writing the conclusion
1. Compare: $0.0732 > 0.05$
2. Decide: "Do not reject $H_0$. The result is not significant."
3. **Context**: "There is insufficient evidence that the proportion of faulty items has increased."

Do not say that $H_0$ is **proved**. The test only shows how strong the evidence is.

### Using a test to check a model
If you reject $H_0$, the value in the model may be wrong. Change the model and test it again with new data.

### Common mistakes
- $H_0: X = 6$ or $H_0 = 6$. Write the **parameter**.
- $P(X = 6)$ found. You need the whole tail.
- $\neq$ in $H_1$ but compared with 5%.
- Two sentences that disagree, such as "not significant, so the rate has increased".
- A conclusion with no context.
- Hypotheses in $\mu$ for a binomial test. Use $p$.

### Worked example
Write hypotheses for each test.

**1.** A dice may be biased towards six. $\quad H_0: p = \frac16 \quad H_1: p > \frac16$. One-tailed.

**2.** A shop had 4 complaints a week. The manager thinks the rate has changed. $\quad H_0: \lambda = 4 \quad H_1: \lambda \neq 4$. Two-tailed.

Sources: Pearson IAL Mathematics specification Issue 3, S2 points 4.3 and 4.5. The specification does not define the terms; the meanings are the standard textbook ones. Mark schemes and examiner reports WST02 January 2020 Q5, October 2020 Q3, June 2021 Q1, January 2022 Q3 and Q5, October 2022 Q3, October 2023 Q5, January 2024 Q3, June 2024 Q3, June 2025 Q2 and Q7, October 2025 Q2.

## Critical regions [4.4]

### Definitions
**Critical region**: the values of the test statistic that make you **reject $H_0$**.

**Critical value**: the first value in the critical region.

**Actual significance level**: the probability of being in the critical region when $H_0$ is true. **Add both tails** for a two-tailed test.

### Method
1. Write the distribution under $H_0$.
2. Read the question. Is each tail "**less than** 2.5%" or "**as close as possible to** 2.5%"?
3. **Lower tail**: look down the table for $P(X \leq c)$.
4. **Upper tail**: find $P(X \geq c) = 1 - P(X \leq c - 1)$.
5. **Write the probabilities** on each side of your choice. They earn marks.
6. State the region with inequalities: $X \leq 2$ or $X \geq 11$.

### Then test a value
Is the observed value **in** the region?
- Yes: reject $H_0$.
- No: do not reject $H_0$.

Finish with a sentence in **context**.

### Common mistakes
- $P(X \leq 11)$ used for the upper tail. You need $P(X \leq 10)$.
- The region written as a probability: $P(X \leq 2)$. Write $X \leq 2$.
- The **acceptance** region given: $3 \leq X \leq 10$.
- $2 \geq X \geq 11$. This is impossible. Write two parts with "or".
- "As close as possible" missed, so the wrong value chosen.
- No probabilities shown.
- Only one tail given as the actual significance level.

### Worked example
$X \sim B(20, p)$. Test $H_0: p = 0.3$ against $H_1: p \neq 0.3$ at the 5% level.

| Lower tail | Upper tail |
|---|---|
| $P(X \leq 1) = 0.0076$ | $P(X \geq 10) = 1 - 0.9520 = 0.0480$ |
| $P(X \leq 2) = 0.0355$ | $P(X \geq 11) = 1 - 0.9829 = 0.0171$ |

**(a) Each tail as close as possible to 2.5%**
- 0.0355 is closer to 0.025 than 0.0076.
- 0.0171 is closer to 0.025 than 0.0480.
- Critical region: $X \leq 2$ or $X \geq 11$
- Actual significance level: $0.0355 + 0.0171 = 0.0526$

**(b) Each tail less than 2.5%**
- Critical region: $X \leq 1$ or $X \geq 11$
- Actual significance level: $0.0076 + 0.0171 = 0.0247$

**(c) In a sample, $X = 9$.** 9 is not in the critical region. Do not reject $H_0$. There is insufficient evidence that $p$ is different from 0.3.

Sources: Pearson IAL Mathematics specification Issue 3, S2 point 4.4. Mark schemes and examiner reports WST02 January 2020 Q5, October 2021 Q4, January 2022 Q3, October 2022 Q3, January 2024 Q3, June 2024 Q3, October 2024 Q3, January 2025 Q5, June 2025 Q2.

## Tests for a proportion or a Poisson mean [4.6]

### Method
1. **Hypotheses**, with $p$ or $\lambda$.
2. **Distribution** under $H_0$. For a Poisson, **scale** $\lambda$ to the length of the sample.
3. **Probability** of the observed value or more extreme.
 - Observed value above the mean: $P(X \geq x) = 1 - P(X \leq x - 1)$
 - Observed value below the mean: $P(X \leq x)$
4. **Compare** with the significance level. For two tails, compare with half.
5. **Decide**: smaller means reject $H_0$.
6. **Conclude in context.**

### Large samples
You may need an approximation.
- $n$ large, $p$ small: $Po(np)$
- $n$ large, $p$ close to 0.5: $N(np, np(1 - p))$ with a **continuity correction**
- $\lambda$ large: $N(\lambda, \lambda)$ with a continuity correction

### Words for the conclusion
- Reject: "There is **sufficient evidence** that the mean number of accidents has decreased."
- Do not reject: "There is **insufficient evidence** that…"

### Common mistakes
- $1 - P(X \leq 6)$ for $P(X \geq 6)$.
- $\lambda$ for one week used for a four-week sample.
- $P(X = 6)$ used.
- The continuity correction missing or the wrong way.
- $N(6, 6)$ used when the scaled mean is 36.
- "Accept $H_1$" with no context.
- Hypotheses written with the scaled and unscaled mean mixed. Keep to one.

### Worked example
**1.** 10% of items used to be faulty. In a sample of 30, 6 are faulty. Test at 5% whether the proportion has increased.
- $H_0: p = 0.1 \quad H_1: p > 0.1$
- $X \sim B(30, 0.1)$
- $P(X \geq 6) = 1 - P(X \leq 5) = 1 - 0.9268 = 0.0732$
- $0.0732 > 0.05$. Do not reject $H_0$.
- There is insufficient evidence that the proportion of faulty items has increased.

**2.** Accidents happened at a rate of 3 a week. After a change, there are 6 in 4 weeks. Test at 5% whether the rate has decreased.
- $H_0: \lambda = 12 \quad H_1: \lambda < 12$ (for 4 weeks)
- $P(X \leq 6) = 0.0458$
- $0.0458 < 0.05$. Reject $H_0$.
- There is sufficient evidence that the rate of accidents has decreased.

**3.** $H_0: p = 0.4$, $H_1: p > 0.4$, $n = 150$, observed 72.
- $N(60, 36)$, $P(Y > 71.5) = P(Z > 1.92) = 0.0274$
- $0.0274 < 0.05$. Reject $H_0$.

Sources: Pearson IAL Mathematics specification Issue 3, S2 point 4.6. Mark schemes and examiner reports WST02 January 2019 Q4, January 2020 Q2, October 2020 Q3 and Q4, January 2021 Q1 and Q3, June 2021 Q1 and Q2, October 2021 Q1, January 2022 Q5, June 2022 Q4, January 2023 Q3, June 2023 Q4, October 2023 Q5, June 2025 Q7, October 2025 Q2 and Q5.
