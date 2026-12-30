## Planning an investigation [P.1]

### Write a method that another person can follow
1. **Independent variable**: what you change, with which instrument, the range and the step.
2. **Dependent variable**: what you measure, with which instrument.
3. **Control variables**: name them, and say how you keep them the same.
4. **Technique** for accuracy: see below.
5. **Repeats and mean**.
6. **Graph**: what against what, and what the gradient gives.
7. **Safety**: one risk of this experiment and how you deal with it.

Read what the question already gives. Don't describe a different circuit.

### Techniques to name

| Measurement | Technique |
|---|---|
| **Oscillations** | time at least **10** and divide; **timing marker at the centre** of the oscillation, where the speed is greatest; let a few go first; repeat, mean |
| **Calipers, micrometer** | check for **zero error and correct** the readings; several places and directions |
| **Length with a rule** | eye level, set square against parallax |
| **Count rate** | long time, repeat, subtract the background count rate |
| **Temperature** | stir; wait until steady; read at eye level |

### Why a data logger?
- It takes readings of two quantities **at the same time**.
- It takes many readings in a **short time**, or over a very long time.
- It can draw the graph as you go.
- No reaction time.

Say why **this** experiment needs it.

### Risk and control

| Risk | Control |
|---|---|
| hot water or metal burns the skin | **heat-resistant** gloves or tongs |
| wire or spring snaps | goggles |
| radioactive source | tongs, distance, short time |

### Common mistakes
- Zero error only "checked". Say that you **correct** the reading.
- Timing marker with no position. It goes at the **centre**.
- "Gloves" with no kind, or gloves against electric shock.
- General sentences about data loggers.
- No instrument names: "a gauge", "a temperature meter".
- Ratios worked out when the question asks to **describe a method**.

Sources: Pearson IAL Physics specification Issue 3, point P.1. Examiner reports WPH16 January 2021 Q2, June 2022 Q4, June 2024 Q3, January 2025 Q1, June 2025 Q4, October 2025 Q1 and Q2.

## Judging data and improving [P.2]

### Look at a table for

| Point | Good data |
|---|---|
| number of values | five or more, better eight |
| range | wide, even steps |
| repeats | shown, with a mean |
| raw readings | same decimal places, equal to the resolution |
| calculated values | significant figures match the data |
| logarithms | **three decimal places** |
| units | in the heading; ln(V / V) has no unit |
| anomaly | checked and repeated |

### Significant figures of logarithms
In a log, only the figures **after the decimal point** count. A value with 3 significant figures gives a log with **3 decimal places**: ln 25.0 = 3.219.

### Saying what is wrong
Name the **column**, the fault and why it matters.
- "The mass is given to 1 decimal place in row 2 but to 2 in the others."
- "Only one reading of time at each length, so an anomaly can't be found."
- "No values between 0.4 m and 0.8 m."

### Improvements that score
- Time more oscillations: the **percentage** uncertainty in T falls.
- More values where the graph curves, or close to a peak.
- Light gate and data logger instead of a stopwatch.
- Larger range.

Each needs a reason.

### "Show that"
1. Write the formula.
2. Put in the numbers.
3. Give the answer to **one more** significant figure than the value in the question.
4. Compare.

### Common mistakes
- Significant figures of one column criticised because they differ from **another** column.
- Final gradient without its **minus sign** or unit.
- Ten figures from the calculator.
- "Repeat for accuracy." Say it lets you find anomalies and reduces the effect of **random** error.
- Logs with one or two decimal places.
- "Human error." Name the error.

Sources: Pearson IAL Physics specification Issue 3, point P.2. Examiner reports WPH16 October 2020 Q3, January 2021 Q1, June 2025 Q3 and Q4, October 2025 Q1.

## Graphs, logs and combining uncertainty [P.3]

### Make a straight line

| Relation | Plot | Gradient | Intercept |
|---|---|---|---|
| $y = ax^n$ | ln y against ln x | **n** | ln a |
| $y = ae^{bx}$ | ln y against **x** | b | ln a |
| $y = a/x$ | y against 1/x | a | 0 |

