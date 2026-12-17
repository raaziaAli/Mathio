import type { Lesson } from "../types";

/**
 * Statistics (regular, non-AP), Units 1–2. Every lesson follows the same arc:
 * launch (a low-floor problem), explore (group work), discuss (pull out the idea),
 * key ideas (formalize together), exit check (individual).
 *
 * Lesson slugs start with "stats-" so they never collide with other courses
 * (question templates are matched to lessons by slug).
 */
export const lessons: Lesson[] = [
  // ───────────────────────────── Unit 1 ─────────────────────────────
  {
    slug: "stats-data-types",
    unit: 1,
    number: 1,
    title: "What's the Question?",
    summary: "Statistical questions, individuals and variables, categorical and quantitative data",
    goals: [
      "I can tell whether a question is a statistical question.",
      "I can identify the individuals and the variables in a data set.",
      "I can classify a variable as categorical or quantitative.",
    ],
    launch:
      "Sort these four questions into two groups, and name your groups: (a) How tall is our principal? (b) How tall are the students at our school? (c) How many hours did you sleep last night? (d) How many hours do students in our class usually sleep on a school night?",
    explore: [
      "What do questions (b) and (d) have in common that (a) and (c) do not? Write a one-sentence rule for telling the two kinds apart.",
      "Rewrite each of these as a question that needs data from many people: \"What is your favorite fruit?\" and \"How long is your commute?\"",
      "An animal shelter keeps a record for each pet it takes in: species, age in months, weight in pounds, color, and whether it has been adopted. What are the individuals? List the variables and sort them into two groups.",
      "Jersey numbers are numbers. Is \"jersey number\" a categorical or quantitative variable? Explain using the question: does it make sense to find the average?",
      "Write a three-question class survey: one question that gives categorical data and two that give quantitative data. Trade with another group and check each other's classifications.",
    ],
    discuss: [
      "What makes a question statistical? Where does the variability come from?",
      "How did you decide whether a variable was categorical or quantitative?",
      "Can the same topic, like sleep, give both kinds of variables? How?",
    ],
    keyIdeas: [
      "A **statistical question** expects an answer that varies, so it is answered with data from many individuals. \"How tall are students at our school?\" is statistical; \"How tall is the principal?\" is not.",
      "The **individuals** are the people, animals or things described by a data set. A **variable** is a characteristic recorded for each individual.",
      "A **categorical** variable places each individual into a group, like species or color. A **quantitative** variable is a number measured or counted, where arithmetic like averaging makes sense, like weight.",
      "Numbers used as labels, such as zip codes or jersey numbers, are categorical.",
    ],
    exitCheck: [
      "Is \"How many text messages did students at our school send yesterday?\" a statistical question? Explain.",
      "A coach records each runner's name, grade level, mile time and shoe brand. Which variables are quantitative?",
      "Is \"area code\" categorical or quantitative?",
    ],
    teacher: {
      timing: ["Launch: 7 min", "Explore: 22 min", "Discuss and key ideas: 11 min", "Exit check: 5 min"],
      lookFors: [
        "Groups who notice that statistical questions expect many different answers. Ask them where the variation comes from.",
        "Students who test whether averaging makes sense before deciding a variable is quantitative.",
      ],
      misconceptions: [
        "Thinking any variable recorded with digits is quantitative (zip codes, jersey numbers).",
        "Confusing the individuals with the variables: answering \"weight\" when asked who or what is described.",
        "Thinking a question is statistical just because the answer is a number.",
      ],
      answers: [
        "(b) and (d) expect answers that vary from person to person, so they need data from many individuals; (a) and (c) have one answer.",
        "Sample answers: \"What fruits do students in our class prefer?\" and \"How long are the commutes of teachers at our school?\"",
        "Individuals: the pets. Categorical: species, color, adopted (yes or no). Quantitative: age in months, weight in pounds.",
        "Categorical. The numbers are labels; an average jersey number has no meaning.",
        "Answers vary.",
        "Exit 1: Yes. Different students sent different numbers of texts, so we need data from many students.",
        "Exit 2: Grade level (as a count of years) and mile time. Grade level can be treated as categorical too; accept either with a reason.",
        "Exit 3: Categorical.",
      ],
    },
  },
  {
    slug: "stats-displays",
    unit: 1,
    number: 2,
    title: "Picture the Commute",
    summary: "Bar charts, dot plots and histograms, relative frequency, and describing shape",
    goals: [
      "I can choose an appropriate display for categorical or quantitative data.",
      "I can make a dot plot and a histogram and compute relative frequencies.",
      "I can describe a distribution's shape, center, spread and unusual features.",
    ],
    launch:
      "Twenty students recorded how many minutes it takes them to get to school: 5, 8, 10, 10, 12, 12, 12, 15, 15, 15, 15, 18, 20, 20, 22, 25, 30, 35, 40, 55. Without making a graph, what would you say is a typical commute? What makes this hard to see?",
    explore: [
      "Make a dot plot of the commute times. Where do the values pile up? Is any value far from the rest?",
      "Make a histogram with bins 0–9, 10–19, 20–29, and so on. How many students are in each bin?",
      "What percent of the students have a commute of 10–19 minutes? This is a **relative frequency**.",
      "The same students said how they get to school: walk 4, bus 7, car 6, bike 3. Make a bar chart and find the relative frequency of each category. Why would a histogram not work here?",
      "Describe the commute distribution to someone who cannot see your graph. Use the words shape, center, spread and outlier.",
    ],
    discuss: [
      "What does the dot plot show that the histogram hides? What does the histogram show more clearly?",
      "Why is the commute distribution stretched out to the right? What real-world reason could explain it?",
      "When would relative frequencies be more useful than counts?",
    ],
    keyIdeas: [
      "Display **categorical** data with a bar chart or pie chart. Display **quantitative** data with a dot plot, histogram or box plot.",
      "A **histogram** groups quantitative values into equal-width bins; the bars touch because the number line is continuous.",
      "**Relative frequency** = count ÷ total. It is often written as a percent.",
      "Describe a distribution by its **shape** (symmetric, skewed right, skewed left, uniform), **center**, **spread**, and any **outliers** or gaps, always in context.",
      "A distribution is **skewed right** when the long tail stretches toward larger values, and **skewed left** when the tail stretches toward smaller values.",
    ],
    exitCheck: [
      "Which display fits the variable \"favorite music genre\": a bar chart or a histogram?",
      "In a survey of 40 people, 14 said they prefer tea. What is the relative frequency, as a percent?",
      "A histogram has tall bars on the right and a long tail stretching to the left. Describe its shape.",
    ],
    teacher: {
      timing: ["Launch: 6 min", "Explore: 24 min", "Discuss and key ideas: 10 min", "Exit check: 5 min"],
      lookFors: [
        "Students who use a consistent scale on the dot plot, including the empty space before 55.",
        "Groups who connect the long right tail to a real reason (a few students live far away).",
      ],
      misconceptions: [
        "Naming the skew by where the peak is instead of where the tail is.",
        "Leaving gaps between histogram bars or using unequal bin widths.",
        "Making a histogram of the transportation data, treating categories as numbers.",
      ],
      answers: [
        "Values pile up from 10 to 20 minutes; 55 is far from the rest.",
        "0–9: 2, 10–19: 10, 20–29: 4, 30–39: 2, 40–49: 1, 50–59: 1.",
        "\\(10 \\div 20 = 50\\%\\).",
        "Walk 20%, bus 35%, car 30%, bike 15%. The variable is categorical, so there is no number line to bin.",
        "Skewed right, with most commutes between 10 and 20 minutes (center about 15 minutes), ranging from 5 to 55 minutes. The 55-minute commute is a possible outlier.",
        "Exit 1: A bar chart.",
        "Exit 2: \\(14 \\div 40 = 35\\%\\).",
        "Exit 3: Skewed left.",
      ],
    },
  },
  {
    slug: "stats-center",
    unit: 1,
    number: 3,
    title: "The Typical Paycheck",
    summary: "Mean, median and mode, and how outliers and skew affect them",
    goals: [
      "I can find the mean and median of a data set, including from a frequency table.",
      "I can explain how an outlier affects the mean and the median.",
      "I can choose the better measure of center for a distribution.",
    ],
    launch:
      "Five friends with summer jobs earn $12, $13, $13, $14 and $15 per hour. What is a typical hourly wage for the group? Then a sixth friend joins who earns $48 per hour tutoring. Now what is typical?",
    explore: [
      "Find the mean and the median wage for the five friends, then for all six. Which measure changed more? Why?",
      "Imagine the wages as weights on a seesaw along a number line. Where would you put the balance point for the five friends? How does this picture explain what the $48 wage does to the mean?",
      "Build a set of five quiz scores (out of 100) with a mean of 80 and a median of 85. Then build one with a mean of 80 and a median of 70.",
      "A frequency table shows the number of siblings for 20 students: 0 siblings: 3 students, 1: 8, 2: 5, 3: 3, 4: 1. Find the mean and the median number of siblings.",
      "A news article reports the \"average\" home price in a town as $610,000, but most homes sell for under $400,000. How is that possible? Which measure would you report?",
    ],
    discuss: [
      "Why does one large value pull the mean so much more than the median?",
      "In a distribution skewed to the right, where is the mean compared to the median? Why?",
      "When is the mean a good choice for the center?",
    ],
    keyIdeas: [
      "The **mean** is the sum of the values divided by how many there are: \\(\\bar{x} = \\frac{\\sum x}{n}\\). It is the balance point of the distribution.",
      "The **median** is the middle value of the ordered data. With an even number of values, it is the mean of the two middle values.",
      "The median is **resistant**: extreme values barely affect it. The mean is not resistant.",
      "In a right-skewed distribution the mean is usually greater than the median; in a left-skewed distribution it is usually less. For skewed data or data with outliers, report the median. For roughly symmetric data, the mean works well.",
    ],
    exitCheck: [
      "Find the mean and median of 7, 3, 9, 3, 8.",
      "A data set's largest value is changed from 40 to 400. What happens to the mean? To the median?",
      "Incomes in a city are strongly skewed right. Which measure of center should be reported?",
    ],
    teacher: {
      timing: ["Launch: 7 min", "Explore: 23 min", "Discuss and key ideas: 10 min", "Exit check: 5 min"],
      lookFors: [
        "Students who build data sets in the third task by starting with the median and adjusting the other values; ask how they control the sum.",
        "Groups who use the seesaw idea to predict how the mean moves before calculating.",
      ],
      misconceptions: [
        "Finding the median without ordering the data first.",
        "Taking the mean of the values in the frequency table's first column instead of weighting by frequency.",
        "Believing the mean is always the best measure because it uses every value.",
      ],
      answers: [
        "Five friends: mean $13.40, median $13. Six friends: mean about $19.17, median $13.50. The mean changed much more because the $48 wage adds a lot to the sum.",
        "At $13.40. Putting a heavy weight far out at $48 forces the balance point to shift right, toward $19.17.",
        "Sample answers: 60, 70, 85, 90, 95 (mean 80, median 85); 70, 70, 70, 90, 100 (mean 80, median 70).",
        "Mean: \\(\\frac{0(3) + 1(8) + 2(5) + 3(3) + 4(1)}{20} = \\frac{31}{20} = 1.55\\). Median: the 10th and 11th values are both 1, so the median is 1.",
        "A few very expensive homes pull the mean far above the typical price. Report the median.",
        "Exit 1: Mean 6, median 7.",
        "Exit 2: The mean increases (by 72 if there are 5 values); the median stays the same.",
        "Exit 3: The median.",
      ],
    },
  },
  {
    slug: "stats-box-plots",
    unit: 1,
    number: 4,
    title: "Five Numbers Tell the Story",
    summary: "Quartiles, IQR, the five-number summary, box plots and the 1.5 × IQR outlier rule",
    goals: [
      "I can find the quartiles, interquartile range and five-number summary of a data set.",
      "I can make and read a box plot.",
      "I can use the 1.5 × IQR rule to identify outliers.",
    ],
    launch:
      "Eleven students counted the texts they sent yesterday: 4, 9, 12, 15, 18, 20, 23, 27, 31, 38, 95. Split the list into four groups that each hold about a quarter of the students. Where do you make the cuts?",
    explore: [
      "Find the median. Then find the median of the lower half and of the upper half (leave the overall median out of both halves). These are \\(Q_1\\) and \\(Q_3\\).",
      "Write the five-number summary and draw a box plot on a number line from 0 to 100.",
      "Find the range and the interquartile range, \\(IQR = Q_3 - Q_1\\). Which one is more affected by the student who sent 95 texts?",
      "Compute the fences \\(Q_1 - 1.5 \\cdot IQR\\) and \\(Q_3 + 1.5 \\cdot IQR\\). Is 95 an outlier? Redraw the box plot with the whisker ending at the largest value that is not an outlier, and mark 95 with a dot.",
      "A second class has five-number summary 10, 14, 22, 26, 40. Compare the two classes' texting using center and spread.",
    ],
    discuss: [
      "What fraction of the students fall inside the box? In each whisker?",
      "Why is the IQR a better measure of spread than the range when there are outliers?",
      "What does a long whisker or a long half of the box tell you about the shape?",
    ],
    keyIdeas: [
      "The **quartiles** split ordered data into four parts with about 25% of the values in each. \\(Q_1\\) is the median of the lower half and \\(Q_3\\) is the median of the upper half.",
      "The **five-number summary** is minimum, \\(Q_1\\), median, \\(Q_3\\), maximum. A **box plot** draws it: the box runs from \\(Q_1\\) to \\(Q_3\\) with a line at the median.",
      "The **interquartile range** \\(IQR = Q_3 - Q_1\\) is the spread of the middle 50% of the data. Like the median, it is resistant.",
      "A value is an **outlier** if it is below \\(Q_1 - 1.5 \\cdot IQR\\) or above \\(Q_3 + 1.5 \\cdot IQR\\).",
    ],
    exitCheck: [
      "Find the five-number summary of 2, 5, 6, 8, 10, 13, 15.",
      "A data set has \\(Q_1 = 40\\) and \\(Q_3 = 52\\). What is the upper fence for outliers?",
      "About what percent of the data in a box plot lies between \\(Q_1\\) and the maximum?",
    ],
    teacher: {
      timing: ["Launch: 6 min", "Explore: 24 min", "Discuss and key ideas: 10 min", "Exit check: 5 min"],
      lookFors: [
        "Students who order the data before finding quartiles, and who leave the median out of both halves when \\(n\\) is odd.",
        "Comparisons in the last task that name both a center and a spread and stay in context.",
      ],
      misconceptions: [
        "Thinking a longer section of the box plot contains more data values.",
        "Computing \\(Q_1\\) as the value one quarter of the way through the range.",
        "Calling any large value an outlier without checking the fences.",
      ],
      answers: [
        "Median 20; \\(Q_1 = 12\\) (median of 4, 9, 12, 15, 18); \\(Q_3 = 31\\) (median of 23, 27, 31, 38, 95).",
        "4, 12, 20, 31, 95.",
        "Range 91, IQR 19. The range is much more affected by 95.",
        "Fences: \\(12 - 28.5 = -16.5\\) and \\(31 + 28.5 = 59.5\\). 95 is an outlier; the upper whisker ends at 38.",
        "The second class has a slightly higher median (22 vs 20) and a smaller IQR (12 vs 19), so it is more consistent, and it has no extreme value like 95.",
        "Exit 1: 2, 5, 8, 13, 15.",
        "Exit 2: \\(52 + 1.5(12) = 70\\).",
        "Exit 3: About 75%.",
      ],
    },
  },
  {
    slug: "stats-standard-deviation",
    unit: 1,
    number: 5,
    title: "Which Archer Is More Consistent?",
    summary: "Deviations, standard deviation, and comparing values with z-scores",
    goals: [
      "I can compute and interpret the standard deviation of a small data set.",
      "I can compare the spread of two data sets with the same mean.",
      "I can use z-scores to compare values from different distributions.",
    ],
    launch:
      "Two archers each shoot 5 arrows. Archer A scores 7, 8, 8, 9, 8. Archer B scores 5, 10, 6, 10, 9. Both average 8 points. Which archer would you pick for your team, and why?",
    explore: [
      "For each archer, find each score's **deviation** from the mean (score − 8). What do the deviations add to? Why does that always happen?",
      "Square each deviation, add them up, and divide by \\(n - 1 = 4\\). Then take the square root. This is the standard deviation. Compute it for both archers.",
      "Without calculating, put these sets in order from smallest to largest standard deviation: {10, 10, 10, 10}, {6, 8, 12, 14}, {1, 9, 11, 19}, {9, 10, 10, 11}.",
      "Ana scored 82 on a history test where the class mean was 74 with standard deviation 4. She scored 88 on a math test where the mean was 80 with standard deviation 6. On which test did she do better compared to her classmates?",
      "A teacher adds 5 points to every score on a test. What happens to the mean? To the standard deviation? What if she multiplies every score by 2 instead?",
    ],
    discuss: [
      "Why can't we just average the deviations to measure spread?",
      "In words, what does a standard deviation of 2.3 points mean for Archer B?",
      "What does a negative z-score tell you?",
    ],
    keyIdeas: [
      "A **deviation** is \\(x - \\bar{x}\\). The deviations from the mean always add to 0.",
      "The **standard deviation** measures the typical distance of values from the mean: \\[s = \\sqrt{\\frac{\\sum (x - \\bar{x})^2}{n - 1}}\\] The quantity under the square root is the **variance**.",
      "A larger standard deviation means the values are more spread out. Like the mean, it is not resistant to outliers.",
      "A **z-score** tells how many standard deviations a value is from the mean: \\(z = \\frac{x - \\bar{x}}{s}\\). Use z-scores to compare values from different distributions.",
      "Adding a constant to every value shifts the mean but does not change the standard deviation. Multiplying every value by \\(k\\) multiplies both by \\(k\\) (for \\(k > 0\\)).",
    ],
    exitCheck: [
      "Find the standard deviation of 2, 4, 6, 8, 10 to the nearest tenth.",
      "A value of 63 comes from a distribution with mean 55 and standard deviation 4. What is its z-score?",
      "Every value in a data set is increased by 10. What happens to the standard deviation?",
    ],
    teacher: {
      timing: ["Launch: 6 min", "Explore: 25 min", "Discuss and key ideas: 9 min", "Exit check: 5 min"],
      lookFors: [
        "Students who notice the deviations add to zero and propose fixes (absolute values or squaring).",
        "Groups who order the sets in the third task by eye, then check one with a calculation.",
      ],
      misconceptions: [
        "Dividing by \\(n\\) instead of \\(n - 1\\) for a sample, or forgetting the square root.",
        "Comparing raw scores across tests instead of z-scores.",
        "Thinking adding a constant increases the spread.",
      ],
      answers: [
        "A: −1, 0, 0, 1, 0. B: −3, 2, −2, 2, 1. Both sum to 0 because the mean is the balance point.",
        "A: \\(\\sqrt{2/4} \\approx 0.71\\). B: \\(\\sqrt{22/4} \\approx 2.35\\). Archer A is more consistent.",
        "{10, 10, 10, 10} (0), {9, 10, 10, 11}, {6, 8, 12, 14}, {1, 9, 11, 19}.",
        "History: \\(z = \\frac{82 - 74}{4} = 2\\). Math: \\(z = \\frac{88 - 80}{6} \\approx 1.33\\). She did better in history.",
        "Adding 5: the mean goes up 5, the standard deviation is unchanged. Multiplying by 2: both double.",
        "Exit 1: \\(s = \\sqrt{40/4} \\approx 3.2\\).",
        "Exit 2: \\(z = 2\\).",
        "Exit 3: It does not change.",
      ],
    },
  },

  // ───────────────────────────── Unit 2 ─────────────────────────────
  {
    slug: "stats-two-way-tables",
    unit: 2,
    number: 6,
    title: "Jobs and Sleep",
    summary: "Two-way tables, joint, marginal and conditional relative frequencies, and association",
    goals: [
      "I can read a two-way table and find joint and marginal relative frequencies.",
      "I can compute conditional relative frequencies.",
      "I can use conditional relative frequencies to decide whether two categorical variables are associated.",
    ],
    launch:
      "A school surveyed 180 students. Of the 60 students with a part-time job, 18 sleep at least 8 hours on school nights. Of the 120 students without a job, 63 sleep at least 8 hours. Does having a job seem related to getting enough sleep? Which numbers did you compare?",
    explore: [
      "Organize the survey results in a two-way table with rows Job / No job and columns At least 8 hours / Under 8 hours. Include row and column totals.",
      "What percent of all 180 students have a job and sleep under 8 hours? What percent of all students sleep at least 8 hours?",
      "What percent of students **with a job** sleep at least 8 hours? What percent of students **without a job**?",
      "Jaylen says: \"More students without jobs sleep under 8 hours (57) than students with jobs (42), so jobs help you sleep.\" What is wrong with his reasoning?",
      "Make up a two-way table for 100 students where having a job and sleep are **not** associated.",
    ],
    discuss: [
      "Why do we compare percents instead of counts?",
      "What is different about the denominators for the joint, marginal and conditional percents?",
      "Does this survey show that having a job causes students to sleep less? What else could explain it?",
    ],
    keyIdeas: [
      "A **two-way table** shows counts for two categorical variables. The totals in the margins give the **marginal** distributions.",
      "A **joint relative frequency** divides one cell by the grand total. A **marginal relative frequency** divides a row or column total by the grand total.",
      "A **conditional relative frequency** divides a cell by its row total or its column total: it describes one group only.",
      "Two variables are **associated** if the conditional relative frequencies differ meaningfully between groups. Association does not prove causation.",
    ],
    exitCheck: [
      "In a table of 200 people, 45 are adults who prefer cats. What is the joint relative frequency, as a percent?",
      "Of 80 juniors, 32 play a sport. What percent of juniors play a sport?",
      "If 40% of seniors and 41% of juniors prefer online classes, is there an association between grade and preference?",
    ],
    teacher: {
      timing: ["Launch: 7 min", "Explore: 23 min", "Discuss and key ideas: 10 min", "Exit check: 5 min"],
      lookFors: [
        "Students who state which group each percent describes (\"of students with a job...\").",
        "Groups who spot that Jaylen compared counts from groups of different sizes.",
      ],
      misconceptions: [
        "Using the grand total as the denominator for a conditional percent.",
        "Conditioning on the wrong variable: percent of 8-hour sleepers who have jobs vs percent of job holders who sleep 8 hours.",
        "Concluding causation from an association.",
      ],
      answers: [
        "Job: 18, 42, total 60. No job: 63, 57, total 120. Totals: 81, 99, 180.",
        "\\(42 \\div 180 \\approx 23.3\\%\\). \\(81 \\div 180 = 45\\%\\).",
        "With a job: \\(18 \\div 60 = 30\\%\\). Without a job: \\(63 \\div 120 = 52.5\\%\\). There is an association: students with jobs are less likely to get 8 hours.",
        "The groups are different sizes. He should compare percents: 70% of job holders sleep under 8 hours vs 47.5% of others.",
        "Sample: Job 12 at least 8 hours, 18 under (40%); no job 28 and 42 (40%).",
        "Exit 1: 22.5%.",
        "Exit 2: 40%.",
        "Exit 3: No, the percents are almost equal.",
      ],
    },
  },
  {
    slug: "stats-scatterplots",
    unit: 2,
    number: 7,
    title: "Does Studying Pay Off?",
    summary: "Scatterplots, direction, form and strength, the correlation coefficient, and correlation vs causation",
    goals: [
      "I can make a scatterplot and describe the direction, form and strength of an association.",
      "I can interpret the correlation coefficient \\(r\\).",
      "I can explain why correlation does not imply causation.",
    ],
    launch:
      "Eight students reported hours studied and their test score: (1, 62), (2, 68), (2, 71), (3, 74), (4, 79), (5, 83), (6, 85), (7, 92). Do students who study more tend to score higher? How sure are you?",
    explore: [
      "Decide which variable is the **explanatory** variable and which is the **response**. Make a scatterplot with the explanatory variable on the horizontal axis.",
      "Describe the association: is it positive or negative? Linear or curved? Strong or weak?",
      "Card sort: match these values of \\(r\\) to the descriptions: \\(0.95, -0.9, 0.4, -0.3, 0\\). Descriptions: strong negative linear, no linear association, weak positive, strong positive, weak negative.",
      "A city finds a strong positive correlation between ice cream sales and the number of sunburns each day. Does ice cream cause sunburns? Name a variable that could explain both.",
      "Use technology to find \\(r\\) for the study data. Then convert the scores to a 0–1 scale (divide by 100). Does \\(r\\) change? Why?",
    ],
    discuss: [
      "What does the sign of \\(r\\) tell you? What does its size tell you?",
      "Could a scatterplot show a strong relationship and still have \\(r\\) near 0? How?",
      "Why can't we say studying causes higher scores from this data alone?",
    ],
    keyIdeas: [
      "A **scatterplot** shows two quantitative variables measured on the same individuals. Put the **explanatory** variable on the \\(x\\)-axis and the **response** on the \\(y\\)-axis.",
      "Describe an association by its **direction** (positive or negative), **form** (linear or curved), **strength**, and any unusual points, in context.",
      "The **correlation** \\(r\\) measures the direction and strength of a *linear* association. \\(-1 \\le r \\le 1\\); values near \\(\\pm 1\\) are strong and values near 0 are weak. \\(r\\) has no units and does not change when units change.",
      "**Correlation does not imply causation.** A **lurking variable** may drive both variables, like hot weather driving ice cream sales and sunburns.",
    ],
    exitCheck: [
      "Describe an association with \\(r = -0.82\\).",
      "Which is stronger: \\(r = 0.6\\) or \\(r = -0.75\\)?",
      "Towns with more firefighters have more fire damage. Does hiring firefighters cause damage? Explain.",
    ],
    teacher: {
      timing: ["Launch: 6 min", "Explore: 24 min", "Discuss and key ideas: 10 min", "Exit check: 5 min"],
      lookFors: [
        "Descriptions that include all of direction, form and strength, in context.",
        "Students who reason that rescaling a variable does not move the points relative to each other.",
      ],
      misconceptions: [
        "Thinking a negative \\(r\\) means a weak relationship.",
        "Using \\(r\\) to describe a clearly curved relationship.",
        "Concluding cause and effect from a strong correlation.",
      ],
      answers: [
        "Explanatory: hours studied. Response: test score.",
        "Strong, positive, linear: students who studied more tended to score higher.",
        "0.95 strong positive; −0.9 strong negative linear; 0.4 weak positive; −0.3 weak negative; 0 no linear association.",
        "No. Hot, sunny weather increases both ice cream sales and sunburns.",
        "\\(r \\approx 0.99\\). It does not change, because changing units does not change the pattern of the points.",
        "Exit 1: A fairly strong negative linear association.",
        "Exit 2: \\(r = -0.75\\), because it is farther from 0.",
        "Exit 3: No. Bigger fires bring more firefighters and cause more damage; fire size is a lurking variable.",
      ],
    },
  },
  {
    slug: "stats-regression",
    unit: 2,
    number: 8,
    title: "What's My Car Worth?",
    summary: "The least-squares regression line, prediction, interpreting slope and intercept, and extrapolation",
    goals: [
      "I can use a regression line to make predictions.",
      "I can interpret the slope and \\(y\\)-intercept of a regression line in context.",
      "I can explain why extrapolation is risky.",
    ],
    launch:
      "A used-car website lists one model's price by age: 1 year, $23,000; 2 years, $21,000; 4 years, $17,500; 5 years, $15,500; 7 years, $12,000. About what would you expect to pay for a 3-year-old car? A 6-year-old car? How did you decide?",
    explore: [
      "Plot the data with age on the \\(x\\)-axis and price in thousands of dollars on the \\(y\\)-axis. Draw a line by eye that fits the points well and write its equation.",
      "Technology gives the least-squares line \\(\\hat{y} = 24.7 - 1.8x\\). Use it to predict the price of a 3-year-old and a 6-year-old car. Compare with your estimates.",
      "Interpret the slope and the \\(y\\)-intercept of the line in the context of cars.",
      "Use the line to predict the price of a 15-year-old car. Does the prediction make sense? Why should we be careful?",
      "The least-squares slope can be found from summary statistics: \\(b = r \\frac{s_y}{s_x}\\), and the line always passes through \\((\\bar{x}, \\bar{y})\\). If \\(r = 0.8\\), \\(s_x = 2\\), \\(s_y = 5\\), \\(\\bar{x} = 6\\) and \\(\\bar{y} = 40\\), find the equation of the line.",
    ],
    discuss: [
      "Why do we write \\(\\hat{y}\\) (\"y-hat\") instead of \\(y\\)?",
      "How should the slope be worded so it describes a prediction, not a guarantee?",
      "When does the \\(y\\)-intercept have a meaningful interpretation?",
    ],
    keyIdeas: [
      "The **least-squares regression line** \\(\\hat{y} = a + bx\\) is the line that makes the sum of the squared vertical distances from the points as small as possible. \\(\\hat{y}\\) is a predicted value.",
      "**Slope:** for each 1-unit increase in \\(x\\), the predicted \\(y\\) changes by \\(b\\) units. **Intercept:** when \\(x = 0\\), the predicted \\(y\\) is \\(a\\) (this may not be meaningful).",
      "\\(b = r \\frac{s_y}{s_x}\\) and \\(a = \\bar{y} - b\\bar{x}\\). The line always passes through \\((\\bar{x}, \\bar{y})\\).",
      "**Extrapolation**, predicting far outside the range of the data, is unreliable because the pattern may not continue.",
    ],
    exitCheck: [
      "For \\(\\hat{y} = 12 + 3.5x\\), predict \\(y\\) when \\(x = 8\\).",
      "A line predicting pizza delivery time (minutes) from distance (miles) is \\(\\hat{y} = 9 + 4.2x\\). Interpret the slope.",
      "The data in a study have \\(x\\) values from 10 to 40. Which prediction is extrapolation: \\(x = 25\\) or \\(x = 70\\)?",
    ],
    teacher: {
      timing: ["Launch: 6 min", "Explore: 24 min", "Discuss and key ideas: 10 min", "Exit check: 5 min"],
      lookFors: [
        "Lines by eye that balance points above and below, rather than passing through the first and last points.",
        "Interpretations that use the words \"predicted\" and the units of both variables.",
      ],
      misconceptions: [
        "Interpreting the slope as an exact change instead of a predicted change.",
        "Trusting predictions far outside the data.",
        "Swapping slope and intercept when the equation is written \\(a + bx\\).",
      ],
      answers: [
        "Answers vary; a reasonable line is about \\(\\hat{y} = 25 - 1.8x\\).",
        "3 years: \\(24.7 - 5.4 = 19.3\\), about $19,300. 6 years: \\(24.7 - 10.8 = 13.9\\), about $13,900.",
        "Slope: for each additional year of age, the predicted price drops by about $1,800. Intercept: a brand-new (0-year-old) car is predicted to cost about $24,700.",
        "\\(24.7 - 27 = -2.3\\), a negative price, which is impossible. 15 years is far outside the data (1 to 7 years), so the line should not be trusted there.",
        "\\(b = 0.8 \\cdot \\frac{5}{2} = 2\\), \\(a = 40 - 2(6) = 28\\), so \\(\\hat{y} = 28 + 2x\\).",
        "Exit 1: 40.",
        "Exit 2: For each additional mile, the predicted delivery time increases by 4.2 minutes.",
        "Exit 3: \\(x = 70\\).",
      ],
    },
  },
  {
    slug: "stats-residuals",
    unit: 2,
    number: 9,
    title: "How Far Off?",
    summary: "Residuals, residual plots, and the coefficient of determination r²",
    goals: [
      "I can calculate and interpret a residual.",
      "I can use a residual plot to decide whether a linear model is appropriate.",
      "I can interpret \\(r^2\\) in context.",
    ],
    launch:
      "A model predicts a person's height (cm) from their arm span (cm): \\(\\hat{y} = 8 + 0.95x\\). Your partner's arm span is 170 cm and they are 172 cm tall. How good is the prediction for your partner? How would you measure \"how good\"?",
    explore: [
      "Find the predicted height for an arm span of 170 cm. Then compute the **residual**: actual height − predicted height. What does its sign tell you?",
      "Three more people: (160, 160), (182, 179), (175, 177). Find each residual. Which person does the model fit worst?",
      "A residual plot puts \\(x\\) on the horizontal axis and the residual on the vertical axis. Sketch what a residual plot would look like if a line fits well, and what it would look like if the data were actually curved.",
      "For a data set on the number of years a tree has grown and its height, the residuals in order of \\(x\\) are: 5, 1, −2, −4, −3, 0, 4, 7. Is a linear model appropriate? Explain.",
      "For the arm span data, \\(r = 0.9\\). Compute \\(r^2\\) and complete the sentence: \"About ___% of the variation in height is accounted for by the linear model with arm span.\"",
    ],
    discuss: [
      "What does a positive residual mean? A negative one?",
      "Why does a curved pattern in the residual plot mean a line is not the right model?",
      "How is \\(r^2\\) different from \\(r\\)?",
    ],
    keyIdeas: [
      "A **residual** is \\(y - \\hat{y}\\), actual minus predicted. A positive residual means the point is above the line (the model underestimated); a negative residual means it is below the line (the model overestimated).",
      "A **residual plot** graphs the residuals against \\(x\\). If it shows random scatter with no pattern, a linear model is appropriate. A curved pattern means a curved model would fit better.",
      "The residuals from a least-squares line always add to 0.",
      "The **coefficient of determination** \\(r^2\\) is the fraction of the variation in \\(y\\) that is accounted for by the linear model with \\(x\\).",
    ],
    exitCheck: [
      "For \\(\\hat{y} = 50 + 2x\\), a point is (10, 64). Find the residual.",
      "A residual plot shows a clear U shape. Is a linear model appropriate?",
      "If \\(r = -0.7\\), what percent of the variation in \\(y\\) is accounted for by the model?",
    ],
    teacher: {
      timing: ["Launch: 6 min", "Explore: 24 min", "Discuss and key ideas: 10 min", "Exit check: 5 min"],
      lookFors: [
        "Students who consistently compute actual minus predicted and explain the sign in context.",
        "Groups who sketch a residual plot from the tree data and recognize the U shape.",
      ],
      misconceptions: [
        "Computing predicted minus actual.",
        "Thinking a large \\(r^2\\) guarantees a linear model is appropriate, without checking the residual plot.",
        "Writing \\(r^2\\) as negative when \\(r\\) is negative.",
      ],
      answers: [
        "\\(\\hat{y} = 8 + 0.95(170) = 169.5\\); residual \\(172 - 169.5 = 2.5\\) cm. Positive: your partner is taller than predicted.",
        "(160, 160): \\(\\hat{y} = 160\\), residual 0. (182, 179): \\(\\hat{y} = 180.9\\), residual −1.9. (175, 177): \\(\\hat{y} = 174.25\\), residual 2.75. The model fits the person at (175, 177) worst.",
        "Good fit: random scatter around 0. Curved data: a U or upside-down U pattern.",
        "No. The residuals go from positive to negative to positive, a U shape, so the relationship is curved.",
        "\\(r^2 = 0.81\\); about 81% of the variation in height is accounted for by the linear model with arm span.",
        "Exit 1: \\(64 - 70 = -6\\).",
        "Exit 2: No, a curved model would fit better.",
        "Exit 3: 49%.",
      ],
    },
  },
];
