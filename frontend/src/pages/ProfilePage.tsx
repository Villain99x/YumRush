import { useEffect, useState } from 'react';
import * as usersApi from '../api/usersApi';
import { getApiErrorMessage } from '../api/client';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { Spinner } from '../components/ui/Spinner';
import type { UserProfile } from '../types';
import { formatDateTime } from '../utils/format';

export function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const me = await usersApi.fetchMe();
        if (!cancelled) setProfile(me);
      } catch (e) {
        if (!cancelled) setError(getApiErrorMessage(e));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      <h1 className="text-3xl font-bold text-stone-900">Profile</h1>
      <p className="mt-1 text-stone-600">Details from <code className="rounded bg-stone-100 px-1">GET /api/users/me</code>.</p>
      <ErrorBanner message={error} />
      {loading || !profile ? (
        <Spinner />
      ) : (
        <dl className="mt-6 max-w-md space-y-3 rounded-xl border border-stone-200 bg-white p-6 shadow-sm text-sm">
          <div>
            <dt className="text-stone-500">Full name</dt>
            <dd className="font-medium text-stone-900">{profile.fullName}</dd>
          </div>
          <div>
            <dt className="text-stone-500">Email</dt>
            <dd className="font-medium text-stone-900">{profile.email}</dd>
          </div>
          <div>
            <dt className="text-stone-500">Role</dt>
            <dd className="font-medium text-stone-900">{profile.role}</dd>
          </div>
          <div>
            <dt className="text-stone-500">Member since</dt>
            <dd className="font-medium text-stone-900">{formatDateTime(profile.createdAt)}</dd>
          </div>
        </dl>
      )}
    </div>
  );
}
