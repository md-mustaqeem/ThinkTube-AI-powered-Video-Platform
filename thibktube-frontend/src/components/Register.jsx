import { useState, useEffect } from "react";

export default function Register({ isOpen, close }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    mobileNumber: "",
  });
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }

    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === "profilePic") {
      const file = files[0];
      setForm({ ...form, profilePic: file });

      if (file) {
        setPreview(URL.createObjectURL(file));
      }
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.profilePic) {
      alert("Please select profile image ❌");
      return;
    }

    const formData = new FormData();
    formData.append("name", form.name);
    formData.append("email", form.email);
    formData.append("password", form.password);
    formData.append("mobileNumber", form.mobileNumber);
    formData.append("profilePic", form.profilePic);

    await fetch("http://localhost:8081/api/users/save", {
      method: "POST",
      body: formData,
    });

    alert("User Registered Successfully");
    close();
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-black/90 backdrop-blur-sm overflow-y-auto flex justify-center items-start">
      {/* SAME BOX AS LOGIN */}
      <div className="bg-black border border-gray-800 p-10 rounded-2xl w-full max-w-md relative shadow-xl my-10">
        {/* Close */}
        <button
          onClick={close}
          className="absolute top-4 right-5 text-gray-400 hover:text-white text-lg"
        >
          ✕
        </button>

        {/* Logo SAME */}
        <div className="flex flex-col items-center mb-6">
          <h1 className="text-2xl font-bold text-white flex items-center gap-0">
            {/* Logo */}
            <div className="w-14 h-14 flex items-center justify-center overflow-visible">
              <svg viewBox="0 0 120 120" className="w-8 h-8 -mr-1">
                <polygon points="30,20 60,40 30,60" fill="#ff0000" />
                <polygon points="60,40 100,60 60,80" fill="#ff0000" />
                <polygon points="30,60 60,80 45,100 15,75" fill="#ff0000" />
              </svg>
            </div>

            {/* Text */}
            <span className="-ml-1">SmartLearnTube</span>
          </h1>
          <p className="text-gray-400 text-sm mt-2">Create your account</p>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Upload (compact like login spacing) */}
          <div className="flex flex-col items-center gap-2 mb-2">
            <div className="relative group">
              {preview ? (
                <img
                  src={preview}
                  alt="profile"
                  className="w-20 h-20 rounded-full object-cover border border-gray-700"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 text-xs border border-gray-700">
                  Upload
                </div>
              )}

              <label className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-full opacity-0 group-hover:opacity-100 transition cursor-pointer">
                <span className="text-white text-xs">Change</span>
                <input
                  type="file"
                  name="profilePic"
                  accept="image/*"
                  onChange={handleChange}
                  className="hidden"
                />
              </label>
            </div>

            <p className="text-sm text-gray-500">Profile photo</p>
          </div>

          {/* Name */}
          <div>
            <label className="block text-sm text-gray-400 mb-1">Name</label>
            <input
              type="text"
              name="name"
              placeholder="Name"
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-lg bg-black border border-gray-700 text-white"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm text-gray-400 mb-1">Email</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-lg bg-black border border-gray-700 text-white"
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm text-gray-400 mb-1">Password</label>
            <input
              type="password"
              name="password"
              placeholder="Enter password"
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-lg bg-black border border-gray-700 text-white"
            />
          </div>

          {/* Mobile */}
          <div>
            <label className="block text-sm text-gray-400 mb-1">
              Mobile Number
            </label>
            <input
              type="tel"
              name="mobileNumber"
              placeholder="Enter mobile number"
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-lg bg-black border border-gray-700 text-white"
            />
          </div>

          {/* Button SAME */}
          <button
            type="submit"
            className="w-full py-3 bg-white text-black rounded-lg hover:bg-gray-200 transition font-semibold"
          >
            Create Account
          </button>
        </form>
      </div>
    </div>
  );
}
