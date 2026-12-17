/**
 * Original contexts for generated AP Statistics questions. Each context gives realistic
 * ranges so generated data look like real data.
 */

/** Variables for "categorical or quantitative?" questions. */
export const variables: Array<{ name: string; kind: "categorical" | "quantitative" }> = [
  { name: "number of siblings", kind: "quantitative" },
  { name: "zip code", kind: "categorical" },
  { name: "favorite music genre", kind: "categorical" },
  { name: "time to run a mile, in minutes", kind: "quantitative" },
  { name: "jersey number", kind: "categorical" },
  { name: "phone brand", kind: "categorical" },
  { name: "height, in centimeters", kind: "quantitative" },
  { name: "amount spent at lunch, in dollars", kind: "quantitative" },
  { name: "area code", kind: "categorical" },
  { name: "eye color", kind: "categorical" },
  { name: "number of text messages sent yesterday", kind: "quantitative" },
  { name: "student ID number", kind: "categorical" },
  { name: "distance from home to school, in miles", kind: "quantitative" },
  { name: "whether the student has a part-time job", kind: "categorical" },
  { name: "number of books read this year", kind: "quantitative" },
  { name: "month of birth", kind: "categorical" },
  { name: "resting heart rate, in beats per minute", kind: "quantitative" },
];

/** Categorical variables with categories, for frequency tables. */
export const categorical: Array<{ who: string; variable: string; cats: string[] }> = [
  { who: "students", variable: "way of getting to school", cats: ["Bus", "Car", "Walk", "Bike"] },
  { who: "customers", variable: "payment method", cats: ["Cash", "Card", "Phone", "Gift card"] },
  { who: "voters", variable: "most important issue", cats: ["Economy", "Education", "Health care", "Environment"] },
  { who: "teens", variable: "favorite streaming service", cats: ["Service A", "Service B", "Service C", "Other"] },
  { who: "shoppers", variable: "favorite apple variety", cats: ["Fuji", "Gala", "Honeycrisp", "Granny Smith"] },
  { who: "campers", variable: "favorite activity", cats: ["Swimming", "Hiking", "Archery", "Crafts"] },
];

/** Who the individuals are in a study. */
export const studies: Array<{ setup: string; individuals: string; vars: string; wrong: string[] }> = [
  {
    setup: "A veterinarian records the breed, weight and age of every dog that visits the clinic in March.",
    individuals: "The dogs that visited in March",
    vars: "Breed, weight and age",
    wrong: ["The veterinarian", "The number of dogs that visited"],
  },
  {
    setup: "A park ranger records the length, species and location of each fish caught in a lake survey.",
    individuals: "The fish caught in the survey",
    vars: "Length, species and location",
    wrong: ["The park ranger", "The lake"],
  },
  {
    setup: "A car magazine lists the price, fuel economy and country of manufacture for 40 new car models.",
    individuals: "The 40 car models",
    vars: "Price, fuel economy and country",
    wrong: ["The car magazine", "The 40 prices"],
  },
  {
    setup: "A coach records the position, height and number of goals for every player on the soccer team.",
    individuals: "The players on the team",
    vars: "Position, height and number of goals",
    wrong: ["The coach", "The soccer team's season"],
  },
  {
    setup: "A city planner records the population, area and median income of each town in a county.",
    individuals: "The towns in the county",
    vars: "Population, area and median income",
    wrong: ["The city planner", "The county"],
  },
];

