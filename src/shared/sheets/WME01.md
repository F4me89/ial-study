## Modelling in mechanics [1.1]

### Terms and what they let you assume

| Term | Assumption |
|---|---|
| **Particle** | All the mass is at **one point**. Ignore size, rotation and air resistance. |
| **Rod** | All the mass is along a line. It is rigid. |
| **Lamina** | A flat object. Ignore its thickness. |
| **Rigid body** | It does not bend or change shape. |
| **Uniform** | The weight acts at the **middle** (the centre). |
| **Non-uniform** | The weight acts at some other point. |
| **Light** | No mass. For a string: the tension is the same along its length. |
| **Inextensible** | The string does not stretch, so both particles have the **same acceleration**. |
| **Smooth surface** | No friction. |
| **Rough surface** | Friction acts. |
| **Smooth pulley** | The tension is the **same on both sides**. |
| **Bead** | A particle with a hole, on a wire or string. |
| **Peg** | A fixed support that a string or body rests on or passes over. |

### How to answer
"State how you have used the fact that…" needs what the assumption did **in your working**.

- String **inextensible**: "**Both particles** have the same acceleration."
- Pulley **smooth**: "The tension is the same in both parts of the string."
- Beam **uniform**: "The weight of the beam acts at its midpoint."
- Block is a **particle**: "Its weight acts at one point."

"Give a limitation" or "refine the model": pick something the model ignores, such as air resistance, friction at the pulley, the weight of the rope or the size of the object.

### Value of g
Use $g = 9.8$ m s⁻² unless told otherwise. Then give the final answer to **2 or 3 significant figures**.

### Common mistakes
- "Same acceleration" alone. Say **both** particles have it.
- "The **string** has the same acceleration." It must be the two particles.
- Mixing up **inextensible** (same acceleration) and **smooth pulley** (same tension).
- Adding an extra wrong statement. It can lose the mark.
- Using $g = 9.81$. This loses a mark.
- Leaving an answer such as 23.52 after using 9.8. Write 23.5 or 24.

Sources: Pearson IAL Mathematics specification Issue 3, M1 point 1.1. Mark schemes and examiner reports WME01 January 2020 Q7, January 2022 Q3 and Q7, June 2022 Q3, June 2023 Q4, June 2025 Q8, October 2025 Q5 and Q7. Terms not in those mark schemes use their standard mechanics meanings.

## Vectors: magnitude, direction and resultant [2.1]

### Must know
- A **vector** has size and direction. A **scalar** has size only.
- $\mathbf i$ and $\mathbf j$ are unit vectors at right angles. Often $\mathbf i$ is east and $\mathbf j$ is north.
- The **resultant** is the single vector equal to all the vectors added.

### For $\mathbf a = x\mathbf i + y\mathbf j$

$$|\mathbf a| = \sqrt{x^2 + y^2}, \quad \tan\theta = \frac yx$$

where $\theta$ is the angle with $\mathbf i$. Draw a sketch to see which quadrant it is in.

**Components** of a vector of size $R$ at angle $\theta$ to $\mathbf i$: $R\cos\theta\,\mathbf i + R\sin\theta\,\mathbf j$.

### Bearings
Measure **clockwise from north**. Give **three figures**, such as 067°.

### Parallel vectors
- $\mathbf a$ is parallel to $p\mathbf i + q\mathbf j$ if $\mathbf a = k(p\mathbf i + q\mathbf j)$. So the ratio of the components is $p : q$.
- Parallel to $\mathbf i$: the $\mathbf j$ part is 0.

### Method: resultant of two forces
**With $\mathbf i$, $\mathbf j$**: add the components, then find the magnitude.

**With an angle between them**: draw them **nose to tail**. The angle inside the triangle is $180° - $ (angle between the forces). Use the cosine rule, then the sine rule.

Or resolve both forces in two directions at right angles and use Pythagoras.

