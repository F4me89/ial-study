## Statistical modelling [1.1]

### Definition
A **statistical model** is a simplified description of a real situation, used to describe it or to predict what may happen. Examples are a probability distribution or a regression line.

### Why use a model?
- It **simplifies** a real-world problem.
- It improves understanding of it.
- It shows how variables are related.
- It can be used to make predictions.
- It can be **refined** and used again.

### The modelling cycle
1. **Observe** a real-world problem.
2. **Devise** a model.
3. Use the model to **predict** what should happen.
4. **Collect** real data.
5. **Compare** the predictions with the data. Use a statistical test.
6. **Refine** the model if it fits badly. Go back to step 3.

### How to answer
- "Give **two** reasons": two different points from the list above, one line each.
- "Is the model suitable?" Quote a **figure** from the question, then decide. For example, a Normal model is symmetrical, so the mean and median should be close.
- "How could it be improved?" Say what you would change, or which data you would collect.

### Common mistakes
- "It is quick, cheap and easy." Mark schemes reject this.
- "It gives more accurate results." A model is a simplification.
- Only "to make predictions", when the question needs more than that.
- "The model is good" with no figures to back it up.
- Steps in the wrong order: the prediction comes before the comparison.

Sources: Pearson IAL Mathematics specification Issue 3, S1 point 1.1. Mark schemes and examiner reports WST01 June 2025 Q3 and Q5.

## Histograms, stem and leaf diagrams and box plots [2.1]

You read and use these diagrams. Drawing one is not the main focus of a question.

### Histograms
Area shows frequency:

$$\text{area} = k \times \text{frequency}$$

$$\text{frequency density} = \frac{\text{frequency}}{\text{class width}}$$

If the y-axis is frequency density then $k = 1$.

### Method: width and height of a bar on paper
1. Find the class widths with the correct **boundaries**. For lengths to the nearest cm, 10–14 means 9.5 to 14.5: width 5.
2. Use the bar you know. **Width in cm** ÷ class width gives the scale.
3. **Area in cm²** ÷ frequency gives $k$.
4. New width: use the scale.
5. New area = $k$ × new frequency. New height = area ÷ width.

### Method: number between two values
Find the area of the part you want. For part of a bar, take that **fraction** of its width.

### Stem and leaf
- Read the **key** first. In a back-to-back diagram, the two sides are read in opposite directions.
- With $n$ values, the median is the $\frac{n+1}{2}$th.

### Box plots
They show the minimum, $Q_1$, $Q_2$, $Q_3$, the maximum and any outliers. Each part between them holds **25%** of the data.

### Comparing two distributions
Give one point about **location** (median or mean), one about **spread** (IQR, range or standard deviation) and perhaps skewness. Quote the figures. Say what they mean **in context**.

### Common mistakes
- Using height for frequency. It is **area**.
- Using the class width as the bar width in cm.
- Leaving the range as "21 to 87". Subtract: 66.
- Misreading the key by a factor of 10.
- "The median is higher" with no context.

### Worked example
The class 10 to 15 has frequency 20. Its bar is 2.5 cm wide and 6 cm high. The class 15 to 25 has frequency 30. Find its bar.
- Scale: 2.5 ÷ 5 = 0.5 cm for each unit. New width = 10 × 0.5 = 5 cm.
- Area 2.5 × 6 = 15 cm² for 20, so $k$ = 0.75 cm² each.
- New area = 30 × 0.75 = 22.5 cm². Height = 22.5 ÷ 5 = 4.5 cm.

Sources: Pearson IAL Mathematics specification Issue 3, S1 point 2.1. Mark schemes and examiner reports WST01 June 2023 Q1, June 2024 Q1, October 2024 Q1 and Q5, January 2025 Q2 and Q7, June 2025 Q5, October 2025 Q5.

## Averages, spread and coding [2.2, 2.3]

### Formulas

$$\bar x = \frac{\sum x}{n} \quad \text{or} \quad \frac{\sum fx}{\sum f}$$

$$\sigma^2 = \frac{\sum x^2}{n} - \bar x^2 = \frac{S_{xx}}{n}$$

