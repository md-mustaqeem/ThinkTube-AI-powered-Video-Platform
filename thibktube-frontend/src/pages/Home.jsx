import { useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";

const BASE_URL = "http://localhost:8081";

export default function Home() {
  const navigate = useNavigate();
  const location = useLocation();

  const [videos, setVideos] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [durations, setDurations] = useState({});

  //  FORMAT
  const formatViews = (views) => {
    if (!views) return "0";
    if (views >= 1000000) return (views / 1000000).toFixed(1) + "M";
    if (views >= 1000) return (views / 1000).toFixed(1) + "K";
    return views;
  };

  const timeAgo = (date) => {
    if (!date) return "Just now";
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    if (seconds < 60) return "Just now";
    if (seconds < 3600) return Math.floor(seconds / 60) + " min ago";
    if (seconds < 86400) return Math.floor(seconds / 3600) + " hours ago";
    if (seconds < 2592000) return Math.floor(seconds / 86400) + " days ago";
    return Math.floor(seconds / 2592000) + " months ago";
  };

  //  SHUFFLE
  const shuffleArray = (array) => {
    const newArr = [...array];
    for (let i = newArr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
    }
    return newArr;
  };

  //  FETCH VIDEOS
  useEffect(() => {
    const fetchVideos = async () => {
      try {
        let url = `${BASE_URL}/api/videos/page?page=${page}&size=10`;

        // SEARCH CASE
        if (location.search) {
          url = `${BASE_URL}/api/search/videos${location.search}`;
        }

        const res = await fetch(url);
        const data = await res.json();

        console.log("VIDEOS:", data);

        // PAGINATION CASE
        if (!location.search) {
          const newVideos = data.content || [];

          if (newVideos.length === 0) {
            setHasMore(false);
            return;
          }

          // shuffle only first page
          let finalVideos = page === 0 ? shuffleArray(newVideos) : newVideos;

          // 🔥 DUPLICATE REMOVE
          setVideos((prev) => {
            const existingIds = new Set(prev.map((v) => v.id));

            const uniqueVideos = finalVideos.filter(
              (v) => !existingIds.has(v.id),
            );

            return [...prev, ...uniqueVideos];
          });

          if (data.last) {
            setHasMore(false);
          }
        } else {
          // SEARCH CASE
          if (!Array.isArray(data)) return;

          setVideos(data);
          setHasMore(false);
        }

        setLoading(false);
      } catch (err) {
        console.error("Error:", err);
        setLoading(false);
      }
    };

    fetchVideos();
  }, [page, location.search]);

  //  SCROLL LOAD
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop + 100 >=
        document.documentElement.offsetHeight
      ) {
        if (hasMore && !loading) {
          setPage((prev) => prev + 1);
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [hasMore, loading]);

  //  DURATION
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

  //  LOADING UI
  if (loading && videos.length === 0) {
    return (
      <div className="bg-black text-white min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  return (
    <div className="bg-black text-white min-h-screen px-8 py-3">
      <div className="grid gap-3 grid-cols-[repeat(auto-fill,minmax(260px,1fr))]">
        {videos.map((video) => (
          <div
            key={video.id}
            onClick={() => navigate(`/watch/${video.id}${location.search}`)}
            className="cursor-pointer group transition-all duration-300 border border-transparent hover:border-red-500"
          >
            {/* THUMBNAIL */}
            <div className="relative overflow-hidden">
              <img
                src={
                  video.thumbnailUrl
                    ? `${BASE_URL}/${video.thumbnailUrl}`
                    : "https://via.placeholder.com/300"
                }
                alt="thumbnail"
                className="w-full h-[170px] object-cover"
              />

              {video.videoUrl && (
                <video
                  src={`${BASE_URL}/${video.videoUrl}`}
                  preload="metadata"
                  onLoadedMetadata={(e) => handleLoadedMetadata(e, video.id)}
                  style={{ display: "none" }}
                />
              )}

              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition duration-300"></div>

              <span className="absolute bottom-2 right-2 bg-black/80 text-xs px-2 py-1 rounded">
                {durations[video.id] || video.duration || "0:00"}
              </span>
            </div>

            {/* DETAILS */}
            <div className="mt-3 flex gap-3">
              <img
                src={
                  video.channel?.logo
                    ? `${BASE_URL}/uploads/${video.channel.logo}`
                    : "https://via.placeholder.com/40"
                }
                className="w-10 h-10 rounded-full object-cover mt-1"
                onClick={(e) => {
                  e.stopPropagation();
                  if (video.channel?.id) {
                    navigate(`/channel/${video.channel.id}`);
                  }
                }}
              />

              <div className="flex flex-col">
                <h3 className="text-[15px] font-semibold leading-5 line-clamp-2 group-hover:text-blue-400 transition">
                  {video.title}
                </h3>

                <p className="text-gray-400 text-sm mt-1 hover:text-white transition">
                  {video.channel?.channelName || "Unknown Channel"}
                </p>

                <p className="text-gray-400 text-sm">
                  {formatViews(video.views)} views • {timeAgo(video.createdAt)}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 🔥 LOADER */}
      {loading && (
        <div className="text-center text-gray-400 mt-6">
          Loading more videos...
        </div>
      )}

      {/* 🔥 END MESSAGE */}
      {!hasMore && (
        <div className="text-center text-gray-500 mt-6">
          🎉 You reached the end
        </div>
      )}
    </div>
  );
}
