## Projectiles [1.1, 1.2]

### Model
- The object is a **particle**. There is no air resistance.
- The only force is its **weight**, so the acceleration is $g = 9.8$ m s⁻² **down**.
- Horizontal and vertical motion are **separate**. They share the same time $t$.

### Split the velocity
Speed $U$ at angle $\alpha$ above the horizontal:

| | Horizontal | Vertical (up is +) |
|---|---|---|
| Start | $U\cos\alpha$ | $U\sin\alpha$ |
| Acceleration | 0 | $-9.8$ |
| Use | distance = speed × time | the suvat equations |

The suvat equations come from M1. They are **not** in the booklet:

$v = u + at$, $\quad s = ut + \frac12at^2$, $\quad v^2 = u^2 + 2as$, $\quad s = \frac12(u + v)t$

### Which condition?

| The question says | Use |
|---|---|
| Greatest height | vertical $v = 0$ |
| Back to the same level | vertical $s = 0$ |
| Lands below the start | vertical $s$ **negative** |
| Speed at a point | $\sqrt{v_x^2 + v_y^2}$ |
| Direction of motion | $\tan\theta = \dfrac{v_y}{v_x}$ |
| Time above a height | solve for $t$ twice, then **subtract** |

At the greatest height the speed is $U\cos\alpha$. It is **not** 0.

### Common mistakes
- A sign error in the vertical distance. Choose a positive direction and keep it.
- Speed mixed up with the vertical part of the velocity.
- Two times found for "above a height" but not subtracted.
- $g = 9.81$. Use **9.8**, and give the answer to **2 or 3 significant figures**.
- Rounding too early.
- A direction with no reference. Say "63° **below the horizontal**".
- The height of the starting point not added at the end.

### Worked example
A ball is projected from a point 24.5 m above horizontal ground. Its speed is 24.5 m s⁻¹ at angle $\alpha$ above the horizontal, where $\sin\alpha = 0.8$.

Horizontal: $24.5 \times 0.6 = 14.7$. Vertical: $24.5 \times 0.8 = 19.6$

**(a) Time to reach the ground**
- $-24.5 = 19.6t - 4.9t^2$
- $t^2 - 4t - 5 = 0$, so $t = 5$ s (reject $-1$)

**(b) Horizontal distance**: $14.7 \times 5 = 73.5$ m

**(c) Speed and direction at the ground**
- $v_y = 19.6 - 9.8 \times 5 = -29.4$
- Speed $= \sqrt{14.7^2 + 29.4^2} = 32.9$ m s⁻¹
- $\tan\theta = \dfrac{29.4}{14.7} = 2$: $63.4°$ below the horizontal

**(d) Time spent at least 14.7 m above the start**
- $14.7 = 19.6t - 4.9t^2$, so $t = 1$ or $3$
- $3 - 1 = 2$ s

Sources: Pearson IAL Mathematics specification Issue 3, M2 points 1.1 and 1.2. The suvat equations are in M1. Mark schemes and examiner reports WME02 June 2019 Q8, January 2020 Q7, October 2020 Q8, January 2021 Q7, June 2021 Q7, October 2021 Q8, January 2022 Q7, January 2023 Q8, June 2023 Q7, October 2023 Q4, January 2024 Q8, June 2024 Q7, October 2024 Q5, January 2025 Q4, June 2025 Q7.

## Motion with variable acceleration [1.3]

### Links

$$v = \frac{dx}{dt} \qquad a = \frac{dv}{dt} = \frac{d^2x}{dt^2}$$

$$x = \int v\,dt \qquad v = \int a\,dt$$

Down the list $x \to v \to a$: **differentiate**. Up the list: **integrate**, and add $c$.

**Never use suvat here.** It only works for constant acceleration.

### Method

| Question | Do |
|---|---|
| At rest | $v = 0$ |
| Greatest or least velocity | $a = 0$ |
| Back at O | $x = 0$ |
| Find $c$ | put in the given values, such as $x = 0$ at $t = 0$ |
| Distance in an interval | see below |

