import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";

export default function Quiz() {
  const { id } = useParams();

  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [score, setScore] = useState(null);

  const [loadingTime, setLoadingTime] = useState(0);
  const [loading, setLoading] = useState(true);

  const [showPopup, setShowPopup] = useState(true);

  const navigate = useNavigate();

  // ⏳ LOADING TIMER
  useEffect(() => {
    if (!loading) return;

    const timer = setInterval(() => {
      setLoadingTime((t) => t + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [loading]);

  // 📥 FETCH QUIZ
  useEffect(() => {
    fetch(`http://localhost:8081/api/quiz/${id}`)
      .then((res) => res.text())
      .then((data) => {
        console.log("API RESPONSE:", data);

        if (data.startsWith("ERROR")) {
          console.error("Backend error:", data);
          setQuestions([]);
          setLoading(false);
          setShowPopup(false); // ✅ ADD
          return;
        }

        try {
          const clean = data.replace(/```json|```/g, "");
          const parsed = JSON.parse(clean);

          if (Array.isArray(parsed) && parsed.length > 0) {
            setQuestions(parsed);
          } else {
            console.error("Empty or invalid quiz");
            setQuestions([]);
          }
        } catch (err) {
          console.error("Parse error:", err);
          setQuestions([]);
        }

        setLoading(false);
        setShowPopup(false); // ✅ ADD
      })
      .catch((err) => {
        console.error("Fetch error:", err);
        setQuestions([]);
        setLoading(false);
        setShowPopup(false); // ✅ ADD
      });
  }, [id]);

  // ✅ SELECT ANSWER
  const selectAnswer = (qIndex, option) => {
    setAnswers({ ...answers, [qIndex]: option });
  };

  // ✅ SUBMIT QUIZ
  const submitQuiz = () => {
    console.log("SUBMIT CLICKED");

    let correct = 0;

    questions.forEach((q, i) => {
      if (answers[i] === q.correctAnswer) {
        correct++;
      }
    });

    setScore(correct);

    fetch("http://localhost:8081/api/quiz-attempt", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        videoId: id,
        userId: 1,
        score: correct,
        total: questions.length,
        answersJson: JSON.stringify(answers),
      }),
    }).catch((err) => console.error("Save error:", err));
  };

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white flex justify-center">
      <div className="w-full max-w-3xl p-6">
        {/* HEADER */}
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-3xl font-bold">
            Quiz has been generated from video content
          </h1>

          <button
            onClick={() => navigate(-1)}
            className="w-9 h-9 flex items-center justify-center rounded-full bg-[#272727] hover:bg-[#3a3a3a] transition"
          >
            ✕
          </button>
        </div>

        {/* POPUP */}
        {showPopup && (
          <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50">
            <div className="bg-[#1f1f1f] p-8 rounded-2xl shadow-xl text-center relative">
              <div className="relative w-20 h-20 mx-auto mb-4">
                {/* spinning border */}
                <div className="absolute inset-0 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>

                {/* timer in center */}
                <div className="absolute inset-0 flex items-center justify-center text-white font-bold text-lg">
                  {loadingTime}s
                </div>
              </div>

              {/* text */}
              <p className="text-lg font-medium">Generating Quiz... </p>
            </div>
          </div>
        )}

        {/* QUESTIONS */}
        {!loading &&
          questions.map((q, i) => (
            <div
              key={i}
              className="bg-[#1f1f1f] p-5 rounded-2xl mb-1 shadow-md"
            >
              <h3 className="mb-4 font-semibold text-lg">
                {i + 1}. {q.question}
              </h3>

              <div className="flex flex-col gap-3">
                {q.options.map((opt, idx) => {
                  let bg = "bg-[#2a2a2a] hover:bg-[#3a3a3a]";

                  if (score === null && answers[i] === opt) {
                    bg = "bg-blue-600";
                  }

                  if (score !== null) {
                    if (opt === q.correctAnswer) bg = "bg-green-600";
                    else if (answers[i] === opt) bg = "bg-red-600";
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => selectAnswer(i, opt)}
                      className={`text-left px-4 py-3 rounded-xl transition ${bg}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

        {/* SUBMIT */}
        {questions.length > 0 && score === null && (
          <button
            onClick={submitQuiz}
            className="w-full bg-red-600 hover:bg-red-700 py-3 rounded-xl font-semibold text-lg transition"
          >
            Submit Quiz
          </button>
        )}

        {/* RESULT */}
        {score !== null && (
          <div className="mt-6 bg-[#1f1f1f] p-5 rounded-2xl text-center shadow-md">
            <h2 className="text-2xl font-bold mb-2">
              Score: {score}/{questions.length}
            </h2>
            <p className="text-green-400">Correct: {score}</p>
            <p className="text-red-400">Wrong: {questions.length - score}</p>
          </div>
        )}
      </div>
    </div>
  );
}
