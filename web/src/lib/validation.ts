import type { PasswordChangeInput, PasswordResetInput } from "@/lib/account";
import type { LoginInput, SignupInput } from "@/lib/auth";
import { isLogStatus, MAX_RATING } from "@/lib/log";
import type { ReportInput } from "@/lib/moderation";
import type { LogInput, ProfileInput } from "@/lib/social";

export const MAX_SLUG_LENGTH = 200;
export const MAX_USERNAME_LENGTH = 30;
export const MAX_EMAIL_LENGTH = 254;
export const MAX_PASSWORD_LENGTH = 128;
export const MAX_DISPLAY_NAME_LENGTH = 50;
export const MAX_BIO_LENGTH = 300;
export const MAX_REVIEW_LENGTH = 10000;
export const MAX_QUERY_LENGTH = 100;
export const MAX_REPORT_DETAILS_LENGTH = 500;

export const REPORT_REASONS: Record<ReportInput["reason"], string> = {
  spam: "Spam or advertising",
  harassment: "Harassment or bullying",
  hate: "Hate speech",
  sexual: "Sexual content",
  other: "Something else",
};

export type Parsed<T> = { ok: true; value: T } | { ok: false; error: string };

const RATING_PATTERN = /^\d{1,2}$/;

function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.replace(/\r\n/g, "\n") : "";
}

export function charCount(value: string): number {
  return [...value].length;
}

function lengthError(label: string, value: string, max: number, required = true): string | null {
  if (required && value === "") return `${label} is required`;
  if (charCount(value) > max) return `${label} must be at most ${max} characters`;
  return null;
}

function parsed<T>(value: T, ...errors: (string | null)[]): Parsed<T> {
  const error = errors.find((candidate) => candidate !== null);
  return error === undefined ? { ok: true, value } : { ok: false, error };
}

export function parseLogin(formData: FormData): Parsed<LoginInput> {
  const login = field(formData, "login").trim();
  const password = field(formData, "password");
  return parsed(
    { login, password },
    lengthError("Login", login, MAX_EMAIL_LENGTH),
    lengthError("Password", password, MAX_PASSWORD_LENGTH),
  );
}

export function parseSignup(formData: FormData): Parsed<SignupInput> {
  const username = field(formData, "username").trim();
  const email = field(formData, "email").trim();
  const password = field(formData, "password");
  return parsed(
    { username, email, password },
    lengthError("Username", username, MAX_USERNAME_LENGTH),
    lengthError("Email", email, MAX_EMAIL_LENGTH),
    lengthError("Password", password, MAX_PASSWORD_LENGTH),
  );
}

export function parseResetRequest(formData: FormData): Parsed<{ email: string }> {
  const email = field(formData, "email").trim();
  return parsed({ email }, lengthError("Email", email, MAX_EMAIL_LENGTH));
}

export function parsePasswordReset(formData: FormData): Parsed<PasswordResetInput> {
  const token = field(formData, "token");
  const password = field(formData, "password");
  return parsed({ token, password }, lengthError("Password", password, MAX_PASSWORD_LENGTH));
}

export function parsePasswordChange(formData: FormData): Parsed<PasswordChangeInput> {
  const currentPassword = field(formData, "currentPassword");
  const newPassword = field(formData, "newPassword");
  return parsed(
    { currentPassword, newPassword },
    lengthError("Current password", currentPassword, MAX_PASSWORD_LENGTH),
    lengthError("New password", newPassword, MAX_PASSWORD_LENGTH),
  );
}

export function parseDeleteAccount(formData: FormData): Parsed<string> {
  const password = field(formData, "password");
  return parsed(password, lengthError("Password", password, MAX_PASSWORD_LENGTH));
}

export function parseLogInput(formData: FormData): Parsed<LogInput> {
  const status = field(formData, "status");
  const ratingText = field(formData, "rating");
  const review = field(formData, "review").trim();
  const rating = ratingText === "" ? null : Number(ratingText);
  const ratingInvalid =
    rating !== null && !(RATING_PATTERN.test(ratingText) && rating >= 1 && rating <= MAX_RATING);

  if (!isLogStatus(status)) return { ok: false, error: "Status is invalid" };
  return parsed(
    { status, rating, review },
    ratingInvalid ? "Rating is invalid" : null,
    lengthError("Review", review, MAX_REVIEW_LENGTH, false),
  );
}

export function parseProfileInput(formData: FormData): Parsed<ProfileInput> {
  const displayName = field(formData, "displayName").trim();
  const bio = field(formData, "bio").trim();
  return parsed(
    { displayName, bio },
    lengthError("Display name", displayName, MAX_DISPLAY_NAME_LENGTH),
    lengthError("Bio", bio, MAX_BIO_LENGTH, false),
  );
}

export function parseReport(formData: FormData): Parsed<ReportInput> {
  const reason = field(formData, "reason") as ReportInput["reason"];
  const details = field(formData, "details").trim();
  return parsed(
    { reason, details },
    Object.hasOwn(REPORT_REASONS, reason) ? null : "Choose a reason",
    lengthError("Details", details, MAX_REPORT_DETAILS_LENGTH, false),
  );
}

export function assertLogId(value: unknown): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value <= 0) {
    throw new Error("Invalid log id");
  }
  return value;
}

export function assertSlugs(value: unknown, max: number): string[] {
  if (!Array.isArray(value) || value.length > max || new Set(value).size !== value.length) {
    throw new Error("Invalid favourites");
  }
  return value.map((slug) => assertText(slug, "slug", MAX_SLUG_LENGTH));
}

export function assertText(value: unknown, label: string, max: number): string {
  if (typeof value !== "string" || value === "" || value.length > max) {
    throw new Error(`Invalid ${label}`);
  }
  return value;
}
