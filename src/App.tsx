import { useEffect, useState } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import './App.css'

type GalleryItem = {
  title: string
  description: string
  image: string
}

type TriviaApiQuestion = {
  type: 'multiple' | 'boolean'
  difficulty: 'easy' | 'medium' | 'hard'
  question: string
  correct_answer: string
  incorrect_answers: string[]
}

type TriviaApiResponse = {
  response_code: number
  results: TriviaApiQuestion[]
}

type GameQuestion = {
  type: 'multiple' | 'boolean'
  difficulty: 'easy' | 'medium' | 'hard'
  question: string
  correctAnswer: string
  answers: string[]
}

type PlanningDocument = {
  title: string
  fileName: string
}

const galleryItems: GalleryItem[] = [
  {
    title: 'Global Shipping Routes',
    description: 'Major maritime routes and strategic ocean passages map.',
    image: '/Major-maritime-shipping-routes-and-strategic-passages.png',
  },
  {
    title: 'United Nations Building',
    description: 'View of the UN headquarters in 2019.',
    image: '/United%20Nations%20Building%201952.jpg',
  },
  {
    title: 'Gaza',
    description: 'Current state of Gaza after israeli airstrikes.',
    image: '/gaza.jpg',
  },
  {
    title: 'GDP Wealth Map 2018',
    description: 'Global GDP visualized by relative size and wealth.',
    image: '/gdp-as-size-wealth-map-2018.png',
  },
  {
    title: 'International Alliances 2022',
    description: 'Map showing international alliances in 2022.',
    image: '/map-of-international-alliances-2022.png',
  },
  {
    title: 'Russia Ukraine War 2026',
    description: 'Situation map snapshot dated March 16, 2026.',
    image: '/russian-ukraine-war-march16-2026.png',
  },
]

const planningDocuments: PlanningDocument[] = [
  {
    title: 'Module B Week 1',
    fileName: 'Module B Week 1.docx',
  },
  {
    title: 'Module B Week 2',
    fileName: 'Module B Week 2.docx',
  },
]

function shuffleAnswers(answers: string[]) {
  const shuffled = [...answers]
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const randomIndex = Math.floor(Math.random() * (i + 1))
    const temp = shuffled[i]
    shuffled[i] = shuffled[randomIndex]
    shuffled[randomIndex] = temp
  }
  return shuffled
}

function decodeHtml(value: string) {
  const parser = new DOMParser()
  const decoded = parser.parseFromString(value, 'text/html').documentElement.textContent
  return decoded ?? value
}

function formatDifficulty(difficulty: GameQuestion['difficulty']) {
  return difficulty.charAt(0).toUpperCase() + difficulty.slice(1)
}

function NavBar() {
  const location = useLocation()
  const isHomePage = location.pathname === '/'
  const isContactPage = location.pathname === '/contact'
  const isGalleryPage = location.pathname === '/gallery'
  const isGamePage = location.pathname === '/game'

  return (
    <nav className="navbar">
      <Link className="nav-logo" to="/" aria-label="Go to home page">
        <img className="nav-logo-image" src="/icon.png" alt="Political Trivia Game logo" />
      </Link>
      <ul className="nav-links">
        <li>
          <Link className={isHomePage ? 'active' : ''} to="/">
            Home
          </Link>
        </li>
        <li>
          <Link className={isContactPage ? 'active' : ''} to="/contact">
            Contact
          </Link>
        </li>
        <li>
          <Link className={isGamePage ? 'active' : ''} to="/game">
            Game
          </Link>
        </li>
        <li>
          <Link className={isGalleryPage ? 'active' : ''} to="/gallery">
            Gallery
          </Link>
        </li>
        <li>
          <a
            href="https://github.com/connorakey/dt2026-political-trivia-game"
            target="_blank"
            rel="noreferrer"
          >
            Github
          </a>
        </li>
        <li>
          <Link to="/planning-documents">Planning Documents</Link>
        </li>
      </ul>
    </nav>
  )
}

