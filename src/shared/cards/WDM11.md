## 1.1
? What is INT(x)?
= The largest integer less than or equal to $x$. INT(5.7) = 5 and INT(−2.3) = −3.
? What do you put in a trace table?
= One column for each letter, columns for decisions and the output, and a new row for each time round the loop.
## 1.2
? Which item is the middle item in a list of $N$?
= Number $\frac12(N + 1)$ if $N$ is odd, $\frac12(N + 2)$ if $N$ is even.
? How does a bubble sort work, and when does it stop?
= Compare neighbours along the list and swap if needed. Repeat passes. Stop when a pass has no swaps.
? How does a quick sort work?
= Take the middle item as pivot. Put smaller items before it and larger ones after, keeping their order. Repeat for every sublist until every item has been a pivot.
? How does a binary search work?
= On an ordered list, compare with the middle item. Reject it and the half that cannot hold the target. Repeat.
? How do first-fit and first-fit decreasing bin packing work?
= First-fit: put each item in the first bin with room, starting from bin 1. First-fit decreasing: sort into descending order first.
? How do you find the lower bound for the number of bins?
= Total ÷ bin size, rounded up.
## 2.1
? What are a path and a cycle in a graph?
= Path: a finite sequence of edges, each starting where the last ended, with no vertex more than once. Cycle: a closed path.
? What are a tree, a spanning tree and a minimum spanning tree?
= Tree: a connected graph with no cycles. Spanning tree: a tree with all the vertices. MST: a spanning tree with the smallest total length of arcs.
? How many arcs has a spanning tree on $n$ vertices?
= $n - 1$
? Why can a graph not have an odd number of odd vertices?
= The degrees add up to 2 × the number of edges, which is even.
? How does Kruskal's algorithm work?
= Sort the arcs from shortest to longest. Add each one unless it makes a cycle. Stop when all vertices are connected.
? How does Prim's algorithm work?
= Start at a vertex. Add the shortest arc joining a vertex in the tree to one not in it. Repeat until all are in.
? Why does Prim's algorithm not need a check for cycles?
= Each new arc goes to a vertex that is not yet in the tree.
## 2.2
? What does Dijkstra's algorithm find?
= The shortest path from one vertex to another.
? How do you choose the next final value in Dijkstra's algorithm?
= The smallest working value of all vertices that are not final.
? How do you find the route after Dijkstra's algorithm?
= Work back from the end. An arc is on the route if the difference of the final values equals its length.
? The shortest path must go through G. What do you do?
= Shortest path from the start to G, plus shortest path from G to the end.
## 3.1
? What is the route inspection problem?
= Travel along every edge at least once and return to the start with the smallest total length.
? There are 0 or 2 odd nodes. How long is the shortest inspection route?
= 0: the total weight. 2: the total plus the shortest path between them.
? There are 4 odd nodes. What do you do in route inspection?
= Write all three pairings with their totals, choose the smallest, and repeat those arcs.
? In route inspection you can start and finish anywhere, with 4 odd nodes. What do you repeat?
= Only the shortest of the 6 paths. Start and finish at the other two odd nodes.
## 3.2
? What is the difference between the classical and practical travelling salesman problems?
= Classical: visit each vertex exactly once and return. Practical: visit each vertex at least once and return.
? What is a tour?
= A walk that visits every vertex and returns to its starting vertex.
? How do you change a practical problem into a classical one?
= Make a table of least distances: the shortest distance between each pair of vertices, through others if needed.
## 3.3
? Which upper bound and which lower bound are best, and why?
= The smallest upper bound and the largest lower bound. They are closest to the best length.
? How do you get an upper bound from a minimum spanning tree?
= Double its weight, then use short cuts to make it smaller.
? How do you find a lower bound for the travelling salesman problem?
= Delete a vertex and its arcs. Find the MST of what is left, and add the two shortest arcs from the deleted vertex.
## 3.4
? How does the nearest neighbour algorithm work?
= Go from the last vertex to the nearest one not visited. Repeat, then return to the start.
? What does the nearest neighbour algorithm give?
= An upper bound for the best tour.
## 4.1
? What are activities and events in an activity network?
= An activity is an arc with its letter and duration. An event is a node, a point in time.
? When can an activity start in an activity network?
= When all the activities into its start node are finished.
? What are the source and the sink?
= The one start node and the one end node.
## 4.2
? What is a dummy?
= A dotted arc with an arrow, no letter and no time.
? Give the two reasons for a dummy.
= Precedence: activities share some predecessors but not all. Uniqueness: two activities would have the same start and end events.
? What does a precedence table show?
= The activities immediately before each one.
## 4.3
? How do you find early event times?
= Go from source to sink. Add the duration and take the largest value.
? How do you find late event times?
= Go from sink to source. Subtract the duration and take the smallest value.
? When is an activity critical?
= When its total float is 0: late time at the end − early time at the start − duration = 0.
? What is a critical path?
= A path from source to sink with only critical activities. It is the longest path.
? What do you gain if you shorten a non-critical activity?
= Nothing. The project takes the same time.
## 4.4
? How do you calculate total float?
= Late time at its end − early time at its start − duration
? When must an activity be happening?
= Between its latest start and its earliest finish.
? How do you find the lower bound for the number of workers?
= Sum of all durations ÷ minimum completion time, rounded up.
? How do you draw a Gantt (cascade) chart?
= Critical activities in one row. Each other activity in its own row from its earliest start, with its float as a dotted box.
? What are the rules for scheduling workers?
= Each worker does one activity at a time, activities wait for their predecessors, and you use as few workers as you can.
## 5.1
? What are the four parts of a linear programming problem?
= Decision variables, objective (maximise or minimise), constraints, and non-negativity.
? Write "at least 3 $y$ for every 2 $z$" as an inequality.
= $2y \geq 3z$
? Write "at least 40% are $x$" as an inequality with integer coefficients, for $x$, $y$ and $z$.
= $x \geq 0.4(x + y + z)$, so $3x \geq 2y + 2z$
? $x + y + z = 100$. How do you write the problem in two variables?
= Put $z = 100 - x - y$ in the objective and every constraint, including $z \geq 0$.
## 5.2
? What is the feasible region?
= The region that satisfies all the constraints, left with no shading and labelled R.
? How do you use an objective line?
= Draw one, then slide it parallel to itself. The last vertex of R it touches is the maximum, the first is the minimum.
? How do you use the vertex method?
= Find every vertex of R, put each one into the objective, and state the best.
## 5.3
? The best vertex is not made of whole numbers. How do you find the integer solution?
= Test integer points near it in every constraint, then compare the objective for those in R.
? Why can you not just round the optimal vertex to whole numbers?
= The rounded point may be outside the feasible region.
