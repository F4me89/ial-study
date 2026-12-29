## 1.1
? Why must you not multiply an inequality by $x - 3$?
= It may be negative. Multiply by $(x - 3)^2$, which is not negative.
? Which values are critical values in $\dfrac{x}{x - 2} > \dfrac{3}{x}$?
= The solutions of the equation, and $x = 2$ and $x = 0$, which make a denominator zero.
? How do you solve an inequality with a modulus?
= Sketch both sides, solve with the inside positive and negative, reject values that do not fit, then read the regions.
? When can you square both sides of an inequality?
= Only if both sides are positive or zero.
? Solve $\dfrac{1}{x - 1} > 1$.
= $(x - 1) > (x - 1)^2$, so $(x - 1)(x - 2) < 0$ and $1 < x < 2$.
## 2.1
? What is $\displaystyle\sum_{r=1}^{n}\left[f(r) - f(r + 1)\right]$?
= $f(1) - f(n + 1)$
? How do you use the method of differences?
= Write the term as a difference, write out rows at the start and the end, cancel, and add what is left.
? How many terms are left at each end for $\dfrac1r - \dfrac{1}{r + 2}$?
= 2 at the start and 2 at the end
? Find $\displaystyle\sum_{r=1}^{n}\frac{1}{r(r + 1)}$.
= $\dfrac1r - \dfrac{1}{r + 1}$ gives $1 - \dfrac{1}{n + 1} = \dfrac{n}{n + 1}$
? How do you find a sum from $n + 1$ to $2n$?
= The sum to $2n$ minus the sum to $n$
## 3.1
? Write Euler's relation.
= $e^{i\theta} = \cos\theta + i\sin\theta$
? Multiply and divide $r_1e^{i\theta_1}$ and $r_2e^{i\theta_2}$.
= $r_1r_2e^{i(\theta_1 + \theta_2)}$ and $\dfrac{r_1}{r_2}e^{i(\theta_1 - \theta_2)}$
? Write $\cos\theta$ and $\sin\theta$ with $e^{i\theta}$.
= $\cos\theta = \frac12\left(e^{i\theta} + e^{-i\theta}\right)$
$\sin\theta = \frac{1}{2i}\left(e^{i\theta} - e^{-i\theta}\right)$
? What are $e^{i\pi}$ and $e^{i\frac\pi2}$?
= $-1$ and $i$
? $z = re^{i\theta}$. What is $z^*$?
= $re^{-i\theta}$
## 3.2
? State de Moivre's theorem.
= $\left[r(\cos\theta + i\sin\theta)\right]^n = r^n(\cos n\theta + i\sin n\theta)$
? How do you write $\cos n\theta$ in powers of $\cos\theta$?
= Expand $(\cos\theta + i\sin\theta)^n$, compare real parts, and use $\sin^2\theta = 1 - \cos^2\theta$.
? $z = \cos\theta + i\sin\theta$. Simplify $z^n + \dfrac{1}{z^n}$ and $z^n - \dfrac{1}{z^n}$.
= $2\cos n\theta$ and $2i\sin n\theta$
? How do you solve $z^n = re^{i\theta}$?
= $z = r^{\frac1n}e^{i\frac{\theta + 2k\pi}{n}}$ for $n$ values of $k$
? How do the $n$th roots of a complex number look on an Argand diagram?
= They are on a circle about O, equally spaced by $\dfrac{2\pi}{n}$.
? Write $\cos^3\theta$ in multiple angles.
= $\frac14(\cos3\theta + 3\cos\theta)$
## 3.3
? What is the locus $|z - a| = b$?
= A circle with centre $a$ and radius $b$.
? What is the locus $|z - a| = |z - b|$?
= The perpendicular bisector of the line from $a$ to $b$.
? What is the locus $|z - a| = k|z - b|$ with $k > 0$ and $k \neq 1$?
= A circle. Put $z = x + yi$ to find it.
? What is the locus $\arg(z - a) = \beta$?
= A half-line from $a$ at angle $\beta$ to the positive real direction, with $a$ not included.
? What is the locus $\arg\left(\dfrac{z - a}{z - b}\right) = \beta$, for $0 < \beta < \pi$?
= An arc of a circle with ends $a$ and $b$, not included. Major arc if $\beta < \frac\pi2$, semicircle if $\beta = \frac\pi2$, minor arc if $\beta > \frac\pi2$.
? How do you find the greatest and least $|z|$ on a circle that does not contain O?
= Distance from O to the centre, plus and minus the radius.
## 3.4
? What do $w = z + a$, $w = kz$ ($k > 0$) and $w = e^{i\theta}z$ do?
= Translation by $a$. Enlargement, scale factor $k$, centre O. Rotation by $\theta$ about O.
? What does $w = z^2$ do to the modulus and argument?
= The modulus is squared and the argument is doubled.
? $w = \dfrac{az + b}{cz + d}$ and $|z| = k$. How do you find the locus of $w$?
= Make $z$ the subject, take the modulus of both sides, set it equal to $k$, then put $w = u + vi$.
## 4.1
? How do you solve $\dfrac{dy}{dx} = f(x)g(y)$?
= $\displaystyle\int\frac{1}{g(y)}\,dy = \int f(x)\,dx$, with one constant
? What is a family of solution curves?
= One curve for each value of the constant in the general solution.
## 4.2
? What is the integrating factor for $\dfrac{dy}{dx} + Py = Q$?
= $I = e^{\int P\,dx}$
? What do you write after finding the integrating factor $I$?
= $Iy = \displaystyle\int IQ\,dx$
? What are the integrating factors for $P = \dfrac nx$, $P = \tan x$ and $P = \cot x$?
= $x^n$, $\sec x$ and $\sin x$
? What must you do before you find $P$ for an integrating factor?
= Divide so that $\dfrac{dy}{dx}$ has coefficient 1.
## 4.3
? $y = vx$, where $v$ depends on $x$. Find $\dfrac{dy}{dx}$.
= $v + x\dfrac{dv}{dx}$
? $z = y^{-2}$. Find $\dfrac{dz}{dx}$.
= $-2y^{-3}\dfrac{dy}{dx}$
## 5.1
? What is the general solution of a second order equation made of?
= Complementary function + particular integral
? The auxiliary equation has two different real roots $m_1$ and $m_2$. Write the complementary function.
= $Ae^{m_1x} + Be^{m_2x}$
? The auxiliary equation has equal roots $m$. Write the complementary function.
= $(A + Bx)e^{mx}$
? The auxiliary equation has roots $p \pm qi$. Write the complementary function.
= $e^{px}(A\cos qx + B\sin qx)$
? Which particular integral do you try for $ke^{px}$, for $A + Bx$ and for $\sin\omega x$?
= $\lambda e^{px}$; $\lambda + \mu x$; $\lambda\cos\omega x + \mu\sin\omega x$
? Your trial for the particular integral is already in the complementary function. What do you do?
= Multiply it by $x$, or by $x^2$ if that is there too.
? When do you find A and B from the given conditions?
= Last, from the full general solution.
## 5.2
? $x = e^t$. Write $x\dfrac{dy}{dx}$ and $x^2\dfrac{d^2y}{dx^2}$ in terms of $t$.
= $x\dfrac{dy}{dx} = \dfrac{dy}{dt}$ and $x^2\dfrac{d^2y}{dx^2} = \dfrac{d^2y}{dt^2} - \dfrac{dy}{dt}$
## 6.1
? How do you find higher derivatives for a series?
= Differentiate again and again, simplify each time, then put in the value of $x$.
## 6.2
? Write the Maclaurin series of $f(x)$ up to $x^3$.
= $f(0) + xf'(0) + \dfrac{x^2}{2!}f''(0) + \dfrac{x^3}{3!}f'''(0)$
? Write the Maclaurin series of $e^x$, $\sin x$ and $\cos x$ (first three terms that are not 0).
= $1 + x + \dfrac{x^2}{2}$
$x - \dfrac{x^3}{6} + \dfrac{x^5}{120}$
$1 - \dfrac{x^2}{2} + \dfrac{x^4}{24}$
? Write the Maclaurin series of $\ln(1 + x)$ up to $x^3$, and say when it is valid.
= $x - \dfrac{x^2}{2} + \dfrac{x^3}{3}$, for $-1 < x \leq 1$
## 6.3
? Write the Taylor series of $f(x)$ about $x = a$ up to the squared term.
= $f(a) + (x - a)f'(a) + \dfrac{(x - a)^2}{2!}f''(a)$
? Where is a Taylor series about $x = a$ most accurate?
= Near $x = a$.
## 6.4
? How do you find a series solution of a differential equation?
= Use the equation to find the next derivative at $x_0$, differentiate the equation again, put in the numbers, repeat, then put the values in a Taylor series.
? Differentiate $y^2$ and $y\dfrac{dy}{dx}$ with respect to $x$.
= $2y\dfrac{dy}{dx}$ and $\left(\dfrac{dy}{dx}\right)^2 + y\dfrac{d^2y}{dx^2}$
? Differentiate $x\dfrac{dy}{dx}$ with respect to $x$.
= $\dfrac{dy}{dx} + x\dfrac{d^2y}{dx^2}$
## 7.1
? How do you change between polar and Cartesian coordinates?
= $x = r\cos\theta$, $y = r\sin\theta$, $r^2 = x^2 + y^2$, $\tan\theta = \dfrac yx$
? What curves are $r = a$, $\theta = \alpha$ and $r = 2a\cos\theta$, for $a > 0$?
= Circle, centre O, radius $a$. Half-line from O. Circle through O with centre $(a, 0)$ and radius $a$.
? What shape is $r = a(1 + \cos\theta)$, for $a > 0$?
= A cardioid with its point at O, widest to the right.
? What shape is $r^2 = a^2\cos2\theta$?
= 2 loops, like a figure 8.
? What happens to a polar curve where $r$ would be negative, in this unit?
= There is no curve there.
## 7.2
? Write the area enclosed by a polar curve.
= $A = \dfrac12\displaystyle\int_\alpha^\beta r^2\,d\theta$
? Where is a tangent to a polar curve parallel or perpendicular to the initial line?
= Parallel: $\dfrac{d}{d\theta}(r\sin\theta) = 0$. Perpendicular: $\dfrac{d}{d\theta}(r\cos\theta) = 0$.
? How do you find the area shared by two polar curves?
= Find where they meet, split the region with the line from O to that point, and use the outer curve of each part.
