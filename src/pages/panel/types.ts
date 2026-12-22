/**
 * Code Empire - Panel types
 */

export interface User {
  email: string;
  name: string;
  bio: string;
  role: "author" | "instructor" | "admin";
}

export const roles = { author: "نویسنده", instructor: "مدرس", admin: "مدیر" };
