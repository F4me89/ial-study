## Electrode potentials and cells [16.1, 16.2, 16.3, 16.4, 16.5, 16.6]

### Definitions
- **Oxidation**: loss of electrons, oxidation number goes up. **Reduction**: gain, goes down.
- **Standard electrode potential, E°**: the emf of a half-cell connected to a **standard hydrogen electrode**, under standard conditions.
- **Standard conditions**: **298 K**, gases at **100 kPa**, ions at **1.00 mol dm⁻³**.

### Standard hydrogen electrode
- H₂ gas at 100 kPa bubbles over **platinum** coated with platinum black, in 1.00 mol dm⁻³ H⁺ at 298 K.
- 2H⁺(aq) + 2e⁻ ⇌ H₂(g), **E° = 0.00 V** by definition.
- It is needed because one half-cell alone can't be measured. Only a **difference** can.

### Half-cells

| Type | Electrode | Example |
|---|---|---|
| Metal and its ion | the metal | Cu in 1.00 mol dm⁻³ Cu²⁺ |
| Non-metal and its ion | **platinum** | Cl₂ at 100 kPa over Pt in Cl⁻ |
| Two ions of one element | **platinum** | Fe²⁺ and Fe³⁺, **both** 1.00 mol dm⁻³ |

### Core practical 12
1. Clean two metal strips with sandpaper. Stand each in a solution of its ions.
2. Join the solutions with a **salt bridge**: filter paper soaked in KNO₃ solution. Ions move through it and complete the circuit.
3. Connect the metals with a **high-resistance voltmeter**. No current flows, so you read the full emf.
4. The metal on the negative terminal gives up electrons.

### Common mistakes
- Forgetting the **temperature** in the conditions for the hydrogen electrode.
- Leaving out **platinum**.
- A power supply drawn in place of a voltmeter.
- A salt bridge of KCl with silver ions. AgCl would form. Use KNO₃.
- "Concentration 1 mol" without dm⁻³.
- For Fe₂(SO₄)₃, 0.5 mol dm⁻³ gives 1.00 mol dm⁻³ of Fe³⁺.

Sources: Pearson IAL Chemistry specification Issue 1, points 16.1 to 16.6. Examiner reports WCH15 October 2020 Q21, June 2023 Q21, October 2024 Q17.

## Cell diagrams and emf [16.7, 16.8, 16.9]

### Formula
$$E^\circ_{cell} = E^\circ_{right} - E^\circ_{left}$$

Right is where **reduction** happens.

### Cell diagram
Zn(s) | Zn²⁺(aq) ⦙⦙ Cu²⁺(aq) | Cu(s)

- **|** a boundary between phases. **⦙⦙** the salt bridge. A **comma** separates species in the same phase.
- **Reduced** forms on the **outside**, oxidised forms next to the bridge.
- No electrons in the diagram.
- Add **Pt** at the end if there is no metal: ⦙⦙ Fe³⁺(aq), Fe²⁺(aq) | Pt(s)

### Worked example
Zn²⁺/Zn −0.76 V; Cu²⁺/Cu +0.34 V
1. The more positive one is reduced: copper, on the right.
2. E°cell = 0.34 − (−0.76) = **+1.10 V**
3. The more negative half-equation is reversed: Zn → Zn²⁺ + 2e⁻
4. Overall: Zn + Cu²⁺ → Zn²⁺ + Cu

**Do not multiply E°** when you multiply a half-equation.

### Why conditions matter
Each half-cell is an equilibrium: Cu²⁺ + 2e⁻ ⇌ Cu.
- More Cu²⁺: the equilibrium moves right, fewer electrons are left on the metal, so E is **more positive**.
- Less Cu²⁺: E is less positive.
- Temperature and gas pressure change E too. So values can only be compared under the **same** conditions.

### Common mistakes
- Species in the wrong order. Check that the oxidised forms are at the bridge.
- Electrons in the cell diagram.
- Half-equations with no electrons, or the wrong number.
- Subtracting the wrong way: 0.34 − 0.76.
- Comparing two E° values and not calculating E°cell.
- No sign. Always write + or −.
- Equal signs for cells that are not standard.

Sources: Pearson IAL Chemistry specification Issue 1, points 16.7, 16.8 and 16.9. Examiner reports WCH15 October 2020 Q21, October 2023 Q18, June 2024 Q14, October 2024 Q17, October 2025 Q12.

## Predicting reactions with E° [16.10, 16.11, 16.12, 16.13, 16.14]

### Rule
A reaction is **thermodynamically feasible** if **E°cell is positive**.

### Method
1. Write both half-equations with E°.
2. The one with the **more positive** E° goes forwards (reduction).
3. Reverse the other.
4. E°cell = E°(reduced) − E°(oxidised). State: "**positive, so feasible**".
5. Balance the electrons and add.

### Electrochemical series

| | E° / V | |
|---|---|---|
| Zn²⁺ + 2e⁻ ⇌ Zn | −0.76 | right side: **strong reducing agent** |
| Cu²⁺ + 2e⁻ ⇌ Cu | +0.34 | |
| Fe³⁺ + e⁻ ⇌ Fe²⁺ | +0.77 | |
| Cl₂ + 2e⁻ ⇌ 2Cl⁻ | +1.36 | |
| MnO₄⁻ + 8H⁺ + 5e⁻ ⇌ Mn²⁺ + 4H₂O | +1.51 | left side: **strong oxidising agent** |

### Links to entropy and K
E°cell ∝ **ΔS_total** and E°cell ∝ **ln K**. A large positive E°cell means a large K.

### Disproportionation: Cu⁺
- Cu⁺ + e⁻ ⇌ Cu, +0.52 V
- Cu²⁺ + e⁻ ⇌ Cu⁺, +0.15 V
- E°cell = 0.52 − 0.15 = **+0.37 V**. So 2Cu⁺ → Cu + Cu²⁺ is feasible in solution.

Both half-equations must contain the **same species**, once on the left and once on the right.

### When the prediction fails
- **Kinetics**: a high activation energy makes the reaction too slow.
- **Conditions are not standard**: concentration, temperature or pressure changes E.

Example: concentrated HCl reacts with MnO₂, although E°cell is negative. High [Cl⁻] and [H⁺] change the potentials.

### Common mistakes
- A calculation with no conclusion. Say positive, so feasible.
- Wrong pair of half-equations for a disproportionation.
- "Feasible" used to mean fast.
- Not naming the species: is it Cl₂ or Cl⁻ that changes?
- "Not standard" with no detail. Say **which** condition and which way E changes.

