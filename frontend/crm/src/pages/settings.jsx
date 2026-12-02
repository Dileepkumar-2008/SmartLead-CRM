import { useEffect, useState } from "react";
import API from "../services/api";

import {
  User,
  Building2,
  Lock,
  Save,
  ShieldCheck,
  CalendarDays
} from "lucide-react";

function Settings() {
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    companyName: "",
    companyPhone: "",
    companyAddress: ""
  });

  const [password, setPassword] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // LOAD PROFILE
  const fetchProfile = async () => {
    try {
      setLoading(true);

      const response = await API.get("/settings/profile");

      setProfile({
        name: response.data.name || "",
        email: response.data.email || "",
        companyName: response.data.companyName || "",
        companyPhone: response.data.companyPhone || "",
        companyAddress: response.data.companyAddress || ""
      });

      setAccount(response.data);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load profile"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // PROFILE INPUT
  const handleProfileChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value
    });
  };

  // PASSWORD INPUT
  const handlePasswordChange = (e) => {
    setPassword({
      ...password,
      [e.target.name]: e.target.value
    });
  };

  // UPDATE PROFILE
  const handleProfileSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setMessage("");
      setError("");

      const response = await API.put(
        "/settings/profile",
        profile
      );

      setMessage(response.data.message);

      await fetchProfile();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update profile"
      );
    } finally {
      setSaving(false);
    }
  };

  // CHANGE PASSWORD
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setMessage("");
      setError("");

      const response = await API.put(
        "/settings/password",
        password
      );

      setMessage(response.data.message);

      setPassword({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      });

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to change password"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-10 text-center text-slate-500">
        Loading settings...
      </div>
    );
  }

  const inputClass =
    "w-full border border-slate-300 rounded-lg p-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <div className="space-y-7">

      {/* HEADER */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">
          Settings
        </h1>

        <p className="text-slate-500 mt-2">
          Manage your profile, company and account security.
        </p>
      </div>

      {/* NOTIFICATIONS */}
      {message && (
        <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-lg">
          {message}
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
          {error}
        </div>
      )}

      {/* PROFILE SETTINGS */}
      <form
        onSubmit={handleProfileSubmit}
        className="bg-white border rounded-xl p-6"
      >

        <div className="flex items-center gap-3 mb-6">

          <div className="bg-blue-100 p-3 rounded-lg">
            <User className="text-blue-600" />
          </div>

          <div>
            <h2 className="text-xl font-bold">
              Personal Profile
            </h2>

            <p className="text-sm text-slate-500">
              Update your personal information.
            </p>
          </div>

        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          <div>
            <label className="block text-sm font-medium mb-2">
              Full Name
            </label>

            <input
              name="name"
              value={profile.name}
              onChange={handleProfileChange}
              required
              className={inputClass}
              placeholder="Enter your name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Email Address
            </label>

            <input
              type="email"
              name="email"
              value={profile.email}
              onChange={handleProfileChange}
              required
              className={inputClass}
              placeholder="Enter your email"
            />
          </div>

        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-lg mt-6 hover:bg-blue-700 disabled:opacity-50"
        >
          <Save size={18} />
          {saving ? "Saving..." : "Save Profile"}
        </button>

      </form>

      {/* COMPANY SETTINGS */}
      <form
        onSubmit={handleProfileSubmit}
        className="bg-white border rounded-xl p-6"
      >

        <div className="flex items-center gap-3 mb-6">

          <div className="bg-purple-100 p-3 rounded-lg">
            <Building2 className="text-purple-600" />
          </div>

          <div>
            <h2 className="text-xl font-bold">
              Company Details
            </h2>

            <p className="text-sm text-slate-500">
              Manage your business information.
            </p>
          </div>

        </div>

        <div className="space-y-5">

          <div>
            <label className="block text-sm font-medium mb-2">
              Company Name
            </label>

            <input
              name="companyName"
              value={profile.companyName}
              onChange={handleProfileChange}
              className={inputClass}
              placeholder="Enter company name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Company Phone
            </label>

            <input
              name="companyPhone"
              value={profile.companyPhone}
              onChange={handleProfileChange}
              className={inputClass}
              placeholder="Enter company phone"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Company Address
            </label>

            <textarea
              name="companyAddress"
              value={profile.companyAddress}
              onChange={handleProfileChange}
              rows="3"
              className={inputClass}
              placeholder="Enter company address"
            />
          </div>

        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-lg mt-6 hover:bg-blue-700 disabled:opacity-50"
        >
          <Save size={18} />
          {saving ? "Saving..." : "Save Company Details"}
        </button>

      </form>

      {/* PASSWORD SETTINGS */}
      <form
        onSubmit={handlePasswordSubmit}
        className="bg-white border rounded-xl p-6"
      >

        <div className="flex items-center gap-3 mb-6">

          <div className="bg-orange-100 p-3 rounded-lg">
            <Lock className="text-orange-600" />
          </div>

          <div>
            <h2 className="text-xl font-bold">
              Change Password
            </h2>

            <p className="text-sm text-slate-500">
              Keep your account secure.
            </p>
          </div>

        </div>

        <div className="space-y-5">

          <div>
            <label className="block text-sm font-medium mb-2">
              Current Password
            </label>

            <input
              type="password"
              name="currentPassword"
              value={password.currentPassword}
              onChange={handlePasswordChange}
              required
              className={inputClass}
              placeholder="Enter current password"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              New Password
            </label>

            <input
              type="password"
              name="newPassword"
              value={password.newPassword}
              onChange={handlePasswordChange}
              minLength={8}
              required
              className={inputClass}
              placeholder="Minimum 8 characters"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Confirm New Password
            </label>

            <input
              type="password"
              name="confirmPassword"
              value={password.confirmPassword}
              onChange={handlePasswordChange}
              minLength={8}
              required
              className={inputClass}
              placeholder="Confirm new password"
            />
          </div>

        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-lg mt-6 hover:bg-blue-700 disabled:opacity-50"
        >
          <ShieldCheck size={18} />
          {saving ? "Updating..." : "Update Password"}
        </button>

      </form>

      {/* ACCOUNT INFORMATION */}
      <div className="bg-white border rounded-xl p-6">

        <div className="flex items-center gap-3 mb-6">

          <div className="bg-green-100 p-3 rounded-lg">
            <ShieldCheck className="text-green-600" />
          </div>

          <h2 className="text-xl font-bold">
            Account Information
          </h2>

        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          <div>
            <p className="text-sm text-slate-500">
              Account Role
            </p>

            <p className="font-semibold mt-2 capitalize">
              {account?.role || "User"}
            </p>
          </div>

          <div>
            <p className="text-sm text-slate-500 flex items-center gap-2">
              <CalendarDays size={16} />
              Registration Date
            </p>

            <p className="font-semibold mt-2">
              {account?.createdAt
                ? new Date(account.createdAt).toLocaleDateString()
                : "-"}
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}

export default Settings;