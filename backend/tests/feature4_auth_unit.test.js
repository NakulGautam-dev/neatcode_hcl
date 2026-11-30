// backend/tests/feature4_auth_unit.test.js
import test from 'node:test';
import assert from 'node:assert';
import jwt from 'jsonwebtoken';
import { AuthService } from '../src/services/authService.js';
import { config } from '../src/config/env.js';
import { requireRoles } from '../src/middleware/roleMiddleware.js';

test('1. Feature 4: User Registration - hashes password and issues JWT', async () => {
  const result = await AuthService.register({
    fullName: 'Jane Citizen',
    email: 'jane.citizen@example.com',
    password: 'securePassword123!',
    role: 'CITIZEN',
  });

  assert.ok(result.token);
  assert.strictEqual(result.user.fullName, 'Jane Citizen');
  assert.strictEqual(result.user.email, 'jane.citizen@example.com');
  assert.strictEqual(result.user.role, 'CITIZEN');
  assert.strictEqual(result.user.passwordHash, undefined); // Never leak password hash

  // Verify JWT payload
  const decoded = jwt.verify(result.token, config.JWT_SECRET);
  assert.strictEqual(decoded.email, 'jane.citizen@example.com');
  assert.strictEqual(decoded.role, 'CITIZEN');
});

test('2. Feature 4: Guardrail - Duplicate email registration throws 409 Conflict', async () => {
  await assert.rejects(
    async () => {
      await AuthService.register({
        fullName: 'Jane Duplicate',
        email: 'jane.citizen@example.com', // Duplicate
        password: 'anotherPassword',
      });
    },
    (err) => {
      assert.strictEqual(err.statusCode, 409);
      assert.ok(err.message.includes('already exists'));
      return true;
    }
  );
});

test('3. Feature 4: Login Happy Path - verifies bcrypt hash and returns JWT', async () => {
  const loginResult = await AuthService.login({
    email: 'jane.citizen@example.com',
    password: 'securePassword123!',
  });

  assert.ok(loginResult.token);
  assert.strictEqual(loginResult.user.fullName, 'Jane Citizen');
  assert.strictEqual(loginResult.user.role, 'CITIZEN');
});

test('4. Feature 4: Guardrail - Login with incorrect password throws 401', async () => {
  await assert.rejects(
    async () => {
      await AuthService.login({
        email: 'jane.citizen@example.com',
        password: 'WRONG_PASSWORD_XYZ',
      });
    },
    (err) => {
      assert.strictEqual(err.statusCode, 401);
      assert.strictEqual(err.message, 'Invalid email or password.');
      return true;
    }
  );
});

test('5. Feature 4: Officer Role Registration - returns OFFICER role in token', async () => {
  const officerResult = await AuthService.register({
    fullName: 'Officer Dan',
    email: 'dan.officer@gov.org',
    password: 'officerPassword999!',
    role: 'OFFICER',
  });

  assert.strictEqual(officerResult.user.role, 'OFFICER');
  const decoded = jwt.verify(officerResult.token, config.JWT_SECRET);
  assert.strictEqual(decoded.role, 'OFFICER');
});

test('6. Feature 4: RBAC Guardrail - requireRoles blocks CITIZEN from OFFICER routes', () => {
  const officerGuard = requireRoles('OFFICER');

  // Case A: User is CITIZEN -> Must be blocked with 403 Forbidden
  const reqCitizen = { user: { userId: '123', role: 'CITIZEN' } };
  let citizenBlocked = false;
  officerGuard(reqCitizen, {}, (err) => {
    if (err && err.statusCode === 403) {
      citizenBlocked = true;
    }
  });
  assert.strictEqual(citizenBlocked, true);

  // Case B: User is OFFICER -> Must be allowed (calls next without error)
  const reqOfficer = { user: { userId: '456', role: 'OFFICER' } };
  let officerAllowed = false;
  officerGuard(reqOfficer, {}, (err) => {
    if (!err) {
      officerAllowed = true;
    }
  });
  assert.strictEqual(officerAllowed, true);
});