### Common mistakes
- Using the angle **between** the forces in the cosine rule. Use 180° minus it.
- Adding the two magnitudes.
- Leaving a vector when the question asks for **magnitude**.
- $11\mathbf j + (-3\mathbf j) = 7\mathbf j$. It is $8\mathbf j$.
- Giving the angle with $\mathbf i$ when asked for the angle with $\mathbf j$, or for a bearing.
- Not rounding a bearing as told.

### Worked examples
**1.** Forces of 8 N and 5 N act with 60° between them. Find the resultant.

Triangle angle: 180° − 60° = 120°.

$$R^2 = 8^2 + 5^2 - 2(8)(5)\cos 120°$$

$$R = \sqrt{129} = 11.4 \text{ N}$$

Angle with the 8 N force: $\sin\theta = \dfrac{5\sin 120°}{11.36}$, so $\theta = 22.4°$.

**2.** $\mathbf F_1 = (2\mathbf i - 5\mathbf j)$ N and $\mathbf F_2 = (p\mathbf i + 2\mathbf j)$ N. The resultant is parallel to $2\mathbf i - \mathbf j$. Find $p$.

Resultant: $(2 + p)\mathbf i - 3\mathbf j$. The ratio is $2 : -1$, so $2 + p = 6$ and $p = 4$.

Sources: Pearson IAL Mathematics specification Issue 3, M1 point 2.1. Mark schemes and examiner reports WME01 June 2019 Q5, January 2020 Q6, January 2021 Q5, June 2023 Q2, October 2023 Q7, January 2024 Q4, June 2024 Q2, January 2025 Q1, June 2025 Q4, October 2025 Q3.

## Vectors: displacement, velocity and acceleration [2.2]

### Formulas to learn

$$\mathbf v = \frac{\text{change in displacement}}{\text{time}}$$

$$\mathbf a = \frac{\text{change in velocity}}{\text{time}}$$

$$\mathbf r = \mathbf r_0 + \mathbf vt$$

$$\mathbf v = \mathbf u + \mathbf at$$

$$\mathbf F = m\mathbf a$$

- The third is for **constant velocity**. $\mathbf r_0$ is the position at $t = 0$.
- **Speed** is the magnitude of velocity. **Distance** is the magnitude of displacement.

### Method: two moving objects
1. Write $\mathbf p$ and $\mathbf q$ in terms of $t$.
2. $\overrightarrow{PQ} = \mathbf q - \mathbf p$. Collect the $\mathbf i$ and $\mathbf j$ parts.
3. Then:

| Question | What to do |
|---|---|
| Do they meet? | both parts are 0 at the **same** $t$ |
| Distance apart $d$ | $d^2 = (\mathbf i\text{ part})^2 + (\mathbf j\text{ part})^2$ |
| Closest | complete the square or differentiate $d^2$ |
| Q is due **north** of P | $\mathbf i$ parts equal |
| Q is due **east** of P | $\mathbf j$ parts equal |

### Moving in a direction
- Moving **parallel to** $\mathbf i + 2\mathbf j$: the $\mathbf j$ part of **velocity** is twice the $\mathbf i$ part.
- "Moving due north": the $\mathbf i$ part of the velocity is 0, and the $\mathbf j$ part is positive.
- 15 km h⁻¹ due north is $15\mathbf j$.

### Velocity from speed and direction
Speed 26 in the direction $5\mathbf i + 12\mathbf j$: magnitude is 13, so $\mathbf v = 2(5\mathbf i + 12\mathbf j)$.

### Common mistakes
- Old − new. Change is **new − old**.
- Using the **position** vector for a direction of motion. Use velocity.
- Position at 12.30 with $t = 12.30$. Use the time **since the start**, 0.5 h.
- Setting only one component equal and saying they collide.
- Leaving a velocity when asked for speed.
- A column vector when the question asks for $\mathbf i$ and $\mathbf j$.
- Pythagoras on one ship's position, not on the vector **between** the ships.

