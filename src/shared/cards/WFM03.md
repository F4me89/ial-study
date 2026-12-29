## 1.1
? Define $\sinh x$ and $\cosh x$.
= $\sinh x = \dfrac{e^x - e^{-x}}{2}$ and $\cosh x = \dfrac{e^x + e^{-x}}{2}$
? Write $\tanh x$ with $e^{2x}$.
= $\dfrac{e^{2x} - 1}{e^{2x} + 1}$
? What are the ranges of $\sinh x$, $\cosh x$ and $\tanh x$?
= All real numbers; $y \geq 1$; $-1 < y < 1$
? Write the identity that links $\cosh^2x$ and $\sinh^2x$.
= $\cosh^2x - \sinh^2x = 1$
? Write $\sinh2x$ and $\cosh2x$ in terms of $\sinh x$ and $\cosh x$.
= $2\sinh x\cosh x$ and $\cosh^2x + \sinh^2x$
? How do you solve $a\cosh x + b\sinh x = c$?
= Put in the exponentials, multiply by $e^x$, and solve the quadratic in $e^x$.
? Write the identity that links $\tanh^2x$ and $\text{sech}^2x$.
= $1 - \tanh^2x = \text{sech}^2x$
## 1.2
? Write the log forms of $\text{arsinh}\,x$ and $\text{arcosh}\,x$.
= $\ln\left(x + \sqrt{x^2 + 1}\right)$ and $\ln\left(x + \sqrt{x^2 - 1}\right)$ for $x \geq 1$
? Write the log form of $\text{artanh}\,x$.
= $\dfrac12\ln\left(\dfrac{1 + x}{1 - x}\right)$ for $|x| < 1$
? How do you prove the log form of $\text{arsinh}\,x$?
= Write $x = \sinh y$ in exponentials, multiply by $e^y$, solve the quadratic in $e^y$, take $+$ because $e^y > 0$, then take logs.
? Solve $\cosh x = k$ for $k > 1$.
= $x = \pm\text{arcosh}\,k$
? Write $\text{arsinh}\,\frac34$ as a log.
= $\ln\left(\frac34 + \frac54\right) = \ln 2$
## 2.1
? Write the Cartesian and parametric equations of an ellipse.
= $\dfrac{x^2}{a^2} + \dfrac{y^2}{b^2} = 1$; $x = a\cos\theta$, $y = b\sin\theta$
? Write the Cartesian equation of a hyperbola and its asymptotes.
= $\dfrac{x^2}{a^2} - \dfrac{y^2}{b^2} = 1$, with asymptotes $y = \pm\dfrac ba x$
? Write two sets of parametric equations for a hyperbola.
= $x = a\sec\theta$, $y = b\tan\theta$, or $x = \pm a\cosh\theta$, $y = b\sinh\theta$
## 2.2
? What are the foci and directrices of an ellipse or hyperbola with eccentricity $e$?
= Foci $(\pm ae, 0)$. Directrices $x = \pm\dfrac ae$.
? Link $a$, $b$ and $e$ for an ellipse and for a hyperbola.
= Ellipse: $b^2 = a^2(1 - e^2)$, $e < 1$. Hyperbola: $b^2 = a^2(e^2 - 1)$, $e > 1$.
? What is the focus-directrix property of a conic?
= $SP = e \times PM$, where PM is the distance to the directrix on the same side as S.
? What is the sum of the distances from a point on an ellipse to its two foci?
= $2a$
## 2.3
? Write the tangent to an ellipse at $(a\cos\theta, b\sin\theta)$.
= $\dfrac{x\cos\theta}{a} + \dfrac{y\sin\theta}{b} = 1$
? Write the tangent to a hyperbola at $(a\sec\theta, b\tan\theta)$.
= $\dfrac{x\sec\theta}{a} - \dfrac{y\tan\theta}{b} = 1$
? When is $y = mx + c$ a tangent to an ellipse, and when to a hyperbola?
= Ellipse: $c^2 = a^2m^2 + b^2$. Hyperbola: $c^2 = a^2m^2 - b^2$.
? What is the gradient of an ellipse at $(a\cos\theta, b\sin\theta)$?
= $-\dfrac{b\cos\theta}{a\sin\theta}$
## 2.4
? How do you find the locus of a point given in terms of $\theta$?
= Write $x$ and $y$ in $\theta$, make $\cos\theta$ and $\sin\theta$ the subject, then use $\cos^2\theta + \sin^2\theta = 1$ to remove $\theta$.
## 3.1
? Differentiate $\sinh x$, $\cosh x$ and $\tanh x$.
= $\cosh x$, $\sinh x$ and $\text{sech}^2x$
## 3.2
? Differentiate $\arcsin x$, $\arccos x$ and $\arctan x$.
= $\dfrac{1}{\sqrt{1 - x^2}}$, $-\dfrac{1}{\sqrt{1 - x^2}}$ and $\dfrac{1}{1 + x^2}$
? Differentiate $\text{arsinh}\,x$, $\text{arcosh}\,x$ and $\text{artanh}\,x$.
= $\dfrac{1}{\sqrt{1 + x^2}}$, $\dfrac{1}{\sqrt{x^2 - 1}}$ and $\dfrac{1}{1 - x^2}$
? Differentiate $\text{arsinh}\,2x$.
= $\dfrac{2}{\sqrt{1 + 4x^2}}$
? How do you prove the derivative of $\text{arsinh}\,x$?
= $\sinh y = x$, so $\cosh y\dfrac{dy}{dx} = 1$. Then $\cosh y = \sqrt{1 + x^2}$, positive because $\cosh y > 0$.
## 4.1
? Integrate $\sinh x$, $\cosh x$ and $\tanh x$.
= $\cosh x + c$, $\sinh x + c$ and $\ln\cosh x + c$
? How do you integrate $\sinh^2x$ and $\cosh^2x$?
= Use $\frac12(\cosh2x - 1)$ and $\frac12(\cosh2x + 1)$.
? How do you integrate $\tanh^2x$?
= Write it as $1 - \text{sech}^2x$. The integral is $x - \tanh x + c$.
? How do you integrate $e^x\sinh x$?
= Write $\sinh x$ in exponentials. Parts goes round in circles.
## 4.2
? How do you integrate an inverse function such as $\text{arsinh}\,x$?
= By parts with $1 \times f(x)$, taking $u = f(x)$.
? Find $\displaystyle\int\text{arsinh}\,x\,dx$.
= $x\,\text{arsinh}\,x - \sqrt{1 + x^2} + c$
? Find $\displaystyle\int\arctan x\,dx$.
= $x\arctan x - \frac12\ln(1 + x^2) + c$
## 4.3
? Integrate $\dfrac{1}{\sqrt{a^2 - x^2}}$ and $\dfrac{1}{a^2 + x^2}$, for $a > 0$.
= $\arcsin\dfrac xa + c$ and $\dfrac1a\arctan\dfrac xa + c$
? Integrate $\dfrac{1}{\sqrt{x^2 - a^2}}$ and $\dfrac{1}{\sqrt{a^2 + x^2}}$, for $a > 0$ and $x > a$ in the first.
= $\text{arcosh}\,\dfrac xa + c$ and $\text{arsinh}\,\dfrac xa + c$
? How do you integrate one over the root of a quadratic?
= Complete the square, then match it to a standard form.
## 4.4
? Which substitution fits $\sqrt{a^2 - x^2}$, $\sqrt{a^2 + x^2}$ and $\sqrt{x^2 - a^2}$?
= $x = a\sin\theta$, $x = a\sinh u$ and $x = a\cosh u$
? Which substitution fits $a^2 + x^2$ with no root?
= $x = a\tan\theta$
## 4.5
? What does a reduction formula do?
= It links $I_n$ to $I_{n-1}$ or $I_{n-2}$, so you can work down to $I_0$ or $I_1$.
? How do you split $\sin^nx$ to find a reduction formula?
= $\sin^{n-1}x \times \sin x$, then integrate by parts.
? How do you find a reduction formula for $\tan^nx$?
= Write $\tan^{n-2}x(\sec^2x - 1)$. No parts are needed.
? $I_n = \displaystyle\int_0^1x^ne^x\,dx$. Find a reduction formula.
= $I_n = \left[x^ne^x\right]_0^1 - nI_{n-1} = e - nI_{n-1}$, for $n \geq 1$
## 4.6
? Write the arc length of a curve in Cartesian and parametric form.
= $\displaystyle\int\sqrt{1 + \left(\frac{dy}{dx}\right)^2}\,dx$
$\displaystyle\int\sqrt{\left(\frac{dx}{dt}\right)^2 + \left(\frac{dy}{dt}\right)^2}\,dt$
? Write the surface area when a curve turns through $2\pi$ about the $x$-axis.
= $2\pi\displaystyle\int y\sqrt{1 + \left(\frac{dy}{dx}\right)^2}\,dx$
? Find the arc length of $y = \cosh x$ from $x = 0$ to $x = a$, for $a > 0$.
= $\displaystyle\int_0^a\sqrt{1 + \sinh^2x}\,dx = \int_0^a\cosh x\,dx = \sinh a$
## 5.1
? Write $\mathbf a \times \mathbf b$ as a column vector.
= $\begin{pmatrix} a_2b_3 - a_3b_2 \\ a_3b_1 - a_1b_3 \\ a_1b_2 - a_2b_1 \end{pmatrix}$
? What are the direction and size of $\mathbf a \times \mathbf b$?
= Perpendicular to both vectors. Size $|\mathbf a||\mathbf b|\sin\theta$.
? How do you find the area of a triangle and a parallelogram with a vector product?
= $\frac12|\mathbf a \times \mathbf b|$ and $|\mathbf a \times \mathbf b|$, with edges from one corner
? How do you find the volume of a parallelepiped and a tetrahedron?
= $|\mathbf a \cdot (\mathbf b \times \mathbf c)|$ and $\frac16|\mathbf a \cdot (\mathbf b \times \mathbf c)|$
? What does $\mathbf a \cdot (\mathbf b \times \mathbf c) = 0$ mean?
= The three vectors lie in one plane.
? How are $\mathbf a \times \mathbf b$ and $\mathbf b \times \mathbf a$ linked?
= $\mathbf b \times \mathbf a = -\mathbf a \times \mathbf b$
## 5.2
? Write a line through $\mathbf a$ with direction $\mathbf b$ using a vector product.
= $(\mathbf r - \mathbf a) \times \mathbf b = \mathbf 0$
? Write the Cartesian equation of a line through $(a_1, a_2, a_3)$ with direction $\mathbf b$.
= $\dfrac{x - a_1}{b_1} = \dfrac{y - a_2}{b_2} = \dfrac{z - a_3}{b_3}$
? How do you find the line where two planes meet?
= Direction $\mathbf n_1 \times \mathbf n_2$. For a point, let $z = 0$ in both planes.
? How do you find the angle between a line and a plane?
= $\sin\theta = \dfrac{|\mathbf b \cdot \mathbf n|}{|\mathbf b||\mathbf n|}$
? Write the shortest distance between two skew lines.
= $\dfrac{|(\mathbf a_2 - \mathbf a_1) \cdot (\mathbf b_1 \times \mathbf b_2)|}{|\mathbf b_1 \times \mathbf b_2|}$
## 5.3
? Write the equation of a plane with normal $\mathbf n$ through $\mathbf a$.
= $\mathbf r \cdot \mathbf n = \mathbf a \cdot \mathbf n$
? How do you find the plane through points A, B and C?
= $\mathbf n = \overrightarrow{AB} \times \overrightarrow{AC}$, then $p = \mathbf a \cdot \mathbf n$
? Write the distance from $(\alpha, \beta, \gamma)$ to the plane $n_1x + n_2y + n_3z + d = 0$.
= $\dfrac{|n_1\alpha + n_2\beta + n_3\gamma + d|}{\sqrt{n_1^2 + n_2^2 + n_3^2}}$
? How do you find the acute angle between two planes?
= $\cos\theta = \dfrac{|\mathbf n_1 \cdot \mathbf n_2|}{|\mathbf n_1||\mathbf n_2|}$
## 6.1
? What do the columns of a 3 × 3 transformation matrix show?
= The images of $\mathbf i$, $\mathbf j$ and $\mathbf k$.
? Write the matrix for a rotation by $\theta$ about the $z$-axis.
= $\begin{pmatrix} \cos\theta & -\sin\theta & 0 \\ \sin\theta & \cos\theta & 0 \\ 0 & 0 & 1 \end{pmatrix}$
? What is the image of the line $\mathbf r = \mathbf a + \lambda\mathbf b$ under $\mathbf M$?
= $\mathbf r = \mathbf M\mathbf a + \lambda\mathbf M\mathbf b$
## 6.2
? $\mathbf{AB}$ is a combined transformation. Which one is first?
= $\mathbf B$, then $\mathbf A$.
## 6.3
? What is the transpose of a matrix, and what is $(\mathbf{AB})^T$?
= The rows become the columns. $(\mathbf{AB})^T = \mathbf B^T\mathbf A^T$
? When is a matrix symmetric?
= When $\mathbf A^T = \mathbf A$.
## 6.4
? Expand the determinant of the matrix with rows $(a, b, c)$, $(d, e, f)$ and $(g, h, i)$.
= $a(ei - fh) - b(di - fg) + c(dh - eg)$
? What does the determinant of a 3 × 3 matrix tell you about volume?
= $|\det\mathbf M|$ is the volume scale factor.
## 6.5
? What are the steps to invert a 3 × 3 matrix?
= Determinant, minors, change signs for cofactors, transpose, divide by the determinant.
? What is the pattern of signs for cofactors?
= $\begin{pmatrix} + & - & + \\ - & + & - \\ + & - & + \end{pmatrix}$
## 6.6
? You know the image of a point under $\mathbf A$. How do you find the point?
= Multiply the image by $\mathbf A^{-1}$.
? $\mathbf{TU} = \mathbf I$ for square matrices. What is $\mathbf T^{-1}$?
= $\mathbf U$
## 6.7
? What are an eigenvector and its eigenvalue?
= A vector $\mathbf v \neq \mathbf 0$ with $\mathbf M\mathbf v = \lambda\mathbf v$. $\lambda$ is the eigenvalue.
? What is the characteristic equation of $\mathbf M$?
= $\det(\mathbf M - \lambda\mathbf I) = 0$
? How do you find an eigenvector for a given $\lambda$?
= Solve $(\mathbf M - \lambda\mathbf I)\mathbf v = \mathbf 0$. Use two equations and choose a value for one letter.
? How do you normalise an eigenvector?
= Divide it by its length.
? You are given an eigenvector $\mathbf v$ of $\mathbf M$. How do you find its eigenvalue quickly?
= Work out $\mathbf M\mathbf v$ and compare it with $\mathbf v$.
## 6.8
? $\mathbf P^T\mathbf M\mathbf P = \mathbf D$ for a symmetric $\mathbf M$. What are $\mathbf P$ and $\mathbf D$?
= $\mathbf P$: normalised eigenvectors as columns. $\mathbf D$: eigenvalues on the main diagonal in the same order, 0 elsewhere.
? What is an orthogonal matrix?
= One with $\mathbf P^T\mathbf P = \mathbf I$, so $\mathbf P^{-1} = \mathbf P^T$. Its columns have length 1 and are perpendicular.
