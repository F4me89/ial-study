## 1.1
? What are the three parts of a proof?
= Start from what is given and state assumptions. Go step by step. End with a conclusion that repeats what was to be proved.
? How do you write an even number, an odd number and a multiple of 3?
= $2k$, $2k + 1$ and $3k$, where $k$ is an integer
? How do you write two different odd numbers in a proof?
= $2m + 1$ and $2n + 1$, with different letters
? How do you prove that $a^2 + b^2 \geq 2ab$ for real $a$ and $b$?
= $(a - b)^2 \geq 0$, so $a^2 - 2ab + b^2 \geq 0$, which gives $a^2 + b^2 \geq 2ab$.
## 1.2
? What is proof by exhaustion?
= Split into a complete list of cases and prove each one. Then state that all cases are covered.
? Which cases cover every integer when you prove something about multiples of 3?
= $3k$, $3k + 1$ and $3k + 2$
## 1.3
? How do you disprove a statement?
= Give one counter-example. Show the calculation and say why the statement fails.
## 2.1
? State the factor theorem.
= If $f\left(\frac ba\right) = 0$ then $(ax - b)$ is a factor of $f(x)$, and the reverse.
? State the remainder theorem.
= When $f(x)$ is divided by $(ax - b)$ the remainder is $f\left(\frac ba\right)$.
? What do you substitute to test the factors $(x + 3)$ and $(2x - 1)$?
= $x = -3$ and $x = \frac12$
? How do you factorise a cubic with one known factor?
= Divide by the factor to get a quadratic, then factorise the quadratic.
? A cubic is $(x - 2)$ times a quadratic with $b^2 - 4ac < 0$. How many real roots does it have?
= One, $x = 2$.
? $(x + 3)$ is a factor of $f(x)$. $f(x)$ divided by $(x - 1)$ leaves 5. Write two equations.
= $f(-3) = 0$ and $f(1) = 5$
## 3.1
? Write the equation of a circle with centre $(a, b)$ and radius $r$.
= $$(x - a)^2 + (y - b)^2 = r^2$$
? Find the centre and radius of $x^2 + y^2 - 6x + 4y - 12 = 0$.
= $(x - 3)^2 + (y + 2)^2 = 25$, so centre $(3, -2)$ and radius 5.
? How do you find the tangent to a circle at a point $P$?
= Find the gradient of the radius to $P$. The tangent gradient is $-1 \div$ that. Use the point $P$.
? What does an angle in a semicircle equal, and what does the reverse tell you?
= 90°. If angle $APB = 90°$ with $A$, $B$, $P$ on the circle, $AB$ is a diameter.
? A chord is a distance $d$ from the centre of a circle of radius $r$. How long is it?
= $2\sqrt{r^2 - d^2}$
? What does the perpendicular from the centre do to a chord?
= It bisects the chord.
? How do you know if a line meets a circle twice, once or never?
= Substitute the line into the circle. $b^2 - 4ac > 0$: twice. $= 0$: tangent. $< 0$: never.
## 4.1
? When is a sequence increasing, decreasing or periodic?
= Increasing: $u_{n+1} > u_n$ for all $n$. Decreasing: $u_{n+1} < u_n$ for all $n$. Periodic: the terms repeat.
? What is the order of a periodic sequence?
= The number of terms before it repeats.
? What is a recurrence relation?
= A rule that gives the next term from the one before, $u_{n+1} = f(u_n)$, with a first term.
## 4.2
? Write the nth term of an arithmetic sequence.
= $u_n = a + (n - 1)d$
? Write two formulas for the sum of an arithmetic series.
= $S_n = \frac n2[2a + (n - 1)d]$ and $S_n = \frac n2(a + l)$
? How do you prove the sum of an arithmetic series?
= Write $S_n$ forwards and backwards and add. Each of the $n$ pairs is $a + l$, so $2S_n = n(a + l)$.
? What is $1 + 2 + \ldots + n$?
= $\frac12 n(n + 1)$
## 4.3
? How many terms are there in $\displaystyle\sum_{r=m}^{n} u_r$?
= $n - m + 1$
## 4.4
? Write the nth term and the sum of $n$ terms of a geometric series.
= $u_n = ar^{n-1}$
$S_n = \dfrac{a(1 - r^n)}{1 - r}$
? Write the sum to infinity of a geometric series, with its condition.
= $S_\infty = \dfrac{a}{1 - r}$, for $|r| < 1$
? How do you prove the sum of a geometric series?
= Write $S_n$ and $rS_n$ and subtract: $S_n - rS_n = a - ar^n$. Factorise and divide by $1 - r$.
? $p$, $q$ and $s$ are three terms in a row of a geometric series. What equation links them?
= $\dfrac qp = \dfrac sq$, so $q^2 = ps$
? What is $r$ for an increase of 4% a year, and for a decrease of 15%?
= $1.04$ and $0.85$
? You divide an inequality by $\log r$ with $0 < r < 1$. What changes?
= $\log r$ is negative, so the inequality sign reverses.
## 4.5
? Write the general term in the expansion of $(a + b)^n$.
= $\dbinom nr a^{n-r}b^r$
? What is $\dbinom nr$?
= $\dfrac{n!}{r!(n - r)!}$
? Find the coefficient of $x^2$ in $(2 + 3x)^4$.
= $\dbinom42 \times 2^2 \times 3^2 = 6 \times 4 \times 9 = 216$
? How many terms are there in $(a + b)^n$ for a positive integer $n$?
= $n + 1$
? How do you use an expansion of $(p + qx)^n$ to estimate a number?
= Choose $x$ so that $p + qx$ equals the base of the number, then substitute that $x$.
## 5.1
? Describe the graph of $y = a^x$.
= It passes through $(0, 1)$, is always above the x-axis, and has asymptote $y = 0$. It increases if $a > 1$ and decreases if $0 < a < 1$.
## 5.2
? What does $\log_a n = x$ mean?
= $a^x = n$
? Write the three laws of logs.
= $\log_a x + \log_a y = \log_a(xy)$
$\log_a x - \log_a y = \log_a\left(\frac xy\right)$
$k\log_a x = \log_a(x^k)$
? What are $\log_a a$ and $\log_a 1$?
= 1 and 0
? Write the change of base formula.
= $\log_a x = \dfrac{\log_b x}{\log_b a}$
? Solve $\log_2 x + \log_2 4 = 5$.
= $\log_2 4x = 5$, so $4x = 32$ and $x = 8$.
? Why must you check the answers to a log equation?
= You can only take the log of a positive number, so some answers may be rejected.
## 5.3
? Solve $a^x = b$.
= $x = \dfrac{\log b}{\log a}$
? How do you solve $2^{2x} - 6(2^x) + 8 = 0$?
= Let $u = 2^x$: $u^2 - 6u + 8 = 0$, so $u = 2$ or $4$ and $x = 1$ or $2$.
? Write $3^{x+1}$ in terms of $u = 3^x$.
= $3u$
## 6.1
? Write the two trigonometric identities in P2.
= $\sin^2\theta + \cos^2\theta \equiv 1$
$\tan\theta \equiv \dfrac{\sin\theta}{\cos\theta}$
? How do you prove a trigonometric identity?
= Start with one side and change it step by step until it is the other side.
## 6.2
? PV is the calculator value. What is the second solution in 0° to 360° for sin, cos and tan?
= sin: $180° -$ PV
cos: $360° -$ PV
tan: PV $+\ 180°$
? What do you do first when solving $\sin(2x + 30°) = k$?
= Change the interval to match the bracket.
? Why must you not divide an equation by $\sin\theta$?
= You lose the solutions where $\sin\theta = 0$. Take it out as a factor.
? An equation has $\sin^2\theta$ and $\cos\theta$. What do you do?
= Replace $\sin^2\theta$ with $1 - \cos^2\theta$ to get a quadratic in $\cos\theta$.
## 7.1
? What is true at a stationary point?
= $\dfrac{dy}{dx} = 0$
? How does $\dfrac{d^2y}{dx^2}$ show the type of a stationary point?
= Positive: minimum. Negative: maximum. Zero: the test does not decide.
? When is a function increasing, and when decreasing?
= Increasing: $f'(x) > 0$. Decreasing: $f'(x) < 0$.
? What are the steps of an optimisation problem?
= Write the quantity, use the fixed amount to remove one variable, differentiate, set to 0, solve, and show it is a maximum or minimum.
? Differentiate $\dfrac{250}{x}$.
= $-\dfrac{250}{x^2}$
## 8.1
? How do you work out a definite integral?
= Integrate, then do the value at the upper limit minus the value at the lower limit.
$$\int_a^b f'(x)\,dx = f(b) - f(a)$$
? $\displaystyle\int_1^4 f(x)\,dx = 10$. Find $\displaystyle\int_1^4 (f(x) + 2)\,dx$.
= $10 + 2 \times 3 = 16$
## 8.2
? What does a definite integral give when the curve is below the x-axis?
= A negative value. The area is the positive value.
? A curve crosses the x-axis between the limits. How do you find the total area?
= Integrate each part separately and add the positive values.
? How do you find the area between two curves?
= Find where they meet, then $\displaystyle\int_a^b (\text{top} - \text{bottom})\,dx$.
## 8.3
? Write the trapezium rule.
= $$\tfrac12 h\{(y_0 + y_n) + 2(y_1 + \ldots + y_{n-1})\}, \quad h = \frac{b - a}{n}$$
? You have 5 y-values for the trapezium rule. How many strips are there?
= 4
? When does the trapezium rule overestimate?
= When the curve bends upwards, because the trapezia lie above it.
? How do you get a better estimate from the trapezium rule?
= Use more strips.
