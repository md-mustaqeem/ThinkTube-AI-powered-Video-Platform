import { useState } from "react";
import { useGoogleLogin } from "@react-oauth/google";

export default function Login({
  isOpen,
  close,
  setIsLoggedIn = () => {},
  openRegister = () => {},
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // ✅ GOOGLE LOGIN HOOK (TOP PE — FIXED)
  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        const res = await fetch(
          "http://localhost:8081/api/users/google-login",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              token: tokenResponse.access_token,
            }),
          },
        );

        const data = await res.json();

        alert("Google Login Success");

        localStorage.setItem("user", JSON.stringify(data));
        localStorage.setItem("isLoggedIn", "true");
        localStorage.setItem("userId", data.id);

        window.location.reload();
      } catch (err) {
        alert(err.message);
      }
    },
    onError: () => alert("Google Login Failed"),
  });

  // ✅ AB CONDITIONAL RETURN (HOOK KE BAAD)
  if (!isOpen) return null;

  const handleClose = () => {
    setEmail("");
    setPassword("");
    close();
  };

  // ✅ OLD LOGIN (UNCHANGED)
  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch("http://localhost:8081/api/users/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      alert("Login Success");

      localStorage.setItem("user", JSON.stringify(data));
      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem("userId", data.id);

      window.location.reload();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-black/90 backdrop-blur-sm flex items-center justify-center">
      <div className="bg-black border border-gray-800 p-10 rounded-2xl w-full max-w-md relative shadow-xl">
        {/* Close */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-5 text-gray-400 hover:text-white text-lg"
        >
          ✕
        </button>

        {/* Logo */}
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
          <p className="text-gray-400 text-sm mt-2">Sign in to your account</p>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Email</label>
            <input
              type="email"
              className="w-full px-4 py-3 rounded-lg bg-black border border-gray-700 text-white"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Password</label>
            <input
              type="password"
              className="w-full px-4 py-3 rounded-lg bg-black border border-gray-700 text-white"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button className="w-full py-3 bg-white text-black rounded-lg font-semibold">
            Login
          </button>
        </form>

        {/* OR */}
        <div className="flex items-center gap-2 my-5">
          <div className="flex-1 h-[1px] bg-gray-700"></div>
          <span className="text-gray-500 text-sm">OR</span>
          <div className="flex-1 h-[1px] bg-gray-700"></div>
        </div>

        {/* GOOGLE BUTTON */}
        <button
          onClick={() => googleLogin()}
          className="w-full flex items-center justify-center gap-3 py-3 rounded-lg 
                     bg-[#272727] hover:bg-[#3a3a3a] border border-gray-700 
                     text-white font-medium transition"
        >
          <img
            src="https://www.svgrepo.com/show/475656/google-color.svg"
            className="w-5 h-5"
          />
          Continue with Google
        </button>

        {/* Footer */}
        <p className="text-sm text-gray-500 mt-6 text-center">
          Don’t have an account?{" "}
          <button
            onClick={() => {
              handleClose();
              openRegister();
            }}
            className="bg-red-600 text-white px-4 py-2 rounded-lg"
          >
            Create Account
          </button>
        </p>
      </div>
    </div>
  );
}
