import type { Lesson } from "../types";

/**
 * Algebra 1, Units 1–2. Every lesson follows the same arc:
 * launch (a low-floor problem), explore (group work), discuss (pull out the idea),
 * key ideas (formalize together), exit check (individual).
 */
export const lessons: Lesson[] = [
  // ───────────────────────────── Unit 1 ─────────────────────────────
  {
    slug: "expressions",
    unit: 1,
    number: 1,
    title: "Taco Truck Totals",
    summary: "Writing, evaluating and simplifying algebraic expressions",
    goals: [
      "I can write an expression that describes a situation.",
      "I can evaluate an expression for a given value of the variable.",
      "I can combine like terms to simplify an expression.",
    ],
    launch:
      "A taco truck charges $3 per taco plus a $5 delivery fee on every order. How much does an order of 4 tacos cost? What about 10 tacos? Describe in words how you found each total.",
    explore: [
      "Make a table showing the cost of 1, 2, 3 and 6 tacos.",
      "Write an expression for the cost of \\(t\\) tacos.",
      "Kai wrote \\(5 + 3t\\). Mira wrote \\(3(t + 5)\\). Test both with \\(t = 2\\). Who is right, and what does the other expression actually describe?",
      "A second truck charges $2.50 per taco and an $8 delivery fee. Write an expression for its cost, then find the cost of 12 tacos.",
      "For what number of tacos do the two trucks charge the same amount? Use tables or test values.",
    ],
    discuss: [
      "Which part of your expression changes from order to order, and which part stays fixed?",
      "Where can you see the 3 in your table? Where can you see the 5?",
      "Why does \\(3(t + 5)\\) give the wrong total? What would the truck have to charge for it to be right?",
    ],
    keyIdeas: [
      "A **variable** is a letter that stands for a quantity that can change, like the number of tacos \\(t\\).",
      "An **expression** combines numbers, variables and operations, like \\(3t + 5\\). It has no equals sign.",
      "To **evaluate** an expression, substitute a value for the variable and follow the order of operations: \\(3(4) + 5 = 17\\).",
      "**Like terms** have the same variable part. Combine them by adding their coefficients: \\(4x + 2 + 3x = 7x + 2\\).",
    ],
    exitCheck: [
      "Evaluate \\(2x^2 - 3x\\) when \\(x = -2\\).",
      "Simplify \\(5a - 2 + 3a + 7\\).",
      "A gym charges $20 to join plus $15 per month. Write an expression for the cost of \\(m\\) months.",
    ],
    teacher: {
      timing: ["Launch: 8 min", "Explore: 20 min", "Discuss and key ideas: 12 min", "Exit check: 5 min"],
      lookFors: [
        "Students who build the total by repeated addition (5, 8, 11, ...) before writing a rule. Ask them what they add each time.",
        "Groups that test both Kai's and Mira's expressions with more than one value.",
      ],
      misconceptions: [
        "Writing \\(3(t + 5)\\), which equals \\(3t + 15\\) and counts the fee three times, or \\(8t\\), which charges the $5 fee on every taco.",
        "Evaluating \\(2x^2\\) at \\(x = -2\\) as \\(-8\\) or as \\((2 \\cdot -2)^2 = 16\\).",
        "Combining unlike terms: \\(5a + 7 = 12a\\).",
      ],
      answers: [
        "1 taco: $8, 2: $11, 3: $14, 6: $23.",
        "\\(3t + 5\\)",
        "Kai: \\(5 + 3(2) = 11\\), correct. Mira: \\(3(7) = 21\\). Her expression equals \\(3t + 15\\): $3 per taco plus a $15 fee, so the fee is counted three times.",
        "\\(2.5t + 8\\); 12 tacos cost $38.",
        "6 tacos: both trucks charge $23.",
        "Exit 1: \\(2(4) + 6 = 14\\)",
        "Exit 2: \\(8a + 5\\)",
        "Exit 3: \\(15m + 20\\)",
      ],
    },
  },
  {
    slug: "two-step-equations",
    unit: 1,
    number: 2,
    title: "Think of a Number",
    summary: "Solving one- and two-step equations by undoing operations",
    goals: [
      "I can write an equation to represent a situation.",
      "I can solve an equation by undoing operations in reverse order.",
      "I can check a solution by substituting it back in.",
    ],
    launch:
      "I'm thinking of a number. I multiply it by 4, then subtract 7, and I get 29. What is my number? Explain how you figured it out.",
    explore: [
      "Make up two \"think of a number\" puzzles of your own and trade with a partner. Write each puzzle as an equation.",
      "Write the launch puzzle as an equation. Show how undoing each step, in reverse order, leads to the answer.",
      "Solve \\(\\frac{n}{3} + 5 = 11\\) and \\(-2n + 9 = 1\\). Check each answer by substituting it.",
      "Solve \\(3(n - 4) = 21\\) two different ways: once by dividing first, and once by distributing first.",
      "A phone repair shop charges a $35 fee plus $20 per hour. A bill came to $115. Write and solve an equation to find the number of hours.",
    ],
    discuss: [
      "Why do we undo the steps in reverse order?",
      "What does it mean to keep an equation balanced?",
      "In \\(3(n - 4) = 21\\), which method did you prefer, and why do both work?",
    ],
    keyIdeas: [
      "An **equation** says two expressions are equal. A **solution** is a value of the variable that makes it true.",
      "To solve, use **inverse operations** in reverse order: undo addition or subtraction, then multiplication or division.",
      "Whatever you do to one side of an equation, do to the other side to keep it balanced.",
      "Check a solution by substituting it into the original equation.",
    ],
    exitCheck: ["Solve \\(5x + 8 = -12\\).", "Solve \\(\\frac{x}{4} - 3 = 2\\).", "Solve \\(2(x + 6) = 30\\)."],
    teacher: {
      timing: ["Launch: 7 min", "Explore: 22 min", "Discuss and key ideas: 11 min", "Exit check: 5 min"],
      lookFors: [
        "Students who work backwards in words before using symbols; connect their words to inverse operations.",
        "Pairs who catch an error by checking their answer.",
      ],
      misconceptions: [
        "Undoing in the forward order: dividing 29 by 4 before adding 7.",
        "Sign errors when dividing by a negative coefficient.",
        "Distributing only to the first term: \\(3(n - 4) = 3n - 4\\).",
      ],
      answers: [
        "Answers vary.",
        "\\(4n - 7 = 29\\); add 7 to get \\(4n = 36\\), divide by 4 to get \\(n = 9\\).",
        "\\(n = 18\\); \\(n = 4\\).",
        "Dividing first: \\(n - 4 = 7\\), so \\(n = 11\\). Distributing first: \\(3n - 12 = 21\\), \\(3n = 33\\), \\(n = 11\\).",
        "\\(20h + 35 = 115\\), so \\(h = 4\\) hours.",
        "Exit 1: \\(x = -4\\)",
        "Exit 2: \\(x = 20\\)",
        "Exit 3: \\(x = 9\\)",
      ],
    },
  },
  {
    slug: "variables-both-sides",
    unit: 1,
    number: 3,
    title: "Two Plans",
    summary: "Solving equations with variables on both sides, including no-solution and identity cases",
    goals: [
      "I can solve equations with the variable on both sides.",
      "I can tell when an equation has one solution, no solution, or infinitely many solutions.",
    ],
    launch:
      "Streaming Plan A costs $12 per month. Plan B costs $30 to sign up, then $9 per month. Which plan is cheaper for 6 months? For 12 months?",
    explore: [
      "Write an expression for the cost of each plan after \\(m\\) months.",
      "Use a table or guess-and-check to find the month when the plans cost the same.",
      "Write an equation that says the plans cost the same and solve it with algebra. What does your first step do?",
      "Solve \\(7x - 4 = 3x + 20\\) and \\(2(x + 5) = 5x - 8\\).",
      "Try to solve \\(3x + 6 = 3(x + 2)\\) and \\(4x + 1 = 4x - 5\\). What happens? What does each result tell you about the solutions?",
    ],
    discuss: [
      "When the variable is on both sides, what is the goal of the first step?",
      "Does it matter which side you collect the variable terms on?",
      "What does it mean when the variable disappears and you get a true statement? A false one?",
    ],
    keyIdeas: [
      "To solve with variables on both sides, add or subtract a variable term so the variable appears on only one side, then solve as before.",
      "If solving leads to a false statement like \\(1 = -5\\), the equation has **no solution**.",
      "If it leads to a true statement like \\(6 = 6\\), every number is a solution: the equation is an **identity** with **infinitely many solutions**.",
    ],
    exitCheck: [
      "Solve \\(8x - 3 = 5x + 12\\).",
      "Solve \\(4(x - 1) = 2x + 10\\).",
      "How many solutions does \\(6x + 2 = 2(3x + 1)\\) have? Explain.",
    ],
    teacher: {
      timing: ["Launch: 8 min", "Explore: 22 min", "Discuss and key ideas: 10 min", "Exit check: 5 min"],
      lookFors: [
        "Students who notice the gap between the plans shrinks by $3 each month.",
        "Groups who subtract \\(9m\\) from both sides and can explain why.",
      ],
      misconceptions: [
        "Moving a term to the other side without changing its sign.",
        "Concluding that \\(x = 0\\) when the variable disappears.",
      ],
      answers: [
        "Plan A: \\(12m\\). Plan B: \\(9m + 30\\).",
        "At 10 months both cost $120.",
        "\\(12m = 9m + 30\\); subtracting \\(9m\\) gives \\(3m = 30\\), so \\(m = 10\\).",
        "\\(x = 6\\); \\(x = 6\\).",
        "\\(6 = 6\\): infinitely many solutions. \\(1 = -5\\): no solution.",
        "Exit 1: \\(x = 5\\)",
        "Exit 2: \\(x = 7\\)",
        "Exit 3: Infinitely many, because both sides simplify to \\(6x + 2\\).",
      ],
    },
  },
  {
    slug: "inequalities",
    unit: 1,
    number: 4,
    title: "Weight Limit",
    summary: "Writing, solving and graphing linear inequalities",
    goals: [
      "I can write an inequality to represent a situation.",
      "I can solve an inequality and graph its solutions on a number line.",
      "I can explain why the inequality sign flips when I multiply or divide by a negative number.",
    ],
    launch:
      "A freight elevator can carry at most 1,500 pounds. A worker who weighs 180 pounds is loading boxes that weigh 60 pounds each. Can she ride with 20 boxes? With 22 boxes? What is the greatest number of boxes she can take?",
    explore: [
      "Write an inequality for the number of boxes \\(b\\) the worker can take.",
      "Solve your inequality and graph the solutions on a number line. Should the circle be open or closed? Why?",
      "Start with the true statement \\(4 < 10\\). Add 3 to both sides, subtract 5, multiply by 2, multiply by \\(-2\\), and divide by \\(-1\\). Which results are still true?",
      "Solve \\(-3x + 5 > 17\\) and graph the solution.",
      "A club needs at least $400 for a trip. They have $85 and earn $15 for each car they wash. Write and solve an inequality for the number of cars \\(c\\).",
    ],
    discuss: [
      "How is solving an inequality like solving an equation? How is it different?",
      "Why does multiplying by a negative number reverse the order of two numbers?",
      "In the car wash problem, why is the answer a whole number of cars even though the inequality allows decimals?",
    ],
    keyIdeas: [
      "An **inequality** compares expressions with \\(<, >, \\le\\) or \\(\\ge\\). Its solutions are usually a whole range of numbers.",
      "Solve an inequality like an equation, with one change: **when you multiply or divide both sides by a negative number, reverse the inequality sign.**",
      "On a number line, use an open circle for \\(<\\) or \\(>\\) and a closed circle for \\(\\le\\) or \\(\\ge\\).",
    ],
    exitCheck: [
      "Solve \\(4x - 7 \\le 13\\).",
      "Solve \\(-2x + 1 > 9\\).",
      "Is \\(x = 3\\) a solution of \\(5 - x \\ge 2\\)? Explain.",
    ],
    teacher: {
      timing: ["Launch: 8 min", "Explore: 22 min", "Discuss and key ideas: 10 min", "Exit check: 5 min"],
      lookFors: [
        "Students who test boundary values (22 and 23 boxes) to check their inequality.",
        "Groups who generalize the pattern in task 3 before you name it.",
      ],
      misconceptions: [
        "Forgetting to flip the sign when dividing by a negative.",
        "Flipping the sign when subtracting a number, or when the negative is on the right-hand side.",
        "Using a closed circle for a strict inequality.",
      ],
      answers: [
        "\\(60b + 180 \\le 1500\\)",
        "\\(b \\le 22\\), closed circle at 22 because 22 boxes is exactly at the limit.",
        "Adding, subtracting and multiplying by 2 keep it true. Multiplying by \\(-2\\) (\\(-8 < -20\\)) and dividing by \\(-1\\) (\\(-4 < -10\\)) make it false unless the sign is reversed.",
        "\\(x < -4\\), open circle at \\(-4\\), shaded left.",
        "\\(15c + 85 \\ge 400\\), so \\(c \\ge 21\\) cars.",
        "Exit 1: \\(x \\le 5\\)",
        "Exit 2: \\(x < -4\\)",
        "Exit 3: Yes, because \\(5 - 3 = 2\\) and \\(2 \\ge 2\\) is true.",
      ],
    },
  },

  // ───────────────────────────── Unit 2 ─────────────────────────────
  {
    slug: "functions",
    unit: 2,
    number: 5,
    title: "Input, Output",
    summary: "Functions, function notation, domain and range",
    goals: [
      "I can decide whether a relation is a function.",
      "I can evaluate a function written in function notation.",
      "I can find the domain and range of a set of ordered pairs.",
    ],
    launch:
      "Each button on a vending machine gives you one snack. Imagine that pressing button B3 sometimes gives chips and sometimes gives a cookie. Would you trust this machine? What about a machine where two different buttons both give chips?",
    explore: [
      "A machine follows the rule \"double the input, then add 1.\" Complete a table for inputs \\(-2, 0, 1, 3, 5\\).",
      "Which of these relations are functions? (a) \\(\\{(1,4), (2,5), (3,4)\\}\\) (b) \\(\\{(2,1), (2,3), (4,5)\\}\\) (c) each person paired with their birthday (d) each birthday paired with a person born on it.",
      "If \\(f(x) = 3x - 2\\), find \\(f(4)\\) and \\(f(-1)\\). Then find the input \\(x\\) that makes \\(f(x) = 19\\).",
      "Plot the points from your table in task 1. How could a graph show you that a relation is not a function?",
      "Find the domain and range of \\(\\{(-1,2), (0,2), (3,5), (4,-1)\\}\\).",
    ],
    discuss: [
      "Connect the vending machine to the definition: what plays the role of the button, and what plays the role of the snack?",
      "Why is (b) not a function, but (a) is, even though (a) repeats an output?",
      "What is the difference between finding \\(f(4)\\) and solving \\(f(x) = 19\\)?",
    ],
    keyIdeas: [
      "A **function** assigns each input exactly one output. Outputs may repeat; inputs may not lead to two different outputs.",
      "**Function notation** \\(f(x)\\) names the output for input \\(x\\). \\(f(4)\\) means substitute 4 for \\(x\\).",
      "The **domain** is the set of inputs. The **range** is the set of outputs.",
      "**Vertical line test:** a graph is a function if no vertical line crosses it more than once.",
    ],
    exitCheck: [
      "If \\(g(x) = x^2 + 1\\), find \\(g(-3)\\).",
      "Is \\(\\{(1,2), (3,2), (5,2)\\}\\) a function? Explain.",
      "If \\(f(x) = -2x + 7\\), find \\(x\\) when \\(f(x) = -1\\).",
    ],
    teacher: {
      timing: ["Launch: 7 min", "Explore: 23 min", "Discuss and key ideas: 10 min", "Exit check: 5 min"],
      lookFors: [
        "Students who use the vending machine language (\"one button, two snacks\") to explain (b) and (d).",
        "Students who read \\(f(x)\\) as \"f times x\"; address it in discussion.",
      ],
      misconceptions: [
        "Believing repeated outputs break the definition of a function.",
        "Treating \\(f(x) = 19\\) as \\(f(19)\\).",
      ],
      answers: [
        "Outputs: \\(-3, 1, 3, 7, 11\\).",
        "(a) yes, (b) no, (c) yes, (d) no.",
        "\\(f(4) = 10\\), \\(f(-1) = -5\\), and \\(x = 7\\).",
        "If two points line up vertically (same input, different outputs), the relation is not a function.",
        "Domain \\(\\{-1, 0, 3, 4\\}\\); range \\(\\{-1, 2, 5\\}\\).",
        "Exit 1: \\(10\\)",
        "Exit 2: Yes; each input has exactly one output.",
        "Exit 3: \\(x = 4\\)",
      ],
    },
  },
  {
    slug: "slope",
    unit: 2,
    number: 6,
    title: "How Steep?",
    summary: "Rate of change and slope from tables, graphs and two points",
    goals: [
      "I can find a rate of change from a table, a graph or a situation.",
      "I can find the slope of a line through two points.",
      "I can describe what a slope means in context.",
    ],
    launch:
      "Ana climbs 600 feet in 2 hours. Ben climbs 750 feet in 3 hours. Who is climbing faster? How do you know?",
    explore: [
      "Water fills a tank. At 0 minutes it holds 50 liters, at 2 minutes 58 liters, at 4 minutes 66 liters, at 6 minutes 74 liters. How fast is the water rising?",
      "Plot the points. Pick any two and compute the change in \\(y\\) divided by the change in \\(x\\). Does it matter which two you pick?",
      "Find the slope of the line through \\((1, 3)\\) and \\((5, 11)\\), and through \\((-2, 7)\\) and \\((4, -5)\\).",
      "Find the slope through \\((3, 4)\\) and \\((3, 9)\\), and through \\((-1, 6)\\) and \\((5, 6)\\). What do these lines look like?",
      "A car has 14 gallons of gas at 0 miles and 10 gallons after 120 miles. Find the rate of change and explain what it means.",
    ],
    discuss: [
      "How does the rate show up in the table? In the graph?",
      "What does a negative slope look like, and what does it mean in the gas problem?",
      "Why is the slope of a vertical line undefined?",
    ],
    keyIdeas: [
      "**Rate of change** compares how much one quantity changes per unit of another: \\(\\frac{\\text{change in } y}{\\text{change in } x}\\).",
      "The **slope** of the line through \\((x_1, y_1)\\) and \\((x_2, y_2)\\) is \\[m = \\frac{y_2 - y_1}{x_2 - x_1}\\]",
      "Lines that rise left to right have positive slope; lines that fall have negative slope. Horizontal lines have slope 0, and vertical lines have undefined slope.",
      "A relationship with a constant rate of change is **linear**.",
    ],
    exitCheck: [
      "Find the slope through \\((2, -1)\\) and \\((6, 11)\\).",
      "Find the slope through \\((-3, 4)\\) and \\((1, 2)\\).",
      "A plant grows from 12 cm to 30 cm over 6 weeks. What is its rate of growth?",
    ],
    teacher: {
      timing: ["Launch: 6 min", "Explore: 24 min", "Discuss and key ideas: 10 min", "Exit check: 5 min"],
      lookFors: [
        "Students who use unit rates in the launch (300 vs 250 feet per hour).",
        "Students who compute slope in both orders and notice they get the same value.",
      ],
      misconceptions: [
        "Computing \\(\\frac{\\Delta x}{\\Delta y}\\).",
        "Mixing the order: \\(y_2 - y_1\\) over \\(x_1 - x_2\\).",
        "Saying a horizontal line has \"no slope\" and a vertical line has slope 0.",
      ],
      answers: [
        "4 liters per minute.",
        "Any two points give \\(\\frac{8}{2} = 4\\). It doesn't matter which two.",
        "\\(2\\); \\(-2\\).",
        "Undefined (vertical line); \\(0\\) (horizontal line).",
        "\\(-\\frac{1}{30}\\) gallon per mile: the car uses 1 gallon every 30 miles.",
        "Exit 1: \\(3\\)",
        "Exit 2: \\(-\\frac{1}{2}\\)",
        "Exit 3: 3 cm per week",
      ],
    },
  },
  {
    slug: "slope-intercept",
    unit: 2,
    number: 7,
    title: "Start and Speed",
    summary: "Slope-intercept form: writing, interpreting and graphing y = mx + b",
    goals: [
      "I can identify the slope and y-intercept from an equation in slope-intercept form.",
      "I can graph a line using its slope and y-intercept.",
      "I can rewrite a linear equation in slope-intercept form.",
    ],
    launch: "Dev has $40 saved and adds $15 every week. How much will Dev have after 1 week? 2 weeks? 5 weeks?",
    explore: [
      "Write an equation for Dev's savings \\(y\\) after \\(x\\) weeks.",
      "Graph your equation. Where does the 40 appear on the graph? Where does the 15 appear?",
      "Identify the slope and \\(y\\)-intercept of \\(y = -3x + 8\\), \\(y = \\frac{1}{2}x - 2\\) and \\(y = 5 - x\\).",
      "Rewrite \\(2x + y = 6\\) and \\(3x - 2y = 8\\) in the form \\(y = mx + b\\).",
      "Graph \\(y = -\\frac{2}{3}x + 4\\) using only the intercept and the slope, without a table.",
    ],
    discuss: [
      "Why is the starting amount the \\(y\\)-intercept?",
      "How do you use a fractional slope like \\(-\\frac{2}{3}\\) to move from one point to the next?",
      "In \\(y = 5 - x\\), why is the slope \\(-1\\) even though it is written second?",
    ],
    keyIdeas: [
      "**Slope-intercept form** is \\(y = mx + b\\), where \\(m\\) is the slope and \\(b\\) is the \\(y\\)-intercept, the point \\((0, b)\\).",
      "In context, \\(b\\) is often a starting value and \\(m\\) is a rate of change.",
      "To graph, plot \\((0, b)\\), then use the slope as rise over run to find more points.",
      "To rewrite an equation in slope-intercept form, solve it for \\(y\\).",
    ],
    exitCheck: [
      "Give the slope and \\(y\\)-intercept of \\(y = -4x + 1\\).",
      "Rewrite \\(6x + 3y = 12\\) in slope-intercept form.",
      "A bike rental costs \\(y = 25x + 100\\) dollars for \\(x\\) days. What does the 100 mean?",
    ],
    teacher: {
      timing: ["Launch: 6 min", "Explore: 24 min", "Discuss and key ideas: 10 min", "Exit check: 5 min"],
      lookFors: [
        "Students who see that the table grows by 15 and connect it to the steepness of the graph.",
        "Students who rewrite \\(3x - 2y = 8\\) and keep the sign of the slope correct.",
      ],
      misconceptions: [
        "Reading the slope of \\(y = 5 - x\\) as 5.",
        "Dividing only one term by the coefficient of \\(y\\).",
        "Using run over rise when graphing.",
      ],
      answers: [
        "\\(y = 15x + 40\\)",
        "40 is the \\(y\\)-intercept \\((0, 40)\\); 15 is the slope: up 15 for each week.",
        "Slope \\(-3\\), intercept 8; slope \\(\\frac{1}{2}\\), intercept \\(-2\\); slope \\(-1\\), intercept 5.",
        "\\(y = -2x + 6\\); \\(y = \\frac{3}{2}x - 4\\).",
        "Start at \\((0, 4)\\), then move right 3 and down 2 to \\((3, 2)\\), and again to \\((6, 0)\\).",
        "Exit 1: slope \\(-4\\), \\(y\\)-intercept 1",
        "Exit 2: \\(y = -2x + 4\\)",
        "Exit 3: a $100 fee you pay no matter how many days you rent.",
      ],
    },
  },
  {
    slug: "linear-models",
    unit: 2,
    number: 8,
    title: "Lines That Fit",
    summary: "Writing linear equations from a point and slope, two points, or a context",
    goals: [
      "I can write the equation of a line from its slope and a point, or from two points.",
      "I can build a linear model from a situation and use it to answer questions.",
      "I can write the equation of a line parallel to a given line.",
    ],
    launch: "A candle is 24 cm tall and burns down 1.5 cm every hour. How long until it burns out?",
    explore: [
      "Write the equation of the line with slope 3 that passes through \\((2, 5)\\).",
      "Write the equation of the line through \\((1, 4)\\) and \\((3, 10)\\).",
      "A 4-mile taxi ride costs $11 and a 10-mile ride costs $20. Write a linear model for the cost. What do the slope and intercept mean?",
      "Use your taxi model to find the cost of a 7-mile ride, and how far you can go for $32.",
      "Write the equation of the line parallel to \\(y = 2x + 1\\) that passes through \\((4, 3)\\).",
    ],
    discuss: [
      "If you know the slope and one point, how can you find \\(b\\)?",
      "Why do the two taxi rides give you everything you need to write a model?",
      "Why must parallel lines have the same slope?",
    ],
    keyIdeas: [
      "Given slope \\(m\\) and a point \\((x_1, y_1)\\): substitute into \\(y = mx + b\\) and solve for \\(b\\).",
      "Given two points: find the slope first, then use either point to find \\(b\\).",
      "In a linear model, the slope is the rate (per mile, per hour) and the intercept is the starting or fixed amount.",
      "**Parallel lines** have the same slope and different \\(y\\)-intercepts.",
    ],
    exitCheck: [
      "Write the equation of the line with slope \\(-2\\) through \\((3, 1)\\).",
      "Write the equation of the line through \\((0, -3)\\) and \\((4, 5)\\).",
      "A phone at 80% battery drops 5 percentage points each hour (80%, 75%, 70%, ...). Write an equation for the battery level and find when it reaches 0%.",
    ],
    teacher: {
      timing: ["Launch: 6 min", "Explore: 24 min", "Discuss and key ideas: 10 min", "Exit check: 5 min"],
      lookFors: [
        "Students who make a table for the taxi problem and extend it backwards to 0 miles to find the base fare.",
        "Students who check their equation by substituting both given points.",
      ],
      misconceptions: [
        "Using the given point's \\(y\\)-value as \\(b\\).",
        "Writing \\(y = 1.5x + 11\\) for the taxi, using one ride's total as the intercept.",
      ],
      answers: [
        "\\(y = 3x - 1\\)",
        "\\(y = 3x + 1\\)",
        "\\(y = 1.5x + 5\\): $1.50 per mile plus a $5 base fare.",
        "$15.50; 18 miles.",
        "\\(y = 2x - 5\\)",
        "Exit 1: \\(y = -2x + 7\\)",
        "Exit 2: \\(y = 2x - 3\\)",
        "Exit 3: \\(y = 80 - 5x\\); 0% after 16 hours.",
      ],
    },
  },
];
