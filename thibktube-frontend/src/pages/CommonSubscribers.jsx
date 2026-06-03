import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Users, Eye, Bell, Sparkles, ChevronRight } from "lucide-react";

const BASE_URL = "http://localhost:8081";

export default function CommonSubscribers() {
  const [channels, setChannels] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  // ✅ Format subscribers (1K / 1M)
  const formatSubs = (num) => {
    if (!num) return 0;
    if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + "M";
    if (num >= 1_000) return (num / 1_000).toFixed(1) + "K";
    return num;
  };

  // ✅ Load user safely
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");
      const parsedUser = storedUser ? JSON.parse(storedUser) : null;
      setUser(parsedUser);
    } catch (err) {
      console.error("User parse error:", err);
    }
  }, []);

  // ✅ Fetch subscribed channels
  useEffect(() => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    setLoading(true);

    fetch(`${BASE_URL}/api/channels/subscribed/${user.id}`)
      .then((res) => {
        if (!res.ok) throw new Error("API failed");
        return res.json();
      })
      .then((data) => {
        setChannels(data);
      })
      .catch((err) => {
        console.error("Fetch error:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [user]);

  return (
    <div className="min-h-screen bg-[#0b0b0f] text-white px-4 md:px-8 py-8">
      {/* HEADER */}
      <div className="flex items-center justify-between flex-wrap gap-5 mb-10">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-cyan-500 via-blue-500 to-indigo-600 flex items-center justify-center shadow-[0_0_40px_rgba(6,182,212,0.35)]">
            <Users size={30} className="text-white" />
          </div>

          <div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
              My Subscriptions
            </h1>

            <p className="text-gray-400 mt-1 text-sm md:text-base">
              Explore and manage your subscribed channels
            </p>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-2 bg-white/5 border border-white/10 px-5 py-3 rounded-2xl backdrop-blur-xl">
          <Sparkles size={18} className="text-cyan-400" />

          <span className="text-sm text-gray-300">
            {channels.length} Channels
          </span>
        </div>
      </div>

      {/* ❌ Not logged in */}
      {!user?.id && (
        <div className="flex flex-col items-center justify-center py-28 text-center">
          <div className="w-24 h-24 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-6">
            <Bell size={40} className="text-cyan-400" />
          </div>

          <h2 className="text-2xl font-semibold">Login Required</h2>

          <p className="text-gray-400 mt-3 max-w-md">
            Please login to view your subscribed channels and stay connected
            with your favorite creators.
          </p>
        </div>
      )}

      {/* ⏳ Loading */}
      {user?.id && loading && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-32 rounded-3xl bg-white/[0.04] border border-white/10 animate-pulse"
            />
          ))}
        </div>
      )}

      {/* 🚫 No Data */}
      {user?.id && !loading && channels.length === 0 && (
        <div className="flex flex-col items-center justify-center py-28 text-center">
          <div className="w-24 h-24 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-6">
            <Users size={40} className="text-cyan-400" />
          </div>

          <h2 className="text-2xl font-semibold">No Subscriptions Yet</h2>

          <p className="text-gray-400 mt-3 max-w-md">
            You haven’t subscribed to any channels yet. Start exploring amazing
            creators now.
          </p>
        </div>
      )}

      {/* ✅ Channels List */}
      {user?.id && !loading && channels.length > 0 && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {channels.map((ch) => (
            <div
              key={ch.id}
              onClick={() => navigate(`/channel/${ch.id}`)}
              className="group relative overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-br from-white/[0.06] to-white/[0.02] backdrop-blur-2xl p-5 cursor-pointer transition-all duration-300 hover:border-cyan-400/40 hover:-translate-y-1 hover:shadow-[0_0_40px_rgba(6,182,212,0.12)]"
            >
              {/* GLOW */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition duration-500 bg-[radial-gradient(circle_at_top_right,rgba(6,182,212,0.18),transparent_45%)]" />

              <div className="relative z-10 flex items-center gap-5">
                {/* LOGO */}
                <div className="relative">
                  <img
                    src={
                      ch.logo
                        ? `${BASE_URL}/uploads/${ch.logo}`
                        : "https://via.placeholder.com/60"
                    }
                    alt={ch.channelName}
                    className="w-20 h-20 rounded-full object-cover border-4 border-cyan-500/30 shadow-[0_0_25px_rgba(6,182,212,0.25)]"
                  />

                  <div className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-green-400 border-2 border-[#0b0b0f]" />
                </div>

                {/* INFO */}
                <div className="flex-1 min-w-0">
                  <h2 className="text-2xl font-bold truncate group-hover:text-cyan-300 transition">
                    {ch.channelName}
                  </h2>

                  <div className="flex items-center gap-2 mt-2 text-gray-400">
                    <Users size={15} />

                    <span className="text-sm">
                      {formatSubs(ch.subscribers)} subscribers
                    </span>
                  </div>

                  <div className="flex items-center gap-2 mt-4">
                    <div className="px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-xs font-medium">
                      Subscribed
                    </div>
                  </div>
                </div>

                {/* BUTTON */}
                <button className="shrink-0 h-12 px-5 rounded-2xl bg-white text-black font-semibold flex items-center gap-2 hover:scale-105 transition">
                  <Eye size={18} />
                  View
                </button>
              </div>

              {/* FOOTER */}
              <div className="relative z-10 mt-6 pt-5 border-t border-white/10 flex items-center justify-between">
                <p className="text-sm text-gray-500">Open channel profile</p>

                <ChevronRight
                  size={20}
                  className="text-gray-400 group-hover:translate-x-1 transition"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