### Total distance
1. Solve $v = 0$. Does P stop **inside** the interval?
2. Find $x$ at the start, at each stop and at the end.
3. Add the **sizes** of the changes.

Displacement is $x_{\text{end}} - x_{\text{start}}$. Distance is longer if P turns round.

### Velocity in two parts
- "Continuous" means the parts give the **same value** where they join. Use this to find a constant.
- For the second part, use the position at the join to find the new $c$.
- Distance is the sum of the two integrals.

### Common mistakes
- The constant $c$ missing, or taken as 0 with no reason.
- Displacement given as the **distance**.
- A negative acceleration given when the question asks for its **magnitude**.
- $t = 0$ used at the start of the second part.
- $t < 0$ kept.
- No working for a cubic or quadratic. The questions ask for **all stages**.

### Worked example
P moves on the $x$-axis. At time $t$ seconds, $v = 3t^2 - 12t + 9$ m s⁻¹. At $t = 0$, P is at O.

**(a) When is P at rest?**
- $3(t - 1)(t - 3) = 0$, so $t = 1$ or $t = 3$

**(b) Acceleration when $t = 4$**
- $a = 6t - 12 = 12$ m s⁻²

**(c) Distance travelled in $0 \leq t \leq 4$**
- $x = t^3 - 6t^2 + 9t + c$, and $c = 0$ since $x = 0$ at $t = 0$
- $x(0) = 0$, $\quad x(1) = 4$, $\quad x(3) = 0$, $\quad x(4) = 4$
- Distance $= 4 + 4 + 4 = 12$ m

The displacement is only 4 m.

Sources: Pearson IAL Mathematics specification Issue 3, M2 point 1.3. Mark schemes and examiner reports WME02 January 2019 Q5, June 2019 Q2, October 2021 Q3, January 2024 Q1, June 2024 Q2, June 2025 Q1.

## Calculus with vectors [1.4]

### Links

$$\mathbf v = \frac{d\mathbf r}{dt} \qquad \mathbf a = \frac{d\mathbf v}{dt}$$

$$\mathbf r = \int\mathbf v\,dt \qquad \mathbf v = \int\mathbf a\,dt$$

Differentiate or integrate the $\mathbf i$ part and the $\mathbf j$ part **separately**.

When you integrate, the constant is a **vector**: $\mathbf c = p\mathbf i + q\mathbf j$.

### Method

| The question says | Do |
|---|---|
| Speed | $\lvert\mathbf v\rvert = \sqrt{v_x^2 + v_y^2}$ |
| Magnitude of the acceleration | $\lvert\mathbf a\rvert$, the same way |
| Moving **parallel to $\mathbf i$** | the $\mathbf j$ part of $\mathbf v$ is 0 |
| Moving **parallel to $\mathbf j$** | the $\mathbf i$ part of $\mathbf v$ is 0 |
| Moving parallel to $2\mathbf i + 3\mathbf j$ | $\dfrac{v_x}{v_y} = \dfrac23$ |
| Moving in the **direction of** $\mathbf i$ | also check that the $\mathbf i$ part is **positive** |
| At rest | both parts of $\mathbf v$ are 0 at the **same** $t$ |
| Force on mass $m$ | $\mathbf F = m\mathbf a$ |
| Distance from O | $\lvert\mathbf r\rvert$ |

### Common mistakes
- The **position** $\mathbf r$ used for the direction of motion. Use the **velocity**.
- $\mathbf i$ or $\mathbf j$ left out of the answer.
- A vector set equal to a number.
- Speed or magnitude asked for, but only the vector given.
- The constant vector missing.
- The given point put on the wrong side when finding $\mathbf c$.
- The ratio upside down.
- suvat used.

### Worked example
P has velocity $\mathbf v = (3t^2 - 12)\mathbf i + 4t\,\mathbf j$ m s⁻¹ at time $t$ seconds, $t \geq 0$. At $t = 0$, its position vector is $(2\mathbf i - \mathbf j)$ m.