### Worked example
At $t = 0$ hours, ship A is at $(2\mathbf i + 3\mathbf j)$ km and moves at $(4\mathbf i + 5\mathbf j)$ km h⁻¹. B is at $(17\mathbf i - 2\mathbf j)$ km and moves at $(\mathbf i + 6\mathbf j)$ km h⁻¹.
- $\mathbf a = (2 + 4t)\mathbf i + (3 + 5t)\mathbf j$
- $\mathbf b = (17 + t)\mathbf i + (-2 + 6t)\mathbf j$
- $\overrightarrow{AB} = (15 - 3t)\mathbf i + (t - 5)\mathbf j$
- $15 - 3t = 0$ gives $t = 5$. $t - 5 = 0$ gives $t = 5$.

The times are the same, so they meet, at $(22\mathbf i + 28\mathbf j)$ km.

Sources: Pearson IAL Mathematics specification Issue 3, M1 points 2.2 and 4.1. Mark schemes and examiner reports WME01 January 2022 Q6, June 2022 Q6 and Q8, October 2022 Q6 and Q8, June 2023 Q8, October 2023 Q4 and Q6, January 2024 Q7, June 2024 Q7, October 2024 Q3, January 2025 Q5, June 2025 Q2 and Q7.

## Constant acceleration and motion graphs [3.1]

### Formulas to learn
$u$ start velocity, $v$ end velocity, $a$ acceleration, $s$ displacement, $t$ time.

$$v = u + at$$

$$s = ut + \tfrac12at^2$$

$$s = vt - \tfrac12at^2$$

$$v^2 = u^2 + 2as$$

$$s = \tfrac12(u + v)t$$

Only for **constant** acceleration.

### Method
1. Choose a **positive direction** and say it.
2. List $s$, $u$, $v$, $a$, $t$. Fill in three.
3. Pick the formula without the letter you don't need.
4. If the acceleration changes, use a new list for **each stage**.

### Vertical motion
Up positive: $a = -9.8$. At the highest point, $v = 0$. Thrown up from height $h$, it hits the ground when $s = -h$.

### Graphs

| Graph | Gradient | Area |
|---|---|---|
| displacement–time | velocity | |
| velocity–time | **acceleration** | **displacement** |
| speed–time | rate of change of speed | **distance** |
| acceleration–time | | change in velocity |

- Constant velocity is a horizontal line on a velocity–time graph.
- Area of a trapezium: $\frac12(a + b)h$.
- An acceleration–time graph for constant stages is made of **horizontal lines**.

### Two vehicles
When one catches the other, they have travelled the **same distance** (from the same start). If one starts 5 s later, use $t$ and $t - 5$.

### Common mistakes
- Mixed signs: up positive but $a = +9.8$.
- Giving a negative time.
- $u = 0$ for a stone dropped from something **already moving**.
- Finding height above the start when the question asks for height above the **ground**.
- No labels on a graph: put on the speeds and times.
- Using one formula across two stages.
- Forgetting that the start speed of stage 2 is the end speed of stage 1.

### Worked example
A ball is thrown up at 14 m s⁻¹ from 21 m above the ground.

**Greatest height above the ground**: $0 = 14^2 - 2(9.8)s$, so $s = 10$ m. Height = **31 m**.

**Time to hit the ground**: up positive, $s = -21$.

$$-21 = 14t - 4.9t^2$$

$$4.9t^2 - 14t - 21 = 0$$

$t = 3.94$ s (3 s.f.). Reject $t = -1.09$.

Sources: Pearson IAL Mathematics specification Issue 3, M1 point 3.1 and the list of formulae to learn. Mark schemes and examiner reports WME01 October 2022 Q5, January 2023 Q1 and Q3, June 2023 Q5, October 2023 Q2, January 2024 Q3 and Q6, June 2024 Q5, October 2024 Q4 and Q7, January 2025 Q2, June 2025 Q3 and Q8, October 2025 Q6.

## Forces and Newton's laws [4.1]

