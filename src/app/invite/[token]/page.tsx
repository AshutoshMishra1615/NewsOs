"use client";

import { useState } from "react";
import { acceptInvite } from "@/app/actions/users";
import { useRouter } from "next/navigation";
import { use } from "react";

export default function AcceptInvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params);
  const router = useRouter();

  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const res = await acceptInvite(token, password, name);
    
    if (res.success) {
      router.push("/login?message=Account+activated.+Please+log+in.");
    } else {
      setError(res.error || "Failed to activate account.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-container-lowest flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-primary font-serif">
          NewsPress OS
        </h2>
        <p className="mt-2 text-center text-sm text-on-surface-variant">
          Complete your account setup
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-surface py-8 px-4 shadow sm:rounded-lg sm:px-10 border border-outline-variant">
          
          {error && (
            <div className="mb-4 p-3 bg-error/10 text-error text-sm rounded">
              {error}
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-medium text-on-surface">Full Name</label>
              <div className="mt-1">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="appearance-none block w-full px-3 py-2 border border-outline-variant rounded-md shadow-sm placeholder-on-surface-variant focus:outline-none focus:ring-secondary focus:border-secondary sm:text-sm bg-surface"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-on-surface">Password</label>
              <div className="mt-1">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="appearance-none block w-full px-3 py-2 border border-outline-variant rounded-md shadow-sm placeholder-on-surface-variant focus:outline-none focus:ring-secondary focus:border-secondary sm:text-sm bg-surface"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-on-secondary bg-secondary hover:bg-secondary/90 focus:outline-none disabled:opacity-50 transition-colors"
              >
                {isLoading ? "Activating..." : "Set Password & Activate"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
