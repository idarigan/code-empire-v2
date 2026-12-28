// ============================================
// Hero
// ============================================

export const registerHero = {
  metaTitle: "ثبت‌نام",
  eyebrow: "ثبت‌نام",
  title: "درخواست ثبت‌نام در دوره",
  subtitle: "سه تا قدم کوتاه، بعدش پشتیبانی باهات تماس می‌گیره.",
};

// ============================================
// Telegram
// ============================================

export const telegramRegister = {
  button: "ثبت‌نام از راه تلگرام",
  link: (course: string) =>
    `https://t.me/codeempire_support?text=${encodeURIComponent(
      `درود👋\n می‌خوام توی دوره‌ی *${course}* ثبت‌نام کنم.`,
    )}`,
};
