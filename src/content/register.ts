// ============================================
// Hero
// ============================================

export const registerHero = {
  metaTitle: "ثبت‌نام",
  eyebrow: "ثبت‌نام",
  title: "درخواست ثبت‌نام در دوره",
  subtitle: "سه قدم کوتاه؛ بعد از آن پشتیبانی با تو تماس می‌گیرد.",
};

// ============================================
// Telegram
// ============================================

export const telegramRegister = {
  button: "ثبت‌نام از طریق تلگرام",
  link: (course: string) =>
    `https://t.me/codeempire_support?text=${encodeURIComponent(
      `سلام، می‌خواهم در دوره‌ی «${course}» ثبت‌نام کنم.`,
    )}`,
};
