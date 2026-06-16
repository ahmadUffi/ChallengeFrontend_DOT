import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

function decodeHtml(html) {
  const txt = document.createElement("textarea");
  txt.innerHTML = html;
  return txt.value;
}

function formatTime(seconds) {
  const m = String(Math.floor(seconds / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");
  return `${m}:${s}`;
}

export default function Quiz() {
  const navigate = useNavigate();
  const [status, setStatus] = useState("loading");
  const [questions, setQuestions] = useState([]);
  const [shuffledOptions, setShuffledOptions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(600);
  const timerRef = useRef(null);

  useEffect(() => {
    const saved = localStorage.getItem("quizProgress");
    if (saved) {
      setStatus("resume");
    } else {
      fetchQuestions();
    }
  }, []);

  useEffect(() => {
    if (status !== "playing") return;
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => Math.max(0, t - 1));
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [status]);

  useEffect(() => {
    if (timeLeft === 0 && status === "playing" && questions.length > 0) {
      clearInterval(timerRef.current);
      finishQuiz(answers);
    }
  }, [timeLeft]);

  useEffect(() => {
    if (status !== "playing" || questions.length === 0) return;
    localStorage.setItem(
      "quizProgress",
      JSON.stringify({
        questions,
        shuffledOptions,
        currentIndex,
        answers,
        remainingTime: timeLeft,
      }),
    );
  }, [questions, shuffledOptions, currentIndex, answers, timeLeft, status]);

  async function fetchQuestions() {
    setStatus("loading");
    try {
      const res = await fetch(
        "https://opentdb.com/api.php?amount=19&category=15&difficulty=easy&type=multiple",
      );
      const data = await res.json();
      if (data.response_code !== 0) throw new Error("API error");
      const qs = data.results;
      const opts = qs.map((q) =>
        shuffle([q.correct_answer, ...q.incorrect_answers]),
      );
      setQuestions(qs);
      setShuffledOptions(opts);
      setCurrentIndex(0);
      setAnswers({});
      setTimeLeft(600);
      setStatus("playing");
    } catch {
      setStatus("error");
    }
  }

  function restoreQuiz() {
    const saved = JSON.parse(localStorage.getItem("quizProgress"));
    setQuestions(saved.questions);
    setShuffledOptions(saved.shuffledOptions);
    setCurrentIndex(saved.currentIndex);
    setAnswers(saved.answers);
    setTimeLeft(saved.remainingTime);
    setStatus("playing");
  }

  function startNew() {
    localStorage.removeItem("quizProgress");
    fetchQuestions();
  }

  function finishQuiz(finalAnswers) {
    clearInterval(timerRef.current);
    const answered = Object.keys(finalAnswers).length;
    const correct = questions.filter(
      (q, i) => finalAnswers[i] === q.correct_answer,
    ).length;
    localStorage.setItem(
      "quizResult",
      JSON.stringify({
        total: questions.length,
        correct,
        wrong: answered - correct,
        answered,
      }),
    );
    localStorage.removeItem("quizProgress");
    navigate("/result");
  }

  function handleAnswer(option) {
    const newAnswers = { ...answers, [currentIndex]: option };
    setAnswers(newAnswers);
    if (currentIndex + 1 >= questions.length) {
      clearInterval(timerRef.current);
      finishQuiz(newAnswers);
    } else {
      setCurrentIndex((i) => i + 1);
    }
  }

  function handleLogout() {
    clearInterval(timerRef.current);
    localStorage.removeItem("currentUser");
    navigate("/login");
  }

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p className="text-gray-500">Loading questions...</p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow p-8 text-center max-w-sm w-full">
          <p className="text-red-500 mb-4">
            Failed to load questions. Check your connection.
          </p>
          <button
            onClick={fetchQuestions}
            className="bg-blue-500 text-white rounded px-6 py-2 text-sm hover:bg-blue-600"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (status === "resume") {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow p-8 text-center max-w-sm w-full">
          <h2 className="text-xl font-semibold mb-2">
            Continue previous quiz?
          </h2>
          <p className="text-gray-500 text-sm mb-6">
            You have an unfinished quiz in progress.
          </p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={restoreQuiz}
              className="bg-blue-500 text-white rounded px-6 py-2 text-sm font-medium hover:bg-blue-600"
            >
              Continue
            </button>
            <button
              onClick={startNew}
              className="border rounded px-6 py-2 text-sm font-medium hover:bg-gray-50"
            >
              Start New
            </button>
          </div>
        </div>
      </div>
    );
  }

  const question = questions[currentIndex];
  const options = shuffledOptions[currentIndex];
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow p-6 w-full max-w-2xl">
        <div className="flex justify-between items-center mb-1">
          <span className="font-medium">
            Question {currentIndex + 1} of {questions.length}
          </span>
          <div className="flex items-center gap-4">
            <span className="font-mono text-sm bg-gray-100 px-3 py-1 rounded">
              Time Left: {formatTime(timeLeft)}
            </span>
            <button
              onClick={handleLogout}
              className="text-xs text-gray-400 hover:text-gray-600"
            >
              Logout
            </button>
          </div>
        </div>

        <div className="flex justify-between text-sm text-gray-500 mb-5">
          <span>
            Category: {decodeHtml(question.category)} &middot; Difficulty:{" "}
            <span className="capitalize">{question.difficulty}</span>
          </span>
          <span>
            Answered: {answeredCount} / {questions.length}
          </span>
        </div>

        <p className="text-base font-medium mb-5">
          {decodeHtml(question.question)}
        </p>

        <div className="flex flex-col gap-3">
          {options.map((opt, i) => (
            <button
              key={i}
              onClick={() => handleAnswer(opt)}
              className="text-left border rounded px-4 py-3 text-sm hover:bg-blue-50 hover:border-blue-400 transition-colors"
            >
              {decodeHtml(opt)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