Sources: Pearson IAL Chemistry specification Issue 1, points 16.10 to 16.14. Examiner reports WCH15 January 2021 Q19, June 2022 Q17, January 2023 Q20, January 2024 Q16.

## Redox titrations [16.15, 16.16, 16.17]

### Two titrations

| | 13a: manganate(VII) | 13b: thiosulfate |
|---|---|---|
| Equation | MnO₄⁻ + 8H⁺ + **5Fe²⁺** → Mn²⁺ + 4H₂O + 5Fe³⁺ | I₂ + **2S₂O₃²⁻** → 2I⁻ + S₄O₆²⁻ |
| In the burette | KMnO₄ | Na₂S₂O₃ |
| Indicator | none, it is **self-indicating** | **starch**, added when the solution is **pale yellow** |
| End point | first **permanent pale pink** | blue-black to **colourless** |
| Acid | dilute **H₂SO₄**, excess | |

- Not HCl for 13a: MnO₄⁻ would oxidise Cl⁻. Not HNO₃: it is an oxidising agent itself.
- Too little acid gives brown MnO₂.
- With ethanedioate the ratio is **2MnO₄⁻ : 5C₂O₄²⁻**. Warm it to about 60 °C.
- Read the **top** of the meniscus, because the solution is dark.
- To measure an oxidising agent: add **excess KI**, then titrate the I₂ formed.

### Calculation plan
1. n of the solution in the burette, n = cV
2. **Ratio** → n in the 25.0 cm³
3. **Scale up** to the flask, for example × 10
4. mass = n × M
5. percentage of the sample

### Worked example
Iron tablet, 1.00 g in 250 cm³. 25.0 cm³ needs 8.00 cm³ of 0.00500 mol dm⁻³ KMnO₄.
1. 4.00 × 10⁻⁵ mol MnO₄⁻
2. × 5 = 2.00 × 10⁻⁴ mol Fe²⁺
3. × 10 = 2.00 × 10⁻³ mol
4. × 55.8 = 0.112 g, so **11.2%**

### Uncertainty
Add the percentage uncertainties of burette, pipette, flask and balance. A small titre has a large one. If two samples differ by **less** than the uncertainty, you can't say that they are different.

### Common mistakes
- Forgetting one of two ratios, or the dilution.
- Starch added at the start. It holds on to the iodine.
- Colours reversed.
- No plan. Draw a short flow diagram first.

Sources: Pearson IAL Chemistry specification Issue 1, points 16.15, 16.16 and 16.17. Examiner reports WCH15 October 2021 Q20, January 2024 Q16, October 2025 Q13.

## Fuel cells [16.18, 16.19]

### Must know
A **fuel cell** turns the energy of the reaction between a **fuel and oxygen** into a **voltage**. Fuel and oxygen are supplied all the time. There is no flame.

### Hydrogen–oxygen fuel cell

| | Acidic electrolyte | Alkaline electrolyte |
|---|---|---|
| **Negative electrode**, oxidation | H₂ → 2H⁺ + 2e⁻ | H₂ + 2OH⁻ → 2H₂O + 2e⁻ |
| **Positive electrode**, reduction | O₂ + 4H⁺ + 4e⁻ → 2H₂O | O₂ + 2H₂O + 4e⁻ → 4OH⁻ |
| Overall | 2H₂ + O₂ → 2H₂O | the same |
| E°cell | +1.23 V | +1.23 V |

How it works, acidic type:
1. Hydrogen splits on a **platinum catalyst** and gives up electrons.
2. Electrons flow through the **outer circuit**. This is the current.
3. H⁺ ions pass through the **membrane** (electrolyte).
4. At the other electrode O₂, H⁺ and electrons form water.

### Other fuels
Methanol and other hydrogen-rich fuels can be used:
- CH₃OH + H₂O → CO₂ + 6H⁺ + 6e⁻
- They are liquids, so easier to store. But they release CO₂.

### Compared with a petrol engine

| Good | Problems |
|---|---|
| only water from hydrogen, no CO, NOₓ or soot | hydrogen is explosive and hard to store |
| more efficient | making H₂ often uses fossil fuels |
| quiet, no recharging | platinum is expensive; few filling stations |

### Common mistakes
- Hydrogen **burns** in the cell. It does not. Electrons are transferred at electrodes.
- Only saying that fuel cells are clean. Explain **how** they work: electrodes, electrons, ions.
- H⁺ in the equations of an alkaline cell. Use **OH⁻**.
- Electrons unbalanced in the overall equation.
- An alkaline cell or a reactive metal given as an alternative **fuel**. Name methanol, ethanol or methane.

Sources: Pearson IAL Chemistry specification Issue 1, points 16.18 and 16.19. Examiner reports WCH15 June 2024 Q18, October 2024 Q17.

## Transition metals: configuration and oxidation numbers [17.1, 17.2, 17.3]

### Definition
A **transition metal** is a d-block element that forms **one or more stable ions with incompletely filled d-orbitals**.

- **Sc is not**: Sc³⁺ is [Ar], with no d electrons.
- **Zn is not**: Zn²⁺ is [Ar] 3d¹⁰, full.

### Configurations

| Atom | Configuration | Ion | Configuration |
|---|---|---|---|
| Ti | 3d² 4s² | Ti³⁺ | 3d¹ |
| V | 3d³ 4s² | V³⁺ | 3d² |
| **Cr** | **3d⁵ 4s¹** | Cr³⁺ | 3d³ |
| Mn | 3d⁵ 4s² | Mn²⁺ | 3d⁵ |
| Fe | 3d⁶ 4s² | Fe²⁺ / Fe³⁺ | 3d⁶ / 3d⁵ |
| Co | 3d⁷ 4s² | Co²⁺ | 3d⁷ |
| Ni | 3d⁸ 4s² | Ni²⁺ | 3d⁸ |
| **Cu** | **3d¹⁰ 4s¹** | Cu⁺ / Cu²⁺ | 3d¹⁰ / 3d⁹ |

- All start with [Ar].
- **Ions lose 4s electrons first.**
- Cr and Cu: one electron in each 3d orbital, or a full 3d sub-shell, with a single 4s electron, is more stable.

### Why variable oxidation numbers?
1. The **3d and 4s** electrons have **similar energies**.
2. So a different number of them can be lost or shared. Successive ionisation energies rise only gradually.
3. The extra energy for a higher charge is balanced by a more exothermic hydration enthalpy or lattice energy.

High oxidation numbers appear in covalently bonded ions with oxygen: MnO₄⁻ (+7), Cr₂O₇²⁻ (+6).

