## Algorithms and flow charts [1.1]

### What you do
An **algorithm** is a list of exact steps. You follow it and record every value. You are **not** asked for the order of an algorithm.

### Method: trace table
1. Make one column for each letter. Add columns for each decision (Yes or No) and the output.
2. Start a **new row** each time you go round the loop.
3. Do one step at a time, in order. A new value **replaces** the old one.
4. At a decision, follow the correct arrow.
5. Stop only at "Stop". Write the **output**.

### Integer part
INT(x) is the largest integer less than or equal to $x$.

| $x$ | INT(x) |
|---|---|
| 5.7 | 5 |
| 8 | 8 |
| $-2.3$ | $-3$ |

INT is **not** rounding. Look at the negative one.

### Other parts of the question
- "What does the algorithm do?" Use **exact** words, such as "lowest common multiple of $a$ and $b$".
- "Why does it fail for this input?" Look for a division by 0, or the root of a negative number.

### Common mistakes
- Going back to the wrong place in the loop.
- Using an old value after it has changed.
- Rounding too early. Keep the decimal places the question asks for.
- Output missing, or only the last digit given when there were several outputs.
- "Times" written instead of "multiple".

### Worked example
1. Input A, B
2. Let Q = INT(A ÷ B)
3. Let R = A − B × Q
4. If R = 0, output B and stop
5. Let A = B, let B = R, go to step 2

Use A = 84, B = 30.

| A | B | Q | R | R = 0? | Output |
|---|---|---|---|---|---|
| 84 | 30 | 2 | 24 | No | |
| 30 | 24 | 1 | 6 | No | |
| 24 | 6 | 4 | 0 | Yes | 6 |

The algorithm finds the **highest common factor** of A and B.

Sources: Pearson IAL Mathematics specification Issue 3, D1 point 1.1. Mark schemes and examiner reports WDM11 June 2021 Q3, June 2023 Q3, January 2025 Q3. The worked example is a well-known algorithm that is not named in the specification.

## Sorting, searching and bin packing [1.2]

### The middle item
In a list of $N$ items the middle item is number $\frac12(N + 1)$ if $N$ is odd, and $\frac12(N + 2)$ if $N$ is even. So for 9 items it is the 5th. For 6 items it is the 4th.

### Bubble sort
1. Compare the 1st and 2nd items. **Swap** if they are in the wrong order.
2. Compare the 2nd and 3rd, and so on to the end. This is one **pass**.
3. Repeat. After each pass, one more item at the end is in place.

It **stops** when a pass has **no swaps**, or when only one item is left to sort.

### Quick sort
1. The **pivot** is the middle item.
2. Put smaller items before it and larger ones after. **Keep their order.**
3. Do the same to every sublist, all in one pass.
4. Stop when every item has been a pivot.

### Binary search
1. The list must be **in order**.
2. Compare with the middle item.
3. Reject that item **and** the half that cannot hold your target.
4. Repeat until you find it, or no items are left. Then write "not in the list".

### Bin packing
- **First-fit**: put each item in the **first** bin with room. Start from bin 1 every time.
- **First-fit decreasing**: sort into descending order, then first-fit.
- **Lower bound** = total ÷ bin size, rounded **up**. If you use this many bins, the packing is optimal.

### Common mistakes
- Sorting in the wrong order. Reversing the list at the end loses marks.
- Pivots not marked, or a sublist of 2 left without a pivot.
- An item lost or changed when copying.
- First-fit: only the latest bin checked.
- Lower bound with no working.
- Binary search: the pivot kept in the list.

### Worked example
List: 14, 6, 21, 9, 17, 4, 11

**(a) Quick sort, ascending** (pivots in bold)

| Pass | List | Pivots | Middle item |
|---|---|---|---|
| 1 | 14, 6, 21, **9**, 17, 4, 11 | 9 | 4th of 7 |
| 2 | 6, **4**, 9, 14, 21, **17**, 11 | 4, 17 | 2nd of 2, 3rd of 4 |
| 3 | 4, **6**, 9, 14, **11**, 17, **21** | 6, 11, 21 | |
| 4 | 4, 6, 9, 11, **14**, 17, 21 | 14 | |