function HomePage() {
  return (
    <main className="home-page">
      <div className="home-section">
        <h1>Political Trivia Game</h1>
        <Link className="play-now-button" to="/game">
          Play Now
        </Link>

        <section className="home-passion-section">
          <h2>My Passion For Politics</h2>
          <p>
            Politics has always been a subject that fascinates me. Politics is one of the few fields that directly affects every aspect of our lives,
            from the economy to our personal liberties to the environment we live in. I'm passionate about politics because I believe that understanding how our government and political systems work is essential in the modern day world.
            It's one of the few subjects that combines history, economics, and current events into one field of study. I also find it fascinating studying different political ideologies, how they were implemented in different countries and how they succeeded and failed.
            As politics combines so many different subjects and fields I have an interest in, and it has such a direct impact on our lives I found it impossible to not be engaged and passionate about the subject.
          </p>
        </section>
      </div>
    </main>
  )
}

function GamePage() {
  const [questions, setQuestions] = useState<GameQuestion[]>([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const [isFinished, setIsFinished] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  const currentQuestion = questions[currentQuestionIndex]

  async function loadQuestions() {
    setIsLoading(true)
    setErrorMessage('')
    setIsFinished(false)
    setCurrentQuestionIndex(0)
    setSelectedAnswer(null)
    setScore(0)

    try {
      const response = await fetch('https://opentdb.com/api.php?amount=15&category=24')
      const data = (await response.json()) as TriviaApiResponse

      if (data.response_code !== 0 || data.results.length === 0) {
        throw new Error('Could not load questions from OpenTriviaDB.')
      }

      const mappedQuestions = data.results.map((question) => {
        const correct = decodeHtml(question.correct_answer)
        const incorrect = question.incorrect_answers.map((answer) => decodeHtml(answer))
        const allAnswers = shuffleAnswers([correct, ...incorrect])

        return {
          type: question.type,
          difficulty: question.difficulty,
          question: decodeHtml(question.question),
          correctAnswer: correct,
          answers: allAnswers,
        }
      })

      setQuestions(mappedQuestions)
    } catch {
      setErrorMessage('Failed to load trivia questions. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void loadQuestions()
  }, [])

  function handleAnswerClick(answer: string) {
    if (!currentQuestion || selectedAnswer) {
      return
    }

    setSelectedAnswer(answer)

    if (answer === currentQuestion.correctAnswer) {
      setScore((previousScore) => previousScore + 1)
    }
  }

  function handleNextQuestion() {
    if (!currentQuestion) {
      return
    }

    if (currentQuestionIndex === questions.length - 1) {
      setIsFinished(true)
      return
    }

    setCurrentQuestionIndex((previousIndex) => previousIndex + 1)
    setSelectedAnswer(null)
  }

  if (isLoading) {
    return (
      <main className="game-page">
        <h1>Political Trivia Game</h1>
        <p className="game-status">Loading questions...</p>
      </main>
    )
  }

  if (errorMessage) {
    return (
      <main className="game-page">
        <h1>Political Trivia Game</h1>
        <p className="game-status game-status-error">{errorMessage}</p>
        <button className="game-action-button" onClick={() => void loadQuestions()} type="button">
          Try Again
        </button>
      </main>
    )
  }

  if (isFinished) {
    return (
      <main className="game-page">
        <h1>Political Trivia Game</h1>
        <div className="game-divider" />
        <h2 className="game-question-number">Game Complete</h2>
        <p className="game-final-score">
          Final Score: {score} / {questions.length}
        </p>
        <button className="game-action-button" onClick={() => void loadQuestions()} type="button">
          Play Again
        </button>
      </main>
    )
  }

  if (!currentQuestion) {
    return null
  }

  const didAnswerCorrectly = selectedAnswer === currentQuestion.correctAnswer

  return (
    <main className="game-page">
      <h1>Political Trivia Game</h1>
      <div className="game-divider" />

      <p className="game-difficulty">
        Difficulty:{' '}
        <span className={`difficulty-${currentQuestion.difficulty}`}>
          {formatDifficulty(currentQuestion.difficulty)}
        </span>
      </p>

      <h2 className="game-question-number">Question {currentQuestionIndex + 1} of 15</h2>
      <p className="game-question-text">{currentQuestion.question}</p>

      <section
        className={`game-answer-grid ${
          currentQuestion.type === 'boolean' ? 'game-answer-grid-boolean' : 'game-answer-grid-multiple'
        }`}
      >
        {currentQuestion.answers.map((answer) => {
          const isSelected = selectedAnswer === answer
          const isCorrectAnswer = answer === currentQuestion.correctAnswer

          let answerClassName = 'game-answer-box'

          if (selectedAnswer && isCorrectAnswer) {
            answerClassName += ' answer-correct'
          } else if (selectedAnswer && isSelected && !isCorrectAnswer) {
            answerClassName += ' answer-incorrect'
          }

          return (
            <button
              className={answerClassName}
              key={answer}
              onClick={() => handleAnswerClick(answer)}
              type="button"
            >
              {answer}
            </button>
          )
        })}
      </section>

      {selectedAnswer ? (
        <div className="game-feedback">
          <p className={didAnswerCorrectly ? 'feedback-correct' : 'feedback-incorrect'}>
            {didAnswerCorrectly ? 'Correct!' : 'Incorrect!'}
          </p>
          <p>
            Correct answer: <strong>{currentQuestion.correctAnswer}</strong>
          </p>
          <button className="game-action-button" onClick={handleNextQuestion} type="button">
            {currentQuestionIndex === questions.length - 1 ? 'See Final Score' : 'Next Question'}
          </button>
        </div>
      ) : null}
    </main>
  )
}

function ComingSoonPage() {
  return (
    <main className="coming-soon-page">
      <h1>Coming Soon</h1>
      <p>This part of the site was not asked to be built in the assignment yet.</p>
      <Link className="back-link" to="/">
        Back to Home
      </Link>
    </main>
  )
}

function PlanningDocumentsPage() {
  return (
    <main className="planning-documents-page">
      <h1>Planning Documents</h1>
      <p className="planning-documents-intro">Download the project planning files below.</p>

      <section className="planning-documents-grid">
        {planningDocuments.map((document) => (
          <article className="planning-document-card" key={document.fileName}>
            <h2>{document.title}</h2>
            <p>{document.fileName}</p>
            <a href={`/${encodeURIComponent(document.fileName).replace(/%2F/g, '/')}`} download>
              Download .docx
            </a>
          </article>
        ))}
      </section>
    </main>
  )
}

function ContactPage() {
  return (
    <main className="contact-page">
      <h1>Contact Information</h1>
      <div className="contact-grid">
        <section className="contact-card">
          <h2>Github</h2>
          <p>
            <a href="https://github.com/connorakey" target="_blank" rel="noreferrer">
              https://github.com/connorakey
            </a>
          </p>
          <p>
            <a
              href="https://github.com/connorakey/dt2026-political-trivia-game"
              target="_blank"
              rel="noreferrer"
            >
              https://github.com/connorakey/dt2026-political-trivia-game
            </a>
          </p>
        </section>

        <section className="contact-card">
          <h2>Email</h2>
          <p>connor.akey@alicemiller.school</p>
          <p>
            <a href="mailto:connor.akey@alicemiller.school">
              mailto:connor.akey@alicemiller.school
            </a>
          </p>
        </section>
      </div>
    </main>
  )
}

function GalleryPage() {
  const [selectedImage, setSelectedImage] = useState<GalleryItem | null>(null)

  return (
    <main className="gallery-page">
      <h1>Gallery</h1>
      <section className="gallery-grid">
        {galleryItems.map((item) => (
          <button
            className="gallery-card"
            key={item.title}
            onClick={() => setSelectedImage(item)}
            type="button"
          >
            <img src={item.image} alt={item.title} />
            <div className="gallery-card-content">
              <h2>{item.title}</h2>
              <p>{item.description}</p>
              <p className="gallery-card-hint">* Click for full view</p>
            </div>
          </button>
        ))}
      </section>

      {selectedImage ? (
        <div
          className="image-popup"
          onClick={() => setSelectedImage(null)}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              setSelectedImage(null)
            }
          }}
        >
          <div className="image-popup-content" onClick={(event) => event.stopPropagation()}>
            <button
              className="image-popup-close"
              onClick={() => setSelectedImage(null)}
              type="button"
            >
              Close
            </button>
            <img src={selectedImage.image} alt={selectedImage.title} />
            <h2>{selectedImage.title}</h2>
            <p>{selectedImage.description}</p>
          </div>
        </div>
      ) : null}
    </main>
  )
}

function App() {
  return (
    <>
      <NavBar />

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/game" element={<GamePage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/planning-documents" element={<PlanningDocumentsPage />} />
        <Route path="/coming-soon" element={<ComingSoonPage />} />
      </Routes>
    </>
  )
}

export default App
