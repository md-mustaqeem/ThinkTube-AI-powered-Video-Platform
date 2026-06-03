import { useState, useEffect } from "react";
import { ImageIcon } from "lucide-react";

const BASE_URL = "http://localhost:8081";

export default function EditChannel({ channel, onClose }) {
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

  // 🔥 ADD ONLY
  const [showModal, setShowModal] = useState(false);

  // ✅ Pre-fill data
  useEffect(() => {
    if (channel) {
      setForm({
        channelName: channel.channelName || "",
        handle: channel.handle || "",
        description: channel.description || "",
        channelType: channel.channelType || "Personal",
        logo: null,
        banner: null,
      });

      setLogoPreview(
        channel.logo ? `${BASE_URL}/uploads/${channel.logo}` : null,
      );
      setBannerPreview(
        channel.banner ? `${BASE_URL}/uploads/${channel.banner}` : null,
      );
    }
  }, [channel]);

  // ✅ Handle input change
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

      setForm((prev) => ({ ...prev, [name]: file }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  // ✅ Update API
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!channel?.id) {
      alert("Channel not found ❌");
      return;
    }

    setShowModal(true); // 🔥 ADD ONLY
    setLoading(true);

    try {
      const formData = new FormData();

      formData.append("channelName", form.channelName);
      formData.append("handle", form.handle);
      formData.append("description", form.description);
      formData.append("channelType", form.channelType);

      if (form.logo) formData.append("logo", form.logo);
      if (form.banner) formData.append("banner", form.banner);

      const res = await fetch(`${BASE_URL}/api/channels/update/${channel.id}`, {
        method: "PUT",
        body: formData,
      });

      if (!res.ok) {
        const err = await res.text();
        throw new Error(err || "Update failed");
      }

      await res.json();

      // 🔥 ONLY FIX (execution order correct)
      setTimeout(() => {
        alert("Channel Updated Successfully");

        setShowModal(false);

        // ✅ RESET (shifted inside)
        setForm({
          channelName: "",
          handle: "",
          description: "",
          channelType: "Personal",
          logo: null,
          banner: null,
        });

        setLogoPreview(null);
        setBannerPreview(null);

        // ✅ CLOSE FORM
        if (onClose) onClose();
      }, 2500);
    } catch (err) {
      console.error("Update Error:", err);
      alert("Error updating channel");
      setShowModal(false); // 🔥 ADD ONLY
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full bg-[#0f0f0f] p-6 rounded-2xl border border-gray-800 text-white">
      <h2 className="text-3xl font-semibold mb-4">✏️ Edit Channel</h2>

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
            required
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
            required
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
            <ImageIcon className="mx-auto mb-2" />
            Upload Logo
            <input type="file" name="logo" hidden onChange={handleChange} />
          </label>

          {logoPreview && (
            <img
              src={logoPreview}
              alt="logo"
              className="w-24 h-24 rounded-full mt-2 object-cover"
            />
          )}
        </div>

        {/* Banner */}
        <div className="flex flex-col gap-2">
          <label className="text-gray-400">Channel Banner</label>
          <label className="border-2 border-dashed border-gray-700 p-4 text-center cursor-pointer">
            <ImageIcon className="mx-auto mb-2" />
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

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-red-600 py-3 rounded-lg hover:bg-red-700 transition disabled:opacity-50"
        >
          {loading ? "Updating..." : "Update Channel"}
        </button>
      </form>

      {/* 🔥 POPUP */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-[#0f0f0f] p-6 rounded-xl text-center border border-gray-700 w-80">
            <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-red-500 mx-auto mb-4"></div>

            <h3 className="text-lg font-semibold mb-2">Updating Channel...</h3>

            <p className="text-gray-400 text-sm">
              Please wait, saving changes 🚀
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
