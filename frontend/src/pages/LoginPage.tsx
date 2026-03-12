import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Button, Input } from '../components/atoms';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
      navigate('/');
    } catch {
      setError('ユーザー名またはパスワードが正しくありません');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f7f8fa]">
      <div className="bg-white p-10 rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.08)] w-full max-w-md">
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-10 h-10 bg-[#28a0d9] text-white rounded-lg flex items-center justify-center font-black text-lg">
            W
          </div>
          <h1 className="text-2xl font-extrabold text-[#28a0d9]">WorkLog</h1>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="bg-[#f7e6e6] text-[#c54c57] p-3 rounded-lg text-sm font-medium">
              {error}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-[#6e7b8b] mb-1.5">ユーザー名</label>
            <Input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full border border-[#c0c7ce] rounded-lg px-4 py-2.5 text-sm bg-[#f7f8fa] text-[#212121] focus:outline-none focus:ring-2 focus:ring-[#28a0d9] focus:border-[#28a0d9] focus:bg-white transition-all"
              placeholder="ユーザー名を入力"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#6e7b8b] mb-1.5">パスワード</label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-[#c0c7ce] rounded-lg px-4 py-2.5 text-sm bg-[#f7f8fa] text-[#212121] focus:outline-none focus:ring-2 focus:ring-[#28a0d9] focus:border-[#28a0d9] focus:bg-white transition-all"
              placeholder="パスワードを入力"
              required
            />
          </div>
          <Button variant="primary" size="lg" type="submit" disabled={loading} className="w-full">
            {loading ? 'ログイン中...' : 'ログイン'}
          </Button>
        </form>
      </div>
    </div>
  );
}