$$\sigma = \sqrt{\text{variance}}, \quad IQR = Q_3 - Q_1$$

**Learn** the mean, standard deviation and IQR. $S_{xx}$ is in the booklet.

For grouped data, use the **midpoint** of each class for $x$. The answer is an **estimate**.

### Method: interpolation for a median
For grouped data with $n$ values, the median is at $\frac n2$.

$$L + \frac{\frac n2 - F}{f} \times w$$

- $L$: lower **boundary** of the class. $w$: class width.
- $F$: total frequency **before** the class. $f$: frequency in it.

Use $\frac n4$ for $Q_1$, $\frac{3n}{4}$ for $Q_3$ and $\frac{pn}{100}$ for the $p$th percentile.

### Coding
If $y = \dfrac{x - a}{b}$:

$$\bar y = \frac{\bar x - a}{b}, \quad \sigma_y = \frac{\sigma_x}{b}$$

Adding or subtracting a number changes the **mean** and not the spread. Multiplying by $b$ multiplies the standard deviation by $b$ and the variance by $b^2$.

### Which measure?
- **Median and IQR**: when there are outliers or the data are skewed. They are not affected by extreme values.
- **Mean and standard deviation**: when the data are symmetrical. They use every value.

### Combining or changing data
Go back to totals: $\sum x = n\bar x$ and $\sum x^2 = n(\sigma^2 + \bar x^2)$. Add, then recalculate.

### Common mistakes
- Subtracting $\bar x$ and not $\bar x^2$ for the variance.
- $\left(\sum x\right)^2$ mixed up with $\sum x^2$.
- Giving the variance when asked for standard deviation.
- Rounding the mean before squaring it.
- Adding the coding number to the variance.
- Class limits used in place of boundaries.

### Worked example

| $x$ | 0–10 | 10–20 | 20–30 | 30–50 |
|---|---|---|---|---|
| $f$ | 8 | 15 | 12 | 5 |

$n = 40$, $\sum fx = 765$, $\sum fx^2 = 19\,075$.
- Median: the 20th value. $10 + \dfrac{20 - 8}{15} \times 10 = 18$
- Mean $= \dfrac{765}{40} = 19.1$
- $\sigma = \sqrt{\dfrac{19\,075}{40} - 19.125^2} = 10.5$

Sources: Pearson IAL Mathematics specification Issue 3, S1 points 2.2 and 2.3 and the list of formulae to learn; Mathematical Formulae and Statistical Tables Issue 2, S1. Mark schemes and examiner reports WST01 January 2021 Q2, June 2021 Q3, January 2022 Q3, June 2022 Q3, October 2022 Q3, January 2023 Q1, June 2023 Q3, January 2024 Q1, June 2024 Q3, October 2024 Q1, June 2025 Q2, October 2025 Q5.

## Outliers and skewness [2.4]

### Outliers
An **outlier** is a value far from the rest. The **rule is given in the question**. A common one:

- lower limit: $Q_1 - 1.5(Q_3 - Q_1)$
- upper limit: $Q_3 + 1.5(Q_3 - Q_1)$

Work out both limits. Compare the data with them. **State** which values are outliers, or that there are none.

### Box plot with outliers
- Mark each outlier with a **cross**.
- Draw the whisker to the **last value that is not an outlier**.

### Skewness

| | Positive | Symmetrical | Negative |
|---|---|---|---|
| Tail | to the right | same on both sides | to the left |
| Quartiles | $Q_3 - Q_2 > Q_2 - Q_1$ | equal | $Q_3 - Q_2 < Q_2 - Q_1$ |
| Averages | mode < median < mean | equal | mean < median < mode |

A coefficient may be given, such as $\dfrac{3(\text{mean} - \text{median})}{\text{standard deviation}}$. Positive answer: positive skew.

### How to answer: "describe and interpret"
1. **Compare with figures**: "$Q_3 - Q_2 = 12$ and $Q_2 - Q_1 = 6$, so $Q_3 - Q_2 > Q_2 - Q_1$."
2. **Name** the skew: positive.
3. **Interpret in context**: "The times **above** the median are more spread out than the times below it."