### Newton's laws
1. An object stays at rest, or at **constant velocity**, unless a resultant force acts on it.
2. **Resultant force = mass × acceleration**.
3. If A pushes B, then B pushes A with a force that is **equal** in size and **opposite** in direction.

$$F = ma, \quad W = mg$$

### Types of force
- **Weight** $mg$: downwards.
- **Normal reaction** $R$: at right angles to the surface.
- **Tension** $T$: a string pulls **away** from the object.
- **Thrust**: a rod pushes the object.
- **Friction** and **resistance**: opposite to the motion.

### Method
1. **Draw a diagram** with every force. Mark the acceleration with a double arrow.
2. Choose which object: one part, or the **whole system**.
3. Resolve **in the direction of the acceleration**: forces forward − forces back = $ma$.
4. At right angles to it, the forces balance.

### Lifts
For a person of mass $m$ in a lift accelerating **up** at $a$:

$$R - mg = ma$$

For the whole system use the **total** mass: $T - Mg = Ma$. For the lift alone, the person pushes **down** on the floor with $R$.

### Vector form
Add the forces first, then $\mathbf F = m\mathbf a$ with $\mathbf i$ and $\mathbf j$.

### Change of force
If the engine stops or a rope breaks, the acceleration changes. Work out a **new** $a$. The speed at that moment is the new $u$.

### Common mistakes
- Using $mg$ in place of $m$ in the $ma$ term.
- Leaving $g$ out of a weight.
- Using one mass in $ma$ when the equation is for the whole system.
- Including internal forces (tension between the parts) in the whole system equation.
- Forgetting that people in a lift push down on it.
- Using $R = mg$ when there is vertical acceleration or an angled force.

### Worked example
A lift of mass 500 kg carries a 60 kg person. It accelerates upwards at 0.7 m s⁻².

**Cable tension**: whole system, mass 560 kg.

$$T - 560g = 560 \times 0.7$$

$T = 5488 + 392 = 5880$ N

**Force of the floor on the person**: person only.

$$R - 60g = 60 \times 0.7$$

$R = 588 + 42 = 630$ N

Sources: Pearson IAL Mathematics specification Issue 3, M1 point 4.1. Mark schemes and examiner reports WME01 January 2019 Q3, June 2019 Q4, June 2022 Q3, October 2022 Q4, January 2023 Q7, June 2023 Q3 and Q7.

## Connected particles and inclined planes [4.2]

### Connected particles: method
1. Draw all the forces on **each** particle.
2. Write $F = ma$ for each one, in **its own** direction of motion.
3. The tension and the acceleration are the same for both.
4. Add the equations to remove $T$. Find $a$, then $T$.

**Straight line** (car and trailer): you can use the whole system to find $a$. Then use one part to find the tension.

### Inclined plane at angle $\alpha$

| Direction | Weight component |
|---|---|
| down the slope | $mg\sin\alpha$ |
| into the slope | $mg\cos\alpha$ |

With no other angled force, $R = mg\cos\alpha$.

If $\tan\alpha = \frac34$ then $\sin\alpha = \frac35$ and $\cos\alpha = \frac45$. Use exact values.

### Force on a pulley
The string pulls the pulley with $T$ **twice**, once each side.

| Angle between the strings | Resultant |
|---|---|
| both straight down | $2T$ |
| 90° | $T\sqrt2$ |
| $\theta$ | $2T\cos\frac\theta2$ |

### When a particle hits the ground
1. Find the speed $v$ at that moment.
2. The string goes **slack**, so $T = 0$.
3. The other particle has a **new** acceleration: $g$ downwards if it hangs freely.
4. Its start speed is $v$. Find how much further it goes until its speed is 0.
5. Add the distances.

### Common mistakes
- $m$ used for $2m$ or $3m$.
- Leaving out the weight component on a slope.
- $g$ in the $ma$ term.
- Friction on both surfaces when one is smooth.
- Keeping the same acceleration after the string goes slack.
- Giving $T$ as the force on the pulley.
- Sin and cos the wrong way round.

