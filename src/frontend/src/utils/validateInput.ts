/**
 * Validates that a string is not empty after trimming whitespace
 */
export function isNonEmpty(value: string): boolean {
  return value.trim().length > 0;
}

/**
 * Validates that a string meets minimum length requirement
 */
export function hasMinLength(value: string, minLength: number): boolean {
  return value.trim().length >= minLength;
}

/**
 * Validates that a string does not exceed maximum length
 */
export function hasMaxLength(value: string, maxLength: number): boolean {
  return value.trim().length <= maxLength;
}

/**
 * Validates that a string length is within a range
 */
export function isLengthInRange(
  value: string,
  minLength: number,
  maxLength: number,
): boolean {
  const length = value.trim().length;
  return length >= minLength && length <= maxLength;
}

/**
 * Validates that a value is a valid number
 */
export function isValidNumber(value: string): boolean {
  const num = Number.parseFloat(value);
  return !Number.isNaN(num) && Number.isFinite(num);
}

/**
 * Validates that a number is within a range
 */
export function isNumberInRange(
  value: number,
  min: number,
  max: number,
): boolean {
  return value >= min && value <= max;
}

/**
 * Validates that a string matches a pattern
 */
export function matchesPattern(value: string, pattern: RegExp): boolean {
  return pattern.test(value);
}

/**
 * Validates verification code format (6 alphanumeric characters)
 */
export function isValidVerificationCode(code: string): boolean {
  return /^[A-Z0-9]{6}$/.test(code.trim().toUpperCase());
}
