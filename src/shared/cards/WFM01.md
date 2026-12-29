## 1.1
? $z = a + bi$. What are $\text{Re}(z)$, $\text{Im}(z)$ and $z^*$?
= $a$, $b$ (no $i$) and $a - bi$
? $z = a + bi$. Find $|z|$.
= $\sqrt{a^2 + b^2}$
? What is $\arg z$?
= The angle from the positive real axis, anticlockwise, with $-\pi < \theta \leq \pi$.
? Write $z$ in modulus-argument form.
= $z = r(\cos\theta + i\sin\theta)$, with $r = |z|$ and $\theta = \arg z$
? $\alpha = \tan^{-1}\left|\dfrac ba\right|$. Write $\arg(a + bi)$ in each quadrant.
= 1st: $\alpha$
2nd: $\pi - \alpha$
3rd: $-(\pi - \alpha)$
4th: $-\alpha$
? Find the modulus and argument of $-1 + i$.
= $\sqrt2$ and $\dfrac{3\pi}{4}$
## 1.2
? How do you divide complex numbers?
= Multiply top and bottom by the conjugate of the bottom.
? $z = a + bi$. Find $zz^*$.
= $a^2 + b^2 = |z|^2$
? What are $i^2$, $i^3$ and $i^4$?
= $-1$, $-i$ and $1$
? Write $|z_1z_2|$ and $\left|\dfrac{z_1}{z_2}\right|$ using $|z_1|$ and $|z_2|$.
= $|z_1||z_2|$ and $\dfrac{|z_1|}{|z_2|}$
? How do you find the square roots of $p + qi$?
= Let $(a + bi)^2 = p + qi$. Then $a^2 - b^2 = p$ and $2ab = q$. Solve for real $a$ and $b$.
? How do you solve an equation with $z$ and $z^*$?
= Put $z = x + yi$ and $z^* = x - yi$, then compare real parts and imaginary parts.
? Write $\dfrac{1}{1 + i}$ in the form $a + bi$.
= $\dfrac{1 - i}{2} = \dfrac12 - \dfrac12 i$
## 1.3
? How are $z$ and $z^*$ linked on an Argand diagram?
= They are reflections in the real axis.
? What is $|z_1 - z_2|$ on an Argand diagram?
= The distance between the two points.
## 1.4
? How do you solve a quadratic with $b^2 - 4ac < 0$?
= Use the formula with $\sqrt{-k} = i\sqrt k$, or complete the square.
? Solve $z^2 + 2z + 10 = 0$.
= $(z + 1)^2 = -9$, so $z = -1 \pm 3i$.
## 1.5
? $p + qi$ is a root of a polynomial with real coefficients. What else is a root?
= $p - qi$
? What kinds of roots can a cubic with real coefficients have?
= 3 real, or 1 real and 1 conjugate pair.
## 1.6
? Write the quadratic with roots $p \pm qi$.
= $z^2 - 2pz + (p^2 + q^2) = 0$
? You know one complex root of a cubic or quartic. How do you find the others?
= Use the conjugate to make a quadratic factor, divide to get the other factor, then solve it.
? Write the quadratic with roots $5 \pm i$.
= $z^2 - 10z + 26 = 0$
## 2.1
? $ax^2 + bx + c = 0$ has roots $\alpha$ and $\beta$. Write $\alpha + \beta$ and $\alpha\beta$.
= $-\dfrac ba$ and $\dfrac ca$
## 2.2
? Write $\alpha^2 + \beta^2$ with the sum and product of the roots.
= $(\alpha + \beta)^2 - 2\alpha\beta$
? Write $\alpha^3 + \beta^3$ with the sum and product of the roots.
= $(\alpha + \beta)^3 - 3\alpha\beta(\alpha + \beta)$
? Write $\dfrac1\alpha + \dfrac1\beta$ with the sum and product of the roots.
= $\dfrac{\alpha + \beta}{\alpha\beta}$
? Write $(\alpha - \beta)^2$ with the sum and product of the roots.
= $(\alpha + \beta)^2 - 4\alpha\beta$
## 2.3
? How do you form a quadratic equation from its roots?
= $x^2 - (\text{sum})x + (\text{product}) = 0$
? $x^2 - 3x + 5 = 0$ has roots $\alpha$ and $\beta$. Find an equation with roots $2\alpha$ and $2\beta$.
= Sum 6, product 20: $x^2 - 6x + 20 = 0$
## 3.1
? What three things does a "show there is a root" conclusion need?
= Sign change, $f(x)$ is continuous, so there is a root in the interval.
? How does interval bisection work?
= Find $f$ at the middle and keep the half where the sign changes. Repeat.
? Write the linear interpolation equation for a root $\alpha$ between $a$ and $b$.
= $\dfrac{\alpha - a}{|f(a)|} = \dfrac{b - \alpha}{|f(b)|}$
? Write the Newton-Raphson formula.
= $x_{n+1} = x_n - \dfrac{f(x_n)}{f'(x_n)}$
? When does the Newton-Raphson method fail at $x_0$?
= When $f'(x_0) = 0$. The tangent is parallel to the $x$-axis and never meets it.
## 4.1
? What are the Cartesian equations of the parabola and the rectangular hyperbola?
= $y^2 = 4ax$ and $xy = c^2$
? What are the asymptotes of $xy = c^2$?
= $x = 0$ and $y = 0$
## 4.2
? What are the general points on $y^2 = 4ax$ and $xy = c^2$?
= $(at^2, 2at)$ and $\left(ct, \dfrac ct\right)$
? $x = 6t$, $y = \dfrac6t$. Find the Cartesian equation.
= $xy = 36$
## 4.3
? What are the focus and directrix of $y^2 = 4ax$?
= Focus $(a, 0)$. Directrix $x = -a$.
? What is the focus-directrix property of a parabola?
= Every point P on it is the same distance from the focus as from the directrix: $PS = x_P + a$.
? Find the focus and directrix of $y^2 = 12x$.
= $a = 3$: focus $(3, 0)$, directrix $x = -3$
## 4.4
? What is the gradient of $y^2 = 4ax$ at $(at^2, 2at)$?
= $\dfrac1t$
? What is the gradient of $xy = c^2$ at $\left(ct, \dfrac ct\right)$?
= $-\dfrac{1}{t^2}$
? Write the tangent to $y^2 = 4ax$ at $(at^2, 2at)$.
= $ty = x + at^2$
? Write the tangent to $xy = c^2$ at $\left(ct, \dfrac ct\right)$.
= $x + t^2y = 2ct$
? A normal meets the curve again. How do you find where?
= Solve the line with the curve. You know one root already, so the quadratic factorises.
## 5.1
? How do you add matrices?
= Add matching entries. The sizes must be the same.
## 5.2
? What does $k\mathbf A$ mean?
= Multiply every entry of $\mathbf A$ by $k$.
## 5.3
? When does $\mathbf{AB}$ exist, and what size is it?
= When the columns of $\mathbf A$ equal the rows of $\mathbf B$: $(m \times n)(n \times p) = (m \times p)$.
? Is $\mathbf{AB} = \mathbf{BA}$?
= Not in general.
? What is the 2 × 2 identity matrix?
= $\begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix}$
## 5.4
? Find the determinant of $\begin{pmatrix} a & b \\ c & d \end{pmatrix}$.
= $ad - bc$
? What do singular and non-singular mean?
= Singular: determinant 0, no inverse. Non-singular: determinant not 0, the inverse exists.
? Write $\det(\mathbf{AB})$ using $\det\mathbf A$ and $\det\mathbf B$.
= $\det\mathbf A \times \det\mathbf B$
## 5.5
? Find the inverse of $\begin{pmatrix} a & b \\ c & d \end{pmatrix}$.
= $\dfrac{1}{ad - bc}\begin{pmatrix} d & -b \\ -c & a \end{pmatrix}$
? Write $(\mathbf{AB})^{-1}$.
= $\mathbf B^{-1}\mathbf A^{-1}$
? Solve $\mathbf{AX} = \mathbf B$ and $\mathbf{XA} = \mathbf B$ for $\mathbf X$.
= $\mathbf A^{-1}\mathbf B$ and $\mathbf{BA}^{-1}$
## 6.1
? What do the columns of a transformation matrix show?
= The images of $(1, 0)$ and $(0, 1)$.
? What happens to the origin under a matrix transformation?
= It never moves.
## 6.2
? Write the matrices for reflection in the $x$-axis and in the $y$-axis.
= $\begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix}$ and $\begin{pmatrix} -1 & 0 \\ 0 & 1 \end{pmatrix}$
? Write the matrices for reflection in $y = x$ and in $y = -x$.
= $\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$ and $\begin{pmatrix} 0 & -1 \\ -1 & 0 \end{pmatrix}$
? Write the matrix for a rotation by $\theta$ anticlockwise about O.
= $\begin{pmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{pmatrix}$
? What do $\begin{pmatrix} k & 0 \\ 0 & 1 \end{pmatrix}$ and $\begin{pmatrix} k & 0 \\ 0 & k \end{pmatrix}$ do?
= A stretch, scale factor $k$, parallel to the $x$-axis. An enlargement, scale factor $k$, centre (0, 0).
? What must you say to describe a rotation fully?
= Angle, direction and centre (0, 0).
## 6.3
? Which transformation does $\mathbf{AB}$ do first?
= $\mathbf B$, then $\mathbf A$.
? A shape has its corners changed by $\mathbf M$. How do the areas compare?
= Area of image = $|\det\mathbf M| \times$ area of object
## 6.4
? How do you find the object from its image under $\mathbf M$?
= Multiply the image by $\mathbf M^{-1}$.
? What does a singular matrix do to a shape?
= It squashes it to area 0, so it cannot be undone.
## 7.1
? Write $\sum 1$ and $\sum r$ from $r = 1$ to $n$.
= $n$ and $\frac12n(n + 1)$
? Write $\sum r^2$ and $\sum r^3$ from $r = 1$ to $n$.
= $\frac16n(n + 1)(2n + 1)$ and $\frac14n^2(n + 1)^2$
? How do you find a sum that starts at $r = m$?
= $\displaystyle\sum_{r=1}^{n} f(r) - \sum_{r=1}^{m-1} f(r)$
? What do you do first when you simplify a sum of standard results?
= Take out common factors such as $n(n + 1)$ and the fraction. Do not expand.
## 8.1
? What are the four steps of proof by induction?
= Show it is true for $n = 1$. Assume it for $n = k$. Show it for $n = k + 1$. Write the conclusion.
? Write the conclusion of a proof by induction.
= If true for $n = k$, then true for $n = k + 1$. It is true for $n = 1$, so it is true for all positive integers $n$.
? How do you start the induction step for a series?
= Add the next term: $S_{k+1} = S_k + u_{k+1}$
? How do you start the induction step for divisibility?
= Work out $f(k + 1) - f(k)$, or $f(k + 1) - m\,f(k)$.
? How do you start the induction step for a matrix power?
= $\mathbf M^{k+1} = \mathbf M^k\mathbf M$