**(a) When is P moving parallel to $\mathbf j$?**
- $3t^2 - 12 = 0$, so $t = 2$

**(b) Speed at this time**
- $\mathbf v = 8\mathbf j$, so the speed is 8 m s⁻¹

**(c) Magnitude of the acceleration at this time**
- $\mathbf a = 6t\,\mathbf i + 4\mathbf j = 12\mathbf i + 4\mathbf j$
- $\sqrt{144 + 16} = 4\sqrt{10} = 12.6$ m s⁻²

**(d) Position vector at this time**
- $\mathbf r = (t^3 - 12t)\mathbf i + 2t^2\,\mathbf j + \mathbf c$
- At $t = 0$: $\mathbf c = 2\mathbf i - \mathbf j$
- At $t = 2$: $\mathbf r = (8 - 24 + 2)\mathbf i + (8 - 1)\mathbf j = (-14\mathbf i + 7\mathbf j)$ m

Sources: Pearson IAL Mathematics specification Issue 3, M2 point 1.4. Mark schemes and examiner reports WME02 January 2020 Q5, October 2020 Q5, January 2021 Q5, June 2021 Q2, January 2022 Q3, June 2022 Q1, October 2022 Q4, January 2023 Q4, June 2023 Q2, October 2023 Q1, October 2024 Q1, January 2025 Q3, June 2025 Q2, October 2025 Q3.

## Centres of mass [2.1, 2.2]

### Formula

$$\bar x = \frac{\sum mx}{\sum m} \qquad \bar y = \frac{\sum my}{\sum m}$$

- **Particles**: use the masses.
- **Uniform lamina** (flat shape): use the **areas**.
- **Uniform wire or rods**: use the **lengths**. Each centre is at the **midpoint**.

### Standard results

| Shape | Centre of mass | In the booklet? |
|---|---|---|
| Rectangle, circle | the centre | no |
| Triangle | $\frac23$ of the way from a vertex along the median. Also the **mean** of the 3 vertices | first form |
| Sector, angle $2\alpha$ | $\dfrac{2r\sin\alpha}{3\alpha}$ from the centre | yes |
| Arc, angle $2\alpha$ | $\dfrac{r\sin\alpha}{\alpha}$ from the centre | yes |
| Semicircle | $\dfrac{4r}{3\pi}$ from the centre. Put $\alpha = \dfrac\pi2$ in the sector formula | by substitution |

$\alpha$ is in **radians**, and it is **half** the angle at the centre.

### Method: table
1. Choose axes along two edges.
2. Make a row for each part: area, $\bar x$, $\bar y$.
3. A part **removed** has a **negative** area. A part **folded over** counts twice.
4. Write the moments equation for each direction.
5. Use **symmetry** to save work.

### Common mistakes
- Areas used for a wire. Use lengths.
- A semicircle's area not halved.
- Distances from different lines in one equation.
- The $\frac{4r}{3\pi}$ measured the wrong way from the straight edge.
- A missing row, or a removed part added.
- Parts with **different** masses per unit area treated as the same.
- The answer measured from the wrong side. Read the question.

### Worked example
**1. Lamina.** A 6 cm by 4 cm rectangle has a 2 cm by 2 cm square cut from the corner at $(6, 4)$. O is the opposite corner.

| Part | Area | $x$ | $y$ |
|---|---|---|---|
| Rectangle | 24 | 3 | 2 |
| Square removed | $-4$ | 5 | 3 |
| Left | 20 | $\bar x$ | $\bar y$ |

- $20\bar x = 72 - 20$, so $\bar x = 2.6$ cm
- $20\bar y = 48 - 12$, so $\bar y = 1.8$ cm

**2. Wire.** A triangle of wire has corners $(0, 0)$, $(4, 0)$ and $(0, 3)$. The lengths are 4, 3 and 5.
- $12\bar x = 4 \times 2 + 3 \times 0 + 5 \times 2$, so $\bar x = 1.5$
- $12\bar y = 4 \times 0 + 3 \times 1.5 + 5 \times 1.5$, so $\bar y = 1$

