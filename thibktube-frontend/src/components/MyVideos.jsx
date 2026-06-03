import { useEffect, useState } from "react";
import { Pencil, Trash2, Eye, Heart, MessageCircle, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

const BASE_URL = "http://localhost:8081";

export default function MyVideos() {
  const [videos, setVideos] = useState([]);
  const [playingId, setPlayingId] = useState(null);
  const [durations, setDurations] = useState({});
  const [expanded, setExpanded] = useState({});
  const userId = localStorage.getItem("userId");

  const [videoLikes, setVideoLikes] = useState({});
  const [showComments, setShowComments] = useState(null);

  const [videoComments, setVideoComments] = useState({});

  const navigate = useNavigate();

  useEffect(() => {
    if (!userId) {
      console.warn(" userId missing");
      return;
    }

    fetch(`${BASE_URL}/api/videos/user/${userId}`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch");
        return res.json();
      })
      .then((data) => {
        const sortedVideos = [...data].sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
        );

        setVideos(sortedVideos);
      })
      .catch((err) => console.error(err));
  }, [userId]);

  useEffect(() => {
    videos.forEach((video) => {
      fetch(`http://localhost:8081/api/comments/${video.id}`)
        .then((res) => res.json())
        .then((data) => {
          setVideoComments((prev) => ({
            ...prev,
            [video.id]: data,
          }));
        })
        .catch(console.error);
    });
  }, [videos]);

  useEffect(() => {
    if (!videos.length) return;

    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) return;

    videos.forEach((video) => {
      fetch(
        `${BASE_URL}/api/videos/like/status?userId=${user.id}&videoId=${video.id}`,
      )
        .then((res) => res.json())
        .then((data) => {
          setVideoLikes((prev) => ({
            ...prev,
            [video.id]: data,
          }));
        })
        .catch(console.error);
    });
  }, [videos]);

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("Delete this video?");
    if (!confirmDelete) return;

    try {
      const res = await fetch(`http://localhost:8081/api/videos/delete/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Delete failed");

      setVideos((prev) => prev.filter((v) => v.id !== id));

      alert("Video deleted successfully");
    } catch (err) {
      console.error(err);
      alert("Delete failed ");
    }
  };

  const handleLoadedMetadata = (e, id) => {
    const duration = e.target.duration;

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
    <div className="bg-[#0f0f0f] min-h-screen text-white p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-4xl font-bold mb-2">Channel Content</h2>
          <p className="text-gray-400">
            {videos.length} {videos.length === 1 ? "video" : "videos"}
          </p>
        </div>

        {/* Videos Grid */}
        {videos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="text-6xl mb-4">🎬</div>
            <p className="text-gray-400 text-lg">No videos found</p>
            <p className="text-gray-500 text-sm mt-2">
              Start by uploading your first video
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {videos.map((video) => (
              <div
                key={video.id}
                className="bg-gray-900 rounded-xl overflow-hidden border border-gray-800 hover:border-gray-700 transition duration-300 flex"
              >
                {/* Thumbnail Section */}
                <div className="relative group w-80 flex-shrink-0">
                  {playingId === video.id ? (
                    <video
                      width="320"
                      height="180"
                      controls
                      autoPlay
                      className="w-80 h-48 object-cover"
                    >
                      <source
                        src={`${BASE_URL}/${video.videoUrl}`}
                        type="video/mp4"
                      />
                    </video>
                  ) : (
                    <div
                      className="cursor-pointer relative overflow-hidden h-48"
                      onClick={() => setPlayingId(video.id)}
                    >
                      <img
                        src={`${BASE_URL}/${video.thumbnailUrl}?t=${Date.now()}`}
                        alt="thumb"
                        className="w-full h-full object-cover group-hover:opacity-80 transition"
                      />

                      <video
                        src={`${BASE_URL}/${video.videoUrl}`}
                        onLoadedMetadata={(e) =>
                          handleLoadedMetadata(e, video.id)
                        }
                        className="hidden"
                      />

                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition bg-black/40">
                        <div className="bg-red-600 p-3 rounded-full">
                          <i className="ti ti-player-play text-white"></i>
                        </div>
                      </div>

                      <div className="absolute bottom-2 right-2 bg-black/80 text-xs px-2 py-1 rounded font-semibold">
                        {durations[video.id] || "0:00"}
                      </div>
                    </div>
                  )}
                </div>

                {/* Content Section */}
                <div className="flex-1 p-6 flex flex-col justify-between">
                  {/* Video Info */}
                  <div>
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="font-bold text-white text-lg mb-2 line-clamp-2">
                          {video.title}
                        </h3>

                        <div className="flex flex-wrap gap-2 mb-3">
                          <span className="text-xs bg-gray-800 text-gray-300 px-2 py-1 rounded-full">
                            {video.category}
                          </span>
                          <span className="text-xs bg-gray-800 text-gray-300 px-2 py-1 rounded-full">
                            {video.language}
                          </span>
                          <span className="text-xs bg-gray-800 text-gray-300 px-2 py-1 rounded-full">
                            {video.contentType}
                          </span>
                        </div>

                        <p className="text-sm text-gray-400 line-clamp-2">
                          {expanded[video.id]
                            ? video.description
                            : video.description?.slice(0, 80) +
                              (video.description?.length > 80 ? "..." : "")}

                          {video.description?.length > 80 && (
                            <span
                              onClick={() =>
                                setExpanded((prev) => ({
                                  ...prev,
                                  [video.id]: !prev[video.id],
                                }))
                              }
                              className="text-blue-400 cursor-pointer ml-1 hover:underline"
                            >
                              {expanded[video.id] ? "See less" : "See more"}
                            </span>
                          )}
                        </p>
                      </div>

                      <span className="text-xs text-gray-500 whitespace-nowrap ml-4">
                        {new Date(video.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {/* Stats Section */}
                  <div className="grid grid-cols-4 gap-4 py-4 border-t border-gray-800">
                    {/* Views */}
                    <div className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-800/50 transition">
                      <Eye size={16} className="text-gray-400" />
                      <div>
                        <p className="text-xs text-gray-500">Views</p>
                        <p className="text-sm font-semibold text-white">
                          {video.views}
                        </p>
                      </div>
                    </div>

                    {/* Likes */}
                    <div className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-800/50 transition">
                      <Heart size={16} className="text-green-400" />
                      <div>
                        <p className="text-xs text-gray-500">Likes</p>
                        <p className="text-sm font-semibold text-white">
                          {videoLikes[video.id]?.likes || 0}
                        </p>
                      </div>
                    </div>

                    {/* Dislikes */}
                    <div className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-800/50 transition">
                      <Heart size={16} className="text-red-400" />
                      <div>
                        <p className="text-xs text-gray-500">Dislikes</p>
                        <p className="text-sm font-semibold text-white">
                          {videoLikes[video.id]?.dislikes || 0}
                        </p>
                      </div>
                    </div>

                    {/* Comments - Clickable */}
                    <button
                      onClick={() => setShowComments(video.id)}
                      className="flex items-center gap-2 p-2 rounded-lg hover:bg-blue-600/20 transition cursor-pointer text-left"
                    >
                      <MessageCircle size={16} className="text-blue-400" />
                      <div>
                        <p className="text-xs text-gray-500">Comments</p>
                        <p className="text-sm font-semibold text-white">
                          {(videoComments[video.id] || []).length}
                        </p>
                      </div>
                    </button>
                  </div>

                  {/* Actions Section */}
                  <div className="flex items-center justify-end gap-2 pt-4 border-t border-gray-800">
                    <button
                      onClick={() =>
                        navigate(`/user-dashboard/edit-video/${video.id}`)
                      }
                      className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 transition text-sm font-medium"
                    >
                      <Pencil size={16} />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(video.id)}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600/20 text-red-400 hover:bg-red-600/30 transition text-sm font-medium"
                    >
                      <Trash2 size={16} />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Comments Modal */}
      {showComments && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 w-full max-w-4xl h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-gray-800">
            {" "}
            {/* Modal Header */}
            <div className="flex justify-between items-center p-6 border-b border-gray-800 bg-gray-950 flex-shrink-0">
              <div>
                <h2 className="text-2xl font-bold">Comments</h2>
                <p className="text-sm text-gray-400 mt-1">
                  {(videoComments[showComments] || []).length} total comments
                </p>
              </div>
              <button
                onClick={() => setShowComments(null)}
                className="text-gray-400 hover:text-white hover:bg-gray-800 p-2 rounded-lg transition bg-gray-800/50"
                aria-label="Close comments"
              >
                <X size={24} />
              </button>
            </div>
            {/* Comments List with Scrolling */}
            <div className="flex-1 overflow-y-auto">
              <style>{`
                .comments-scroll::-webkit-scrollbar {
                  width: 8px;
                }
                .comments-scroll::-webkit-scrollbar-track {
                  background: rgba(31, 31, 31, 0.5);
                }
                .comments-scroll::-webkit-scrollbar-thumb {
                  background: rgba(107, 114, 128, 0.6);
                  border-radius: 4px;
                }
                .comments-scroll::-webkit-scrollbar-thumb:hover {
                  background: rgba(107, 114, 128, 0.8);
                }
              `}</style>
              <div className="comments-scroll p-6 space-y-4 overflow-y-auto max-h-[calc(85vh-140px)]">
                {(videoComments[showComments] || []).length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                    <MessageCircle size={48} className="mb-3 opacity-40" />
                    <p className="text-lg font-medium">No comments yet</p>
                    <p className="text-sm mt-1">Be the first to comment!</p>
                  </div>
                ) : (
                  (videoComments[showComments] || []).map((c, i) => (
                    <div
                      key={i}
                      className="flex gap-4 pb-4 border-b border-gray-800 last:border-b-0 hover:bg-gray-800/30 p-3 rounded-lg transition"
                    >
                      {/* Avatar */}
                      <div className="flex-shrink-0">
                        {c.profileImage ? (
                          <img
                            src={
                              c.profileImage.startsWith("http")
                                ? c.profileImage
                                : `http://localhost:8081/uploads/${c.profileImage}`
                            }
                            className="w-10 h-10 rounded-full object-cover bg-gray-800"
                            onError={(e) => {
                              e.target.src = "https://via.placeholder.com/40";
                            }}
                          />
                        ) : (
                          <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                            {c.username?.charAt(0)?.toUpperCase()}
                          </div>
                        )}
                      </div>

                      {/* Comment Content */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-white mb-1">
                          {c.username}
                        </p>
                        <p className="text-sm text-gray-300 leading-relaxed break-words">
                          {c.content}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
