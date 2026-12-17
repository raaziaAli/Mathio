import type { Lesson } from "../types";

/**
 * AP Calculus AB, Units 1–2, aligned to the AP Calculus AB and BC course framework
 * (Unit 1: Limits and Continuity; Unit 2: Differentiation: Definition and Fundamental Properties).
 * Every topic in these two units is shared by AB and BC.
 *
 * Every lesson follows the same arc as the rest of MathIO:
 * launch (a low-floor problem), explore (group work), discuss (pull out the idea),
 * key ideas (formalize together), exit check (individual).
 *
 * Lesson slugs are prefixed with "apc-" so they never collide with other courses' lessons.
 */
export const lessons: Lesson[] = [
  // ───────────────────────────── Unit 1: Limits and Continuity ─────────────────────────────
  {
    slug: "apc-limits-intro",
    unit: 1,
    number: 1,
    title: "Getting Close",
    summary: "Estimating limits from tables and graphs, and one-sided limits",
    goals: [
      "I can estimate a limit from a table of values or a graph.",
      "I can find one-sided limits and decide whether a two-sided limit exists.",
      "I can explain why a limit depends on values near \\(a\\), not at \\(a\\).",
    ],
    launch:
      "A parking garage charges $4 for the first hour (or any part of it) and $3 for each additional hour or part of an hour. What does it cost to park for 59 minutes? For exactly 60 minutes? For 61 minutes? What happens to the cost right around the one-hour mark?",
    explore: [
      "Sketch a graph of the garage cost \\(C(t)\\) for \\(0 < t \\le 4\\) hours. Use an open circle or a closed dot at each jump.",
      "As \\(t\\) gets close to 1 from the left, what value does \\(C(t)\\) approach? From the right? Is there one number that \\(C(t)\\) approaches as \\(t\\) approaches 1?",
      "Let \\(h(x) = \\frac{x^2 + x - 6}{x - 2}\\). Complete a table of \\(h(x)\\) for \\(x = 1.9, 1.99, 1.999, 2.001, 2.01, 2.1\\). What value is \\(h(x)\\) approaching? What is \\(h(2)\\)?",
      "Sketch the graph of a function \\(f\\) with \\(f(3) = 1\\) but \\(\\lim_{x \\to 3} f(x) = 4\\).",
      "Decide, with an example for each: (a) Can \\(\\lim_{x \\to a} f(x)\\) exist when \\(f(a)\\) is undefined? (b) Can it exist when the two one-sided limits are different?",
    ],
    discuss: [
      "The garage charges exactly $4 at 60 minutes. Why doesn't that settle what the cost approaches near 60 minutes?",
      "Your table never used \\(x = 2\\). How can you be confident about the limit at 2 anyway?",
      "What has to be true about the left and right behavior for a limit to exist?",
    ],
    keyIdeas: [
      "\\(\\lim_{x \\to a} f(x) = L\\) means \\(f(x)\\) can be made as close to \\(L\\) as we like by taking \\(x\\) close enough to \\(a\\) (but not equal to \\(a\\)).",
      "The value \\(f(a)\\) does not affect the limit. It may be different from the limit, or not exist at all.",
      "**One-sided limits**: \\(\\lim_{x \\to a^-} f(x)\\) uses \\(x\\)-values to the left of \\(a\\); \\(\\lim_{x \\to a^+} f(x)\\) uses values to the right.",
      "The two-sided limit exists exactly when both one-sided limits exist and are equal.",
      "Tables and graphs give strong evidence for a limit, but they are estimates. Algebra (next lesson) confirms them.",
    ],
    exitCheck: [
      "Let \\(f(x) = \\frac{x^2 - 9}{x + 3}\\). Use \\(x = -3.1, -3.01, -2.99, -2.9\\) to estimate \\(\\lim_{x \\to -3} f(x)\\).",
      "Let \\(g(x) = x^2\\) for \\(x < 1\\) and \\(g(x) = 3x - 1\\) for \\(x \\ge 1\\). Find \\(\\lim_{x \\to 1^-} g(x)\\), \\(\\lim_{x \\to 1^+} g(x)\\) and \\(\\lim_{x \\to 1} g(x)\\).",
      "True or false: if \\(f(4) = 7\\), then \\(\\lim_{x \\to 4} f(x) = 7\\). Explain.",
    ],
    teacher: {
      timing: ["Launch: 7 min", "Explore: 25 min", "Discuss and key ideas: 12 min", "Exit check: 6 min"],
      lookFors: [
        "Students who argue about 60 minutes exactly. Use it to separate \"the value at\" from \"the values near\".",
        "Groups that notice the table for \\(h\\) is symmetric around 5 and connect it to the factored form \\(x + 3\\).",
        "Creative graphs for explore 4: a hole at \\((3, 4)\\) with a separate dot at \\((3, 1)\\).",
      ],
      misconceptions: [
        "Believing the limit is \"the value at the point\" so \\(\\lim_{x \\to 1} C(t) = 4\\).",
        "Thinking a limit cannot exist where the function is undefined.",
        "Reading \\(x \\to a^-\\) as \"approaching a negative number\".",
      ],
      answers: [
        "Steps: $4 on \\((0, 1]\\), $7 on \\((1, 2]\\), $10 on \\((2, 3]\\), $13 on \\((3, 4]\\), with a closed dot at the right end of each step.",
        "Left: 4. Right: 7. No single number, so \\(\\lim_{t \\to 1} C(t)\\) does not exist.",
        "4.9, 4.99, 4.999, 5.001, 5.01, 5.1. \\(h(x)\\) approaches 5; \\(h(2)\\) is undefined.",
        "For example, the line \\(y = x + 1\\) with an open circle at \\((3, 4)\\) and a filled dot at \\((3, 1)\\).",
        "(a) Yes, for example \\(h\\) at \\(x = 2\\). (b) No; the garage cost at \\(t = 1\\) shows why.",
        "Exit 1: values \\(-6.1, -6.01, -5.99, -5.9\\); the limit is \\(-6\\).",
        "Exit 2: left 1, right 2, two-sided limit does not exist.",
        "Exit 3: False. The limit depends on values near 4; a graph with a hole at \\((4, 2)\\) and a dot at \\((4, 7)\\) is a counterexample.",
      ],
    },
  },
  {
    slug: "apc-limit-algebra",
    unit: 1,
    number: 2,
    title: "Fill the Hole",
    summary: "Limit laws, direct substitution, factoring, rationalizing and the squeeze theorem",
    goals: [
      "I can use limit properties and direct substitution to evaluate limits.",
      "I can rewrite a \\(\\frac{0}{0}\\) form by factoring or rationalizing to find a limit.",
      "I can use \\(\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1\\) and the squeeze theorem.",
    ],
    launch:
      "Evaluate \\(\\frac{x^2 - 16}{x - 4}\\) at \\(x = 4\\). Your calculator says error. Evaluate it at \\(x = 3.99\\) and \\(x = 4.01\\) instead. Then simplify the fraction. What does the simplified form tell you about what happens near \\(x = 4\\)?",
    explore: [
      "Suppose \\(\\lim_{x \\to 1} f(x) = 3\\) and \\(\\lim_{x \\to 1} g(x) = -2\\). Find the limit as \\(x \\to 1\\) of \\(2f(x) - g(x)\\), \\(f(x)g(x)\\), \\(\\frac{f(x)}{g(x)}\\) and \\([f(x)]^2\\).",
      "Find \\(\\lim_{x \\to 2} (x^3 - 4x + 1)\\). Why is substituting allowed here?",
      "Find \\(\\lim_{x \\to -3} \\frac{x^2 + 5x + 6}{x + 3}\\).",
      "Find \\(\\lim_{x \\to 0} \\frac{\\sqrt{x + 9} - 3}{x}\\). Hint: multiply by \\(\\frac{\\sqrt{x+9}+3}{\\sqrt{x+9}+3}\\).",
      "Given \\(-x^2 \\le x^2 \\cos\\left(\\frac{1}{x}\\right) \\le x^2\\) for \\(x \\ne 0\\), find \\(\\lim_{x \\to 0} x^2 \\cos\\left(\\frac{1}{x}\\right)\\). Sketch the three graphs to see why.",
      "Use \\(\\lim_{\\theta \\to 0} \\frac{\\sin \\theta}{\\theta} = 1\\) to find \\(\\lim_{x \\to 0} \\frac{\\sin(5x)}{x}\\).",
    ],
    discuss: [
      "Why do we call \\(\\frac{0}{0}\\) indeterminate instead of saying the limit does not exist?",
      "Canceling \\(x - 4\\) changes the function at \\(x = 4\\). Why doesn't it change the limit?",
      "What happens if substitution gives a nonzero number over 0, like \\(\\frac{5}{0}\\)?",
    ],
    keyIdeas: [
      "**Limit laws**: the limit of a sum, difference, constant multiple, product or quotient (denominator limit not 0) is that combination of the limits.",
      "**Direct substitution** works for polynomials, and for rational, root, trig, exponential and log functions at points in their domain.",
      "If substitution gives \\(\\frac{0}{0}\\), rewrite: factor and cancel, rationalize, combine fractions, or use an identity. Then substitute.",
      "If substitution gives \\(\\frac{k}{0}\\) with \\(k \\ne 0\\), the function grows without bound near \\(a\\): check the sign on each side.",
      "\\(\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1\\) and \\(\\lim_{x \\to 0} \\frac{1 - \\cos x}{x} = 0\\).",
      "**Squeeze theorem**: if \\(g(x) \\le f(x) \\le h(x)\\) near \\(a\\) and \\(g\\) and \\(h\\) both approach \\(L\\), then \\(f\\) approaches \\(L\\) too.",
    ],
    exitCheck: [
      "Find \\(\\lim_{x \\to 5} \\frac{x^2 - 25}{x - 5}\\).",
      "Find \\(\\lim_{x \\to 0} \\frac{\\sqrt{x + 4} - 2}{x}\\).",
      "Find \\(\\lim_{x \\to 0} \\frac{\\sin(3x)}{2x}\\).",
    ],
    teacher: {
      timing: ["Launch: 6 min", "Explore: 26 min", "Discuss and key ideas: 12 min", "Exit check: 6 min"],
      lookFors: [
        "Students who check their algebraic answer against a quick table, connecting this lesson to the last one.",
        "Students who rewrite \\(\\frac{\\sin 5x}{x}\\) as \\(5 \\cdot \\frac{\\sin 5x}{5x}\\) and can say why the 5 is needed.",
      ],
      misconceptions: [
        "Writing \\(\\frac{0}{0} = 0\\) or \\(\\frac{0}{0} = 1\\), or concluding the limit does not exist.",
        "Dropping the limit notation partway through, then substituting before simplifying.",
        "Canceling terms instead of factors: \\(\\frac{x^2 + 5x + 6}{x + 3} = x^2 + 5x + 2\\).",
        "\\(\\lim_{x \\to 0} \\frac{\\sin 5x}{x} = 1\\) because \"sin x over x is 1\".",
      ],
      answers: [
        "8, \\(-6\\), \\(-\\frac{3}{2}\\), 9.",
        "1. Polynomials are continuous everywhere, so the limit equals the value.",
        "\\(\\frac{(x+2)(x+3)}{x+3} = x + 2\\), so the limit is \\(-1\\).",
        "\\(\\frac{x}{x(\\sqrt{x+9}+3)} = \\frac{1}{\\sqrt{x+9}+3} \\to \\frac{1}{6}\\).",
        "0, because both \\(-x^2\\) and \\(x^2\\) approach 0.",
        "\\(5 \\cdot \\frac{\\sin 5x}{5x} \\to 5 \\cdot 1 = 5\\).",
        "Exit 1: 10",
        "Exit 2: \\(\\frac{1}{4}\\)",
        "Exit 3: \\(\\frac{3}{2}\\)",
      ],
    },
  },
  {
    slug: "apc-continuity",
    unit: 1,
    number: 3,
    title: "No Lifting the Pencil",
    summary: "Continuity at a point, types of discontinuity, and the Intermediate Value Theorem",
    goals: [
      "I can check the three conditions for continuity at a point.",
      "I can classify a discontinuity as removable, jump or infinite.",
      "I can choose a constant to make a piecewise function continuous.",
      "I can use the Intermediate Value Theorem to justify that a value is reached.",
    ],
    launch:
      "A thermometer read 41°F at 6 a.m. and 58°F at noon. Must it have read exactly 50°F at some moment in between? A vending machine's balance went from $0.75 to $1.25. Must the balance have been exactly $1.00 at some moment? Explain the difference.",
    explore: [
      "Let \\(f(x) = x^2 + 1\\) for \\(x < 2\\) and \\(f(x) = kx - 3\\) for \\(x \\ge 2\\). Find the value of \\(k\\) that makes \\(f\\) continuous at \\(x = 2\\).",
      "Let \\(g(x) = \\frac{x^2 - x - 2}{x^2 - 4}\\). Find every discontinuity of \\(g\\) and classify each one.",
      "Define \\(g(2)\\) so that \\(g\\) becomes continuous at \\(x = 2\\). Can you do the same at \\(x = -2\\)? Why or why not?",
      "Let \\(p(x) = x^3 + x - 5\\). Show that \\(p\\) has a zero between \\(x = 1\\) and \\(x = 2\\). Then narrow it down to an interval of width 0.5.",
      "A function \\(h\\) has \\(h(0) = 4\\) and \\(h(3) = -2\\), but \\(h(x) \\ne 0\\) for every \\(x\\) in \\([0, 3]\\). What must be true about \\(h\\)? Sketch an example.",
    ],
    discuss: [
      "Why is the thermometer guaranteed to hit 50°F but the vending machine is not guaranteed to hit $1.00?",
      "What do a removable and a jump discontinuity have in common? What makes them different?",
      "In the IVT, what goes wrong if the function is not continuous on the whole closed interval?",
    ],
    keyIdeas: [
      "\\(f\\) is **continuous at** \\(x = a\\) when (1) \\(f(a)\\) is defined, (2) \\(\\lim_{x \\to a} f(x)\\) exists, and (3) \\(\\lim_{x \\to a} f(x) = f(a)\\).",
      "**Removable** discontinuity: the limit exists but does not equal \\(f(a)\\) (or \\(f(a)\\) is undefined), a hole. **Jump**: the one-sided limits exist but differ. **Infinite**: the function is unbounded near \\(a\\), a vertical asymptote.",
      "Polynomial, rational, root, exponential, logarithmic and trig functions are continuous at every point of their domains.",
      "To make a piecewise function continuous at a break point, set the two one-sided limits equal to each other and to the function value.",
      "**Intermediate Value Theorem**: if \\(f\\) is continuous on \\([a, b]\\) and \\(N\\) is between \\(f(a)\\) and \\(f(b)\\), then \\(f(c) = N\\) for at least one \\(c\\) in \\((a, b)\\).",
    ],
    exitCheck: [
      "Find \\(k\\) so that \\(f(x) = 3x + k\\) for \\(x < 1\\) and \\(f(x) = x^2 + 4\\) for \\(x \\ge 1\\) is continuous.",
      "Classify the discontinuity of \\(\\frac{x^2 - 9}{x - 3}\\) at \\(x = 3\\).",
      "Does \\(f(x) = x^2 - 3\\) have a zero on \\([1, 2]\\)? Justify with the IVT.",
    ],
    teacher: {
      timing: ["Launch: 8 min", "Explore: 24 min", "Discuss and key ideas: 12 min", "Exit check: 6 min"],
      lookFors: [
        "Students who say \"temperature changes continuously\" for the launch. Press: what does that mean precisely?",
        "Students who factor \\(g\\) before classifying, rather than only finding where the denominator is zero.",
        "Complete IVT justifications that name continuity, the interval, and the values at both ends.",
      ],
      misconceptions: [
        "Saying every zero of the denominator is a vertical asymptote.",
        "Writing \"by the IVT\" without first stating that the function is continuous on the closed interval.",
        "Believing the IVT tells you where the value occurs or how many times.",
      ],
      answers: [
        "Left limit 5, right value \\(2k - 3\\), so \\(2k - 3 = 5\\) and \\(k = 4\\).",
        "\\(g(x) = \\frac{(x-2)(x+1)}{(x-2)(x+2)}\\): removable at \\(x = 2\\) (hole at \\((2, \\frac{3}{4})\\)); infinite at \\(x = -2\\) (vertical asymptote).",
        "\\(g(2) = \\frac{3}{4}\\). Not at \\(x = -2\\): the limit does not exist there.",
        "\\(p(1) = -3 < 0\\) and \\(p(2) = 5 > 0\\), and \\(p\\) is continuous, so there is a zero by the IVT. \\(p(1.5) = -0.125 < 0\\), so the zero is in \\((1.5, 2)\\).",
        "\\(h\\) is not continuous on \\([0, 3]\\), for example a jump from positive to negative values.",
        "Exit 1: \\(3 + k = 5\\), so \\(k = 2\\).",
        "Exit 2: removable; the limit is 6 but the function is undefined at 3.",
        "Exit 3: Yes. \\(f\\) is continuous on \\([1, 2]\\), \\(f(1) = -2 < 0 < 1 = f(2)\\), so \\(f(c) = 0\\) for some \\(c\\) in \\((1, 2)\\).",
      ],
    },
  },
  {
    slug: "apc-limits-infinity",
    unit: 1,
    number: 4,
    title: "The Long Run",
    summary: "Infinite limits, limits at infinity, and vertical and horizontal asymptotes",
    goals: [
      "I can find infinite limits and connect them to vertical asymptotes.",
      "I can find limits at infinity of rational functions by comparing degrees.",
      "I can compare growth rates of polynomial, exponential and logarithmic functions.",
    ],
    launch:
      "A club orders custom shirts. The printer charges a $300 setup fee plus $6 per shirt. Find the average cost per shirt for 10, 100 and 1,000 shirts. What value does the average cost approach as the order gets very large? Can it ever drop to $6?",
    explore: [
      "Write a function \\(A(n)\\) for the average cost per shirt. Then find \\(\\lim_{n \\to \\infty} A(n)\\) and explain what it means for the club.",
      "Make a table of \\(\\frac{1}{(x-3)^2}\\) and \\(\\frac{1}{x-3}\\) for \\(x = 2.9, 2.99, 3.01, 3.1\\). Describe the behavior of each from the left and from the right of 3.",
      "Find all vertical asymptotes of \\(r(x) = \\frac{x + 1}{x^2 - 4x - 5}\\). Be careful.",
      "Find each limit: \\(\\lim_{x \\to \\infty} \\frac{4x^2 - x}{2x^2 + 7}\\), \\(\\lim_{x \\to \\infty} \\frac{3x + 1}{x^2 - 2}\\), \\(\\lim_{x \\to \\infty} \\frac{x^3}{5x^2 + 1}\\).",
      "Find \\(\\lim_{x \\to \\infty} \\frac{\\sin x}{x}\\) using the squeeze theorem, and \\(\\lim_{x \\to -\\infty} e^x\\).",
      "Put these in order from slowest to fastest growth as \\(x \\to \\infty\\): \\(x^3\\), \\(\\ln x\\), \\(2^x\\), \\(\\sqrt{x}\\).",
    ],
    discuss: [
      "Why does the $300 setup fee matter less and less as the order grows?",
      "Why is \\(x = -1\\) not a vertical asymptote of \\(r\\), even though the denominator is zero there?",
      "When we divide every term by the highest power of \\(x\\), which terms survive as \\(x \\to \\infty\\)?",
    ],
    keyIdeas: [
      "\\(\\lim_{x \\to a^{\\pm}} f(x) = \\pm\\infty\\) means \\(f\\) grows without bound near \\(a\\). Then \\(x = a\\) is a **vertical asymptote**. Writing \\(\\infty\\) describes how the limit fails to exist.",
      "\\(\\lim_{x \\to \\pm\\infty} f(x) = L\\) means \\(y = L\\) is a **horizontal asymptote**.",
      "For a rational function as \\(x \\to \\pm\\infty\\): top degree smaller gives 0; equal degrees give the ratio of leading coefficients; top degree larger gives no horizontal asymptote.",
      "As \\(x \\to \\infty\\), exponential functions grow faster than any power of \\(x\\), and powers of \\(x\\) grow faster than \\(\\ln x\\).",
    ],
    exitCheck: [
      "Find \\(\\lim_{x \\to \\infty} \\frac{5x^3 - 2x}{1 - 2x^3}\\).",
      "Find all vertical asymptotes of \\(\\frac{x - 2}{x^2 - 4}\\).",
      "Find \\(\\lim_{x \\to 3^-} \\frac{1}{x - 3}\\).",
    ],
    teacher: {
      timing: ["Launch: 7 min", "Explore: 25 min", "Discuss and key ideas: 12 min", "Exit check: 6 min"],
      lookFors: [
        "Students who rewrite \\(A(n) = 6 + \\frac{300}{n}\\) and see the asymptote directly.",
        "Students who test a value just left of 3 to get the sign of an infinite limit.",
      ],
      misconceptions: [
        "Listing every zero of the denominator as a vertical asymptote without simplifying.",
        "Thinking a graph can never cross its horizontal asymptote.",
        "Saying \\(\\frac{3x + 1}{x^2 - 2} \\to 3\\) by comparing leading coefficients when the degrees differ.",
      ],
      answers: [
        "\\(A(n) = \\frac{300 + 6n}{n}\\); $36, $9, $6.30; the limit is $6. The average cost gets close to $6 but never reaches it.",
        "\\(\\frac{1}{(x-3)^2}\\): 100, 10000, 10000, 100, so \\(+\\infty\\) on both sides. \\(\\frac{1}{x-3}\\): \\(-10, -100, 100, 10\\), so \\(-\\infty\\) from the left and \\(+\\infty\\) from the right.",
        "\\(r(x) = \\frac{x+1}{(x-5)(x+1)}\\): only \\(x = 5\\). There is a hole at \\(x = -1\\).",
        "2, 0, \\(\\infty\\).",
        "0 (since \\(-\\frac{1}{x} \\le \\frac{\\sin x}{x} \\le \\frac{1}{x}\\)) and 0.",
        "\\(\\ln x\\), \\(\\sqrt{x}\\), \\(x^3\\), \\(2^x\\).",
        "Exit 1: \\(-\\frac{5}{2}\\)",
        "Exit 2: \\(x = -2\\) only (hole at \\(x = 2\\)).",
        "Exit 3: \\(-\\infty\\)",
      ],
    },
  },

  // ─────────── Unit 2: Differentiation: Definition and Fundamental Properties ───────────
  {
    slug: "apc-rate-of-change",
    unit: 2,
    number: 5,
    title: "Speed at an Instant",
    summary: "From average to instantaneous rate of change, and the definition of the derivative",
    goals: [
      "I can find an average rate of change and interpret it as the slope of a secant line.",
      "I can find an instantaneous rate of change as a limit of average rates.",
      "I can use the limit definition to find a derivative, and estimate a derivative from a table.",
    ],
    launch:
      "A stone is dropped from a 100 m bridge. Its height after \\(t\\) seconds is \\(h(t) = 100 - 4.9t^2\\) meters. What is its average velocity during the first 2 seconds? A speed camera wants its velocity at exactly \\(t = 2\\). How could you find that?",
    explore: [
      "Find the average velocity of the stone on \\([2, 3]\\), \\([2, 2.1]\\) and \\([2, 2.01]\\). What value are these approaching?",
      "Write \\(\\frac{h(2 + \\Delta t) - h(2)}{\\Delta t}\\), simplify it, and take the limit as \\(\\Delta t \\to 0\\).",
      "Use the definition \\(f'(x) = \\lim_{h \\to 0} \\frac{f(x+h) - f(x)}{h}\\) to find \\(f'(x)\\) for \\(f(x) = x^2 + 3x\\).",
      "A tank's water volume \\(W(t)\\) in gallons is 200, 182, 170, 166 at \\(t = 0, 4, 8, 12\\) minutes. Estimate \\(W'(6)\\), with units, and say what it means.",
      "The limit \\(\\lim_{h \\to 0} \\frac{(3 + h)^4 - 81}{h}\\) is the derivative of some function at some point. Name both, then find the value.",
    ],
    discuss: [
      "Why can't we compute the velocity at \\(t = 2\\) with a single average-velocity calculation?",
      "On a graph, what happens to the secant line through \\(t = 2\\) and \\(t = 2 + \\Delta t\\) as \\(\\Delta t \\to 0\\)?",
      "Why is the estimate of \\(W'(6)\\) built from \\(t = 4\\) and \\(t = 8\\) rather than \\(t = 0\\) and \\(t = 12\\)?",
    ],
    keyIdeas: [
      "**Average rate of change** of \\(f\\) on \\([a, b]\\) is \\(\\frac{f(b) - f(a)}{b - a}\\), the slope of the secant line.",
      "The **derivative** of \\(f\\) at \\(a\\) is \\(f'(a) = \\lim_{h \\to 0} \\frac{f(a + h) - f(a)}{h}\\), or equivalently \\(\\lim_{x \\to a} \\frac{f(x) - f(a)}{x - a}\\), when the limit exists.",
      "\\(f'(a)\\) is the instantaneous rate of change of \\(f\\) at \\(a\\) and the slope of the tangent line at \\((a, f(a))\\).",
      "Notation: \\(f'(x)\\), \\(y'\\), \\(\\frac{dy}{dx}\\), \\(\\frac{d}{dx}f(x)\\). Units of the derivative are output units per input unit.",
      "From a table, estimate \\(f'(a)\\) with the average rate of change over the smallest interval around \\(a\\).",
    ],
    exitCheck: [
      "Find the average rate of change of \\(f(x) = x^3\\) on \\([1, 3]\\).",
      "Use the limit definition to find \\(f'(1)\\) for \\(f(x) = 2x^2\\).",
      "\\(\\lim_{h \\to 0} \\frac{\\sqrt{9 + h} - 3}{h}\\) is \\(f'(a)\\) for which \\(f\\) and \\(a\\)? What is its value?",
    ],
    teacher: {
      timing: ["Launch: 6 min", "Explore: 26 min", "Discuss and key ideas: 12 min", "Exit check: 6 min"],
      lookFors: [
        "Students who notice the average velocities differ by about \\(-4.9\\Delta t\\) and predict the pattern before simplifying.",
        "Clean algebra in the difference quotient: expanding \\((x+h)^2\\) fully and canceling before taking the limit.",
        "Units in every rate statement: m/s, gallons per minute.",
      ],
      misconceptions: [
        "Writing \\(f(x + h) = f(x) + h\\), or \\(f(x+h) = x^2 + h^2 + 3x + h\\).",
        "Substituting \\(h = 0\\) before canceling, getting \\(\\frac{0}{0}\\).",
        "Reporting the tank rate as positive 3 because \"it changed by 3\".",
      ],
      answers: [
        "\\(-24.5\\), \\(-20.09\\), \\(-19.649\\) m/s. They approach \\(-19.6\\) m/s.",
        "\\(\\frac{-19.6\\Delta t - 4.9(\\Delta t)^2}{\\Delta t} = -19.6 - 4.9\\Delta t \\to -19.6\\) m/s.",
        "\\(\\frac{2xh + h^2 + 3h}{h} = 2x + h + 3 \\to 2x + 3\\).",
        "\\(W'(6) \\approx \\frac{170 - 182}{8 - 4} = -3\\) gallons per minute: at 6 minutes the tank is losing about 3 gallons each minute.",
        "\\(f(x) = x^4\\) at \\(a = 3\\); \\(f'(3) = 108\\).",
        "Exit 1: \\(\\frac{27 - 1}{2} = 13\\)",
        "Exit 2: \\(\\frac{2(1+h)^2 - 2}{h} = 4 + 2h \\to 4\\)",
        "Exit 3: \\(f(x) = \\sqrt{x}\\), \\(a = 9\\); value \\(\\frac{1}{6}\\).",
      ],
    },
  },
  {
    slug: "apc-differentiability",
    unit: 2,
    number: 6,
    title: "Corners and Cusps",
    summary: "The derivative as a function, and differentiability versus continuity",
    goals: [
      "I can connect the sign of \\(f'\\) to where \\(f\\) is increasing or decreasing, and sketch \\(f'\\) from a description of \\(f\\).",
      "I can identify where a function is not differentiable and say why.",
      "I can make a piecewise function differentiable by matching values and slopes.",
    ],
    launch:
      "Trace the graph of \\(y = |x - 2|\\) with your finger from left to right. Describe the slope of your path before \\(x = 2\\), after \\(x = 2\\), and at \\(x = 2\\). What is strange about that last one?",
    explore: [
      "For \\(f(x) = |x - 2|\\), compute \\(\\frac{f(2 + h) - f(2)}{h}\\) for \\(h = 0.1, 0.01, -0.01, -0.1\\). Does \\(f'(2)\\) exist?",
      "A function \\(f\\) rises until \\(x = -1\\), has horizontal tangents at \\(x = -1\\) and \\(x = 2\\), falls between them, and rises after \\(x = 2\\). Sketch a possible graph of \\(f'\\).",
      "For each function, decide whether it is continuous at \\(x = 0\\) and whether it is differentiable at \\(x = 0\\): \\(|x|\\), \\(\\sqrt[3]{x}\\), \\(x^{2/3}\\), \\(x|x|\\), and \\(g(x) = x^2\\) for \\(x < 0\\), \\(g(x) = 2x\\) for \\(x \\ge 0\\).",
      "Find \\(a\\) and \\(b\\) so that \\(k(x) = ax^2\\) for \\(x \\le 1\\) and \\(k(x) = 4x + b\\) for \\(x > 1\\) is differentiable at \\(x = 1\\).",
    ],
    discuss: [
      "Every function that failed to be continuous also failed to be differentiable. Why must that always happen?",
      "What do a corner, a cusp and a vertical tangent look like? What goes wrong with the tangent line at each?",
      "Why do we need two equations to find \\(a\\) and \\(b\\) in explore 4?",
    ],
    keyIdeas: [
      "The derivative \\(f'\\) is itself a function: its value at each \\(x\\) is the slope of \\(f\\) there. Where \\(f' > 0\\), \\(f\\) increases; where \\(f' < 0\\), \\(f\\) decreases.",
      "If \\(f\\) is differentiable at \\(a\\), then \\(f\\) is continuous at \\(a\\). The converse is false: \\(|x|\\) is continuous but not differentiable at 0.",
      "A function is not differentiable at a **discontinuity**, a **corner**, a **cusp**, or a **vertical tangent**.",
      "A piecewise function is differentiable at a break point when it is continuous there and the one-sided derivatives are equal.",
    ],
    exitCheck: [
      "Is \\(f(x) = |x + 3|\\) differentiable at \\(x = -3\\)? Explain using one-sided slopes.",
      "Find \\(a\\) and \\(b\\) so that \\(f(x) = x^2 + 1\\) for \\(x \\le 2\\) and \\(f(x) = ax + b\\) for \\(x > 2\\) is differentiable at \\(x = 2\\).",
      "If \\(f\\) is differentiable at \\(x = 5\\), must \\(f\\) be continuous at \\(x = 5\\)? If \\(f\\) is continuous at \\(x = 5\\), must it be differentiable there?",
    ],
    teacher: {
      timing: ["Launch: 6 min", "Explore: 26 min", "Discuss and key ideas: 12 min", "Exit check: 6 min"],
      lookFors: [
        "Students who check continuity first for the piecewise \\(g\\) and then compare one-sided slopes.",
        "Sketches of \\(f'\\) with zeros at \\(x = -1\\) and \\(x = 2\\), positive outside and negative between.",
      ],
      misconceptions: [
        "Believing continuity guarantees differentiability.",
        "Matching only the slopes (or only the values) for a piecewise function.",
        "Thinking \\(f'\\) must look like \\(f\\), for example sketching \\(f'\\) increasing wherever \\(f\\) increases.",
      ],
      answers: [
        "\\(1, 1, -1, -1\\). The one-sided limits are 1 and \\(-1\\), so \\(f'(2)\\) does not exist (corner).",
        "A curve like an upward parabola crossing zero at \\(x = -1\\) and \\(x = 2\\): positive for \\(x < -1\\) and \\(x > 2\\), negative between.",
        "\\(|x|\\): continuous, not differentiable (corner). \\(\\sqrt[3]{x}\\): continuous, not differentiable (vertical tangent). \\(x^{2/3}\\): continuous, not differentiable (cusp). \\(x|x|\\): continuous and differentiable, derivative 0. \\(g\\): continuous, not differentiable (left slope 0, right slope 2).",
        "Slopes: \\(2a = 4\\), so \\(a = 2\\). Values: \\(a = 4 + b\\), so \\(b = -2\\).",
        "Exit 1: No. Slope \\(-1\\) from the left and 1 from the right: a corner.",
        "Exit 2: \\(a = 4\\) (match slope \\(2x\\) at 2), \\(b = -3\\) (match value 5).",
        "Exit 3: Yes; no (for example \\(|x - 5|\\)).",
      ],
    },
  },
  {
    slug: "apc-derivative-rules",
    unit: 2,
    number: 7,
    title: "Shortcut Rules",
    summary: "Power, constant multiple and sum rules; derivatives of sine, cosine, eˣ and ln x; tangent lines",
    goals: [
      "I can differentiate polynomials and powers of \\(x\\), including negative and fractional powers.",
      "I can differentiate \\(\\sin x\\), \\(\\cos x\\), \\(e^x\\) and \\(\\ln x\\).",
      "I can write the equation of a tangent line and find where a tangent is horizontal.",
    ],
    launch:
      "From the limit definition you know \\(\\frac{d}{dx}(x^2) = 2x\\). It also turns out that \\(\\frac{d}{dx}(x) = 1\\) and \\(\\frac{d}{dx}(x^3) = 3x^2\\). Predict \\(\\frac{d}{dx}(x^4)\\) and \\(\\frac{d}{dx}(x^{10})\\). Would your pattern work for \\(\\sqrt{x} = x^{1/2}\\)?",
    explore: [
      "Differentiate: \\(5x^4 - 3x^2 + 7x - 2\\), \\(\\frac{4}{x^3}\\), \\(6\\sqrt{x}\\), and \\(\\frac{x^2 + 1}{x}\\) (rewrite it first).",
      "Estimate the slope of \\(y = \\sin x\\) at \\(x = 0\\), \\(\\frac{\\pi}{2}\\) and \\(\\pi\\) using \\(\\frac{\\sin(a + 0.001) - \\sin a}{0.001}\\). Which familiar function has these values?",
      "Write the equation of the line tangent to \\(f(x) = x^3 - 2x\\) at \\(x = 2\\).",
      "Find every \\(x\\) where \\(f(x) = x^3 - 12x + 1\\) has a horizontal tangent line.",
      "Find the derivative of \\(3e^x - 2\\ln x + 4\\cos x\\).",
    ],
    discuss: [
      "Why does the constant term disappear when you differentiate?",
      "How do you know the derivative of \\(\\sin x\\) must be 0 at \\(x = \\frac{\\pi}{2}\\) just from its graph?",
      "What two things do you need to write any tangent line?",
    ],
    keyIdeas: [
      "**Power rule**: \\(\\frac{d}{dx}x^n = nx^{n-1}\\) for any real \\(n\\). Rewrite roots and fractions as powers first.",
      "\\(\\frac{d}{dx}c = 0\\), \\(\\frac{d}{dx}[cf(x)] = cf'(x)\\), \\(\\frac{d}{dx}[f(x) \\pm g(x)] = f'(x) \\pm g'(x)\\).",
      "\\(\\frac{d}{dx}\\sin x = \\cos x\\), \\(\\frac{d}{dx}\\cos x = -\\sin x\\), \\(\\frac{d}{dx}e^x = e^x\\), \\(\\frac{d}{dx}\\ln x = \\frac{1}{x}\\).",
      "The tangent line to \\(f\\) at \\(x = a\\) is \\(y = f(a) + f'(a)(x - a)\\). A tangent is horizontal where \\(f'(x) = 0\\).",
    ],
    exitCheck: [
      "Differentiate \\(2x^5 - x^{-2} + 9\\).",
      "Write the equation of the tangent line to \\(y = 4\\sqrt{x}\\) at \\(x = 4\\).",
      "If \\(f(x) = 2\\sin x + e^x\\), find \\(f'(0)\\).",
    ],
    teacher: {
      timing: ["Launch: 6 min", "Explore: 26 min", "Discuss and key ideas: 12 min", "Exit check: 6 min"],
      lookFors: [
        "Students who rewrite \\(\\frac{4}{x^3}\\) as \\(4x^{-3}\\) before differentiating.",
        "Tangent lines written in point-slope form and checked by substituting the point.",
      ],
      misconceptions: [
        "\\(\\frac{d}{dx}x^{-3} = -3x^{-2}\\) (adding 1 to the exponent instead of subtracting).",
        "\\(\\frac{d}{dx}\\cos x = \\sin x\\).",
        "Using \\(f'(x)\\) (an expression) instead of \\(f'(a)\\) (a number) as the tangent slope.",
        "Differentiating a quotient term by term: \\(\\frac{d}{dx}\\frac{x^2 + 1}{x} = \\frac{2x}{1}\\).",
      ],
      answers: [
        "\\(20x^3 - 6x + 7\\); \\(-12x^{-4}\\); \\(3x^{-1/2}\\); \\(1 - x^{-2}\\).",
        "About 1, 0 and \\(-1\\): the values of \\(\\cos x\\).",
        "\\(f(2) = 4\\), \\(f'(2) = 10\\): \\(y = 4 + 10(x - 2)\\).",
        "\\(3x^2 - 12 = 0\\), so \\(x = -2\\) and \\(x = 2\\).",
        "\\(3e^x - \\frac{2}{x} - 4\\sin x\\)",
        "Exit 1: \\(10x^4 + 2x^{-3}\\)",
        "Exit 2: \\(y = 8 + (x - 4)\\), since \\(y' = 2x^{-1/2} = 1\\) at \\(x = 4\\).",
        "Exit 3: \\(2\\cos 0 + e^0 = 3\\)",
      ],
    },
  },
  {
    slug: "apc-product-quotient",
    unit: 2,
    number: 8,
    title: "Growing Rectangles",
    summary: "The product and quotient rules, and derivatives of tangent, cotangent, secant and cosecant",
    goals: [
      "I can use the product rule and the quotient rule.",
      "I can find derivatives of \\(\\tan x\\), \\(\\cot x\\), \\(\\sec x\\) and \\(\\csc x\\).",
      "I can find the derivative of a product or quotient at a point from a table of values.",
    ],
    launch:
      "A rectangle is 10 cm long and 6 cm wide. Its length is growing at 2 cm/s and its width at 1 cm/s. How fast is its area growing right now? Is it \\(2 \\cdot 1 = 2\\) cm² per second? Sketch the rectangle a moment later and look at the new strips of area.",
    explore: [
      "Expand \\(x^2 \\cdot x^3\\) and differentiate. Compare with \\((2x)(3x^2)\\). Is the derivative of a product the product of the derivatives?",
      "Use the product rule: \\(\\frac{d}{dx}[x^2 \\sin x]\\) and \\(\\frac{d}{dx}[(3x - 1)e^x]\\).",
      "Use the quotient rule: \\(\\frac{d}{dx}\\left[\\frac{2x + 1}{x - 3}\\right]\\).",
      "Write \\(\\tan x = \\frac{\\sin x}{\\cos x}\\) and use the quotient rule to find its derivative.",
      "Given \\(f(2) = 3\\), \\(f'(2) = -1\\), \\(g(2) = 4\\) and \\(g'(2) = 5\\), find \\(h'(2)\\) for \\(h = fg\\) and \\(k'(2)\\) for \\(k = \\frac{f}{g}\\).",
    ],
    discuss: [
      "In the rectangle, which strip of new area corresponds to each term of the product rule? Why does the tiny corner square not matter?",
      "In the quotient rule, why does the order of the two terms in the numerator matter, when in the product rule it does not?",
      "When is it easier to simplify first instead of using the quotient rule?",
    ],
    keyIdeas: [
      "**Product rule**: \\(\\frac{d}{dx}[f(x)g(x)] = f'(x)g(x) + f(x)g'(x)\\).",
      "**Quotient rule**: \\(\\frac{d}{dx}\\left[\\frac{f(x)}{g(x)}\\right] = \\frac{f'(x)g(x) - f(x)g'(x)}{[g(x)]^2}\\).",
      "\\(\\frac{d}{dx}\\tan x = \\sec^2 x\\), \\(\\frac{d}{dx}\\cot x = -\\csc^2 x\\), \\(\\frac{d}{dx}\\sec x = \\sec x \\tan x\\), \\(\\frac{d}{dx}\\csc x = -\\csc x \\cot x\\).",
    ],
    exitCheck: [
      "Differentiate \\(x^3 e^x\\).",
      "Differentiate \\(\\frac{x}{x^2 + 1}\\).",
      "Given \\(f(1) = 2\\), \\(f'(1) = 3\\), \\(g(1) = -1\\) and \\(g'(1) = 4\\), find \\((fg)'(1)\\).",
    ],
    teacher: {
      timing: ["Launch: 8 min", "Explore: 24 min", "Discuss and key ideas: 12 min", "Exit check: 6 min"],
      lookFors: [
        "Rectangle sketches that show a 10-by-1 strip and a 6-by-2 strip of new area per second.",
        "Students who say the quotient rule aloud (\"low d-high minus high d-low\") and still check the sign order.",
      ],
      misconceptions: [
        "\\((fg)' = f'g'\\) and \\(\\left(\\frac{f}{g}\\right)' = \\frac{f'}{g'}\\).",
        "Reversing the quotient-rule numerator, which flips the sign of the answer.",
        "Forgetting to square the denominator.",
      ],
      answers: [
        "\\(\\frac{d}{dx}x^5 = 5x^4\\), but \\((2x)(3x^2) = 6x^3\\). No.",
        "\\(2x\\sin x + x^2\\cos x\\); \\(3e^x + (3x - 1)e^x = (3x + 2)e^x\\).",
        "\\(\\frac{2(x - 3) - (2x + 1)}{(x - 3)^2} = \\frac{-7}{(x - 3)^2}\\).",
        "\\(\\frac{\\cos x \\cos x + \\sin x \\sin x}{\\cos^2 x} = \\frac{1}{\\cos^2 x} = \\sec^2 x\\).",
        "\\(h'(2) = (-1)(4) + (3)(5) = 11\\); \\(k'(2) = \\frac{(-1)(4) - (3)(5)}{16} = -\\frac{19}{16}\\).",
        "Exit 1: \\(3x^2e^x + x^3e^x\\)",
        "Exit 2: \\(\\frac{1 - x^2}{(x^2 + 1)^2}\\)",
        "Exit 3: \\((3)(-1) + (2)(4) = 5\\)",
      ],
    },
  },
];