**(b) Bins of size 30**
- Lower bound: $82 \div 30 = 2.73$, so 3 bins
- First-fit: 14, 6, 9 | 21, 4 | 17, 11
- 3 bins, so it is optimal

**(c) Find 17 in the sorted list**
- 4th item is 11. Reject items 1 to 4.
- Middle of items 5 to 7 is the 6th: 17. Found.

Sources: Pearson IAL Mathematics specification Issue 3, D1 point 1.2 and the D1 glossary. Mark schemes and examiner reports WDM11 January 2020 Q4, October 2020 Q2, January 2021 Q1 and Q3, October 2021 Q7, January 2022 Q1, June 2022 Q1, January 2023 Q3, June 2023 Q2, January 2024 Q6, June 2024 Q1, January 2025 Q1, June 2025 Q3.

## Graphs and minimum spanning trees [2.1]

### Definitions

| Word | Meaning |
|---|---|
| **Graph** | points (**vertices** or nodes) connected by lines (**edges** or arcs) |
| **Weighted graph**, network | a graph with a number on each edge |
| **Degree** (valency, order) | the number of edges at a vertex |
| **Path** | a finite sequence of edges. The end vertex of one edge is the start vertex of the next. No vertex appears more than once |
| **Cycle** | a closed path. It ends at its start vertex |
| **Tree** | a **connected** graph with **no cycles** |
| **Spanning tree** | a tree that includes **all** the vertices |
| **Minimum spanning tree** (MST) | a spanning tree with the total length of its arcs **as small as possible** |

### Two facts
- An MST for $n$ vertices has $n - 1$ arcs.
- The degrees add up to 2 × the number of edges. So a graph **cannot** have an odd number of odd vertices.

### Kruskal's algorithm
1. List the arcs from shortest to longest.
2. Take the shortest arc.
3. Take the next arc if it makes **no cycle**. If it makes a cycle, **reject** it and write this down.
4. Stop when all vertices are connected.

### Prim's algorithm
1. Start at the given vertex.
2. Add the shortest arc that joins a vertex **in** the tree to one **not in** it.
3. Repeat until all vertices are in.

**On a matrix**: number the chosen column and cross out its row. Find the smallest number left in **all** the numbered columns. Its row gives the next vertex.

### Which one?
Prim works from one vertex, so the tree is always connected. You do not need to check for cycles. Prim also works well on a matrix.

### Common mistakes
- Kruskal used when the question says Prim.
- Rejected arcs missing, or in the wrong place in the list.
- Prim: looking only at the latest vertex. That is nearest neighbour.
- Prim: adding an arc back to the start.
- "Circuit", "circle" or "loop" in the definition of a tree. Write **cycle**.
- MST definition without the **arcs** or the **total length**.

### Worked example
AB 10, AC 9, BC 4, BD 8, CD 6, CE 11, DE 5

**Kruskal**: BC (4), DE (5), CD (6), **reject BD** (8), AC (9)

**Prim from A**: AC (9), BC (4), CD (6), DE (5)

Both give a weight of $4 + 5 + 6 + 9 = 24$.

Sources: Pearson IAL Mathematics specification Issue 3, D1 point 2.1 and the D1 glossary. Mark schemes and examiner reports WDM11 January 2020 Q2, October 2020 Q1, January 2022 Q2, June 2022 Q3, January 2023 Q5, June 2023 Q7.

## Dijkstra's algorithm [2.2]

### What it does
It finds the **shortest path** from one vertex to another. The numbers can be distances, times or costs.

### The boxes at each vertex
- Top row: the vertex, its **order of labelling** and its **final value** (shortest distance from the start)
- Below: the **working values**, in the order you find them

