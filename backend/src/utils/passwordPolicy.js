const WEAK_PASSWORDS = new Set(['123456', 'password', 'admin123', '12345678', 'qwerty']);

export function validatePasswordStrength(password) {
  if (!password || typeof password !== 'string') {
    return { valid: false, reason: 'Password is required.' };
  }
  if (password.length < 8) {
    return { valid: false, reason: 'Password must be at least 8 characters long.' };
  }
  if (WEAK_PASSWORDS.has(password.toLowerCase())) {
    return { valid: false, reason: 'Password is too weak (cannot be a common default like 123456).' };
  }
  return { valid: true };
}

export function assertProductionSecurity(env) {
  if (!env.isProd) return;

  const check = validatePasswordStrength(env.adminPassword);
  if (!check.valid) {
    throw new Error(
      `[SECURITY] Refusing to start/seed in production: ADMIN_PASSWORD is weak (${check.reason}). Set a strong password in .env.`
    );
  }

  if (!env.jwtSecret || env.jwtSecret.includes('change-this') || env.jwtSecret.length < 32) {
    throw new Error(
      '[SECURITY] Refusing to start in production: JWT_SECRET must be at least 32 characters and not a default placeholder.'
    );
  }
}