### Common mistakes
- 4s electrons left in the ion: Mn²⁺ is 3d⁵, not 3d³ 4s².
- "Partly filled d-orbitals" about the atom. The definition is about the **ion**.
- Atomic number used in place of relative atomic mass in a calculation.
- Oxidation number of the compound. Name the **element**.
- Writing Cu as 3d⁹ 4s².

Sources: Pearson IAL Chemistry specification Issue 1, points 17.1, 17.2 and 17.3. Examiner reports WCH15 October 2020 Q25, January 2023 Q20, June 2023 Q21.

## Complex ions and their shapes [17.4, 17.5, 17.6, 17.10, 17.12, 17.13, 17.14]

### Definitions
- **Ligand**: a molecule or ion with a **lone pair** that it donates to a central metal ion to form a **dative covalent (coordinate) bond**.
- **Complex ion**: a central metal ion surrounded by ligands.
- **Coordination number**: the number of **coordinate bonds** to the metal ion. It is not always the number of ligands.
- **Monodentate**: one coordinate bond per ligand, such as H₂O, OH⁻, NH₃, Cl⁻.

### Shapes

| Coordination number | Shape | Angle | Example |
|---|---|---|---|
| 6 | **octahedral** | 90° | [Cu(H₂O)₆]²⁺ |
| 4 | **tetrahedral** | 109.5° | [CuCl₄]²⁻, [CoCl₄]²⁻ |
| 4 | square planar | 90° | cis-platin |

- **Why octahedral?** Six pairs of electrons repel and take positions as far apart as possible.
- **Why tetrahedral with Cl⁻?** Chloride **ions** are larger than water and ammonia, and negative, so they repel. Only four fit round the metal ion.

### Charge of a complex
Charge = charge of the metal ion + charges of the ligands.
- [CoCl₄]²⁻: +2 + 4(−1) = −2
- Fe³⁺ with one SCN⁻ and five H₂O: +3 − 1 = **+2**, [Fe(SCN)(H₂O)₅]²⁺

### Drawing an octahedral complex
Two bonds vertical, two wedges, two dashed. Bond from the **donor atom**: O of H₂O, N of NH₃. Put square brackets round it with the charge outside.

### Common mistakes
- NH₃ joined through H, or H₂O joined through H.
- "Chlorine atoms" or "chlorine molecules" as ligands. They are **chloride ions**.
- "Chloride is bigger" with no link to how many can fit.
- Forgetting the other water ligands that make up six.
- A flat drawing.
- Leaving out **lone pair** in the definition of a ligand.

Sources: Pearson IAL Chemistry specification Issue 1, points 17.4 to 17.14. Examiner reports WCH15 October 2022 Q22, October 2024 Q18, June 2025 Q15.

## Why complexes are coloured [17.7, 17.8, 17.9, 17.11]

### Model answer
1. The **ligands** split the **d-orbitals** (plural) into **two energy levels**.
2. Electrons **absorb** light energy of certain frequencies in the visible region and move from the lower to the higher level. This is a **d–d transition**.
3. The remaining light is transmitted or reflected. We see the **complementary** colour.

So a blue solution absorbs orange and red light.

### Colourless ions

| Ion | d electrons | Why no colour |
|---|---|---|
| Sc³⁺, Al³⁺ | none | no electrons to move |
| Zn²⁺, Cu⁺ | 3d¹⁰ | no **space** in the higher level |

A solid such as anhydrous CuSO₄ is white: with no **ligands** there is no splitting.

### What changes a colour?
The energy gap changes with

| Change | Example |
|---|---|
| **Oxidation number** | Fe²⁺ pale green, Fe³⁺ yellow-brown |
| **Ligand** | [Cu(H₂O)₆]²⁺ pale blue, [Cu(NH₃)₄(H₂O)₂]²⁺ deep blue |
| **Coordination number** | [Co(H₂O)₆]²⁺ pink, [CoCl₄]²⁻ blue |

### Flame colour is different
In a flame test electrons **fall** and **emit** light. In a complex they rise and **absorb** light.

### Common mistakes
- "The d-orbital splits." One orbital can't split. The **d-orbitals** split into two sets.
- No mention of the **ligands** as the cause.
- "Electrons fall back and give out colour." That is for flames.
- "A full d sub-shell can't split." It can split, but no **transition** is possible.
- "Reflects blue light" with no absorption.
- Talking of active sites or incomplete orbitals when the question is about colour.

Sources: Pearson IAL Chemistry specification Issue 1, points 17.7, 17.8, 17.9 and 17.11. Examiner reports WCH15 October 2021 Q20, January 2022 Q10, January 2024 Q17, June 2025 Q16.

## Cis-platin, multidentate ligands and haemoglobin [17.15, 17.16, 17.17, 17.25]

### Cis-platin
- [Pt(NH₃)₂Cl₂], **square planar**, bond angles 90°.
- **Cis**: the two Cl are next to each other. **Trans**: opposite.
- Used in **cancer treatment**. It binds to DNA in the cancer cells and stops them dividing.
- It is supplied as the single **cis** isomer, because the trans isomer does not work and can be harmful.

### Types of ligand

| Type | Bonds per ligand | Example |
|---|---|---|
| Monodentate | 1 | H₂O, NH₃, Cl⁻ |
| **Bidentate** | 2 | 1,2-diaminoethane, NH₂CH₂CH₂NH₂ ("en"); ethanedioate |
| **Hexadentate** | 6 | EDTA⁴⁻ |

[Cr(en)₃]³⁺ has 3 ligands but coordination number **6**. Its two forms are **non-superimposable mirror images**, so it has optical isomers.

### Why multidentate complexes are more stable
[Cu(H₂O)₆]²⁺ + EDTA⁴⁻ → [CuEDTA]²⁻ + 6H₂O
1. 2 particles become **7**.
2. So **ΔS_system is positive**.
3. The same number of coordinate bonds break and form, so ΔH is small.
4. **ΔS_total** is positive and the reaction goes well to the right.

### Haemoglobin
- An **iron(II)** complex. Haem is a **multidentate** ligand with 4 nitrogen atoms. The protein gives a fifth bond, and O₂ takes the sixth place.
- **Carbon monoxide** replaces O₂ by **ligand exchange**. It binds more strongly, so the blood carries less oxygen.

### Common mistakes
- "Multidentate" or "polydentate" for a ligand with two bonds. Say **bidentate**.
- Coordination number 3 for [Cr(en)₃]³⁺.
- Cis-platin drawn as a tetrahedron.
- Particles not counted when explaining ΔS.
- Iron(III) in haemoglobin. It is **iron(II)**, and it stays +2 when O₂ binds.
- "CO kills the cells." Say it replaces oxygen on the iron.
- Optical isomers explained without **non-superimposable**.