Sources: Pearson IAL Mathematics specification Issue 3, M2 points 2.1 and 2.2, and the IAL formulae booklet. Mark schemes and examiner reports WME02 January 2019 Q1, June 2019 Q7, January 2020 Q4, October 2020 Q4, June 2021 Q3, October 2021 Q7, January 2022 Q6, October 2022 Q1, June 2023 Q3, October 2023 Q2, January 2024 Q4, June 2024 Q3, June 2025 Q3, October 2025 Q4.

## A lamina in equilibrium [2.3]

### The rule
Gravity acts at the centre of mass, G. When a lamina **hangs** from a point A, **G is vertically below A**.

### Method: suspended from A
1. Find G.
2. Draw the line **AG**. This is the **vertical**.
3. Mark the angle you want between AG and the edge.
4. Make a right-angled triangle. Use the distances from **A**, not from O.
5. Use **tan**.

You do not need to draw the shape tilted. Tilt the vertical instead.

### Method: a particle is added
**Either** find the new centre of mass of the lamina and the particle, **or** take moments about A.

Being free to turn about a fixed **horizontal axis** at A works in the same way.

### Method: on an inclined plane
The lamina is about to **topple** when G is vertically above the **lowest point** of the base.

$$\tan\beta = \frac pq$$

- $p$ is the distance of G from the lowest point, measured **along** the plane.
- $q$ is the distance of G **from** the plane.

It stays up while the vertical through G passes **inside** the base.

### Common mistakes
- Distances measured from the wrong corner. If it hangs from B, measure from B.
- The fraction upside down. Check with the sketch: is the angle more or less than 45°?
- The angle to the **horizontal** given when the question asks for the vertical.
- An answer not rounded as the question asks ("to the nearest degree").
- Only part of the angle found. You may have to add or subtract an angle in the shape.
- The mass of the lamina forgotten when a particle is added.

### Worked example
A uniform lamina of mass $M$ has edges AB (6 cm, along the $x$-axis) and AD (4 cm, along the $y$-axis). A is $(0, 0)$. G is $(2.6, 1.8)$.

**(a) It hangs from A. Find the angle between AB and the vertical.**
- $\tan\theta = \dfrac{1.8}{2.6}$, so $\theta = 34.7°$

**(b) A particle of mass $kM$ is fixed at D $(0, 4)$. Now AB makes 45° with the vertical. Find $k$.**
- $\bar x = \dfrac{2.6}{1 + k}$, $\quad\bar y = \dfrac{1.8 + 4k}{1 + k}$
- 45° means $\bar x = \bar y$: $\; 2.6 = 1.8 + 4k$
- $k = 0.2$

**(c) The lamina from (a) stands with AB on a rough plane, with A lowest. The plane is slowly tilted. The lamina does not slip. At what angle does it topple?**
- G is 2.6 from A along the plane and 1.8 from the plane.
- $\tan\beta = \dfrac{2.6}{1.8}$, so $\beta = 55.3°$

Sources: Pearson IAL Mathematics specification Issue 3, M2 point 2.3. Mark schemes and examiner reports WME02 January 2019 Q4, June 2019 Q7, January 2020 Q4, October 2020 Q4, January 2021 Q2 and Q4, June 2021 Q3, October 2021 Q7, January 2022 Q6, June 2022 Q7, October 2022 Q6, January 2023 Q3, June 2023 Q3, October 2023 Q2, June 2024 Q3, October 2024 Q4, January 2025 Q6.

## Work, energy and power [3.1]

### Learn these
They are **not** in the booklet.

| Quantity | Formula | Unit |
|---|---|---|
| Kinetic energy | $\frac12mv^2$ | J |
| Potential energy | $mgh$ | J |
| Work done by a force | $F \times d$ **in the direction of the force** | J |
| Power of an engine | $P = Fv$ | W |

$h$ is the **vertical** height. On a slope, $h = d\sin\alpha$.

### Conservation of mechanical energy
If gravity is the only force that does work: KE + PE stays the same.

