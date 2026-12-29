## Waves: terms, types and graphs [2.3.33, 2.3.34, 2.3.35, 2.3.36, 2.3.37]

### Terms

| Term | Meaning | Unit |
|---|---|---|
| **Amplitude** | maximum displacement from the equilibrium position | m |
| **Wavelength** λ | shortest distance between two points in phase | m |
| **Frequency** f | number of complete oscillations per second | Hz |
| **Period** T | time for one complete oscillation | s |
| **Speed** v | distance the wave travels per second | m s⁻¹ |

$$v = f\lambda \qquad T = \frac{1}{f}$$

### Two types

| | Transverse | Longitudinal |
|---|---|---|
| Oscillation | at **right angles** to the direction of energy transfer | **parallel** to it |
| Shows | crests and troughs | **compressions** (high pressure) and **rarefactions** (low pressure) |
| Examples | light, waves on a string | sound, ultrasound |
| Can be polarised | yes | no |

In a sound wave the molecules oscillate about a fixed position. In the centre of a compression the displacement is **zero** and the pressure is highest.

### Graphs
- **Displacement–distance**: a picture at one moment. Read amplitude and **wavelength**.
- **Displacement–time**: one point over time. Read amplitude and **period**.

A graph of a longitudinal wave looks like a sine curve too, but the displacement is along the direction of travel.

### Worked example
Period 0.40 ms, v = 340 m s⁻¹. f = 1 ÷ 0.40 × 10⁻³ = 2500 Hz. λ = 340 ÷ 2500 = **0.14 m**.

### Common mistakes
- "Perpendicular to the wave." Say perpendicular to the **direction of travel** (energy transfer).
- Wavelength read from a time axis.
- Same frequency but a different period. That can't be.
- Trough to crest taken as the amplitude.
- Prefixes: ms is 10⁻³, µs is 10⁻⁶, kHz is 10³.
- Thinking the speed changes with frequency in the same medium.

Sources: Pearson IAL Physics specification Issue 3, points 2.3.33 to 2.3.37. Examiner reports WPH12 June 2023 Q18, June 2024 Q15.

## Core practical 4: speed of sound in air [2.3.38]

### Method with a 2-beam oscilloscope
1. Connect a **signal generator** to a loudspeaker and to channel 1 of the oscilloscope. Connect a **microphone** to channel 2.
2. Put the microphone in front of the speaker. Set the frequency to a few kHz.
3. Move the microphone until the two traces are **in phase**. Note its position on a metre rule.
4. Move it away until the traces are in phase **again**. It has moved **one wavelength**.
5. Go on for several wavelengths. Divide the total distance by the number.
6. Read the frequency from the oscilloscope: period = divisions × **time-base**. f = 1 ÷ T.
7. **v = fλ**

### Graph
Repeat with other frequencies. Plot **λ against 1/f**. Straight line through the origin, gradient = **v**. Or plot f against 1/λ.

### Example
f = 2.50 kHz. Five wavelengths take 0.680 m. λ = 0.136 m. v = 2500 × 0.136 = **340 m s⁻¹**

### Reducing errors

| Problem | What to do |
|---|---|
| moment "in phase" is hard to judge | measure over **many** wavelengths |
| scale of the signal generator is not exact | read the period on the **oscilloscope** |
| reflections from the bench and walls | work away from surfaces, foam on the bench |
| parallax | set square against the rule |

Speed rises with air temperature, so record it.

### Common mistakes
- Not saying what you see on the **oscilloscope**: the two traces and when they line up.
- Working back from 340 m s⁻¹ to get the wavelength.
- Half a wavelength taken as one. In phase to **antiphase** is λ/2.
- Dividing by the number of positions in place of the number of gaps.
- Time-base in ms per division read as seconds.
- One reading only.

Sources: Pearson IAL Physics specification Issue 3, point 2.3.38. Examiner reports WPH12 June 2019 Q17, October 2019 Q19, June 2024 Q15.

## Superposition and interference [2.3.39, 2.3.40]

### Definitions
- **Wavefront**: a line or surface that joins points **in phase**.
- **Phase**: the stage of a point in its cycle, as an angle.
- **Superposition**: where two or more waves meet, the total displacement is the **vector sum** of the single displacements.
- **Interference**: the pattern of maxima and minima when coherent waves meet.
- **Coherent**: **constant phase difference** (so the same frequency).
- **Path difference**: the difference in the distances that two waves have travelled.

### Phase and path difference
$$\text{phase difference (rad)} = \frac{2\pi}{\lambda} \times \text{path difference}$$

| Path difference | Phase difference | Result |
|---|---|---|
| 0, λ, 2λ … **nλ** | 0, 2π, 4π | in phase: **constructive**, maximum |
| λ/2, 3λ/2 … **(n + ½)λ** | π, 3π | antiphase: **destructive**, minimum |

