import React, { useState } from "react";
import ReplyInput from "./ReplyInput";

function CommentItem({ comment }) {
  const [showReply, setShowReply] = useState(false);

  return (
    <div style={{ marginTop: "15px", borderBottom: "1px solid gray" }}>
      <p>
        <b>{comment.username}</b>
      </p>
      <p>{comment.content}</p>

      <button onClick={() => setShowReply(!showReply)}>Reply</button>

      {showReply && <ReplyInput parentId={comment.id} />}

      {/* Nested replies */}
      <div style={{ marginLeft: "30px" }}>
        {comment.replies &&
          comment.replies.map((reply) => (
            <CommentItem key={reply.id} comment={reply} />
          ))}
      </div>
    </div>
  );
}

export default CommentItem;
