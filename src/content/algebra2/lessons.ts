import type { Lesson } from "../types";

/**
 * Algebra 2, Units 1–2. Same arc as every MathIO lesson:
 * launch (a low-floor problem), explore (group work), discuss (pull out the idea),
 * key ideas (formalize together), exit check (individual).
 *
 * Lesson slugs start with "a2-" because templates are matched to lessons by slug across all courses.
 */
export const lessons: Lesson[] = [
  // ───────────────────────────── Unit 1 ─────────────────────────────
  {
    slug: "a2-vertex-form",
    unit: 1,
    number: 1,
    title: "Moving Parabolas",
    summary: "Transformations of parabolas and the vertex form of a quadratic function",
    goals: [
      "I can describe how \\(a\\), \\(h\\) and \\(k\\) change the graph of \\(y = x^2\\).",
      "I can read the vertex and axis of symmetry from vertex form.",
      "I can write the equation of a parabola from its vertex and one other point.",
    ],
    launch:
      "Make a table of values for \\(y = x^2\\) and for \\(y = (x - 3)^2 + 1\\), using \\(x = 0\\) through \\(x = 6\\). What do you notice about the two lists of \\(y\\)-values? Where is the lowest point of each graph?",
    explore: [
      "Graph \\(y = x^2\\), \\(y = x^2 + 4\\) and \\(y = (x - 2)^2\\) on the same axes. Describe how each new graph moved compared with \\(y = x^2\\).",
      "Predict the vertex of \\(y = (x + 5)^2 - 3\\) before graphing it. Then graph it to check your prediction.",
      "Graph \\(y = 2x^2\\), \\(y = 0.5x^2\\) and \\(y = -x^2\\). What does the number in front of \\(x^2\\) do to the graph?",
      "A parabola has vertex \\((4, -2)\\) and passes through \\((6, 6)\\). Find its equation in vertex form.",
      "Write the equation of the parabola you get when you reflect \\(y = x^2\\) over the \\(x\\)-axis, shift it 1 unit left and shift it 7 units up.",
    ],
    discuss: [
      "Why does \\(y = (x - 2)^2\\) move right, when the equation has a minus sign?",
      "How can you tell from the equation alone whether a parabola has a maximum or a minimum?",
      "In task 4, why did you need the second point? What would be missing with only the vertex?",
    ],
    keyIdeas: [
      "The **vertex form** of a quadratic function is \\(y = a(x - h)^2 + k\\). Its **vertex** is \\((h, k)\\) and its **axis of symmetry** is the line \\(x = h\\).",
      "Changing \\(h\\) shifts the graph horizontally: \\((x - h)\\) moves it \\(h\\) units right. Changing \\(k\\) shifts it vertically.",
      "If \\(a > 0\\) the parabola opens up and the vertex is a minimum; if \\(a < 0\\) it opens down and the vertex is a maximum. If \\(|a| > 1\\) the graph is stretched (narrower); if \\(0 < |a| < 1\\) it is compressed (wider).",
      "To find \\(a\\) from the vertex and one point, substitute the point into \\(y = a(x - h)^2 + k\\) and solve for \\(a\\).",
    ],
    exitCheck: [
      "Give the vertex of \\(y = -3(x - 1)^2 + 8\\). Is it a maximum or a minimum?",
      "Write the equation of the parabola with vertex \\((-2, 5)\\) that passes through \\((0, 13)\\).",
      "What is the axis of symmetry of \\(y = (x + 6)^2 - 1\\)?",
    ],
    teacher: {
      timing: ["Launch: 7 min", "Explore: 23 min", "Discuss and key ideas: 10 min", "Exit check: 5 min"],
      lookFors: [
        "Students who notice the launch table is the \\(y = x^2\\) table shifted 3 places and raised by 1. Ask them to explain why.",
        "Groups who test a point after writing an equation in task 4.",
      ],
      misconceptions: [
        "Reading the vertex of \\(y = (x + 5)^2 - 3\\) as \\((5, -3)\\).",
        "Thinking a larger \\(a\\) makes the parabola wider.",
        "Writing \\(-x^2\\) as \\((-x)^2\\), which does not reflect the graph.",
      ],
      answers: [
        "\\(y = x^2 + 4\\) moves up 4. \\(y = (x - 2)^2\\) moves right 2.",
        "\\((-5, -3)\\)",
        "\\(2x^2\\) is narrower (vertical stretch by 2), \\(0.5x^2\\) is wider, \\(-x^2\\) opens down.",
        "\\(6 = a(2)^2 - 2\\), so \\(a = 2\\): \\(y = 2(x - 4)^2 - 2\\).",
        "\\(y = -(x + 1)^2 + 7\\)",
        "Exit 1: \\((1, 8)\\), a maximum because \\(a = -3 < 0\\).",
        "Exit 2: \\(13 = a(2)^2 + 5\\), so \\(a = 2\\): \\(y = 2(x + 2)^2 + 5\\).",
        "Exit 3: \\(x = -6\\)",
      ],
    },
  },
  {
    slug: "a2-quadratic-forms",
    unit: 1,
    number: 2,
    title: "Three Ways to Write It",
    summary: "Standard, factored and vertex forms, key features, and completing the square",
    goals: [
      "I can identify the \\(y\\)-intercept, zeros and vertex from the form that shows each one.",
      "I can find the vertex of \\(y = ax^2 + bx + c\\) using \\(x = -\\frac{b}{2a}\\).",
      "I can rewrite a quadratic in vertex form by completing the square.",
    ],
    launch:
      "Make a table for \\(x = -2, -1, 0, 1, 2, 3, 4\\) for each function: \\(f(x) = (x - 1)^2 - 9\\), \\(g(x) = x^2 - 2x - 8\\), \\(h(x) = (x + 2)(x - 4)\\). What do you notice? What do you wonder?",
    explore: [
      "For each of \\(f\\), \\(g\\) and \\(h\\), which feature of the graph can you read straight from the equation: the \\(y\\)-intercept, the \\(x\\)-intercepts or the vertex?",
      "Expand \\((x + 2)(x - 4)\\) and \\((x - 1)^2 - 9\\) to show that both equal \\(x^2 - 2x - 8\\).",
      "Find the vertex of \\(y = x^2 + 6x + 5\\) two ways: (a) factor it and average the zeros, (b) use \\(x = -\\frac{b}{2a}\\).",
      "Use an area model to complete the square and write \\(x^2 + 10x + 16\\) in vertex form.",
      "A ball's height in feet after \\(t\\) seconds is \\(h(t) = -16t^2 + 64t + 5\\). When does it reach its maximum height, and what is that height?",
    ],
    discuss: [
      "Why is the \\(x\\)-coordinate of the vertex exactly halfway between the zeros?",
      "When would you want each form? Give a situation for each.",
      "In completing the square, why do you add and subtract the same number?",
    ],
    keyIdeas: [
      "**Standard form** \\(y = ax^2 + bx + c\\) shows the \\(y\\)-intercept \\(c\\). **Factored form** \\(y = a(x - p)(x - q)\\) shows the zeros \\(p\\) and \\(q\\). **Vertex form** \\(y = a(x - h)^2 + k\\) shows the vertex \\((h, k)\\).",
      "The vertex of \\(y = ax^2 + bx + c\\) has \\(x = -\\frac{b}{2a}\\). Substitute to find its \\(y\\)-coordinate.",
      "**Completing the square:** for \\(x^2 + bx\\), add and subtract \\(\\left(\\frac{b}{2}\\right)^2\\): \\(x^2 + 10x + 16 = (x^2 + 10x + 25) - 25 + 16 = (x + 5)^2 - 9\\).",
    ],
    exitCheck: [
      "What is the \\(y\\)-intercept of \\(y = 2x^2 - 3x + 7\\)?",
      "Find the vertex of \\(y = x^2 - 8x + 3\\).",
      "What are the zeros of \\(y = (x - 3)(x + 7)\\)?",
    ],
    teacher: {
      timing: ["Launch: 8 min", "Explore: 22 min", "Discuss and key ideas: 10 min", "Exit check: 5 min"],
      lookFors: [
        "Students who notice that all three tables match. Push them to prove it algebraically (task 2).",
        "Students who draw the area model as a square with a missing corner piece.",
      ],
      misconceptions: [
        "Reading the zeros of \\((x - 3)(x + 7)\\) as \\(-3\\) and \\(7\\).",
        "Forgetting the negative in \\(-\\frac{b}{2a}\\).",
        "Adding \\(\\left(\\frac{b}{2}\\right)^2\\) without subtracting it, which changes the function.",
      ],
      answers: [
        "\\(g\\) shows the \\(y\\)-intercept \\(-8\\), \\(h\\) shows the zeros \\(-2\\) and \\(4\\), \\(f\\) shows the vertex \\((1, -9)\\).",
        "\\(x^2 - 4x + 2x - 8 = x^2 - 2x - 8\\) and \\(x^2 - 2x + 1 - 9 = x^2 - 2x - 8\\).",
        "(a) \\((x + 1)(x + 5)\\), zeros \\(-1\\) and \\(-5\\), average \\(-3\\). (b) \\(-\\frac{6}{2} = -3\\). Vertex \\((-3, -4)\\).",
        "\\((x + 5)^2 - 9\\)",
        "\\(t = -\\frac{64}{2(-16)} = 2\\) seconds; \\(h(2) = 69\\) feet.",
        "Exit 1: 7",
        "Exit 2: \\((4, -13)\\)",
        "Exit 3: \\(3\\) and \\(-7\\)",
      ],
    },
  },
  {
    slug: "a2-solving-quadratics",
    unit: 1,
    number: 3,
    title: "Where Does It Land?",
    summary: "Solving quadratic equations by factoring, square roots and the quadratic formula; the discriminant",
    goals: [
      "I can solve a quadratic equation by factoring or by taking square roots.",
      "I can use the quadratic formula to solve any quadratic equation.",
      "I can use the discriminant to tell how many real solutions an equation has.",
    ],
    launch:
      "A stone is dropped from a bridge 100 feet above a river. Its height after \\(t\\) seconds is \\(h = 100 - 16t^2\\). When does it hit the water? How did you decide?",
    explore: [
      "Solve \\(x^2 - 5x - 14 = 0\\) by factoring. Check both solutions.",
      "Solve \\(2(x - 3)^2 = 50\\) by taking square roots. Why are there two answers?",
      "Solve \\(x^2 + 4x - 3 = 0\\) by completing the square. Your answer will not be a whole number.",
      "Use the quadratic formula \\(x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}\\) to solve \\(3x^2 - 5x - 2 = 0\\). Then solve it by factoring to check.",
      "Find \\(b^2 - 4ac\\) for \\(x^2 + 6x + 9 = 0\\), \\(x^2 + 6x + 10 = 0\\) and \\(x^2 + 6x + 8 = 0\\). Graph each related function. How does the value of \\(b^2 - 4ac\\) match the graph?",
    ],
    discuss: [
      "How do you decide which method to use on a given equation?",
      "Why does a negative number under the square root mean the graph never crosses the \\(x\\)-axis?",
      "Where does the quadratic formula come from? How is it related to completing the square?",
    ],
    keyIdeas: [
      "**Factoring:** if \\(AB = 0\\), then \\(A = 0\\) or \\(B = 0\\) (the zero product property).",
      "**Square roots:** if \\(u^2 = d\\) with \\(d > 0\\), then \\(u = \\pm\\sqrt{d}\\).",
      "**Quadratic formula:** the solutions of \\(ax^2 + bx + c = 0\\) are \\(x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}\\).",
      "The **discriminant** \\(b^2 - 4ac\\) tells the number of real solutions: positive means two, zero means one, negative means none.",
    ],
    exitCheck: [
      "Solve \\(x^2 = 49\\).",
      "Solve \\(x^2 + x - 12 = 0\\).",
      "How many real solutions does \\(2x^2 - 3x + 5 = 0\\) have? Explain.",
    ],
    teacher: {
      timing: ["Launch: 7 min", "Explore: 23 min", "Discuss and key ideas: 10 min", "Exit check: 5 min"],
      lookFors: [
        "In the launch, students who rule out the negative time. Ask what \\(t = -2.5\\) would mean.",
        "Students who choose a method on purpose instead of always using the formula.",
      ],
      misconceptions: [
        "Giving only the positive square root: \\(x^2 = 49\\), so \\(x = 7\\).",
        "Using the zero product property when the product is not zero: \\((x - 2)(x + 1) = 6\\), so \\(x = 2\\) or \\(x = -1\\).",
        "Sign errors with \\(-b\\) when \\(b\\) is negative.",
      ],
      answers: [
        "\\((x - 7)(x + 2) = 0\\), so \\(x = 7\\) or \\(x = -2\\).",
        "\\((x - 3)^2 = 25\\), \\(x - 3 = \\pm 5\\), so \\(x = 8\\) or \\(x = -2\\).",
        "\\((x + 2)^2 = 7\\), so \\(x = -2 \\pm \\sqrt{7}\\).",
        "\\(b^2 - 4ac = 49\\), \\(x = \\frac{5 \\pm 7}{6}\\), so \\(x = 2\\) or \\(x = -\\frac{1}{3}\\). Factored: \\((3x + 1)(x - 2) = 0\\).",
        "0 (one solution, graph touches the axis), \\(-4\\) (no real solutions, graph stays above), 4 (two solutions, graph crosses twice).",
        "Exit 1: \\(x = 7\\) or \\(x = -7\\)",
        "Exit 2: \\(x = 3\\) or \\(x = -4\\)",
        "Exit 3: None, because \\(b^2 - 4ac = 9 - 40 = -31 < 0\\).",
      ],
    },
  },
  {
    slug: "a2-complex-numbers",
    unit: 1,
    number: 4,
    title: "Beyond the Number Line",
    summary: "The imaginary unit, operations with complex numbers, and complex solutions of quadratics",
    goals: [
      "I can simplify square roots of negative numbers using \\(i\\).",
      "I can add, subtract and multiply complex numbers.",
      "I can find complex solutions of a quadratic equation.",
    ],
    launch:
      "Try to solve \\(x^2 + 1 = 0\\). Then graph \\(y = x^2 + 1\\). Why can't you find a real number that works? What kind of number would you need?",
    explore: [
      "Mathematicians define a number \\(i\\) with \\(i^2 = -1\\). Use this to find \\(i^3\\), \\(i^4\\), \\(i^5\\) and \\(i^6\\). What pattern do you see? Use it to find \\(i^{23}\\).",
      "Simplify \\(\\sqrt{-36}\\) and \\(\\sqrt{-12}\\).",
      "Find \\((3 + 2i) + (5 - 6i)\\) and \\((3 + 2i) - (5 - 6i)\\). How is this like combining like terms?",
      "Multiply \\((2 + 3i)(4 - i)\\) and \\((2 + 3i)(2 - 3i)\\). What is special about the second product?",
      "Use the quadratic formula to solve \\(x^2 - 4x + 13 = 0\\). Substitute one of your answers back in to check it.",
    ],
    discuss: [
      "How is multiplying complex numbers like multiplying binomials? Where is it different?",
      "Why does multiplying a complex number by its conjugate give a real number?",
      "Why do complex solutions of a quadratic with real coefficients always come in pairs?",
    ],
    keyIdeas: [
      "The **imaginary unit** \\(i\\) satisfies \\(i^2 = -1\\). For \\(d > 0\\), \\(\\sqrt{-d} = i\\sqrt{d}\\).",
      "A **complex number** has the form \\(a + bi\\), with real part \\(a\\) and imaginary part \\(b\\).",
      "Add or subtract complex numbers by combining real parts and imaginary parts. Multiply like binomials, then replace \\(i^2\\) with \\(-1\\).",
      "The **conjugate** of \\(a + bi\\) is \\(a - bi\\), and \\((a + bi)(a - bi) = a^2 + b^2\\).",
      "When the discriminant is negative, a quadratic equation has two complex solutions that are conjugates.",
    ],
    exitCheck: [
      "Simplify \\((5 - i) - (2 + 4i)\\).",
      "Multiply \\((1 + 2i)(3 - i)\\).",
      "Solve \\(x^2 + 25 = 0\\).",
    ],
    teacher: {
      timing: ["Launch: 7 min", "Explore: 23 min", "Discuss and key ideas: 10 min", "Exit check: 5 min"],
      lookFors: [
        "Students who use the cycle of four to find large powers of \\(i\\) by dividing the exponent by 4.",
        "Students who connect \\((2 + 3i)(2 - 3i)\\) to the difference of squares pattern.",
      ],
      misconceptions: [
        "Treating \\(i^2\\) as \\(1\\), or leaving \\(i^2\\) in the final answer.",
        "Distributing a subtraction to only the real part: \\((3 + 2i) - (5 - 6i) = -2 - 4i\\).",
        "Writing \\(\\sqrt{-12} = -2\\sqrt{3}\\).",
      ],
      answers: [
        "\\(i^3 = -i\\), \\(i^4 = 1\\), \\(i^5 = i\\), \\(i^6 = -1\\). The powers repeat every 4. \\(23 = 4 \\cdot 5 + 3\\), so \\(i^{23} = -i\\).",
        "\\(6i\\) and \\(2i\\sqrt{3}\\)",
        "\\(8 - 4i\\) and \\(-2 + 8i\\)",
        "\\(8 - 2i + 12i - 3i^2 = 11 + 10i\\); \\(4 - 9i^2 = 13\\), a real number.",
        "\\(x = \\frac{4 \\pm \\sqrt{-36}}{2} = 2 \\pm 3i\\).",
        "Exit 1: \\(3 - 5i\\)",
        "Exit 2: \\(5 + 5i\\)",
        "Exit 3: \\(x = 5i\\) or \\(x = -5i\\)",
      ],
    },
  },

  // ───────────────────────────── Unit 2 ─────────────────────────────
  {
    slug: "a2-polynomial-operations",
    unit: 2,
    number: 5,
    title: "Building Boxes",
    summary: "Adding, subtracting and multiplying polynomials; degree and end behavior",
    goals: [
      "I can add, subtract and multiply polynomials and write the result in standard form.",
      "I can name the degree and leading coefficient of a polynomial.",
      "I can describe the end behavior of a polynomial function from its degree and leading coefficient.",
    ],
    launch:
      "You cut a square of side \\(x\\) inches from each corner of a 10-inch by 16-inch sheet of cardboard and fold up the sides to make an open box. Sketch the box and label its length, width and height in terms of \\(x\\).",
    explore: [
      "Find the volume of the box when \\(x = 1\\), \\(x = 2\\) and \\(x = 3\\). Which is largest?",
      "Write the volume \\(V(x) = x(10 - 2x)(16 - 2x)\\) in standard form. What is its degree? Its leading coefficient?",
      "Add and subtract \\(3x^3 - 2x + 5\\) and \\(x^3 + 4x^2 - 7\\).",
      "Graph \\(y = x^3\\), \\(y = -x^3\\), \\(y = x^4\\) and \\(y = -2x^4\\). Describe what each graph does at the far left and far right.",
      "What values of \\(x\\) make sense for the box? Explain using the cardboard.",
    ],
    discuss: [
      "Why does \\(V(x)\\) have degree 3? Could you have known that before multiplying?",
      "What two facts about a polynomial decide its end behavior?",
      "Why can the formula \\(V(x)\\) give a value for \\(x = 7\\) even though no box exists?",
    ],
    keyIdeas: [
      "A **polynomial** is a sum of terms \\(ax^n\\) with whole-number exponents. In **standard form** the terms go from highest to lowest exponent.",
      "The **degree** is the highest exponent, and the **leading coefficient** is the coefficient of that term.",
      "Add or subtract polynomials by combining like terms. Multiply by distributing every term of one polynomial to every term of the other.",
      "**End behavior:** even degree means both ends point the same way (up if the leading coefficient is positive, down if negative). Odd degree means the ends point opposite ways (down on the left and up on the right if the leading coefficient is positive).",
    ],
    exitCheck: [
      "Give the degree and leading coefficient of \\(5x^2 - 3x^4 + x - 9\\).",
      "Multiply \\((x + 3)(x^2 - 2x + 4)\\).",
      "Describe the end behavior of \\(f(x) = -2x^3 + x\\).",
    ],
    teacher: {
      timing: ["Launch: 8 min", "Explore: 22 min", "Discuss and key ideas: 10 min", "Exit check: 5 min"],
      lookFors: [
        "Students who build a physical model or careful sketch before writing expressions.",
        "Students who predict the degree by counting how many factors contain \\(x\\).",
      ],
      misconceptions: [
        "Subtracting only the first term: \\((3x^3 - 2x + 5) - (x^3 + 4x^2 - 7) = 2x^3 + 4x^2 - 2x - 2\\).",
        "Reading the leading coefficient from the first written term instead of the highest-degree term.",
        "Adding exponents when adding like terms: \\(x^2 + x^2 = x^4\\).",
      ],
      answers: [
        "\\(V(1) = 112\\), \\(V(2) = 144\\), \\(V(3) = 120\\) cubic inches. \\(x = 2\\) is largest of these.",
        "\\(V(x) = 4x^3 - 52x^2 + 160x\\); degree 3, leading coefficient 4.",
        "Sum: \\(4x^3 + 4x^2 - 2x - 2\\). Difference: \\(2x^3 - 4x^2 - 2x + 12\\).",
        "\\(x^3\\): down left, up right. \\(-x^3\\): up left, down right. \\(x^4\\): up both. \\(-2x^4\\): down both.",
        "\\(0 < x < 5\\), since the 10-inch side must stay longer than \\(2x\\).",
        "Exit 1: degree 4, leading coefficient \\(-3\\).",
        "Exit 2: \\(x^3 + x^2 - 2x + 12\\)",
        "Exit 3: As \\(x \\to -\\infty\\), \\(f(x) \\to \\infty\\); as \\(x \\to \\infty\\), \\(f(x) \\to -\\infty\\).",
      ],
    },
  },
  {
    slug: "a2-polynomial-division",
    unit: 2,
    number: 6,
    title: "Sharing Evenly",
    summary: "Long and synthetic division, the remainder theorem and the factor theorem",
    goals: [
      "I can divide a polynomial by \\(x - c\\) using long division or synthetic division.",
      "I can use the remainder theorem to find a remainder without dividing.",
      "I can use the factor theorem to test for and find factors.",
    ],
    launch:
      "Divide \\(1573 \\div 11\\) by long division. Now notice: \\(1573 = 1 \\cdot 10^3 + 5 \\cdot 10^2 + 7 \\cdot 10 + 3\\) and \\(11 = 10 + 1\\). What polynomial division problem is hiding here?",
    explore: [
      "Use polynomial long division to divide \\(x^3 + 5x^2 + 7x + 3\\) by \\(x + 1\\). Compare your quotient with \\(1573 \\div 11\\).",
      "Divide \\(x^3 - 2x^2 - 5x + 8\\) by \\(x - 3\\) using long division, then using synthetic division. What is the remainder?",
      "Let \\(p(x) = x^3 - 2x^2 - 5x + 8\\). Find \\(p(3)\\). What do you notice?",
      "Show that \\(x - 2\\) is a factor of \\(x^3 - 7x + 6\\) without dividing. Then factor the polynomial completely.",
      "Find the value of \\(k\\) that makes \\(x + 2\\) a factor of \\(x^3 + kx^2 - 4\\).",
    ],
    discuss: [
      "Why does \\(p(c)\\) equal the remainder when you divide by \\(x - c\\)? Use \\(p(x) = (x - c)q(x) + r\\).",
      "What does a remainder of zero tell you about the graph of \\(p\\)?",
      "When is synthetic division faster than long division? When can't you use it?",
    ],
    keyIdeas: [
      "Dividing \\(p(x)\\) by \\(x - c\\) gives a quotient \\(q(x)\\) and a remainder \\(r\\) with \\(p(x) = (x - c)q(x) + r\\).",
      "**Synthetic division** is a shortcut for dividing by \\(x - c\\) that uses only the coefficients. Use 0 for any missing term.",
      "**Remainder theorem:** the remainder when \\(p(x)\\) is divided by \\(x - c\\) is \\(p(c)\\).",
      "**Factor theorem:** \\(x - c\\) is a factor of \\(p(x)\\) exactly when \\(p(c) = 0\\), which means \\(c\\) is a zero of \\(p\\).",
    ],
    exitCheck: [
      "Find the remainder when \\(x^3 + 2x - 5\\) is divided by \\(x - 2\\).",
      "Divide \\(x^2 + 7x + 10\\) by \\(x + 2\\).",
      "Is \\(x + 1\\) a factor of \\(x^3 + 1\\)? Explain.",
    ],
    teacher: {
      timing: ["Launch: 8 min", "Explore: 22 min", "Discuss and key ideas: 10 min", "Exit check: 5 min"],
      lookFors: [
        "Students who line up long division by place value and see the same structure with powers of \\(x\\).",
        "Students who notice \\(p(3)\\) matches the remainder and test it on another example.",
      ],
      misconceptions: [
        "Using \\(-3\\) in synthetic division when dividing by \\(x - 3\\).",
        "Leaving out a zero placeholder for a missing term, such as the \\(x^2\\) term in \\(x^3 - 7x + 6\\).",
        "Subtracting incorrectly in long division, especially with negative terms.",
      ],
      answers: [
        "\\(x^2 + 4x + 3\\), matching \\(143\\) when \\(x = 10\\).",
        "Quotient \\(x^2 + x - 2\\), remainder 2.",
        "\\(p(3) = 27 - 18 - 15 + 8 = 2\\), the same as the remainder.",
        "\\(p(2) = 8 - 14 + 6 = 0\\), so \\(x - 2\\) is a factor. \\(x^3 - 7x + 6 = (x - 2)(x^2 + 2x - 3) = (x - 2)(x + 3)(x - 1)\\).",
        "\\(p(-2) = -8 + 4k - 4 = 0\\), so \\(k = 3\\).",
        "Exit 1: \\(8 + 4 - 5 = 7\\)",
        "Exit 2: \\(x + 5\\)",
        "Exit 3: Yes, because \\((-1)^3 + 1 = 0\\).",
      ],
    },
  },
  {
    slug: "a2-polynomial-zeros",
    unit: 2,
    number: 7,
    title: "Bounce or Cross",
    summary: "Zeros and multiplicity, sketching polynomial graphs, and writing a polynomial from its zeros",
    goals: [
      "I can find the zeros of a polynomial in factored form and give their multiplicities.",
      "I can sketch a polynomial from its zeros, multiplicities and end behavior.",
      "I can write a polynomial with given zeros that passes through a given point.",
    ],
    launch:
      "Graph \\(y = (x - 1)(x + 2)(x - 3)\\) and \\(y = (x - 1)^2(x + 2)\\). Where does each graph meet the \\(x\\)-axis? How does each graph behave at \\(x = 1\\)?",
    explore: [
      "List the zeros of \\(f(x) = (x - 1)(x + 2)(x - 3)\\). Find \\(f(0)\\) and the end behavior, then sketch \\(f\\) without a calculator.",
      "In \\(g(x) = (x - 1)^2(x + 2)\\), the factor \\(x - 1\\) appears twice. How does the graph behave near \\(x = 1\\)? Why are the values on both sides of \\(x = 1\\) positive?",
      "Graph \\(y = (x + 1)^3\\) and \\(y = (x + 1)^4\\). Describe the shape of each graph at \\(x = -1\\).",
      "Write a cubic function with zeros \\(-3\\), \\(1\\) and \\(4\\) and leading coefficient 2.",
      "Find the polynomial of lowest degree with a zero of multiplicity 2 at \\(x = 2\\), a zero at \\(x = -1\\), and a \\(y\\)-intercept of 8.",
    ],
    discuss: [
      "How can you predict whether a graph crosses or touches the \\(x\\)-axis at a zero?",
      "How many turning points can a degree 3 polynomial have? A degree 4?",
      "Why does the \\(y\\)-intercept fix the leading coefficient in task 5?",
    ],
    keyIdeas: [
      "If \\((x - c)\\) is a factor of \\(p(x)\\), then \\(c\\) is a **zero** and \\((c, 0)\\) is an \\(x\\)-intercept.",
      "The **multiplicity** of a zero is the number of times its factor appears. At a zero of odd multiplicity the graph **crosses** the \\(x\\)-axis; at even multiplicity it **touches** and turns around.",
      "The degree of a polynomial is the sum of the multiplicities of its zeros (counting complex zeros). A degree \\(n\\) polynomial has at most \\(n - 1\\) turning points.",
      "To write a polynomial from its zeros, multiply the factors, then use one more point to find the leading coefficient \\(a\\).",
    ],
    exitCheck: [
      "Give the zeros and their multiplicities for \\(f(x) = (x + 4)^2(x - 5)\\).",
      "What is the degree of \\(x^2(x - 1)^3(x + 2)\\)?",
      "At which zero does the graph of \\(y = (x - 3)^2(x + 1)\\) touch the \\(x\\)-axis without crossing it?",
    ],
    teacher: {
      timing: ["Launch: 8 min", "Explore: 22 min", "Discuss and key ideas: 10 min", "Exit check: 5 min"],
      lookFors: [
        "Students who make a sign chart for each interval between zeros.",
        "Students who use the \\(y\\)-intercept as a check on their sketch.",
      ],
      misconceptions: [
        "Sign errors reading zeros: the factor \\((x + 4)\\) gives the zero \\(4\\).",
        "Counting the number of distinct factors as the degree, ignoring exponents.",
        "Forgetting the leading coefficient when writing a polynomial through a point.",
      ],
      answers: [
        "Zeros \\(1, -2, 3\\); \\(f(0) = 6\\); down on the left, up on the right.",
        "It touches the axis at \\(x = 1\\) and turns around, because \\((x - 1)^2\\) is never negative.",
        "\\((x + 1)^3\\) flattens and crosses at \\(-1\\). \\((x + 1)^4\\) flattens and touches at \\(-1\\).",
        "\\(f(x) = 2(x + 3)(x - 1)(x - 4)\\)",
        "\\(p(x) = a(x - 2)^2(x + 1)\\), \\(p(0) = 4a = 8\\), so \\(p(x) = 2(x - 2)^2(x + 1)\\).",
        "Exit 1: \\(-4\\) with multiplicity 2, \\(5\\) with multiplicity 1.",
        "Exit 2: 6",
        "Exit 3: \\(x = 3\\)",
      ],
    },
  },
  {
    slug: "a2-polynomial-equations",
    unit: 2,
    number: 8,
    title: "Cracking Cubics",
    summary: "Solving polynomial equations by factoring: GCF, grouping, quadratic form and sums and differences of cubes",
    goals: [
      "I can solve a polynomial equation by factoring out a common factor and by grouping.",
      "I can solve an equation in quadratic form by substitution.",
      "I can factor a sum or difference of cubes and find all solutions, real and complex.",
    ],
    launch:
      "Find every number that is equal to its own cube. How do you know you have found them all?",
    explore: [
      "Solve \\(x^3 = 4x\\). Why is it a mistake to start by dividing both sides by \\(x\\)?",
      "Factor \\(x^3 + 3x^2 - 4x - 12\\) by grouping the first two terms and the last two terms. Then solve \\(x^3 + 3x^2 - 4x - 12 = 0\\).",
      "Solve \\(x^4 - 13x^2 + 36 = 0\\) by letting \\(u = x^2\\).",
      "Multiply \\((x - 2)(x^2 + 2x + 4)\\). Use the result to find all three solutions of \\(x^3 = 8\\), including complex ones.",
      "A box has a square base with side \\(x\\) inches and a height of \\(x + 3\\) inches. Its volume is 54 cubic inches. Write and solve an equation to find \\(x\\).",
    ],
    discuss: [
      "Why does dividing both sides by \\(x\\) lose a solution?",
      "How did you know which terms to group together in task 2?",
      "A cubic equation has three solutions when you count complex ones. Why did the box problem have only one useful answer?",
    ],
    keyIdeas: [
      "To solve a polynomial equation, move everything to one side, factor completely, and set each factor equal to zero.",
      "**Factor by grouping:** \\(x^3 + 3x^2 - 4x - 12 = x^2(x + 3) - 4(x + 3) = (x^2 - 4)(x + 3)\\).",
      "An equation like \\(x^4 - 13x^2 + 36 = 0\\) is in **quadratic form**: substitute \\(u = x^2\\), solve for \\(u\\), then solve for \\(x\\).",
      "**Sum and difference of cubes:** \\(a^3 + b^3 = (a + b)(a^2 - ab + b^2)\\) and \\(a^3 - b^3 = (a - b)(a^2 + ab + b^2)\\).",
    ],
    exitCheck: [
      "Solve \\(2x^3 - 18x = 0\\).",
      "Factor \\(x^3 + 27\\).",
      "Solve \\(x^4 - 5x^2 + 4 = 0\\).",
    ],
    teacher: {
      timing: ["Launch: 7 min", "Explore: 23 min", "Discuss and key ideas: 10 min", "Exit check: 5 min"],
      lookFors: [
        "Students who find \\(0, 1, -1\\) in the launch by guessing; ask them to prove there are no others by factoring \\(x^3 - x\\).",
        "Students who check solutions by substituting into the original equation.",
      ],
      misconceptions: [
        "Dividing by \\(x\\) and losing the solution \\(x = 0\\).",
        "Stopping at \\(u = 4\\) and \\(u = 9\\) without solving for \\(x\\).",
        "Sign errors in the cube patterns, such as \\(x^3 + 27 = (x + 3)(x^2 + 3x + 9)\\).",
      ],
      answers: [
        "\\(x(x - 2)(x + 2) = 0\\), so \\(x = 0, 2, -2\\). Dividing by \\(x\\) loses \\(x = 0\\).",
        "\\((x^2 - 4)(x + 3) = (x - 2)(x + 2)(x + 3)\\), so \\(x = 2, -2, -3\\).",
        "\\((u - 4)(u - 9) = 0\\), so \\(x = \\pm 2\\) or \\(x = \\pm 3\\).",
        "\\(x^3 - 8\\). Solutions: \\(x = 2\\) and \\(x = -1 \\pm i\\sqrt{3}\\).",
        "\\(x^2(x + 3) = 54\\), so \\(x^3 + 3x^2 - 54 = (x - 3)(x^2 + 6x + 18) = 0\\). The only real solution is \\(x = 3\\) inches.",
        "Exit 1: \\(2x(x - 3)(x + 3) = 0\\), so \\(x = 0, 3, -3\\).",
        "Exit 2: \\((x + 3)(x^2 - 3x + 9)\\)",
        "Exit 3: \\(x = \\pm 1\\) or \\(x = \\pm 2\\)",
      ],
    },
  },
];
