import type { Lesson } from "../types";

/**
 * Pre-Calculus, Units 1–2. Every lesson follows the same arc:
 * launch (a low-floor problem), explore (group work), discuss (pull out the idea),
 * key ideas (formalize together), exit check (individual).
 *
 * Lesson slugs are prefixed with "pc-" so they never collide with other courses.
 */
export const lessons: Lesson[] = [
  // ───────────────────────────── Unit 1 ─────────────────────────────
  {
    slug: "pc-function-behavior",
    unit: 1,
    number: 1,
    title: "Reading the Ride",
    summary: "Domain and range in interval notation, increasing and decreasing intervals, and average rate of change",
    goals: [
      "I can describe the domain and range of a function using interval notation.",
      "I can identify where a function is increasing, decreasing or constant.",
      "I can calculate and interpret the average rate of change of a function over an interval.",
    ],
    launch:
      "A cyclist rides a hilly 10 km route. Their elevation is 40 m at the start, climbs to 120 m at the 3 km mark, drops to 60 m at the 7 km mark, and finishes at 90 m. Sketch a possible elevation graph. On which stretches would the cyclist be working hardest? How do you know from the graph?",
    explore: [
      "The elevation is \\(E(d)\\), where \\(d\\) is distance in km. Using your sketch, what are the smallest and largest values of \\(d\\) that make sense? What are the smallest and largest possible elevations?",
      "Write the intervals of distance where the cyclist is going uphill, and where they are going downhill. Should the endpoints 3 and 7 be included? Discuss.",
      "Find the average change in elevation per km from \\(d = 0\\) to \\(d = 3\\), from \\(d = 3\\) to \\(d = 7\\), and over the whole ride.",
      "The whole-ride average is positive. Does that mean the cyclist was always climbing? Explain.",
      "Sketch a different route that has the same average rate of change over the whole ride but never goes downhill.",
    ],
    discuss: [
      "How is the average rate of change related to the slope of a line? Which two points does that line pass through?",
      "Why do we describe increasing and decreasing using \\(x\\)-values (distance), not \\(y\\)-values (elevation)?",
      "What does a negative average rate of change tell you about the ride?",
    ],
    keyIdeas: [
      "The **domain** is the set of allowed inputs and the **range** is the set of outputs. In **interval notation**, \\([a, b]\\) includes both endpoints, \\((a, b)\\) excludes both, and \\(\\infty\\) always gets a parenthesis.",
      "A function is **increasing** on an interval if its outputs rise as the inputs move left to right, and **decreasing** if its outputs fall. Intervals are written with \\(x\\)-values.",
      "The **average rate of change** of \\(f\\) from \\(x = a\\) to \\(x = b\\) is \\[\\frac{f(b) - f(a)}{b - a},\\] the slope of the secant line through \\((a, f(a))\\) and \\((b, f(b))\\).",
      "A local **maximum** is a peak where the function changes from increasing to decreasing; a local **minimum** is a valley where it changes from decreasing to increasing.",
    ],
    exitCheck: [
      "Write \\(-2 < x \\le 5\\) in interval notation.",
      "Find the average rate of change of \\(f(x) = x^2 - 3x\\) from \\(x = 1\\) to \\(x = 4\\).",
      "\\(f(x) = (x - 2)^2 + 1\\). On what interval is \\(f\\) decreasing?",
    ],
    teacher: {
      timing: ["Launch: 8 min", "Explore: 20 min", "Discuss and key ideas: 12 min", "Exit check: 5 min"],
      lookFors: [
        "Students who name the steepest part of their sketch as \"hardest\" and connect steepness to rate of change.",
        "Groups who notice the overall average hides the downhill stretch, and can explain why.",
      ],
      misconceptions: [
        "Describing increasing intervals with \\(y\\)-values, such as \"increasing from 40 to 120\".",
        "Using a square bracket next to \\(\\infty\\).",
        "Computing \\(\\frac{b - a}{f(b) - f(a)}\\) (the reciprocal) for the average rate of change.",
      ],
      answers: [
        "Domain \\([0, 10]\\). Elevations run at least from 40 m to 120 m (the sketch may dip a little lower or higher between the given points).",
        "Uphill \\((0, 3)\\) and \\((7, 10)\\); downhill \\((3, 7)\\). Endpoints are usually left out because at a peak or valley the function is neither rising nor falling.",
        "\\(\\frac{80}{3} \\approx 26.7\\) m per km; \\(\\frac{-60}{4} = -15\\) m per km; \\(\\frac{50}{10} = 5\\) m per km.",
        "No. It only compares the start and finish; the cyclist went downhill from km 3 to km 7.",
        "Any route that rises steadily (or never falls) from 40 m to 90 m, such as a straight line.",
        "Exit 1: \\((-2, 5]\\)",
        "Exit 2: \\(\\frac{4 - (-2)}{3} = 2\\)",
        "Exit 3: \\((-\\infty, 2)\\)",
      ],
    },
  },
  {
    slug: "pc-transformations",
    unit: 1,
    number: 2,
    title: "Same Shape, New Place",
    summary: "Shifting, stretching and reflecting the graphs of parent functions",
    goals: [
      "I can describe how \\(a\\), \\(h\\) and \\(k\\) in \\(g(x) = a\\,f(x - h) + k\\) change the graph of \\(f\\).",
      "I can write the equation of a transformed parent function from a description or graph.",
      "I can find the image of a point under a transformation.",
    ],
    launch:
      "Graph \\(y = |x|\\), \\(y = |x| + 3\\) and \\(y = |x + 3|\\) on the same axes (a table of values from \\(x = -5\\) to \\(x = 5\\) is enough). Which graph surprised you, and why?",
    explore: [
      "Start with the point \\((2, 2)\\) on \\(y = |x|\\). Where does it move on each of the graphs \\(y = |x - 4|\\), \\(y = |x| - 4\\), \\(y = 2|x|\\) and \\(y = -|x|\\)?",
      "Make a rule: in \\(y = f(x - h) + k\\), how does the point \\((x, y)\\) move? Test your rule on \\(y = \\sqrt{x}\\) with the point \\((4, 2)\\).",
      "Write an equation for \\(y = x^2\\) moved left 1, stretched vertically by 3 and moved down 5. Does the order of the stretch and the shift down matter? Try both orders.",
      "A graph of \\(y = \\sqrt{x}\\) has been flipped upside down and moved so it starts at \\((2, 6)\\). Write its equation.",
      "Challenge: describe the difference between \\(y = \\sqrt{-x}\\) and \\(y = -\\sqrt{x}\\). Sketch both.",
    ],
    discuss: [
      "Why does \\(x - 3\\) inside the function move the graph right, not left? Think about what input gives the same output as before.",
      "Which transformations change the shape of the graph, and which only change its position?",
      "When a graph has a stretch and a vertical shift, which do you apply first, and why?",
    ],
    keyIdeas: [
      "For \\(g(x) = a\\,f(x - h) + k\\): \\(h\\) shifts the graph **right** \\(h\\) units (left if \\(h < 0\\)), \\(k\\) shifts it **up** \\(k\\) units (down if \\(k < 0\\)).",
      "\\(|a| > 1\\) is a **vertical stretch**, \\(0 < |a| < 1\\) a **vertical compression**, and \\(a < 0\\) adds a **reflection across the \\(x\\)-axis**. \\(f(-x)\\) reflects across the \\(y\\)-axis.",
      "A point \\((x, y)\\) on \\(f\\) moves to \\((x + h,\\; a y + k)\\) on \\(g\\). Stretch or reflect first, then shift.",
      "Parent functions to know: \\(x\\), \\(x^2\\), \\(x^3\\), \\(|x|\\), \\(\\sqrt{x}\\), \\(\\sqrt[3]{x}\\) and \\(\\frac{1}{x}\\).",
    ],
    exitCheck: [
      "Describe the transformations from \\(y = x^2\\) to \\(y = -(x + 4)^2 + 1\\).",
      "\\((3, 5)\\) is on the graph of \\(f\\). What point must be on \\(y = 2f(x - 1) - 3\\)?",
      "Write the equation of \\(y = |x|\\) shifted right 2 and down 7.",
    ],
    teacher: {
      timing: ["Launch: 7 min", "Explore: 22 min", "Discuss and key ideas: 11 min", "Exit check: 5 min"],
      lookFors: [
        "Students who track a single point (like the vertex) through each transformation instead of redrawing from scratch.",
        "Groups that test whether stretch-then-shift and shift-then-stretch give the same graph.",
      ],
      misconceptions: [
        "Moving \\(f(x - 3)\\) left 3 because of the minus sign.",
        "Multiplying the shift by the stretch factor: treating \\(2f(x) - 3\\) as \\(2(f(x) - 3)\\).",
        "Confusing reflection across the \\(x\\)-axis (\\(-f(x)\\)) with reflection across the \\(y\\)-axis (\\(f(-x)\\)).",
      ],
      answers: [
        "\\((6, 2)\\), \\((2, -2)\\), \\((2, 4)\\), \\((2, -2)\\).",
        "\\((x, y) \\to (x + h, y + k)\\). On \\(y = \\sqrt{x - h} + k\\), \\((4, 2)\\) moves to \\((4 + h, 2 + k)\\).",
        "\\(y = 3(x + 1)^2 - 5\\). Order matters: shifting down first gives \\(y = 3((x + 1)^2 - 5) = 3(x + 1)^2 - 15\\).",
        "\\(y = -\\sqrt{x - 2} + 6\\)",
        "\\(y = \\sqrt{-x}\\) reflects across the \\(y\\)-axis (domain \\(x \\le 0\\)); \\(y = -\\sqrt{x}\\) reflects across the \\(x\\)-axis (range \\(y \\le 0\\)).",
        "Exit 1: left 4, reflected across the \\(x\\)-axis, up 1.",
        "Exit 2: \\((4, 7)\\)",
        "Exit 3: \\(y = |x - 2| - 7\\)",
      ],
    },
  },
  {
    slug: "pc-composition",
    unit: 1,
    number: 3,
    title: "Function Assembly Line",
    summary: "Combining functions with arithmetic and composition",
    goals: [
      "I can add, subtract, multiply and divide functions and state the domain of the result.",
      "I can evaluate and write compositions like \\(f(g(x))\\).",
      "I can break a complicated function into a composition of simpler ones.",
    ],
    launch:
      "A store takes 20% off every jacket, and then you pay 8% sales tax on the sale price. A jacket is tagged $50. What do you pay? Would you pay a different amount if the tax were added first and then the discount taken?",
    explore: [
      "Write a function \\(D(p)\\) for the price after the discount and a function \\(T(p)\\) for the price after tax.",
      "Find \\(T(D(50))\\) and \\(D(T(50))\\). Explain what each one means in the store.",
      "Write a single expression for \\(T(D(p))\\). Why do \\(T(D(p))\\) and \\(D(T(p))\\) turn out equal here?",
      "Now let \\(f(x) = x^2\\) and \\(g(x) = x + 3\\). Find \\(f(g(2))\\) and \\(g(f(2))\\). Are they equal? Write \\(f(g(x))\\) and \\(g(f(x))\\).",
      "Find two functions \\(f\\) and \\(g\\) so that \\(f(g(x)) = \\sqrt{5x - 1}\\). Is there more than one answer?",
    ],
    discuss: [
      "In \\(f(g(x))\\), which function acts first? How do you know from the notation?",
      "Why was the order irrelevant for the discount and tax, but important for \\(x^2\\) and \\(x + 3\\)?",
      "How can the domain of \\(g\\) limit the domain of \\(f(g(x))\\)?",
    ],
    keyIdeas: [
      "\\((f + g)(x) = f(x) + g(x)\\), \\((fg)(x) = f(x)\\,g(x)\\) and \\(\\left(\\frac{f}{g}\\right)(x) = \\frac{f(x)}{g(x)}\\), where \\(g(x) \\ne 0\\).",
      "The **composition** \\((f \\circ g)(x) = f(g(x))\\) feeds the output of \\(g\\) into \\(f\\). Work from the inside out.",
      "In general \\(f(g(x)) \\ne g(f(x))\\): composition is not commutative.",
      "The domain of \\(f \\circ g\\) is every \\(x\\) in the domain of \\(g\\) for which \\(g(x)\\) is in the domain of \\(f\\).",
    ],
    exitCheck: [
      "If \\(f(x) = 2x - 1\\) and \\(g(x) = x^2 + 4\\), find \\(f(g(-3))\\).",
      "Using the same functions, write \\(g(f(x))\\) in simplest form.",
      "Write \\(h(x) = (3x + 2)^5\\) as \\(f(g(x))\\).",
    ],
    teacher: {
      timing: ["Launch: 8 min", "Explore: 20 min", "Discuss and key ideas: 12 min", "Exit check: 5 min"],
      lookFors: [
        "Students who describe a composition as \"first do..., then do...\" in words.",
        "Groups that find more than one decomposition for \\(\\sqrt{5x - 1}\\).",
      ],
      misconceptions: [
        "Reading \\(f(g(x))\\) as multiplication \\(f(x) \\cdot g(x)\\).",
        "Evaluating the outer function first.",
        "Squaring \\(2x - 1\\) as \\(4x^2 + 1\\) when simplifying \\(g(f(x))\\).",
      ],
      answers: [
        "\\(D(p) = 0.8p\\), \\(T(p) = 1.08p\\).",
        "Both are $43.20. \\(T(D(50))\\): discount then tax; \\(D(T(50))\\): tax then discount.",
        "\\(T(D(p)) = 1.08(0.8p) = 0.864p\\). Both functions only multiply, and multiplication can be done in any order.",
        "\\(f(g(2)) = 25\\), \\(g(f(2)) = 7\\). \\(f(g(x)) = (x + 3)^2\\), \\(g(f(x)) = x^2 + 3\\).",
        "\\(f(x) = \\sqrt{x}\\), \\(g(x) = 5x - 1\\) is one answer; another is \\(f(x) = \\sqrt{x - 1}\\), \\(g(x) = 5x\\).",
        "Exit 1: \\(g(-3) = 13\\), \\(f(13) = 25\\)",
        "Exit 2: \\((2x - 1)^2 + 4 = 4x^2 - 4x + 5\\)",
        "Exit 3: \\(f(x) = x^5\\), \\(g(x) = 3x + 2\\)",
      ],
    },
  },
  {
    slug: "pc-inverses",
    unit: 1,
    number: 4,
    title: "Undo It",
    summary: "Inverse functions: finding them, checking them and reading their graphs",
    goals: [
      "I can find the inverse of a function algebraically.",
      "I can verify that two functions are inverses using composition.",
      "I can decide whether a function has an inverse using the horizontal line test.",
    ],
    launch:
      "A secret code turns a number into another: multiply by 4, then subtract 7. Your friend sends you 29. What was the original number? Write the steps you used to decode it.",
    explore: [
      "Write the encoding rule as \\(E(x)\\) and your decoding rule as \\(D(x)\\). Check that \\(D(E(5)) = 5\\) and \\(E(D(5)) = 5\\).",
      "Make a table of \\(E\\) for \\(x = 0, 1, 2, 3\\). Swap the columns. Which function does the new table describe?",
      "Graph \\(E\\) and \\(D\\) on the same axes with the line \\(y = x\\). What do you notice?",
      "Another code squares the number. Your friend sends 49. Can you decode it for sure? What would you need to change about the code to make decoding possible?",
      "Find the inverse of \\(f(x) = \\frac{x + 1}{3}\\) and of \\(g(x) = x^3 - 2\\).",
    ],
    discuss: [
      "Why does decoding reverse both the operations and their order?",
      "How does swapping the columns of a table connect to reflecting a graph across \\(y = x\\)?",
      "What property must a function have so that its inverse is also a function?",
    ],
    keyIdeas: [
      "The **inverse** \\(f^{-1}\\) undoes \\(f\\): if \\(f(a) = b\\), then \\(f^{-1}(b) = a\\). Note that \\(f^{-1}(x) \\ne \\frac{1}{f(x)}\\).",
      "To find an inverse, write \\(y = f(x)\\), swap \\(x\\) and \\(y\\), and solve for \\(y\\).",
      "\\(f\\) and \\(g\\) are inverses exactly when \\(f(g(x)) = x\\) and \\(g(f(x)) = x\\) for every \\(x\\) in their domains.",
      "The graph of \\(f^{-1}\\) is the reflection of \\(f\\) across \\(y = x\\). A function has an inverse function only if it is **one-to-one**: every horizontal line meets its graph at most once.",
    ],
    exitCheck: [
      "Find \\(f^{-1}(x)\\) for \\(f(x) = 5x + 2\\).",
      "\\(f(3) = 10\\). What is \\(f^{-1}(10)\\)?",
      "Does \\(f(x) = x^2 + 1\\) have an inverse function? Explain using the horizontal line test.",
    ],
    teacher: {
      timing: ["Launch: 7 min", "Explore: 22 min", "Discuss and key ideas: 11 min", "Exit check: 5 min"],
      lookFors: [
        "Students who decode by working backward (add 7, then divide by 4) and connect it to solving an equation.",
        "Groups that notice \\(-7\\) and \\(7\\) both square to 49 and connect this to the horizontal line test.",
      ],
      misconceptions: [
        "Treating \\(f^{-1}(x)\\) as the reciprocal \\(\\frac{1}{f(x)}\\).",
        "Undoing operations in the original order: \\(\\frac{x}{4} + 7\\) instead of \\(\\frac{x + 7}{4}\\).",
        "Believing every function has an inverse function.",
      ],
      answers: [
        "\\(E(x) = 4x - 7\\), \\(D(x) = \\frac{x + 7}{4}\\). \\(E(5) = 13\\) and \\(D(13) = 5\\); \\(D(5) = 3\\) and \\(E(3) = 5\\).",
        "\\(E\\): \\((0, -7), (1, -3), (2, 1), (3, 5)\\). Swapped, the table describes \\(D\\).",
        "The graphs are mirror images across \\(y = x\\).",
        "No, it could be 7 or \\(-7\\). Restricting the code to non-negative numbers makes decoding possible.",
        "\\(f^{-1}(x) = 3x - 1\\); \\(g^{-1}(x) = \\sqrt[3]{x + 2}\\)",
        "Exit 1: \\(f^{-1}(x) = \\frac{x - 2}{5}\\)",
        "Exit 2: 3",
        "Exit 3: No. The line \\(y = 5\\) meets the graph twice (at \\(x = 2\\) and \\(x = -2\\)), so it is not one-to-one.",
      ],
    },
  },

  // ───────────────────────────── Unit 2 ─────────────────────────────
  {
    slug: "pc-polynomial-graphs",
    unit: 2,
    number: 5,
    title: "Where Does It Go?",
    summary: "End behavior, zeros and multiplicity of polynomial functions",
    goals: [
      "I can use the degree and leading coefficient to describe end behavior.",
      "I can find the zeros of a factored polynomial and their multiplicities.",
      "I can predict whether a graph crosses or touches the \\(x\\)-axis at a zero.",
    ],
    launch:
      "Without a calculator, decide whether \\(y = x^4 - 100x^3\\) is positive or negative when \\(x = 1000\\). What about \\(x = -1000\\)? What made the decision easy (or hard)?",
    explore: [
      "Graph \\(y = x^2\\), \\(y = x^3\\), \\(y = -x^4\\) and \\(y = -x^5\\) using a table or technology. Sort them by what happens to \\(y\\) at the far left and far right.",
      "Graph \\(y = (x - 1)(x + 2)(x - 4)\\). Where does it cross the \\(x\\)-axis? How can you tell from the equation?",
      "Compare \\(y = (x - 1)^2(x + 2)\\) and \\(y = (x - 1)^3(x + 2)\\). What happens at \\(x = 1\\) on each graph?",
      "Write a polynomial whose graph touches the \\(x\\)-axis at \\(x = 3\\), crosses at \\(x = -1\\), and falls to the right.",
      "What is the most turning points a degree 5 polynomial can have? Can it have fewer? Sketch examples.",
    ],
    discuss: [
      "Why does the leading term decide the end behavior, no matter what the other terms are?",
      "What does an even exponent on a factor do to the sign of \\(y\\) on either side of that zero?",
      "How can you check your sketch of a polynomial using its \\(y\\)-intercept?",
    ],
    keyIdeas: [
      "**End behavior** is decided by the leading term \\(ax^n\\). Even \\(n\\): both ends go the same way (up if \\(a > 0\\)). Odd \\(n\\): the ends go opposite ways (rising to the right if \\(a > 0\\)).",
      "If \\((x - c)\\) is a factor, \\(c\\) is a **zero** and \\((c, 0)\\) is an \\(x\\)-intercept.",
      "A factor \\((x - c)^m\\) gives \\(c\\) a **multiplicity** of \\(m\\). Odd multiplicity: the graph crosses the axis. Even multiplicity: it touches and turns back.",
      "A polynomial of degree \\(n\\) has at most \\(n\\) real zeros and at most \\(n - 1\\) turning points.",
    ],
    exitCheck: [
      "Describe the end behavior of \\(f(x) = -3x^5 + 2x^2 - 7\\).",
      "List the zeros of \\(f(x) = x^2(x - 5)^3(x + 1)\\) with their multiplicities.",
      "At which zeros does that graph cross the \\(x\\)-axis?",
    ],
    teacher: {
      timing: ["Launch: 7 min", "Explore: 22 min", "Discuss and key ideas: 11 min", "Exit check: 5 min"],
      lookFors: [
        "Students who justify end behavior by plugging in a large number and comparing term sizes.",
        "Groups that test a point between zeros to check the sign of the graph.",
      ],
      misconceptions: [
        "Taking the sign of the zero from the factor: saying \\((x + 2)\\) gives a zero at \\(x = 2\\).",
        "Using the first written term rather than the highest-degree term for end behavior.",
        "Thinking every zero is a crossing point.",
      ],
      answers: [
        "Both ends up: \\(x^2\\). Down left, up right: \\(x^3\\). Both ends down: \\(-x^4\\). Up left, down right: \\(-x^5\\).",
        "It crosses at \\(x = 1\\), \\(x = -2\\) and \\(x = 4\\): the values that make a factor zero.",
        "With \\((x - 1)^2\\) the graph touches and turns at \\(x = 1\\); with \\((x - 1)^3\\) it flattens and crosses.",
        "One answer: \\(y = -(x - 3)^2(x + 1)\\).",
        "At most 4. It can have fewer, such as \\(y = x^5\\) with none.",
        "Exit 1: as \\(x \\to -\\infty\\), \\(f(x) \\to \\infty\\); as \\(x \\to \\infty\\), \\(f(x) \\to -\\infty\\).",
        "Exit 2: 0 (multiplicity 2), 5 (multiplicity 3), \\(-1\\) (multiplicity 1).",
        "Exit 3: at \\(x = 5\\) and \\(x = -1\\).",
      ],
    },
  },
  {
    slug: "pc-polynomial-division",
    unit: 2,
    number: 6,
    title: "Divide and Conquer",
    summary: "Polynomial long and synthetic division, the Remainder Theorem and the Factor Theorem",
    goals: [
      "I can divide a polynomial by a linear factor using long or synthetic division.",
      "I can use the Remainder Theorem to evaluate a polynomial.",
      "I can use a known zero to factor a polynomial completely.",
    ],
    launch:
      "Divide 1,573 by 12 using long division and write the result as quotient plus remainder over 12. Then check your answer by multiplying back. What steps did you repeat?",
    explore: [
      "Divide \\(x^2 + 7x + 12\\) by \\(x + 3\\) using the same steps as long division with numbers. What remainder do you get, and what does it tell you?",
      "Divide \\(x^3 - 2x^2 - 5x + 9\\) by \\(x - 2\\). Then calculate \\(p(2)\\) for \\(p(x) = x^3 - 2x^2 - 5x + 9\\). What do you notice?",
      "Repeat with \\(x - 1\\) and \\(p(1)\\). Make a conjecture about the remainder when \\(p(x)\\) is divided by \\(x - c\\).",
      "Use your conjecture: is \\(x - 3\\) a factor of \\(x^3 - 4x^2 + x + 6\\)? If it is, factor the polynomial completely.",
      "Learn the shortcut: a group member who understands synthetic division teaches it with \\((2x^3 + x^2 - 13x + 6) \\div (x - 2)\\).",
    ],
    discuss: [
      "Why does \\(p(x) = (x - c)q(x) + r\\) explain why \\(p(c) = r\\)?",
      "How does a remainder of 0 connect to the zeros and the graph of the polynomial?",
      "Why do we need a 0 placeholder for a missing term, like the \\(x^2\\) term in \\(x^3 - 4x + 1\\)?",
    ],
    keyIdeas: [
      "Dividing \\(p(x)\\) by \\(d(x)\\) gives \\(p(x) = d(x)\\,q(x) + r(x)\\), where the remainder has lower degree than \\(d(x)\\).",
      "**Synthetic division** is a shortcut for dividing by \\(x - c\\): bring down, multiply by \\(c\\), add, repeat. Missing terms need 0 coefficients.",
      "**Remainder Theorem:** the remainder when \\(p(x)\\) is divided by \\(x - c\\) is \\(p(c)\\).",
      "**Factor Theorem:** \\(x - c\\) is a factor of \\(p(x)\\) exactly when \\(p(c) = 0\\).",
    ],
    exitCheck: [
      "Find the remainder when \\(x^3 + 2x - 5\\) is divided by \\(x + 2\\).",
      "Divide \\(x^3 - 7x - 6\\) by \\(x + 1\\).",
      "Use your answer to factor \\(x^3 - 7x - 6\\) completely.",
    ],
    teacher: {
      timing: ["Launch: 6 min", "Explore: 24 min", "Discuss and key ideas: 10 min", "Exit check: 5 min"],
      lookFors: [
        "Students who line up like terms carefully in long division and check by multiplying back.",
        "Groups that use the Remainder Theorem to test factors quickly instead of dividing each time.",
      ],
      misconceptions: [
        "Using \\(c = -3\\) in synthetic division for \\(x - 3\\) (sign error), or \\(c = 3\\) for \\(x + 3\\).",
        "Skipping the 0 placeholder for missing terms.",
        "Subtracting only the first term in a long-division step.",
      ],
      answers: [
        "\\(x + 4\\), remainder 0, so \\(x + 3\\) is a factor.",
        "\\(x^2 - 5\\), remainder \\(-1\\); and \\(p(2) = -1\\). They match.",
        "\\(x^2 - x - 6\\), remainder 3; \\(p(1) = 3\\). The remainder when dividing by \\(x - c\\) is \\(p(c)\\).",
        "Yes, \\(p(3) = 0\\). \\(x^3 - 4x^2 + x + 6 = (x - 3)(x - 2)(x + 1)\\).",
        "Quotient \\(2x^2 + 5x - 3\\), remainder 0.",
        "Exit 1: \\(p(-2) = -8 - 4 - 5 = -17\\)",
        "Exit 2: \\(x^2 - x - 6\\), remainder 0",
        "Exit 3: \\((x + 1)(x - 3)(x + 2)\\)",
      ],
    },
  },
  {
    slug: "pc-rational-functions",
    unit: 2,
    number: 7,
    title: "Approaching the Limit",
    summary: "Vertical and horizontal asymptotes, holes and intercepts of rational functions",
    goals: [
      "I can find the vertical asymptotes and holes of a rational function.",
      "I can find the horizontal asymptote by comparing degrees.",
      "I can find the intercepts and domain of a rational function.",
    ],
    launch:
      "A class wants to split a $240 pizza and drinks bill evenly. Make a table of the cost per person for 1, 2, 4, 8, 16 and 48 people. What happens to each share as the class grows? Can the share ever reach $0?",
    explore: [
      "The share is \\(S(n) = \\frac{240}{n}\\). Now the class adds a $3 tip per person: \\(T(n) = \\frac{240 + 3n}{n}\\). Make a table for large \\(n\\). What value does \\(T(n)\\) approach?",
      "Graph \\(y = \\frac{x + 1}{x - 2}\\). What happens near \\(x = 2\\)? What happens for very large positive and negative \\(x\\)?",
      "Compare \\(y = \\frac{2x^2}{x^2 - 9}\\), \\(y = \\frac{2x}{x^2 - 9}\\) and \\(y = \\frac{2x^3}{x^2 - 9}\\) for large \\(x\\). Make a rule about horizontal asymptotes.",
      "Graph \\(y = \\frac{x^2 - 4}{x - 2}\\) on a calculator, and look at a table near \\(x = 2\\). Why is there no asymptote at \\(x = 2\\)?",
      "Write a rational function with a vertical asymptote at \\(x = -3\\), a horizontal asymptote at \\(y = 2\\), and an \\(x\\)-intercept at 5.",
    ],
    discuss: [
      "Why does a zero in the denominator sometimes give an asymptote and sometimes a hole?",
      "Why does only the leading term of the numerator and denominator matter for very large \\(x\\)?",
      "Can a graph cross its horizontal asymptote? Can it cross a vertical asymptote? Why the difference?",
    ],
    keyIdeas: [
      "A **rational function** is a ratio of polynomials \\(\\frac{p(x)}{q(x)}\\). Its domain excludes every zero of \\(q\\).",
      "Simplify first. A factor that cancels gives a **hole**; a zero of the denominator that remains gives a **vertical asymptote**.",
      "**Horizontal asymptote:** if the degree of the top is less than the bottom, \\(y = 0\\). If they are equal, \\(y = \\frac{\\text{leading coefficient of top}}{\\text{leading coefficient of bottom}}\\). If the top's degree is larger, there is none.",
      "\\(x\\)-intercepts are zeros of the simplified numerator; the \\(y\\)-intercept is \\(f(0)\\), if it exists.",
    ],
    exitCheck: [
      "Find the vertical and horizontal asymptotes of \\(f(x) = \\frac{3x - 1}{x + 4}\\).",
      "Where is the hole in \\(g(x) = \\frac{x^2 - x - 6}{x - 3}\\)? Give both coordinates.",
      "Find the \\(x\\)- and \\(y\\)-intercepts of \\(f(x) = \\frac{3x - 1}{x + 4}\\).",
    ],
    teacher: {
      timing: ["Launch: 7 min", "Explore: 22 min", "Discuss and key ideas: 11 min", "Exit check: 5 min"],
      lookFors: [
        "Students who use tables with very large inputs to justify a horizontal asymptote.",
        "Groups that factor before deciding between a hole and a vertical asymptote.",
      ],
      misconceptions: [
        "Setting the numerator equal to zero to find vertical asymptotes.",
        "Listing a canceled factor as a vertical asymptote.",
        "Believing a graph can never cross its horizontal asymptote.",
      ],
      answers: [
        "\\(T(n) = \\frac{240}{n} + 3\\), which approaches $3 per person.",
        "Vertical asymptote at \\(x = 2\\): the graph shoots up on the right and down on the left. For large \\(|x|\\), \\(y\\) approaches 1.",
        "\\(y = 2\\), \\(y = 0\\), none. Equal degrees: ratio of leading coefficients; bottom bigger: \\(y = 0\\); top bigger: none.",
        "\\(\\frac{(x - 2)(x + 2)}{x - 2} = x + 2\\) for \\(x \\ne 2\\): the graph is a line with a hole at \\((2, 4)\\).",
        "One answer: \\(y = \\frac{2(x - 5)}{x + 3}\\).",
        "Exit 1: \\(x = -4\\) and \\(y = 3\\)",
        "Exit 2: \\(g(x) = x + 2\\) for \\(x \\ne 3\\), so the hole is at \\((3, 5)\\)",
        "Exit 3: \\(x\\)-intercept \\(\\frac{1}{3}\\), \\(y\\)-intercept \\(-\\frac{1}{4}\\)",
      ],
    },
  },
  {
    slug: "pc-polynomial-inequalities",
    unit: 2,
    number: 8,
    title: "Above or Below?",
    summary: "Solving polynomial and rational inequalities with sign charts",
    goals: [
      "I can find the critical values of a polynomial or rational inequality.",
      "I can use a sign chart to decide where an expression is positive or negative.",
      "I can write the solution of an inequality in interval notation.",
    ],
    launch:
      "A small company's monthly profit, in thousands of dollars, is \\(P(x) = -(x - 2)(x - 10)\\), where \\(x\\) is the number of products made, in hundreds. Without graphing, find two production levels that make a profit and one that loses money. How did you decide?",
    explore: [
      "For which values of \\(x\\) is \\(P(x) = 0\\)? Test one value of \\(x\\) in each region these values create. Where is the profit positive?",
      "Solve \\((x + 3)(x - 1)(x - 4) > 0\\) the same way. Record the sign of each factor in each region in a chart.",
      "Solve \\((x - 2)^2(x + 5) \\le 0\\). What is different about the sign around \\(x = 2\\)?",
      "Solve \\(\\frac{x - 3}{x + 1} \\ge 0\\). Should \\(x = 3\\) be included? Should \\(x = -1\\)? Explain.",
      "Lee solved \\(x^2 > 9\\) by writing \\(x > 3\\). What did Lee miss?",
    ],
    discuss: [
      "Why can an expression only change sign at a zero or at a value where it is undefined?",
      "When do we use a bracket and when a parenthesis at a critical value?",
      "Why is it risky to multiply both sides of a rational inequality by the denominator?",
    ],
    keyIdeas: [
      "Get 0 on one side. The **critical values** are the zeros of the numerator and the zeros of the denominator.",
      "Critical values split the number line into intervals where the sign of the expression does not change. Test one value in each interval, or count negative factors.",
      "For \\(\\le\\) or \\(\\ge\\), include the zeros of the numerator with brackets. Never include a value that makes the denominator zero.",
      "At a factor with even multiplicity the sign does **not** change.",
    ],
    exitCheck: [
      "Solve \\((x - 1)(x + 6) < 0\\).",
      "Solve \\(x^2 - 5x \\ge 0\\).",
      "Solve \\(\\frac{x + 2}{x - 5} < 0\\).",
    ],
    teacher: {
      timing: ["Launch: 8 min", "Explore: 22 min", "Discuss and key ideas: 10 min", "Exit check: 5 min"],
      lookFors: [
        "Students who use the graph's shape (a downward parabola) to check their sign chart.",
        "Groups who build a factor-by-factor sign chart rather than plugging into the whole expression.",
      ],
      misconceptions: [
        "Solving \\(x^2 > 9\\) as \\(x > \\pm 3\\) or only \\(x > 3\\).",
        "Including the zero of a denominator in a \\(\\ge\\) solution.",
        "Assuming the signs always alternate, even at a squared factor.",
      ],
      answers: [
        "\\(x = 2\\) and \\(x = 10\\). Profit is positive on \\((2, 10)\\), between 200 and 1,000 products.",
        "\\((-3, 1) \\cup (4, \\infty)\\)",
        "\\((-\\infty, -5] \\cup \\{2\\}\\): the expression is 0 at \\(x = 2\\) but does not change sign there.",
        "\\((-\\infty, -1) \\cup [3, \\infty)\\). Include 3 (the fraction equals 0) but not \\(-1\\) (undefined).",
        "Lee missed \\(x < -3\\). The solution is \\((-\\infty, -3) \\cup (3, \\infty)\\).",
        "Exit 1: \\((-6, 1)\\)",
        "Exit 2: \\((-\\infty, 0] \\cup [5, \\infty)\\)",
        "Exit 3: \\((-2, 5)\\)",
      ],
    },
  },
];
