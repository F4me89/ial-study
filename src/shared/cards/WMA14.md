## 1.1
? What are the steps of a proof by contradiction?
= Assume the opposite in full. Use logic step by step. Reach something impossible. Conclude that the assumption is false, so the statement is true.
? What do you assume to prove that $\sqrt2$ is irrational?
= $\sqrt2 = \dfrac ab$, where $a$ and $b$ are integers with no common factor.
? Prove that $\sqrt2$ is irrational, after assuming $\sqrt2 = \dfrac ab$ in lowest terms.
= $a^2 = 2b^2$, so $a$ is even: $a = 2k$. Then $b^2 = 2k^2$, so $b$ is even. Both have a factor 2, a contradiction.
? Prove that there are infinitely many primes.
= Assume a finite list $p_1, \ldots, p_n$. Let $N = p_1p_2\cdots p_n + 1$. Dividing by any of them leaves 1, so $N$ has a prime factor not in the list. Contradiction.
? What is the opposite of "$f(x) \geq 2$ for all $x > 0$"?
= There exists an $x > 0$ with $f(x) < 2$.
## 2.1
? Write the partial fraction form for denominator $(x + a)(x + b)$.
= $\dfrac{A}{x + a} + \dfrac{B}{x + b}$
? Write the partial fraction form for denominator $(x + a)(x + b)^2$.
= $\dfrac{A}{x + a} + \dfrac{B}{x + b} + \dfrac{C}{(x + b)^2}$
? What do you do first if the fraction is improper?
= Divide, or add a quotient to the partial fractions.
? How do you find the constants in partial fractions?
= Multiply by the whole denominator, then substitute values of $x$ that make brackets zero. Compare coefficients for any that are left.
? Write $\dfrac{5x + 1}{(x - 1)(x + 2)}$ in partial fractions.
= $5x + 1 = A(x + 2) + B(x - 1)$, so $A = 2$, $B = 3$: $\dfrac{2}{x - 1} + \dfrac{3}{x + 2}$
## 3.1
? How do you change parametric equations with $\sin t$ and $\cos t$ to Cartesian form?
= Make $\sin t$ and $\cos t$ the subjects and use $\sin^2 t + \cos^2 t \equiv 1$.
? What curve is $x = a + r\cos t$, $y = b + r\sin t$?
= A circle with centre $(a, b)$ and radius $r$.
? How are the domain and range of a Cartesian curve found from its parametric equations?
= Domain: the range of $x$ values. Range: the range of $y$ values.
? How do you find where a parametric curve crosses the x-axis?
= Put $y = 0$, find $t$, then find $x$.
? $x = 2t$, $y = t^2 + 1$. Find the Cartesian equation.
= $t = \dfrac x2$, so $y = \dfrac{x^2}{4} + 1$
## 4.1
? Write the first four terms of $(1 + x)^n$ for $|x| < 1$.
= $1 + nx + \dfrac{n(n - 1)}{2!}x^2 + \dfrac{n(n - 1)(n - 2)}{3!}x^3$
? How do you start to expand $(a + bx)^n$ when $n$ is negative or a fraction?
= Take out $a$: $a^n\left(1 + \dfrac{bx}{a}\right)^n$
? When is the expansion of $(a + bx)^n$ valid, for $n$ negative or a fraction?
= $|x| < \left|\dfrac ab\right|$
? Expand $\dfrac{1}{1 - x}$ up to $x^3$.
= $1 + x + x^2 + x^3$, for $|x| < 1$
? Two series are added or multiplied. When is the result valid?
= In the smaller of the two ranges.
? Expand $\sqrt{4 + x}$ up to the term in $x$.
= $2\left(1 + \dfrac x4\right)^{\frac12} = 2 + \dfrac x4$
## 5.1
? Differentiate $y^3$ with respect to $x$.
= $3y^2\dfrac{dy}{dx}$
? Differentiate $xy$ with respect to $x$.
= $y + x\dfrac{dy}{dx}$
? What are the steps of implicit differentiation?
= Differentiate every term with respect to $x$, collect the $\dfrac{dy}{dx}$ terms, factorise and divide.
? How do you find $\dfrac{dy}{dx}$ from parametric equations?
= $\dfrac{dy}{dx} = \dfrac{dy/dt}{dx/dt}$
? When is a tangent to a curve parallel to the x-axis, and when to the y-axis?
= x-axis: the numerator of $\dfrac{dy}{dx}$ is 0. y-axis: the denominator is 0.
? $x^2 + y^2 = 25$. Find $\dfrac{dy}{dx}$.
= $2x + 2y\dfrac{dy}{dx} = 0$, so $\dfrac{dy}{dx} = -\dfrac xy$
? $x = t^2$, $y = t^3$. Find $\dfrac{dy}{dx}$.
= $\dfrac{3t^2}{2t} = \dfrac{3t}{2}$
## 5.2
? You know $\dfrac{dV}{dt}$ and want $\dfrac{dr}{dt}$. What do you write?
= $\dfrac{dr}{dt} = \dfrac{dr}{dV} \times \dfrac{dV}{dt}$
? Write the volume and surface area of a sphere.
= $\frac43\pi r^3$ and $4\pi r^2$
? Write the volume of a cone and its curved surface area.
= $\frac13\pi r^2h$ and $\pi rl$
? $h$ decreases at a rate proportional to $\sqrt h$. Write the differential equation.
= $\dfrac{dh}{dt} = -k\sqrt h$, with $k > 0$
? Water flows in at 40 and out at $0.2V$. Write the differential equation.
= $\dfrac{dV}{dt} = 40 - 0.2V$
? The radius of a sphere grows. Show how $\dfrac{dr}{dt}$ depends on $\dfrac{dV}{dt}$.
= $\dfrac{dV}{dr} = 4\pi r^2$, so $\dfrac{dr}{dt} = \dfrac{1}{4\pi r^2}\dfrac{dV}{dt}$
## 6.1
? Write the volume when a region is rotated through $2\pi$ about the x-axis.
= $$V = \pi\int_a^b y^2\,dx$$
? How do you find the volume between two curves rotated about the x-axis?
= $\displaystyle\pi\int (y_1^2 - y_2^2)\,dx$. Square each one separately.
? $y = 3\sqrt x$ from $x = 0$ to $2$ is rotated about the x-axis. Find the volume.
= $\displaystyle\pi\int_0^2 9x\,dx = \pi\left[\frac{9x^2}{2}\right]_0^2 = 18\pi$
## 6.2
? What are the steps of integration by substitution?
= Find $\dfrac{du}{dx}$, replace $dx$, replace every $x$, change the limits, then integrate in $u$.
? Write the formula for integration by parts.
= $$\int u\frac{dv}{dx}\,dx = uv - \int v\frac{du}{dx}\,dx$$
? What do you choose for $u$ in $\int x^n\ln x\,dx$ and in $\int xe^{kx}\,dx$?
= $\ln x$, and $x$
? Find $\displaystyle\int \ln x\,dx$.
= Use parts with $1 \times \ln x$: $x\ln x - x + c$
? Find $\displaystyle\int xe^x\,dx$.
= $xe^x - e^x + c$
? How do you find $\displaystyle\int e^x\sin x\,dx$?
= Use parts twice. The first integral comes back, so call it $I$ and solve for $I$.
## 6.3
? Integrate $\dfrac{A}{ax + b}$.
= $\dfrac Aa\ln|ax + b| + c$
? Integrate $\dfrac{A}{(ax + b)^2}$.
= $-\dfrac{A}{a(ax + b)} + c$
? Find $\displaystyle\int \frac{1}{5 - x}\,dx$.
= $-\ln|5 - x| + c$
? How do you integrate a fraction with two linear factors on the bottom?
= Split it into partial fractions and integrate each part.
? Simplify $\ln 6 - \ln 2$.
= $\ln 3$
## 6.4
? How do you solve a separable differential equation?
= Put all $y$ with $dy$ and all $x$ with $dx$, integrate both sides, add $+\,c$ at once, then use the condition.
? What is the difference between a general and a particular solution?
= The general solution keeps $c$. The particular solution has $c$ found from a condition.
? $\ln|y| = f(x) + c$. Write $y$ in terms of $x$.
= $y = Ae^{f(x)}$, where the constant becomes a multiplier
? Solve $\dfrac{dy}{dx} = ky$.
= $y = Ae^{kx}$
? How do you find the limiting value of $V$ if $\dfrac{dV}{dt} = 40 - 0.2V$?
= Put $\dfrac{dV}{dt} = 0$, so $V = 200$.
? Find $\displaystyle\int \frac{1}{40 - 0.2V}\,dV$.
= $-5\ln|40 - 0.2V| + c$
## 6.5
? Write the area under a parametric curve.
= $$A = \int_{t_1}^{t_2} y\,\frac{dx}{dt}\,dt$$
? Write the volume of revolution about the x-axis for a parametric curve.
= $$V = \pi\int_{t_1}^{t_2} y^2\,\frac{dx}{dt}\,dt$$
? What must you change besides $y$ and $dx$ in a parametric integral?
= The limits, from $x$ values to $t$ values.
## 7.1
? How do you write $a\mathbf i + b\mathbf j + c\mathbf k$ as a column vector?
= $\begin{pmatrix} a \\ b \\ c \end{pmatrix}$
## 7.2
? Write the magnitude of $\mathbf a = \begin{pmatrix} a_1 \\ a_2 \\ a_3 \end{pmatrix}$.
= $|\mathbf a| = \sqrt{a_1^2 + a_2^2 + a_3^2}$
? How do you find a unit vector in the direction of $\mathbf a$?
= $\dfrac{\mathbf a}{|\mathbf a|}$
? How do you find a vector of length 10 parallel to $\mathbf a$?
= $\pm 10 \times \dfrac{\mathbf a}{|\mathbf a|}$
## 7.3
? How do you show that two vectors are parallel?
= One is a scalar multiple of the other.
? How do you show that A, B and C lie on one line?
= $\overrightarrow{AB} = k\overrightarrow{BC}$, so they are parallel, and they share the point B.
? ABCD is a parallelogram. Which vectors are equal?
= $\overrightarrow{AB} = \overrightarrow{DC}$ and $\overrightarrow{AD} = \overrightarrow{BC}$
## 7.4
? Write $\overrightarrow{AB}$ with position vectors.
= $\mathbf b - \mathbf a$ (end minus start)
? Write the position vector of the midpoint of AB.
= $\frac12(\mathbf a + \mathbf b)$
? P divides AB so that AP : PB = $m : n$. Find $\overrightarrow{OP}$.
= $\mathbf a + \dfrac{m}{m + n}\overrightarrow{AB}$
## 7.5
? How do you find the distance between two points in three dimensions?
= Find $\overrightarrow{AB}$, then its magnitude.
$d^2 = (x_1 - x_2)^2 + (y_1 - y_2)^2 + (z_1 - z_2)^2$
## 7.6
? Write the vector equation of a line, and say what each part means.
= $\mathbf r = \mathbf a + \lambda\mathbf b$. $\mathbf a$: the position vector of a point on it. $\mathbf b$: its direction. $\lambda$: a scalar.
? Write the line through C and D.
= $\mathbf r = \mathbf c + \lambda(\mathbf d - \mathbf c)$
? How do you find where two lines meet?
= Use $\lambda$ and $\mu$, set the three parts equal, solve two equations and check in the third.
? What are skew lines, and how do you prove it?
= They are not parallel and do not meet. Show the directions are not multiples and that the third equation fails.
## 7.7
? Write the scalar product of $\mathbf a$ and $\mathbf b$ in components.
= $\mathbf a \cdot \mathbf b = a_1b_1 + a_2b_2 + a_3b_3$
? How do you find the angle between two vectors?
= $\cos\theta = \dfrac{\mathbf a \cdot \mathbf b}{|\mathbf a||\mathbf b|}$
? What does $\mathbf a \cdot \mathbf b = 0$ mean for non-zero vectors?
= They are perpendicular.
? Which vectors do you use for angle ABC?
= $\overrightarrow{BA}$ and $\overrightarrow{BC}$, both starting at B
? How do you find the shortest distance from A to a line with direction $\mathbf b$?
= Take a general point P on the line. Set $\overrightarrow{AP} \cdot \mathbf b = 0$, find $\lambda$, then find $|\overrightarrow{AP}|$.
? How do you find the area of triangle ABC with vectors?
= $\frac12|\overrightarrow{AB}||\overrightarrow{AC}|\sin A$
