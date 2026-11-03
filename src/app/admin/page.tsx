import type { Metadata } from 'next';
import { isAdmin } from '@/lib/auth';
import { cloudinaryConfigured } from '@/lib/cloudinary';
import { getPortfolio } from '@/lib/content';
import { hasDb } from '@/lib/mongodb';
import AdminApp from './AdminApp';

export const metadata: Metadata = {
  title: 'Admin — Portfolio',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const loggedIn = await isAdmin();
  const data = loggedIn ? await getPortfolio() : null;
  return <AdminApp data={data} dbReady={hasDb()} cloudReady={cloudinaryConfigured()} />;
}
