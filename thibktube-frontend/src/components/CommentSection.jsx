import React, { useEffect, useState } from "react";
import CommentList from "./CommentList";

function CommentSection({ videoId }) {
  const [comments, setComments] = useState([]);

  //  comments fetch yaha hoga
  useEffect(() => {
    if (!videoId) return;

    fetch(`http://localhost:8081/api/comments/${videoId}`)
      .then((res) => res.json())
      .then((data) => setComments(data))
      .catch(console.error);
  }, [videoId]);

  return (
    <div className="w-full text-white">
      {/*  count yaha show hoga */}
      <h3 className="text-lg font-semibold mt-4">
        Comments ({comments.length})
      </h3>

      <CommentList
        videoId={videoId}
        comments={comments}
        setComments={setComments}
      />
    </div>
  );
}

export default CommentSection;