### Model answer
1. The two waves are coherent and meet at the point.
2. They have a **path difference** of …
3. So they arrive in phase (or in antiphase), and superpose.
4. Constructive (or destructive) interference gives a maximum (or minimum) **amplitude**.
5. As the detector moves, the path difference changes, so maxima and minima alternate.

### Example
λ = 3.0 cm. Distances 24.0 cm and 19.5 cm. Path difference 4.5 cm = 1.5λ. Phase difference 3π: a **minimum**.

### Common mistakes
- Coherent as "same phase" or "same phase difference". Say **constant** phase difference.
- Phase difference given in wavelengths. Use **radians or degrees**.
- Path difference and phase difference mixed up.
- Not noticing a path difference in the diagram. Look for two routes.
- "The waves cancel" with no superposition or phase.
- A minimum that is not zero: the amplitudes differ.

Sources: Pearson IAL Physics specification Issue 3, points 2.3.39 and 2.3.40. Examiner reports WPH12 January 2024 Q11 and Q17, October 2024 Q13.

## Standing waves and waves on a string [2.3.41, 2.3.42]

### How a standing wave forms
1. A wave travels along the string and is **reflected** at the end.
2. Two waves with the **same frequency**, **speed** and similar amplitude now travel in **opposite directions**.
3. They meet and **superpose**.
4. Where they are always in phase, constructive interference gives an **antinode**. Where they are in antiphase, destructive interference gives a **node**.

- **Node**: point of zero amplitude. **Antinode**: point of maximum amplitude.
- Node to next node = **λ/2**.

| | Standing wave | Progressive wave |
|---|---|---|
| Energy | stored | transferred |
| Amplitude | varies along the wave | same at all points |
| Phase | same between two nodes, opposite in the next loop | changes along the wave |

### String fixed at both ends
Length L holds n loops: **L = nλ/2**. Fundamental: λ = **2L**.

$$v = \sqrt{\frac{T}{\mu}} \qquad f = \frac{1}{2L}\sqrt{\frac{T}{\mu}}$$

T is the **tension** in N. μ is mass per unit length in kg m⁻¹.

### Tubes
A closed end is a node of displacement. An open end is an antinode. One closed end: the lowest note has L = λ/4.

### Worked example
L = 0.65 m, T = 80 N, μ = 1.2 × 10⁻³ kg m⁻¹. v = √(80 ÷ 0.0012) = 258 m s⁻¹. f = 258 ÷ 1.30 = **199 Hz**

### Common mistakes
- Describing nodes and antinodes when the question asks **how it forms**.
- Leaving out **superposition**, or **opposite directions**.
- General answer with no link to this string or tube. Say where the wave is reflected.
- λ = L for the fundamental. It is 2L.
- T read as the period. Here it is the tension.
- Three quarters of a wave in a tube: λ = 4L/3.

Sources: Pearson IAL Physics specification Issue 3, points 2.3.41 and 2.3.42. Examiner reports WPH12 October 2019 Q16, June 2022 Q16, June 2024 Q15, January 2025 Q17.

## Core practical 5: frequency of a string [2.3.43]

### Method
1. Fix a string to a **vibration generator** connected to a signal generator. Pass it over a pulley and hang masses on it.
2. Set the length L between the generator and the pulley (or a bridge). Measure it with a metre rule.
3. Raise the frequency from low until there is **one large, steady loop**. This is the fundamental.
4. Note the frequency. Go past it and back again, and take the mean.

Change **one** quantity at a time:

| Change | Keep the same | Plot | Expect |
|---|---|---|---|
| length L | T, μ | f against **1/L** | straight line through the origin |
| tension T = mg | L, μ | f against **√T** | straight line through the origin |
| mass per unit length μ | L, T | f against **1/√μ** | straight line through the origin |

$$f = \frac{1}{2L}\sqrt{\frac{T}{\mu}}$$

### Finding μ
- Weigh a long piece of the string and divide: μ = m ÷ length.
- Or from the graph: gradient of f against 1/L = ½√(T/μ), so μ = T ÷ (2 × gradient)².

### Errors
- The end at the generator moves a little, so it is not exactly a node.
- Resonance is hard to judge. Use a strobe light, or look for the largest amplitude.
- The string stretches with more tension, so μ falls.

### Safety
Goggles, in case the string breaks. A pad under the masses.

### Common mistakes
- μ found with λ in place of the length of the string.
- Mass used as tension. Multiply by **9.81**.
- Impossible answers left as they are: a cable of 63 mm or 63 km. Check the size.
- Not saying which graph is **straight**.
- The second loop counted as the fundamental.
- T² or T plotted where √T is needed.

Sources: Pearson IAL Physics specification Issue 3, point 2.3.43. Examiner reports WPH12 October 2020 Q17, January 2024 Q15.

## Intensity and polarisation [2.3.44, 2.3.49]

### Intensity
$$I = \frac{P}{A} \qquad \text{unit: W m}^{-2}$$