### Work-energy principle
With friction or resistance:

$$E_{\text{start}} - W_{\text{resistance}} = E_{\text{end}}$$

$E$ is KE + PE. $W$ is the work done **against** the resistance.

Add the work done **by** a driving force on the left.

**Work against friction** $= F \times d$, with $F = \mu R$ and $R = mg\cos\alpha$ on a slope.

### Method: power
1. $F = \dfrac Pv$. This is the **driving** force. Change kW to W.
2. Draw the forces: driving force, resistance, and $mg\sin\alpha$ on a slope.
3. $F = ma$ along the road. **Constant or greatest speed** means $a = 0$.

**Car and trailer**: use the whole system for the acceleration. Use one part alone for the tension.

### Common mistakes
- A term missing, or the weight counted twice. Use **either** $mgh$ **or** work against $mg\sin\alpha$, never both.
- $g$ missing from the weight.
- The resistance forgotten in the work-energy equation.
- $\sin$ and $\cos$ swapped.
- More than 3 significant figures after using $g = 9.8$.
- suvat used when the question says "use the work-energy principle".
- Friction acts **down** the slope when P moves up, and **up** when it slides down.

### Worked example
**1.** A 1200 kg car goes up a hill with $\sin\alpha = \frac{1}{20}$ at a steady 20 m s⁻¹. The resistance is 400 N.
- $F = 400 + 1200 \times 9.8 \times \frac{1}{20} = 988$ N
- $P = 988 \times 20 = 19\,760$ W $= 19.8$ kW

On a level road at 20 m s⁻¹, with the same power and resistance:
- $988 - 400 = 1200a$, so $a = 0.49$ m s⁻²

**2.** A 2 kg particle is projected up a rough slope at 7 m s⁻¹. $\sin\alpha = \frac35$ and $\mu = \frac14$. How far does it go?
- Friction $= \frac14 \times 2 \times 9.8 \times \frac45 = 3.92$ N
- $\frac12 \times 2 \times 7^2 = 2 \times 9.8 \times \frac35d + 3.92d$
- $49 = 15.68d$, so $d = 3.13$ m

Sources: Pearson IAL Mathematics specification Issue 3, M2 point 3.1. Mark schemes and examiner reports WME02 January 2019 Q3, June 2019 Q1 and Q4, January 2020 Q1 and Q2, October 2020 Q2 and Q6, January 2021 Q3, June 2021 Q1 and Q6, October 2021 Q1 and Q2, January 2022 Q2, June 2022 Q4 and Q8, October 2022 Q2 and Q8, January 2023 Q1 and Q5, June 2023 Q6, October 2023 Q5, January 2024 Q3 and Q5, June 2024 Q4, October 2024 Q3, January 2025 Q2, June 2025 Q4, October 2025 Q1 and Q7.

## Momentum and impulse as vectors [4.1]

### Rules
Learn these. They are not in the booklet.

$$\text{momentum} = m\mathbf v$$

$$\mathbf I = m\mathbf v - m\mathbf u$$

- $\mathbf I$ is the **impulse** on the particle, in **N s**.
- Order matters: **final minus initial**.

**Conservation of momentum**, when no outside force acts:

$$m_1\mathbf u_1 + m_2\mathbf u_2 = m_1\mathbf v_1 + m_2\mathbf v_2$$

In a collision, the impulses on the two particles are **equal and opposite**.

### Method: given vectors
1. Put $\mathbf I$, $m$, $\mathbf u$ into the formula.
2. Compare the $\mathbf i$ parts and the $\mathbf j$ parts.
3. **Speed** or **magnitude**: use Pythagoras.
4. Angle: sketch the two vectors, or use the scalar product.

### Method: given only magnitudes
Draw the triangle with sides $mu$, $mv$ and $I$. Use the **cosine rule** and **sine rule**.

The angle inside the triangle is **not** always the angle that the particle turns through. Turning through $\theta$ gives $\theta$ between $m\mathbf u$ and $m\mathbf v$ when both start at the **same** point.