### Is a Normal model suitable?
The Normal distribution is **symmetrical**. If the data are clearly skewed, it is not suitable.

### Common mistakes
- "Positive skew means more values above the median." Half are always above and half below.
- Whisker drawn to the limit when no data value is there.
- Calling a value on the wrong side of the limit an outlier. Follow "less than" or "less than or equal to" in the rule.
- "Positive **correlation**." The word is skew.
- Skew stated with no comparison.
- Naming the skew when asked to interpret it.

### Worked example
$Q_1 = 20$, $Q_2 = 26$, $Q_3 = 38$. The largest values are 60 and 71. The smallest is 4.
- IQR = 18. Limits: $20 - 27 = -7$ and $38 + 27 = 65$.
- 71 > 65, so **71 is an outlier**. No value is below −7.
- Right whisker goes to **60**, with a cross at 71. Left whisker goes to 4.
- $38 - 26 = 12 > 26 - 20 = 6$, so the skew is **positive**.

Sources: Pearson IAL Mathematics specification Issue 3, S1 point 2.4. Mark schemes and examiner reports WST01 October 2020 Q4, October 2021 Q3, June 2022 Q1, October 2022 Q1, October 2023 Q2, June 2025 Q5, October 2025 Q2.

## Probability: events and conditional probability [3.1, 3.2]

### Notation

| Symbol | Meaning |
|---|---|
| $A \cap B$ | A **and** B |
| $A \cup B$ | A **or** B, or both |
| $A'$ | **not** A |
| $A \mid B$ | A **given that** B has happened |

### Formulas

$$P(A \cup B) = P(A) + P(B) - P(A \cap B)$$

$$P(A \cap B) = P(A)\,P(B \mid A)$$

