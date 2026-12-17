import type { Lesson } from "../types";

/**
 * AP Statistics, Units 1–2 (Exploring One-Variable Data, Exploring Two-Variable Data).
 * Units follow the order of the College Board course framework; all lessons, contexts
 * and data sets are original. Every lesson follows the same arc as the rest of MathIO:
 * launch, explore, discuss, key ideas, exit check.
 */
export const lessons: Lesson[] = [
  // ───────────────────────────── Unit 1 ─────────────────────────────
  {
    slug: "aps-categorical-data",
    unit: 1,
    number: 1,
    title: "What's in a Survey?",
    summary: "Individuals and variables, categorical versus quantitative data, and frequency tables",
    goals: [
      "I can identify the individuals and variables in a data set.",
      "I can classify a variable as categorical or quantitative.",
      "I can make and read frequency and relative frequency tables and bar graphs.",
    ],
    launch:
      "A school store manager surveys 8 customers and records, for each one: grade level, how they paid (cash, card or phone), number of items bought, and amount spent. Write down two questions the manager could answer with this data. Which of the four things recorded could you average? Which could you not?",
    explore: [
      "Sort these into two groups and name your groups: shoe size, favorite sport, number of pets, phone brand, minutes of sleep last night, zip code, jersey number, height.",
      "Your class decides that zip code and jersey number belong with favorite sport, even though they are numbers. Write a rule that explains why.",
      "Here is how 40 customers paid: cash 9, card 19, phone 12. Make a relative frequency table. What do the relative frequencies add to, and why?",
      "Sketch a bar graph of the payment data. Then sketch one where the vertical axis starts at 8 instead of 0. Which graph makes card payments look more dominant? Which is honest?",
      "At a second store, 30 of 150 customers paid with cash. Which store has a higher share of cash customers? Explain why comparing counts alone would mislead you.",
    ],
    discuss: [
      "What question can you ask yourself to decide whether a variable is categorical or quantitative?",
      "When two groups have different sizes, why do we compare relative frequencies instead of counts?",
      "What makes a bar graph misleading, and how would you fix it?",
    ],
    keyIdeas: [
      "**Individuals** are the people, animals or things described by a data set. A **variable** is a characteristic recorded for each individual.",
      "A **categorical variable** places individuals into groups. A **quantitative variable** takes number values for which arithmetic, like averaging, makes sense.",
      "A **frequency table** gives the count in each category. A **relative frequency table** gives the proportion or percent: \\(\\text{relative frequency} = \\frac{\\text{count}}{\\text{total}}\\). Relative frequencies add to 1 (or 100%).",
      "**Bar graphs** and **pie charts** display categorical data. Bars must start at zero so their heights compare fairly.",
    ],
    exitCheck: [
      "Is \"number of text messages sent yesterday\" categorical or quantitative? Is \"area code\" categorical or quantitative?",
      "In a survey of 250 students, 85 chose pizza as their favorite lunch. What is the relative frequency of pizza?",
      "Team A won 18 of 30 games. Team B won 22 of 40 games. Which team won a greater proportion of its games?",
    ],
    teacher: {
      timing: ["Launch: 7 min", "Explore: 22 min", "Discuss and key ideas: 11 min", "Exit check: 5 min"],
      lookFors: [
        "Students who justify zip code as categorical by asking \"would an average zip code mean anything?\"",
        "Groups who notice the truncated axis exaggerates differences and can say by how much.",
      ],
      misconceptions: [
        "Any variable recorded with numbers is quantitative.",
        "Comparing raw counts between groups of different sizes.",
        "Thinking a pie chart works for any data, even when the parts don't make up a whole.",
      ],
      answers: [
        "Quantitative: shoe size, number of pets, minutes of sleep, height. Categorical: favorite sport, phone brand, zip code, jersey number.",
        "A variable is quantitative only if arithmetic on its values (like finding an average) makes sense. Zip codes and jersey numbers are labels.",
        "Cash 0.225, card 0.475, phone 0.30. They add to 1 because every customer is in exactly one category.",
        "Starting at 8, the cash bar is 1 unit tall and the card bar 11 units, so card looks 11 times as common when it is only about twice as common. The graph starting at 0 is honest.",
        "First store: \\(9/40 = 0.225\\). Second store: \\(30/150 = 0.20\\). The first store has the higher share of cash customers, even though the second store has more cash customers (30 versus 9), because it has many more customers overall.",
        "Exit 1: Quantitative; categorical.",
        "Exit 2: \\(85/250 = 0.34\\)",
        "Exit 3: Team A: \\(0.60\\); Team B: \\(0.55\\). Team A.",
      ],
    },
  },
  {
    slug: "aps-describing-distributions",
    unit: 1,
    number: 2,
    title: "Shape, Center, Spread",
    summary: "Displaying quantitative data with dotplots, stemplots and histograms, and describing distributions",
    goals: [
      "I can make and read dotplots, stemplots and histograms.",
      "I can describe a distribution by its shape, center, variability and unusual features, in context.",
      "I can compare two distributions using comparative language.",
    ],
    launch:
      "Two coffee shops record how many minutes each of 15 customers waited. Shop A: 2, 3, 3, 4, 4, 4, 5, 5, 5, 5, 6, 6, 7, 8, 21. Shop B: 1, 2, 3, 4, 5, 6, 6, 7, 7, 8, 9, 10, 11, 12, 13. Which shop would you rather go to? What number would you use to describe a \"typical\" wait at each?",
    explore: [
      "Make a dotplot of each shop's wait times on the same scale.",
      "For Shop A, describe the shape. Is any value unusual? What might explain it?",
      "Make a stemplot of the following quiz averages for one class and include a key: 58, 62, 67, 71, 73, 74, 76, 78, 79, 81, 82, 84, 85, 88, 93, 97.",
      "Group the quiz averages into a histogram with classes 50–59, 60–69, 70–79, 80–89 and 90–99. What can you see in the stemplot that you cannot see in the histogram?",
      "Write a paragraph comparing the two coffee shops. Address shape, center, variability and outliers, and use phrases like \"greater than\" or \"about the same as.\"",
    ],
    discuss: [
      "When is a histogram a better choice than a dotplot? When is it worse?",
      "What does \"skewed right\" mean in terms of where most of the data sit and where the tail goes?",
      "Why is \"Shop A has a center of 5 and Shop B has a center of 7\" an incomplete comparison?",
    ],
    keyIdeas: [
      "A **distribution** tells what values a variable takes and how often it takes them.",
      "Describe a distribution with **SOCS**: **Shape** (symmetric, skewed left, skewed right; unimodal or bimodal), **Outliers** and other unusual features, **Center** (like the median), and **Spread** (variability, like the range). Always answer in context.",
      "A distribution is **skewed right** when its long tail stretches toward larger values, and **skewed left** when the tail stretches toward smaller values.",
      "When comparing distributions, use comparative words (\"greater than,\" \"less variable than\") for every feature, not just lists of numbers.",
    ],
    exitCheck: [
      "The ages at a children's birthday party are 6, 6, 7, 7, 7, 7, 8, 8, 34, 38. Describe the shape and any unusual features.",
      "A histogram of household incomes in a town has a long tail toward high incomes. What shape is it?",
      "Name one thing a stemplot shows that a histogram does not.",
    ],
    teacher: {
      timing: ["Launch: 8 min", "Explore: 22 min", "Discuss and key ideas: 10 min", "Exit check: 5 min"],
      lookFors: [
        "Students who describe the 21-minute wait as an outlier and offer a reason in context.",
        "Comparisons that use \"greater than\" or \"less than\" for both center and variability.",
      ],
      misconceptions: [
        "Naming skew by where the peak is rather than where the tail is.",
        "Describing a distribution without context (\"it's skewed right\" instead of \"wait times are skewed right\").",
        "Describing a histogram's bars instead of the distribution (\"it goes up then down\").",
      ],
      answers: [
        "Dotplots drawn on a common scale from 0 to 22.",
        "Shop A is roughly symmetric and mounded around 5 minutes, apart from a high outlier at 21 minutes (perhaps a large or unusual order).",
        "Stems 5 to 9: 5 | 8; 6 | 2 7; 7 | 1 3 4 6 8 9; 8 | 1 2 4 5 8; 9 | 3 7. Key: 7 | 3 means 73.",
        "Counts: 1, 2, 6, 5, 2. The stemplot keeps every individual value.",
        "Shop A is roughly symmetric with an outlier at 21; Shop B is roughly uniform. Shop A's median wait (5 min) is less than Shop B's (7 min). Ignoring the outlier, Shop A's waits are less variable (2 to 8 min) than Shop B's (1 to 13 min).",
        "Exit 1: Mostly children ages 6 to 8, with two high outliers (34 and 38, likely adults). The children's ages are roughly symmetric.",
        "Exit 2: Skewed right.",
        "Exit 3: The individual data values.",
      ],
    },
  },
  {
    slug: "aps-summary-statistics",
    unit: 1,
    number: 3,
    title: "Measuring Center and Variability",
    summary: "Mean, median, standard deviation, IQR, outliers and boxplots",
    goals: [
      "I can calculate and interpret the mean, median, standard deviation and IQR.",
      "I can use the \\(1.5 \\times IQR\\) rule to identify outliers and draw a boxplot.",
      "I can choose resistant measures when a distribution is skewed or has outliers.",
    ],
    launch:
      "Five friends earned these amounts at summer jobs: $1,800, $2,100, $2,300, $2,400, $2,600. A sixth friend, who started a lawn business, earned $14,000. Find the mean and median with and without the sixth friend. Which measure better describes a typical friend?",
    explore: [
      "Here are the number of minutes 9 students spent on homework: 15, 20, 25, 30, 35, 40, 45, 50, 120. Find the five-number summary.",
      "Find the IQR. Use the rule \\(Q_1 - 1.5 \\cdot IQR\\) and \\(Q_3 + 1.5 \\cdot IQR\\) to decide whether 120 is an outlier. Draw a boxplot.",
      "For the data 4, 6, 8, 10, 12, find the standard deviation by hand. Use a table with columns \\(x\\), \\(x - \\bar{x}\\) and \\((x - \\bar{x})^2\\).",
      "Without calculating, predict how the mean and standard deviation change if 5 is added to every value. What if every value is doubled? Check your predictions.",
      "Write one sentence interpreting the standard deviation from the previous task in context, if the values are customers served per hour.",
    ],
    discuss: [
      "Why did the mean move so much more than the median in the launch?",
      "What does a standard deviation of 0 tell you about the data?",
      "Why does adding a constant change the mean but not the standard deviation?",
    ],
    keyIdeas: [
      "The **mean** \\(\\bar{x} = \\frac{\\sum x}{n}\\) is the balance point. The **median** is the middle value of the ordered data. The median is **resistant** to outliers; the mean is not.",
      "The **five-number summary** is minimum, \\(Q_1\\), median, \\(Q_3\\), maximum. \\(Q_1\\) and \\(Q_3\\) are the medians of the lower and upper halves. \\(IQR = Q_3 - Q_1\\) is the spread of the middle half and is resistant.",
      "A value is an **outlier** if it is below \\(Q_1 - 1.5 \\cdot IQR\\) or above \\(Q_3 + 1.5 \\cdot IQR\\).",
      "The **standard deviation** \\(s_x = \\sqrt{\\frac{\\sum (x - \\bar{x})^2}{n - 1}}\\) measures the typical distance of values from the mean. Interpret it as: \"the values typically vary by about \\(s_x\\) from the mean.\"",
      "Adding a constant to every value shifts measures of center but not variability. Multiplying every value by a positive constant multiplies both center and variability by that constant.",
    ],
    exitCheck: [
      "Find the median and IQR of 3, 7, 8, 10, 12, 15, 21, 30.",
      "Is 30 an outlier in that data set? Show your fences.",
      "The mean of a set of test scores is 72 with standard deviation 8. Every score is raised by 5 points. What are the new mean and standard deviation?",
    ],
    teacher: {
      timing: ["Launch: 7 min", "Explore: 23 min", "Discuss and key ideas: 10 min", "Exit check: 5 min"],
      lookFors: [
        "Students who leave the median out of both halves when \\(n\\) is odd, matching calculator output.",
        "Interpretations of standard deviation that include \"typically,\" \"from the mean\" and context.",
      ],
      misconceptions: [
        "Forgetting to sort the data before finding the median.",
        "Thinking an outlier must be removed, or that any value far from the rest is automatically an outlier without checking fences.",
        "Believing adding a constant to every value increases the spread.",
      ],
      answers: [
        "Min 15, \\(Q_1 = 22.5\\), median 35, \\(Q_3 = 47.5\\), max 120.",
        "\\(IQR = 25\\); fences: \\(-15\\) and \\(85\\). 120 is an outlier. The boxplot whisker ends at 50, with 120 plotted separately.",
        "\\(\\bar{x} = 8\\); squared deviations 16, 4, 0, 4, 16 add to 40; \\(s_x = \\sqrt{40/4} = \\sqrt{10} \\approx 3.16\\).",
        "Adding 5: mean 13, standard deviation still 3.16. Doubling: mean 16, standard deviation 6.32.",
        "The number of customers served per hour typically varies by about 3.16 from the mean of 8 customers.",
        "Exit 1: Median 11, \\(Q_1 = 7.5\\), \\(Q_3 = 18\\), \\(IQR = 10.5\\).",
        "Exit 2: Upper fence \\(18 + 15.75 = 33.75\\). 30 is not an outlier.",
        "Exit 3: Mean 77, standard deviation 8.",
      ],
    },
  },
  {
    slug: "aps-normal-distributions",
    unit: 1,
    number: 4,
    title: "How Unusual Is That?",
    summary: "Percentiles, z-scores, the empirical rule and normal distribution calculations",
    goals: [
      "I can find and interpret a percentile and a z-score.",
      "I can use the 68–95–99.7 rule to estimate proportions in a normal distribution.",
      "I can find proportions and values in a normal distribution using a table or technology.",
    ],
    launch:
      "Jada scored 82 on a history test where the class mean was 74 and the standard deviation was 4. Marcus scored 88 on a biology test where the class mean was 80 and the standard deviation was 10. Who did better compared with their own class? Argue for your answer.",
    explore: [
      "For each student, find how many standard deviations their score is above the class mean. Does this settle the argument?",
      "Heights of adult women in a country are approximately normal with mean 64 inches and standard deviation 2.5 inches. Sketch the curve and mark the mean and 1, 2 and 3 standard deviations on each side.",
      "Use the 68–95–99.7 rule to estimate the percent of women taller than 69 inches and the percent between 61.5 and 66.5 inches.",
      "Find the proportion of women shorter than 60 inches. Show the z-score, the area you found, and a labeled sketch.",
      "How tall must a woman be to be in the tallest 10%? Work backward from an area to a z-score to a height.",
    ],
    discuss: [
      "What does a negative z-score mean? A z-score of 0?",
      "When can you use the empirical rule, and when do you need a table or technology?",
      "What is the difference between finding a proportion from a value and finding a value from a proportion?",
    ],
    keyIdeas: [
      "The \\(p\\)th **percentile** is the value with \\(p\\%\\) of the data less than or equal to it.",
      "A **z-score** tells how many standard deviations a value is from the mean: \\(z = \\frac{x - \\mu}{\\sigma}\\). Positive z-scores are above the mean, negative below.",
      "In a **normal distribution**, about 68% of values fall within 1 standard deviation of the mean, 95% within 2, and 99.7% within 3 (the **empirical rule**).",
      "To find a proportion: standardize with a z-score, then find the area with a table or technology. To find a value: find the z-score with the given area, then solve \\(x = \\mu + z\\sigma\\).",
      "Every normal calculation needs: the distribution and its parameters, the boundary and area of interest (a sketch), the answer, and a conclusion in context.",
    ],
    exitCheck: [
      "A test has mean 70 and standard deviation 6. Find the z-score of a score of 61 and interpret it.",
      "Battery lives are normal with mean 40 hours and standard deviation 3 hours. About what percent last more than 46 hours?",
      "For the same batteries, what proportion last between 38 and 44 hours?",
    ],
    teacher: {
      timing: ["Launch: 6 min", "Explore: 24 min", "Discuss and key ideas: 10 min", "Exit check: 5 min"],
      lookFors: [
        "Sketches with the mean labeled, the boundary marked and the area of interest shaded before any calculation.",
        "Students who check whether an answer is reasonable from the sketch (an area to the right of a value above the mean must be under 0.5).",
      ],
      misconceptions: [
        "Using the table's area to the left when the question asks for area to the right.",
        "Forgetting that \\(z\\) is in standard deviations, not in the original units.",
        "Applying the empirical rule to distributions that are clearly not normal.",
      ],
      answers: [
        "Jada: \\(z = 2\\). Marcus: \\(z = 0.8\\). Jada did better relative to her class.",
        "Marks at 56.5, 59, 61.5, 64, 66.5, 69, 71.5.",
        "Taller than 69 (2 SD above): about 2.5%. Between 61.5 and 66.5 (within 1 SD): about 68%.",
        "\\(z = \\frac{60 - 64}{2.5} = -1.6\\); area to the left \\(\\approx 0.0548\\). About 5.5% of women are shorter than 60 inches.",
        "\\(z \\approx 1.28\\); \\(x = 64 + 1.28(2.5) \\approx 67.2\\) inches.",
        "Exit 1: \\(z = -1.5\\): the score is 1.5 standard deviations below the mean.",
        "Exit 2: 46 is 2 SD above the mean, so about 2.5%.",
        "Exit 3: \\(z = -0.67\\) to \\(z = 1.33\\); proportion \\(\\approx 0.656\\).",
      ],
    },
  },

  // ───────────────────────────── Unit 2 ─────────────────────────────
  {
    slug: "aps-two-way-tables",
    unit: 2,
    number: 5,
    title: "Is There an Association?",
    summary: "Two-way tables, marginal, joint and conditional relative frequencies, and association",
    goals: [
      "I can calculate marginal, joint and conditional relative frequencies from a two-way table.",
      "I can use conditional relative frequencies and segmented bar graphs to decide whether two categorical variables are associated.",
    ],
    launch:
      "A gym asks 200 members whether they mostly work out in the morning or the evening, and whether they renewed their membership. 90 of the 120 morning members renewed, and 48 of the 80 evening members renewed. More morning members renewed. Does that mean morning members are more likely to renew?",
    explore: [
      "Organize the launch data in a two-way table with row and column totals.",
      "What proportion of all members renewed? What proportion of all members are evening members who renewed? Name each kind of proportion.",
      "Find the proportion of morning members who renewed and the proportion of evening members who renewed. Draw a segmented bar graph comparing the two groups.",
      "Is there an association between workout time and renewing? Explain using your conditional relative frequencies.",
      "Change the evening row so there is no association at all. What must be true of your new table?",
    ],
    discuss: [
      "Why do the questions \"what proportion of renewers are morning members?\" and \"what proportion of morning members renewed?\" have different answers?",
      "What would a segmented bar graph look like if there were no association?",
      "Does an association prove that working out in the morning causes people to renew?",
    ],
    keyIdeas: [
      "A **two-way table** shows counts for two categorical variables. A **marginal** relative frequency uses a row or column total over the table total. A **joint** relative frequency uses one cell over the table total.",
      "A **conditional relative frequency** uses one cell over its row (or column) total: it describes one variable among individuals with a given value of the other.",
      "Two variables have an **association** if knowing the value of one helps predict the other: the conditional relative frequencies differ across groups.",
      "Association does not imply causation.",
    ],
    exitCheck: [
      "In a survey, 60 of 150 teens and 30 of 100 adults prefer texting to calling. What proportion of teens prefer texting? Of adults?",
      "Using the same data, what proportion of all 250 people are teens who prefer texting?",
      "Is there an association between age group and preferring texting? Explain.",
    ],
    teacher: {
      timing: ["Launch: 6 min", "Explore: 24 min", "Discuss and key ideas: 10 min", "Exit check: 5 min"],
      lookFors: [
        "Students who write the denominator in words before dividing (\"out of all morning members\").",
        "Segmented bar graphs where each bar adds to 100%.",
      ],
      misconceptions: [
        "Comparing counts instead of conditional proportions.",
        "Confusing \\(P(\\text{morning} \\mid \\text{renewed})\\) with \\(P(\\text{renewed} \\mid \\text{morning})\\).",
        "Concluding causation from an association.",
      ],
      answers: [
        "Morning: 90 renewed, 30 did not, total 120. Evening: 48 renewed, 32 did not, total 80. Totals: 138 renewed, 62 did not, 200.",
        "Marginal: \\(138/200 = 0.69\\). Joint: \\(48/200 = 0.24\\).",
        "Morning: \\(90/120 = 0.75\\). Evening: \\(48/80 = 0.60\\).",
        "Yes. 75% of morning members renewed compared with 60% of evening members, so knowing workout time helps predict renewal.",
        "The evening row must also have 75% renewing, for example 60 renewed and 20 did not.",
        "Exit 1: Teens 0.40; adults 0.30.",
        "Exit 2: \\(60/250 = 0.24\\)",
        "Exit 3: Yes. A greater proportion of teens (0.40) than adults (0.30) prefer texting.",
      ],
    },
  },
  {
    slug: "aps-scatterplots-correlation",
    unit: 2,
    number: 6,
    title: "Moving Together",
    summary: "Explanatory and response variables, describing scatterplots, and the correlation coefficient",
    goals: [
      "I can identify explanatory and response variables and make a scatterplot.",
      "I can describe a scatterplot by direction, form, strength and unusual features, in context.",
      "I can interpret the correlation \\(r\\) and explain its properties and limits.",
    ],
    launch:
      "A food truck owner records the high temperature and the number of iced drinks sold on 6 days: (62, 18), (70, 31), (75, 35), (81, 44), (86, 50), (92, 61). Which variable do you think helps explain the other? Plot the points. What do you notice?",
    explore: [
      "Describe the relationship in the launch: direction, form, strength and any unusual features. Use context.",
      "Sort these four descriptions from strongest to weakest: \\(r = 0.45\\), \\(r = -0.92\\), \\(r = 0.08\\), \\(r = -0.60\\).",
      "Convert the temperatures to Celsius using \\(C = \\frac{5}{9}(F - 32)\\). Without recalculating, what happens to \\(r\\)? Why?",
      "Make a scatterplot of five points that lie on a perfect U-shaped curve. Estimate \\(r\\). What does this tell you about what \\(r\\) measures?",
      "A city finds a strong positive correlation between ice cream sales and drowning incidents. Explain why this does not mean ice cream causes drowning.",
    ],
    discuss: [
      "Why must you look at a scatterplot before trusting \\(r\\)?",
      "Why doesn't \\(r\\) change when units change, or when you switch \\(x\\) and \\(y\\)?",
      "What could explain a strong correlation without causation?",
    ],
    keyIdeas: [
      "An **explanatory variable** may help predict or explain changes in a **response variable**. Plot explanatory on the horizontal axis.",
      "Describe a scatterplot with **direction** (positive or negative), **form** (linear or curved), **strength** (how closely points follow the form) and **unusual features** (outliers, clusters), in context.",
      "The **correlation** \\(r\\) measures the direction and strength of a **linear** relationship. \\(-1 \\le r \\le 1\\); values near \\(\\pm 1\\) are strong and near 0 are weak.",
      "\\(r\\) has no units, does not change when units change or when \\(x\\) and \\(y\\) are switched, and is not resistant to outliers. It says nothing about curved relationships.",
      "Correlation does not imply causation: a **lurking variable** may affect both.",
    ],
    exitCheck: [
      "For the variables \"hours studied\" and \"exam score,\" which is explanatory?",
      "A scatterplot of car age and value has \\(r = -0.88\\). Describe the relationship.",
      "If every car's age were measured in months instead of years, what would \\(r\\) be?",
    ],
    teacher: {
      timing: ["Launch: 7 min", "Explore: 22 min", "Discuss and key ideas: 11 min", "Exit check: 5 min"],
      lookFors: [
        "Descriptions that include all four features and the variable names.",
        "Students who argue the U-shaped plot has \\(r\\) near 0 even though the relationship is perfect.",
      ],
      misconceptions: [
        "Thinking \\(r = -0.9\\) is weaker than \\(r = 0.5\\) because it is negative.",
        "Using \\(r\\) to describe a curved relationship.",
        "Reading strong correlation as causation.",
      ],
      answers: [
        "Strong, positive, linear relationship between temperature and iced drinks sold, with no unusual points.",
        "\\(-0.92\\), \\(-0.60\\), \\(0.45\\), \\(0.08\\).",
        "\\(r\\) stays the same, because a linear change of units does not change how closely points follow a line.",
        "\\(r\\) is close to 0 (exactly 0 for a symmetric U). \\(r\\) only measures linear association.",
        "Hot weather is a lurking variable that increases both ice cream sales and swimming.",
        "Exit 1: Hours studied.",
        "Exit 2: Strong, negative, linear: older cars tend to be worth less.",
        "Exit 3: Still \\(-0.88\\).",
      ],
    },
  },
  {
    slug: "aps-least-squares-regression",
    unit: 2,
    number: 7,
    title: "The Best Line",
    summary: "Regression lines, predictions, residuals, interpreting slope and intercept, and the least-squares line",
    goals: [
      "I can use a regression line to make predictions and calculate residuals.",
      "I can interpret the slope and y-intercept of a regression line in context.",
      "I can find the least-squares regression line from summary statistics.",
    ],
    launch:
      "Two classmates fit lines to the food truck data from last lesson. Ari's line is \\(\\hat{y} = -60 + 1.3x\\) and Bea's line is \\(\\hat{y} = -52 + 1.2x\\), where \\(x\\) is temperature and \\(\\hat{y}\\) is predicted drinks sold. On the 81-degree day, 44 drinks were sold. Whose line predicts that day better?",
    explore: [
      "For each line, find the predicted value and the residual (actual minus predicted) for every one of the 6 days.",
      "Square each residual and add them up for each line. Which line has the smaller sum? Why do we square residuals instead of just adding them?",
      "Interpret the slope of Bea's line in context. Then interpret the y-intercept. Does the intercept make sense?",
      "Given \\(\\bar{x} = 77.7\\), \\(s_x = 10.9\\), \\(\\bar{y} = 39.8\\), \\(s_y = 15.1\\) and \\(r = 0.996\\), use \\(b = r\\frac{s_y}{s_x}\\) and \\(a = \\bar{y} - b\\bar{x}\\) to find the least-squares line.",
      "Use the least-squares line to predict sales at 40 degrees. Should the owner trust this prediction? Explain.",
    ],
    discuss: [
      "What does a positive residual tell you? A negative one?",
      "Why does the least-squares line always pass through \\((\\bar{x}, \\bar{y})\\)?",
      "What is extrapolation and why is it risky?",
    ],
    keyIdeas: [
      "A **regression line** \\(\\hat{y} = a + bx\\) predicts the response \\(\\hat{y}\\) from the explanatory variable \\(x\\).",
      "**Slope:** for each 1-unit increase in \\(x\\), the predicted \\(y\\) changes by \\(b\\). **Intercept:** when \\(x = 0\\), the predicted \\(y\\) is \\(a\\) (which may not make sense in context).",
      "A **residual** is \\(y - \\hat{y}\\), actual minus predicted. A positive residual means the point is above the line; the model underpredicted.",
      "The **least-squares regression line** makes the sum of squared residuals as small as possible. \\(b = r\\frac{s_y}{s_x}\\) and \\(a = \\bar{y} - b\\bar{x}\\); it passes through \\((\\bar{x}, \\bar{y})\\).",
      "**Extrapolation**, predicting outside the range of the \\(x\\)-values in the data, is often unreliable.",
    ],
    exitCheck: [
      "The line \\(\\hat{y} = 12 + 3.5x\\) predicts a plant's height in cm from weeks of growth. Predict the height at 6 weeks.",
      "A plant at 6 weeks is 30 cm tall. Find and interpret its residual.",
      "Interpret the slope of the line in context.",
    ],
    teacher: {
      timing: ["Launch: 7 min", "Explore: 24 min", "Discuss and key ideas: 9 min", "Exit check: 5 min"],
      lookFors: [
        "Interpretations that use \"predicted\" and avoid deterministic language.",
        "Students who notice residuals for any reasonable line roughly cancel, motivating squaring.",
      ],
      misconceptions: [
        "Computing residuals as predicted minus actual.",
        "Interpreting slope without \"predicted\": \"drinks increase by 1.2.\"",
        "Trusting predictions far outside the data.",
      ],
      answers: [
        "At 81 degrees: Ari predicts 45.3 (residual \\(-1.3\\)); Bea predicts 45.2 (residual \\(-1.2\\)). Bea's line is slightly closer for that day.",
        "Ari: residuals \\(-2.6, 0, -2.5, -1.3, -1.8, 1.4\\), sum of squares about 19.9. Bea: \\(-4.4, -1, -3, -1.2, -1.2, 2.6\\), sum about 39.0. Ari's line fits better overall. Squaring stops positive and negative residuals from cancelling.",
        "Slope: for each additional degree, predicted drinks sold increase by 1.2. Intercept: at 0 degrees, predicted sales are \\(-52\\) drinks, which is impossible and far outside the data.",
        "\\(b \\approx 0.996(15.1/10.9) \\approx 1.38\\); \\(a \\approx 39.8 - 1.38(77.7) \\approx -67.4\\). \\(\\hat{y} = -67.4 + 1.38x\\).",
        "\\(\\hat{y} \\approx -12.2\\) drinks. Not trustworthy: 40 degrees is far outside the observed temperatures (extrapolation), and negative sales are impossible.",
        "Exit 1: \\(12 + 3.5(6) = 33\\) cm.",
        "Exit 2: \\(30 - 33 = -3\\): the plant is 3 cm shorter than the line predicts.",
        "Exit 3: For each additional week, the predicted height increases by 3.5 cm.",
      ],
    },
  },
  {
    slug: "aps-residuals-fit",
    unit: 2,
    number: 8,
    title: "How Good Is the Fit?",
    summary: "Residual plots, the coefficient of determination, the standard deviation of residuals, and influential points",
    goals: [
      "I can use a residual plot to decide whether a linear model is appropriate.",
      "I can interpret \\(r^2\\) and \\(s\\) in context.",
      "I can identify outliers, high-leverage points and influential points in regression.",
    ],
    launch:
      "A phone's battery percentage is recorded every 30 minutes while streaming video: 100, 88, 77, 67, 58, 50, 43. A line fits these points with \\(r = -0.99\\). A classmate says, \"\\(r\\) is almost \\(-1\\), so a line is the perfect model.\" Plot the points and the residuals from a line. Do you agree?",
    explore: [
      "The least-squares line for the launch data is \\(\\hat{y} = 97.5 - 0.317x\\), where \\(x\\) is minutes. Find the residual at each time and plot residuals against \\(x\\). Describe the pattern.",
      "Compare with this residual list from a different model: \\(1.2, -0.8, 0.3, -1.1, 0.9, -0.4, 0.1\\). Which residual plot suggests a good model? Why?",
      "For a data set, the variance of \\(y\\) is 400 and the variance of the residuals is 100. What fraction of the variability in \\(y\\) is not explained by the line? What is \\(r^2\\)?",
      "A line predicting rent from apartment size has \\(r^2 = 0.72\\) and \\(s = 140\\) dollars. Interpret each in context.",
      "Add the point \\((300, 10)\\) to the launch data. Is it an outlier, a high-leverage point, or both? Predict what it does to the slope and to \\(r\\).",
    ],
    discuss: [
      "Why can a residual plot reveal a curve that a scatterplot or \\(r\\) hides?",
      "What does \\(r^2\\) measure that \\(r\\) does not say directly?",
      "What makes a point influential?",
    ],
    keyIdeas: [
      "A **residual plot** graphs residuals against \\(x\\). A linear model is appropriate when the residual plot shows **no leftover pattern**: random scatter around 0. A curved pattern means a curved model would fit better.",
      "The **coefficient of determination** \\(r^2\\) is the proportion of the variation in \\(y\\) that is explained by the linear model with \\(x\\).",
      "The **standard deviation of the residuals** \\(s\\) is the typical size of a prediction error: actual \\(y\\) values typically differ from predicted values by about \\(s\\).",
      "An **outlier** in regression has a large residual. A **high-leverage point** has an \\(x\\)-value far from \\(\\bar{x}\\). A point is **influential** if removing it changes the slope, intercept or \\(r\\) substantially; high-leverage points are often influential.",
      "The sum (and mean) of the residuals from a least-squares line is always 0.",
    ],
    exitCheck: [
      "A model has \\(r = 0.8\\). What percent of the variation in the response is explained by the model?",
      "A residual plot shows a clear U shape. Is a linear model appropriate? Explain.",
      "A line predicting sale price from square footage has \\(s = 12{,}000\\) dollars. Interpret \\(s\\).",
    ],
    teacher: {
      timing: ["Launch: 8 min", "Explore: 22 min", "Discuss and key ideas: 10 min", "Exit check: 5 min"],
      lookFors: [
        "Students who say \"no pattern\" rather than \"the residuals are small\" when judging a residual plot.",
        "Interpretations of \\(r^2\\) that name both variables and use the phrase \"explained by the linear model.\"",
      ],
      misconceptions: [
        "Believing a large \\(|r|\\) guarantees a linear model is appropriate.",
        "Interpreting \\(r^2\\) as the percent of points on the line, or as a probability.",
        "Thinking every outlier is influential.",
      ],
      answers: [
        "Residuals at 0, 30, ..., 180 minutes: \\(2.5, 0, -1.5, -2.0, -1.5, 0, 2.5\\). A clear U-shaped pattern: the battery drains faster at first, so a line is not the best model.",
        "The second list: random scatter around 0 with no pattern.",
        "\\(100/400 = 0.25\\) is unexplained, so \\(r^2 = 0.75\\).",
        "\\(r^2\\): 72% of the variation in rent is explained by the linear model with apartment size. \\(s\\): actual rents typically differ from predicted rents by about $140.",
        "Both. Its x-value of 300 minutes is far beyond the others (high leverage), and the line predicts about 2.5%, so its residual of 7.5 is much larger than any other (an outlier). Because it continues the curve's flattening, it pulls the right end of the line up, making the slope less steep and weakening \\(r\\).",
        "Exit 1: \\(0.8^2 = 0.64\\), so 64%.",
        "Exit 2: No. The U shape is leftover pattern, so a curved model would fit better.",
        "Exit 3: Actual sale prices typically differ from the prices predicted by the line by about $12,000.",
      ],
    },
  },
];