/** Quantitative variables for one-variable data. Values are whole numbers. */
export const quant: Array<{ who: string; what: string; unit: string; mu: [number, number]; sigma: [number, number]; min: number; max?: number }> = [
  { who: "students", what: "minutes spent on homework last night", unit: "minutes", mu: [35, 60], sigma: [8, 15], min: 0 },
  { who: "commuters", what: "commute times", unit: "minutes", mu: [20, 35], sigma: [5, 10], min: 2 },
  { who: "students", what: "scores on a 50-point quiz", unit: "points", mu: [32, 40], sigma: [4, 7], min: 0, max: 50 },
  { who: "days", what: "daily high temperatures", unit: "degrees Fahrenheit", mu: [60, 82], sigma: [5, 9], min: 20 },
  { who: "athletes", what: "push-ups completed in one minute", unit: "push-ups", mu: [22, 40], sigma: [6, 10], min: 0 },
  { who: "bags", what: "weights of bags of apples", unit: "ounces", mu: [48, 56], sigma: [2, 4], min: 30 },
  { who: "phones", what: "battery lives", unit: "hours", mu: [14, 22], sigma: [2, 4], min: 1 },
  { who: "customers", what: "amounts spent at a bookstore", unit: "dollars", mu: [25, 45], sigma: [6, 12], min: 1 },
];

/** Discrete counts for frequency tables (values start at `start`). */
export const counts: Array<{ who: string; what: string; start: number }> = [
  { who: "students", what: "number of days last week they ate breakfast", start: 0 },
  { who: "customers", what: "rating of the service on a 1-to-7 scale", start: 1 },
  { who: "students", what: "number of correct answers on a 6-question quiz", start: 0 },
  { who: "viewers", what: "rating of a new movie on a 1-to-7 scale", start: 1 },
  { who: "adults", what: "number of days last week they exercised", start: 0 },
];

/** Approximately normal distributions. */
export const normals: Array<{ what: string; unit: string; mu: number[]; sigma: number[] }> = [
  { what: "heights of adult men in a country", unit: "inches", mu: [69, 70], sigma: [3] },
  { what: "weights of newborn babies at a hospital", unit: "grams", mu: [3300, 3400, 3500], sigma: [450, 500] },
  { what: "scores on a statewide reading test", unit: "points", mu: [500, 520], sigma: [80, 100] },
  { what: "lengths of a species of trout", unit: "centimeters", mu: [42, 45, 48], sigma: [4, 5] },
  { what: "times to complete a 5-kilometer race", unit: "minutes", mu: [28, 30, 32], sigma: [4, 5] },
  { what: "amounts of cereal in boxes labeled 16 ounces", unit: "ounces", mu: [16.2, 16.4], sigma: [0.2, 0.3] },
  { what: "lifetimes of a brand of light bulb", unit: "hours", mu: [1200, 1500], sigma: [100, 150] },
  { what: "resting pulse rates of adults", unit: "beats per minute", mu: [70, 72], sigma: [8, 10] },
];

/** Two categorical variables for two-way tables. */
export const twoWay: Array<{ who: string; rowVar: string; rows: [string, string]; colVar: string; cols: string[] }> = [
  { who: "students", rowVar: "grade", rows: ["Juniors", "Seniors"], colVar: "lunch choice", cols: ["Cafeteria", "Brings lunch", "Off campus"] },
  { who: "people", rowVar: "age group", rows: ["Teens", "Adults"], colVar: "main news source", cols: ["Social media", "TV", "Websites"] },
  { who: "adults", rowVar: "pet ownership", rows: ["Dog owners", "Non-owners"], colVar: "exercise", cols: ["Daily", "Weekly", "Rarely"] },
  { who: "fans", rowVar: "ticket type", rows: ["Season-pass holders", "Single-game buyers"], colVar: "food bought", cols: ["Snacks", "Meal", "Nothing"] },
  { who: "drivers", rowVar: "car type", rows: ["Electric car drivers", "Gas car drivers"], colVar: "commute length", cols: ["Short", "Medium", "Long"] },
];

/** Two categorical variables with a yes/no response. */
export const twoWayYesNo: Array<{ who: string; rows: [string, string]; yes: string; no: string }> = [
  { who: "gym members", rows: ["Morning members", "Evening members"], yes: "Renewed", no: "Did not renew" },
  { who: "patients", rows: ["Patients on the new treatment", "Patients on the standard treatment"], yes: "Improved", no: "Did not improve" },
  { who: "students", rows: ["Students who took the prep course", "Students who did not"], yes: "Passed", no: "Did not pass" },
  { who: "shoppers", rows: ["Shoppers with a coupon", "Shoppers without a coupon"], yes: "Made a purchase", no: "No purchase" },
  { who: "voters", rows: ["Urban voters", "Rural voters"], yes: "Supports the measure", no: "Opposes the measure" },
];

