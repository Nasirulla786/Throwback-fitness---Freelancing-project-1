import crypto from "node:crypto";

export function generateNumericOtp(digits = 6) {
  const min = 10 ** (digits - 1);
  const max = 10 ** digits;
  return String(crypto.randomInt(min, max));
}

export function generateRandomToken() {
  return crypto.randomBytes(32).toString("hex");
}

export function hashSecret(value) {
  return crypto.createHash("sha256").update(String(value)).digest("hex");
}
