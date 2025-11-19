import assert from 'node:assert';

const API_BASE = process.env.API_BASE ?? 'http://localhost:5000/api';
const CLIENT_BASE = process.env.CLIENT_BASE ?? 'http://localhost:5173';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? 'admin@example.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? 'admin-password';

const TEST_CONTEXT = {
  user: {
    firstName: 'Test',
    lastName: 'Passenger',
    email: `test_${Date.now()}@example.com`,
    contactNo: `9${Math.floor(Math.random() * 1_000_000_000)}`,
    password: 'Test@12345',
  },
  admin: {
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
  },
  tokens: {},
};

const log = (message) => console.log(`✅ ${message}`);

const request = async ({ method = 'GET', path, token, body }) => {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text || '{}');
  } catch {
    throw new Error(`Invalid JSON response for ${method} ${path}: ${text}`);
  }

  if (!res.ok || json.success === false) {
    throw new Error(`Request failed (${method} ${path}): ${res.status} ${json.message ?? text}`);
  }

  return json;
};

const assertIncludes = (value, expected, message) => {
  assert(
    typeof value === 'string' && value.includes(expected),
    message ?? `Expected response to include "${expected}"`
  );
};

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const runBackendTests = async () => {
  log('Starting backend checks');

  await request({ path: '/health' });
  log('Health endpoint responding');

  const register = await request({
    method: 'POST',
    path: '/auth/register',
    body: TEST_CONTEXT.user,
  });
  TEST_CONTEXT.tokens.user = register.token;
  log('User registered');

  const login = await request({
    method: 'POST',
    path: '/auth/login',
    body: { email: TEST_CONTEXT.user.email, password: TEST_CONTEXT.user.password },
  });
  TEST_CONTEXT.tokens.user = login.token;
  log('User login succeeded');

  const newPassword = `${TEST_CONTEXT.user.password}!`;
  await request({
    method: 'POST',
    path: '/auth/change-password',
    token: TEST_CONTEXT.tokens.user,
    body: { currentPassword: TEST_CONTEXT.user.password, newPassword },
  });
  TEST_CONTEXT.user.password = newPassword;
  log('Password change OK');

  const relog = await request({
    method: 'POST',
    path: '/auth/login',
    body: { email: TEST_CONTEXT.user.email, password: TEST_CONTEXT.user.password },
  });
  TEST_CONTEXT.tokens.user = relog.token;
  log('User re-login after password change succeeded');

  const adminLogin = await request({
    method: 'POST',
    path: '/admin/login',
    body: TEST_CONTEXT.admin,
  });
  TEST_CONTEXT.tokens.admin = adminLogin.token;
  log('Admin login succeeded');

  const travelDate = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const trainPayload = {
    train: {
      trainName: `Shatabdi Test ${Date.now()}`,
      runsOn: 'Daily',
      totalSeats: 1200,
      startTime: '06:00',
    },
    routes: [
      {
        currentStation: 'Mumbai Central',
        remainingSeats: 1200,
        timeFromStart: 0,
        currentDate: travelDate,
      },
      {
        currentStation: 'Surat',
        remainingSeats: 1200,
        timeFromStart: 240,
        currentDate: travelDate,
      },
      {
        currentStation: 'Ahmedabad',
        remainingSeats: 1200,
        timeFromStart: 420,
        currentDate: travelDate,
      },
    ],
  };

  const createTrain = await request({
    method: 'POST',
    path: '/admin/trains',
    token: TEST_CONTEXT.tokens.admin,
    body: trainPayload,
  });
  const { routeCode, train } = createTrain.data;
  log(`Train created (${train.trainName})`);

  await wait(500); // allow DB indexes to settle

  const searchQuery = new URLSearchParams({
    source: 'Mumbai Central',
    destination: 'Ahmedabad',
    date: travelDate,
  });
  const searchRes = await fetch(`${API_BASE}/trains/search?${searchQuery.toString()}`);
  if (!searchRes.ok) {
    throw new Error(`Train search failed: ${await searchRes.text()}`);
  }
  const search = await searchRes.json();
  assert(search.data.length > 0, 'No trains found in search');
  const picked = search.data[0];
  log('Train search returned results');

  const booking = await request({
    method: 'POST',
    path: '/tickets',
    token: TEST_CONTEXT.tokens.user,
    body: {
      trainId: picked.trainId,
      routeCode: picked.routeCode,
      sourceStation: picked.departureStation,
      destinationStation: picked.arrivalStation,
      passengers: [
        { name: 'Test Rider', age: 30, gender: 'M' },
        { name: 'Test Guest', age: 28, gender: 'F' },
      ],
      contactNo: TEST_CONTEXT.user.contactNo,
      email: TEST_CONTEXT.user.email,
    },
  });
  const ticketId = booking.data._id;
  log(`Ticket booked (${ticketId})`);

  const ticketsList = await request({
    path: '/tickets',
    token: TEST_CONTEXT.tokens.user,
  });
  assert(ticketsList.data.length > 0, 'User bookings not returned');
  log('User bookings retrieved');

  await request({
    method: 'PATCH',
    path: `/tickets/${ticketId}/cancel`,
    token: TEST_CONTEXT.tokens.user,
  });
  log('Ticket cancellation succeeded');

  await request({
    method: 'DELETE',
    path: `/admin/trains/${train._id}`,
    token: TEST_CONTEXT.tokens.admin,
  });
  log('Train deletion succeeded');

  const adminBookings = await request({
    path: '/admin/bookings',
    token: TEST_CONTEXT.tokens.admin,
  });
  assert(adminBookings.data.length >= 1, 'Admin bookings list empty unexpectedly');
  log('Admin bookings accessible');
};

const runFrontendChecks = async () => {
  log('Starting frontend checks');
  const res = await fetch(CLIENT_BASE);
  assert(res.ok, `Client not reachable at ${CLIENT_BASE}`);
  const text = await res.text();
  assertIncludes(text, 'Plan, book, and manage every IROR journey', 'Hero copy missing on home page');
  log('Client home page reachable');
};

const run = async () => {
  try {
    await runBackendTests();
    await runFrontendChecks();
    console.log('\n🎉 Full-stack smoke test completed successfully');
  } catch (error) {
    console.error('\n❌ Smoke test failed:', error.message);
    process.exitCode = 1;
  }
};

run();