- For a source that sends out energy in all directions: A = **4πr²**. So I falls with 1/r².
- Intensity is proportional to **amplitude²**.
- Power on a panel = I × area of the panel (× efficiency).

Example: a 60 W lamp, 10% as light, at 2.0 m. I = 6.0 ÷ (4π × 2.0²) = **0.12 W m⁻²**

### Plane polarisation
- **Plane polarised**: the oscillations are in **one plane only**, which **includes the direction of travel**.
- **Unpolarised**: oscillations in **many planes**.
- Only **transverse** waves can be polarised. This is evidence that light is transverse.

### Filters
A polarising filter lets through only the component of the oscillations in **its own plane**.

| Second filter turned by | Light through |
|---|---|
| 0° | maximum |
| 90° | none |
| 180° | maximum |

### Uses
- **Sunglasses**: light reflected from water is partly polarised horizontally. The filter is vertical and blocks it, so there is less glare.
- **Liquid crystal displays** send out polarised light. Seen through a filter, the screen goes dark at one angle.
- **Sugar solution** turns the plane of polarisation. The angle shows the concentration.

### Common mistakes
- "Polarised light **moves** in one plane." The **oscillations** are in one plane.
- "The filter blocks one plane and lets the rest through." It is the opposite.
- A definition copied out with no use of the context. Say what the filter does to **this** light.
- Missing that the light was already polarised by the screen.
- πr² in place of 4πr².
- "Polarised light has one direction."

Sources: Pearson IAL Physics specification Issue 3, points 2.3.44 and 2.3.49. Examiner reports WPH12 June 2024 Q11, October 2025 Q18.

## Refraction and total internal reflection [2.3.45, 2.3.46, 2.3.47, 2.3.48]

### Formulas
$$n = \frac{c}{v} \qquad n_1\sin\theta_1 = n_2\sin\theta_2 \qquad \sin C = \frac{1}{n}$$

- n of air is 1.00. For any other material **n > 1**.
- Angles are measured from the **normal**.
- **Critical angle C**: the angle of incidence in the denser material for which the angle of refraction is **90°**.
- Between two materials: sin C = n₂ ÷ n₁.

### What happens at an interface?

| Light | Speed | Bends |
|---|---|---|
| into a larger n | slower | towards the normal |
| into a smaller n | faster | away from the normal |

The **frequency stays the same**. The wavelength changes with the speed.

### Total internal reflection needs both
1. Light travels from a **higher n to a lower n**.
2. Angle of incidence **greater than C**.

If it is less, most light is refracted out and a little is reflected.

### Worked example
Glass n = 1.52. C = sin⁻¹(1 ÷ 1.52) = **41.1°**. A ray at 45° is totally internally reflected.

### Measuring n of a solid block
1. Draw round the block. Send in a narrow ray from a ray box.
2. Mark the ray in and out. Remove the block and join the points.
3. Measure angle of incidence i and refraction r with a **protractor** from the normal.
4. Repeat for five or more angles.
5. Plot **sin i against sin r**. Gradient = **n**.

Larger angles have a smaller percentage uncertainty. Use a thin ray and a sharp pencil.

### Common mistakes
- Working out C and then not **comparing** it with the angle.
- Forgetting that the refracted angle is 90° at C.
- "Total internal reflection is easier." Say the critical angle is **smaller**, so more rays meet it at a greater angle.
- Angle measured from the surface.
- n less than 1 for a real material.
- Drawing a refracted ray when there is total internal reflection.

Sources: Pearson IAL Physics specification Issue 3, points 2.3.45, 2.3.46, 2.3.47 and 2.3.48. Examiner reports WPH12 October 2021 Q11, October 2022 Q16, October 2023 Q18, January 2025 Q18.

## Diffraction and the grating [2.3.50, 2.3.51, 2.3.52]

### Diffraction
The **spreading** of a wave when it passes through a gap or round an obstacle. It is greatest when the gap is **about the same size as the wavelength**.

**Huygens' construction**: every point on a wavefront is a source of **secondary wavelets**. The new wavefront is the line that touches them all. At a slit only the wavelets from the gap go on, so the wave spreads at the edges.

### Grating equation
$$n\lambda = d\sin\theta$$

- n = order. d = **slit spacing** = 1 ÷ (number of lines per metre).
- 300 lines per mm: d = 10⁻³ ÷ 300 = 3.33 × 10⁻⁶ m.
- **Highest order**: put sin θ = 1, n = d ÷ λ, and round **down**.

### White light
- Central maximum is **white**, because all wavelengths have zero path difference.
- Each other order is a **spectrum**. Red is diffracted **most**, because it has the longest wavelength. Violet is nearest to the centre.
- With a red laser there are only red spots.

### Core practical 6
1. Set up a laser, a grating and a screen at a large distance D. The grating is at right angles to the beam.
2. Measure the distance between the **two** first-order spots and halve it: x.
3. tan θ = x ÷ D. Then λ = d sin θ ÷ n.
4. Repeat for other orders and distances. Take the mean.

