import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';

export default function Profile() {
  const { user } = useAuth();

  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');

  useEffect(() => {
    const name =
      (user as any)?.displayName ||
      (user as any)?.display_name ||
      '';
    setDisplayName(name);
  }, [user]);

  const save = async () => {
    await api.updateProfile({ displayName, bio });
    alert('Profile updated');
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Profile</h1>

      <div className="bg-white p-4 rounded shadow space-y-3">
        <input
          className="border p-2 w-full rounded"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
        />

        <textarea
          className="border p-2 w-full rounded"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
        />

        <button onClick={save} className="px-4 py-2 bg-blue-600 text-white rounded">
          Save
        </button>
      </div>
    </div>
  );
}