Write the log form, then **compare it with y = mx + c**. Example: V = V₀e^(−t/RC) gives ln V = −t/RC + ln V₀, so the gradient is −1/RC.

**Why is it a straight line?** Because the gradient is **constant**. Say which quantities are constant.

### Draw it
Labels such as **ln(V / V)**. Scale in 1, 2 or 5. Points fill more than half of each axis. The axes need not start at zero. Large triangle for the gradient.

### Percentage uncertainty (%U)
- One reading: **half the resolution**.
- Repeats: **half the range**.
- × or ÷: **add** the percentages.
- Power n: **multiply** the percentage by n.
- + or −: add the **absolute** uncertainties, then find the percentage.
- Give it to **1 or 2** significant figures.

### Worked example
g = 4π²l ÷ T². l: 0.2%, T: 0.5%. %U(g) = 0.2 + 2 × 0.5 = **1.2%**. g = 9.75 ± 0.12 m s⁻². Limits: 9.63 to 9.87. The accepted value 9.81 lies **inside**, so the result is accurate.

### Words

| Word | Meaning |
|---|---|
| **Accuracy** | close to the true value |
| **Precision** | repeated values lie close together |
| **Resolution** | the smallest interval the instrument can show |
| **Sensitivity** | how much the reading changes for a small change of the quantity |

### Common mistakes
- Full resolution used in place of **half**.
- Too many figures in %U.
- Precision used where accuracy is meant.
- ln of a negative or of a value in the wrong unit.
- Limits worked out but no conclusion.
- Percentages added for a sum such as l₁ + l₂.

Sources: Pearson IAL Physics specification Issue 3, point P.3. Examiner reports WPH16 October 2020 Q4, October 2022 Q4, June 2023 Q4, January 2024 Q4, June 2025 Q4.

## Core practical 9: force and momentum [CP.9]

### Set-up
Trolley on a track, string over a pulley, falling masses, two light gates and a timer.

### Steps
1. Tilt the track until the trolley rolls at **constant speed** by itself. Friction is now made up for.
2. Fix a card of known length L on the trolley.
3. Release the trolley. The gates give the time for the card at each gate, and the time Δt **between** the gates.
4. v₁ = L ÷ t₁ and v₂ = L ÷ t₂.
5. Change the force: move masses **from the trolley to the hanger**. The total mass stays constant.
6. Repeat each force three times.

### Analysis
FΔt = MΔv, with F = m g of the **hanging** masses and M = trolley + **all** masses.
- Plot MΔv against FΔt: gradient 1.
- Or plot Δv ÷ Δt against F: gradient = 1/M.

### Uncertainty

| Source | Action |
|---|---|
| friction | tilt the track, clean wheels |
| length of the card | calipers; card at right angles to the beam |
| string not parallel to the track | adjust the pulley |
| hanger hits the floor before gate 2 | shorter distance between the gates |

%U(v) = %U(L) + %U(t).

### Safety
Falling masses: box with foam, feet away. Stop block at the end of the track.

### Common mistakes
- Accelerating mass taken as the trolley only.
- Masses added to the hanger from the bench. Then M changes.
- Time for the card confused with the time between the gates.
- Method in general words. Write steps that somebody could **follow**.
- "Reduce friction" with no way to do it.
- F in grams.

Sources: Pearson IAL Physics specification Issue 3, point CP.9. Examiner reports WPH16 October 2020 Q1, October 2021 Q2.

## Core practical 10: collisions of spheres [CP.10]

### Set-up
Two ball bearings on a flat table, a ramp for the first, a camera **directly above**, a rule in the picture, tracking software.

### Steps
1. Weigh both balls. Measure the diameters.
2. Put ball B at rest. Let ball A roll from a fixed mark on the ramp, so its speed is the same each time.
3. Film the collision. Use a high frame rate.
4. In the software set the **scale** with the rule, and mark each ball frame by frame.
5. Speed = distance between frames ÷ time between frames. Take several frames.
6. Measure the angles from the first direction with a protractor or in the software.
7. Repeat with other angles and with balls of different mass.