**To be more exact**: larger D, a higher order, more lines per mm.

**Safety**: don't look into the laser or its reflections. Put up a warning sign.

### Common mistakes
- d as "distance between the gratings". It is the distance between the **slits**.
- Lines per mm put in for d.
- sin θ = x ÷ D. It is **tan** θ.
- Angle between the two first orders used as θ.
- White light answers that don't mention spectra, their order or the white centre.
- Huygens left out when the question names it.

Sources: Pearson IAL Physics specification Issue 3, points 2.3.50, 2.3.51 and 2.3.52. Examiner reports WPH12 January 2020 Q16, January 2021 Q18, January 2022 Q14, June 2025 Q15.

## Electrons as waves [2.3.53, 2.3.54]

### Electron diffraction
A beam of electrons passes through a thin layer of **graphite** and makes **rings** on a screen.
- The spaces between the atoms act like a **diffraction grating**. They are about as large as the electron wavelength.
- Diffraction and **interference** are wave behaviour. So electrons behave as **waves**.
- Rings, because the crystals point in all directions.

### De Broglie equation
$$\lambda = \frac{h}{p} = \frac{h}{mv}$$

h = 6.63 × 10⁻³⁴ J s. p is momentum.

### Electrons accelerated through a p.d. V
$$eV = \tfrac{1}{2}mv^2 \qquad v = \sqrt{\frac{2eV}{m}} \qquad \lambda = \frac{h}{\sqrt{2meV}}$$

### Worked example: 2.0 kV
1. ½mv² = 1.6 × 10⁻¹⁹ × 2000 = 3.2 × 10⁻¹⁶ J
2. v = √(2 × 3.2 × 10⁻¹⁶ ÷ 9.11 × 10⁻³¹) = 2.65 × 10⁷ m s⁻¹
3. λ = 6.63 × 10⁻³⁴ ÷ (9.11 × 10⁻³¹ × 2.65 × 10⁷) = **2.7 × 10⁻¹¹ m**

### Changing the voltage
Higher V → higher speed → larger momentum → **shorter λ** → less diffraction → **smaller rings**.

### Why do we not see people diffract?
Their momentum is so large that the wavelength is far smaller than any gap.

### Common mistakes
- v = fλ or c used for an electron. Use **λ = h/p**.
- Electron mass for a neutron or a proton. Check the particle.
- "Electrons act as waves" with no **diffraction or interference**.
- Not saying what plays the part of the grating: the **atoms** of the graphite.
- E = hf for the kinetic energy of an electron.
- "Larger rings for a higher voltage."

Sources: Pearson IAL Physics specification Issue 3, points 2.3.53 and 2.3.54. Examiner reports WPH12 October 2020 Q15, June 2022 Q17, October 2023 Q15, October 2024 Q11.

## Interfaces and pulse-echo [2.3.55, 2.3.56]

### At an interface
When a wave meets a boundary between two media, part is **transmitted** and part is **reflected**. The greater the difference between the media, the more is reflected.

### Pulse-echo technique
1. A **pulse** is sent out.
2. It is reflected at a boundary.
3. The time t until the echo arrives is measured.
4. Distance = **speed × t ÷ 2**, because the pulse goes there **and back**.

Used in ultrasound scans, sonar, radar and by bats.

### Worked example
Speed in tissue 1540 m s⁻¹. Echo after 65 µs. d = 1540 × 65 × 10⁻⁶ ÷ 2 = **0.050 m**.

### Reading an oscilloscope
time = number of divisions × time-base. Measure from the **sent** pulse to the **reflected** pulse, not from zero on the screen.

### What limits the detail?

| Choice | Effect |
|---|---|
| **Shorter wavelength** (higher frequency) | less diffraction, so **smaller** details can be seen. But it is absorbed more, so it reaches less deep |
| **Shorter pulse** | echoes from two surfaces close together **don't overlap** |
| Longer time **between** pulses | the echo returns before the next pulse is sent, so a longer range |

Smallest gap that can be seen = speed × pulse duration ÷ 2.

A **gel** between the probe and the skin takes away the air. Without it nearly all the ultrasound would be reflected.

### Common mistakes
- Forgetting to **halve** the distance or the time.
- Starting the time at the wrong point of the graph.
- Interference between the pulse and its echo as the reason. It is about **overlap** in time.
- Not saying that the pulse is **emitted and then detected**.
- "Shorter wavelength gives better quality." Say less diffraction, smaller details.

Sources: Pearson IAL Physics specification Issue 3, points 2.3.55 and 2.3.56. Examiner reports WPH12 October 2019 Q17, June 2024 Q13, October 2025 Q12.

## Light as waves and as photons [2.3.57, 2.3.58, 2.3.61]

### Two models

| Wave model | Photon model |
|---|---|
| energy arrives **all the time** and is spread over the wavefront | energy arrives in **packets**, photons |
| explains diffraction, interference, polarisation, refraction | explains the photoelectric effect and line spectra |

