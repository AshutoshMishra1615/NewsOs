"use client";

import { useState } from "react";
import { inviteUser } from "@/app/actions/users";
import { UserRole } from "@prisma/client";
import { usePermissions } from "@/hooks/use-permissions";
import { useRouter } from "next/navigation";

export default function InviteUserPage() {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole>("REPORTER");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{type: 'error'|'success', text: string} | null>(null);
  
  const { can, isLoading: permsLoading } = usePermissions();
  const router = useRouter();

  if (permsLoading) return <div className="p-8">Loading...</div>;
  if (!can("user:invite")) {
    return <div className="p-8 text-error font-bold">Unauthorized. Admins only.</div>;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage(null);

    const res = await inviteUser(email, role);
    if (res.success) {
      setMessage({ type: 'success', text: `Invite sent to ${email} (Check terminal console for the link!)` });
      setEmail("");
    } else {
      setMessage({ type: 'error', text: res.error || "Failed to send invite." });
    }
    
    setIsLoading(false);
  };

  return (
    <main className="p-8 max-w-2xl mx-auto md:ml-[calc(theme(spacing.sidebar-width)+2rem)] pt-toolbar-height h-screen flex flex-col">
      <div className="mb-8 mt-6">
        <h2 className="text-3xl font-bold font-serif tracking-tight text-primary">Invite User</h2>
        <p className="text-muted-foreground mt-1 font-sans">
          Send an invitation link to a new staff member.
        </p>
      </div>

      <div className="bg-surface border border-outline-variant rounded-xl p-6 shadow-sm">
        {message && (
          <div className={`p-4 rounded mb-6 ${message.type === 'success' ? 'bg-primary/10 text-primary' : 'bg-error/10 text-error'}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="font-ui-label-bold text-on-surface block">Email Address</label>
            <input 
              type="email" 
              required 
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full p-3 border border-outline-variant rounded bg-surface focus:outline-none focus:border-secondary transition-colors"
              placeholder="reporter@newspress.os"
            />
          </div>

          <div className="space-y-2">
            <label className="font-ui-label-bold text-on-surface block">Role</label>
            <select 
              value={role}
              onChange={e => setRole(e.target.value as UserRole)}
              className="w-full p-3 border border-outline-variant rounded bg-surface focus:outline-none focus:border-secondary transition-colors"
            >
              <option value="REPORTER">Reporter</option>
              <option value="EDITOR">Editor</option>
              <option value="LAYOUT_DESIGNER">Layout Designer</option>
              <option value="ADVERTISER">Advertiser</option>
              <option value="ADMIN">Admin</option>
            </select>
            <p className="text-ui-label-sm text-on-surface-variant">Determines access to Studio, Admin, and Ad modules.</p>
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full py-3 bg-secondary text-on-secondary font-bold rounded hover:bg-secondary/90 transition-colors disabled:opacity-50"
          >
            {isLoading ? "Sending..." : "Send Invite"}
          </button>
        </form>
      </div>
    </main>
  );
}
