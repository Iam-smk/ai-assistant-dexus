import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AlertCircle, Cpu, Eye, EyeOff, KeyRound, ShieldAlert, X } from 'lucide-react';

interface DexusIotAccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const EXPECTED_IOT_USER = 'DEXUS-IOT';
const EXPECTED_IOT_PASS = 'DEXUS';

export function DexusIotAccessModal({
  isOpen,
  onClose,
  onSuccess,
}: DexusIotAccessModalProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const usernameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => {
      usernameInputRef.current?.focus();
    }, 40);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmedUser = username.trim();

    if (!trimmedUser || !password) {
      setErrorMessage('Please enter both the DEXUS IoT username and password.');
      return;
    }

    if (trimmedUser === EXPECTED_IOT_USER && password === EXPECTED_IOT_PASS) {
      setErrorMessage(null);
      setUsername('');
      setPassword('');
      onSuccess();
      return;
    }

    setErrorMessage(
      'Invalid access credentials. Please check your DEXUS IoT username and password.',
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dexus-iot-gate-title"
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-cyan-500/30 bg-slate-900 text-slate-100 shadow-2xl shadow-cyan-500/10">
        {/* Top subtle accent line */}
        <div className="h-1 w-full bg-gradient-to-r from-cyan-400 via-sky-500 to-emerald-400" />

        <div className="flex items-start justify-between gap-3 border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/35 bg-cyan-500/15 text-cyan-300">
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="dexus-iot-gate-title"
                className="text-base font-bold tracking-tight text-white"
              >
                DEXUS IoT Control Center
              </h2>
              <p className="text-xs text-slate-400">
                Physical Robot Hardware & Voice Module
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setErrorMessage(null);
              setPassword('');
              onClose();
            }}
            aria-label="Close CONNECT dialog"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5 text-[11px] leading-relaxed text-slate-300">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <span>
              Simple UI access gate to prevent accidental hardware panel entry.
              It does not encrypt or authenticate ESP32 LAN endpoints.
            </span>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="dexus-iot-username"
              className="block text-xs font-medium text-slate-300"
            >
              Access Username
            </label>
            <input
              ref={usernameInputRef}
              id="dexus-iot-username"
              type="text"
              autoComplete="off"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter IoT access username"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="dexus-iot-password"
              className="block text-xs font-medium text-slate-300"
            >
              Access Passkey
            </label>
            <div className="relative">
              <input
                id="dexus-iot-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="off"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter IoT access passkey"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 pr-10 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide passkey' : 'Show passkey'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                setErrorMessage(null);
                setPassword('');
                onClose();
              }}
              className="rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 hover:brightness-110 transition-all cursor-pointer"
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span>Open Control Center</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
