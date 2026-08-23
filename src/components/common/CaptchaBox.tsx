import React, { useState, useEffect } from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';
import { generateCaptcha, validateCaptcha } from '../../lib/captcha';

interface CaptchaBoxProps {
  onCaptchaChange?: (code: string) => void;
  onVerify?: (isValid: boolean) => void;
  value: string;
  onChange: (val: string) => void;
  error?: string;
}

export const CaptchaBox: React.FC<CaptchaBoxProps> = ({
  onCaptchaChange,
  onVerify,
  value,
  onChange,
  error
}) => {
  const [captchaCode, setCaptchaCode] = useState<string>('');

  const refresh = () => {
    const code = generateCaptcha();
    setCaptchaCode(code);
    onCaptchaChange?.(code);
    if (onVerify) {
      onVerify(validateCaptcha(value, code));
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const handleInputChange = (inputVal: string) => {
    const upperVal = inputVal.toUpperCase();
    onChange(upperVal);
    if (onVerify) {
      onVerify(validateCaptcha(upperVal, captchaCode));
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
        Kode Keamanan (Captcha)
      </label>

      <div className="flex items-center gap-3">
        {/* Visual Captcha Canvas / Plate */}
        <div className="relative select-none flex items-center justify-center px-4 py-2 bg-gradient-to-r from-slate-800 via-slate-900 to-indigo-950 rounded-xl border border-slate-700 shadow-inner">
          {/* Subtle noise line */}
          <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.08)_50%,transparent_75%)] bg-[size:16px_16px] pointer-events-none rounded-xl" />
          
          <span className="font-mono text-xl tracking-[0.35em] font-extrabold text-amber-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] italic">
            {captchaCode || '.....'}
          </span>
        </div>

        <button
          type="button"
          onClick={refresh}
          className="p-2.5 rounded-xl border border-slate-300 hover:border-slate-400 bg-white hover:bg-slate-50 text-slate-700 transition shadow-sm cursor-pointer"
          title="Segarkan Kode Captcha"
        >
          <RefreshCw className="w-4 h-4 text-slate-600 hover:rotate-180 transition-transform duration-500" />
        </button>
      </div>

      <div className="relative">
        <input
          type="text"
          value={value}
          onChange={(e) => handleInputChange(e.target.value)}
          placeholder="Ketik kode di atas"
          maxLength={6}
          className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm uppercase tracking-wider font-semibold font-mono shadow-sm"
        />
        {validateCaptcha(value, captchaCode) && (
          <div className="absolute right-3 top-2.5 text-slate-400">
            <ShieldCheck className="w-5 h-5 text-emerald-500" />
          </div>
        )}
      </div>

      {error && <p className="text-xs text-rose-600 font-medium">{error}</p>}
    </div>
  );
};
