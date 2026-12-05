import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const AUTH_EMULATOR_URL = 'http://127.0.0.1:9099';
const FIRESTORE_EMULATOR_URL = 'http://127.0.0.1:8080';
const PROJECT_ID = process.env.VITE_FIREBASE_PROJECT_ID || 'demo-ngochicken';
const API_KEY = process.env.VITE_FIREBASE_API_KEY || 'demo-api-key';
const DEFAULT_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'Admin@123456';

async function ensureAuthUser(email, password, displayName) {
  const signUpRes = await fetch(
    `${AUTH_EMULATOR_URL}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=${API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        password,
        displayName,
        returnSecureToken: true,
      }),
    },
  );

  const signUpData = await signUpRes.json();
  if (signUpRes.ok && signUpData.localId) {
    return signUpData.localId;
  }

  if (signUpData?.error?.message === 'EMAIL_EXISTS') {
    const signInRes = await fetch(
      `${AUTH_EMULATOR_URL}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, returnSecureToken: true }),
      },
    );
    const signInData = await signInRes.json();
    if (signInRes.ok && signInData.localId) {
      return signInData.localId;
    }
  }

  throw new Error(`Không tạo được user ${email}: ${JSON.stringify(signUpData)}`);
}

async function upsertUserProfile(uid, user) {
  const docUrl = `${FIRESTORE_EMULATOR_URL}/v1/projects/${PROJECT_ID}/databases/(default)/documents/users/${uid}`;
  const res = await fetch(docUrl, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer owner',
    },
    body: JSON.stringify({
      fields: {
        displayName: { stringValue: user.displayName },
        email: { stringValue: user.email },
        role: { stringValue: user.role },
        isActive: { booleanValue: Boolean(user.isActive) },
      },
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Không ghi được Firestore profile cho ${user.email}: ${text}`);
  }
}

async function upsertTable(table) {
  const nowIso = new Date().toISOString();
  const docUrl = `${FIRESTORE_EMULATOR_URL}/v1/projects/${PROJECT_ID}/databases/(default)/documents/tables/${table.id}`;
  const res = await fetch(docUrl, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer owner',
    },
    body: JSON.stringify({
      fields: {
        code: { stringValue: table.code },
        codeNormalized: { stringValue: table.code.trim().toUpperCase() },
        name: { stringValue: table.name },
        row: { integerValue: String(table.row) },
        column: { integerValue: String(table.column) },
        sortOrder: { integerValue: String(table.sortOrder) },
        qrToken: { stringValue: table.qrToken },
        isActive: { booleanValue: Boolean(table.isActive) },
        createdAt: { timestampValue: nowIso },
        updatedAt: { timestampValue: nowIso },
      },
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Không ghi được bàn ${table.code}: ${text}`);
  }
}

async function main() {
  const usersSeedPath = resolve(process.cwd(), 'database/init/users.init.json');
  const usersSeed = JSON.parse(readFileSync(usersSeedPath, 'utf8'));

  for (const user of usersSeed.users) {
    const uid = await ensureAuthUser(user.email, DEFAULT_PASSWORD, user.displayName);
    await upsertUserProfile(uid, user);
    console.log(
      `[OK] User ${user.email} (uid=${uid}, role=${user.role}, isActive=${user.isActive}) | password=${DEFAULT_PASSWORD}`,
    );
  }

  const tablesSeedPath = resolve(process.cwd(), 'database/init/tables.init.json');
  const tablesSeed = JSON.parse(readFileSync(tablesSeedPath, 'utf8'));

  for (const table of tablesSeed.tables) {
    await upsertTable(table);
    console.log(`[OK] Table ${table.code} (${table.name}) | token=${table.qrToken}`);
  }

  const menuSeedPath = resolve(process.cwd(), 'database/init/menu.init.json');
  const menuSeed = JSON.parse(readFileSync(menuSeedPath, 'utf8'));
  const nowIso = new Date().toISOString();

  for (const cat of menuSeed.categories) {
    const res = await fetch(
      `${FIRESTORE_EMULATOR_URL}/v1/projects/${PROJECT_ID}/databases/(default)/documents/categories/${cat.id}`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer owner' },
        body: JSON.stringify({
          fields: {
            name: { stringValue: cat.name },
            sortOrder: { integerValue: String(cat.sortOrder) },
            isActive: { booleanValue: Boolean(cat.isActive) },
            createdAt: { timestampValue: nowIso },
            updatedAt: { timestampValue: nowIso },
          },
        }),
      },
    );
    if (!res.ok) throw new Error(`Không ghi được danh mục ${cat.name}`);
  }
  console.log(`[OK] Seeded ${menuSeed.categories.length} menu categories`);

  for (const item of menuSeed.items) {
    const fields = {
      categoryId: { stringValue: item.categoryId },
      name: { stringValue: item.name },
      description: { stringValue: item.description || '' },
      priceVnd: { integerValue: String(item.priceVnd) },
      imageUrl: { stringValue: '' },
      sortOrder: { integerValue: String(item.sortOrder) },
      isVisible: { booleanValue: Boolean(item.isVisible) },
      isAvailable: { booleanValue: Boolean(item.isAvailable) },
      createdAt: { timestampValue: nowIso },
      updatedAt: { timestampValue: nowIso },
    };
    if (Array.isArray(item.variants) && item.variants.length > 0) {
      fields.variants = {
        arrayValue: {
          values: item.variants.map((v) => ({
            mapValue: {
              fields: {
                label: { stringValue: v.label },
                priceVnd: { integerValue: String(v.priceVnd) },
              },
            },
          })),
        },
      };
    }

    const res = await fetch(
      `${FIRESTORE_EMULATOR_URL}/v1/projects/${PROJECT_ID}/databases/(default)/documents/menuItems/${item.id}`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer owner' },
        body: JSON.stringify({ fields }),
      },
    );
    if (!res.ok) throw new Error(`Không ghi được món ${item.name}`);
  }
  console.log(`[OK] Seeded ${menuSeed.items.length} menu items`);
}

main().catch((err) => {
  console.error(
    'Lỗi seed emulator (hãy chắc chắn đã chạy `firebase emulators:start --only auth,firestore` trước):',
  );
  console.error(err.message);
  process.exit(1);
});