### Unknown in a vector
If $\lvert\mathbf I\rvert$ is known and there is an unknown $\lambda$, square both parts and add. You get a quadratic. **Check** for a condition such as $\lambda > 0$.

### Change in kinetic energy

$$\tfrac12m\left(\lvert\mathbf v\rvert^2 - \lvert\mathbf u\rvert^2\right)$$

$\lvert\mathbf v\rvert^2$ is the sum of the squares of its parts.

### Common mistakes
- $m\mathbf u - m\mathbf v$.
- Stopping at the vector when the question asks for the **magnitude** or **speed**.
- A vector set equal to a number.
- Subtracting the velocities **before** squaring in the energy change.
- Forgetting to divide by $m$: $\mathbf v = \mathbf u + \dfrac{\mathbf I}{m}$.
- A triangle that does not match the vectors.

### Worked example
**1.** A 0.5 kg particle has velocity $(4\mathbf i - 2\mathbf j)$ m s⁻¹. It receives an impulse $(\mathbf i + 2\mathbf j)$ N s.

**(a) New speed**
- $\mathbf v = (4\mathbf i - 2\mathbf j) + \dfrac{\mathbf i + 2\mathbf j}{0.5} = 6\mathbf i + 2\mathbf j$
- $\sqrt{36 + 4} = \sqrt{40} = 6.32$ m s⁻¹

**(b) Angle turned through**
- $\cos\theta = \dfrac{4 \times 6 - 2 \times 2}{\sqrt{20}\sqrt{40}} = \dfrac{1}{\sqrt2}$, so $\theta = 45°$

**(c) Gain in kinetic energy**
- $\frac12 \times 0.5 \times (40 - 20) = 5$ J

**2.** A 2 kg particle with velocity $3\mathbf i$ hits a 3 kg particle with velocity $(-2\mathbf i + 5\mathbf j)$. They join together.
- $6\mathbf i + (-6\mathbf i + 15\mathbf j) = 5\mathbf v$, so $\mathbf v = 3\mathbf j$ m s⁻¹

Sources: Pearson IAL Mathematics specification Issue 3, M2 point 4.1. Mark schemes and examiner reports WME02 January 2019 Q2, June 2019 Q3, January 2020 Q3, October 2020 Q1, January 2021 Q1, June 2021 Q4, October 2021 Q4, January 2022 Q1, June 2022 Q3, October 2022 Q3, January 2023 Q2, June 2023 Q1, October 2023 Q3, January 2024 Q2, June 2024 Q1, October 2024 Q2, January 2025 Q5, June 2025 Q2, October 2025 Q2.

## Direct impact and restitution [4.2]

### Newton's law of restitution
Not in the booklet. Learn it:

$$e = \frac{\text{speed of separation}}{\text{speed of approach}}$$

- $e$ is the **coefficient of restitution**.
- $0 \leq e \leq 1$. Use this to find a range.
- $e = 1$: perfectly elastic, no kinetic energy lost.
- $e = 0$: the particles stay together.

### Speed of approach

| Before the collision | Speed of approach |
|---|---|
| Moving **towards** each other | **add** the speeds |
| Moving the **same way** | **subtract** |
| One at rest | the speed of the other |

### Method
1. Draw two diagrams: **before** and **after**. Mark arrows.
2. **Momentum** equation, with signs.
3. **Restitution** equation: $v_Q - v_P = e \times$ approach speed.
4. Add or subtract to solve.
5. **Speed** must be positive. If $v < 0$, the direction is opposite to your arrow.

### Hitting a wall at right angles
- Speed after $= e \times$ speed before
- Impulse $= m(\text{speed before} + \text{speed after})$

### Kinetic energy lost
Total KE **before** minus total KE **after**. Use both particles.

### Direction reversed?
P is reversed if its velocity after is **negative**. Solve the inequality for $e$. Join it to $0 \leq e \leq 1$.

### Common mistakes
- $e$ on the wrong side: separation $= e \times$ approach.
- Signs in the two equations do not match. Use one diagram for both.
- A negative speed given. Take the modulus.
- Only one direction tried when the question does not give it.
- $m$ cancelled in one term only.
- One particle left out of the energy loss.

