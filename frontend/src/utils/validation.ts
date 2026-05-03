export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function validateLogin(email: string, password: string): string | null {
  if (!email.trim()) return 'Email is required.';
  if (!isValidEmail(email)) return 'Enter a valid email address.';
  if (!password) return 'Password is required.';
  return null;
}

export function validateRegister(
  email: string,
  password: string,
  fullName: string
): string | null {
  if (!fullName.trim()) return 'Full name is required.';
  if (fullName.trim().length > 120) return 'Full name must be at most 120 characters.';
  const loginErr = validateLogin(email, password);
  if (loginErr) return loginErr;
  if (password.length < 6) return 'Password must be at least 6 characters.';
  if (password.length > 100) return 'Password must be at most 100 characters.';
  return null;
}