Sources: Pearson IAL Chemistry specification Issue 1, points 17.15, 17.16, 17.17 and 17.25. Examiner reports WCH15 January 2024 Q17, June 2024 Q16, October 2024 Q18, June 2025 Q15.

## Vanadium: colours and redox [17.18, 17.19]

### The four oxidation states

| Oxidation number | Ion | Colour |
|---|---|---|
| +5 | VO₂⁺ (or VO₃⁻) | **yellow** |
| +4 | VO²⁺ | **blue** |
| +3 | V³⁺ | **green** |
| +2 | V²⁺ | **violet** |

Zinc and dilute acid reduce it step by step: yellow, (green mixture), blue, green, violet. Keep out air for the last step, because oxygen oxidises V²⁺.

### Half-equations

| Half-equation | E° / V |
|---|---|
| VO₂⁺ + 2H⁺ + e⁻ ⇌ VO²⁺ + H₂O | +1.00 |
| VO²⁺ + 2H⁺ + e⁻ ⇌ V³⁺ + H₂O | +0.34 |
| V³⁺ + e⁻ ⇌ V²⁺ | −0.26 |
| Zn²⁺ + 2e⁻ ⇌ Zn | −0.76 |

### How far does a reducing agent go?
It reduces each state whose E° is **more positive** than its own.

| Reducing agent | E° | Stops at |
|---|---|---|
| Zn | −0.76 | V²⁺ |
| SO₂ (SO₄²⁻/SO₂) | about +0.17 | V³⁺ |
| Fe²⁺ (Fe³⁺/Fe²⁺) | +0.77 | VO²⁺ |

### Model answer: zinc and VO²⁺
E°cell = 0.34 − (−0.76) = **+1.10 V**. It is positive, so VO²⁺ is reduced to V³⁺.
2VO²⁺ + 4H⁺ + Zn → 2V³⁺ + 2H₂O + Zn²⁺

### Common mistakes
- VO₂⁺ (+5) and VO²⁺ (+4) mixed up.
- "No reaction" with no use of the data. Calculate E°cell for each step.
- E°cell without its **sign**.
- No equations when the question asks for them.
- The green after yellow named as V³⁺. It is a **mixture** of yellow and blue.
- M of VO₃⁻ used for the mass of **vanadium**. Use 50.9.

Sources: Pearson IAL Chemistry specification Issue 1, points 17.18 and 17.19. Examiner reports WCH15 October 2020 Q24, October 2022 Q19, October 2025 Q12.

## Chromium [17.20, 17.21]

### Species and colours

| Ion | Oxidation number | Colour |
|---|---|---|
| Cr₂O₇²⁻ dichromate(VI) | +6 | **orange** |
| CrO₄²⁻ chromate(VI) | +6 | **yellow** |
| Cr³⁺ | +3 | **green** (in most solutions) |
| Cr²⁺ | +2 | **blue** |

### Down: zinc and acid
- Cr₂O₇²⁻ + 14H⁺ + 6e⁻ → 2Cr³⁺ + 7H₂O, E° = +1.33 V
- Cr³⁺ + e⁻ → Cr²⁺, E° = −0.41 V

Zinc (−0.76 V) does both. Cr²⁺ is oxidised by air, so work without oxygen.

Overall first step: Cr₂O₇²⁻ + 14H⁺ + 3Zn → 2Cr³⁺ + 7H₂O + 3Zn²⁺

### Up: making dichromate(VI)
1. Add excess NaOH to Cr³⁺. A green precipitate forms and dissolves to [Cr(OH)₆]³⁻.
2. Add **hydrogen peroxide** and warm. The solution goes **yellow**: chromate(VI).
 2[Cr(OH)₆]³⁻ + 3H₂O₂ → 2CrO₄²⁻ + 2OH⁻ + 8H₂O
3. Boil to remove extra H₂O₂. Cool and **acidify**. The solution goes **orange**.

### The equilibrium
2CrO₄²⁻ + 2H⁺ ⇌ Cr₂O₇²⁻ + H₂O

| Add | Equilibrium moves | Colour |
|---|---|---|
| **Acid** | right | yellow to orange |
| **Alkali** (removes H⁺) | left | orange to yellow |

It is **not redox**: chromium is +6 on both sides.

### Common mistakes
- Colours not known. Learn the table.
- Chromium(III) to chromium(VI) with electrons **added**. Oxidation **removes** electrons.
- Acid used with H₂O₂ to make chromate. The oxidation is done in **alkali**.
- Calling the chromate–dichromate change oxidation.
- Dichromate as a product of oxidation. It is **reduced** when it reacts.

Sources: Pearson IAL Chemistry specification Issue 1, points 17.20 and 17.21. Examiner reports WCH15 June 2022 Q15, June 2024 Q14.

## Reactions with hydroxide and ammonia, ligand exchange [17.22, 17.23, 17.24]

### Observations

| Ion | Solution | With NaOH or NH₃ | Excess NaOH | Excess NH₃ |
|---|---|---|---|---|
| **Cr³⁺** | green | green ppt | dissolves, green | dissolves slowly, purple |
| **Mn²⁺** | very pale pink | off-white ppt, browns in air | no change | no change |
| **Fe²⁺** | pale green | green ppt, browns in air | no change | no change |
| **Fe³⁺** | yellow-brown | red-brown ppt | no change | no change |
| **Co²⁺** | pink | blue ppt | no change | dissolves, yellow-brown |
| **Ni²⁺** | green | green ppt | no change | dissolves, blue |
| **Cu²⁺** | blue | blue ppt | no change | dissolves, **deep blue** |
| **Zn²⁺** | colourless | white ppt | dissolves, colourless | dissolves, colourless |

### Equations
- **Deprotonation**: [Cu(H₂O)₆]²⁺ + 2OH⁻ → [Cu(OH)₂(H₂O)₄] + 2H₂O. Ammonia acts as a base: [Cu(H₂O)₆]²⁺ + 2NH₃ → [Cu(OH)₂(H₂O)₄] + 2NH₄⁺
- **Amphoteric** (reacts with acid **and** alkali), Cr(OH)₃ and Zn(OH)₂:
 [Cr(OH)₃(H₂O)₃] + 3OH⁻ → [Cr(OH)₆]³⁻ + 3H₂O
 [Cr(OH)₃(H₂O)₃] + 3H⁺ → [Cr(H₂O)₆]³⁺