### Analysis
- x: m_A u = m_A v_A cos α + m_B v_B cos β
- y: 0 = m_A v_A sin α − m_B v_B sin β
- Compare ½mv² totals before and after: elastic or not?

### Worked check
Before: 0.0120 kg m s⁻¹. After, in x: 0.0117. Difference 2.5%. If the uncertainty is 4%, momentum is conserved **within the uncertainty**.

### Errors

| Error | Action |
|---|---|
| parallax | camera at right angles to the table |
| blurred balls | more light, shorter exposure |
| friction slows the balls | use frames just before and just after the collision |
| table not level | spirit level |

### Why use ICT?
The motion is too fast for a stopwatch. The film gives position and time for **both** balls at the same moment, and you can play it again.

### Safety
Rolling balls on the floor can make people fall: use a tray with edges.

### Common mistakes
- No scale in the picture.
- Speeds added without their directions.
- "Momentum is conserved" with no numbers and no uncertainty.
- Camera to the side.
- Masses not measured.

Sources: Pearson IAL Physics specification Issue 3, point CP.10.

## Core practical 11: capacitor discharge [CP.11]

### Set-up
Capacitor, resistor, two-way switch, d.c. supply. Data logger or oscilloscope with voltage sensor across the **capacitor**.

### Steps
1. Check the working voltage of the capacitor. The supply must be **below the value printed on it**. Connect an **electrolytic** capacitor with the right polarity.
2. Switch to charge and wait more than 5RC.
3. Switch to discharge and start recording.
4. Read V every few seconds, until it is below 10% of the start.
5. Repeat with other values of R.

With a stopwatch: choose R and C so that RC is about 50 s or more. One person reads V, one calls the time.

### Analysis
ln V = ln V₀ − t/RC. Plot **ln(V / V) against t / s**.
- Gradient = −1/RC. So **C = −1 ÷ (R × gradient)**.
- Intercept = ln V₀.

From the curve: time for V to fall to 37% = RC.

### Worked example
Gradient −0.0213 s⁻¹, R = 100 kΩ. C = 1 ÷ (0.0213 × 1.00 × 10⁵) = 4.7 × 10⁻⁴ F = **470 µF**.

### Uncertainty
- Printed values are only true to ±10% or ±20%. Measure R with an ohmmeter.
- A voltmeter with a finite resistance also discharges the capacitor. A logger or digital meter has a very high resistance.

### Why a data logger here?
Large changes happen **quickly at the start**. It takes many V and t values at the same time, and draws the curve.

### Safety
An electrolytic capacitor connected the wrong way round, or above its voltage, can **explode**. Discharge it before you touch it.

### Common mistakes
- "Use a low p.d." with no link to the **value printed on the capacitor**.
- General circuit rules when the question is about the **electrolytic** capacitor.
- Discharge circuit drawn when charging is asked for.
- Trying to measure charge directly.
- General advantages of a logger, not for this experiment.
- V plotted against ln t.

Sources: Pearson IAL Physics specification Issue 3, point CP.11. Examiner reports WPH16 January 2021 Q2, June 2024 Q1, June 2025 Q1, October 2025 Q3.

## Core practical 12: calibrating a thermistor [CP.12]

### Set-up
Thermistor in series with a fixed resistor, d.c. supply, voltmeter, water bath, thermometer.

### Steps
1. Put the thermistor and the bulb of the thermometer **close together** in a beaker of ice and water.
2. Warm it slowly. Every 5 °C take the heat away, **stir**, wait until both readings are steady.
3. Read temperature and p.d. at the same time.
4. Go up to 80 °C. Read again while it cools. Mean.
5. Plot p.d. (y) against temperature (x): a smooth **calibration curve**.
6. To use it: read the p.d. for the temperature at which the heater must switch.

### Circuit symbols
- d.c. supply: cell or battery symbol, or two terminals marked + and −.
- **Variable resistor**: box with an **arrow through it**.
- **Thermistor**: box with a line through it that has a short flat end.
- Voltmeter in parallel, ammeter in series.

If the question asks you to **vary the current**, the circuit needs a variable resistor or a variable supply.

