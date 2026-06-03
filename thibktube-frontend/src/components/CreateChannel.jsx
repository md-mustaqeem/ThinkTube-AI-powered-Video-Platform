import { useState } from "react";
import { ImageIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function CreateChannel({ onChannelCreated }) {
  const [form, setForm] = useState({
    channelName: "",
    handle: "",
    description: "",
    channelType: "Personal",
    logo: null,
    banner: null,
  });

  const [logoPreview, setLogoPreview] = useState(null);
  const [bannerPreview, setBannerPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [showModal, setShowModal] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (files) {
      const file = files[0];

      if (name === "logo") {
        setLogoPreview(URL.createObjectURL(file));
      }

      if (name === "banner") {
        setBannerPreview(URL.createObjectURL(file));
      }

      setForm({ ...form, [name]: file });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setShowModal(true); // 🔥 popup open
    setLoading(true);
    setErrorMsg("");

    try {
      const formData = new FormData();
      const user = JSON.parse(localStorage.getItem("user"));

      formData.append("channelName", form.channelName);
      formData.append("handle", form.handle);
      formData.append("description", form.description);
      formData.append("channelType", form.channelType);
      formData.append("userId", user.id);

      if (form.logo) formData.append("logo", form.logo);
      if (form.banner) formData.append("banner", form.banner);

      const res = await fetch("http://localhost:8081/api/channels/create", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        throw new Error("Failed to create channel");
      }

      const data = await res.json();

      console.log("🔥 FULL RESPONSE:", data); // 👈 ADD

      // ✅🔥 IMPORTANT FIX (ONLY ADD)
      // const existingUser = JSON.parse(localStorage.getItem("user"));

      // if (existingUser) {
      //   const updatedUser = {
      //     ...existingUser,
      //     channelId: data.id, // 👈 NEW CHANNEL ID SAVE
      //   };

      //   localStorage.setItem("user", JSON.stringify(updatedUser));

      //   console.log("✅ ChannelId saved:", updatedUser.channelId);
      // }

      const existingUser = JSON.parse(localStorage.getItem("user"));

      const channelId = data.id || data.channelId || data.data?.id;

      console.log("🔥 FINAL CHANNEL ID:", channelId);

      if (existingUser && channelId) {
        const updatedUser = {
          ...existingUser,
          channelId: channelId,
        };

        localStorage.setItem("user", JSON.stringify(updatedUser));

        console.log("✅ SAVED USER:", updatedUser);
      }

      // ✅ delay + redirect
      setTimeout(() => {
        onChannelCreated && onChannelCreated(data);
        navigate("/user-dashboard");
      }, 2500);
    } catch (error) {
      setErrorMsg(error.message);
      setShowModal(false); // ❌ error pe popup close
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-[#0f0f0f] p-6 rounded-2xl border border-gray-800 text-white">
      <h2 className="text-3xl font-semibold mb-4">📺 Create Channel</h2>

      {errorMsg && (
        <div className="bg-red-500/20 border border-red-500 text-red-400 p-3 rounded-lg mb-4">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Channel Name */}
        <div className="flex flex-col gap-1">
          <label className="text-lg text-gray-400">Channel Name</label>
          <input
            type="text"
            name="channelName"
            value={form.channelName}
            onChange={handleChange}
            className="p-3 rounded-lg bg-black border border-gray-700 outline-none focus:border-red-500"
          />
        </div>

        {/* Handle */}
        <div className="flex flex-col gap-1">
          <label className="text-lg text-gray-400">Handle</label>
          <input
            type="text"
            name="handle"
            value={form.handle}
            onChange={handleChange}
            className="p-3 rounded-lg bg-black border border-gray-700 outline-none focus:border-red-500"
          />
        </div>

        {/* Description */}
        <div className="flex flex-col gap-1">
          <label className="text-lg text-gray-400">Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={3}
            className="p-3 rounded-lg bg-black border border-gray-700 outline-none focus:border-red-500"
          />
        </div>

        {/* Channel Type */}
        <div className="space-y-2">
          <p className="text-lg text-gray-400">Channel Type</p>
          {["Personal", "Business", "Education"].map((type) => (
            <label key={type} className="flex items-center gap-2">
              <input
                type="radio"
                name="channelType"
                value={type}
                checked={form.channelType === type}
                onChange={handleChange}
                className="accent-red-600"
              />
              {type}
            </label>
          ))}
        </div>

        {/* Logo */}
        <div className="flex flex-col gap-2">
          <label className="text-gray-400">Channel Logo</label>

          <label className="border-2 border-dashed border-gray-700 p-4 text-center cursor-pointer">
            Upload Logo
            <input type="file" name="logo" hidden onChange={handleChange} />
          </label>

          {logoPreview && (
            <img
              src={logoPreview}
              alt="logo"
              className="w-24 h-24 object-cover mt-2 rounded-full mx-auto"
            />
          )}
        </div>

        {/* Banner */}
        <div className="flex flex-col gap-2">
          <label className="text-gray-400">Channel Banner</label>

          <label className="border-2 border-dashed border-gray-700 p-4 text-center cursor-pointer">
            Upload Banner
            <input type="file" name="banner" hidden onChange={handleChange} />
          </label>

          {bannerPreview && (
            <img
              src={bannerPreview}
              alt="banner"
              className="w-full h-40 object-cover mt-2 rounded-lg"
            />
          )}
        </div>

        {/* Button */}
        <button
          disabled={loading}
          className="w-full bg-red-600 py-3 rounded-lg"
        >
          {loading ? "Creating..." : "Create Channel"}
        </button>
      </form>

      {/* 🔥 POPUP MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-[#0f0f0f] p-6 rounded-xl text-center border border-gray-700 w-80">
            <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-red-500 mx-auto mb-4"></div>

            <h3 className="text-lg font-semibold mb-2">Creating Channel...</h3>

            <p className="text-gray-400 text-sm">
              Please wait, setting up your channel 🚀
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
