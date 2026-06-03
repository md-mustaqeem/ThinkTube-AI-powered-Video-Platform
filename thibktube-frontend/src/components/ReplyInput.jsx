import React, { useState } from "react";

function ReplyInput({ parentId }) {
  const [text, setText] = useState("");

  const postReply = async () => {
    if (!text) return;

    await fetch("http://localhost:8081/api/comments", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        video: { id: 1 },
        userId: 2,
        username: "Ali",
        content: text,
        parent: { id: parentId },
      }),
    });

    setText("");
    window.location.reload();
  };

  return (
    <div style={{ marginTop: "10px" }}>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Write a reply..."
      />
      <button onClick={postReply}>Reply</button>
    </div>
  );
}

export default ReplyInput;