### Resistance of a thermistor
For many thermistors R = R₀e^(b/T), T in K. Plot **ln R against 1/T**: gradient b.

### Uncertainty
- Thermometer: half the resolution. A digital one shows 0.1 °C.
- The thermistor lags behind the water. Heat slowly.
- Self-heating: small current.

### Safety
Hot water: clamp the beaker, use heat-resistant gloves. Keep water away from the supply.

### Common mistakes
- Thermistor symbol drawn for a **variable resistor**, or the arrow missing.
- No way to change the current in the circuit.
- A labelled box in place of a symbol.
- Straight line forced through a curve.
- Heating too fast.
- Temperature in °C in the exponential formula.

Sources: Pearson IAL Physics specification Issue 3, point CP.12. Examiner reports WPH16 October 2023 Q1, January 2025 Q2.

## Core practical 13: specific latent heat [CP.13]

### Set-up
Two funnels with crushed ice, an immersion heater in one, ammeter, voltmeter, stopwatch, two beakers, balance.

### Steps
1. Use crushed ice that is **melting**, so it is at 0 °C.
2. Wait until water drips steadily from both funnels.
3. Put weighed beakers under them. Switch on the heater and start the stopwatch.
4. Read V and I during the time. Keep them constant with a variable resistor.
5. After about 10 minutes switch off and weigh both beakers.
6. Δm = m(with heater) − m(without heater).
7. **L = VIt ÷ Δm**

### Graph
Weigh the water every 2 minutes. Plot **mass against time** for both. Difference of the gradients × L = VI.

### Worked example
12.0 V, 4.0 A, 300 s: 14.4 kJ. Δm = 0.0430 kg. L = 14 400 ÷ 0.0430 = **3.3 × 10⁵ J kg⁻¹**.

### Errors

| Error | Effect on L |
|---|---|
| no control funnel | Δm too large, L **too small** |
| heater not covered with ice | energy goes to the air, L **too large** |
| ice below 0 °C | energy used to warm it, L too large |

### Vaporisation
Boil water in a beaker on a balance with a heater. Plot mass against time. L = VI ÷ (rate of loss of mass). Heat loss makes L too large. Two powers let you remove it.

### Safety
The heater and steam can burn. Use **heat-resistant** gloves, let the heater cool, never switch it on in air.

### Common mistakes
- "Safety gloves". Say heat-resistant or insulated.
- Gloves against electric shock.
- Total mass of the melted ice without the control subtracted.
- Minutes in VIt.
- "Heat loss" with no effect on the answer.

Sources: Pearson IAL Physics specification Issue 3, point CP.13. Examiner reports WPH16 January 2025 Q1.

## Core practical 14: pressure and volume [CP.14]

### Set-up
Air trapped above oil in a glass tube with a volume scale, a pressure gauge and a pump. Or a sealed syringe with a pressure sensor.

### Steps
1. Pump to the highest pressure. Wait two minutes, so that the gas is at **room temperature** again.
2. Read p and V. Read V at eye level, at the **bottom** of the meniscus.
3. Let out some air and repeat for at least six values.
4. Note the room temperature at the start and the end.

### Analysis
- **p against 1/V**: straight line through the origin, gradient = NkT.
- Or **ln p against ln V**: straight line with gradient **−1**. This tests the power.
- Number of molecules: N = gradient ÷ (kT).

### Worked example
Gradient of p against 1/V = 4.05 J at 293 K. N = 4.05 ÷ (1.38 × 10⁻²³ × 293) = **1.0 × 10²¹**.

### Other gas experiments

| Vary | Keep the same | Relation |
|---|---|---|
| T and p | volume (sealed flask) | p ∝ T in K |
| T and V | **pressure** (open capillary) | V ∝ T in K |

p against θ in °C: the line meets the axis at **−273 °C**.

A **data logger** reads temperature and pressure at the **same time**.

### Uncertainty
- Gauge: half the resolution.
- Dead volume in the tube to the gauge adds a constant to V.
- Fast changes heat the gas.

### Safety
Goggles and a safety screen: glass under pressure can break.

