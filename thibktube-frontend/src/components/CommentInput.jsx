import { useState } from "react";

function CommentInput({ videoId, onCommentAdded }) {
  const [text, setText] = useState("");

  //  Get logged-in user
  const user = JSON.parse(localStorage.getItem("user"));

  const getProfileImage = (img) => {
    if (!img) return null;

    return img.startsWith("http")
      ? img
      : `http://localhost:8081/uploads/${img}`;
  };

  const postComment = async () => {
    if (!text || !videoId) {
      console.error("Video ID missing");
      return;
    }

    if (!user) {
      alert("Please login first");
      return;
    }

    try {
      const res = await fetch("http://localhost:8081/api/comments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          video: { id: videoId },
          userId: user.id,
          username: user.name,
          profileImage: user.profileImage,
          content: text,
        }),
      });

      const data = await res.json();
      console.log("Saved:", data);

      setText("");

      if (onCommentAdded) {
        onCommentAdded(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex items-start gap-3 mt-6">
      {/*  Real Profile */}
      {user?.profileImage ? (
        <img
          src={getProfileImage(user.profileImage)}
          className="w-10 h-10 rounded-full object-cover"
          onError={(e) => {
            e.target.src = "https://via.placeholder.com/40";
          }}
        />
      ) : (
        <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white">
          {user?.name?.charAt(0)}
        </div>
      )}

      <div className="flex-1">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a comment..."
          className="w-full bg-transparent border-b border-gray-600 focus:border-blue-500 outline-none py-2 text-white"
        />

        <div className="flex justify-end gap-2 mt-2">
          <button
            onClick={() => setText("")}
            className="px-3 py-1 text-sm text-gray-400 hover:text-white"
          >
            Cancel
          </button>

          <button
            onClick={postComment}
            className="px-4 py-1 bg-blue-600 rounded-full text-sm hover:bg-blue-700"
          >
            Comment
          </button>
        </div>
      </div>
    </div>
  );
}

export default CommentInput;