### Method
1. Give the start order 1 and final value 0.
2. Look at each vertex joined to the one you have just made final. Work out **final value + arc**.
3. Write this as a working value **only if** it is smaller than the one there. Do not rub out the old one.
4. Choose the **smallest** working value of all vertices that are not final. Give it the next order and make it final.
5. Repeat steps 2 to 4 until the end vertex is final.

### Find the route
Work **back** from the end. An arc is on the route if

$$\text{final} - \text{final} = \text{arc length}$$

Then write the route **forwards**, and state its length.

### More questions
- **Must go through G**: shortest path from the start to G, plus shortest path from G to the end.
- **Start from any of several places**: run it once **from the end**.
- **A road closes, or a new one opens**: compare the new total with the old one.

### Common mistakes
- Working values missing or in the wrong order. Examiners check the order.
- A larger working value added after a smaller one.
- Not going back towards the start when that is shorter.
- The length given without the route, or the route without the length.
- Stopping before the comparison that the question asks for.

### Worked example
SA 5, SB 2, AB 2, AC 4, BC 8, BD 9, CD 1, CT 6, DT 3. Find the shortest path from S to T.

| Vertex | Order | Final value | Working values |
|---|---|---|---|
| S | 1 | 0 | |
| B | 2 | 2 | 2 |
| A | 3 | 4 | 5, 4 |
| C | 4 | 8 | 10, 8 |
| D | 5 | 9 | 11, 9 |
| T | 6 | 12 | 14, 12 |

Work back:
- $12 - 9 = 3$, so DT
- $9 - 8 = 1$, so CD
- $8 - 4 = 4$, so AC
- $4 - 2 = 2$, so AB
- $2 - 0 = 2$, so SB

Shortest path: **S B A C D T**. Length: **12**

Sources: Pearson IAL Mathematics specification Issue 3, D1 point 2.2. Mark schemes and examiner reports WDM11 October 2020 Q7, October 2021 Q1, January 2022 Q6, January 2023 Q2, June 2025 Q4.

## Route inspection [3.1]

### The problem
Travel along **every edge at least once** and return to the start. Make the total length as small as possible. It is also called the **Chinese postman** problem. There are at most 4 odd nodes.

### Odd nodes
A node is **odd** if an odd number of edges meet there.

| Odd nodes | Shortest route |
|---|---|
| 0 | total weight of the network |
| 2 | total + shortest path between them |
| 4 | total + best pairing |

### Method: 4 odd nodes
1. List the odd nodes: A, B, C, D.
2. Write **all three** pairings, each with its **total**.
3. Choose the smallest total.
4. Name the **arcs** to repeat.
5. Length = network total + smallest total

Use inspection for the shortest paths. Values from Dijkstra in part (a) can help.

### Different start and finish
Make a new list of nodes to pair. For the start, and then for the finish:
- if the node is **odd**, take it **off** the list
- if it is **even**, **add** it

| The question says | Do |
|---|---|
| Start and finish anywhere | repeat only the **shortest** of the 6 paths. Start and finish at the other two nodes |
| Start at odd node A, finish anywhere | repeat the shortest path that does **not** use A |

### How often does a node appear?
For a route that starts and finishes at the same place, add the repeated edges, then halve the degree of the node. Add 1 for the start node.

### Common mistakes
- Only one pairing written, or totals missing. Write all three, even if one is clearly bigger.
- "AF" given when the arcs to repeat are AE and EF.
- The start node ignored when it is even.
- "EF is the least" with no reason. Say it is the shortest path between two odd nodes, **not using** the start.
- The start and finish not stated.

### Worked example
A network has total weight 100. The odd nodes are A, B, C, D. The shortest paths are:

| AB | CD | AC | BD | AD | BC |
|---|---|---|---|---|---|
| 6 | 9 | 8 | 5 | 10 | 7 |

**(a) Start and finish at the same node**
- AB + CD = 15
- AC + BD = **13**
- AD + BC = 17
- Repeat AC and BD. Length: $100 + 13 = 113$