**How the ideas developed**: Newton thought of particles. Huygens thought of waves. Young's double slit showed interference, so the wave model was accepted. The photoelectric effect could not be explained with waves. Einstein used **photons** in 1905. We now use both models.

### Photon energy
$$E = hf = \frac{hc}{\lambda}$$

- Higher frequency means more energy per photon.
- Higher **intensity** (same frequency) means **more photons** per second, not photons with more energy.

### The electronvolt
**1 eV** is the energy transferred when an electron moves through a p.d. of 1 V.
1 eV = **1.60 × 10⁻¹⁹ J**. From J to eV: divide. From eV to J: multiply.

### Photons per second
number per second = **power ÷ energy of one photon**

### Worked example
A 1.0 mW laser, 650 nm.
1. E = 6.63 × 10⁻³⁴ × 3.00 × 10⁸ ÷ 650 × 10⁻⁹ = 3.06 × 10⁻¹⁹ J (1.9 eV)
2. n = 1.0 × 10⁻³ ÷ 3.06 × 10⁻¹⁹ = **3.3 × 10¹⁵ photons per second**

### Common mistakes
- Number of **electrons** worked out when photons are asked for.
- nm left as 10⁻⁶. It is 10⁻⁹.
- eV put into E = hf without changing to joules.
- "Brighter light has photons with more energy."
- Photon release explained without a **drop** between energy levels.
- Discussing the photoelectric effect when the question is only about photon energy.

Sources: Pearson IAL Physics specification Issue 3, points 2.3.57, 2.3.58 and 2.3.61. Examiner reports WPH12 October 2021 Q14, October 2022 Q17, June 2023 Q17.

## The photoelectric effect [2.3.59, 2.3.60, 2.3.62]

### Definitions
- **Photoelectric effect**: electrons are emitted from a metal surface when light of a high enough frequency falls on it.
- **Threshold frequency f₀**: the **minimum frequency** of light that can release electrons from that metal.
- **Work function φ**: the **minimum energy** needed for an electron to escape from the surface. φ = hf₀.

### Einstein's equation
$$hf = \phi + \tfrac{1}{2}mv^2_{max}$$

It is **maximum** kinetic energy, because electrons deeper in the metal need more energy to get out.

Graph of maximum kinetic energy against f: gradient = **h**, x-intercept = **f₀**, y-intercept = **−φ**.

### Why it shows that light comes as particles

| Observation | Photon explanation | Why waves fail |
|---|---|---|
| No emission below f₀, however bright | **one photon** gives its energy to **one electron**. hf < φ is not enough | with waves, energy would add up over time |
| Emission is **immediate** | one absorption is enough | there would be a delay |
| Brighter light: more electrons, same maximum kinetic energy | **more photons per second**, each with the same energy | the electrons would be faster |

### Worked example
φ = 2.3 eV, λ = 400 nm. hf = 4.97 × 10⁻¹⁹ J = 3.1 eV. Maximum kinetic energy = 3.1 − 2.3 = **0.8 eV** = 1.3 × 10⁻¹⁹ J.

### Charged zinc plate
A **negative** plate loses its charge under ultraviolet, because electrons leave. Visible light does nothing: its frequency is below f₀.

### Common mistakes
- Defining the threshold frequency but not linking it to the **release** of electrons.
- "More intensity gives more energy to each electron."
- Forgetting **rate**: more photons per second, so more electrons per second.
- Leaving out **one photon, one electron**.
- eV and J mixed in one equation.
- "Minimum energy to excite an electron." It is to **escape from the surface**.

Sources: Pearson IAL Physics specification Issue 3, points 2.3.59, 2.3.60 and 2.3.62. Examiner reports WPH12 October 2021 Q14, January 2022 Q13, June 2022 Q17, October 2023 Q17, January 2025 Q19.

## Atomic line spectra [2.3.63]

### The idea
Electrons in an atom can have only certain **discrete energy levels**.
- **Emission**: an electron **drops** to a lower level and releases **one photon**.
- **Absorption**: an electron takes in one photon and moves **up**. The photon must have **exactly** the energy of the gap.

$$\Delta E = E_1 - E_2 = hf = \frac{hc}{\lambda}$$

### Model answer: why does a gas give a line spectrum?
1. Electrons are **excited** to higher energy levels.
2. They **fall back** to lower levels and emit **photons**.
3. The energy of a photon equals the **difference** between two levels.
4. The levels are **discrete**, so only certain energy differences are possible.
5. E = hf, so only certain frequencies and wavelengths appear.

Each element has its own levels, so each has its **own** spectrum. That is how the gases in a star or a lamp are identified.

### Terms
- **Ground state**: the lowest level.
- **Ionisation**: the electron leaves the atom, at level 0 eV.
- Levels are negative, because energy must be supplied to free the electron.

### Worked example
From −1.51 eV to −3.40 eV: ΔE = 1.89 eV = 3.02 × 10⁻¹⁹ J.
λ = 6.63 × 10⁻³⁴ × 3.00 × 10⁸ ÷ 3.02 × 10⁻¹⁹ = **658 nm**, red.