- **Ligand exchange**: [Cu(OH)₂(H₂O)₄] + 4NH₃ → [Cu(NH₃)₄(H₂O)₂]²⁺ + 2H₂O + 2OH⁻

### With concentrated HCl
- [Cu(H₂O)₆]²⁺ (blue) + 4Cl⁻ ⇌ [CuCl₄]²⁻ (**yellow**) + 6H₂O. A mixture looks green.
- [Co(H₂O)₆]²⁺ (**pink**) + 4Cl⁻ ⇌ [CoCl₄]²⁻ (**blue**) + 6H₂O

The coordination number goes from 6 to 4. Water reverses the change.

### Common mistakes
- Charges that don't balance. Check the total on each side.
- "Ligand exchange" for the first precipitate. H⁺ is removed, so it is **deprotonation**.
- Zinc with six ammonia ligands. It is [Zn(NH₃)₄]²⁺. Cobalt, nickel and chromium have **six**.
- Not saying what happens with **excess**, or that nothing happens.

Sources: Pearson IAL Chemistry specification Issue 1, points 17.22, 17.23 and 17.24. Examiner reports WCH15 October 2021 Q18, June 2022 Q13, October 2022 Q22.

## Transition metals as catalysts [17.26, 17.27, 17.28, 17.29, 17.30, 17.31, 17.32]

### Two types

| | Heterogeneous | Homogeneous |
|---|---|---|
| Phase | different from the reactants | same as the reactants |
| How | reaction on the **surface** | through an **intermediate** |
| Why these metals | d and s electrons bond weakly to gases | they change **oxidation number** easily |

### On a surface: catalytic converter
2CO + 2NO → 2CO₂ + N₂, on platinum and rhodium
1. CO and NO are **adsorbed** onto the surface.
2. Their bonds **weaken** and they react.
3. **CO₂ and N₂ are desorbed** from the surface.

### Contact process, V₂O₅
1. SO₂ + V₂O₅ → SO₃ + V₂O₄: V goes from **+5 to +4**
2. V₂O₄ + ½O₂ → V₂O₅: V goes **back to +5**

So the catalyst is regenerated. It is heterogeneous: solid with gases.

### Fe²⁺ with I⁻ and S₂O₈²⁻
S₂O₈²⁻ + 2I⁻ → 2SO₄²⁻ + I₂ is slow, because **two negative ions repel**.
1. S₂O₈²⁻ + 2Fe²⁺ → 2SO₄²⁻ + 2Fe³⁺
2. 2Fe³⁺ + 2I⁻ → 2Fe²⁺ + I₂

Each step is between ions of **opposite** charge, so Eₐ is lower. Fe³⁺ works too: the steps run in the other order.

### Autocatalysis
2MnO₄⁻ + 16H⁺ + 5C₂O₄²⁻ → 2Mn²⁺ + 8H₂O + 10CO₂
A **product, Mn²⁺**, is the catalyst. The rate starts slow, gets **faster** as Mn²⁺ forms, then slows as the reactants run out.

### Common mistakes
- V₂O₅ called homogeneous.
- Not saying that the **products** leave the surface.
- No mention of the **surface**.
- Iron and vanadium swapped: iron for the Haber process, V₂O₅ for the contact process.
- S₂O₃²⁻ (thiosulfate) in place of **S₂O₈²⁻** (peroxodisulfate).
- One equation only. Show both steps, so that the catalyst comes back.

Sources: Pearson IAL Chemistry specification Issue 1, points 17.26 to 17.32. Examiner reports WCH15 October 2020 Q24, January 2021 Q23, October 2025 Q12.

## Core practical 14: making a complex [17.33]

### Tetraamminecopper(II) sulfate
[Cu(H₂O)₆]²⁺ + 4NH₃ → [Cu(NH₃)₄(H₂O)₂]²⁺ + 4H₂O. The solid is [Cu(NH₃)₄]SO₄·H₂O.

| Step | Why |
|---|---|
| 1. Dissolve about 1.5 g of CuSO₄·5H₂O in a little warm water | small volume, so that less product stays in solution |
| 2. In a **fume cupboard** add concentrated ammonia and stir until the first precipitate dissolves | excess ammonia gives the deep blue complex |
| 3. Pour into cold **ethanol** and mix gently | the complex is **less soluble in ethanol**, so crystals form |
| 4. Cool in an **ice bath** | lowers the solubility further |
| 5. Filter under reduced pressure (Buchner funnel) | fast, and gives a drier solid |
| 6. Wash with a little **cold ethanol** | removes impurities and dissolves little product |
| 7. Dry between filter papers, then weigh | |

Do not dry in a hot oven. The complex loses ammonia.

### Yield
1. n(CuSO₄·5H₂O) = mass ÷ 249.6
2. 1 : 1 ratio, so the same amount of product
3. Theoretical mass = n × **245.6** for [Cu(NH₃)₄]SO₄·H₂O
4. % yield = actual ÷ theoretical × 100

Example: 1.50 g gives n = 0.00601 mol, so 1.48 g at most. If you get 1.10 g the yield is **74%**.

### Reasons for a low yield
- Some product stays dissolved.
- Solid is lost on filter papers and glass.
- Washing with too much solvent.

A yield above 100% means the crystals are still **wet**.

### Hazards
Concentrated ammonia is corrosive and its vapour is harmful: fume cupboard and gloves. Ethanol is flammable: no flames.

### Common mistakes
- Washing with water. The complex would dissolve.
- Stopping at the pale blue **precipitate**. Add more ammonia.
- M without the water of crystallisation.
- "Cold" without a reason.

Sources: Pearson IAL Chemistry specification Issue 1, point 17.33.

## Benzene: structure and stability [18.1, 18.2, 18.3]

### The delocalised model
- Six carbon atoms in a flat ring. Each forms three σ bonds, angle 120°.
- Each carbon has one electron left in a **p-orbital** at right angles to the ring.
- The p-orbitals **overlap sideways** and form a **delocalised π-bond** above and below the ring, with 6 electrons.

### Evidence against Kekulé's three C=C bonds

| Data | Kekulé predicts | Found |
|---|---|---|
| **Enthalpy of hydrogenation** | 3 × (−120) = −360 kJ mol⁻¹ | **−208**: benzene is 152 kJ mol⁻¹ **more stable** |
| **X-ray diffraction** | two bond lengths: 0.154 and 0.134 nm | **all equal**, 0.139 nm |
| **Infrared** | same C=C absorption as alkenes | absorptions differ from those of alkenes |
| **Reaction with bromine** | decolourises bromine water by addition | no reaction without a catalyst |

