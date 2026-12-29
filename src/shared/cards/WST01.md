## 1.1
? What is a statistical model?
= A simplified description of a real situation, used to describe it or predict what may happen.
? Give three reasons for using a statistical model.
= Any three: it simplifies a real problem, improves understanding, shows how variables are related, makes predictions, can be refined.
? List the steps of the modelling cycle.
= Observe the problem, devise a model, predict, collect real data, compare using a statistical test, refine.
## 2.1
? How do you find frequency density?
= Frequency ÷ class width
? What shows frequency in a histogram?
= Area. Area = $k \times$ frequency.
? Lengths are to the nearest cm. What are the boundaries and width of the class 10–14?
= 9.5 to 14.5, width 5
? What does a box plot show?
= The minimum, $Q_1$, median, $Q_3$, maximum and any outliers. Each part holds 25% of the data.
? What do you write when you compare two distributions?
= One point about location, one about spread, with figures and in context.
## 2.2
? Write the mean from a frequency table.
= $\bar x = \dfrac{\sum fx}{\sum f}$
? Write the interpolation formula for a median.
= $L + \dfrac{\frac n2 - F}{f} \times w$
$L$: lower boundary, $F$: total frequency before the class, $f$: frequency in it, $w$: class width
? When do you use the median and IQR, and when the mean and standard deviation?
= Median and IQR: outliers or skewed data. Mean and standard deviation: symmetrical data.
? $y = \dfrac{x - a}{b}$. How are the means linked?
= $\bar y = \dfrac{\bar x - a}{b}$
? How do you combine the means of two groups?
= Find each total with $\sum x = n\bar x$, add, and divide by the total number.
## 2.3
? Write the variance of a set of data.
= $\sigma^2 = \dfrac{\sum x^2}{n} - \bar x^2$
? $y = \dfrac{x - a}{b}$ with $b > 0$. How are the standard deviations linked?
= $\sigma_y = \dfrac{\sigma_x}{b}$. Subtracting $a$ has no effect.
? What is the IQR?
= $Q_3 - Q_1$
? How do you find $\sum x^2$ from the mean and variance?
= $\sum x^2 = n(\sigma^2 + \bar x^2)$
## 2.4
? What is a common rule for outliers?
= Less than $Q_1 - 1.5(Q_3 - Q_1)$ or more than $Q_3 + 1.5(Q_3 - Q_1)$
? Where does the whisker end on a box plot with outliers?
= At the last value that is not an outlier.
? How do quartiles show positive and negative skew?
= Positive: $Q_3 - Q_2 > Q_2 - Q_1$. Negative: $Q_3 - Q_2 < Q_2 - Q_1$.
? What is the order of mode, median and mean for positive skew?
= mode < median < mean
? Data are clearly skewed. Is a Normal model suitable?
= No. The Normal distribution is symmetrical.
## 3.1
? What do $A \cap B$, $A \cup B$ and $A'$ mean?
= A and B; A or B or both; not A
? What does $P(A \mid B)$ mean, and how do you find it?
= The probability of A given that B has happened: $\dfrac{P(A \cap B)}{P(B)}$
## 3.2
? Write the addition rule for $P(A \cup B)$.
= $P(A) + P(B) - P(A \cap B)$
? What does mutually exclusive mean?
= The events cannot happen together: $P(A \cap B) = 0$.
? How do you fill in a Venn diagram?
= Start with the middle and work outwards, subtracting what is already in. Fill the outside. Check the total.
? Write $P(A \cap B)$ using a conditional probability.
= $P(A)\,P(B \mid A)$
## 3.3
? How do you test if A and B are independent?
= Check if $P(A \cap B) = P(A) \times P(B)$, then write a conclusion.
? If A and B are independent, what is $P(A \mid B)$?
= $P(A)$
? $P(A) = 0.4$, $P(B) = 0.5$ and they are independent. Find $P(A \cup B)$.
= $0.4 + 0.5 - 0.2 = 0.7$
## 3.4
? What are the rules for a tree diagram?
= Multiply along the branches, add the routes you want, and each set of branches adds up to 1.
? How do you find P(at least one)?
= 1 − P(none)
? What changes when you pick without replacement?
= Both the number of that type and the total on the second pick.
? How do you find the probability of the first event given the second result B?
= The route through A and B ÷ all routes that end in B
## 4.1
? What is the difference between an explanatory and a response variable?
= Explanatory: the one that is set or explains, on the x-axis. Response: the one measured, on the y-axis.
? What are interpolation and extrapolation?
= Interpolation: predicting inside the range of the data, reliable. Extrapolation: outside it, not reliable.
## 4.2
? How do you find $a$ and $b$ in $y = a + bx$?
= $b = \dfrac{S_{xy}}{S_{xx}}$ and $a = \bar y - b\bar x$
? Which point is always on the regression line?
= $(\bar x, \bar y)$
? How do you interpret $b$ in $y = a + bx$?
= For every 1 unit increase in $x$, $y$ changes by $b$ units on average. Use the context and units.
? How do you interpret $a$ in $y = a + bx$?
= The value of $y$ when $x = 0$. Say if this makes no sense in context.
? Why should you not use the line of $y$ on $x$ to predict $x$?
= It is made to predict $y$ from $x$ only.
## 4.3
? Write the formula for the product moment correlation coefficient.
= $r = \dfrac{S_{xy}}{\sqrt{S_{xx}S_{yy}}}$
? What does $r$ measure, and what values can it take?
= How close the points are to a straight line. It is between −1 and 1.
? What happens to $r$ when data are coded by adding, or multiplying by a positive number?
= Nothing. It stays the same.
? $r = 0.95$. Is a linear model suitable?
= Yes. It is close to 1, so the points lie close to a straight line.
? Does a strong correlation show that x causes y?
= No. A third variable may affect both.
## 5.1
? What is a discrete random variable?
= One whose value depends on chance and that takes only separate values.
## 5.2
? What do the probabilities of a discrete random variable add up to?
= 1
? What is $F(x_0)$, the cumulative distribution function?
= $P(X \leq x_0)$, the running total of the probabilities
? $X$ takes whole-number values. Write $P(X = 3)$ using $F$.
= $F(3) - F(2)$
? $X$ takes the values 1, 2, 3, 4. Write $P(X \geq 2)$ and $P(1 < X \leq 3)$ using $F$.
= $1 - F(1)$ and $F(3) - F(1)$
## 5.3
? Write $E(X)$ and $Var(X)$ for a discrete random variable.
= $E(X) = \sum x\,P(X = x)$
$Var(X) = E(X^2) - [E(X)]^2$
? Write $E(aX + b)$ and $Var(aX + b)$.
= $aE(X) + b$ and $a^2\,Var(X)$
? $Var(X) = 3$. Find $Var(3 - 2X)$.
= $(-2)^2 \times 3 = 12$
? How do you find $E(X^2)$?
= Square each $x$, multiply by its probability, and add.
## 5.4
? What are $E(X)$ and $Var(X)$ for a discrete uniform distribution on $1, 2, \ldots, n$?
= $E(X) = \dfrac{n + 1}{2}$ and $Var(X) = \dfrac{n^2 - 1}{12}$
? $X$ is the score on a fair six-sided dice. Find $E(X)$ and $Var(X)$.
= $3.5$ and $\dfrac{35}{12}$
## 6.1
? What does $X \sim N(\mu, \sigma^2)$ mean?
= $X$ is Normal with mean $\mu$ and variance $\sigma^2$.
? How do you standardise a Normal variable?
= $Z = \dfrac{X - \mu}{\sigma}$
? Write $P(Z > a)$, $P(Z < -a)$ and $P(a < Z < b)$ using $\Phi$.
= $1 - \Phi(a)$, $1 - \Phi(a)$ and $\Phi(b) - \Phi(a)$
? How do you find $\mu$ or $\sigma$ from a probability?
= Find $z$ in the percentage points table (negative below the mean), then solve $\dfrac{x - \mu}{\sigma} = z$.
? Give three features of the Normal curve.
= Bell-shaped, symmetrical about $\mu$, with mean = median = mode. The total area is 1.
