/**
 * Code Empire - Blog config
 */

// ============================================
// Paging
// ============================================

export const BLOG_PAGE_SIZE = 9;

// ============================================
// Category tones
// ============================================

export type Tone = "primary" | "secondary" | "accent";

const categoryTones: Record<string, Tone> = {
  برنامه‌نویسی: "primary",
  امپراتوری: "secondary",
  "بازی ویدئویی": "accent",
};

export const getCategoryTone = (category: string): Tone =>
  categoryTones[category] ?? "primary";

export const getBadgeVariant = (
  tone: Tone,
): "primary" | "secondary" | "warning" =>
  tone === "accent" ? "warning" : tone;

// ============================================
// Article course recommendations
// ============================================

export const articleCourseMap: Record<string, string> = {
  "barnameh-nevisi-chist": "python-beginner",
  "niaz-haye-aqaz-barnameh-nevisi": "python-beginner",
  "barnameh-nevisi-baraye-farzandan": "scratch-junior",
  "barnamehnevisi-ta-movafaiaghit-ranpannamayi-baraye-ayandehsazan":
    "total-web",
  "emperatori-code-jaei-baraye-noavari-va-yadgiri": "total-web",
  magical_power: "python-beginner",
  steam_game_ecosystem: "unity",
  game_engine: "unity",
  scratch_and_scratchjr: "scratch-junior",
  games_designed_with: "unity",
  bitchat_revolution: "c-plus-plus",
  when_codes_become_doctor: "python-advanced",
  "meet-backend-technologies": "python-advanced",
  laptop_or_pc_for_coding: "total-web",
  university_or_skill: "total-web",
  computer_maintenance: "python-beginner",
  speed_up_windows: "python-beginner",
};
