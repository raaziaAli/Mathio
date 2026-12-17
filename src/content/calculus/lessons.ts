import type { Lesson } from "../types";

/**
 * Calculus (regular, non-AP), Units 1–2. Same arc as every MathIO lesson:
 * launch (a low-floor problem), explore (group work), discuss (pull out the idea),
 * key ideas (formalize together), exit check (individual).
 *
 * Lesson slugs start with "calc-" so they never collide with other courses.
 */
export const lessons: Lesson[] = [
  // ───────────────────────────── Unit 1 ─────────────────────────────
  {
    slug: "calc-rates-of-change",
    unit: 1,
    number: 1,
    title: "The Falling Phone",
    summary: "Average rate of change, secant lines, and estimating an instantaneous rate",
    goals: [
      "I can find the average rate of change of a function over an interval.",
      "I can explain the average rate of change as the slope of a secant line.",
      "I can estimate an instantaneous rate of change by shrinking the interval.",
    ],
    launch:
      "A phone slips out of a pocket at the top of an observation tower. After \\(t\\) seconds it has fallen \\(d(t) = 16t^2\\) feet. How far has it fallen after 1 second? After 2 seconds? Was it falling faster during the first second or during the second second? How do you know?",
    explore: [
      "Find the phone's average speed from \\(t = 1\\) to \\(t = 3\\) seconds.",
      "Find the average speed over \\([2, 3]\\), \\([2, 2.1]\\), \\([2, 2.01]\\) and \\([2, 2.001]\\). Record your results in a table.",
      "Now come at \\(t = 2\\) from the left: find the average speed over \\([1.9, 2]\\), \\([1.99, 2]\\) and \\([1.999, 2]\\).",
      "What single number are both lists closing in on? Explain what that number tells you about the phone.",
      "Use the same method to estimate how fast the phone is falling at exactly \\(t = 3\\) seconds.",
    ],
    discuss: [
      "Why can't you find the speed at exactly \\(t = 2\\) by using the interval \\([2, 2]\\)? What goes wrong in the formula?",
      "On a graph of \\(d(t)\\), what line does each average speed describe? What happens to that line as the interval shrinks?",
      "How confident are you in your answer to the \\(t = 2\\) question? What would make you more confident?",
    ],
    keyIdeas: [
      "The **average rate of change** of \\(f\\) on \\([a, b]\\) is \\(\\dfrac{f(b) - f(a)}{b - a}\\). It is the slope of the **secant line** through \\((a, f(a))\\) and \\((b, f(b))\\).",
      "The **instantaneous rate of change** at \\(x = a\\) is the value the average rates approach as the interval around \\(a\\) shrinks to zero width. It is the slope of the **tangent line** at \\(a\\).",
      "The idea of \"the value something approaches\" is called a **limit**. Limits are the foundation of all of calculus.",
      "Units matter: the rate of change of distance (feet) with respect to time (seconds) is measured in feet per second.",
    ],
    exitCheck: [
      "Find the average rate of change of \\(f(x) = x^2 + 3x\\) on \\([1, 4]\\).",
      "Use the interval \\([1, 1.01]\\) to estimate the instantaneous rate of change of \\(g(x) = x^3\\) at \\(x = 1\\).",
      "In one sentence, explain the difference between a secant line and a tangent line.",
    ],
    teacher: {
      timing: ["Launch: 7 min", "Explore: 22 min", "Discuss and key ideas: 12 min", "Exit check: 5 min"],
      lookFors: [
        "Students who notice the left and right tables trap the answer between them (63.984 and 64.016).",
        "Groups that sketch the secant lines on a graph of \\(d(t)\\) without being prompted.",
        "Clear units in every answer: feet per second, not just feet.",
      ],
      misconceptions: [
        "Computing \\(d(3)/3\\) (total distance over total time from 0) instead of using the interval \\([1, 3]\\).",
        "Subtracting in a different order in the numerator and denominator, which flips the sign.",
        "Believing the speed at \\(t = 2\\) is the average of the speeds over \\([0, 2]\\) and \\([2, 4]\\).",
      ],
      answers: [
        "\\(\\dfrac{144 - 16}{3 - 1} = 64\\) feet per second.",
        "\\([2,3]\\): 80, \\([2, 2.1]\\): 65.6, \\([2, 2.01]\\): 64.16, \\([2, 2.001]\\): 64.016 (all in ft/s).",
        "\\([1.9, 2]\\): 62.4, \\([1.99, 2]\\): 63.84, \\([1.999, 2]\\): 63.984 ft/s.",
        "64 ft/s: the phone's speed at the instant \\(t = 2\\).",
        "About 96 ft/s.",
        "Exit 1: \\(\\dfrac{28 - 4}{3} = 8\\)",
        "Exit 2: \\(\\dfrac{1.030301 - 1}{0.01} = 3.0301\\), so about 3.",
        "Exit 3: A secant line passes through two points of the graph and gives an average rate; a tangent line touches the graph at one point and gives the instantaneous rate there.",
      ],
    },
  },
  {
    slug: "calc-limits-numerically",
    unit: 1,
    number: 2,
    title: "Getting Closer",
    summary: "Limits from tables and graphs, one-sided limits, and when a limit does not exist",
    goals: [
      "I can estimate a limit from a table of values.",
      "I can find one-sided limits of a piecewise function.",
      "I can decide whether a limit exists and explain why.",
    ],
    launch:
      "A parking garage charges $4 for any part of the first hour and $3 for each additional hour or part of an hour. What do you pay for 59 minutes? For 61 minutes? For exactly 60 minutes? Sketch the cost as a function of time for the first 3 hours.",
    explore: [
      "Let \\(f(x) = \\dfrac{x^3 - 1}{x - 1}\\). Find \\(f(x)\\) for \\(x = 0.9, 0.99, 0.999\\) and for \\(x = 1.1, 1.01, 1.001\\). What is \\(f(1)\\)? What value is \\(f(x)\\) approaching as \\(x\\) gets close to 1?",
      "Let \\(h(x) = \\dfrac{\\sin x}{x}\\) with \\(x\\) in radians. Make a table for \\(x = \\pm 0.1\\) and \\(x = \\pm 0.01\\). What does \\(h(x)\\) approach as \\(x \\to 0\\)?",
      "Back to the garage: let \\(P(t)\\) be the cost for \\(t\\) hours. What does \\(P(t)\\) approach as \\(t\\) approaches 1 from the left? From the right? What is \\(P(1)\\)?",
      "Let \\(q(x) = x + 2\\) for \\(x < 3\\) and \\(q(x) = 8 - x\\) for \\(x \\ge 3\\). Find the value \\(q(x)\\) approaches as \\(x \\to 3\\) from each side. Then change the second piece to \\(10 - x\\) and answer again.",
    ],
    discuss: [
      "In the first task, \\(f(1)\\) does not exist, but you still found a value \\(f\\) approaches. How can both be true?",
      "What has to be true about the left side and the right side for a single limit to exist?",
      "Is there a time \\(t\\) where the parking cost has no limit? What does that look like on your graph?",
    ],
    keyIdeas: [
      "\\(\\lim_{x \\to a} f(x) = L\\) means \\(f(x)\\) gets as close to \\(L\\) as we like when \\(x\\) is close enough to \\(a\\) (but not equal to \\(a\\)).",
      "The limit does not depend on \\(f(a)\\). The function may be undefined at \\(a\\), or have a different value there.",
      "**One-sided limits:** \\(\\lim_{x \\to a^-} f(x)\\) uses \\(x\\) values less than \\(a\\); \\(\\lim_{x \\to a^+} f(x)\\) uses values greater than \\(a\\).",
      "\\(\\lim_{x \\to a} f(x)\\) exists exactly when both one-sided limits exist and are equal. If they differ, we say the limit **does not exist (DNE)**.",
      "A limit also fails to exist when \\(f(x)\\) grows without bound near \\(a\\), or oscillates without settling down.",
    ],
    exitCheck: [
      "A table shows \\(g(1.9) = 5.81\\), \\(g(1.99) = 5.98\\), \\(g(2.01) = 6.02\\), \\(g(2.1) = 6.21\\). Estimate \\(\\lim_{x \\to 2} g(x)\\).",
      "Let \\(k(x) = x^2\\) for \\(x < 1\\) and \\(k(x) = 2x + 1\\) for \\(x \\ge 1\\). Find \\(\\lim_{x \\to 1^-} k(x)\\), \\(\\lim_{x \\to 1^+} k(x)\\) and \\(\\lim_{x \\to 1} k(x)\\).",
    ],
    teacher: {
      timing: ["Launch: 8 min", "Explore: 22 min", "Discuss and key ideas: 12 min", "Exit check: 5 min"],
      lookFors: [
        "Students who make sure their calculator is in radian mode for the \\(\\sin x / x\\) table.",
        "Groups that describe the garage graph with open and closed circles at each hour.",
        "Students who keep \"the value at \\(a\\)\" and \"the value approached near \\(a\\)\" separate in their language.",
      ],
      misconceptions: [
        "Thinking a limit cannot exist where the function is undefined.",
        "Reporting \\(f(a)\\) as the limit without checking nearby values.",
        "Treating a jump as a limit equal to the average of the two sides.",
      ],
      answers: [
        "2.71, 2.9701, 2.997001 and 3.31, 3.0301, 3.003001. \\(f(1)\\) is undefined; the limit is 3.",
        "\\(h(\\pm 0.1) \\approx 0.99833\\), \\(h(\\pm 0.01) \\approx 0.99998\\). The limit is 1.",
        "From the left: $4. From the right: $7. \\(P(1) = 4\\). The two-sided limit does not exist.",
        "First version: both sides approach 5, so the limit is 5. Second version: left 5, right 7, so the limit does not exist.",
        "Exit 1: 6",
        "Exit 2: left 1, right 3, the limit does not exist.",
      ],
    },
  },
  {
    slug: "calc-limits-algebraically",
    unit: 1,
    number: 3,
    title: "Plugging the Hole",
    summary: "Evaluating limits by substitution, factoring, rationalizing and simplifying",
    goals: [
      "I can evaluate a limit by direct substitution when the function is continuous there.",
      "I can recognize \\(\\tfrac{0}{0}\\) as a signal to simplify, and simplify by factoring or rationalizing.",
      "I can tell when a limit does not exist because the function grows without bound.",
    ],
    launch:
      "Type \\(y = \\dfrac{x^2 - 9}{x - 3}\\) into a graphing tool. What does the graph look like? Ask the tool for the value at \\(x = 3\\). What happens? What should the value near \\(x = 3\\) be, and how could you know without a table?",
    explore: [
      "Factor the numerator of \\(\\dfrac{x^2 - 9}{x - 3}\\) and simplify. Use the simplified form to find \\(\\lim_{x \\to 3} \\dfrac{x^2 - 9}{x - 3}\\). Why is canceling allowed inside a limit?",
      "Find \\(\\lim_{x \\to -2} \\dfrac{x^2 + 5x + 6}{x + 2}\\) and \\(\\lim_{x \\to 4} \\dfrac{x^2 - x - 12}{x^2 - 16}\\).",
      "Substitution into \\(\\dfrac{\\sqrt{x} - 2}{x - 4}\\) at \\(x = 4\\) gives \\(\\tfrac{0}{0}\\). Multiply the top and bottom by \\(\\sqrt{x} + 2\\) and find the limit.",
      "Find \\(\\lim_{x \\to 2} \\dfrac{\\frac{1}{x} - \\frac{1}{2}}{x - 2}\\) by first combining the fractions in the numerator.",
      "Try substitution in \\(\\lim_{x \\to 1} \\dfrac{x + 4}{x - 1}\\). What do you get? Test \\(x = 0.99\\) and \\(x = 1.01\\). What is happening?",
    ],
    discuss: [
      "What does a result of \\(\\tfrac{0}{0}\\) tell you? What does a result like \\(\\tfrac{5}{0}\\) tell you?",
      "Every 0/0 limit today simplified by canceling a common factor. Why does that factor always show up?",
      "How is the graph of \\(\\dfrac{x^2 - 9}{x - 3}\\) different from the graph of \\(y = x + 3\\)?",
    ],
    keyIdeas: [
      "**Direct substitution:** if \\(f\\) is a polynomial, or a rational function whose denominator is not 0 at \\(a\\), then \\(\\lim_{x \\to a} f(x) = f(a)\\).",
      "**Limit laws:** the limit of a sum, difference, product, constant multiple or quotient (with a nonzero denominator) is the sum, difference, product, multiple or quotient of the limits.",
      "\\(\\tfrac{0}{0}\\) is **indeterminate**: it gives no answer yet. Simplify (factor and cancel, rationalize, or combine fractions) and substitute again.",
      "If substitution gives a nonzero number over 0, the function grows without bound near \\(a\\) and the limit does not exist. Check the sign on each side to see whether it heads to \\(\\infty\\) or \\(-\\infty\\).",
    ],
    exitCheck: [
      "Find \\(\\lim_{x \\to -5} \\dfrac{x^2 + 3x - 10}{x + 5}\\).",
      "Find \\(\\lim_{x \\to 9} \\dfrac{\\sqrt{x} - 3}{x - 9}\\).",
      "Does \\(\\lim_{x \\to 2} \\dfrac{x + 1}{x - 2}\\) exist? Explain.",
    ],
    teacher: {
      timing: ["Launch: 6 min", "Explore: 24 min", "Discuss and key ideas: 10 min", "Exit check: 5 min"],
      lookFors: [
        "Students who write \"lim\" on every line until the substitution step (good notation habits).",
        "Groups that check a 0/0 answer with a quick table.",
      ],
      misconceptions: [
        "Concluding a 0/0 limit is 0, 1 or does not exist.",
        "Dropping the limit notation and writing \\(\\frac{x^2 - 9}{x - 3} = 6\\).",
        "Canceling terms instead of factors, such as canceling the \\(x\\) in \\(\\frac{x + 4}{x - 1}\\).",
      ],
      answers: [
        "\\(\\frac{(x - 3)(x + 3)}{x - 3} = x + 3\\) for \\(x \\ne 3\\); the limit is 6. Canceling is allowed because the limit never uses \\(x = 3\\) itself.",
        "1 and \\(\\frac{7}{8}\\).",
        "\\(\\frac{1}{\\sqrt{x} + 2} \\to \\frac{1}{4}\\).",
        "\\(\\frac{2 - x}{2x(x - 2)} = -\\frac{1}{2x} \\to -\\frac{1}{4}\\).",
        "\\(\\frac{5}{0}\\): values are about \\(-499\\) and \\(501\\). The function grows without bound in opposite directions, so the limit does not exist.",
        "Exit 1: \\(-7\\)",
        "Exit 2: \\(\\frac{1}{6}\\)",
        "Exit 3: No. Substitution gives \\(\\frac{3}{0}\\); the values head to \\(-\\infty\\) from the left and \\(\\infty\\) from the right.",
      ],
    },
  },
  {
    slug: "calc-continuity",
    unit: 1,
    number: 4,
    title: "Unbroken Paths",
    summary: "Continuity, types of discontinuity, and the Intermediate Value Theorem",
    goals: [
      "I can use the three-part definition to decide whether a function is continuous at a point.",
      "I can classify a discontinuity as removable, jump or infinite.",
      "I can choose a constant that makes a piecewise function continuous.",
      "I can use the Intermediate Value Theorem to show a value is reached.",
    ],
    launch:
      "A hiker leaves a trailhead at 6:00 a.m. at an elevation of 1,200 m and reaches a summit at noon at 2,000 m. Must she have been at exactly 1,500 m at some moment? Must she have been at 2,100 m at some moment? Explain both answers.",
    explore: [
      "Sketch three different functions that are not continuous at \\(x = 2\\): one with a hole, one with a jump, and one with a vertical asymptote. For each, which of these fails: \\(f(2)\\) is defined, \\(\\lim_{x \\to 2} f(x)\\) exists, or the two are equal?",
      "Let \\(f(x) = kx + 1\\) for \\(x < 2\\) and \\(f(x) = x^2 - k\\) for \\(x \\ge 2\\). Find the value of \\(k\\) that makes \\(f\\) continuous at \\(x = 2\\). Check your answer with a graph.",
      "Classify each discontinuity: \\(\\dfrac{x^2 - 1}{x - 1}\\) at \\(x = 1\\); \\(\\dfrac{1}{(x + 3)^2}\\) at \\(x = -3\\); the parking garage cost at \\(t = 2\\) hours.",
      "Let \\(p(x) = x^3 + x - 5\\). Find \\(p(1)\\) and \\(p(2)\\). Explain why \\(p\\) must have a zero between 1 and 2. Then narrow the interval to a width of 0.25.",
    ],
    discuss: [
      "For the hiker, what assumption about her elevation makes the 1,500 m answer a sure thing?",
      "Why does the IVT guarantee a value but not tell you where it happens?",
      "Which kind of discontinuity can be \"fixed\" by redefining one point? Why can't the others?",
    ],
    keyIdeas: [
      "\\(f\\) is **continuous at** \\(x = a\\) when (1) \\(f(a)\\) is defined, (2) \\(\\lim_{x \\to a} f(x)\\) exists, and (3) \\(\\lim_{x \\to a} f(x) = f(a)\\).",
      "**Removable** discontinuity: the limit exists but \\(f(a)\\) is missing or different (a hole). **Jump**: the one-sided limits are different. **Infinite**: the function grows without bound (a vertical asymptote).",
      "Polynomials are continuous everywhere. Rational functions are continuous everywhere they are defined.",
      "**Intermediate Value Theorem:** if \\(f\\) is continuous on \\([a, b]\\) and \\(N\\) is between \\(f(a)\\) and \\(f(b)\\), then \\(f(c) = N\\) for at least one \\(c\\) in \\((a, b)\\).",
    ],
    exitCheck: [
      "Find \\(k\\) so that \\(g(x) = 3x - k\\) for \\(x < 1\\) and \\(g(x) = kx + 5\\) for \\(x \\ge 1\\) is continuous.",
      "Classify the discontinuity of \\(\\dfrac{x^2 - 4x}{x - 4}\\) at \\(x = 4\\).",
      "\\(f\\) is continuous, \\(f(0) = 3\\) and \\(f(5) = -2\\). Must \\(f(c) = 0\\) for some \\(c\\) in \\((0, 5)\\)? Explain.",
    ],
    teacher: {
      timing: ["Launch: 7 min", "Explore: 22 min", "Discuss and key ideas: 12 min", "Exit check: 5 min"],
      lookFors: [
        "Students who name the continuity assumption in the hiker problem: she cannot teleport.",
        "Groups that set the two one-sided limits equal (not the two formulas at an arbitrary \\(x\\)) to solve for \\(k\\).",
      ],
      misconceptions: [
        "Believing the IVT says the zero is at the midpoint, or that there is exactly one.",
        "Applying the IVT to a function that is not continuous on the interval.",
        "Calling every rational function discontinuity a vertical asymptote, even when a factor cancels.",
      ],
      answers: [
        "Hole: the limit exists but \\(f(2)\\) is undefined or different. Jump: the limit does not exist. Asymptote: the limit does not exist and \\(f(2)\\) is undefined.",
        "\\(2k + 1 = 4 - k\\), so \\(k = 1\\).",
        "Removable; infinite; jump.",
        "\\(p(1) = -3\\), \\(p(2) = 5\\). \\(p\\) is a continuous polynomial and 0 is between \\(-3\\) and 5, so the IVT gives a zero. \\(p(1.5) = -0.125 < 0\\) and \\(p(1.75) \\approx 2.11 > 0\\), so the zero is in \\((1.5, 1.75)\\).",
        "Exit 1: \\(3 - k = k + 5\\), so \\(k = -1\\).",
        "Exit 2: Removable (the function equals \\(x\\) except at 4; the limit is 4).",
        "Exit 3: Yes. \\(f\\) is continuous and 0 is between 3 and \\(-2\\), so by the IVT some \\(c\\) has \\(f(c) = 0\\).",
      ],
    },
  },

  // ───────────────────────────── Unit 2 ─────────────────────────────
  {
    slug: "calc-derivative-definition",
    unit: 2,
    number: 5,
    title: "Zoom In",
    summary: "The derivative as the limit of a difference quotient, and tangent lines",
    goals: [
      "I can use the limit definition to find the derivative of a function at a point.",
      "I can find a derivative function \\(f'(x)\\) from the definition for simple polynomials.",
      "I can write the equation of a tangent line.",
      "I can identify points where a function is not differentiable.",
    ],
    launch:
      "Graph \\(y = x^2\\) and zoom in on the point \\((1, 1)\\) again and again. Describe what the graph looks like after several zooms. Estimate the slope of what you see.",
    explore: [
      "For \\(f(x) = x^2\\), simplify \\(\\dfrac{f(1 + h) - f(1)}{h}\\). What does it approach as \\(h \\to 0\\)? Compare with your estimate from the launch.",
      "Repeat for a general point: simplify \\(\\dfrac{f(x + h) - f(x)}{h}\\) for \\(f(x) = x^2\\) and find the limit as \\(h \\to 0\\). Use the result to get the slope at \\(x = -3\\) and \\(x = 5\\).",
      "Use the definition to find the derivative of \\(g(x) = 3x^2 - x\\).",
      "Use the definition to find the slope of \\(r(x) = \\dfrac{1}{x}\\) at \\(x = 2\\).",
      "Write the equation of the line tangent to \\(y = x^2\\) at \\(x = 1\\). Graph it with the curve.",
      "Zoom in on \\(y = |x|\\) at the origin. What happens? Does the function have a slope at \\(x = 0\\)?",
    ],
    discuss: [
      "How is the difference quotient related to the average speeds from the falling phone lesson?",
      "Why do we have to simplify before letting \\(h \\to 0\\)?",
      "What do the corner of \\(|x|\\) and a hole in a graph have in common, from the point of view of slope?",
    ],
    keyIdeas: [
      "The **derivative of \\(f\\) at \\(a\\)** is \\(f'(a) = \\lim_{h \\to 0} \\dfrac{f(a + h) - f(a)}{h}\\), when this limit exists. It is the slope of the tangent line and the instantaneous rate of change at \\(a\\).",
      "The **derivative function** \\(f'(x) = \\lim_{h \\to 0} \\dfrac{f(x + h) - f(x)}{h}\\) gives the slope at every \\(x\\). It is also written \\(\\dfrac{dy}{dx}\\).",
      "The **tangent line** at \\(x = a\\) is \\(y = f(a) + f'(a)(x - a)\\).",
      "A function is **not differentiable** at corners, cusps, vertical tangent lines and discontinuities. Differentiable implies continuous, but continuous does not imply differentiable.",
    ],
    exitCheck: [
      "Use the definition to find \\(f'(2)\\) for \\(f(x) = x^2 + 4x\\).",
      "If \\(f(3) = 7\\) and \\(f'(3) = -2\\), write the equation of the tangent line at \\(x = 3\\).",
      "Give an example of a function that is continuous but not differentiable at \\(x = 1\\).",
    ],
    teacher: {
      timing: ["Launch: 6 min", "Explore: 25 min", "Discuss and key ideas: 10 min", "Exit check: 5 min"],
      lookFors: [
        "Careful expansion of \\((x + h)^2\\) as \\(x^2 + 2xh + h^2\\).",
        "Students who connect the zoom picture (a line) with the tangent line equation.",
      ],
      misconceptions: [
        "Writing \\(f(x + h) = f(x) + h\\), or \\(f(x + h) = f(x) + f(h)\\).",
        "Substituting \\(h = 0\\) before canceling and getting \\(\\tfrac{0}{0}\\).",
        "Using \\(f'(a)\\) as the y-intercept of the tangent line.",
      ],
      answers: [
        "\\(\\frac{2h + h^2}{h} = 2 + h \\to 2\\).",
        "\\(\\frac{2xh + h^2}{h} = 2x + h \\to 2x\\). Slopes: \\(-6\\) and 10.",
        "\\(g'(x) = 6x - 1\\).",
        "\\(\\frac{\\frac{1}{2 + h} - \\frac{1}{2}}{h} = \\frac{-1}{2(2 + h)} \\to -\\frac{1}{4}\\).",
        "\\(y = 2x - 1\\).",
        "The corner never straightens out: slope \\(-1\\) on the left, 1 on the right. There is no derivative at 0.",
        "Exit 1: \\(\\frac{(2 + h)^2 + 4(2 + h) - 12}{h} = 8 + h \\to 8\\).",
        "Exit 2: \\(y = 7 - 2(x - 3)\\), or \\(y = -2x + 13\\).",
        "Exit 3: For example \\(y = |x - 1|\\).",
      ],
    },
  },
  {
    slug: "calc-power-rule",
    unit: 2,
    number: 6,
    title: "Shortcut Hunting",
    summary: "The power rule, constant multiple rule, and sum and difference rules",
    goals: [
      "I can use the power rule for any real exponent.",
      "I can differentiate sums, differences and constant multiples.",
      "I can rewrite radicals and fractions as powers before differentiating.",
    ],
    launch:
      "So far: the derivative of \\(x^2\\) is \\(2x\\) and the derivative of \\(x\\) is \\(1\\). Use the definition to find the derivative of \\(x^3\\) (expand \\((x + h)^3\\) first). Then predict the derivative of \\(x^4\\) and of \\(x^{10}\\).",
    explore: [
      "Test your prediction for \\(x^4\\): expand \\((x + h)^4\\) and use the definition. Was the pattern right?",
      "Last lesson you found the slope of \\(\\frac{1}{x}\\) at \\(x = 2\\) was \\(-\\frac{1}{4}\\). Write \\(\\frac{1}{x}\\) as a power of \\(x\\). Does your pattern predict \\(-\\frac{1}{4}\\)?",
      "Use the pattern to predict the derivative of \\(\\sqrt{x}\\). Check it by finding the slope of \\(\\sqrt{x}\\) between \\(x = 4\\) and \\(x = 4.001\\).",
      "Compare the derivatives of \\(x^2\\), \\(5x^2\\) and \\(x^2 + 7\\). What do the 5 and the 7 do? Explain each with a graph.",
      "Find the derivative of \\(f(x) = \\dfrac{x^3 + 4x}{x}\\) without using the definition. (Hint: simplify first.)",
    ],
    discuss: [
      "Why does adding a constant to a function not change its derivative?",
      "Why do we need to rewrite \\(\\frac{3}{x^2}\\) and \\(\\sqrt[3]{x}\\) before using the power rule?",
      "Is the derivative of a product the product of the derivatives? Test with \\(x \\cdot x\\).",
    ],
    keyIdeas: [
      "**Power rule:** \\(\\dfrac{d}{dx} x^n = n x^{n - 1}\\) for every real number \\(n\\).",
      "**Constant rule:** \\(\\dfrac{d}{dx} c = 0\\). **Constant multiple rule:** \\(\\dfrac{d}{dx} [c f(x)] = c f'(x)\\).",
      "**Sum and difference rules:** \\(\\dfrac{d}{dx}[f(x) \\pm g(x)] = f'(x) \\pm g'(x)\\).",
      "Rewrite first: \\(\\sqrt{x} = x^{1/2}\\), \\(\\sqrt[3]{x^2} = x^{2/3}\\), \\(\\dfrac{3}{x^2} = 3x^{-2}\\). Split a fraction with a single-term denominator into separate terms.",
    ],
    exitCheck: [
      "Find \\(\\dfrac{dy}{dx}\\) for \\(y = 4x^5 - 3x^2 + 8x - 11\\).",
      "Find \\(f'(x)\\) for \\(f(x) = \\dfrac{6}{x^3} + 2\\sqrt{x}\\).",
      "Find the slope of \\(y = x^3 - 6x\\) at \\(x = -2\\).",
    ],
    teacher: {
      timing: ["Launch: 10 min", "Explore: 20 min", "Discuss and key ideas: 10 min", "Exit check: 5 min"],
      lookFors: [
        "Students who use the binomial pattern (Pascal's triangle) to expand \\((x + h)^4\\).",
        "Students who rewrite every term as a power before differentiating.",
      ],
      misconceptions: [
        "Differentiating \\(x^{-2}\\) as \\(-2x^{-1}\\) (adding 1 to a negative exponent instead of subtracting).",
        "Treating \\(\\frac{3}{x^2}\\) as \\(\\frac{3}{2x}\\).",
        "Keeping constants: the derivative of \\(x^2 + 7\\) as \\(2x + 7\\).",
      ],
      answers: [
        "\\(\\frac{4x^3h + 6x^2h^2 + 4xh^3 + h^4}{h} \\to 4x^3\\). Yes.",
        "\\(x^{-1}\\) has derivative \\(-x^{-2}\\); at \\(x = 2\\) that is \\(-\\frac{1}{4}\\). Yes.",
        "\\(\\frac{1}{2\\sqrt{x}}\\), which is \\(0.25\\) at \\(x = 4\\); the secant slope is about \\(0.24998\\).",
        "\\(2x\\), \\(10x\\), \\(2x\\). Multiplying by 5 stretches every slope by 5; adding 7 shifts the graph up without changing any slope.",
        "\\(f(x) = x^2 + 4\\) (for \\(x \\ne 0\\)), so \\(f'(x) = 2x\\).",
        "Exit 1: \\(20x^4 - 6x + 8\\)",
        "Exit 2: \\(-\\frac{18}{x^4} + \\frac{1}{\\sqrt{x}}\\)",
        "Exit 3: \\(3(4) - 6 = 6\\)",
      ],
    },
  },
  {
    slug: "calc-product-quotient",
    unit: 2,
    number: 7,
    title: "Growing Rectangles",
    summary: "The product rule and the quotient rule",
    goals: [
      "I can explain why the derivative of a product is not the product of the derivatives.",
      "I can use the product rule and the quotient rule.",
      "I can decide when to simplify first and when to use a rule.",
    ],
    launch:
      "Let \\(f(x) = x^2\\) and \\(g(x) = x^3\\). Find \\(f'(x) \\cdot g'(x)\\). Then find the derivative of \\(f(x) \\cdot g(x) = x^5\\). Are they equal? What does that tell you?",
    explore: [
      "A rectangle has length \\(L\\) and width \\(W\\), both growing over time. In a short time, \\(L\\) grows by \\(\\Delta L\\) and \\(W\\) grows by \\(\\Delta W\\). Draw the new rectangle and shade the extra area. Write \\(\\Delta A\\) as the sum of three pieces.",
      "Which piece becomes negligible when \\(\\Delta L\\) and \\(\\Delta W\\) are tiny? Use your answer to guess a rule for \\((LW)'\\).",
      "Test your rule on \\(x^2 \\cdot x^3\\). Then use it to differentiate \\((2x + 1)(x^2 - 3)\\), and check by expanding first.",
      "A quotient \\(Q = \\frac{f}{g}\\) means \\(f = Q \\cdot g\\). Use the product rule on \\(f = Q g\\) and solve for \\(Q'\\).",
      "Use your quotient rule to find the derivative of \\(\\dfrac{x}{x + 1}\\) and the slope at \\(x = 1\\).",
    ],
    discuss: [
      "How does the rectangle picture show where each term of the product rule comes from?",
      "In the quotient rule, why does the order of the subtraction in the numerator matter?",
      "When is it faster to expand or simplify than to use the product or quotient rule?",
    ],
    keyIdeas: [
      "**Product rule:** \\(\\dfrac{d}{dx}[f(x) g(x)] = f'(x) g(x) + f(x) g'(x)\\).",
      "**Quotient rule:** \\(\\dfrac{d}{dx}\\left[\\dfrac{f(x)}{g(x)}\\right] = \\dfrac{g(x) f'(x) - f(x) g'(x)}{[g(x)]^2}\\), where \\(g(x) \\ne 0\\).",
      "The derivative of a product is **not** the product of the derivatives, and the derivative of a quotient is **not** the quotient of the derivatives.",
      "When values are given in a table, the rules still work: \\((fg)'(a) = f'(a) g(a) + f(a) g'(a)\\).",
    ],
    exitCheck: [
      "Find the derivative of \\(y = (x^2 + 1)(3x - 4)\\).",
      "Find the derivative of \\(y = \\dfrac{2x - 1}{x + 3}\\).",
      "If \\(f(2) = 3\\), \\(f'(2) = -1\\), \\(g(2) = 4\\) and \\(g'(2) = 5\\), find \\((fg)'(2)\\).",
    ],
    teacher: {
      timing: ["Launch: 6 min", "Explore: 24 min", "Discuss and key ideas: 10 min", "Exit check: 5 min"],
      lookFors: [
        "Rectangle sketches with three clearly labeled strips: \\(L \\Delta W\\), \\(W \\Delta L\\) and the corner \\(\\Delta L \\Delta W\\).",
        "Students who check product rule answers by expanding.",
      ],
      misconceptions: [
        "\\((fg)' = f'g'\\) or \\(\\left(\\frac{f}{g}\\right)' = \\frac{f'}{g'}\\).",
        "Reversing the numerator of the quotient rule (\\(f g' - g f'\\)).",
        "Forgetting to square the denominator.",
      ],
      answers: [
        "\\(\\Delta A = L \\Delta W + W \\Delta L + \\Delta L \\Delta W\\).",
        "The corner \\(\\Delta L \\Delta W\\). Rule: \\((LW)' = L'W + LW'\\).",
        "\\(2x \\cdot x^3 + x^2 \\cdot 3x^2 = 5x^4\\). \\(2(x^2 - 3) + (2x + 1)(2x) = 6x^2 + 2x - 6\\).",
        "\\(f' = Q'g + Qg'\\), so \\(Q' = \\frac{f' - Qg'}{g} = \\frac{gf' - fg'}{g^2}\\).",
        "\\(\\frac{(x + 1) - x}{(x + 1)^2} = \\frac{1}{(x + 1)^2}\\); slope \\(\\frac{1}{4}\\) at \\(x = 1\\).",
        "Exit 1: \\(2x(3x - 4) + 3(x^2 + 1) = 9x^2 - 8x + 3\\)",
        "Exit 2: \\(\\frac{2(x + 3) - (2x - 1)}{(x + 3)^2} = \\frac{7}{(x + 3)^2}\\)",
        "Exit 3: \\((-1)(4) + 3(5) = 11\\)",
      ],
    },
  },
  {
    slug: "calc-tangents-motion",
    unit: 2,
    number: 8,
    title: "Launch Day",
    summary: "Tangent lines, linear approximation, and position, velocity and acceleration",
    goals: [
      "I can find velocity and acceleration from a position function.",
      "I can interpret the sign of velocity and decide when an object is speeding up or slowing down.",
      "I can write a tangent line and use it to approximate a function value.",
    ],
    launch:
      "A model rocket is launched from a 4-foot platform. Its height after \\(t\\) seconds is \\(h(t) = -16t^2 + 96t + 4\\) feet. Without calculus, when do you think it reaches its highest point? How high is that?",
    explore: [
      "Find \\(h'(t)\\). What does \\(h'(t)\\) measure, and what are its units? Find \\(h'(1)\\) and \\(h'(5)\\) and explain what the signs mean.",
      "At the highest point, what is the rocket's velocity? Use that to find when the rocket is highest and how high it gets.",
      "Find \\(h''(t)\\), the derivative of velocity. What does it measure? Why is it constant here?",
      "Write the equation of the line tangent to \\(h\\) at \\(t = 1\\). Use it to estimate \\(h(1.1)\\), then compare with the actual value.",
      "Is the rocket speeding up or slowing down at \\(t = 2\\)? At \\(t = 4\\)? Compare the signs of velocity and acceleration in each case.",
    ],
    discuss: [
      "What is the difference between velocity and speed? Between speed and acceleration?",
      "Why is the tangent line estimate so close at \\(t = 1.1\\)? Would it be as close at \\(t = 3\\)?",
      "How can you tell from the signs of \\(v\\) and \\(a\\) whether an object is speeding up?",
    ],
    keyIdeas: [
      "If \\(s(t)\\) is position, then **velocity** is \\(v(t) = s'(t)\\) and **acceleration** is \\(a(t) = v'(t) = s''(t)\\).",
      "\\(v > 0\\): moving in the positive direction. \\(v < 0\\): moving in the negative direction. \\(v = 0\\): momentarily stopped. **Speed** is \\(|v(t)|\\).",
      "An object **speeds up** when \\(v\\) and \\(a\\) have the same sign and **slows down** when they have opposite signs.",
      "**Linear approximation:** near \\(x = a\\), \\(f(x) \\approx f(a) + f'(a)(x - a)\\). The tangent line is a good stand-in for the curve close to the point of tangency.",
    ],
    exitCheck: [
      "A particle moves with position \\(s(t) = t^3 - 6t^2 + 9t\\). Find its velocity and acceleration at \\(t = 2\\). Is it speeding up or slowing down?",
      "Use a tangent line at \\(x = 9\\) to approximate \\(\\sqrt{9.2}\\).",
    ],
    teacher: {
      timing: ["Launch: 6 min", "Explore: 24 min", "Discuss and key ideas: 10 min", "Exit check: 5 min"],
      lookFors: [
        "Units on every rate: ft/s for velocity, ft/s² for acceleration.",
        "Students who justify \"speeding up\" with both signs, not only acceleration.",
      ],
      misconceptions: [
        "Thinking negative acceleration always means slowing down.",
        "Reporting the time of the maximum height (3 s) as the maximum height.",
        "Using \\(f'(a)\\) instead of \\(f(a)\\) as the starting value in a linear approximation.",
      ],
      answers: [
        "\\(h'(t) = -32t + 96\\) ft/s, the velocity. \\(h'(1) = 64\\): rising. \\(h'(5) = -64\\): falling.",
        "Velocity is 0: \\(t = 3\\) s, \\(h(3) = 148\\) ft.",
        "\\(h''(t) = -32\\) ft/s², acceleration due to gravity.",
        "\\(y = 84 + 64(t - 1)\\); estimate \\(90.4\\), actual \\(90.24\\).",
        "\\(t = 2\\): \\(v = 32\\), \\(a = -32\\), slowing down. \\(t = 4\\): \\(v = -32\\), \\(a = -32\\), speeding up.",
        "Exit 1: \\(v(2) = 3(4) - 24 + 9 = -3\\), \\(a(2) = 6(2) - 12 = 0\\). Neither: at that instant the speed is not changing.",
        "Exit 2: \\(3 + \\frac{1}{6}(0.2) \\approx 3.0333\\)",
      ],
    },
  },
];