### Electron or photon?
A free **electron** that hits an atom can give up **part** of its energy. A **photon** is absorbed completely or not at all.

### Common mistakes
- Not saying **discrete**.
- Standard phrases in the wrong order. Follow the steps above.
- Answering about the electron only when a photon is also asked about.
- eV not changed to joules.
- Energy of a level used in place of the **difference**.
- Emission and absorption swapped.

Sources: Pearson IAL Physics specification Issue 3, point 2.3.63. Examiner reports WPH12 January 2020 Q18, January 2021 Q14, October 2021 Q16.

## Current, potential difference and resistance [2.4.64, 2.4.65, 2.4.66]

### Definitions and formulas

| Quantity | Formula | Meaning | Unit |
|---|---|---|---|
| **Current** | $I = \frac{\Delta Q}{\Delta t}$ | rate of flow of charge | A |
| **Potential difference** | $V = \frac{W}{Q}$ | work done (energy transferred) per unit charge | V |
| **Resistance** | $R = \frac{V}{I}$ | p.d. divided by current | Ω |

- **Ohm's law**: current is directly proportional to p.d. **at constant temperature**. It is a special case. R = V/I always gives the resistance.
- 1 V = 1 J C⁻¹. 1 A = 1 C s⁻¹.
- Charge of an electron: 1.60 × 10⁻¹⁹ C. Number of electrons = Q ÷ e.
- **Conventional current** goes from + to −. Electrons move the other way.

### Meters
- **Ammeter**: in **series**, with a very low resistance.
- **Voltmeter**: in **parallel**, with a very high resistance.

### Worked example
0.25 A flows for 2.0 minutes through a 12 Ω resistor.
- Q = 0.25 × 120 = **30 C**
- Electrons: 30 ÷ 1.60 × 10⁻¹⁹ = **1.9 × 10²⁰**
- V = 0.25 × 12 = 3.0 V
- W = QV = 30 × 3.0 = **90 J**

### Using proportion in words
"R = V/I. If V stays **constant** and R increases, I decreases." You must say what is constant.

### Common mistakes
- Leaving out "V remains constant".
- "Voltage flows" or "current across". Current is **through**, p.d. is **across**.
- Ohm's law without **constant temperature**.
- Minutes in Q = It.
- "Resistance is the gradient of an I–V graph." It is **V ÷ I** at that point.
- P.d. defined as energy only. It is energy **per unit charge**.

Sources: Pearson IAL Physics specification Issue 3, points 2.4.64, 2.4.65 and 2.4.66. Examiner reports WPH12 January 2022 Q17.

## Circuits, power and energy [2.4.67, 2.4.68, 2.4.69]

### Two laws

| Law | Comes from |
|---|---|
| Sum of currents **into** a junction = sum **out of** it | conservation of **charge** |
| Sum of e.m.f.s round a loop = sum of p.d.s | conservation of **energy** |

| | Series | Parallel |
|---|---|---|
| Current | same everywhere | splits |
| P.d. | splits | same across each branch |
| Resistance | $R = R_1 + R_2$ | $\frac{1}{R} = \frac{1}{R_1} + \frac{1}{R_2}$ |

### Derivations
**Series**: V = V₁ + V₂ (energy). So IR = IR₁ + IR₂. The current is the same, so R = R₁ + R₂.
**Parallel**: I = I₁ + I₂ (charge). So V/R = V/R₁ + V/R₂. The p.d. is the same, so 1/R = 1/R₁ + 1/R₂.

### Power and energy
$$P = VI = I^2R = \frac{V^2}{R} \qquad W = VIt$$

They follow from P = W/t, with V = W/Q, I = Q/t and V = IR.

### Worked example
12 V supply. 6.0 Ω in series with two 8.0 Ω resistors in parallel.
1. Parallel pair: 4.0 Ω. Total: 10 Ω
2. I = 12 ÷ 10 = 1.2 A
3. P in the 6.0 Ω resistor = 1.2² × 6.0 = **8.6 W**
4. P.d. across the pair = 12 − 7.2 = 4.8 V. Current in each: 0.60 A.

### Which power formula?
Same current: P = I²R. Same p.d.: P = V²/R. Use the values **for that component**.

### Common mistakes
- Total resistance or total p.d. used for the power of **one** resistor.
- P = V²/R for the whole circuit when only one bulb is asked about.
- Forgetting the last step 1 ÷ (1/R).
- Derivations without charge or energy conservation.
- Not saying which quantity is the same.
- Thinking that one more resistor in parallel raises the total resistance. It **lowers** it.

Sources: Pearson IAL Physics specification Issue 3, points 2.4.67, 2.4.68 and 2.4.69. Examiner reports WPH12 June 2019 Q15, October 2020 Q18, October 2023 Q12.

