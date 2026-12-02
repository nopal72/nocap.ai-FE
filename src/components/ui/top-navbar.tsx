"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { User, Menu, X } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useSignOut } from "@/features/auth/hooks/use-sign-out";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Image from "next/image";

interface TopNavbarProps {
  showBackButton?: boolean;
  backButtonLabel?: string;
  onBackClick?: () => void;
}

export default function TopNavbar({
  showBackButton = false,
  backButtonLabel = "← Back",
  onBackClick,
}: TopNavbarProps) {
  const isMobile = useIsMobile();
  const router = useRouter();
  const { signOut } = useSignOut();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
  };

  const handleBack = () => {
    if (onBackClick) {
      onBackClick();
    } else {
      router.back();
    }
  };

  return (
    <nav className="w-full border-b border-gray-800 bg-[#06060A] px-8 py-4">
      <div className="flex w-full items-center justify-between">
        {/* Logo - Left */}
        <Link href="/">
          <div className="min-w-fit cursor-pointer px-6 py-3 text-2xl font-bold text-white transition hover:text-cyan-400">
            <Image src="/images/logo-dark.webp" alt="NOCAP.AI Logo" width={120} height={32} />
          </div>
        </Link>

        {/* Menu Items - Center (Desktop) */}
        {!isMobile && (
          <div className="flex flex-1 items-center justify-center gap-12">
            <Link href="/analyze" className="text-gray-400 transition hover:text-cyan-400">
              NEW ANALYZE
            </Link>
            <Link href="/history" className="text-gray-400 transition hover:text-cyan-400">
              HISTORY
            </Link>
          </div>
        )}

        {/* Mobile Menu & Profile - Right */}
        <div className="ml-auto flex items-center gap-4">
          {/* Back Button (Optional) */}
          {showBackButton && (
            <button
              onClick={handleBack}
              className="rounded-lg bg-gray-700 px-3 py-2 text-sm whitespace-nowrap text-white transition hover:bg-gray-600"
            >
              {backButtonLabel}
            </button>
          )}

          {isMobile && (
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-white transition hover:text-cyan-400"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          )}

          {/* Profile & Credits */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <div className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-white transition hover:border-cyan-400">
                <User size={20} className="text-white" />
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-48 border-cyan-400/30 bg-[#1a2332] text-white">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-gray-700" />
              <DropdownMenuItem
                onClick={handleSignOut}
                className="cursor-pointer hover:bg-cyan-400/20"
              >
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobile && isMenuOpen && (
        <div className="mt-4 flex flex-col gap-4 border-t border-gray-700 pt-4">
          <Link href="/analyze" className="text-white transition hover:text-cyan-400">
            NEW ANALYZE
          </Link>
          <Link href="/history" className="text-cyan-400 transition hover:text-cyan-400">
            HISTORY
          </Link>
        </div>
      )}
    </nav>
  );
}
