"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, LockKeyhole, UserRound } from "lucide-react";
import { useAuthStore } from "@/store/authStore";

export default function ProfilePage() {
  const router = useRouter();
  const { user, token, fetchProfile, updateProfile, logout, isLoading, error } = useAuthStore();
  const [name, setName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) { router.push("/auth"); return; }
    if (!user) fetchProfile().catch(() => { logout(); router.push("/auth"); });
  }, [token, user, fetchProfile, logout, router]);
  useEffect(() => { if (user) setName(user.name || ""); }, [user]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault(); setMessage(null); setLocalError(null);
    try {
      await updateProfile({ name, currentPassword: currentPassword || undefined, newPassword: newPassword || undefined });
      setCurrentPassword(""); setNewPassword(""); setMessage("Changes saved");
      window.setTimeout(() => setMessage(null), 3000);
    } catch (err: any) { setLocalError(err?.response?.data?.error?.message || "Could not save your changes."); }
  }

  if (!user) return <main className="saas-loading"><div className="loader" /> Loading settings</main>;

  return (
    <main className="settings-page">
      <header className="settings-header">
        <button className="settings-back" onClick={() => router.push("/")}><ArrowLeft size={17} /> Back to workspace</button>
        <div><p className="settings-eyebrow">Workspace settings</p><h1>Account</h1><p>Manage your profile and security preferences.</p></div>
        <button className="settings-logout" onClick={logout}>Sign out</button>
      </header>
      <div className="settings-layout">
        <nav className="settings-nav" aria-label="Settings sections"><a className="is-active" href="#profile">Profile</a><a href="#security">Security</a><a href="#workspace">Workspace</a><a href="#billing">Billing</a></nav>
        <section className="settings-content">
          {(message || localError || error) && <div className={`settings-alert ${message ? "success" : "error"}`} role="status">{message ? <CheckCircle2 size={16} /> : <span>!</span>} {message || localError || error}</div>}
          <form onSubmit={handleSave}><section className="settings-card" id="profile">
            <div className="settings-card-heading"><span className="settings-icon"><UserRound size={18} /></span><div><h2>Profile</h2><p>Your personal details and workspace identity.</p></div></div>
            <div className="settings-avatar-row"><span className="settings-avatar">{user.name?.charAt(0).toUpperCase() || user.email.charAt(0).toUpperCase()}</span><div><strong>{user.name || "User"}</strong><span>{user.email}</span></div></div>
            <label>Full name<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" /></label>
            <label>Email address<input value={user.email} disabled /><small>Email is managed by your sign-in provider.</small></label>
            <div className="settings-actions"><button className="settings-primary" type="submit" disabled={isLoading}>{isLoading ? "Saving…" : "Save changes"}</button></div>
          </section></form>
          <section className="settings-card" id="security">
            <div className="settings-card-heading"><span className="settings-icon"><LockKeyhole size={18} /></span><div><h2>Security</h2><p>Change your password and keep your account protected.</p></div></div>
            <form onSubmit={handleSave} className="settings-form-grid"><label>Current password<input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} autoComplete="current-password" /></label><label>New password<input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} autoComplete="new-password" /><small>Use at least 8 characters.</small></label><div className="settings-actions"><button className="settings-secondary" type="submit" disabled={isLoading || !currentPassword || !newPassword}>Update password</button></div></form>
          </section>
        </section>
      </div>
    </main>
  );
}