## I–V graphs and what changes resistance [2.4.70, 2.4.79, 2.4.80]

### Shapes, with I on the y-axis

| Component | Graph | Why |
|---|---|---|
| **Ohmic conductor**, constant temperature | straight line through the origin | R constant |
| **Filament bulb** | S-curve that gets **less steep** | R rises as it heats |
| **Thermistor** (NTC) | curve that gets **steeper** | R falls as it heats |
| **Diode** | almost no current until about 0.6 V, then steep. None in reverse | conducts one way |

R at a point = V ÷ I. If the axes are swapped, the shapes swap too.

### Metals and heat
1. Higher temperature: the **lattice ions vibrate** with greater amplitude.
2. Electrons collide with them **more often** (higher **rate** of collisions).
3. The **drift velocity** falls, so I falls for the same V. **R rises**.
The number of conduction electrons stays the same.

### NTC thermistor and heat
1. Electrons gain energy and more of them are released: **the number of conduction electrons n increases**.
2. I = nqvA, so the current rises.
3. **R falls**. Lattice vibrations rise too, but the effect of n is much larger.

### LDR and light
Photons give electrons energy, so **more conduction electrons**. R falls when light intensity rises.

### Circuit to measure I–V
Variable supply or potential divider, ammeter in series, voltmeter in parallel. Reverse the supply for negative values. Put a resistor in series with a diode to protect it.

### Common mistakes
- Filament lamp explained when the question is about a **thermistor**, or the reverse.
- "More collisions." Say a higher **rate** of collisions.
- Atoms "move about more". They **vibrate** more.
- Electrons vibrate. The **ions** do.
- Voltmeter not across the thermistor: check what it measures.
- "Resistance is the gradient."

Sources: Pearson IAL Physics specification Issue 3, points 2.4.70, 2.4.79 and 2.4.80. Examiner reports WPH12 October 2019 Q14, January 2023 Q14, October 2023 Q14, October 2025 Q18.

## Resistivity and core practical 7 [2.4.71, 2.4.72]

### Formula
$$R = \frac{\rho l}{A}$$

- **Resistivity ρ**: property of the **material**, unit **Ω m**. Resistance belongs to one piece.
- l is the length. A is the cross-sectional area, πd²/4 for a wire.
- Double l: R doubles. Double d: A × 4, R ÷ 4.

### Core practical 7
1. Measure the **diameter** of the wire with a **micrometer** at several points and in two directions. Mean. Check the zero error.
2. Tape about 1 m of wire along a metre rule.
3. Connect one end and a sliding contact (crocodile clip) to a circuit with an ammeter in series and a voltmeter across the test length.
4. Measure V and I for lengths from 0.10 m to 0.90 m. R = V ÷ I.
5. Plot **R against l**. Straight line. Gradient = ρ ÷ A.
6. **ρ = gradient × A**

### Keep it accurate

| Problem | What to do |
|---|---|
| wire heats up, so R rises | **small current**, switch off between readings |
| contact resistance | the graph shows it as an intercept; the gradient is not changed |
| kinks | pull the wire straight |
| d has the largest percentage uncertainty | it counts **twice** in A |

### Worked example
Gradient 5.2 Ω m⁻¹, d = 0.34 mm.
A = π × (0.34 × 10⁻³)² ÷ 4 = 9.08 × 10⁻⁸ m². ρ = 5.2 × 9.08 × 10⁻⁸ = **4.7 × 10⁻⁷ Ω m**

### Common mistakes
- R and ρ mixed up. Write the formula and the units first.
- Gradient given as the resistivity. **Multiply by A**.
- Unit Ω m⁻¹. It is **Ω m**.
- Diameter as radius.
- mm² not changed to m²: × 10⁻⁶.
- "Resistivity rises with length."

Sources: Pearson IAL Physics specification Issue 3, points 2.4.71 and 2.4.72. Examiner reports WPH12 October 2019 Q15, June 2024 Q14, June 2025 Q11.

## Charge carriers: I = nqvA [2.4.73]

### Formula
$$I = nqvA$$

| Symbol | Meaning | Unit |
|---|---|---|
| n | number of charge carriers **per unit volume** | m⁻³ |
| q | charge on each | C |
| v | **drift velocity** | m s⁻¹ |
| A | cross-sectional area | m² |

**Drift velocity**: the **mean** velocity of the charge carriers along the wire. It is small, often less than 1 mm s⁻¹. The random speed of the electrons is much larger.

### Why resistivities differ so much

| Material | n / m⁻³ (about) | Resistivity |
|---|---|---|
| Metal (copper) | 10²⁹ | very low |
| Semiconductor | 10¹⁶ to 10²³ | medium |
| Insulator | almost none | very high |

For the same current and area, a semiconductor has a much higher drift velocity than a metal.

### Reasoning with it
- Two wires of the same material **in series**: I is the same, n and q are the same. So **vA is constant**. A thinner wire has a **higher** drift velocity.
- Half the diameter: A ÷ 4, v × 4.
- Two materials with the same I and A: the one with larger n has the lower v.