### Worked example
A (5 kg) is on a rough table, $\mu = 0.2$. A light string passes over a smooth pulley to B (3 kg), which hangs. Released from rest.
- A: $R = 5g$, friction $= 0.2 \times 5g = g$. So $T - g = 5a$.
- B: $3g - T = 3a$
- Add: $2g = 8a$, so $a = 2.45$ m s⁻²
- $T = 5(2.45) + 9.8 = 22.05$, so $T = 22.1$ N
- Force on pulley: $22.05\sqrt2 = 31.2$ N

Sources: Pearson IAL Mathematics specification Issue 3, M1 point 4.2. Mark schemes and examiner reports WME01 January 2019 Q7, June 2019 Q8, January 2020 Q7, October 2020 Q7, January 2021 Q8, October 2021 Q7, January 2022 Q5 and Q7, October 2023 Q5, June 2024 Q3, October 2024 Q5, January 2025 Q7, June 2025 Q8, October 2025 Q5 and Q7.

## Momentum and impulse [4.3]

### Formulas to learn

$$\text{momentum} = mv$$

$$\text{impulse} = mv - mu$$

For a constant force, impulse = force × time.

**Units**: N s (or kg m s⁻¹) for both.

**Conservation of momentum**, when two particles collide directly:

$$m_1u_1 + m_2u_2 = m_1v_1 + m_2v_2$$

### Method
1. Draw **before** and **after** diagrams with arrows.
2. Choose a **positive direction**. Velocities the other way are **negative**.
3. Conservation of momentum uses **both** particles.
4. Impulse uses **one** particle.
5. In the collision, the impulses on the two particles are equal in size and **opposite** in direction.
6. If they join (coalesce), they have one mass and one velocity.

### Which equation?

| Given | Use |
|---|---|
| both masses, three velocities | conservation of momentum |
| the impulse, or asked for it | $I = m(v - u)$ on one particle |
| both | impulse on each gives two equations |

### Direction
- A negative answer means it moves the **other way**.
- If speeds are given and not directions, there may be **two cases**. Particles can't pass through each other, so check that the answer makes sense.
- State the direction in the words of the question: "to the west" or "its direction is **reversed**".

### Common mistakes
- Sign errors when a particle reverses. This is the most common mistake.
- Conservation of momentum for a single particle.
- Writing $\frac12mv^2$. That is energy.
- Using the wrong mass with a velocity: $mu$ where it should be $3mu$.
- Giving a negative **magnitude** or **speed**.
- Forgetting to answer "state the direction".
- Including $g$. No weights are needed here.

### Worked example
P (0.4 kg) moves at 5 m s⁻¹ towards Q (0.6 kg), which moves at 2 m s⁻¹ towards P. After the collision, P moves back at 2.5 m s⁻¹.

Take P's first direction as positive.

$$0.4(5) + 0.6(-2) = 0.4(-2.5) + 0.6v$$

$$0.8 = -1 + 0.6v$$

$v = 3$. Q moves at 3 m s⁻¹, with its direction **reversed**.

Impulse on Q: $0.6(3 - (-2)) = 3$ N s.

**Check** with P: $0.4(-2.5 - 5) = -3$ N s. Same size, opposite direction.

Sources: Pearson IAL Mathematics specification Issue 3, M1 point 4.3 and the list of formulae to learn. Mark schemes and examiner reports WME01 October 2021 Q2, January 2022 Q2, June 2022 Q1, October 2022 Q1, January 2023 Q2, June 2023 Q1, October 2023 Q3, January 2024 Q2, June 2024 Q1, October 2024 Q1, January 2025 Q3, June 2025 Q1, October 2025 Q2 and Q4.

## Friction [4.4, 5.3]

### Must know
- Friction acts **against** the motion, or against the way the object would move.
- $\mu$ is the **coefficient of friction**. It has no units.

