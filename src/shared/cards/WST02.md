## 1.1
? What conditions does a binomial model need?
= A fixed number of trials, two outcomes, the same probability each time, and independent trials.
? What conditions does a Poisson model need?
= Events happen singly, independently, and at a constant average rate. Write them in context.
? $X \sim B(n, p)$. Write $P(X = x)$.
= $\dbinom nx p^x(1 - p)^{n - x}$
? $X \sim Po(\lambda)$. Write $P(X = x)$.
= $e^{-\lambda}\dfrac{\lambda^x}{x!}$
? Calls arrive at 3 per hour. What is the distribution for 30 minutes?
= $Po(1.5)$
? How do you find $P(X \geq 5)$ and $P(X > 5)$ from tables of $P(X \leq x)$?
= $1 - P(X \leq 4)$ and $1 - P(X \leq 5)$
? How do you find $P(2 < X \leq 7)$ from tables of $P(X \leq x)$?
= $P(X \leq 7) - P(X \leq 2)$
## 1.2
? What are the mean and variance of $B(n, p)$?
= $np$ and $np(1 - p)$
? What are the mean and variance of $Po(\lambda)$?
= Both are $\lambda$.
? How can data suggest that a Poisson model fits?
= The mean and the variance are close.
## 1.3
? When can you approximate $B(n, p)$ with a Poisson, and which one?
= $n$ large and $p$ small. Use $Po(np)$, with no continuity correction.
? $n$ is large and $p$ is close to 1. How do you use a Poisson approximation?
= Count the failures, which have a small probability.
## 2.1
? What is $P(X = a)$ for a continuous random variable?
= 0. So $<$ and $\leq$ give the same answer.
? How do you find $P(a < X < b)$ from $f(x)$ and from $F(x)$?
= The area under $f(x)$ from $a$ to $b$, or $F(b) - F(a)$.
## 2.2
? What two rules must a probability density function obey?
= $f(x) \geq 0$, and the total area under it is 1.
? How do you find an unknown constant in $f(x)$?
= Set the total area of all the parts equal to 1.
? What is $F(x)$ below and above the range of $X$?
= 0 below and 1 above
## 2.3
? How do you get $f(x)$ from $F(x)$, and $F(x)$ from $f(x)$?
= Differentiate $F(x)$. Integrate $f(x)$ from the lower end to $x$.
? $f(x)$ has two parts. What do you add when you find $F(x)$ for the second part?
= The value of $F$ at the end of the first part.
## 2.4
? Write $E(X)$ and $\text{Var}(X)$ for a continuous random variable.
= $E(X) = \displaystyle\int x f(x)\,dx$
$\text{Var}(X) = \displaystyle\int x^2f(x)\,dx - \mu^2$
? The graph of $f(x)$ is symmetrical. What is the mean?
= The line of symmetry. No integration is needed.
? $Y = X^2$. Write $E(Y)$ using the mean and variance of $X$.
= $\text{Var}(X) + [E(X)]^2$
## 2.5
? How do you find the median and quartiles from $F(x)$?
= Solve $F(m) = 0.5$, $F(Q_1) = 0.25$ and $F(Q_3) = 0.75$.
? How do you find the mode of a continuous random variable?
= Find the $x$ where $f(x)$ is highest: solve $f'(x) = 0$, or check the ends.
? How do you show that a median is 1.98 to 2 decimal places?
= Work out $F(1.975)$ and $F(1.985)$. One is below 0.5 and one is above.
? What do the mean, median and mode show about skew?
= mean < median < mode: negative. mean > median > mode: positive.
## 3.1
? $X \sim U[a, b]$. Write $f(x)$, the mean and the variance.
= $f(x) = \dfrac{1}{b - a}$, mean $\frac12(a + b)$, variance $\frac{1}{12}(b - a)^2$
? $X \sim U[a, b]$. Write $F(x)$ for $a \leq x \leq b$.
= $\dfrac{x - a}{b - a}$
? $X \sim U[2, 10]$. Find $P(3 < X < 5)$, the mean and the variance.
= $\frac28 = 0.25$, 6 and $\frac{64}{12} = \frac{16}{3}$
? A stick of length $L$ is cut at random. When is the shorter piece less than 3?
= When $X < 3$ or $X > L - 3$, where $X \sim U[0, L]$ is the length on one side.
## 3.2
? When can you approximate $B(n, p)$ with a Normal, and which one?
= $n$ large and $p$ close to 0.5. Use $N(np, np(1 - p))$ with a continuity correction.
? When can you approximate $Po(\lambda)$ with a Normal, and which one?
= $\lambda$ large. Use $N(\lambda, \lambda)$ with a continuity correction.
? Apply the continuity correction to $P(X \leq 5)$ and $P(X < 5)$.
= $P(Y < 5.5)$ and $P(Y < 4.5)$
? Apply the continuity correction to $P(X \geq 5)$ and $P(X > 5)$.
= $P(Y > 4.5)$ and $P(Y > 5.5)$
? Why does a Normal approximation need a continuity correction?
= The Normal is continuous and the first distribution is discrete.
## 4.1
? What are a population and a census?
= Population: all the members or items you want to study. Census: data from every member.
? What are a sampling unit and a sampling frame?
= Sampling unit: one individual member. Sampling frame: a list of all the members.
? Give one advantage and one disadvantage of a census.
= Advantage: accurate and unbiased. Disadvantage: takes a long time and is expensive.
? Give one advantage and one disadvantage of a sample.
= Advantage: quicker and cheaper. Disadvantage: may be biased or not represent the population.
? When must you use a sample and not a census?
= When testing destroys the item.
## 4.2
? What is a statistic?
= A quantity worked out from the observations in a sample only, with no unknown parameters.
? What is the sampling distribution of a statistic?
= All the values of the statistic and their probabilities.
? How many orders are there of (1, 1, 2) and of (1, 2, 5)?
= 3 and 6
? Is $\sum(x - \mu)^2$ a statistic when $\mu$ is unknown?
= No. It contains an unknown parameter.
## 4.3
? What are the null and alternative hypotheses?
= $H_0$: what you assume is true, with $=$. $H_1$: what you suspect, with $<$, $>$ or $\neq$.
? What is a test statistic?
= The value from the sample that you use to decide.
## 4.4
? What is a critical region?
= The values of the test statistic that make you reject $H_0$.
? What is the actual significance level?
= The probability of being in the critical region when $H_0$ is true. Add both tails for a two-tailed test.
? How do you find the upper tail $P(X \geq c)$ from tables?
= $1 - P(X \leq c - 1)$
? How do you write a critical region with two tails?
= With "or", such as $X \leq 2$ or $X \geq 11$.
## 4.5
? When is a test two-tailed, and how do you use the significance level?
= When the question says "changed" or "different", so $H_1$ has $\neq$. Put half in each tail.
? Which words show a one-tailed test?
= Increased, more than, decreased, fewer than, reduced.
## 4.6
? What are the steps of a test for a proportion?
= Hypotheses with $p$, distribution under $H_0$, probability of the value or more extreme, compare with the level, decide, conclude in context.
? Which probability do you find if the observed value $x$ is above the mean?
= $P(X \geq x) = 1 - P(X \leq x - 1)$
? The probability is smaller than the significance level. What do you conclude?
= Reject $H_0$. The result is significant, and there is evidence for $H_1$ in context.
? A shop has a mean of 6 sales a week and you test a four-week sample. What is $\lambda$ under $H_0$?
= 24