**(b) Start and finish anywhere**
- BD (5) is the shortest of the six. Repeat BD.
- Start at A and finish at C, or the other way round.
- Length: $100 + 5 = 105$

Sources: Pearson IAL Mathematics specification Issue 3, D1 point 3.1. Mark schemes and examiner reports WDM11 October 2020 Q7, January 2021 Q5, October 2021 Q5, January 2022 Q5, January 2023 Q2, June 2023 Q6, January 2024 Q3, June 2024 Q4, January 2025 Q2, June 2025 Q6.

## Travelling salesman and nearest neighbour [3.2, 3.4]

### The problem
Visit **every vertex** and return to the start. Make the total length as small as possible.

| Problem | Rule |
|---|---|
| **Classical** | visit each vertex **exactly once** and return to the start |
| **Practical** | visit each vertex **at least once** and return to the start |

**Tour**: a walk that visits every vertex and returns to its starting vertex.

This is about **vertices**. Route inspection is about **edges**.

### Table of least distances
Change a practical problem into a classical one:
1. For each pair of vertices, find the **shortest** distance. It can go through other vertices.
2. Put it in the table, in the row **and** the column.

The new table obeys the **triangle inequality**: the longest side of a triangle ≤ the sum of the other two.

### Nearest neighbour algorithm
1. Start at the given vertex.
2. Go to the **nearest** vertex that you have **not visited**.
3. Repeat until you have visited every vertex.
4. **Return to the start.**

The length is an **upper bound** for the best tour. If two vertices are equally near, there are two routes. Show both.

### In the real network
If an arc of your route came from a path through other vertices, write those in. "Interpret the route" means list the towns **actually** visited.

### Nearest neighbour or Prim?

| Nearest neighbour | Prim |
|---|---|
| go on from the **last** vertex only | join to **any** vertex in the tree |
| ends with a return to the start | no return |

### Common mistakes
- The return to the start left out of the route or the length.
- Definitions that talk about arcs, not vertices.
- "More than once" for the practical problem. Write **at least once**.
- "Return to the start" missing from the definition.
- Only a length given. Write the route as well.

### Worked example

| | A | B | C | D | E |
|---|---|---|---|---|---|
| **A** | – | 12 | 20 | 15 | 17 |
| **B** | 12 | – | 14 | 18 | 22 |
| **C** | 20 | 14 | – | 11 | 16 |
| **D** | 15 | 18 | 11 | – | 10 |
| **E** | 17 | 22 | 16 | 10 | – |

**From A**: A B C D E A: $12 + 14 + 11 + 10 + 17 = 64$

**From B**: B A D E C B: $12 + 15 + 10 + 16 + 14 = 67$

64 is the better upper bound because it is **smaller**.

Sources: Pearson IAL Mathematics specification Issue 3, D1 points 3.2 and 3.4, and the D1 glossary. Mark schemes and examiner reports WDM11 June 2019 Q1, October 2020 Q3, January 2021 Q4, January 2023 Q1, June 2023 Q7, January 2024 Q2, January 2025 Q6.

## Upper and lower bounds [3.3]

### The idea
The best tour is hard to find. So trap its length between two numbers:

$$\text{lower bound} \leq \text{length} \leq \text{upper bound}$$

| Bound | Best one | Why |
|---|---|---|
| **Upper** | the **smallest** | closer to the best length |
| **Lower** | the **largest** | closer to the best length |

If the two are equal, you have the best length.

### Upper bound from the MST
1. Find the minimum spanning tree.
2. **Double** its weight. This means going along every arc and back.

**Short cuts** make it better. Go straight between two vertices and leave out some repeated arcs:

new bound = old bound − arcs left out + arc added

Name every arc that you add and leave out.

You can also use the **nearest neighbour** algorithm.

### Lower bound
1. **Delete** a vertex and all its arcs.
2. Find the MST of what is left. This is the **residual** MST (RMST).
3. Add the **two shortest** arcs from the deleted vertex.

Lower bound = RMST + two shortest arcs