### Worked example
P (mass $2m$, speed $5u$) hits Q (mass $3m$) at rest. The coefficient of restitution is $e$.

**(a) Speeds after**
- Momentum: $10u = 2v_P + 3v_Q$
- Restitution: $v_Q - v_P = 5eu$
- $5v_Q = 10u + 10eu$, so $v_Q = 2u(1 + e)$
- $v_P = 2u(1 + e) - 5eu = u(2 - 3e)$

**(b) When is P reversed?**
- $2 - 3e < 0$, so $\dfrac23 < e \leq 1$

**(c) $e = \frac12$. Find the kinetic energy lost.**
- $v_Q = 3u$, $\; v_P = \frac12u$
- Before: $\frac12(2m)(25u^2) = 25mu^2$
- After: $\frac12(2m)\left(\frac14u^2\right) + \frac12(3m)(9u^2) = 13.75mu^2$
- Lost: $11.25mu^2$

**(d) Impulse on Q**: $3m \times 3u = 9mu$

Sources: Pearson IAL Mathematics specification Issue 3, M2 point 4.2. Mark schemes and examiner reports WME02 January 2019 Q7, June 2019 Q6, January 2020 Q8, October 2020 Q7, January 2021 Q8, June 2021 Q8, October 2021 Q6, January 2022 Q4, June 2022 Q6, October 2022 Q7, January 2023 Q7, June 2023 Q4, October 2023 Q7, January 2024 Q7, June 2024 Q5, October 2024 Q7, January 2025 Q8, June 2025 Q5, October 2025 Q6.

## Successive impacts [4.3]

### The idea
Treat each collision **on its own**. The speeds **after** one are the speeds **before** the next.

You can meet up to three particles in a line, or two particles and a smooth wall at right angles to the motion.

### Will there be another collision?
Compare velocities in the **same direction**.

| Situation | They collide again if |
|---|---|
| Three particles A, B, C in a line, after B hits C | A is moving **faster** than B towards C |
| Q comes back from the wall, P still moving **to** the wall | always |
| Q comes back, P moving **away** from the wall | Q is **faster** than P |

### Method
1. New diagram for each collision. Use **new letters** for the new speeds.
2. Solve collision 1 with momentum and restitution.
3. Wall: speed after $= f \times$ speed before.
4. Write the inequality for another collision.
5. Join it to $0 \leq f \leq 1$.

### Method: time and distance
1. Time for Q to reach the wall: $\dfrac{d}{v_Q}$
2. How far has P moved in this time? Find the **gap**.
3. Closing speed: **add** if they move towards each other, **subtract** if Q is chasing P.
4. Time to close the gap = gap ÷ closing speed
5. **Add** the two times.

### Common mistakes
- The time to the wall forgotten in the total.
- The gap taken as $d$. P has moved.
- $e$ used for the wall when it has its own value, $f$.
- Direction of P assumed. Check its sign first.
- The inequality the wrong way round.
- The upper limit $f \leq 1$ left out.
- The same letter for two different speeds.

### Worked example
P (mass $m$, speed $6u$) hits Q (mass $2m$) at rest. $e = \frac34$. Q then hits a wall a distance $d$ away. The coefficient of restitution between Q and the wall is $f$.

**(a) Speeds after the first collision**
- $6u = v_P + 2v_Q$ and $v_Q - v_P = 4.5u$
- $3v_Q = 10.5u$, so $v_Q = 3.5u$ and $v_P = -u$
- P moves **away** from the wall at speed $u$.

**(b) For which $f$ is there a second collision?**
- Q comes back at $3.5fu$. It must be faster than P.
- $3.5f > 1$, so $\dfrac27 < f \leq 1$

