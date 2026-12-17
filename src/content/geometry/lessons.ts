import type { Lesson } from "../types";
import { gridFigure, intersectingLinesFigure, transversalFigure, triangleFigure, trianglePairFigure } from "./figures";

/**
 * Geometry, Units 1–2. Every lesson follows the same arc:
 * launch (a low-floor problem), explore (group work), discuss (pull out the idea),
 * key ideas (formalize together), exit check (individual).
 *
 * Lesson slugs are global across courses, so every Geometry slug starts with "geo-".
 */
export const lessons: Lesson[] = [
  // ───────────────────────────── Unit 1 ─────────────────────────────
  {
    slug: "geo-distance-midpoint",
    unit: 1,
    number: 1,
    title: "Meet Me Halfway",
    summary: "Segment addition, midpoints and distance on the coordinate plane",
    goals: [
      "I can use segment addition to find unknown lengths.",
      "I can find the midpoint of a segment on a number line and on the coordinate plane.",
      "I can find the distance between two points by building a right triangle.",
    ],
    launch:
      "Two friends live on a straight street map. Ana's house is at \\((1, 2)\\) and Ben's house is at \\((9, 8)\\), where each unit is one block. They want to meet at a café exactly halfway between them. Where should the café be? Make a guess, then explain how you could check it.",
    launchFigure: gridFigure({ range: 10, points: [{ p: [1, 2], label: "Ana" }, { p: [9, 8], label: "Ben" }], segments: [[[1, 2], [9, 8]]] }),
    explore: [
      "On a number line, find the point halfway between \\(-3\\) and \\(11\\). Describe two different ways to find it.",
      "Find the café's location for Ana and Ben. Why does averaging the \\(x\\)-coordinates and averaging the \\(y\\)-coordinates work?",
      "Draw a right triangle with Ana's and Ben's houses at the ends of the hypotenuse. How long are the legs? How far apart are the houses as the crow flies?",
      "Ana walks along the streets (only horizontally and vertically) to Ben's. How much farther is that than the straight-line distance?",
      "Points \\(P\\), \\(Q\\) and \\(R\\) are on a line in that order. \\(PQ = 2x + 1\\), \\(QR = 3x - 4\\) and \\(PR = 27\\). Find \\(x\\) and the length of each piece.",
      "Challenge: the café is at \\((4, 6)\\) and Ana is at \\((1, 2)\\). If the café is halfway, where does Ben live?",
    ],
    discuss: [
      "Why is a midpoint an average? What would the midpoint be if Ana and Ben swapped houses?",
      "Where did the Pythagorean Theorem show up in your distance work? What are the legs in terms of the coordinates?",
      "How is segment addition like the parts and whole of a bar model?",
    ],
    keyIdeas: [
      "**Segment addition:** if \\(B\\) is between \\(A\\) and \\(C\\) on a segment, then \\(AB + BC = AC\\).",
      "The **midpoint** \\(M\\) of \\(\\overline{AB}\\) splits it into two congruent segments: \\(AM = MB\\).",
      "Midpoint formula: the midpoint of \\((x_1, y_1)\\) and \\((x_2, y_2)\\) is \\(\\left(\\frac{x_1 + x_2}{2}, \\frac{y_1 + y_2}{2}\\right)\\).",
      "Distance formula: \\(d = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}\\). It is the Pythagorean Theorem with legs \\(|x_2 - x_1|\\) and \\(|y_2 - y_1|\\).",
    ],
    exitCheck: [
      "Find the midpoint of the segment from \\((-4, 7)\\) to \\((6, -1)\\).",
      "Find the distance between \\((2, -3)\\) and \\((8, 5)\\).",
      "\\(M\\) is the midpoint of \\(\\overline{JK}\\). \\(JM = 4x - 3\\) and \\(MK = 2x + 9\\). Find \\(JK\\).",
    ],
    teacher: {
      timing: ["Launch: 7 min", "Explore: 22 min", "Discuss and key ideas: 11 min", "Exit check: 5 min"],
      lookFors: [
        "Students who count grid squares to find the halfway point before using a formula. Ask how they could do it without the grid.",
        "Groups that draw the right triangle and label the leg lengths with coordinate differences.",
        "Students who check segment addition answers by adding the pieces back up.",
      ],
      misconceptions: [
        "Subtracting coordinates for the midpoint: \\(\\left(\\frac{9 - 1}{2}, \\frac{8 - 2}{2}\\right) = (4, 3)\\).",
        "Forgetting the square root in the distance formula, or adding the legs instead of the squares of the legs.",
        "Setting a piece equal to the whole in segment addition: \\(2x + 1 = 27\\).",
      ],
      answers: [
        "\\(4\\). Average: \\(\\frac{-3 + 11}{2} = 4\\), or the distance is 14, so go 7 from either end.",
        "\\((5, 5)\\). Each coordinate of the halfway point is halfway between the two coordinates.",
        "Legs 8 and 6; distance \\(\\sqrt{64 + 36} = 10\\) blocks.",
        "\\(8 + 6 = 14\\) blocks, 4 blocks farther.",
        "\\(5x - 3 = 27\\), \\(x = 6\\); \\(PQ = 13\\), \\(QR = 14\\).",
        "\\((7, 10)\\): Ben is as far past the café as the café is past Ana.",
        "Exit 1: \\((1, 3)\\)",
        "Exit 2: \\(\\sqrt{36 + 64} = 10\\)",
        "Exit 3: \\(4x - 3 = 2x + 9\\), \\(x = 6\\), \\(JK = 2(21) = 42\\)",
      ],
    },
  },
  {
    slug: "geo-angle-pairs",
    unit: 1,
    number: 2,
    title: "Scissors and Hinges",
    summary: "Angle addition, complementary, supplementary and vertical angles",
    goals: [
      "I can use the angle addition postulate to find unknown angles.",
      "I can identify complementary angles, supplementary angles, linear pairs and vertical angles.",
      "I can write and solve equations using angle relationships.",
    ],
    launch:
      "Open a pair of scissors so the blades cross. The angle between the blades at the top is 40°. Without measuring, what are the other three angles where the blades cross? How do you know?",
    launchFigure: intersectingLinesFigure(40, ["40°", "?", "?", "?"]),
    explore: [
      "Find the other three angles in the launch. Which angles are equal? Which pairs add to 180°?",
      "Repeat with an opening of 65°. Then with \\(x\\)°. Write the other three angles in terms of \\(x\\).",
      "Explain why two vertical angles must always be equal. Use the fact that each one forms a straight line with the same angle.",
      "Two angles form a linear pair. One is \\((3x + 10)\\)° and the other is \\((x + 30)\\)°. Find both angles.",
      "Ray \\(BD\\) is inside \\(\\angle ABC\\). \\(m\\angle ABD = 2x + 4\\), \\(m\\angle DBC = 3x - 9\\) and \\(m\\angle ABC = 90\\). Find \\(x\\). Is \\(\\overrightarrow{BD}\\) an angle bisector?",
      "Challenge: an angle's supplement is three times its complement. Find the angle.",
    ],
    discuss: [
      "What is the difference between angles that are supplementary and angles that form a linear pair?",
      "How did you set up your equations? When do you set two expressions equal, and when do you set their sum equal to a number?",
      "Can two angles be both vertical and supplementary? When?",
    ],
    keyIdeas: [
      "**Angle addition:** if \\(D\\) is in the interior of \\(\\angle ABC\\), then \\(m\\angle ABD + m\\angle DBC = m\\angle ABC\\).",
      "**Complementary** angles add to 90°. **Supplementary** angles add to 180°.",
      "A **linear pair** is two adjacent angles whose outer sides form a line. They are supplementary.",
      "**Vertical angles** are the opposite angles formed by two intersecting lines. They are congruent.",
      "An **angle bisector** splits an angle into two congruent angles.",
    ],
    exitCheck: [
      "Find the complement and the supplement of a 28° angle.",
      "Vertical angles measure \\((5x - 12)\\)° and \\((3x + 20)\\)°. Find \\(x\\) and the angle measure.",
      "\\(\\overrightarrow{QS}\\) bisects \\(\\angle PQR\\), and \\(m\\angle PQS = 37\\)°. Find \\(m\\angle PQR\\).",
    ],
    teacher: {
      timing: ["Launch: 6 min", "Explore: 22 min", "Discuss and key ideas: 12 min", "Exit check: 5 min"],
      lookFors: [
        "Students who use the straight line (180°) to reason rather than measuring.",
        "Students who write the general case \\(x, 180 - x, x, 180 - x\\) and then use it to justify vertical angles.",
        "Careful checks: after solving for \\(x\\), substituting to get the angle measures.",
      ],
      misconceptions: [
        "Mixing up complementary (90°) and supplementary (180°).",
        "Stopping at \\(x\\) when the question asks for an angle measure.",
        "Thinking every pair of adjacent angles is a linear pair.",
      ],
      answers: [
        "140°, 40°, 140°. Opposite angles are equal; neighbors add to 180°.",
        "115°, 65°, 115°; then \\(180 - x\\), \\(x\\), \\(180 - x\\).",
        "\\(\\angle 1 + \\angle 2 = 180\\) and \\(\\angle 3 + \\angle 2 = 180\\), so \\(\\angle 1 = \\angle 3\\).",
        "\\(4x + 40 = 180\\), \\(x = 35\\): 115° and 65°.",
        "\\(5x - 5 = 90\\), \\(x = 19\\): 42° and 48°. Not a bisector, since the parts are not equal.",
        "\\(180 - x = 3(90 - x)\\), so \\(x = 45\\)°.",
        "Exit 1: complement 62°, supplement 152°",
        "Exit 2: \\(x = 16\\), each angle is 68°",
        "Exit 3: 74°",
      ],
    },
  },
  {
    slug: "geo-parallel-lines",
    unit: 1,
    number: 3,
    title: "Crosswalk Angles",
    summary: "Angle pairs formed when a transversal crosses parallel lines",
    goals: [
      "I can name corresponding, alternate interior, alternate exterior and same-side interior angles.",
      "I can use parallel lines to find unknown angle measures.",
      "I can use angle relationships to decide whether two lines are parallel.",
    ],
    launch:
      "A road crosses two parallel crosswalk stripes. One of the eight angles is 65°. How many of the other angles can you find? Mark every angle you are sure about, and explain how you know.",
    launchFigure: transversalFigure(65, { 2: "65°" }, [2]),
    explore: [
      "Find all eight angles in the launch. Sort them into groups of equal angles. How many different measures are there?",
      "Imagine sliding line \\(m\\) down the transversal until it lands on line \\(n\\). Which angles land on top of each other? These are called **corresponding angles**.",
      "Angles 3 and 6 are **alternate interior angles**. Use corresponding angles and vertical angles to explain why they are equal.",
      "Angles 3 and 5 are **same-side interior angles**. What is their sum? Explain why.",
      "If \\(m\\angle 4 = (2x + 15)\\)° and \\(m\\angle 5 = (4x - 25)\\)°, and the lines are parallel, find \\(x\\).",
      "Challenge: a different road crosses two stripes, making angle 3 equal to 70° and angle 5 equal to 115°. Are the stripes parallel? How do you know?",
    ],
    discuss: [
      "Why do the eight angles come in only two sizes? What would change if the lines were not parallel?",
      "Which angle pairs are equal, and which add to 180°? How can you tell from the picture?",
      "How can you use angles to prove that two lines are parallel?",
    ],
    keyIdeas: [
      "A **transversal** is a line that crosses two or more lines.",
      "When a transversal crosses **parallel** lines: **corresponding** angles are congruent, **alternate interior** angles are congruent and **alternate exterior** angles are congruent.",
      "**Same-side interior** angles are supplementary: they add to 180°.",
      "The converses are true too: if corresponding (or alternate interior) angles are congruent, then the lines are parallel.",
    ],
    exitCheck: [
      "Another street crosses two parallel curbs, with the angles numbered the same way as in the launch figure. This time \\(m\\angle 1 = 108\\)°. Find \\(m\\angle 7\\) and \\(m\\angle 8\\).",
      "Name a pair of alternate exterior angles.",
      "Same-side interior angles measure \\((3x + 4)\\)° and \\((5x - 8)\\)°. Find \\(x\\).",
    ],
    teacher: {
      timing: ["Launch: 7 min", "Explore: 22 min", "Discuss and key ideas: 11 min", "Exit check: 5 min"],
      lookFors: [
        "Students who use only vertical angles and linear pairs first, then notice the bottom intersection matches the top.",
        "Use of tracing paper or a second sheet to slide one intersection onto the other.",
        "Students who mark equal angles with the same color.",
      ],
      misconceptions: [
        "Assuming angle pair relationships give equal angles even when the lines are not parallel.",
        "Setting same-side interior angles equal instead of supplementary.",
        "Confusing 'interior' (between the two lines) with 'inside the triangle'.",
      ],
      answers: [
        "Angles 2, 3, 6, 7 are 65°; angles 1, 4, 5, 8 are 115°. Only two measures.",
        "1 and 5, 2 and 6, 3 and 7, 4 and 8.",
        "\\(\\angle 3 = \\angle 2\\) (vertical) and \\(\\angle 2 = \\angle 6\\) (corresponding), so \\(\\angle 3 = \\angle 6\\).",
        "180°: \\(\\angle 3 = \\angle 7\\) (corresponding) and \\(\\angle 5 + \\angle 7 = 180\\) (linear pair).",
        "Alternate interior: \\(2x + 15 = 4x - 25\\), \\(x = 20\\) (both 55°).",
        "No: same-side interior angles add to 185°, not 180°.",
        "Exit 1: \\(m\\angle 7 = 72\\)° (it forms a linear pair with \\(\\angle 5\\), which corresponds to \\(\\angle 1\\)), \\(m\\angle 8 = 108\\)° (alternate exterior with \\(\\angle 1\\))",
        "Exit 2: \\(\\angle 1\\) and \\(\\angle 8\\) (or \\(\\angle 2\\) and \\(\\angle 7\\))",
        "Exit 3: \\(8x - 4 = 180\\), \\(x = 23\\)",
      ],
    },
  },
  {
    slug: "geo-triangle-angles",
    unit: 1,
    number: 4,
    title: "Torn Corners",
    summary: "The triangle angle sum and the exterior angle theorem",
    goals: [
      "I can explain why the angles of a triangle add to 180°.",
      "I can use the exterior angle theorem to find unknown angles.",
      "I can classify triangles by their angles and their sides.",
    ],
    launch:
      "Draw any triangle on paper and cut it out. Tear off the three corners and place them side by side so their points touch. What do you notice? Compare with a partner who drew a very different triangle.",
    launchFigure: triangleFigure(
      [
        [0, 0],
        [7, 0],
        [2, 4],
      ],
      { names: ["A", "B", "C"], angles: ["a", "b", "c"] },
    ),
    explore: [
      "The three torn corners always make a straight line. What does that say about the sum of the angles of every triangle?",
      "Draw triangle \\(ABC\\), then draw the line through \\(C\\) parallel to \\(\\overline{AB}\\). Use alternate interior angles to explain why the three angles add to 180°.",
      "Extend side \\(\\overline{AB}\\) past \\(B\\) to make an **exterior angle**. How does the exterior angle compare with the two angles of the triangle that are not next to it? Explain.",
      "A triangle has angles \\(x\\)°, \\(2x\\)° and \\((x + 20)\\)°. Find each angle and classify the triangle.",
      "Can a triangle have two right angles? Two obtuse angles? Explain.",
      "Challenge: an exterior angle of a triangle is 130°, and one remote interior angle is 30° more than the other. Find all three angles of the triangle.",
    ],
    discuss: [
      "How did the parallel line help? Which angle pairs from the last lesson did you use?",
      "Why is the exterior angle equal to the sum of the two remote interior angles, and not the sum of all three?",
      "What do you know about the two acute angles of a right triangle?",
    ],
    keyIdeas: [
      "**Triangle angle sum:** the interior angles of every triangle add to 180°.",
      "An **exterior angle** is formed by one side of a triangle and the extension of another side.",
      "**Exterior angle theorem:** an exterior angle equals the sum of the two **remote interior angles** (the two angles not adjacent to it).",
      "Triangles are classified by angles (acute, right, obtuse, equiangular) and by sides (scalene, isosceles, equilateral).",
    ],
    exitCheck: [
      "Two angles of a triangle are 47° and 68°. Find the third angle.",
      "An exterior angle at \\(C\\) measures 125°, and \\(m\\angle A = 58\\)°. Find \\(m\\angle B\\).",
      "The acute angles of a right triangle are \\((2x + 6)\\)° and \\((3x - 1)\\)°. Find \\(x\\).",
    ],
    teacher: {
      timing: ["Launch: 8 min", "Explore: 20 min", "Discuss and key ideas: 12 min", "Exit check: 5 min"],
      lookFors: [
        "Students comparing very different triangles (thin, right, obtuse) and seeing the same straight line.",
        "Students who see that the parallel line through \\(C\\) recreates the torn-corner picture.",
        "Students who check angle answers add to 180°.",
      ],
      misconceptions: [
        "Adding the exterior angle to all three interior angles.",
        "Using the adjacent interior angle instead of the two remote angles.",
        "Thinking a 'right triangle' can also be obtuse.",
      ],
      answers: [
        "A straight angle is 180°, so the three angles of every triangle add to 180°.",
        "The angles at \\(C\\) along the parallel line are equal to \\(\\angle A\\) and \\(\\angle B\\) (alternate interior), and the three angles form a straight line.",
        "Exterior angle \\(= 180 - \\angle B = \\angle A + \\angle C\\).",
        "\\(4x + 20 = 180\\), \\(x = 40\\): 40°, 80°, 60°; acute and scalene.",
        "No to both: two right or two obtuse angles already add to 180° or more.",
        "\\(x + (x + 30) = 130\\): 50°, 80°, and the third angle 50°.",
        "Exit 1: 65°",
        "Exit 2: 67°",
        "Exit 3: \\(5x + 5 = 90\\), \\(x = 17\\)",
      ],
    },
  },
  // ───────────────────────────── Unit 2 ─────────────────────────────
  {
    slug: "geo-translations-reflections",
    unit: 2,
    number: 5,
    title: "Slide and Flip",
    summary: "Translations and reflections on the coordinate plane",
    goals: [
      "I can translate a figure and write the rule as \\((x, y) \\to (x + a, y + b)\\).",
      "I can reflect a figure across the axes, horizontal and vertical lines, and \\(y = x\\).",
      "I can explain why translations and reflections keep lengths and angles the same.",
    ],
    launch:
      "A game designer drew a spaceship as triangle \\(ABC\\) with \\(A(1, 1)\\), \\(B(4, 1)\\) and \\(C(1, 3)\\). In the next frame the ship has moved to \\(A'(-3, 4)\\), \\(B'(0, 4)\\), \\(C'(-3, 6)\\). Describe the move in words, then as precisely as you can with numbers.",
    launchFigure: gridFigure({
      range: 7,
      polygons: [
        {
          pts: [
            [1, 1],
            [4, 1],
            [1, 3],
          ],
          labels: ["A", "B", "C"],
          shaded: true,
        },
        {
          pts: [
            [-3, 4],
            [0, 4],
            [-3, 6],
          ],
          labels: ["A'", "B'", "C'"],
          dashed: true,
        },
      ],
    }),
    explore: [
      "Write a rule for the launch move in the form \\((x, y) \\to (\\ldots, \\ldots)\\). Test it on all three vertices.",
      "Reflect triangle \\(ABC\\) across the \\(x\\)-axis. List the image vertices. What happens to the coordinates?",
      "Reflect triangle \\(ABC\\) across the \\(y\\)-axis, then across the line \\(y = x\\). Write a rule for each reflection.",
      "Reflect point \\((5, 2)\\) across the vertical line \\(x = 1\\). Explain how you found it without a formula.",
      "Find the length of \\(\\overline{AB}\\) and of its image after each move. What stays the same? What changes?",
      "Challenge: the point \\((2, -1)\\) maps to \\((2, 7)\\) under a reflection. What is the line of reflection?",
    ],
    discuss: [
      "How can you tell a translation from a reflection by looking at the figure? By looking at the coordinates?",
      "In a reflection, what is true about the segment joining a point to its image?",
      "Why are translations and reflections called rigid motions?",
    ],
    keyIdeas: [
      "A **transformation** maps every point of a pre-image to an image point, written \\(P \\to P'\\).",
      "A **translation** slides every point the same distance in the same direction: \\((x, y) \\to (x + a, y + b)\\).",
      "Reflections: across the \\(x\\)-axis \\((x, y) \\to (x, -y)\\); across the \\(y\\)-axis \\((x, y) \\to (-x, y)\\); across \\(y = x\\) \\((x, y) \\to (y, x)\\).",
      "The line of reflection is the **perpendicular bisector** of every segment joining a point to its image.",
      "**Rigid motions** keep lengths and angle measures the same. A reflection reverses orientation; a translation does not.",
    ],
    exitCheck: [
      "Translate \\((-2, 5)\\) by the rule \\((x, y) \\to (x + 6, y - 3)\\).",
      "Reflect \\((4, -7)\\) across the \\(y\\)-axis.",
      "Reflect \\((3, 1)\\) across the line \\(y = -2\\).",
    ],
    teacher: {
      timing: ["Launch: 7 min", "Explore: 22 min", "Discuss and key ideas: 11 min", "Exit check: 5 min"],
      lookFors: [
        "Students who count grid units from each vertex to the line of reflection.",
        "Students who test a rule on every vertex, not just one.",
        "Students who notice that the vertex labels go the opposite way around after a reflection.",
      ],
      misconceptions: [
        "Reflecting across the \\(x\\)-axis by changing the \\(x\\)-coordinate.",
        "Reflecting across \\(x = 1\\) as if it were the \\(y\\)-axis.",
        "Writing translation rules backward (image to pre-image).",
      ],
      answers: [
        "\\((x, y) \\to (x - 4, y + 3)\\)",
        "\\(A'(1, -1)\\), \\(B'(4, -1)\\), \\(C'(1, -3)\\); the \\(y\\)-coordinate changes sign.",
        "\\(y\\)-axis: \\((x, y) \\to (-x, y)\\); \\(y = x\\): \\((x, y) \\to (y, x)\\).",
        "\\((-3, 2)\\): the point is 4 units right of \\(x = 1\\), so the image is 4 units left.",
        "\\(AB = 3\\) before and after every move. Position (and for reflections, orientation) change.",
        "\\(y = 3\\), the horizontal line halfway between.",
        "Exit 1: \\((4, 2)\\)",
        "Exit 2: \\((-4, -7)\\)",
        "Exit 3: \\((3, -5)\\)",
      ],
    },
  },
  {
    slug: "geo-rotations",
    unit: 2,
    number: 6,
    title: "Spin Cycle",
    summary: "Rotations about the origin and rotational symmetry",
    goals: [
      "I can rotate a point 90°, 180° and 270° about the origin.",
      "I can describe a rotation by its center, angle and direction.",
      "I can find the angles of rotational symmetry of a regular polygon.",
    ],
    launch:
      "Put your pencil point on the origin of a grid and lay a straightedge from the origin to the point \\((4, 1)\\). Keeping the pencil fixed, turn the straightedge a quarter turn counterclockwise. Where does the end land? Try another quarter turn.",
    launchFigure: gridFigure({ range: 6, points: [{ p: [4, 1], label: "P" }], segments: [[[0, 0], [4, 1]]] }),
    explore: [
      "Record the images of \\((4, 1)\\) after 90°, 180° and 270° counterclockwise turns about the origin. Look for a pattern in the coordinates.",
      "Repeat with \\((-2, 5)\\). Write a rule for each of the three rotations.",
      "Why does a 90° rotation swap the coordinates? Draw the right triangle under the segment from the origin and watch what happens to its legs.",
      "Rotate triangle \\(ABC\\) with \\(A(1, 1)\\), \\(B(4, 1)\\), \\(C(1, 3)\\) by 180° about the origin. Is the image the same as reflecting across both axes? Explain.",
      "A regular hexagon spins about its center. What is the smallest turn that lands it exactly on itself? List all such turns less than 360°.",
      "Challenge: rotate \\((5, 3)\\) by 90° counterclockwise about the point \\((2, 1)\\).",
    ],
    discuss: [
      "Which rotations change the signs of the coordinates, and which also swap them?",
      "How is a 90° clockwise rotation related to a counterclockwise one?",
      "What stays the same in a rotation? Does the figure's orientation change?",
    ],
    keyIdeas: [
      "A **rotation** turns every point the same angle about a fixed **center**. Counterclockwise is the positive direction.",
      "About the origin: 90° \\((x, y) \\to (-y, x)\\); 180° \\((x, y) \\to (-x, -y)\\); 270° (or 90° clockwise) \\((x, y) \\to (y, -x)\\).",
      "Rotations are rigid motions: they keep distances from the center, lengths, angles and orientation.",
      "A figure has **rotational symmetry** if a turn of less than 360° maps it onto itself. A regular \\(n\\)-gon has symmetry turns that are multiples of \\(\\frac{360°}{n}\\).",
    ],
    exitCheck: [
      "Rotate \\((3, -2)\\) by 90° counterclockwise about the origin.",
      "Rotate \\((-5, 4)\\) by 180° about the origin.",
      "What is the smallest rotation that maps a regular octagon onto itself?",
    ],
    teacher: {
      timing: ["Launch: 8 min", "Explore: 20 min", "Discuss and key ideas: 12 min", "Exit check: 5 min"],
      lookFors: [
        "Students who use tracing paper or physically rotate the page.",
        "Students who connect the 90° rule to the right triangle turning onto its side.",
        "Students who check that the image stays the same distance from the origin.",
      ],
      misconceptions: [
        "Swapping coordinates without changing a sign: \\((4, 1) \\to (1, 4)\\) (that is a reflection across \\(y = x\\)).",
        "Mixing up clockwise and counterclockwise rules.",
        "Rotating about the origin when the center is another point.",
      ],
      answers: [
        "90°: \\((-1, 4)\\); 180°: \\((-4, -1)\\); 270°: \\((1, -4)\\).",
        "\\((-5, -2)\\), \\((2, -5)\\), \\((5, 2)\\); rules \\((-y, x)\\), \\((-x, -y)\\), \\((y, -x)\\).",
        "The horizontal leg becomes vertical and the vertical leg becomes horizontal, pointing left.",
        "\\(A'(-1, -1)\\), \\(B'(-4, -1)\\), \\(C'(-1, -3)\\). Yes: reflecting across both axes changes both signs, the same as the 180° rule.",
        "60°; turns of 60°, 120°, 180°, 240° and 300°.",
        "Relative to the center the point is \\((3, 2)\\); rotated it is \\((-2, 3)\\); the image is \\((0, 4)\\).",
        "Exit 1: \\((2, 3)\\)",
        "Exit 2: \\((5, -4)\\)",
        "Exit 3: 45°",
      ],
    },
  },
  {
    slug: "geo-congruence",
    unit: 2,
    number: 7,
    title: "Perfect Copies",
    summary: "Congruence through rigid motions and corresponding parts",
    goals: [
      "I can explain that two figures are congruent when a sequence of rigid motions maps one onto the other.",
      "I can write a congruence statement with the vertices in matching order.",
      "I can use corresponding parts of congruent figures to find unknown sides and angles.",
    ],
    launch:
      "A sticker of triangle \\(ABC\\) is peeled off and stuck back down somewhere else, maybe turned over. The new triangle is \\(PQR\\). Which sides and angles must still match? How could you tell which vertex of the new triangle came from \\(A\\)?",
    launchFigure: trianglePairFigure(
      [
        [0, 0],
        [6, 0],
        [1, 4],
      ],
      [
        [0, 0],
        [6, 0],
        [5, 4],
      ],
      { names1: ["A", "B", "C"], names2: ["Q", "P", "R"], sideTicks1: [1, 2, 3], sideTicks2: [1, 3, 2], arcs1: [1, 2, 0], arcs2: [2, 1, 0] },
    ),
    explore: [
      "Use the tick marks and arcs to match each vertex of \\(\\triangle ABC\\) with a vertex of \\(\\triangle PQR\\). Write the congruence statement \\(\\triangle ABC \\cong \\triangle \\_\\_\\_\\).",
      "Describe a sequence of rigid motions that could move \\(\\triangle ABC\\) onto its copy. Does your sequence need a reflection? How can you tell?",
      "If \\(\\triangle DEF \\cong \\triangle KLM\\), list all six pairs of corresponding parts.",
      "\\(\\triangle DEF \\cong \\triangle KLM\\), \\(DE = 12\\), \\(EF = 3x - 5\\) and \\(LM = 2x + 4\\). Find \\(x\\) and \\(EF\\).",
      "Kenji says \\(\\triangle ABC \\cong \\triangle QPR\\) and \\(\\triangle ABC \\cong \\triangle PQR\\) mean the same thing. Do you agree? Explain.",
      "Challenge: a dilation by a factor of 2 maps one triangle to another. Are the triangles congruent? Why or why not?",
    ],
    discuss: [
      "What does the order of the letters in a congruence statement tell you?",
      "Why do rigid motions always produce congruent figures?",
      "Which transformations do not produce congruent figures?",
    ],
    keyIdeas: [
      "Two figures are **congruent** if a sequence of rigid motions (translations, reflections, rotations) maps one onto the other.",
      "In a **congruence statement** like \\(\\triangle ABC \\cong \\triangle DEF\\), the order matches vertices: \\(A \\to D\\), \\(B \\to E\\), \\(C \\to F\\).",
      "**Corresponding parts** of congruent figures are congruent: \\(\\overline{AB} \\cong \\overline{DE}\\), \\(\\angle B \\cong \\angle E\\), and so on.",
      "Dilations change size, so they do not preserve congruence (unless the scale factor is 1).",
    ],
    exitCheck: [
      "\\(\\triangle RST \\cong \\triangle XYZ\\). Which side corresponds to \\(\\overline{ST}\\)? Which angle corresponds to \\(\\angle R\\)?",
      "\\(\\triangle RST \\cong \\triangle XYZ\\), \\(m\\angle R = 50\\)° and \\(m\\angle Y = 70\\)°. Find \\(m\\angle Z\\).",
      "Quadrilateral \\(ABCD \\cong WXYZ\\), \\(BC = 4x + 1\\) and \\(XY = 25\\). Find \\(x\\).",
    ],
    teacher: {
      timing: ["Launch: 7 min", "Explore: 21 min", "Discuss and key ideas: 12 min", "Exit check: 5 min"],
      lookFors: [
        "Students who match vertices using marks rather than position on the page.",
        "Students who notice the copy is 'flipped' (vertices go the other way around), so a reflection is needed.",
        "Students who use the congruence statement as a lookup table for corresponding parts.",
      ],
      misconceptions: [
        "Matching vertices by their position on the page instead of by the markings.",
        "Thinking any order of letters in a congruence statement is fine.",
        "Believing a dilation produces a congruent figure because the shape is the same.",
      ],
      answers: [
        "\\(\\triangle ABC \\cong \\triangle PQR\\) (\\(A \\to P\\), \\(B \\to Q\\), \\(C \\to R\\)).",
        "For example, reflect across a vertical line, then translate. A reflection is needed because the vertex order is reversed.",
        "\\(\\overline{DE} \\cong \\overline{KL}\\), \\(\\overline{EF} \\cong \\overline{LM}\\), \\(\\overline{DF} \\cong \\overline{KM}\\), \\(\\angle D \\cong \\angle K\\), \\(\\angle E \\cong \\angle L\\), \\(\\angle F \\cong \\angle M\\).",
        "\\(3x - 5 = 2x + 4\\), \\(x = 9\\), \\(EF = 22\\).",
        "No. The first says \\(A \\to Q\\), the second \\(A \\to P\\); they match different parts.",
        "No: every side doubles, so the triangles have the same shape but not the same size.",
        "Exit 1: \\(\\overline{YZ}\\); \\(\\angle X\\)",
        "Exit 2: \\(180 - 50 - 70 = 60\\)°",
        "Exit 3: \\(4x + 1 = 25\\), \\(x = 6\\)",
      ],
    },
  },
  {
    slug: "geo-triangle-congruence",
    unit: 2,
    number: 8,
    title: "Enough Is Enough",
    summary: "Proving triangles congruent with SSS, SAS, ASA, AAS and HL",
    goals: [
      "I can decide whether given information is enough to prove two triangles congruent.",
      "I can name the congruence criterion (SSS, SAS, ASA, AAS or HL) that applies.",
      "I can use congruent triangles and isosceles triangles to find unknown measures.",
    ],
    launch:
      "Each group gets three straws: 5 cm, 7 cm and 9 cm. Build a triangle. Now compare with another group. Could anyone build a triangle that is a different shape with the same three straws?",
    launchFigure: triangleFigure(
      [
        [0, 0],
        [9, 0],
        [57 / 18, Math.sqrt(25 - (57 / 18) ** 2)],
      ],
      { sides: ["9 cm", "7 cm", "5 cm"] },
    ),
    explore: [
      "Explain why three side lengths are enough to fix a triangle's shape (SSS).",
      "Build a triangle with sides 6 cm and 8 cm and a 40° angle between them. Can you build two different ones? Now put the 40° angle not between the sides. What happens?",
      "Test these: two angles and the side between them (ASA); two angles and a side not between them (AAS); three angles (AAA). Which are enough to guarantee congruence?",
      "In a right triangle, is knowing the hypotenuse and one leg enough? Why does the Pythagorean Theorem help?",
      "Triangle \\(ABC\\) has \\(AB = AC\\). Fold it so \\(B\\) lands on \\(C\\). What do you notice about \\(\\angle B\\) and \\(\\angle C\\)? Explain using congruent triangles.",
      "Challenge: \\(M\\) is the midpoint of \\(\\overline{AD}\\) and of \\(\\overline{BC}\\), where the segments cross. Prove \\(\\triangle AMB \\cong \\triangle DMC\\).",
    ],
    discuss: [
      "Why isn't SSA a congruence criterion? Show two different triangles that fit.",
      "Why isn't AAA enough? What does it guarantee instead?",
      "What 'free' information can you often find in a diagram (shared sides, vertical angles)?",
    ],
    keyIdeas: [
      "Triangles are congruent if they match by **SSS**, **SAS** (the angle is between the sides), **ASA** (the side is between the angles), **AAS**, or **HL** (right triangles: hypotenuse and leg).",
      "**SSA** and **AAA** are not enough to prove congruence.",
      "Look for shared sides (the **reflexive property**) and **vertical angles** in diagrams.",
      "**Isosceles triangle theorem:** if two sides of a triangle are congruent, the angles opposite them are congruent (and the converse is true).",
      "After proving triangles congruent, the remaining corresponding parts are congruent (CPCTC).",
    ],
    exitCheck: [
      "\\(\\overline{AB} \\cong \\overline{DE}\\), \\(\\angle B \\cong \\angle E\\) and \\(\\overline{BC} \\cong \\overline{EF}\\). Which criterion proves \\(\\triangle ABC \\cong \\triangle DEF\\)?",
      "An isosceles triangle has a vertex angle of 38°. Find each base angle.",
      "Why can't you conclude two triangles are congruent if all three pairs of angles are congruent?",
    ],
    teacher: {
      timing: ["Launch: 8 min", "Explore: 22 min", "Discuss and key ideas: 10 min", "Exit check: 5 min"],
      lookFors: [
        "Groups that build two different triangles for SSA (the swinging side).",
        "Students who mark diagrams with ticks and arcs before naming a criterion.",
        "Students who spot shared sides and vertical angles as given information.",
      ],
      misconceptions: [
        "Naming SAS when the angle is not between the two sides.",
        "Thinking AAA proves congruence.",
        "Placing base angles of an isosceles triangle at the wrong vertices.",
      ],
      answers: [
        "The three lengths can only close up one way: any triangle with those sides is a copy (possibly flipped).",
        "With the angle between, only one shape. With the angle not between, sometimes two shapes are possible.",
        "ASA and AAS work; AAA does not (same shape, any size).",
        "Yes: the hypotenuse and leg determine the other leg, so it becomes SSS.",
        "\\(\\angle B \\cong \\angle C\\). The fold line bisects \\(\\angle A\\), making two triangles congruent by SAS.",
        "\\(AM = DM\\), \\(BM = CM\\) (midpoint), \\(\\angle AMB \\cong \\angle DMC\\) (vertical angles), so SAS.",
        "Exit 1: SAS",
        "Exit 2: \\((180 - 38) \\div 2 = 71\\)°",
        "Exit 3: AAA gives the same shape but not necessarily the same size.",
      ],
    },
  },
];
