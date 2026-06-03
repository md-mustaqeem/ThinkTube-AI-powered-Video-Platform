import { useState } from "react";
import CommentInput from "./CommentInput";

function CommentList({ videoId, comments, setComments }) {
  //  reply state
  const [replyText, setReplyText] = useState("");
  const [activeReply, setActiveReply] = useState(null);

  const getProfileImage = (img) => {
    if (!img) return null;

    return img.startsWith("http")
      ? img
      : `http://localhost:8081/uploads/${img}`;
  };

  //  add new comment instantly
  const addNewComment = (comment) => {
    setComments((prev) => [comment, ...prev]);
  };

  //  LIKE FUNCTION
  const handleLike = async (id) => {
    try {
      const res = await fetch(`http://localhost:8081/api/comments/like/${id}`, {
        method: "PUT",
      });

      if (!res.ok) {
        console.error("Like failed");
        return;
      }

      const updated = await res.json();

      setComments((prev) => prev.map((c) => (c.id === id ? updated : c)));
    } catch (err) {
      console.error(err);
    }
  };

  //  REPLY FUNCTION
  const handleReply = async (parentId) => {
    const user = JSON.parse(localStorage.getItem("user"));

    if (!replyText || !user || !parentId) return;

    try {
      const res = await fetch("http://localhost:8081/api/comments/reply", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          videoId: videoId,
          parentId: parentId,
          userId: user.id,
          username: user.name,
          profileImage: user.profileImage,
          content: replyText,
        }),
      });

      if (!res.ok) {
        console.error("Reply failed");
        return;
      }

      const data = await res.json();

      setReplyText("");
      setActiveReply(null);

      setComments((prev) =>
        prev.map((c) =>
          c.id === parentId
            ? { ...c, replies: [...(c.replies || []), data] }
            : c,
        ),
      );
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="mt-4">
      {/*  Comment Input */}
      <CommentInput videoId={videoId} onCommentAdded={addNewComment} />

      {/*  Empty state */}
      {comments.length === 0 && (
        <p className="text-gray-400 mt-6 text-sm">
          No comments yet 👀 Be the first one!
        </p>
      )}

      {/*  Comments List */}
      <div className="mt-6 space-y-6 max-h-[400px] overflow-y-auto custom-scroll">
        {comments.map((c) => (
          <div
            key={c.id}
            className="flex gap-3 hover:bg-[#2a2a2a] p-2 rounded-lg transition"
          >
            {/*  Profile */}
            {c.profileImage ? (
              <img
                src={getProfileImage(c.profileImage)}
                alt="profile"
                className="w-10 h-10 rounded-full object-cover"
                onError={(e) => {
                  e.target.src = "https://via.placeholder.com/40";
                }}
              />
            ) : (
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
                {c.username?.charAt(0)?.toUpperCase()}
              </div>
            )}

            {/*  Content */}
            <div className="flex-1">
              {/* Name + Time */}
              <div className="flex items-center gap-2">
                <p className="font-semibold text-sm text-white">{c.username}</p>
                <span className="text-xs text-gray-400">just now</span>
              </div>

              {/* Comment Text */}
              <p className="text-gray-300 mt-1 text-sm leading-5">
                {c.content}
              </p>

              {/* Actions */}
              <div className="flex items-center gap-4 mt-2 text-sm text-gray-400">
                {/*  LIKE */}
                <button
                  onClick={() => handleLike(c.id)}
                  className="hover:text-white transition"
                >
                  👍 {c.likes || 0}
                </button>

                {/*  REPLY */}
                <button
                  onClick={() => setActiveReply(c.id)}
                  className="hover:text-white transition"
                >
                  💬 Reply
                </button>
              </div>

              {/*  Reply Input */}
              {activeReply === c.id && (
                <div className="mt-2 flex gap-2">
                  <input
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write a reply..."
                    className="flex-1 bg-gray-800 px-2 py-1 rounded text-white"
                  />
                  <button
                    onClick={() => handleReply(c.id)}
                    className="bg-blue-600 px-3 rounded text-white"
                  >
                    Send
                  </button>
                </div>
              )}

              {/*  REPLIES SHOW */}
              {c.replies && c.replies.length > 0 && (
                <div className="ml-10 mt-3 space-y-3">
                  {c.replies.map((r, index) => (
                    <div key={r.id || index} className="flex gap-2">
                      {r.profileImage ? (
                        <img
                          src={getProfileImage(r.profileImage)}
                          className="w-8 h-8 rounded-full"
                        />
                      ) : (
                        <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center text-white text-xs">
                          {r.username?.charAt(0)}
                        </div>
                      )}

                      <div>
                        <p className="text-sm font-semibold">{r.username}</p>
                        <p className="text-sm text-gray-300">{r.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default CommentList;
