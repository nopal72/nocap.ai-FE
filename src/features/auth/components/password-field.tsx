"use client";

import { Eye, EyeOff, Lock } from "lucide-react";
import { useState } from "react";

interface PasswordFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function PasswordField({ value, onChange, placeholder = "password" }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        type={visible ? "text" : "password"}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border-2 border-cyan-400/50 bg-[#1f2937] px-4 py-3 pr-12 pl-12 text-white placeholder-gray-500 transition focus:border-cyan-400 focus:outline-none"
        required
      />
      <Lock
        size={20}
        className="absolute top-1/2 left-4 -translate-y-1/2 transform text-gray-500"
      />
      <button
        type="button"
        onClick={() => setVisible((current) => !current)}
        className="absolute top-1/2 right-4 -translate-y-1/2 transform text-gray-500 transition hover:text-cyan-400"
        aria-label={visible ? "Hide password" : "Show password"}
      >
        {visible ? <EyeOff size={20} /> : <Eye size={20} />}
      </button>
    </div>
  );
}
