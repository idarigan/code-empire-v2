/**
 * Code Empire - Panel types
 */

export interface User {
  email: string;
  name: string;
  bio: string;
  displayName: string;
  avatar: string;
  role: "author" | "instructor" | "admin";
}

export const roles = { author: "نویسنده", instructor: "مدرس", admin: "مدیر" };
