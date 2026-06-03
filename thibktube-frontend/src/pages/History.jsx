import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const BASE_URL = "http://localhost:8081";

export default function History() {
  const [videos, setVideos] = useState([]);
  const navigate = useNavigate();

  const [durations, setDurations] = useState({});

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));

    if (!user) return;

    fetch(`${BASE_URL}/api/history/user/${user.id}`)
      .then((res) => {
        if (!res.ok) throw new Error("API error");

        return res.json();
      })

      .then(async (data) => {
        if (!Array.isArray(data) || data.length === 0) {
          setVideos([]);

          return;
        }

        // ===== SORT LATEST HISTORY FIRST =====
        const sortedHistory = data.sort(
          (a, b) => new Date(b.watchedAt) - new Date(a.watchedAt),
        );

        // ===== LAST 10 HOURS HISTORY =====
        const tenHoursAgo = new Date(Date.now() - 10 * 60 * 60 * 1000);

        const filteredHistory = sortedHistory.filter(
          (h) => new Date(h.watchedAt) >= tenHoursAgo,
        );

        // ===== REMOVE DUPLICATES =====
        const uniqueVideoIds = [
          ...new Set(filteredHistory.map((h) => h.videoId)),
        ];

        // ===== FETCH VIDEOS =====
        const responses = await Promise.all(
          uniqueVideoIds.map(async (videoId) => {
            try {
              const res = await fetch(`${BASE_URL}/api/videos/${videoId}`);

              // SKIP DELETED VIDEOS
              if (!res.ok) return null;

              return await res.json();
            } catch (error) {
              return null;
            }
          }),
        );

        // ===== REMOVE NULL VIDEOS =====
        const validVideos = responses.filter((v) => v !== null);

        setVideos(validVideos);
      })

      .catch((err) => console.error("History error:", err));
  }, []);

  const handleLoadedMetadata = (e, id) => {
    const duration = e.target.duration;

    if (!duration || isNaN(duration)) return;

    const minutes = Math.floor(duration / 60);
    const seconds = Math.floor(duration % 60)
      .toString()
      .padStart(2, "0");

    setDurations((prev) => ({
      ...prev,
      [id]: `${minutes}:${seconds}`,
    }));
  };

  return (
    <div className="p-6 pl-7 pr-7 text-white min-h-screen bg-[#0f0f0f]">
      <h1 className="text-2xl font-bold mb-6">🕘 Watch History</h1>

      {videos.length === 0 ? (
        <p className="text-gray-400">No history found</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {videos.map((v) => (
            <div
              key={v.id}
              onClick={() => navigate(`/watch/${v.id}`)}
              className="cursor-pointer group"
            >
              {/* IMAGE */}
              <div className="relative rounded-xl overflow-hidden">
                <img
                  src={
                    v.thumbnailUrl
                      ? `${BASE_URL}/${v.thumbnailUrl}`
                      : "https://via.placeholder.com/150"
                  }
                  className="w-full h-48 object-cover group-hover:scale-105 transition duration-300"
                />

                {/* DURATION */}
                <span className="absolute bottom-2 right-2 bg-black/80 text-xs px-1.5 py-0.5 rounded">
                  {durations[v.id] || "0:00"}
                </span>

                {/* hidden video */}
                {v.videoUrl && (
                  <video
                    src={`${BASE_URL}/${v.videoUrl}`}
                    preload="metadata"
                    muted
                    onLoadedMetadata={(e) => handleLoadedMetadata(e, v.id)}
                    style={{ display: "none" }}
                  />
                )}
              </div>

              {/* TEXT BELOW IMAGE */}
              <div className="mt-2">
                <p className="text-sm font-semibold line-clamp-2 text-white">
                  {v.title}
                </p>

                <p className="text-xs text-gray-400 mt-1">
                  {v.channel?.channelName || "Unknown Channel"}
                </p>

                <p className="text-xs text-gray-400">
                  {v.views || 0} views • 18 days ago
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