### Why does benzene resist bromine?
1. In an alkene the π electrons are **localised** between two carbons. The electron density is **high** enough to **induce a dipole** in Br₂.
2. In benzene the π electrons are **delocalised** over six carbons. The electron density is **lower**.
3. So benzene can't polarise Br₂ enough. A **catalyst** is needed to make a stronger electrophile, Br⁺.
4. **Addition** would break the stable delocalised system. Benzene does **substitution**, which keeps it.

### Common mistakes
- "p-orbitals overlap to give an area of delocalisation." Say that they form **π-bonds**.
- Describing conditions with no link to **stability**.
- "Three double bonds that move round." There are none.
- Stability from the numbers, without saying that −208 is **less exothermic** than −360.
- C=C in the ring when you explain its reactions.
- "Benzene does not react with bromine." It does, with a catalyst.

Sources: Pearson IAL Chemistry specification Issue 1, points 18.1, 18.2 and 18.3. Examiner reports WCH15 June 2023 Q23, January 2024 Q13, June 2025 Q16.

## Reactions of benzene [18.4, 18.5]

### Summary

| Reaction | Reagents and conditions | Product | Electrophile |
|---|---|---|---|
| **Bromination** | Br₂, FeBr₃ (or Fe) | bromobenzene + HBr | Br⁺ |
| **Nitration** | conc. HNO₃ + conc. H₂SO₄, 50 to 60 °C | nitrobenzene + H₂O | **NO₂⁺** |
| **Sulfonation** | **fuming** H₂SO₄, reflux | benzenesulfonic acid | SO₃ |
| **Alkylation** | halogenoalkane, AlCl₃, dry | alkylbenzene + HCl | R⁺ |
| **Acylation** | acyl chloride, AlCl₃, dry, warm | phenyl ketone + HCl | RCO⁺ |
| Combustion | air | CO₂, H₂O and a **smoky** flame | none |

The flame is smoky because benzene has a high proportion of carbon.

### Making the electrophile
- HNO₃ + 2H₂SO₄ → **NO₂⁺** + 2HSO₄⁻ + H₃O⁺
- Br₂ + FeBr₃ → **Br⁺** + FeBr₄⁻
- CH₃COCl + AlCl₃ → **CH₃CO⁺** + AlCl₄⁻

### Mechanism: electrophilic substitution
1. Curly arrow **from the ring** to the electrophile.
2. Intermediate: a ring with a **broken circle** over five carbons, a **+** inside, H and the new group on the sixth carbon. The gap faces that carbon.
3. Curly arrow from the **C–H bond into the ring**. The delocalised system is restored and H⁺ leaves.

**The catalyst comes back**: H⁺ + AlCl₄⁻ → AlCl₃ + HCl

### Common mistakes
- Leaving out **concentrated** for the sulfuric acid.
- The + on the wrong carbon, or a horseshoe that covers all six.
- Arrow that starts at H and not at the **bond**.
- Arrow from the electrophile to the ring.
- NO₂ without the + charge, or attached through O. It bonds through **N**.
- Water present in a Friedel–Crafts reaction. It reacts with AlCl₃.
- Temperature too high in nitration. More nitro groups are added.

Sources: Pearson IAL Chemistry specification Issue 1, points 18.4 and 18.5. Examiner reports WCH15 June 2023 Q25, January 2024 Q14, June 2024 Q15.

## Phenol [18.6]

### Reaction with bromine water
C₆H₅OH + 3Br₂ → C₆H₂Br₃OH + 3HBr
- **Room temperature, no catalyst**.
- Bromine water goes from orange to colourless. A **white precipitate** of **2,4,6-tribromophenol** forms, with an antiseptic smell.

### Compared with benzene

| | Benzene | Phenol |
|---|---|---|
| Reagent | liquid Br₂ | bromine **water** |
| Catalyst | FeBr₃ | none |
| Groups added | one | three |

### Why is phenol more reactive?
1. A **lone pair** on the oxygen of –OH is **delocalised into the ring** (it overlaps with the π system).
2. The **electron density** of the ring increases.
3. So the ring can **polarise Br₂** and is attacked more easily by electrophiles.

This is **electrophilic substitution**, like the reactions of benzene.

### Other points
- Phenol is a weak acid. It reacts with sodium hydroxide: C₆H₅OH + NaOH → C₆H₅ONa + H₂O
- It does **not** give CO₂ with sodium carbonate. A carboxylic acid does. This tells them apart.
- Alkenes also decolourise bromine water, but give **no white precipitate**.
- Phenol is harmful and corrosive to the skin: wear gloves.

### Common mistakes
- "The –OH group donates electrons" with no **lone pair**.
- Saying that phenol attracts bromine more, without mentioning electron density.
- One bromine in the product. With bromine water it is **three**, at carbons 2, 4 and 6.
- Forgetting 3HBr in the equation.
- Addition in place of substitution. The ring stays intact.
- Cyanide used straight on benzene to start a synthesis. It does not react.

Sources: Pearson IAL Chemistry specification Issue 1, point 18.6. Examiner reports WCH15 October 2023 Q20.

## Amines: basicity and reactions [19.1, 19.2, 19.3]

### Names
- **Amine**: butylamine CH₃CH₂CH₂CH₂NH₂; phenylamine C₆H₅NH₂.
- **Amide**: ethanamide CH₃CONH₂.
- **Amino acid**: 2-aminopropanoic acid CH₃CH(NH₂)COOH.
- Primary, secondary or tertiary amine: one, two or three carbon groups **on N**.

### Reactions of butylamine and phenylamine

| With | Product |
|---|---|
| **Water** | C₄H₉NH₂ + H₂O ⇌ C₄H₉NH₃⁺ + OH⁻, alkaline |
| **Acid** | a salt: C₄H₉NH₃⁺Cl⁻. White smoke with HCl gas |
| **Halogenoalkane** | secondary, then tertiary amines, then a quaternary salt |
| **Ethanoyl chloride** | an amide, CH₃CONHC₄H₉ + HCl |
| **Cu²⁺(aq)** | pale blue precipitate, then deep blue solution with excess |

### Order of basicity
**butylamine > ammonia > phenylamine**

A base accepts H⁺ with the **lone pair on N**. The more available it is, the stronger the base.
- **Alkyl groups release electrons** to N. The lone pair is more available.
- In phenylamine the lone pair is **delocalised into the ring**. It is less available.

### Mixing with water
Short amines mix in all proportions, because N–H and the lone pair on N form **hydrogen bonds** with water. Long chains and the benzene ring can't, so phenylamine dissolves only a little. It dissolves in **acid**, because an ionic salt forms.

