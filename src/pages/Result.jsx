import { useNavigate } from 'react-router-dom'

export default function Result() {
  const navigate = useNavigate()
  const result = JSON.parse(localStorage.getItem('quizResult') || 'null')

  function playAgain() {
    localStorage.removeItem('quizProgress')
    navigate('/quiz')
  }

  function resumeQuiz() {
    navigate('/quiz')
  }

  if (!result) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow p-8 text-center max-w-sm w-full">
          <p className="text-gray-500 mb-4">No result found.</p>
          <button
            onClick={() => navigate('/quiz')}
            className="bg-blue-500 text-white rounded px-6 py-2 text-sm hover:bg-blue-600"
          >
            Start Quiz
          </button>
        </div>
      </div>
    )
  }

  const { total, correct, wrong, answered } = result
  const skipped = total - answered

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow p-8 w-full max-w-sm">
        <h1 className="text-2xl font-semibold mb-6 text-center">Quiz Result</h1>

        <div className="space-y-3 mb-8">
          <div className="flex justify-between border-b pb-2">
            <span className="text-gray-600">Total Questions</span>
            <span className="font-medium">{total}</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-gray-600">Answered</span>
            <span className="font-medium">{answered}</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-gray-600">Correct</span>
            <span className="font-medium text-green-600">{correct}</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-gray-600">Wrong</span>
            <span className="font-medium text-red-500">{wrong}</span>
          </div>
          {skipped > 0 && (
            <div className="flex justify-between">
              <span className="text-gray-600">Skipped</span>
              <span className="font-medium text-gray-500">{skipped}</span>
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <button
            onClick={playAgain}
            className="flex-1 bg-blue-500 text-white rounded py-2 text-sm font-medium hover:bg-blue-600"
          >
            Play Again
          </button>
          <button
            onClick={resumeQuiz}
            className="flex-1 border rounded py-2 text-sm font-medium hover:bg-gray-50"
          >
            Resume Quiz
          </button>
        </div>
      </div>
    </div>
  )
}
