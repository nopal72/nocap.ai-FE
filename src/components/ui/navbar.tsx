"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useIsMobile } from "@/hooks/use-mobile";
import { User, Menu, X } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const isMobile = useIsMobile();
  const router = useRouter();

  const handleSignOut = async () => {
    const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
    try {
      const response = await fetch(`${apiBaseUrl}/auth/sign-out`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        router.push("/login");
      } else {
        console.error("Sign out failed");
      }
    } catch (error) {
      console.error("An error occurred during sign out:", error);
    }
  };

  return (
    <nav className="w-full border-b border-gray-800 bg-[#06060A] px-8 py-4">
      <div className="flex w-full items-center justify-between">
        <Link href="/">
          <div className="min-w-fit cursor-pointer px-6 py-3 text-2xl font-bold text-white transition hover:text-cyan-400">
            NOCAP.AI
          </div>
        </Link>

        {!isMobile && (
          <div className="flex flex-1 items-center justify-center gap-12">
            <Link href="/analyze" className="text-gray-400 transition hover:text-cyan-400">
              NEW ANALYZE
            </Link>
            <a href="/history" className="text-gray-400 transition hover:text-cyan-400">
              HISTORY
            </a>
          </div>
        )}

        <div className="ml-auto flex items-center gap-4">
          {isMobile && (
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-white transition hover:text-cyan-400"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          )}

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

      {isMobile && isMenuOpen && (
        <div className="mt-4 flex flex-col gap-4 border-t border-gray-700 pt-4">
          <Link href="/analyze" className="text-white transition hover:text-cyan-400">
            NEW ANALYZE
          </Link>
          <a href="/history" className="text-cyan-400 transition hover:text-cyan-400">
            HISTORY
          </a>
        </div>
      )}
    </nav>
  );
}