### Common mistakes
- Pressure listed as a variable when it is a control.
- °C used, or 271 added. It is **273**.
- "Temperature and time at the same time" when the pair is temperature and **pressure**.
- Instrument called "gauge" with no quantity.
- No wait after a change.
- p against V drawn as a straight line.

Sources: Pearson IAL Physics specification Issue 3, point CP.14. Examiner reports WPH16 January 2022 Q1, June 2023 Q1, January 2025 Q1, June 2025 Q2.

## Core practical 15: gamma and lead [CP.15]

### Set-up
Gamma source in a holder, lead sheets, Geiger–Müller tube, counter, stopwatch, calipers or micrometer, tongs.

### Steps
1. With the source far away, record the **background count** for 10 minutes. Find the count rate.
2. Fix source and tube in line at a constant distance.
3. Record the count for 5 minutes with no lead. Repeat, mean, count rate.
4. Subtract the background count rate: C.
5. Add lead sheets one by one. Measure each thickness x in several places. Total x = sum.
6. At least six thicknesses.

### Analysis
C = C₀e^(−μx), so ln C = −μx + ln C₀. Plot **ln C against x**. Gradient = **−μ**.

### Worked example
Gradient −0.058 mm⁻¹. Half-value thickness = ln 2 ÷ 0.058 = **12 mm**.

### Uncertainty
- The count N is random. Its uncertainty is about √N: N = 400 gives 5%, N = 10 000 gives **1%**. So count for a **long time**.
- Thickness: half the resolution of the instrument for each sheet.

### Safety with a source
- Handle it with **long tongs**.
- Keep your distance and keep the time short.
- Point it away from people.
- Back into the lead-lined box straight **after** use.

### Common mistakes
- "Measure the background radiation." Say **count rate**.
- Background measured but not **subtracted**.
- Lead-lined box as protection during the experiment, or when the diagram already shows it.
- Goggles, gloves or a lab coat against gamma radiation. They don't help.
- "Count for a minute" with no repeat.
- Short method with no instrument for the thickness.
- Distance changed when sheets are added.

Sources: Pearson IAL Physics specification Issue 3, point CP.15. Examiner reports WPH16 October 2020 Q2, June 2023 Q2.

## Core practical 16: mass from resonance [CP.16]

### Set-up
Signal generator, vibration generator, spring, masses, ruler with a marker.

### Steps
1. Hang a known mass on the spring. Set a low frequency.
2. Raise it slowly. Watch the amplitude against the ruler.
3. Find the frequency of the **largest amplitude**. Small steps near the peak. Come back from above. Mean.
4. Repeat for six or more masses.
5. Do the same with the unknown mass.

### Analysis
f² = k ÷ (4π²m). Plot **f² against 1/m** or **1/f² against m**. Read the unknown from the line.

Power check: ln f against ln m has gradient **−½**.

### Reading a resonance curve
Amplitude against frequency: the resonant frequency is under the **peak**. If the peak falls between two readings, take more there.

### Timing free oscillations: a related task
1. Pull the mass down a little and let go.
2. **Timing marker at the centre** of the oscillation: the mass passes there fastest, so the moment is clear.
3. Time 10 or more, and divide. Repeat and take the mean.
4. T = 2π√(m/k). Plot T² against m.

### Uncertainty
- Frequency: half the range of the repeats.
- Example: 10T = 7.94 s, 7.86 s, 7.90 s. Half range 0.04 s, 0.04 ÷ 7.90 = **0.5%** for T, 1.0% for T².
- Mass: check a slotted mass on a balance.

### Safety
Goggles, pad under the masses, clamp on the stand.

### Common mistakes
- Frequency read where the curve **starts**, not at the peak.
- Marker "to see where an oscillation starts and ends". Say **at the centre**.
- Many oscillations timed but not **divided**.
- Period of one oscillation timed once.
- Resonance not explained: driving frequency = natural frequency.
- Large amplitude, so that the spring goes past its limit.

Sources: Pearson IAL Physics specification Issue 3, point CP.16. Examiner reports WPH16 January 2024 Q1, June 2024 Q3, June 2025 Q4, October 2025 Q1.
