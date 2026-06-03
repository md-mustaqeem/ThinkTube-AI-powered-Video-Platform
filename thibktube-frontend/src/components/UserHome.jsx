import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarDays, Tag } from "lucide-react";
import EditChannel from "./EditChannel";

const BASE_URL = "http://localhost:8081";

export default function UserHome() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [channel, setChannel] = useState(null);
  const [videos, setVideos] = useState([]);
  const [showEdit, setShowEdit] = useState(false);
  const [activeTab, setActiveTab] = useState("videos");

  //  USER FETCH
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) return navigate("/login");

    setUser(JSON.parse(storedUser));
  }, [navigate]);

  //  CHANNEL FETCH
  useEffect(() => {
    if (!user) return;

    fetch(`${BASE_URL}/api/channels/user/${user.id}`)
      .then((res) => res.json())
      .then(setChannel)
      .catch(() => setChannel(null));
  }, [user]);

  //  VIDEOS FETCH
  useEffect(() => {
    if (!channel) return;

    fetch(`${BASE_URL}/api/channels/channel/${channel.id}`)
      .then((res) => res.json())
      .then((data) => {
        console.log("VIDEOS:", data);

        const sorted = data.sort((a, b) => b.id - a.id);
        setVideos(sorted);
      })
      .catch(() => setVideos([]));
  }, [channel]);

  //  TOTAL VIEWS
  const totalViews = videos.reduce((sum, v) => sum + (v.views || 0), 0);

  const totalLikes = videos.reduce((sum, v) => sum + (v.likes || 0), 0);

  const totalDislikes = videos.reduce((sum, v) => sum + (v.dislikes || 0), 0);

  // 🔥 ADD THIS
  const totalWatchTime = videos.reduce((sum, v) => sum + (v.watchTime || 0), 0);

  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    return `${hrs}h ${mins}m ${secs}s`;
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white pt-0 pl-2 pr-2">
      {/* ================= PROFILE ================= */}
      <h1 className="text-2xl font-bold tracking-wide text-white">
        User Profile
      </h1>
      <br />
      <div className="flex items-center gap-6 mb-4">
        <img
          src={
            user?.profileImage
              ? user.profileImage.startsWith("http")
                ? user.profileImage
                : `${BASE_URL}/uploads/${user.profileImage}`
              : "https://via.placeholder.com/100"
          }
          className="w-20 h-20 rounded-full object-cover"
        />

        <div>
          <h1 className="text-xl font-bold">Name : {user.name}</h1>
          <p className="text-gray-400 text-sm">Email : {user.email}</p>
          <p className="text-gray-400 text-sm">
            Mobile Number : {user.mobileNumber}
          </p>
        </div>
      </div>

      {/* ================= CHANNEL ================= */}
      {channel ? (
        <>
          {/* BANNER */}
          <div className="relative h-40  overflow-hidden">
            <img
              src={`${BASE_URL}/uploads/${channel.banner}`}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
          </div>

          {/* CHANNEL INFO */}
          <div className="relative -mt-0 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-xl">
            {/* TOP ROW (logo + title + button) */}
            <div className="flex flex-col md:flex-row gap-6 items-start">
              {/* LOGO */}
              <img
                src={`${BASE_URL}/uploads/${channel.logo}`}
                className="w-28 h-28 rounded-full object-cover border-4 border-black"
              />

              {/* TITLE + BUTTON */}
              <div className="flex-1 text-left">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-bold">{channel.channelName}</h2>

                  <button
                    onClick={() => setShowEdit(!showEdit)}
                    className="bg-red-500 px-4 py-2 rounded-lg hover:bg-red-600"
                  >
                    Channel Edit
                  </button>
                </div>

                {/* HANDLE */}
                <p className="text-gray-400 mt-1">{channel.handle}</p>
              </div>
            </div>

            {/*  STATS (FULL LEFT START) */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mt-6">
              <div className="bg-gradient-to-br from-red-500/20 to-yellow-400/10 backdrop-blur border border-white/10 p-5 rounded-2xl shadow-md hover:scale-105 hover:shadow-red-500/20 transition">
                <p className="text-sm text-gray-300">Subscribers</p>
                <p className="text-xl font-semibold mt-1 text-white">
                  {channel.subscribers || 0}
                </p>
              </div>

              <div className="bg-gradient-to-br from-yellow-400/20 to-orange-500/10 backdrop-blur border border-white/10 p-5 rounded-2xl shadow-md hover:scale-105 hover:shadow-yellow-500/20 transition">
                <p className="text-sm text-gray-300">Total Views</p>
                <p className="text-xl font-semibold mt-1 text-white">
                  {totalViews}
                </p>
              </div>

              <div className="bg-gradient-to-br from-orange-500/20 to-blue-500/10 backdrop-blur border border-white/10 p-5 rounded-2xl shadow-md hover:scale-105 hover:shadow-orange-500/20 transition">
                <p className="text-sm text-gray-300">Videos</p>
                <p className="text-xl font-semibold mt-1 text-white">
                  {videos.length}
                </p>
              </div>

              <div className="bg-gradient-to-br from-blue-500/20 to-green-500/10 backdrop-blur border border-white/10 p-5 rounded-2xl shadow-md hover:scale-105 hover:shadow-blue-500/20 transition">
                <p className="text-sm text-gray-300">Likes</p>
                <p className="text-xl font-semibold mt-1 text-green-400">
                  👍 {totalLikes}
                </p>
              </div>

              <div className="bg-gradient-to-br from-red-500/10 to-[#121212] backdrop-blur border border-white/10 p-5 rounded-2xl shadow-md hover:scale-105 hover:shadow-red-500/20 transition">
                <p className="text-sm text-gray-400">Dislikes</p>
                <p className="text-xl font-semibold mt-1 text-red-400">
                  👎 {totalDislikes}
                </p>
              </div>

              <div className="bg-gradient-to-br from-blue-500/10 to-[#121212] backdrop-blur border border-white/10 p-5 rounded-2xl shadow-md hover:scale-105 hover:shadow-blue-500/20 transition">
                <p className="text-sm text-gray-400">Watch Time</p>
                <p className="text-xl font-semibold mt-1 text-blue-400">
                  {formatTime(totalWatchTime)}
                </p>
              </div>
            </div>

            <p className="text-gray-300 mt-4 text-lg whitespace-pre-line">
              {channel.description}
            </p>

            <div className="flex gap-6 mt-4 text-xl text-gray-400">
              <div className="flex items-center gap-1">
                <CalendarDays size={10} />
                {new Date(channel.createdAt).toLocaleDateString()}
              </div>

              <div className="flex items-center gap-1">
                <Tag size={10} />
                {channel.channelType}
              </div>
            </div>
          </div>

          {/* EDIT */}
          {showEdit && (
            <div className="mt-6">
              <EditChannel channel={channel} />
            </div>
          )}

          {/* ================= TABS ================= */}
          <div className="flex gap-6 mt-8 border-b border-gray-700">
            <span
              onClick={() => setActiveTab("videos")}
              className={`pb-2 cursor-pointer ${
                activeTab === "videos"
                  ? "border-b-2 border-white"
                  : "text-gray-400"
              }`}
            >
              Videos
            </span>

            <span
              onClick={() => setActiveTab("about")}
              className={`pb-2 cursor-pointer ${
                activeTab === "about"
                  ? "border-b-2 border-white"
                  : "text-gray-400"
              }`}
            >
              About
            </span>
          </div>

          {/* ================= VIDEOS ================= */}
          {activeTab === "videos" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mt-6">
              {videos.map((v) => (
                <div
                  key={v.id}
                  onClick={() => navigate(`/watch/${v.id}`)}
                  className="cursor-pointer group"
                >
                  <div className="relative rounded-xl overflow-hidden">
                    <img
                      src={`${BASE_URL}/${v.thumbnailUrl}`}
                      className="w-full h-40 object-cover group-hover:scale-105 transition"
                    />
                  </div>

                  <div className="mt-2">
                    <p className="text-sm font-medium line-clamp-2">
                      {v.title}
                    </p>
                    <p className="text-xs text-gray-400">
                      {v.views || 0} views
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ================= ABOUT ================= */}
          {activeTab === "about" && (
            <div className="mt-6 text-gray-300 max-w-2xl">
              <p>{channel.description}</p>
            </div>
          )}
        </>
      ) : (
        <div className="text-center mt-20 text-gray-400">No Channel Found</div>
      )}
    </div>
  );
}
