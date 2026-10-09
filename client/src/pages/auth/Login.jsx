
// client/src/pages/auth/Login.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';

export default function Login() {
  const [username, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const roleRedirects = {
    SUPER_ADMIN: '/super-admin/dashboard',
    SUPER_MANAGER: '/super-manager/dashboard',
    CENTER_ADMIN: '/admin/dashboard',
    ADMIN: '/admin/dashboard',
    MANAGER: '/manager/dashboard',
    STAFF: '/staff/dashboard',
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      // Clean inputs prior to network request
      const cleanUserName = username.trim();
      const user = await login(cleanUserName, password);

      const redirectPath = roleRedirects[user?.role];

      if (redirectPath) {
        navigate(redirectPath, { replace: true });
      } else {
        // Fallback for unmapped roles
        console.warn(`No specific route found for role: ${user?.role}`);
        navigate('/staff/dashboard', { replace: true });
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Invalid email or password. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-blue-700 flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md bg-slate-100 rounded-xl shadow-lg border border-slate-200 p-8">

        <div className="text-center mb-8">
          {/* Logo Branding */}
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-full p-2 mb-3 shadow-sm border border-slate-200">
            <img
              src="https://tse3.mm.bing.net/th/id/OIP.DWbRtlZiQnl7rMNN8px0BQHaHa?r=0&rs=1&pid=ImgDetMain&o=7&rm=3"
              alt="Addis Mesob Logo"
              className="w-full h-full object-contain rounded-full"
            />
          </div>

          <h1 className="text-2xl font-bold text-slate-800">
            Addis Mesob Reporting System
          </h1>

          <p className="text-slate-500 text-sm mt-1">
            Sign in to access your dashboard
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm flex items-center gap-2 rounded">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Username */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Username
            </label>

            <input
              type="text"
              required
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-white"
              placeholder="Enter your username or email..."
              value={username}
              onChange={(e) => setUserName(e.target.value)}
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                className="w-full px-3 py-2 pr-10 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-white"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          {/* Sign In */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg transition duration-200 disabled:opacity-50 text-sm flex items-center justify-center"
          >
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </button>

        </form>
      </div>
    </div>
  );
}