| Situation | Friction |
|---|---|
| **Moving** | $F = \mu R$ |
| **Limiting equilibrium** ("on the point of moving", "about to slip") | $F = \mu R$ and $a = 0$ |
| At rest, not about to move | $F \leq \mu R$: only as big as needed |

### Method
1. Draw the forces. Decide which way it moves, or **would** move. Friction goes the other way.
2. Resolve **at right angles** to the surface to find $R$.
3. $F = \mu R$.
4. Resolve **along** the surface: equal to $ma$, or 0 in equilibrium.

### $R$ is not always $mg$

| Situation | $R$ |
|---|---|
| flat, horizontal force | $mg$ |
| flat, pulled **up** at angle $\theta$ by $P$ | $mg - P\sin\theta$ |
| flat, pushed **down** at angle $\theta$ by $P$ | $mg + P\sin\theta$ |
| slope, no other force at an angle | $mg\cos\alpha$ |

### Does it move?
Compare the force along the surface with the **maximum** friction $\mu R$.
- Force > $\mu R$: it moves.
- Force ≤ $\mu R$: it stays at rest, and friction equals the force.

On a slope, with only weight, $R$ and friction, it stays at rest if $\tan\alpha \leq \mu$.

### Range of a force on a slope
- **Smallest** force that holds it: about to slip **down**, so friction acts **up** the slope.
- **Largest** force: about to slip **up**, so friction acts **down** the slope.

### Common mistakes
- Friction in the wrong direction.
- $R = mg$ when there is an angled force.
- $\mu$ multiplied by only one term of $R$. Use brackets.
- An $ma$ term when it is "on the point of" moving.
- Friction left the same after a string is cut. $R$ and the direction can change, so work them out again.
- Saying "it stays at rest" without comparing two numbers.

### Worked example
A 4 kg box is on a rough horizontal floor, $\mu = 0.5$. A rope at 30° above the horizontal pulls it. It is on the point of moving. Find the tension.
- Up: $R = 4g - T\sin 30°$
- Along: $T\cos 30° = 0.5R$

$$T\cos 30° = 0.5(4g - T\sin 30°)$$

$$T(\cos 30° + 0.5\sin 30°) = 2g$$

$T = \dfrac{19.6}{1.116} = 17.6$ N

Sources: Pearson IAL Mathematics specification Issue 3, M1 points 4.4 and 5.3. Mark schemes and examiner reports WME01 October 2020 Q3, January 2021 Q3, June 2021 Q6, October 2021 Q5, June 2022 Q4, October 2022 Q3 and Q7, January 2023 Q8, June 2023 Q6, October 2023 Q5, June 2024 Q6 and Q8, January 2025 Q6, June 2025 Q6, October 2025 Q5.

## Resolving forces and equilibrium [5.1, 5.2]

### Resolving
A force $F$ at angle $\theta$ to a line has two components:
- **along** the line (next to the angle): $F\cos\theta$
- at **right angles** to it: $F\sin\theta$

### Equilibrium
The particle is at rest, or moves at constant velocity. The **resultant is zero**, so the forces balance in **every** direction.

With vectors: add all the $\mathbf i$ parts, add all the $\mathbf j$ parts. Both totals are 0.

### Method
1. Draw every force on the particle: weight, reaction, tension or thrust, friction.
2. Choose two directions at right angles.

| Situation | Directions |
|---|---|
| Hanging from strings | horizontal and vertical |
| On a slope | along and at right angles to the slope |

3. Resolve in each: forces one way = forces the other way.
4. Solve the two equations. To find an angle, **divide** them, because $\dfrac{T\sin\theta}{T\cos\theta} = \tan\theta$.

### Three forces: a triangle
Three forces in equilibrium make a **closed triangle**. Use the sine or cosine rule. The angles inside the triangle are not the angles in the diagram, so mark them with care.

### Tension
- One string through a **smooth ring** or over a smooth peg: the tension is the **same** on both sides.
- Two **separate** strings, or a particle **tied** to the string: the tensions are different. Use $T_1$ and $T_2$.