### Common mistakes
- Repeating the pH data as the explanation.
- "The ring attracts the lone pair" with no **delocalisation**.
- Acid in the equation when the question asks about **water**.
- "More hydrogen bonds" for miscibility without discussing the alkyl chain.
- mg not converted to g in calculations.
- An amide called an amine. An amide has **C=O next to N**.

Sources: Pearson IAL Chemistry specification Issue 1, points 19.1, 19.2 and 19.3. Examiner reports WCH15 October 2024 Q15, June 2025 Q17.

## Making amines, dyes and amides [19.4, 19.5, 19.6, 19.7]

### Aliphatic amines

| From | Reagents | Equation |
|---|---|---|
| **Halogenoalkane** | excess NH₃ in ethanol, heat under pressure | C₂H₅Br + 2NH₃ → C₂H₅NH₂ + NH₄Br |
| **Nitrile** | LiAlH₄ in dry ether | CH₃CN + 4[H] → CH₃CH₂NH₂ |

Excess ammonia stops further substitution. The nitrile route adds **one carbon** overall.

### Aromatic amines
Nitrobenzene + **tin and concentrated HCl**, reflux. Then add NaOH to free the amine.
C₆H₅NO₂ + 6[H] → C₆H₅NH₂ + 2H₂O

### Azo dyes
1. **Nitrous acid** forms in the flask: NaNO₂ + HCl → HNO₂ + NaCl
2. **Diazotisation, between 0 and 10 °C**:
 C₆H₅NH₂ + HNO₂ + HCl → C₆H₅N₂⁺Cl⁻ + 2H₂O
3. **Coupling** with phenol in cold NaOH: a **–N=N–** link forms between the rings, para to the –OH. The dye is orange.

| Temperature | Problem |
|---|---|
| below 0 °C | reaction too slow |
| above 10 °C | the diazonium ion **decomposes** to phenol and N₂ |

Azo dyes are coloured because the delocalised system runs over both rings and the N=N group.

### Amides
Acyl chloride + concentrated ammonia: CH₃COCl + 2NH₃ → CH₃CONH₂ + NH₄Cl
With an amine you get an N-substituted amide.

### Common mistakes
- Sodium **nitrate** in place of sodium **nitrite**.
- Leaving out **concentrated** for the HCl with tin, or the NaOH afterwards.
- "Phenylamine decomposes above 10 °C." The **diazonium ion** does.
- N₂⁺ drawn with the + on the wrong N. It sits on the N bonded to the **ring**.
- "The ring withdraws electrons, so it reacts faster with electrophiles." In phenylamine the lone pair **raises** the electron density.
- Substitution of benzene with ammonia. It does not work.

Sources: Pearson IAL Chemistry specification Issue 1, points 19.4, 19.5, 19.6 and 19.7. Examiner reports WCH15 January 2024 Q14, June 2025 Q17 and Q18.

## Polyamides and other polymers [19.8, 19.9, 19.10]

### Two types

| | Condensation | Addition |
|---|---|---|
| Monomers | two functional groups each | C=C |
| Lost | a **small molecule**, H₂O or HCl | nothing |
| Examples | nylon, Kevlar, proteins | poly(propenamide), poly(ethenol) |

A **condensation polymer** is a **long chain made from many monomers**, with a small molecule lost for each link.

### Repeat units
- **Nylon-6,6** from hexane-1,6-diamine and hexanedioic acid:
 –[NH–(CH₂)₆–NH–CO–(CH₂)₄–CO]–
- **Protein**: –[NH–CHR–CO]–
- **Poly(propenamide)**: –[CH₂–CH(CONH₂)]–
- **Poly(ethenol)**: –[CH₂–CH(OH)]–

With a diacyl **chloride** in place of the acid, HCl is lost and the reaction is fast at room temperature.

### Drawing one
1. Take one of each monomer.
2. Remove OH from –COOH and H from –NH₂.
3. Join C to N.
4. Show a bond at each end that crosses the brackets.

### Properties and hydrogen bonds
- **Polyamides**: hydrogen bonds between N–H of one chain and C=O of the next. So they are strong fibres and melt high.
- **Poly(ethenol)**: many –OH groups form hydrogen bonds with **water**, so it dissolves. Used for **soluble laundry bags** and capsules. In hospitals the staff don't need to touch infected laundry.
- If almost **all** the groups are –OH, the chains bond strongly to **each other** and it dissolves only in hot water.

### Common mistakes
- "Made from two monomers." A polymer has **many** units.
- More or less than one repeat unit drawn.
- H atoms on the bonds at the ends.
- Monomer of an addition polymer drawn without its **C=C**.
- Extra or missing –OH groups.
- Poly(ethenol) soluble "because it is polar". Name **hydrogen bonds with water**.

Sources: Pearson IAL Chemistry specification Issue 1, points 19.8, 19.9 and 19.10. Examiner reports WCH15 June 2023 Q24, June 2024 Q19.

## Amino acids and proteins [19.11, 19.12]

### Structure
2-amino acids: **H₂N–CHR–COOH**. If R is not H, the central carbon is **chiral**. A single enantiomer rotates the plane of plane-polarised light. **Glycine** (R = H) does not.

### Three forms

| pH | Form |
|---|---|
| low (acid added) | **H₃N⁺**–CHR–COOH |
| isoelectric point | **zwitterion**: H₃N⁺–CHR–COO⁻ |
| high (alkali added) | H₂N–CHR–**COO⁻** |

- **High melting temperature**: the solid is made of zwitterions, held by strong **ionic** attractions. A similar molecule that has only hydrogen bonds melts much lower.
- **Soluble in water**: ions are hydrated.
- They act as **buffers**, because they react with acid and alkali.

### Peptide bond
–COOH + H₂N– → **–CO–NH–** + H₂O

Two different amino acids can give **two** dipeptides (plus one from each alone). Hydrolysis: concentrated HCl, reflux. It gives the amino acids as **H₃N⁺** salts.

**Finding which amino acids**: hydrolyse, run thin-layer chromatography, spray with ninhydrin, heat, compare R_f values.

