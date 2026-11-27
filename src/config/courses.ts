/**
 * Code Empire - Course catalogue
 */

// ============================================
// Types
// ============================================

export type CourseCategory = "web" | "software" | "game";

export type CourseClassTypeId =
  | "private-online"
  | "private-offline"
  | "group-online";

export interface CourseClassOffering {
  id: CourseClassTypeId;
  price?: number;
}

export interface Course {
  slug: string;
  category: CourseCategory;
  price: number;
  sessions: number;
  glyph: string;
  colors: [string, string];
  rank: number;
  capacity: number;
  enrolled: number;
  classTypes?: CourseClassOffering[];
}

// ============================================
// Catalogue
// ============================================

export const courses: Course[] = [
  {
    slug: "html-css",
    category: "web",
    price: 4380000,
    sessions: 20,
    glyph: "</>",
    colors: ["#f06529", "#663399"],
    rank: 2,
    capacity: 120,
    enrolled: 94,
  },
  {
    slug: "tailwind",
    category: "web",
    price: 6912000,
    sessions: 24,
    glyph: "TW",
    colors: ["#06b6d4", "#0284c7"],
    rank: 2,
    capacity: 60,
    enrolled: 37,
  },
  {
    slug: "bootstrap",
    category: "web",
    price: 5560000,
    sessions: 20,
    glyph: "BS",
    colors: ["#6e44ff", "#b892ff"],
    rank: 2,
    capacity: 90,
    enrolled: 72,
  },
  {
    slug: "total-web",
    category: "web",
    price: 19950000,
    sessions: 50,
    glyph: "{ }",
    colors: ["#e2e8f0", "#94a3b8"],
    rank: 1,
    capacity: 180,
    enrolled: 143,
    classTypes: [
      { id: "private-online" },
      { id: "private-offline" },
      { id: "group-online" },
    ],
  },
  {
    slug: "javascript",
    category: "web",
    price: 9440000,
    sessions: 32,
    glyph: "JS",
    colors: ["#f7df1e", "#e0a800"],
    rank: 1,
    capacity: 120,
    enrolled: 88,
  },
  {
    slug: "python-beginner",
    category: "software",
    price: 5040000,
    sessions: 20,
    glyph: "Py",
    colors: ["#3776ab", "#ffd43b"],
    rank: 1,
    capacity: 160,
    enrolled: 126,
  },
  {
    slug: "python-advanced",
    category: "software",
    price: 8640000,
    sessions: 30,
    glyph: "Py+",
    colors: ["#ffd43b", "#3776ab"],
    rank: 2,
    capacity: 130,
    enrolled: 92,
  },
  {
    slug: "c-sharp",
    category: "software",
    price: 10465000,
    sessions: 35,
    glyph: "C#",
    colors: ["#7209b7", "#3a0ca3"],
    rank: 2,
    capacity: 80,
    enrolled: 53,
  },
  {
    slug: "c-plus-plus",
    category: "software",
    price: 11520000,
    sessions: 40,
    glyph: "C++",
    colors: ["#0466c8", "#001845"],
    rank: 2,
    capacity: 80,
    enrolled: 49,
  },
  {
    slug: "java",
    category: "software",
    price: 11362000,
    sessions: 38,
    glyph: "Jv",
    colors: ["#f89820", "#c2410c"],
    rank: 11,
    capacity: 70,
    enrolled: 46,
  },
  {
    slug: "unity",
    category: "game",
    price: 11168000,
    sessions: 32,
    glyph: "U6",
    colors: ["#cbd5e1", "#64748b"],
    rank: 2,
    capacity: 80,
    enrolled: 63,
  },
  {
    slug: "unreal-engine",
    category: "game",
    price: 11970000,
    sessions: 30,
    glyph: "UE",
    colors: ["#cbd5e1", "#2b2d42"],
    rank: 2,
    capacity: 100,
    enrolled: 74,
  },
  {
    slug: "scratch-junior",
    category: "game",
    price: 4900000,
    sessions: 20,
    glyph: "Sc",
    colors: ["#ff9100", "#ffb600"],
    rank: 2,
    capacity: 120,
    enrolled: 101,
  },
];

// ============================================
// Selectors
// ============================================

export const getTopCourses = (category: CourseCategory, count = 3): Course[] =>
  courses
    .filter((course) => course.category === category)
    .sort((a, b) => a.rank - b.rank)
    .slice(0, count);