### Worked example
Copper: n = 8.5 × 10²⁸ m⁻³, I = 2.0 A, d = 1.0 mm.
A = 7.85 × 10⁻⁷ m². v = 2.0 ÷ (8.5 × 10²⁸ × 1.60 × 10⁻¹⁹ × 7.85 × 10⁻⁷) = **1.9 × 10⁻⁴ m s⁻¹**

### Common mistakes
- Drift velocity as "speed of electrons". It is the **mean** velocity along the wire.
- n as the number of electrons. It is **per unit volume**.
- Area from the diameter: πd² in place of πd²/4.
- Comparing two wires without saying what stays the same.
- "Electrons travel round the circuit at once, so the lamp lights at once." All electrons start to drift at nearly the same moment.
- Units mm² and cm³ mixed.

Sources: Pearson IAL Physics specification Issue 3, point 2.4.73. Examiner reports WPH12 June 2019 Q12, January 2021 Q11, June 2024 Q14.

## Potential dividers [2.4.74, 2.4.75, 2.4.76]

### Potential along a wire
Along a **uniform** wire that carries a current, the potential falls **evenly** with distance. p.d. between two points ∝ length between them: V = V_total × l ÷ L.

### The divider
Two resistors in series share the supply p.d. in the ratio of their resistances:

$$V_{out} = V_{in} \times \frac{R_2}{R_1 + R_2}$$

R₂ is the one that V_out is measured **across**.

A **potentiometer** with three connections gives any value from 0 to V_in. A variable resistor in series can't reach 0.

### With a sensor

| Sensor | Its resistance falls when |
|---|---|
| **Thermistor** (NTC) | temperature rises |
| **LDR** | light intensity rises |

### Model answer: thermistor and fixed resistor in series, voltmeter across the resistor
1. Temperature rises, so the thermistor's resistance **falls**.
2. The **total** resistance falls.
3. The current **increases** (V_in is constant).
4. The p.d. across the fixed resistor, V = IR, **increases**.
5. So the p.d. across the thermistor decreases.

### Worked example
6.0 V supply, thermistor 1.2 kΩ, resistor 800 Ω. V across the resistor = 6.0 × 800 ÷ 2000 = **2.4 V**.

### Load
A component connected across R₂ is in **parallel** with it. The combined resistance is smaller, so V_out **falls**.

### Common mistakes
- Voltmeter across the resistor, but the answer is about the thermistor. **Check where it is connected**.
- Steps left out: total resistance and current must be there.
- "The p.d. stays the same" for one part. Only the total is constant.
- Wrong symbol for a variable resistor or thermistor.
- No supply in the drawn circuit.
- Describing one temperature when the question asks for the values **below** it.

Sources: Pearson IAL Physics specification Issue 3, points 2.4.74, 2.4.75 and 2.4.76. Examiner reports WPH12 January 2021 Q19, January 2023 Q14, October 2023 Q14, October 2025 Q17.

## E.m.f. and internal resistance [2.4.77, 2.4.78]

### Definitions
- **E.m.f. ε**: the energy supplied by the source **per unit charge** that passes through it. Unit V.
- **Internal resistance r**: the resistance inside the source. Charge loses energy in it.
- **Terminal p.d. V**: the energy per unit charge transferred to the **external** circuit.

$$\varepsilon = I(R + r) \qquad V = \varepsilon - Ir$$

Ir is the "lost volts". When no current flows, V = ε.

### When the load changes
External resistance R falls → current rises → Ir rises → terminal p.d. **falls**. Example: car lights go dim when the starter motor runs.

r itself does **not** change.

### Core practical 8
1. Connect the cell to an ammeter and a **variable resistor** in series, with a switch. Voltmeter across the **cell**.
2. Set the variable resistor to its largest value. Close the switch, read V and I, open it again.
3. Repeat for at least six values.
4. Plot **V on the y-axis against I on the x-axis**.

V = −rI + ε is a straight line:
- **y-intercept = ε**
- **gradient = −r**

**Open the switch between readings**, so that the cell doesn't run down or heat up.

### Worked example
V = 1.42 V at 0.20 A and 1.30 V at 0.60 A. r = (1.42 − 1.30) ÷ 0.40 = **0.30 Ω**. ε = 1.42 + 0.20 × 0.30 = **1.48 V**.

### Common mistakes
- Not knowing which graph to draw or what its gradient means.
- E.m.f. used as the p.d. across the load.
- "Terminal p.d. is the same" in two circuits with different currents.
- Saying the internal resistance changes with R.
- Intercept read from an axis that does not start at I = 0.
- E.m.f. called a force. It is energy per unit charge.
- r given as negative.

Sources: Pearson IAL Physics specification Issue 3, points 2.4.77 and 2.4.78. Examiner reports WPH12 June 2019 Q19, January 2020 Q17, October 2021 Q17, June 2025 Q14.
