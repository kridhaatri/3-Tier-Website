import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useTheme } from '@/theme/ThemeProvider';
// import { useTheme } from '@/theme/ThemeProvider';

export default function ThemeSettings() {
  const [cfg, setCfg] = useState<any>(null);
  const { theme, toggle } = useTheme();

  useEffect(() => {
    api.getTheme().then(setCfg).catch(() => {});
  }, []);

  const save = async () => {
    await api.updateTheme(cfg || { mode: theme });
    alert('Theme saved');
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Theme Settings</h1>

      <pre className="bg-white p-4 rounded shadow mb-4">
        {JSON.stringify(cfg, null, 2)}
      </pre>

      <button onClick={toggle} className="px-3 py-1 border rounded">
        Toggle Theme
      </button>

      <button
        onClick={save}
        className="ml-4 px-3 py-1 bg-green-600 text-white rounded"
      >
        Save Theme
      </button>
    </div>
  );
}
