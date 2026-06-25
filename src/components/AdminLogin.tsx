import { useState } from 'react';
import { Shield, ArrowLeft, EyeOff } from 'lucide-react';
import { login } from '../lib/api';

interface AdminLoginProps {
  onLogin: (token: string) => void;
  onBack: () => void;
}

export default function AdminLogin({ onLogin, onBack }: AdminLoginProps) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await login(username, password);
      onLogin(data.token);
    } catch {
      setError('Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center p-6">
      <div className="absolute top-6 left-6">
        <button onClick={onBack} className="text-zinc-500 hover:text-orange-500 transition-all flex items-center gap-2">
          <ArrowLeft size={18} />
          <span className="text-[10px] font-mono tracking-widest uppercase">Vissza</span>
        </button>
      </div>
      <div className="w-full max-w-sm">
        <div className="bg-black border border-zinc-800 p-8 relative">
          <div className="absolute -inset-[1px] bg-gradient-to-r from-orange-500 via-orange-600 to-red-600 opacity-20 -z-10" />
          <div className="text-center mb-8">
            <div className="inline-flex p-4 rounded-none bg-zinc-900 text-orange-600 border border-zinc-700 mb-4">
              <Shield size={24} />
            </div>
            <h2 className="font-tech text-lg font-bold tracking-widest text-white uppercase italic">Admin Access</h2>
            <p className="text-zinc-600 text-[10px] font-tech tracking-widest uppercase mt-2">Authentikáció szükséges</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-[9px] font-bold text-zinc-500 mb-2 block tracking-[0.3em] uppercase">Felhasználónév</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-5 py-4 rounded-none border border-zinc-800 bg-zinc-900/50 text-orange-500 focus:border-orange-600 focus:bg-orange-600/5 transition-all outline-none placeholder:text-zinc-700 font-mono text-sm"
                placeholder="USERNAME"
                required
              />
            </div>
            <div>
              <label className="text-[9px] font-bold text-zinc-500 mb-2 block tracking-[0.3em] uppercase">Jelszó</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-5 py-4 rounded-none border border-zinc-800 bg-zinc-900/50 text-orange-500 focus:border-orange-600 focus:bg-orange-600/5 transition-all outline-none placeholder:text-zinc-700 font-mono text-sm"
                placeholder="PASSWORD"
                required
              />
            </div>
            {error && (
              <div className="text-red-500 text-[10px] font-mono tracking-wider uppercase flex items-center gap-2">
                <EyeOff size={12} /> {error}
              </div>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-none font-bold uppercase tracking-[0.5em] text-[10px] text-white border border-orange-600/50 hover:bg-orange-600 hover:text-black transition-all flex items-center justify-center gap-2"
            >
              {loading ? 'AUTH...' : 'Belépés'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
