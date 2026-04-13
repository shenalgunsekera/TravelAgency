import { NextRequest, NextResponse } from 'next/server';
import { verifyIdToken } from '@/lib/firebase/admin';
import { getAdminDb } from '@/lib/firebase/admin';
import { SEED_PACKAGES } from '@serendib/shared';

export async function POST(req: NextRequest) {
  const token = req.cookies.get('firebase-auth-token')?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let uid: string;
  try {
    const decoded = await verifyIdToken(token);
    uid = decoded.uid;
  } catch {
    return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
  }

  // Verify super_admin role
  const db = getAdminDb();
  const userDoc = await db.collection('users').doc(uid).get();
  const role = userDoc.data()?.role;
  if (role !== 'super_admin') {
    return NextResponse.json({ error: 'Forbidden — super_admin only' }, { status: 403 });
  }

  const batch = db.batch();
  let count = 0;

  for (const pkg of SEED_PACKAGES) {
    const ref = db.collection('packages').doc(pkg.id);
    const existing = await ref.get();
    if (!existing.exists) {
      batch.set(ref, {
        ...pkg,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      count++;
    }
  }

  await batch.commit();

  return NextResponse.json({
    success: true,
    seeded: count,
    skipped: SEED_PACKAGES.length - count,
    message: `Seeded ${count} packages (${SEED_PACKAGES.length - count} already existed).`,
  });
}