If this makes a **tour**, it is the best tour.

### The interval
Write "$62 \leq L \leq 64$". The upper bound is a real route, so never use $<$ on that side.

### Common mistakes
- Deleting a vertex from the nearest neighbour route. Start again and find the **RMST**.
- The two shortest arcs forgotten, or only one added.
- The largest upper bound chosen as the best.
- Strict inequality at the upper end.
- "It is better" with no reason. Say "because it is smaller" or "because it is larger".
- Short cuts not named.

### Worked example
Use the table of least distances for A to E: AB 12, AC 20, AD 15, AE 17, BC 14, BD 18, BE 22, CD 11, CE 16, DE 10.

**(a) First upper bound**
- MST: DE, CD, AB, BC. Weight: $10 + 11 + 12 + 14 = 47$
- $2 \times 47 = 94$

**(b) Use a short cut**
- The MST is the line A B C D E.
- Go straight back along EA (17). Leave out the return along ED, DC, CB, BA (47).
- $94 - 47 + 17 = 64$

**(c) Delete A**
- RMST: DE, CD, BC. Weight: $10 + 11 + 14 = 35$
- Two shortest arcs at A: AB 12, AD 15
- $35 + 12 + 15 = 62$

**(d) Delete E**
- RMST: CD, AB, BC. Weight: $11 + 12 + 14 = 37$
- Two shortest arcs at E: DE 10, CE 16
- $37 + 10 + 16 = 63$

63 is the better lower bound because it is larger. So $63 \leq L \leq 64$.

Sources: Pearson IAL Mathematics specification Issue 3, D1 points 3.2 and 3.3. Mark schemes and examiner reports WDM11 October 2020 Q3, January 2021 Q4, October 2021 Q3, January 2022 Q6, January 2023 Q1, June 2023 Q7, January 2025 Q6, June 2025 Q2.

## Activity networks and precedence tables [4.1, 4.2]

### The model
- An **activity** is an **arc** with an arrow. Write its letter and its duration on it.
- An **event** is a **node**. It is a point in time.
- There is **one** start node (source) and **one** end node (sink).
- An activity can start only when **all** the activities into its node are finished.

A **precedence table** shows only the activities **immediately** before each one.

### Dummies
A **dummy** is a **dotted** arc with an arrow. It has no letter and takes no time. There are two reasons for one:

| Reason | Say in the exam |
|---|---|
| **Precedence** | "D depends on A **and** B, but C depends on A **only**" |
| **Uniqueness** | "E and F start at the same event. Without the dummy they would also **end** at the same event" |

### Method: table to network
1. Draw the activities with no predecessors from the source.
2. Look for groups that share **some** predecessors but not all. You need a dummy there.
3. Two activities with the same start and the same end: add a uniqueness dummy.
4. Lead all activities that nothing depends on into **one** sink.
5. Check each row of the table against your network.

### Method: network to table
For each activity, look at its **start** node. List every activity that comes into it. Go **back** through any dummy.

### Common mistakes
- Activities drawn on **nodes**. This loses all the marks.
- Arrows missing, above all on dummies.
- A dummy with a solid line and no label.
- More than one end node.
- The uniqueness dummy forgotten.
- Extra dummies. Use the **minimum** number.
- "To show precedence" as the full reason. Name the activities.

### Worked example

| Activity | Immediately before | From event | To event |
|---|---|---|---|
| A | – | 1 | 2 |
| B | – | 1 | 3 |
| C | A | 2 | 4 |
| D | A, B | 3 | 6 |
| E | C | 4 | 5 |
| F | C | 4 | 6 |
| G | D, E, F | 6 | 7 |
| dummy | | 2 | 3 |
| dummy | | 5 | 6 |

- **Dummy 2 to 3**: D depends on A and B, but C depends on A only.
- **Dummy 5 to 6**: E and F both start at event 4. Without it, both would end at event 6.