Both are given in the booklet. **Learn** $P(A') = 1 - P(A)$, and:

$$P(A \mid B) = \frac{P(A \cap B)}{P(B)}$$

### Mutually exclusive
They can't happen together: $P(A \cap B) = 0$. The circles don't overlap. Then $P(A \cup B) = P(A) + P(B)$.

### Venn diagrams: method
1. Start with the **middle** (all sets).
2. Work outwards. Subtract what is already in.
3. Put in the number **outside** all circles.
4. Check that the total is 1, or the total number of people.

### Conditional from a Venn diagram
"Given B" means **only look inside B**. $P(A \mid B)$ is the overlap divided by all of B. For $P(A \mid B')$, look only outside B.

### Showing a set is empty or finding $x$
Write an equation from the total, or from a probability given. All regions must be between 0 and 1.

### Common mistakes
- Dividing by the wrong event. The one **after** the line goes on the bottom.
- Adding $P(A) + P(B)$ when they can both happen.
- Assuming events are independent when no one told you.
- Mixing up "mutually exclusive" and "independent".
- $P(A \cup B)'$ read as $A' \cup B'$. It is the region **outside both** circles.
- Leaving a region of the diagram blank.
- Using numbers of people as probabilities.

### Worked example
$P(A) = 0.5$, $P(B) = 0.4$, $P(A \cap B) = 0.1$.
- $P(A \cup B) = 0.5 + 0.4 - 0.1 = 0.8$
- Neither: $1 - 0.8 = 0.2$
- $P(A \mid B) = \dfrac{0.1}{0.4} = 0.25$
- $P(A \mid B') = \dfrac{0.4}{0.6} = \dfrac23$, because A without B is $0.5 - 0.1$

Sources: Pearson IAL Mathematics specification Issue 3, S1 points 3.1 and 3.2 and the list of formulae to learn; Mathematical Formulae and Statistical Tables Issue 2, S1. Mark schemes and examiner reports WST01 January 2021 Q6, January 2023 Q2 and Q4, June 2023 Q4 and Q6, October 2023 Q1, January 2024 Q3, June 2024 Q6, October 2024 Q3, January 2025 Q3 and Q4, June 2025 Q4, October 2025 Q6 and Q8.

## Independence and tree diagrams [3.3, 3.4]

### Independent events: learn
One event doesn't change the probability of the other. Any one of these shows it:

$$P(A \cap B) = P(A) \times P(B)$$

$$P(A \mid B) = P(A)$$

$$P(B \mid A) = P(B)$$

### Method: test for independence
1. Write $P(A)$, $P(B)$ and $P(A \cap B)$, each with its **label**.
2. Work out $P(A) \times P(B)$.
3. **Compare** it with $P(A \cap B)$.
4. **Conclude**: "They are equal, so A and B are independent", or not.

### Tree diagrams
- **Multiply** along the branches.
- **Add** the routes you want.
- Each set of branches adds up to 1.
- Second branches are **conditional** probabilities.

### Sampling
- **With replacement**: the probabilities stay the same.
- **Without replacement**: the top and bottom numbers change on the second pick.

### Method: going backwards
"Given the second result, find the probability of the first":

$$P(A \mid B) = \frac{\text{the route through A and B}}{\text{all routes that end in B}}$$

The booklet gives this in full as a formula.

### "At least one"
$$P(\text{at least one}) = 1 - P(\text{none})$$

### Common mistakes
- Testing independence with **numbers of people**. Use probabilities.
- No labels or no conclusion in a "show that" question.
- Assuming independence to find $P(A \cap B)$, then using it to prove independence.
- Forgetting that two different results can come in **two orders**: red then blue, and blue then red.
- Not reducing the total from 8 to 7 without replacement.
- Mutually exclusive events called independent. If both have a probability above 0, they **can't** be both.

### Worked example
A bag has 5 red and 3 blue beads. Two are taken without replacement.

**Same colour**
$$\frac58 \times \frac47 + \frac38 \times \frac27 = \frac{26}{56} = \frac{13}{28}$$

**Both red, given that they are the same colour**
$$\frac{20/56}{26/56} = \frac{10}{13}$$

**Different colours**
$$1 - \frac{13}{28} = \frac{15}{28}$$

Sources: Pearson IAL Mathematics specification Issue 3, S1 points 3.3 and 3.4 and the list of formulae to learn; Mathematical Formulae and Statistical Tables Issue 2, S1. Mark schemes and examiner reports WST01 June 2021 Q2, October 2021 Q1, October 2023 Q3, January 2024 Q6, June 2024 Q6, January 2025 Q4, June 2025 Q4 and Q7, October 2025 Q6.

## Linear regression [4.1, 4.2]

### Variables
- **Explanatory** (independent): the one that is set or that does the explaining. It goes on the x-axis.
- **Response** (dependent): the one that is measured. It goes on the y-axis.

### Formulas (given)

$$S_{xy} = \sum xy - \frac{\sum x\sum y}{n}$$

$$S_{xx} = \sum x^2 - \frac{(\sum x)^2}{n}$$

$$b = \frac{S_{xy}}{S_{xx}}, \quad a = \bar y - b\bar x$$

The regression line of $y$ on $x$ is $y = a + bx$. It always passes through $(\bar x, \bar y)$.

### Method
1. Find $S_{xy}$ and $S_{xx}$.
2. Find $b$ and keep the full value on the calculator.
3. Find $\bar x$ and $\bar y$, then $a$.
4. Write the line with the **letters in the question**.

### Interpreting
- **$b$**: "For every 1 [unit] increase in [x], [y] increases by $b$ [units], on average."
- **$a$**: the value of $y$ when $x = 0$. Say if this makes no sense in context.

Look at the units. If $x$ is in thousands, 1 more means 1000 more.

### Is a prediction reliable?
- **Interpolation**: the $x$ value is **inside** the range of the data. Reliable.
- **Extrapolation**: it is **outside** the range. Not reliable, because the pattern may not continue.

Name the variable: "a **height** of 180 cm is outside the range of heights in the data".

### Coding
If $x$ or $y$ was coded, substitute the coding into the line, then rearrange.

### Common mistakes
- Dividing by $S_{yy}$. For $y$ on $x$ use $S_{xx}$.
- "**It** is in the range." Say which variable.
- Interpreting $b$ as correlation. Give the rate with units.
- $a = \bar x - b\bar y$.
- Using the line of $y$ on $x$ to predict $x$ from $y$.
- Rounding $b$ before finding $a$.

### Worked example
$n = 8$, $\sum x = 40$, $\sum y = 96$, $\sum x^2 = 248$, $\sum xy = 552$.
- $S_{xx} = 248 - \dfrac{40^2}{8} = 48$
- $S_{xy} = 552 - \dfrac{40 \times 96}{8} = 72$
- $b = \dfrac{72}{48} = 1.5$
- $a = 12 - 1.5 \times 5 = 4.5$

$$y = 4.5 + 1.5x$$

Sources: Pearson IAL Mathematics specification Issue 3, S1 points 4.1 and 4.2; Mathematical Formulae and Statistical Tables Issue 2, S1. Mark schemes and examiner reports WST01 October 2020 Q5, January 2021 Q5, June 2021 Q6, October 2021 Q2, January 2022 Q6, October 2022 Q2, January 2023 Q6, June 2023 Q2, January 2024 Q4, June 2024 Q4, January 2025 Q6, October 2025 Q1.

## Product moment correlation coefficient [4.3]

### Formula (given)

$$r = \frac{S_{xy}}{\sqrt{S_{xx}S_{yy}}}$$

### Meaning
$r$ measures how close the points are to a **straight line**. It is always between −1 and 1.

| $r$ | Correlation |
|---|---|
| 1 | perfect positive: all points on a line going up |
| near 1 | strong positive |
| near 0 | none that is linear |
| near −1 | strong negative |
| −1 | perfect negative |

### Interpreting in context
Say what happens to **both variables**: "Taller people **tend to** weigh more." Naming the type of correlation is a description, not an interpretation.

### Does it support a regression line?
"$r = 0.95$ is close to 1, so the points lie close to a straight line. A linear model is suitable."

### Coding
$r$ has no units. Adding a number, or multiplying by a **positive** number, does **not** change it. Multiplying one variable by a negative number changes the sign of $r$ only.

$S_{xy}$ and $S_{xx}$ **do** change when you multiply. If $x$ is multiplied by $c$, $S_{xy}$ is multiplied by $c$ and $S_{xx}$ by $c^2$.

### Limits
- Correlation does **not** show that one thing causes the other. A third variable may affect both.
- $r$ near 0 can hide a **curved** pattern. Look at the scatter diagram.
- One outlier can change $r$ a lot.

### Common mistakes
- An answer above 1 or below −1. Check your working.
- Forgetting the square root.
- "Positive skew." The word is correlation.
- Interpretation with no context.
- "Strong correlation, so x **causes** y."
- Rounding $S_{xx}$ and $S_{yy}$ before the last step.

### Worked example
$S_{xx} = 48$, $S_{xy} = 72$. $n = 8$, $\sum y = 96$, $\sum y^2 = 1272$.
- $S_{yy} = 1272 - \dfrac{96^2}{8} = 120$

$$r = \frac{72}{\sqrt{48 \times 120}} = 0.949$$

Strong positive correlation. As $x$ increases, $y$ tends to increase.

Sources: Pearson IAL Mathematics specification Issue 3, S1 point 4.3; Mathematical Formulae and Statistical Tables Issue 2, S1. Mark schemes and examiner reports WST01 January 2021 Q5, January 2022 Q2, June 2022 Q2, October 2023 Q6, January 2024 Q2, October 2024 Q2, June 2025 Q3.

## Discrete random variables [5.1, 5.2]

### Definitions
- **Random variable** $X$: its value depends on chance. $x$ is one particular value.
- **Discrete**: it takes only separate values, such as 0, 1, 2.
- **Probability function**: $p(x) = P(X = x)$.
- **Cumulative distribution function**: $F(x_0) = P(X \leq x_0)$. It is the running total. (Learn this.)

### The rule to use

$$\sum P(X = x) = 1$$

Write this equation to find an unknown constant.

### Table and F(x)

| $x$ | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| $P(X = x)$ | 0.1 | 0.2 | 0.3 | 0.4 |
| $F(x)$ | 0.1 | 0.3 | 0.6 | 1 |

- $F$ of the largest value is always 1.
- From $F$ to $p$: **subtract**. $P(X = 3) = F(3) - F(2)$.
- $F(2.6) = F(2)$, because $X$ takes no value between 2 and 2.6.

### Reading inequalities
List the values that count. For $X$ = 1, 2, 3, 4:
- $P(X > 2) = P(3) + P(4) = 1 - F(2)$
- $P(X \geq 2) = 1 - F(1)$
- $P(1 < X \leq 3) = F(3) - F(1)$

For an inequality such as $3X - 1 < 6$, solve for $X$ first.

### Two independent values
$P(X_1 + X_2 = 5)$: list every pair that adds to 5, in **both orders**. Multiply within each pair, then add.

### Common mistakes
- Treating $F(x)$ as probabilities that add to 1.
- Leaving out the equation "sum of probabilities = 1".
- A list of cumulative values with no $x$ values beside them.
- Counting $(2, 2)$ twice, or $(1, 4)$ and $(4, 1)$ once.
- $P(X > 2)$ worked out with 2 included.
- Accepting a constant that makes a probability negative.

### Worked example
$P(X = x) = kx$ for $x = 1, 2, 3, 4$.
- $k + 2k + 3k + 4k = 1$, so $k = 0.1$. This is the table above.
- $P(X > 2) = 0.3 + 0.4 = 0.7$
- $P(X_1 + X_2 = 5)$: pairs (1,4), (4,1), (2,3), (3,2)

$$2(0.1 \times 0.4) + 2(0.2 \times 0.3) = 0.2$$

Sources: Pearson IAL Mathematics specification Issue 3, S1 points 5.1 and 5.2 and the list of formulae to learn. Mark schemes and examiner reports WST01 January 2020 Q1, January 2022 Q7, June 2022 Q5, October 2022 Q4, January 2024 Q7, October 2024 Q6, October 2025 Q3 and Q4.

## Mean, variance and the uniform distribution [5.3, 5.4]

### Formulas given in the booklet

$$E(X) = \sum x\,P(X = x)$$

$$Var(X) = \sum x^2P(X = x) - [E(X)]^2$$

The second one is $E(X^2) - [E(X)]^2$.

### Learn: linear changes

$$E(aX + b) = aE(X) + b$$

$$Var(aX + b) = a^2\,Var(X)$$

- Adding $b$ moves the mean and does **not** change the variance.
- $a$ is **squared**, so the variance is never negative: $Var(3 - 2X) = 4\,Var(X)$.
- Standard deviation is the square root of the variance.

### Method: two unknown probabilities
1. Equation 1: probabilities add up to **1**.
2. Equation 2: use $E(X)$ or $E(X^2)$.
3. Solve them together.

### Discrete uniform distribution
Every value has the **same** probability, such as the score on a fair dice. For the values $1, 2, \ldots, n$, each with probability $\dfrac1n$:

$$E(X) = \frac{n+1}{2}, \quad Var(X) = \frac{n^2 - 1}{12}$$

These are not in the S1 part of the booklet. **Learn** them, or work from the table.

For other equally spaced values, write them as $aX + b$. For 5, 7, 9, 11 use $2X + 3$ with $X$ = 1, 2, 3, 4.

If the values are symmetrical, the mean is the **middle** value. Say "by symmetry".

### Common mistakes
- Dividing $E(X)$ by the number of values. The probabilities already do that.
- $E(X^2) = [E(X)]^2$. Square each $x$ first, then multiply by its probability.
- $Var(3 - 2X) = -2\,Var(X)$.
- Forgetting to subtract $[E(X)]^2$.
- $Var(X)$ given when the question asks for standard deviation.
- Using the uniform formula when the values don't start at 1.

### Worked examples
**1.** $P(X = x) = 0.1x$ for $x = 1, 2, 3, 4$.
- $E(X) = 0.1 + 0.4 + 0.9 + 1.6 = 3$
- $E(X^2) = 0.1(1 + 8 + 27 + 64) = 10$
- $Var(X) = 10 - 3^2 = 1$
- $E(3 - 2X) = 3 - 6 = -3$ and $Var(3 - 2X) = 4$

**2.** A fair dice has $n = 6$: mean 3.5, variance $\dfrac{35}{12} = 2.92$.

Sources: Pearson IAL Mathematics specification Issue 3, S1 points 5.3 and 5.4 and the list of formulae to learn; Mathematical Formulae and Statistical Tables Issue 2, S1. Mark schemes and examiner reports WST01 October 2020 Q1, January 2021 Q4, June 2021 Q5, October 2021 Q5, January 2022 Q4, October 2022 Q7, January 2023 Q3, June 2023 Q5, October 2023 Q4, June 2024 Q2, January 2025 Q1, June 2025 Q1, October 2025 Q3 and Q4.

## The Normal distribution [6.1]

### Must know
$X \sim N(\mu, \sigma^2)$: mean $\mu$, **variance** $\sigma^2$. The curve is bell-shaped and **symmetrical** about $\mu$. Mean = median = mode. The total area is 1.

### Standardise (learn)

$$Z = \frac{X - \mu}{\sigma}$$

$Z \sim N(0, 1)$. The booklet has two tables:
- $\Phi(z) = P(Z < z)$, for $z$ to 2 decimal places
- **percentage points**: the $z$ that is **exceeded** with probability $p$

### Method: find a probability
1. Sketch the curve. Shade the area.
2. Standardise. Show this line.
3. Use the table.

| Want | Use |
|---|---|
| $P(Z < a)$ | $\Phi(a)$ |
| $P(Z > a)$ | $1 - \Phi(a)$ |
| $P(Z < -a)$ | $1 - \Phi(a)$ |
| $P(a < Z < b)$ | $\Phi(b) - \Phi(a)$ |

### Method: find a value, $\mu$ or $\sigma$
1. Sketch it. Is the value **above or below** the mean?
2. Find $z$ in the **percentage points** table, to 4 decimal places. Below the mean, $z$ is **negative**.
3. Write $\dfrac{x - \mu}{\sigma} = z$ and solve.

Two unknowns need two equations. Subtract them to remove $\mu$.

### Conditional

$$P(X > a \mid X > b) = \frac{P(X > a)}{P(X > b)}, \quad a > b$$

### Common mistakes
- Dividing by the **variance**.
- Setting $\dfrac{x - \mu}{\sigma}$ equal to a **probability**. It equals a $z$ value.
- No minus sign for a value below the mean.
- Using 1.64 where the table gives 1.6449.
- $\Phi(1.5) - \Phi(-0.75)$ done as if both were positive.
- Missing that a question is conditional.

### Worked examples
**1.** $X \sim N(50, 4^2)$. Find $P(47 < X < 56)$.

$z$ values: $-0.75$ and $1.5$.

$$0.9332 - (1 - 0.7734) = 0.7066$$

**2.** Find $a$ with $P(X > a) = 0.05$.

$\dfrac{a - 50}{4} = 1.6449$, so $a = 56.6$.

**3.** $P(Y < 10) = 0.1$ and $P(Y > 20) = 0.05$.
- $10 - \mu = -1.2816\sigma$
- $20 - \mu = 1.6449\sigma$
- Subtract: $10 = 2.9265\sigma$. So $\sigma = 3.42$, $\mu = 14.4$.

Sources: Pearson IAL Mathematics specification Issue 3, S1, "The Normal distribution", and the list of formulae to learn; Mathematical Formulae and Statistical Tables Issue 2, S1. Mark schemes and examiner reports WST01 January 2022 Q5, June 2022 Q6, October 2022 Q5, January 2023 Q5, June 2023 Q7, October 2023 Q5, January 2024 Q5 and Q8, June 2024 Q5, October 2024 Q4 and Q8, January 2025 Q5, June 2025 Q6, October 2025 Q7.
