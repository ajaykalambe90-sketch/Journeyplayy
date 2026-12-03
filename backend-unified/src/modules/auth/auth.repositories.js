const pg = require('../../config/db.postgres');
const crypto = require('crypto');

const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');

const mapUser = (r) => r && ({
  id: String(r.id),
  name: r.name,
  email: r.email,
  phone: r.phone,
  passwordHash: r.password_hash,
  role: r.role,
  isVerified: r.is_verified,
  failedAttempts: r.failed_attempts,
  lockedUntil: r.locked_until,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

const users = {
  async findByEmail(email) {
    const { rows } = await pg.query('SELECT * FROM users WHERE LOWER(email) = LOWER($1)', [email]);
    return mapUser(rows[0]);
  },

  async findByPhone(phone) {
    const { rows } = await pg.query('SELECT * FROM users WHERE phone = $1', [phone]);
    return mapUser(rows[0]);
  },

  async findById(id) {
    const { rows } = await pg.query('SELECT * FROM users WHERE id = $1', [id]);
    return mapUser(rows[0]);
  },

  async create({ name, email, phone, passwordHash, role = 'traveler' }) {
    const { rows } = await pg.query(
      `INSERT INTO users (name, email, phone, password_hash, role)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [name, email, phone, passwordHash, role]
    );
    return mapUser(rows[0]);
  },

  async update(id, patch) {
    const allowed = ['name', 'phone', 'password_hash', 'role', 'is_verified', 'failed_attempts', 'locked_until'];
    const keys = Object.keys(patch).filter((k) => allowed.includes(k));
    if (!keys.length) return;

    const sets = keys.map((k, i) => `${k} = $${i + 2}`).join(', ');
    const values = keys.map((k) => patch[k]);
    await pg.query(`UPDATE users SET ${sets} WHERE id = $1`, [id, ...values]);

    const { rows } = await pg.query('SELECT * FROM users WHERE id = $1', [id]);
    return mapUser(rows[0]);
  },
};

const mapToken = (r) => r && ({
  id: String(r.id),
  userId: String(r.user_id),
  tokenHash: r.token_hash,
  expiresAt: r.expires_at,
  revokedAt: r.revoked_at,
  createdAt: r.created_at,
});

const refreshTokens = {
  async save({ userId, tokenHash, expiresAt }) {
    await pg.query(
      'INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES ($1,$2,$3)',
      [userId, tokenHash, expiresAt]
    );
  },

  async find(tokenHash) {
    const { rows } = await pg.query('SELECT * FROM refresh_tokens WHERE token_hash = $1', [tokenHash]);
    return mapToken(rows[0]);
  },

  async revoke(tokenHash) {
    await pg.query(
      'UPDATE refresh_tokens SET revoked_at = NOW() WHERE token_hash = $1 AND revoked_at IS NULL',
      [tokenHash]
    );
  },

  async revokeAllForUser(userId) {
    await pg.query(
      'UPDATE refresh_tokens SET revoked_at = NOW() WHERE user_id = $1 AND revoked_at IS NULL',
      [userId]
    );
  },
};

const otps = {
  async save({ userId, purpose, codeHash, expiresAt }) {
    await pg.query(
      'UPDATE otp_codes SET used = TRUE WHERE user_id = $1 AND purpose = $2 AND used = FALSE',
      [userId, purpose]
    );
    await pg.query(
      'INSERT INTO otp_codes (user_id, purpose, code_hash, expires_at) VALUES ($1,$2,$3,$4)',
      [userId, purpose, codeHash, expiresAt]
    );
  },

  async findActive(userId, purpose) {
    const { rows } = await pg.query(
      `SELECT * FROM otp_codes
       WHERE user_id = $1 AND purpose = $2 AND used = FALSE
       ORDER BY created_at DESC LIMIT 1`,
      [userId, purpose]
    );
    const r = rows[0];
    return r && {
      id: String(r.id),
      codeHash: r.code_hash,
      expiresAt: r.expires_at,
      attempts: r.attempts,
    };
  },

  async markUsed(id) {
    await pg.query('UPDATE otp_codes SET used = TRUE WHERE id = $1', [id]);
  },

  async recordFailure(id, maxAttempts) {
    await pg.query(
      'UPDATE otp_codes SET attempts = attempts + 1, used = (attempts + 1 >= $2) WHERE id = $1',
      [id, maxAttempts]
    );
  },
};

module.exports = { users, refreshTokens, otps };