**(c) $f = \frac47$. Find the time from the first collision to the second.**
- Q takes $\dfrac{d}{3.5u} = \dfrac{2d}{7u}$ to reach the wall.
- P has moved $\dfrac{2d}{7}$. The gap is $d + \dfrac{2d}{7} = \dfrac{9d}{7}$.
- Q comes back at $2u$. Closing speed: $2u - u = u$
- Time to close the gap: $\dfrac{9d}{7u}$
- Total: $\dfrac{2d}{7u} + \dfrac{9d}{7u} = \dfrac{11d}{7u}$

Sources: Pearson IAL Mathematics specification Issue 3, M2 point 4.3. Mark schemes and examiner reports WME02 June 2019 Q6, October 2020 Q7, January 2021 Q8, June 2021 Q8, October 2021 Q6, January 2022 Q4, June 2022 Q2, October 2022 Q7, October 2023 Q7, January 2024 Q7, June 2024 Q5, October 2024 Q7, January 2025 Q8, June 2025 Q5, October 2025 Q6.

## Rods and ladders in equilibrium [5.1, 5.2]

### Moment of a force

$$\text{moment} = \text{force} \times \text{perpendicular distance}$$

Unit: **N m**. For a force $F$ at distance $d$ along a rod, with angle $\theta$ between them: $Fd\sin\theta$.

### Equilibrium
Three equations. All must hold.
1. Total force **up** = total force **down**
2. Total force **left** = total force **right**
3. About **any** point: clockwise moments = anticlockwise moments

### Which forces?

| Contact | Force |
|---|---|
| **Smooth** wall or ground | reaction at right angles to the **surface** |
| **Rough** surface | reaction **and** friction |
| Rod resting on a **smooth** peg or edge | reaction at right angles to the **rod** |
| **Hinge** | unknown force. Use horizontal and vertical parts |
| String | tension along the string |

- Weight of a **uniform** rod acts at its **midpoint**.
- **Limiting** equilibrium: $F = \mu R$. If it is only "in equilibrium": $F \leq \mu R$.
- Friction acts **against** the way the end would slip.

### Method
1. Draw a **large** diagram with every force. Give each one its own letter.
2. **Take moments** about the point with the most unknown forces.
3. Resolve up and down, and left and right.
4. Use $F = \mu R$ if limiting.

**Force at a hinge**: magnitude $\sqrt{X^2 + Y^2}$, direction $\tan\theta = \dfrac YX$. Say what the angle is measured **from**.

### Common mistakes
- A force missing from the moments equation.
- The wrong distance, or $\sin$ and $\cos$ swapped.
- The reaction from a peg drawn vertical.
- Friction in the wrong direction.
- $F = \mu R$ used when it is not limiting.
- The angle to the horizontal given when the question asks for the angle to the **rod**.
- The same letter for two forces.

### Worked example
A uniform ladder AB has mass 20 kg and length 5 m. A is on rough ground, 3 m from a **smooth** vertical wall. B rests on the wall, 4 m up. A person of mass 60 kg stands on the ladder 4 m from A. Find the least value of $\mu$.

Let the reactions be $R$ (ground) and $S$ (wall), and the friction $F$.
- Distances along the ground from A: midpoint $2.5 \times \frac35 = 1.5$ m, person $4 \times \frac35 = 2.4$ m
- Moments about A: $4S = 20g \times 1.5 + 60g \times 2.4 = 174g$
- $S = 43.5g$
- Up: $R = 80g$. Across: $F = S = 43.5g$
- $F \leq \mu R$: $\; \mu \geq \dfrac{43.5}{80} = 0.544$

Least value: $\mu = 0.544$ (3 s.f.)

Sources: Pearson IAL Mathematics specification Issue 3, M2 points 5.1 and 5.2. Mark schemes and examiner reports WME02 January 2019 Q6, June 2019 Q5, January 2020 Q6, October 2020 Q3, January 2021 Q6, June 2021 Q5, October 2021 Q5, January 2022 Q5, June 2022 Q5, October 2022 Q5, January 2023 Q6, June 2023 Q5, October 2023 Q6, January 2024 Q6, June 2024 Q6, October 2024 Q6, January 2025 Q7, June 2025 Q6, October 2025 Q5.