/**
 * Bivariate contexts. y ≈ a + b·x with normal-ish noise; `dp` is the number of decimals y is recorded to.
 * `zeroMeaning` describes x = 0 for intercept interpretations; `zeroMakesSense` says whether it is reasonable.
 */
export interface Bivariate {
  who: string;
  x: string;
  xUnit: string;
  y: string;
  yUnit: string;
  xRange: [number, number];
  a: number;
  b: number;
  noise: number;
  dp: number;
  zeroMeaning: string;
  zeroMakesSense: boolean;
  /** Largest possible y-value, when the response has a cap (y is never below 0). */
  yMax?: number;
}

export const bivariate: Bivariate[] = [
  { who: "days", x: "high temperature", xUnit: "degree", y: "number of iced drinks sold", yUnit: "drinks", xRange: [60, 95], a: -50, b: 1.2, noise: 4, dp: 0, zeroMeaning: "a high temperature of 0 degrees", zeroMakesSense: false },
  { who: "used cars", x: "age", xUnit: "year", y: "price", yUnit: "thousand dollars", xRange: [1, 12], a: 30, b: -1.8, noise: 1.5, dp: 1, zeroMeaning: "a brand-new car (age 0)", zeroMakesSense: true },
  { who: "basketball players", x: "practice time per week", xUnit: "hour", y: "number of free throws made (out of 50)", yUnit: "free throws", xRange: [1, 10], a: 18, b: 2.5, noise: 3, dp: 0, zeroMeaning: "a player who practices 0 hours per week", zeroMakesSense: true, yMax: 50 },
  { who: "apartments", x: "distance from downtown", xUnit: "mile", y: "monthly rent", yUnit: "dollars", xRange: [1, 20], a: 2000, b: -40, noise: 80, dp: 0, zeroMeaning: "an apartment downtown (0 miles away)", zeroMakesSense: true },
  { who: "students", x: "screen time before bed", xUnit: "minute", y: "time to fall asleep", yUnit: "minutes", xRange: [10, 120], a: 8, b: 0.15, noise: 3, dp: 0, zeroMeaning: "a student with no screen time before bed", zeroMakesSense: true },
  { who: "adults", x: "height", xUnit: "inch", y: "arm span", yUnit: "inches", xRange: [60, 76], a: 2, b: 0.97, noise: 1.5, dp: 0, zeroMeaning: "a height of 0 inches", zeroMakesSense: false },
  { who: "restaurant bills", x: "bill amount", xUnit: "dollar", y: "tip", yUnit: "dollars", xRange: [10, 60], a: 0.5, b: 0.17, noise: 0.8, dp: 2, zeroMeaning: "a bill of $0", zeroMakesSense: false },
  { who: "houses", x: "size", xUnit: "hundred square feet", y: "monthly heating cost", yUnit: "dollars", xRange: [10, 35], a: 20, b: 4.5, noise: 10, dp: 0, zeroMeaning: "a house with 0 square feet", zeroMakesSense: false },
];

/** Correlations that are explained by a lurking variable. */
export const lurking: Array<{ claim: string; lurk: string }> = [
  { claim: "Cities with more libraries have more traffic accidents.", lurk: "population, since larger cities have more of both" },
  { claim: "Days with higher ice cream sales have more sunburn cases.", lurk: "sunny, hot weather increases both" },
  { claim: "Students who own more books score higher on reading tests.", lurk: "family resources and time spent reading can affect both" },
  { claim: "Towns with more firefighters on duty have more fire damage.", lurk: "the size of the fire, since bigger fires bring more firefighters and cause more damage" },
  { claim: "Children with larger shoe sizes have higher spelling scores.", lurk: "age, since older children have bigger feet and spell better" },
  { claim: "Houses with more bathrooms have higher electricity bills.", lurk: "house size, since bigger houses have more bathrooms and use more electricity" },
];
