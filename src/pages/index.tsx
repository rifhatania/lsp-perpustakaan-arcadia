"use client";

import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <div className="min-h-screen ">
      {/* Header */}
      <header className="container mx-auto py-6 px-4">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-100">Arcadia</h1>
        </div>
      </header>

      <section className="container mx-auto py-20 px-4 text-center">
        <h1 className="text-5xl font-bold text-gray-400 mb-6">
          Jelajahi pengalaman membaca
          <span className="text-gray-200"> Perpustakaan Arcadia </span>
        </h1>

        <p className="text-lg text-gray-300 mb-10 max-w-xl mx-auto">
          Explore our collection and enjoy the best reading experience.
        </p>

        <div className="flex justify-center gap-4">
          <Button
            className="px-6 py-2 bg-white text-gray-800 hover:bg-gray-700"
            onClick={() => (window.location.href = "/login")}
          >
            Login
          </Button>

          <Button
            className="px-6 py-2"
            variant="outline"
            onClick={() => (window.location.href = "/register")}
          >
            Register
          </Button>
        </div>
      </section>
    </div>
  );
}