### Common mistakes
- Using $T$ for two different tensions.
- Leaving out a force. Count them on the diagram.
- Swapping sin and cos.
- Writing $m$ for the weight. It is $mg$.
- Adding an $ma$ term. In equilibrium $a = 0$.
- Rounding an angle, then using it to find a force.
- An answer such as $\frac{20}{49}$ after using $g = 9.8$. Give 0.408 or 0.41.

### Worked example
A 6 kg particle hangs in equilibrium from two strings. They make 30° and 60° with the **horizontal**. Find the tensions.

Let $T_1$ be at 30° and $T_2$ at 60°.
- Across: $T_1\cos 30° = T_2\cos 60°$, so $T_2 = \sqrt3\,T_1$
- Up: $T_1\sin 30° + T_2\sin 60° = 6g$

$$\tfrac12T_1 + \tfrac32T_1 = 6g$$

$T_1 = 3g = 29.4$ N and $T_2 = 3g\sqrt3 = 50.9$ N.

The **steeper** string carries more of the weight.

Sources: Pearson IAL Mathematics specification Issue 3, M1 points 5.1 and 5.2. Mark schemes and examiner reports WME01 January 2019 Q5, January 2022 Q1, January 2023 Q6, January 2024 Q1 and Q8, October 2024 Q6, October 2025 Q6.

## Moments [6.1]

### Must know
**Moment** = force × **perpendicular distance** from the point. Units: N m. It is clockwise or anticlockwise.

For a body in equilibrium:
1. **Forces up = forces down**.
2. About **any** point, **clockwise moments = anticlockwise moments**.

### Method
1. Draw the rod. Mark every force and **every distance**.
2. **Uniform** rod: the weight acts at the **middle**. **Non-uniform**: let it act $x$ from one end.
3. Take moments about a point where an **unknown force** acts. That force drops out.
4. **Say which point**: "M(A):".
5. Use forces up = forces down for the other unknown. Or take moments about a second point.

### Special cases

| Words | What it means |
|---|---|
| "about to **tilt** about C" | the reaction at the **other** support is **0** |
| "about to lift off D" | $R_D = 0$ |
| "reaction at C is twice the reaction at D" | $R_C = 2R_D$ |
| "the rope is about to break" | the tension is at its greatest value |

### $g$ in or out?
A mass of 6 kg has weight $6g$ N. If a force is given **in newtons**, don't multiply by $g$. Be consistent: every term is a force.

### Common mistakes
- Leaving out the **weight of the rod**.
- Distances from the wrong point. All of them are from the point you named.
- Multiplying a force in newtons by $g$ again: weight 240 N is not $240g$.
- "$R_C$ is twice $R_D$" written as $2R_C = R_D$.
- Keeping both reactions when the rod is about to tilt.
- Using tensions from part (a) in part (b), after something has moved. Work them out again.
- Not saying which point you use.

### Worked example
A uniform rod AB is 6 m long with mass 20 kg. It rests on supports at C and D, where AC = 1 m and DB = 2 m. So CD = 3 m, and the middle is 2 m from C.

**Reactions**
- M(C): $20g \times 2 = R_D \times 3$, so $R_D = \dfrac{40g}{3} = 131$ N
- Up: $R_C = 20g - \dfrac{40g}{3} = \dfrac{20g}{3} = 65.3$ N

**A mass of $m$ kg at B makes the rod about to tilt.** It tilts about D, so $R_C = 0$. The middle is 1 m from D.
- M(D): $20g \times 1 = mg \times 2$, so $m = 10$

Sources: Pearson IAL Mathematics specification Issue 3, M1 point 6.1. Mark schemes and examiner reports WME01 October 2021 Q1, January 2022 Q3, June 2022 Q5, October 2022 Q2, January 2023 Q4 and Q5, June 2023 Q4, October 2023 Q1, January 2024 Q5, June 2024 Q4, October 2024 Q2, January 2025 Q4, June 2025 Q5, October 2025 Q1 and Q4.