Sources: Pearson IAL Mathematics specification Issue 3, D1 points 4.1 and 4.2. Mark schemes and examiner reports WDM11 June 2019 Q4, January 2020 Q5, October 2020 Q4, June 2021 Q6, June 2022 Q5, June 2023 Q5, January 2024 Q4, June 2024 Q6, January 2025 Q4 and Q7.

## Event times and the critical path [4.3]

### Event times
Each node has two boxes: **early** time on top, **late** time below.

| | Early event time | Late event time |
|---|---|---|
| Direction | start to end | end to start |
| First value | source = 0 | sink = its early time |
| Rule | early + duration, take the **largest** | late − duration, take the **smallest** |

Include the **dummies**. Their duration is 0.

The early time at the sink is the **minimum completion time**.

### Times for an activity
For an activity from event $i$ to event $j$:

| Time | Value |
|---|---|
| Earliest start | early time at $i$ |
| Earliest finish | earliest start + duration |
| Latest finish | late time at $j$ |
| Latest start | latest finish − duration |

### Critical activities
An activity is **critical** if a delay to it delays the **whole project**. Its total float is **0**:

late time at $j$ − early time at $i$ − duration = 0

A **critical path** goes from source to sink and has only critical activities. It is the **longest** path. There can be more than one.

### Shorten the project
- A shorter **non-critical** activity changes nothing.
- With two critical paths, choose an activity that is on **both**.

### "Which activity must be critical?"
Look for an activity that is on **every** path from source to sink.

### Common mistakes
- Early time: the first value used, not the **largest**.
- Late time: the largest used, not the **smallest**.
- A dummy forgotten in the backward pass.
- An activity called critical because it joins two critical events. **Check its float.**
- Only one critical path listed when there are two.
- The late time at the source not written. It must be 0.

### Worked example
Durations: A 4, B 6, C 5, D 5, E 3, F 4, G 2. C needs A. D needs A and B. E and F need C. G needs D, E and F.

| Event | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|
| Early | 0 | 4 | 6 | 9 | 12 | 13 | 15 |
| Late | 0 | 4 | 8 | 9 | 13 | 13 | 15 |

- Early at 6: the largest of D $6 + 5 = 11$, dummy 12 and F $9 + 4 = 13$
- Late at 4: the smallest of E $13 - 3 = 10$ and F $13 - 4 = 9$
- Minimum completion time: **15**
- Critical path: **A C F G** ($4 + 5 + 4 + 2 = 15$)

Sources: Pearson IAL Mathematics specification Issue 3, D1 point 4.3 and the D1 glossary. Mark schemes and examiner reports WDM11 October 2020 Q5, June 2021 Q6, October 2021 Q4, June 2022 Q2, January 2023 Q4, January 2024 Q1, January 2025 Q7, June 2025 Q7.

## Float, Gantt charts and scheduling [4.4]

### Total float
How long an activity can be delayed without delaying the project:

$$F(i, j) = l_j - e_i - \text{duration}$$

$l_j$ is the **late** time at its end. $e_i$ is the **early** time at its start. **Show the three numbers.**

### Gantt (cascade) chart
1. Draw a time axis. Time 0 to 1 is the **1st** hour or day.
2. Put all **critical** activities in one row.
3. Give every other activity its own row. Start it at its **earliest start**.
4. Draw its **float** after it, as a dotted box, up to its latest finish.

### What must be happening?
An activity **must** be happening between its **latest start** and its **earliest finish**. Count these at one time. This gives a number of workers that you need.

Write the **time**, the **activities** and the **number of workers**.

### Lower bound for workers

$$\frac{\text{sum of all durations}}{\text{minimum completion time}}$$

Round **up**. This many workers may **not** be enough.

### Scheduling
Each worker does one activity at a time. Use as few workers as you can.
1. Give worker 1 the **critical path**.
2. Place the others in order of **latest finish**. Check that all the activities before each one are finished.
3. Every activity appears **once**, with its full duration.

