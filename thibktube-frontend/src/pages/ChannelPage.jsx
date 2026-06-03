import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

const BASE_URL = "http://localhost:8081";

export default function ChannelPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [channel, setChannel] = useState(null);
  const [videos, setVideos] = useState([]);
  const [subscribed, setSubscribed] = useState(false);
  const [activeTab, setActiveTab] = useState("videos");

  const [durations, setDurations] = useState({});

  useEffect(() => {
    fetch(`${BASE_URL}/api/channels/${id}`)
      .then((res) => res.json())
      .then(setChannel);

    fetch(`${BASE_URL}/api/channels/channel/${id}`)
      .then((res) => res.json())
      .then(setVideos);
  }, [id]);

  const getVideoDuration = (url, vid) => {
    const video = document.createElement("video");
    video.src = url;

    video.addEventListener("loadedmetadata", () => {
      const sec = Math.floor(video.duration);
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      const formatted = `${m}:${s.toString().padStart(2, "0")}`;

      setDurations((prev) => ({
        ...prev,
        [vid]: formatted,
      }));
    });
  };

  useEffect(() => {
    videos.forEach((v) => {
      if (v.videoUrl) {
        getVideoDuration(`${BASE_URL}/${v.videoUrl}`, v.id);
      }
    });
  }, [videos]);

  const totalViews = videos.reduce((sum, v) => sum + (v.views || 0), 0);

  if (!channel) return <div className="text-white p-10">Loading...</div>;

  // ✅ Latest video top
  const sortedVideos = [...videos].sort((a, b) => {
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  return (
    <div className="bg-[#0f0f0f] text-white min-h-screen pt-16 px-6 md:px-10 lg:px-8">
      <div className="w-full h-52 bg-gray-800">
        <img
          src={
            channel.banner
              ? `${BASE_URL}/uploads/${channel.banner}`
              : "https://via.placeholder.com/1200x200"
          }
          className="w-full h-full object-cover"
        />
      </div>

      <div className="px-8 mt-4 flex items-center justify-between">
        <div className="flex items-center gap-5 -mt-14">
          <img
            src={
              channel.logo
                ? `${BASE_URL}/uploads/${channel.logo}`
                : "https://via.placeholder.com/80"
            }
            onError={(e) => (e.target.src = "https://via.placeholder.com/80")}
            className="w-28 h-28 rounded-full border-4 border-black bg-black object-cover"
          />

          <div>
            <h2 className="text-3xl font-bold">{channel.channelName}</h2>
            <p className="text-gray-400 text-sm mt-1">
              {channel.subscribers || 0} subscribers
            </p>
          </div>
        </div>
      </div>

      <div className="px-8 mt-6 border-b border-gray-700 flex gap-6 text-sm">
        <span
          onClick={() => setActiveTab("videos")}
          className={`pb-2 cursor-pointer ${
            activeTab === "videos" ? "border-b-2 border-white" : "text-gray-400"
          }`}
        >
          Videos
        </span>

        <span
          onClick={() => setActiveTab("about")}
          className={`pb-2 cursor-pointer ${
            activeTab === "about" ? "border-b-2 border-white" : "text-gray-400"
          }`}
        >
          About
        </span>
      </div>

      {/* ✅ FIXED HERE */}
      {activeTab === "videos" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 px-8 py-6">
          {sortedVideos.map((v) => (
            <div
              key={v.id}
              onClick={() => navigate(`/watch/${v.id}`)}
              className="cursor-pointer group"
            >
              <div className="relative overflow-hidden rounded-xl">
                <img
                  src={
                    v.thumbnailUrl
                      ? `${BASE_URL}/${v.thumbnailUrl}`
                      : "https://via.placeholder.com/300x200"
                  }
                  onError={(e) =>
                    (e.target.src = "https://via.placeholder.com/300x200")
                  }
                  className="w-full h-44 object-cover group-hover:scale-105 transition duration-300"
                />

                <span className="absolute bottom-2 right-2 bg-black/80 text-xs px-2 py-1 rounded">
                  {durations[v.id] || "0:00"}
                </span>
              </div>

              <div className="mt-2">
                <p className="text-sm font-medium line-clamp-2">{v.title}</p>
                <p className="text-xs text-gray-400">{v.views || 0} views</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === "about" && (
        <div className="px-8 py-6 max-w-3xl">
          <h3 className="text-xl font-semibold mb-4">About Channel</h3>

          <div className="mb-6">
            <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-line">
              {channel.description || "No description available"}
            </p>
          </div>

          <div className="bg-[#1a1a1a] p-4 rounded-xl space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">Handle</span>
              <span>@{channel.handle || "N/A"}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-400">Channel Type</span>
              <span>{channel.channelType || "N/A"}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-400">Subscribers</span>
              <span>{channel.subscribers || 0}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-400">Total Views</span>
              <span>{totalViews}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-400">Total Videos</span>
              <span>{videos.length}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-400">Created</span>
              <span>
                {channel.createdAt
                  ? new Date(channel.createdAt).toLocaleDateString()
                  : "N/A"}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-400">Last Updated</span>
              <span>
                {channel.updatedAt
                  ? new Date(channel.updatedAt).toLocaleDateString()
                  : "N/A"}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
