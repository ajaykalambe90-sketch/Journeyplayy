const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { AppError } = require('../../shared/middleware/errorHandler');
const env = require('../../config/env');

const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');

const publicUser = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  phone: u.phone,
  role: u.role,
  isVerified: u.isVerified,
  createdAt: u.createdAt,
});

function createAuthService({ users, refreshTokens, otps }) {
  const dummyHash = bcrypt.hashSync('not-a-real-password', 10);
  const config = {
    bcryptRounds: 10,
    otpTtlMs: 10 * 60 * 1000, // 10 minutes
    refreshTtlMs: 30 * 24 * 60 * 60 * 1000, // 30 days
    accessTtl: '7d',
    maxFailedLogins: 5,
    lockMs: 30 * 60 * 1000, // 30 minutes
    otpDebug: env.nodeEnv === 'development',
  };

  async function issueOtp(user, purpose) {
    const code = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
    await otps.save({
      userId: user.id,
      purpose,
      codeHash: sha256(code),
      expiresAt: new Date(Date.now() + config.otpTtlMs),
    });
    // TODO: Send OTP via email/SMS
    console.log(`[DEV] OTP for ${user.email} (${purpose}): ${code}`);
    return code;
  }

  async function consumeOtp(userId, purpose, code) {
    const rec = await otps.findActive(userId, purpose);
    const bad = new AppError('Invalid or expired code', 400, 'INVALID_OTP');
    if (!rec || rec.expiresAt < new Date()) throw bad;
    if (rec.codeHash !== sha256(code)) {
      await otps.recordFailure(rec.id, config.otpMaxAttempts || 3);
      throw bad;
    }
    await otps.markUsed(rec.id);
  }

  async function issueTokens(user) {
    const accessToken = jwt.sign(
      { userId: user.id, role: user.role },
      env.jwt.secret,
      { expiresIn: env.jwt.expiresIn }
    );

    const refreshToken = jwt.sign(
      { userId: user.id, type: 'refresh' },
      env.jwt.secret,
      { expiresIn: env.jwt.refreshExpiresIn }
    );

    // Stored so refresh() can rotate and revoke it (one-time use).
    await refreshTokens.save({
      userId: user.id,
      tokenHash: sha256(refreshToken),
      expiresAt: new Date(Date.now() + config.refreshTtlMs),
    });

    return { accessToken, refreshToken };
  }

  return {
    async register({ name, email, phone, password }) {
      if (await users.findByEmail(email)) {
        throw new AppError('An account with this email already exists', 409, 'EMAIL_TAKEN');
      }
      if (phone && (await users.findByPhone(phone))) {
        throw new AppError('An account with this phone already exists', 409, 'PHONE_TAKEN');
      }
      const passwordHash = await bcrypt.hash(password, config.bcryptRounds);
      const user = await users.create({ name, email, phone: phone || null, passwordHash, role: 'traveler' });
      const code = await issueOtp(user, 'verify');
      return {
        user: publicUser(user),
        ...(config.otpDebug ? { devOtp: code } : {}),
      };
    },

    async verifyOtp({ email, otp }) {
      const user = await users.findByEmail(email);
      if (!user) throw new AppError('Invalid or expired code', 400, 'INVALID_OTP');
      await consumeOtp(user.id, 'verify', otp);
      await users.update(user.id, { isVerified: true });
      return { verified: true };
    },

    async login({ email, password }) {
      const user = await users.findByEmail(email);
      if (!user) {
        await bcrypt.compare(password, dummyHash);
        throw new AppError('Incorrect email or password', 401, 'BAD_CREDENTIALS');
      }
      if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
        throw new AppError('Too many failed attempts. Try again later.', 423, 'ACCOUNT_LOCKED');
      }
      const ok = await bcrypt.compare(password, user.passwordHash);
      if (!ok) {
        const attempts = (user.failedAttempts || 0) + 1;
        if (attempts >= config.maxFailedLogins) {
          await users.update(user.id, { failedAttempts: 0, lockedUntil: new Date(Date.now() + config.lockMs) });
        } else {
          await users.update(user.id, { failedAttempts: attempts });
        }
        throw new AppError('Incorrect email or password', 401, 'BAD_CREDENTIALS');
      }
      if (!user.isVerified) {
        throw new AppError('Verify your account before logging in', 403, 'NOT_VERIFIED');
      }
      await users.update(user.id, { failedAttempts: 0, lockedUntil: null });
      return { user: publicUser(user), ...(await issueTokens(user)) };
    },

    async refresh({ refreshToken }) {
      const decoded = jwt.verify(refreshToken, env.jwt.secret);
      if (decoded.type !== 'refresh') {
        throw new AppError('Invalid token type', 401, 'INVALID_REFRESH');
      }

      const rec = await refreshTokens.find(sha256(refreshToken));
      if (!rec) throw new AppError('Invalid refresh token', 401, 'INVALID_REFRESH');
      if (rec.revokedAt) {
        await refreshTokens.revokeAllForUser(rec.userId);
        throw new AppError('Invalid refresh token', 401, 'INVALID_REFRESH');
      }
      if (new Date(rec.expiresAt) < new Date()) {
        throw new AppError('Refresh token expired', 401, 'INVALID_REFRESH');
      }

      await refreshTokens.revoke(sha256(refreshToken)); // Rotation: one-time use
      const user = await users.findById(rec.userId);
      if (!user) throw new AppError('Invalid refresh token', 401, 'INVALID_REFRESH');
      return issueTokens(user);

    },

    async logout({ refreshToken }) {
      await refreshTokens.revoke(sha256(refreshToken));
      return { loggedOut: true };
    },

    async forgotPassword({ email }) {
      const user = await users.findByEmail(email);
      let code;
      if (user) code = await issueOtp(user, 'reset');
      return { sent: true, ...(config.otpDebug && code ? { devOtp: code } : {}) };
    },

    async resetPassword({ email, otp, newPassword }) {
      const user = await users.findByEmail(email);
      if (!user) throw new AppError('Invalid or expired code', 400, 'INVALID_OTP');
      await consumeOtp(user.id, 'reset', otp);
      const passwordHash = await bcrypt.hash(newPassword, config.bcryptRounds);
      await users.update(user.id, { passwordHash, failedAttempts: 0, lockedUntil: null });
      await refreshTokens.revokeAllForUser(user.id);
      return { reset: true };
    },

    async me(userId) {
      const user = await users.findById(userId);
      if (!user) throw new AppError('User not found', 404, 'NOT_FOUND');
      return publicUser(user);
    },
  };
}

module.exports = { createAuthService };