### Common mistakes
- A schedule drawn when the question asks for a **cascade chart**, or the other way round.
- "3 workers" with no working for the lower bound.
- A calculation given when the question says "use your cascade chart".
- An activity left out.
- A time at the edge, such as $t = 10$. Use a time **inside** the interval, such as 10.5.
- An activity placed before its predecessors finish.

### Worked example
Durations: A 4, B 6, C 5, D 5, E 3, F 4, G 2. The critical path is A C F G and the time is 15.

| Activity | Earliest start | Latest finish | Total float |
|---|---|---|---|
| B | 0 | 8 | $8 - 0 - 6 = 2$ |
| D | 6 | 13 | $13 - 6 - 5 = 2$ |
| E | 9 | 13 | $13 - 9 - 3 = 1$ |

**(a) Lower bound**: $29 \div 15 = 1.93$, so 2 workers

**(b) Is 2 enough?**
- D must be happening from 8 to 11, E from 10 to 12, and F from 9 to 13.
- For $10 < t < 11$, activities D, E and F must all be happening. So **3 workers** are needed.

**(c) A schedule**

| Worker | Activities |
|---|---|
| 1 | A (0 to 4), C (4 to 9), F (9 to 13), G (13 to 15) |
| 2 | B (0 to 6), D (6 to 11) |
| 3 | E (9 to 12) |

Sources: Pearson IAL Mathematics specification Issue 3, D1 point 4.4 and the D1 glossary. Mark schemes and examiner reports WDM11 January 2020 Q3, October 2020 Q5, October 2021 Q4, June 2022 Q2, June 2023 Q1, June 2024 Q2, January 2025 Q7, June 2025 Q7.

## Formulating linear programs [5.1]

### The parts

| Part | What to write |
|---|---|
| **Decision variables** | "Let $x$ be the **number of** small boxes" |
| **Objective** | "**Maximise** $P = \dots$" or "**Minimise** $C = \dots$" |
| **Constraints** | inequalities |
| **Non-negativity** | $x \geq 0,\ y \geq 0$ |

### Words to inequalities

| Words | Constraint |
|---|---|
| At least 20 in total | $x + y \geq 20$ |
| At most twice as many $x$ as $y$ | $x \leq 2y$ |
| At least 3 $y$ for every 2 $z$ | $2y \geq 3z$ |
| At least 40% are $x$ | $x \geq 0.4(x + y + z)$ |
| At most 25% are $y$ | $y \leq 0.25(x + y + z)$ |

**Check a ratio with numbers.** For "3 $y$ for every 2 $z$", try $y = 3$, $z = 2$: $2 \times 3 = 3 \times 2$. Correct.

### Simplify
"Simplified inequalities with **integer coefficients**" means: collect the terms, multiply by a number to remove fractions, then divide by any common factor.

Example: $x \geq 0.4(x + y + z)$
- $5x \geq 2x + 2y + 2z$
- $3x \geq 2y + 2z$

### Three variables to two
If there is an **exact** total, such as $x + y + z = 100$:
1. Write $z = 100 - x - y$.
2. Put this in the objective **and** in every constraint.
3. Remember $z \geq 0$. It gives a constraint too.

### Common mistakes
- The word "maximise" or "minimise" missing. "Maximum" is **not** accepted.
- The inequality the wrong way round.
- The number on the wrong side of a ratio.
- Terms not collected, or decimals left in.
- $\geq$ used when the question says "exactly".
- Units mixed: hours and minutes, or pounds and pence.

### Worked example
A shop buys exactly 100 boxes: $x$ small (£2), $y$ medium (£3) and $z$ large (£5). At most 60% are small. At least 10 are large. There are at least 3 medium boxes for every 2 large ones. Write a linear program in $x$ and $y$ to minimise the cost.

- $z = 100 - x - y$
- Small: $x \leq 60$
- Large: $100 - x - y \geq 10$, so $x + y \leq 90$
- Ratio: $2y \geq 3(100 - x - y)$, so $3x + 5y \geq 300$
- Cost: $2x + 3y + 5(100 - x - y) = 500 - 3x - 2y$

