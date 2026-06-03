import { useParams, useNavigate } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { Bookmark } from "lucide-react";
import Hls from "hls.js";
import { useEffect, useState } from "react";
import { ThumbsUp, ThumbsDown, Share2, Sparkles } from "lucide-react";
import CommentSection from "../components/CommentSection";

import AskAI from "../components/AskAI";

import { useRef } from "react";
import "../css/scroll.css";
import "../App.css";

const BASE_URL = "http://localhost:8081";

export default function Watch() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [video, setVideo] = useState(null);
  const [durations, setDurations] = useState({});
  const [videos, setVideos] = useState([]);
  const [showMore, setShowMore] = useState(false);
  const [showTitleMore, setShowTitleMore] = useState(false);
  const [quizGenerated, setQuizGenerated] = useState(false);
  const [loadingQuiz, setLoadingQuiz] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const lastSavedTimeRef = useRef(0);
  const [showPopup, setShowPopup] = useState(false);
  const [progress, setProgress] = useState(0);

  const [saved, setSaved] = useState(false);
  const [startTime, setStartTime] = useState(0);

  const [user, setUser] = useState(null);

  const [liked, setLiked] = useState(false);
  const [disliked, setDisliked] = useState(false);

  const [likesCount, setLikesCount] = useState(0);
  const [dislikesCount, setDislikesCount] = useState(0);

  const [recommended, setRecommended] = useState([]);

  const [showShare, setShowShare] = useState(false);
  const [copied, setCopied] = useState(false);

  const location = useLocation();

  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!video) return;

    const videoElement = document.getElementById("videoPlayer");
    const hlsUrl = `http://localhost:8081/videos/${video.id}/index.m3u8`;

    fetch(hlsUrl)
      .then((res) => {
        if (res.ok) {
          //  HLS available
          if (Hls.isSupported()) {
            const hls = new Hls();
            hls.loadSource(hlsUrl);
            hls.attachMedia(videoElement);
          }
        } else {
          //  fallback to MP4
          videoElement.src = `${BASE_URL}/${video.videoUrl}`;
        }
      })
      .catch(() => {
        //  fallback to MP4
        videoElement.src = `${BASE_URL}/${video.videoUrl}`;
      });
  }, [video?.id]);

  useEffect(() => {
    setStartTime(0);
    setSaved(false);
    lastSavedTimeRef.current = 0;
  }, [video]);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");
      const parsedUser = storedUser ? JSON.parse(storedUser) : null;

      console.log("USER LOADED:", parsedUser);

      setUser(parsedUser);
    } catch (err) {
      console.error("User parse error:", err);
    }
  }, []);

  // like and dislike
  useEffect(() => {
    if (!user || !video) return;

    fetch(
      `${BASE_URL}/api/videos/like/status?userId=${user.id}&videoId=${video.id}`,
    )
      .then((res) => res.json())
      .then((data) => {
        setLiked(data.liked);
        setDisliked(data.disliked);
        setLikesCount(data.likes);
        setDislikesCount(data.dislikes);
      })
      .catch(console.error);
  }, [user, video]);

  // Quiz generation progress TIMER
  useEffect(() => {
    let interval;
    if (showPopup) {
      interval = setInterval(() => {
        setProgress((prev) => {
          if (prev < 50) return prev + 1;
          if (prev < 80) return prev + 2;
          if (prev < 95) return prev + 0.8;
          return prev;
        });
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [showPopup]);

  //like function

  const handleLike = async () => {
    if (!user) {
      alert("Login required");
      return;
    }

    const res = await fetch(
      `${BASE_URL}/api/videos/like?userId=${user.id}&videoId=${video.id}&type=LIKE`,
      { method: "POST" },
    );

    const data = await res.json();

    setLiked(data.status !== "removed");
    setDisliked(false);

    setLikesCount(data.likes);
    setDislikesCount(data.dislikes);
  };

  //dislike  function

  const handleDislike = async () => {
    if (!user) {
      alert("Login required");
      return;
    }

    const res = await fetch(
      `${BASE_URL}/api/videos/like?userId=${user.id}&videoId=${video.id}&type=DISLIKE`,
      { method: "POST" },
    );

    const data = await res.json();

    setDisliked(data.status !== "removed");
    setLiked(false);

    setLikesCount(data.likes);
    setDislikesCount(data.dislikes);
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

  //watch video save

  const handleSave = async () => {
    if (!user || !video) return;

    const videoElement = document.getElementById("videoPlayer");
    if (!videoElement) return;

    const currentTime = Math.floor(videoElement.currentTime);
    const duration = Math.floor(videoElement.duration || 0);

    let watchTime = currentTime - lastSavedTimeRef.current;

    if (watchTime <= 0) return;

    //  important update
    lastSavedTimeRef.current = currentTime;

    await fetch(`${BASE_URL}/api/history/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: user.id,
        videoId: video.id,
        category: video.category || "Other",
        watchTime,
        duration,
        currentTime,
      }),
    });
  };

  //   SEPARATE WATCHLATER LOGIC
  const handleWatchLater = async () => {
    if (!user || !video) {
      alert("Login required");
      return;
    }

    try {
      await fetch(
        `${BASE_URL}/api/watchlater/toggle?userId=${user.id}&videoId=${video.id}`,
        {
          method: "POST",
        },
      );

      setSaved((prev) => !prev);

      // event trigger
      window.dispatchEvent(new Event("watchlater-updated"));
    } catch (err) {
      console.error("WatchLater error:", err);
    }
  };

  //  QUIZ
  const handleQuizClick = async () => {
    if (loadingQuiz) return;

    if (
      !video.category?.toLowerCase().includes("education") &&
      !video.category?.toLowerCase().includes("program")
    ) {
      alert(" Quiz available Only Programming & Education");
      return;
    }

    setLoadingQuiz(true);

    try {
      const checkRes = await fetch(`${BASE_URL}/api/quiz/check/${id}`);
      const checkData = await checkRes.json();

      if (checkData.generated) {
        setQuizGenerated(true);
        navigate(`/quiz/${id}`);
        return;
      }

      setShowPopup(true);
      setProgress(0);

      await new Promise((r) => setTimeout(r, 50));
      const res = await fetch(`${BASE_URL}/api/quiz/generate/${id}`, {
        method: "POST",
      });

      if (!res.ok) {
        setShowPopup(false);
        return;
      }

      setQuizGenerated(true);

      setProgress(100);

      setTimeout(() => {
        setShowPopup(false);
        navigate(`/quiz/${id}`);
      }, 800);
    } catch (err) {
      console.error(err);
      setShowPopup(false);
    } finally {
      setLoadingQuiz(false);
    }
  };

  const shareUrl = `${window.location.origin}/watch/${video?.id}`;
  const copyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  const shareWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(shareUrl)}`);
  };

  const shareTelegram = () => {
    window.open(`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}`);
  };

  const shareTwitter = () => {
    window.open(
      `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}`,
    );
  };

  const handleAsk = () => {
    setOpen(true);
  };

  //  CHECK QUIZ
  useEffect(() => {
    fetch(`${BASE_URL}/api/quiz/check/${id}`)
      .then((res) => res.json())
      .then((data) => setQuizGenerated(data.generated))
      .catch(console.error);
  }, [id]);

  //  VIDEO LOAD
  useEffect(() => {
    fetch(`${BASE_URL}/api/videos/${id}`)
      .then((res) => res.json())
      .then(setVideo)
      .catch(console.error);
  }, [id]);

  useEffect(() => {
    const handleBeforeUnload = () => {
      const videoElement = document.getElementById("videoPlayer");
      if (!videoElement || !user || !video) return;

      const currentTime = Math.floor(videoElement.currentTime);
      const duration = Math.floor(videoElement.duration || 0);

      let watchTime = currentTime - lastSavedTimeRef.current;

      if (watchTime <= 0) return;

      navigator.sendBeacon(
        `${BASE_URL}/api/history/save`,
        JSON.stringify({
          userId: user.id,
          videoId: video.id,
          category: video.category || "Other",
          watchTime,
          duration,
          currentTime,
        }),
      );
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [video, user]);

  useEffect(() => {
    const saveBeforeChange = () => {
      const videoElement = document.getElementById("videoPlayer");
      if (!videoElement) return;

      handleSave();
    };

    return () => {
      saveBeforeChange();
    };
  }, [id]);

  //  RESUME LOGIC
  useEffect(() => {
    if (!video) return;

    if (location.state?.startTime) {
      const videoElement = document.getElementById("videoPlayer");

      if (videoElement) {
        videoElement.currentTime = location.state.startTime;
      }
    }
  }, [video]);

  //  RECOMMENDED VIDEOS
  useEffect(() => {
    const params = new URLSearchParams(location.search);

    const fetchVideos = async () => {
      try {
        const res = await fetch(
          `${BASE_URL}/api/search/videos${location.search}`,
        );
        const data = await res.json();

        if (!Array.isArray(data) || data.length === 0) {
          setVideos([]);
          return;
        }

        //  current video find
        const current = data.find((v) => String(v.id) === String(id));

        //  baki videos
        const others = data.filter((v) => String(v.id) !== String(id));

        //  agar current nahi mila
        if (!current) {
          setVideos(data);
          return;
        }

        //  sirf ek hi video hai
        if (others.length === 0) {
          setVideos([current]);
          return;
        }

        // SAME OLD LOGIC (2nd position pe current)
        const newList = [...others];
        newList.splice(1, 0, current);

        setVideos(newList);
      } catch (err) {
        console.error("Video fetch error:", err);
        setVideos([]);
      }
    };

    fetchVideos();
  }, [id, location.search]);

  //  SMART RECOMMENDATION (NEW)
  useEffect(() => {
    fetch(`${BASE_URL}/api/recommend/${id}`)
      .then((res) => res.json())
      .then((data) => setRecommended(data.slice(0, 5))) // max 5
      .catch(console.error);
  }, [id]);

  //  SUBSCRIBE CHECK
  useEffect(() => {
    if (!user || !video?.channel?.id) return;

    fetch(
      `${BASE_URL}/api/channels/is-subscribed?userId=${user.id}&channelId=${video.channel.id}`,
    )
      .then((res) => res.json())
      .then(setSubscribed)
      .catch(console.error);
  }, [video]);

  //  VIEW COUNT
  useEffect(() => {
    if (!id) return;
    const t = setTimeout(() => {
      fetch(`${BASE_URL}/api/videos/view/${id}`, { method: "PUT" });
    }, 5000);
    return () => clearTimeout(t);
  }, [id]);

  if (!video) {
    return <div className="text-white p-10">Loading...</div>;
  }

  return (
    <div className="bg-[#1f1f1f] text-white min-h-screen overflow-hidden">
      <div className="w-full pl-12 pr-12">
        <div className="flex gap-4 items-stretch h-[calc(100vh-50px)] overflow-hidden">
          {/* LEFT */}
          <div className="w-[80%] h-full overflow-y-auto pr-2 no-scrollbar">
            <div
              className="w-full aspect-video rounded-xl overflow-hidden bg-black mt-2 border border-[#2f2f2f]"
              style={{
                boxShadow: `
      0 0 25px rgba(255,255,255,0.18),
      0 0 50px rgba(255,255,255,0.12),
      0 0 80px rgba(255,255,255,0.08)
    `,
              }}
            >
              {" "}
              <video
                id="videoPlayer"
                controls
                autoPlay
                poster={`${BASE_URL}/${video.thumbnailUrl}`}
                className="w-full h-full object-contain custom-video"
                onTimeUpdate={(e) => {
                  const current = e.target.currentTime;
                  const duration = e.target.duration;

                  if (!duration) return;

                  const percent = (current / duration) * 100;

                  if (percent > 10) {
                    localStorage.setItem("lastWatchedVideoId", video.id);
                  }
                }}
                onPlay={() => {
                  const videoElement = document.getElementById("videoPlayer");

                  if (startTime === 0) {
                    setStartTime(Date.now());
                  }
                }}
                onPause={() => {
                  handleSave();
                }}
                onEnded={() => {
                  handleSave();
                }}
              />
            </div>

            <h2 className="mt-4 text-lg font-semibold leading-6">
              {showTitleMore
                ? video?.title || ""
                : (video?.title || "").slice(0, 85)}

              {(video?.title?.length || 0) > 85 && (
                <span
                  onClick={() => setShowTitleMore(!showTitleMore)}
                  className="text-blue-400 cursor-pointer ml-2 text-sm"
                >
                  {showTitleMore ? "less" : "...more"}
                </span>
              )}
            </h2>

            {/* change */}
            <div className="flex items-center justify-between mt-1 gap-4">
              <div className="flex items-center gap-4">
                <img
                  src={
                    video.channel?.logo
                      ? `${BASE_URL}/uploads/${video.channel.logo}`
                      : "https://via.placeholder.com/40"
                  }
                  onClick={() =>
                    video?.channel?.id &&
                    navigate(`/channel/${video.channel.id}`)
                  }
                  className="w-10 h-10 rounded-full object-cover cursor-pointer"
                />

                <div>
                  <p className="text-[15px] font-semibold">
                    {video.channel?.channelName || "Unknown Channel"}
                  </p>
                  <p className="text-[12px] text-gray-400">
                    {video.channel?.subscribers || 0} subscribers
                  </p>
                </div>

                <button
                  onClick={async () => {
                    if (!video?.channel?.id) return;
                    if (!user) {
                      alert("Login required");
                      return;
                    }

                    const url = subscribed
                      ? `${BASE_URL}/api/channels/unsubscribe/${video.channel.id}?userId=${user.id}`
                      : `${BASE_URL}/api/channels/subscribe/${video.channel.id}?userId=${user.id}`;

                    try {
                      const res = await fetch(url, { method: "PUT" });
                      const updatedCount = await res.json();

                      setSubscribed(!subscribed);

                      setVideo((prev) => ({
                        ...prev,
                        channel: {
                          ...prev.channel,
                          subscribers: updatedCount,
                        },
                      }));
                    } catch (err) {
                      console.error("Subscribe error:", err);
                    }
                  }}
                  className={`px-4 py-1.5 rounded-full transition text-[14px] ${
                    subscribed ? "bg-blue-600" : "bg-red-600 hover:bg-red-700"
                  }`}
                >
                  {subscribed ? "Subscribed" : "Subscribe"}
                </button>
              </div>

              <div className="flex items-center gap-2 relative z-50 pr-0 ">
                <button
                  onClick={handleAsk}
                  className="px-3 py-1.5 rounded-full flex items-center gap-2 transition text-[12px] bg-[#272727] hover:bg-[#3a3a3a]"
                >
                  <svg
                    className="w-4 h-4"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 2a10 10 0 100 20 10 10 0 000-20zm1 14h-2v-2h2v2zm0-4h-2V6h2v6z" />
                  </svg>
                  Ask
                </button>

                {/* save */}
                <button
                  onClick={handleWatchLater}
                  className={`px-3 py-1.5 rounded-full flex items-center gap-1 transition text-[12px] ${
                    saved ? "bg-blue-600" : "bg-[#272727] hover:bg-[#3a3a3a]"
                  }`}
                >
                  <Bookmark size={12} fill={saved ? "white" : "none"} />
                  {saved ? "Saved" : "Save"}
                </button>

                {/*  LIKE */}
                <button
                  onClick={handleLike}
                  className={`px-3 py-1.5 rounded-full flex items-center gap-1 transition text-[12px] ${
                    liked ? "bg-blue-600" : "bg-[#272727] hover:bg-[#3a3a3a]"
                  }`}
                >
                  <ThumbsUp size={12} fill={liked ? "white" : "none"} />
                  {likesCount}
                </button>

                {/*  DISLIKE */}
                <button
                  onClick={handleDislike}
                  className={`px-3 py-1.5 rounded-full flex items-center gap-1 transition text-[12px] ${
                    disliked ? "bg-red-600" : "bg-[#272727] hover:bg-[#3a3a3a]"
                  }`}
                >
                  <ThumbsDown size={12} fill={disliked ? "white" : "none"} />
                  {dislikesCount}
                </button>

                {/*  SHARE */}
                <button
                  onClick={() => setShowShare(true)}
                  className="bg-[#272727] hover:bg-[#3a3a3a] px-3 py-1.5 rounded-full flex items-center gap-1 transition text-[12px]"
                >
                  <Share2 size={12} /> Share
                </button>

                <button
                  disabled={loadingQuiz}
                  onClick={handleQuizClick}
                  className={`px-3 py-1.5 rounded-full flex items-center gap-1 transition text-[12px]
    ${
      loadingQuiz
        ? "bg-gray-500 cursor-not-allowed"
        : quizGenerated
          ? "bg-blue-600 hover:bg-blue-700"
          : "bg-[#272727] hover:bg-[#3a3a3a]"
    }`}
                >
                  <Sparkles size={12} />
                  {loadingQuiz
                    ? "Generating..."
                    : quizGenerated
                      ? "Generated"
                      : "Quiz"}
                </button>
              </div>
            </div>

            <div className="mt-4 bg-gray-900 p-4 rounded-xl text-sm leading-5 w-full whitespace-pre-line">
              <p className="text-xs text-gray-400 ">
                {video.views || 0} views • {timeAgo(video.createdAt)}
              </p>
              {/* DESCRIPTION */}
              {showMore ? video.description : video.description?.slice(0, 120)}
              {/* SHOW MORE BUTTON */}
              {(video.description?.length > 120 || video.transcript) && (
                <span
                  onClick={() => setShowMore(!showMore)}
                  className="text-blue-400 cursor-pointer ml-1"
                >
                  {showMore ? " Show less" : "... Show more"}
                </span>
              )}
              {/*  TRANSCRIPT ONLY WHEN SHOW MORE */}
              {showMore && video.transcript && (
                <div className="mt-4">
                  <h3 className="text-lg font-semibold mb-2 text-blue-400">
                    Transcript
                  </h3>

                  <p className="text-gray-300 whitespace-pre-line">
                    {video.transcript}
                  </p>
                </div>
              )}
            </div>
            {video && video.id && (
              <div className="mt-6 w-full">
                <CommentSection videoId={video.id} />
              </div>
            )}
          </div>

          {/* RIGHT */}
          <div className="w-[43%] min-w-[300px] space-y-2 ml-auto overflow-y-auto h-full pr-2 custom-scroll">
            {" "}
            {/*  NEW: SMART RECOMMENDED */}
            {recommended.length > 0 && (
              <div>
                {(recommended.length > 0 ? recommended : videos).map((v) => (
                  <div
                    key={v.id}
                    onClick={() => navigate(`/watch/${v.id}${location.search}`)}
                    className={`flex gap-3 items-start cursor-pointer p-2 rounded-xl transition duration-200
      ${
        v.id == id
          ? "border border-red-500 bg-[#2a2a2a]"
          : "hover:bg-[#1f1f1f] hover:border-red-500 border border-transparent"
      }
    `}
                  >
                    <div className="relative w-45 h-24 flex-shrink-0">
                      <img
                        src={
                          v.thumbnailUrl
                            ? `${BASE_URL}/${v.thumbnailUrl}`
                            : "https://via.placeholder.com/150"
                        }
                        className="w-full h-full rounded-lg object-cover"
                      />

                      {v.videoUrl && (
                        <video
                          src={`${BASE_URL}/${v.videoUrl}`}
                          preload="metadata"
                          onLoadedMetadata={(e) =>
                            handleLoadedMetadata(e, v.id)
                          }
                          style={{ display: "none" }}
                        />
                      )}

                      <span className="absolute bottom-1 right-1 bg-black/80 text-[10px] px-1.5 py-0.5 rounded">
                        {durations[v.id] || v.duration || "0:00"}
                      </span>
                    </div>

                    <div>
                      <p className="text-sm font-medium line-clamp-2">
                        {v.title}
                      </p>

                      <p className="text-xs text-gray-400 mt-1">
                        {v.channel?.channelName || "Unknown Channel"}
                      </p>

                      <p className="text-xs text-gray-400">
                        {v.views || 0} views • {timeAgo(v.createdAt)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <h3 className="text-sm font-semibold mb-2 text-blue-400">
              🔥 Recommended for you
            </h3>
            {videos.map((v) => (
              <div
                key={v.id}
                onClick={() => navigate(`/watch/${v.id}${location.search}`)}
                className={`flex gap-3 items-start cursor-pointer p-1 rounded-xl transition duration-200
      ${
        v.id == id
          ? "border border-red-500 bg-[#2a2a2a]"
          : "hover:bg-[#1f1f1f] hover:border-red-500 border border-transparent"
      }
    `}
              >
                {/* Thumbnail + Duration */}
                <div className="relative w-45 h-24 flex-shrink-0">
                  <img
                    src={
                      v.thumbnailUrl
                        ? `${BASE_URL}/${v.thumbnailUrl}`
                        : "https://via.placeholder.com/150"
                    }
                    className="w-full h-full rounded-lg object-cover"
                  />

                  {v.videoUrl && (
                    <video
                      src={`${BASE_URL}/${v.videoUrl}`}
                      preload="metadata"
                      onLoadedMetadata={(e) => handleLoadedMetadata(e, v.id)}
                      style={{ display: "none" }}
                    />
                  )}

                  <span className="absolute bottom-1 right-1 bg-black/80 text-[10px] px-1.5 py-0.5 rounded">
                    {durations[v.id] || v.duration || "0:00"}
                  </span>
                </div>

                <div>
                  <p className="text-sm font-medium line-clamp-2">{v.title}</p>

                  <p className="text-xs text-gray-400 mt-1">
                    {v.channel?.channelName || "Unknown Channel"}
                  </p>
                  <p className="text-xs text-gray-400">
                    {v.views || 0} views • {timeAgo(v.createdAt)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/*  POPUP */}
      {showPopup && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
          <div className="bg-[#1f1f1f] p-8 rounded-2xl flex flex-col items-center">
            <div className="w-20 h-20 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>

            <p className="mt-4 text-lg font-semibold">
              Generating Quiz... {Math.floor(progress)}%
            </p>

            <p className="text-sm text-gray-400 mt-2">
              AI is creating your quiz
            </p>
          </div>
        </div>
      )}

      {/*  SHARE MODAL */}
      {showShare && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-[#181818] p-4 rounded-xl w-[350px] text-white relative">
            {/* Close */}
            <button
              onClick={() => setShowShare(false)}
              className="absolute top-2 right-2"
            >
              ✕
            </button>

            <h2 className="text-lg font-semibold mb-4">Share</h2>

            {/* Social */}
            <div className="flex justify-between mb-5">
              {/* WhatsApp */}
              <div
                onClick={shareWhatsApp}
                className="flex flex-col items-center cursor-pointer"
              >
                <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-white text-xl">
                  W
                </div>
                <span className="text-xs mt-1">WhatsApp</span>
              </div>

              {/* Telegram */}
              <div
                onClick={shareTelegram}
                className="flex flex-col items-center cursor-pointer"
              >
                <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white text-xl">
                  T
                </div>
                <span className="text-xs mt-1">Telegram</span>
              </div>

              {/* Twitter */}
              <div
                onClick={shareTwitter}
                className="flex flex-col items-center cursor-pointer"
              >
                <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center text-white text-xl">
                  X
                </div>
                <span className="text-xs mt-1">Twitter</span>
              </div>
            </div>

            {/* Link */}
            <div className="flex items-center bg-[#272727] rounded-lg p-2">
              <input
                value={shareUrl}
                readOnly
                className="bg-transparent flex-1 text-sm outline-none"
              />
              <button
                onClick={copyLink}
                className="bg-white text-black px-3 py-1 rounded-md text-xs font-semibold"
              >
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
          </div>
        </div>
      )}

      <AskAI open={open} setOpen={setOpen} />
    </div>
  );
}
