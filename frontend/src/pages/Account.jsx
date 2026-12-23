import { useState } from "react";
import { ArrowLeft, CheckCircle2, KeyRound, ShieldAlert, Trash2, User } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import BrandLogo from "../components/BrandLogo";
import PasswordInput from "../components/PasswordInput";
import { useAuth } from "../context/AuthContext";

function Account() {
  const { user, updateProfile, changePassword, deleteAccount } = useAuth();
  const navigate = useNavigate();

  // Profile state
  const [name, setName] = useState(user?.name || "");
  const [username, setUsername] = useState(user?.username || "");
  const [profileMsg, setProfileMsg] = useState("");
  const [profileErr, setProfileErr] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  // Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passMsg, setPassMsg] = useState("");
  const [passErr, setPassErr] = useState("");
  const [savingPass, setSavingPass] = useState(false);

  // Delete account state
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteErr, setDeleteErr] = useState("");
  const [deleting, setDeleting] = useState(false);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileMsg("");
    setProfileErr("");
    setSavingProfile(true);
    try {
      await updateProfile({ name, username });
      setProfileMsg("Profile updated successfully.");
    } catch (err) {
      setProfileErr(err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPassMsg("");
    setPassErr("");
    setSavingPass(true);
    try {
      const msg = await changePassword({ currentPassword, newPassword });
      setPassMsg(msg);
      setCurrentPassword("");
      setNewPassword("");
    } catch (err) {
      setPassErr(err.message);
    } finally {
      setSavingPass(false);
    }
  };

  const handleDeleteSubmit = async (e) => {
    e.preventDefault();
    setDeleteErr("");
    setDeleting(true);
    try {
      await deleteAccount(deletePassword);
      navigate("/signup");
    } catch (err) {
      setDeleteErr(err.message);
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 pb-16">
      <header className="sticky top-0 z-40 bg-zinc-950/80 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <Link to="/" className="group">
            <BrandLogo />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-zinc-200 px-3.5 py-2 rounded-xl text-sm font-medium transition"
          >
            <ArrowLeft size={16} />
            Back to Home
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Account Settings</h1>
          <p className="text-zinc-400 text-sm mt-1">
            Manage your profile details, password, and account preferences.
          </p>
        </div>

        {/* Profile Information */}
        <section className="bg-zinc-900/70 border border-white/10 rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <User size={20} className="text-red-400" />
              <h2 className="text-xl font-bold text-white">Profile Information</h2>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-600/15 border border-emerald-500/30 text-emerald-400">
              <CheckCircle2 size={13} />
              Verified
            </span>
          </div>

          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                value={user?.email || ""}
                disabled
                className="w-full rounded-xl bg-zinc-800/40 border border-white/5 px-4 py-3 text-zinc-400 cursor-not-allowed"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  minLength={2}
                  maxLength={50}
                  required
                  className="w-full rounded-xl bg-zinc-800/80 border border-white/5 px-4 py-3 text-white placeholder-zinc-500 outline-none focus:border-red-500/60 focus:ring-2 focus:ring-red-500/30 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  minLength={3}
                  maxLength={30}
                  required
                  className="w-full rounded-xl bg-zinc-800/80 border border-white/5 px-4 py-3 text-white placeholder-zinc-500 outline-none focus:border-red-500/60 focus:ring-2 focus:ring-red-500/30 transition"
                />
              </div>
            </div>

            {profileErr && (
              <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2">
                {profileErr}
              </p>
            )}
            {profileMsg && (
              <p className="text-sm text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-3 py-2">
                {profileMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={savingProfile}
              className="bg-red-600 hover:bg-red-500 disabled:bg-red-800/60 disabled:cursor-not-allowed text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition"
            >
              {savingProfile ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </section>

        {/* Change Password */}
        <section className="bg-zinc-900/70 border border-white/10 rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <KeyRound size={20} className="text-red-400" />
            <h2 className="text-xl font-bold text-white">Change Password</h2>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <PasswordInput
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Current Password"
            />
            <PasswordInput
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New Password (min 8 characters)"
              minLength={8}
              maxLength={72}
            />

            {passErr && (
              <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2">
                {passErr}
              </p>
            )}
            {passMsg && (
              <p className="text-sm text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-3 py-2">
                {passMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={savingPass}
              className="bg-zinc-800 hover:bg-zinc-700 border border-white/10 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition"
            >
              {savingPass ? "Updating..." : "Update Password"}
            </button>
          </form>
        </section>

        {/* Danger Zone */}
        <section className="bg-red-950/20 border border-red-500/25 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <ShieldAlert size={20} className="text-red-400" />
            <h2 className="text-xl font-bold text-white">Delete Account</h2>
          </div>
          <p className="text-sm text-zinc-400">
            Permanently delete your account and all saved favorites. This action cannot be undone.
          </p>

          <form onSubmit={handleDeleteSubmit} className="space-y-4">
            <PasswordInput
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              placeholder="Enter your password to confirm deletion"
            />

            {deleteErr && (
              <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2">
                {deleteErr}
              </p>
            )}

            <button
              type="submit"
              disabled={deleting}
              className="inline-flex items-center gap-2 bg-red-600/90 hover:bg-red-600 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition"
            >
              <Trash2 size={16} />
              {deleting ? "Deleting..." : "Delete My Account"}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}

export default Account;