**Minimise** $C = 500 - 3x - 2y$ subject to $x \leq 60$, $\ x + y \leq 90$, $\ 3x + 5y \geq 300$, $\ x \geq 0$, $\ y \geq 0$.

The cost is least when $3x + 2y$ is **greatest**, because 500 is constant.

Sources: Pearson IAL Mathematics specification Issue 3, D1 point 5.1. Mark schemes and examiner reports WDM11 January 2020 Q7, October 2020 Q8, January 2021 Q2, January 2022 Q7, June 2022 Q4, June 2024 Q5, January 2025 Q5, June 2025 Q5 and Q8.

## Solving linear programs on a graph [5.2, 5.3]

### Draw the region
1. Draw each line with a **ruler**, across the whole grid. Label it.
2. Shade the side you **reject**. Test a point such as $(0, 0)$.
3. The part with no shading is the **feasible region**. Label it **R**.

Do not forget $x \geq 0$ and $y \geq 0$.

### Two methods

| Objective line (ruler) | Vertex method |
|---|---|
| Draw one line, such as $2x + 3y = 6$ | Find **every** vertex of R |
| Slide it parallel to itself | Use **simultaneous equations** |
| The **last** vertex of R it touches is the maximum. The **first** is the minimum | Put **each** vertex into the objective |
| Label this vertex V | State the best one |

Use the method that the question names. Exact coordinates need algebra.

### Integer solutions
You cannot make 6.86 boxes. If V is not made of whole numbers:
1. Look at integer points **near** V.
2. Test each one in **every constraint**. It must be in R.
3. Work out the objective for those that pass. Choose the best.

Do not just round. The rounded point may be outside R.

### Range of values for $k$
For $P = x + ky$, V stays optimal while $P$ at V is at least as large as at the vertices **next to it**. Write two inequalities and solve them.

### Common mistakes
- $3x + 2y = 60$ drawn for $3x - 2y = 60$.
- $y = 27$ drawn for $x = 27$.
- The vertex method: one vertex not tested.
- The final answer left as $x$ and $y$. Write it **in context**, and find $z$ if there is one.
- An integer answer outside R.

### Worked example
Maximise $P = 2x + 3y$ subject to $5x + 3y \leq 45$, $\ x + 2y \leq 14$, $\ x \geq 0$, $\ y \geq 0$.

**(a) Vertex V where the two lines meet**
- $x = 14 - 2y$, so $70 - 10y + 3y = 45$
- $y = \frac{25}{7}$, $\ x = \frac{48}{7}$

| Vertex | $P$ |
|---|---|
| $(0, 0)$ | 0 |
| $(9, 0)$ | 18 |
| $(0, 7)$ | 21 |
| $\left(\frac{48}{7}, \frac{25}{7}\right)$ | $\frac{171}{7} = 24.4$ |

The maximum is at V.

**(b) $x$ and $y$ must be integers**

| Point | $5x + 3y$ | $x + 2y$ | $P$ |
|---|---|---|---|
| $(7, 4)$ | 47, too big | 15, too big | – |
| $(7, 3)$ | 44 | 13 | 23 |
| $(6, 4)$ | 42 | 14 | **24** |

Best integer solution: $x = 6$, $y = 4$, $P = 24$

**(c) Now $P = x + ky$. For which $k$ is V optimal?**
- Against $(9, 0)$: $\frac{48}{7} + \frac{25}{7}k \geq 9$, so $k \geq \frac35$
- Against $(0, 7)$: $\frac{48}{7} + \frac{25}{7}k \geq 7k$, so $k \leq 2$

Sources: Pearson IAL Mathematics specification Issue 3, D1 points 5.2 and 5.3. Mark schemes and examiner reports WDM11 October 2021 Q6, January 2022 Q7, January 2023 Q6, June 2023 Q4, January 2024 Q7, June 2024 Q7, January 2025 Q8, June 2025 Q5.