### Core practical 15: organic unknowns
Test for C=O (2,4-DNPH), aldehydes (Tollens'), –COOH (NaHCO₃), –OH (PCl₅), phenol or phenylamine (bromine water, white precipitate), amines (alkaline, deep blue with Cu²⁺). For metal ions use NaOH and NH₃. Combine with the spectra.

### Common mistakes
- Melting temperature explained with hydrogen bonds. It is **zwitterions and ionic bonds**.
- Zwitterion with one charge only.
- Forgetting other –NH₂ or –COOH groups in **R** when the pH changes.
- Naming the acid without numbers: 2-amino-3-methylbutanoic acid.
- Peptide bond drawn as –CO–O–NH–.
- Leaving out water.

Sources: Pearson IAL Chemistry specification Issue 1, points 19.11 and 19.12. Examiner reports WCH15 June 2025 Q19.

## Finding a structure [20.1]

### Order of work

| Evidence | Gives |
|---|---|
| **Combustion or % composition** | empirical formula |
| **Mass spectrum** | M, so the molecular formula. Fragments give parts |
| **Infrared** | bonds: C=O, O–H, N–H |
| **Chemical tests** | functional groups |
| **¹³C NMR** | number of carbon environments |
| **¹H NMR** | environments, numbers of H, neighbours |

### Combustion analysis
1. mass of C = mass of CO₂ × 12.0 ÷ 44.0
2. mass of H = mass of H₂O × **2.0** ÷ 18.0
3. mass of O = sample − C − H
4. Divide each by A_r, then by the smallest
5. **Scale** to whole numbers. 1 : 1.33 is 3 : 4. 1 : 2.5 is 2 : 5.

### Example
C 62.1%, H 10.3%, O 27.6%
5.175 : 10.3 : 1.725 = 3 : 6 : 1, so C₃H₆O (58). M = 58, so the molecular formula is **C₃H₆O**.
Infrared 1715 cm⁻¹: C=O. Tollens': no change, so it is not an aldehyde. ¹H NMR: one singlet. It is **propanone**.

### Units of unsaturation
Compare with CₙH₂ₙ₊₂. Two H less means one C=C, C=O or ring. A benzene ring needs **eight** H less.

### Writing the answer
Link **each** piece of evidence to **one** feature. Then check the final structure against all of them.

### Common mistakes
- Rounding 2.5 to 3. **Multiply** the ratio.
- Hydrogens missed when reading a skeletal formula.
- A result such as CH₃CO given for a group that must be an **alkyl** group. Check the question.
- Evidence listed with no conclusion.
- "Show that" questions: start from the data, not from the answer.
- Forgetting that one mole of H₂O holds **two** moles of H.

Sources: Pearson IAL Chemistry specification Issue 1, point 20.1. Examiner reports WCH15 October 2021 Q21, October 2022 Q21, January 2023 Q17, October 2025 Q11.

## Grignard reagents and planning a synthesis [20.2, 20.3]

### Grignard reagents
RBr + Mg → **RMgBr**, in **dry ether**. Water destroys it: RMgBr + H₂O → RH + Mg(OH)Br

Then add **dilute acid** after the second step.

| React RMgBr with | Product after acid |
|---|---|
| **CO₂** (solid) | carboxylic acid RCOOH, one more carbon |
| **Methanal** | primary alcohol RCH₂OH |
| **Other aldehyde** R′CHO | secondary alcohol |
| **Ketone** R′COR″ | **tertiary** alcohol |

### Reaction map

| From | To | With |
|---|---|---|
| alkane | halogenoalkane | halogen, UV light |
| alkene | halogenoalkane | HBr |
| halogenoalkane | alcohol | KOH(aq), heat |
| halogenoalkane | nitrile (+1 C) | KCN in ethanol |
| nitrile | acid / amine | acid, reflux / LiAlH₄ |
| alcohol | aldehyde, acid, ketone | dichromate(VI) and acid |
| carbonyl or acid | alcohol | LiAlH₄ in dry ether |
| acid | acyl chloride | PCl₅ |
| benzene | phenyl ketone | acyl chloride, AlCl₃ |
| benzene | nitrobenzene, then phenylamine | HNO₃/H₂SO₄, then Sn/HCl |

### Planning up to four steps
1. **Count the carbons.** Is one more needed? Use KCN, a Grignard reagent, HCN or Friedel–Crafts.
2. Work **backwards** from the product.
3. For each step give reagent, conditions and the structure of the intermediate.
4. Choose precautions from the hazard data.

### Common mistakes
- Br on the ring and Mg left out. Write **C₆H₅–Mg–Br**.
- A carbon with three bonds in the intermediate. The C–O⁻ carbon has four.
- Forgetting **dry** ether, or the acid in the second step.
- Grignard reagent used when no new carbon is needed.
- Adding one carbon and not noticing that the acid carbon counts.
- Cyanide with benzene. There is no reaction.

Sources: Pearson IAL Chemistry specification Issue 1, points 20.2 and 20.3. Examiner reports WCH15 January 2022 Q16, June 2022 Q16, October 2022 Q23, January 2023 Q19, October 2023 Q20.

## Aspirin and purification techniques [20.4, 20.5]

### Techniques

| Technique | Purpose |
|---|---|
| **Reflux** | long heating without losing vapour |
| **Washing** | water removes soluble impurities. Sodium carbonate solution removes acids |
| **Solvent extraction** | shake with a second solvent that **doesn't mix** with the first and dissolves the product **better**. Several small portions remove more than one large one |
| **Recrystallisation** | purifies a solid |
| **Drying** | anhydrous salt for liquids; oven or desiccator for solids |
| **Distillation** | separates by boiling temperature |
| **Steam distillation** | takes out a product that does not mix with water below 100 °C, so it does not decompose |
| **Melting temperature** | tests purity and identity |

### Recrystallisation
1. Dissolve in the **minimum volume of hot** solvent.
2. **Filter hot**, to remove insoluble impurities.
3. **Cool slowly**, then in ice. Crystals form. Soluble impurities stay in solution.
4. **Filter under reduced pressure**.
5. Wash with a little **cold** solvent. Dry.

### Core practical 16: aspirin
2-hydroxybenzoic acid + ethanoic anhydride → aspirin + ethanoic acid
1. Warm the solid with excess ethanoic anhydride and a few drops of concentrated **phosphoric acid** (catalyst) in a water bath.
2. Add water carefully to destroy the excess anhydride. Cool in ice.
3. Filter. Recrystallise from ethanol and water.
4. Dry and weigh. Measure the melting temperature, about 136 °C. Run a TLC plate beside pure aspirin.

**Pure**: melts over a **narrow range**, close to the data book. **Impure**: melts **lower** and over a wide range.

### Common mistakes
- Defining "solvent" and "extraction" as separate words. Describe the **technique**.
- Too much solvent, or not saying hot.
- Only the range or only the value. Give **both**: range for purity, value for identity.
- Distillation of a solid that decomposes.
- No reason for each step.

Sources: Pearson IAL Chemistry specification Issue 1, points 20.4 and 20.5. Examiner reports WCH15 October 2025 Q14.
