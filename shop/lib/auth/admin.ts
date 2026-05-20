import type { UserRole } from "@/lib/types";

export function getAdminEmails() {
  return (process.env.ADMIN_EMAILS ?? "admin@example.com")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function roleForEmail(email?: string | null): UserRole {
  if (!email) {
    return "user";
  }

  return getAdminEmails().includes(email.toLowerCase()) ? "admin" : "user";
}

export function isAdminEmail(email?: string | null) {
  return roleForEmail(email) === "admin";
}
