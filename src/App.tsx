import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ConfirmDialog } from './components/ConfirmDialog'
import { Layout } from './components/Layout'
import { QUESTIONS } from './data/questions'
import { useHashRoute, navigate } from './hooks/useHashRoute'
import {
  buildWeakRetryConfig,
  completeSession,
  createSession,
  getAttemptById,
  getLatestAttempt,
} from './lib/quiz'
import { DEFAULT_CV_PROFILE, addAttemptToState, createDefaultState, loadState, saveState } from './lib/storage'
import { CvStudio } from './screens/CvStudio'
import { Dashboard } from './screens/Dashboard'
import { History } from './screens/History'
import { PracticeSetup } from './screens/PracticeSetup'
import { QuizRunner } from './screens/QuizRunner'
import { Results } from './screens/Results'
import type {
  AnswerRecord,
  Attempt,
  CvDocument,
  CvProfile,
  CvRoleId,
  PersistedState,
  QuizSession,
  SessionConfig,
} from './types'

export default function App() {
  const [state, setState] = useState<PersistedState>(() => loadState())
  const [discardOpen, setDiscardOpen] = useState(false)
  const route = useHashRoute()
  const firstRouteRef = useRef(true)

  // Persist every change; saveState is defensive about quota/private browsing.
  useEffect(() => {
    saveState(state)
  }, [state])

  // Apply the theme to <html> and keep the mobile browser chrome colour in sync.
  useEffect(() => {
    const theme = state.settings.theme
    document.documentElement.dataset.theme = theme
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'dark' ? '#101216' : '#f4f0e8')
  }, [state.settings.theme])

  // Scroll to top and move focus to the new page heading on navigation.
  useEffect(() => {
    window.scrollTo(0, 0)
    if (firstRouteRef.current) {
      firstRouteRef.current = false
      return
    }
    const heading = document.getElementById('page-title')
    heading?.focus({ preventScroll: true })
  }, [route.name, route.attemptId])

  const toggleTheme = () => {
    setState((current) => ({
      ...current,
      settings: { theme: current.settings.theme === 'dark' ? 'light' : 'dark' },
    }))
  }

  const updateProfile = (patch: Partial<CvProfile>) => {
    setState((current) => ({
      ...current,
      cvProfile: { ...current.cvProfile, ...patch },
    }))
  }

  // Importing a CV replaces any previous document and seeds the editable
  // contact fields from it. Nothing is pre-filled before a file is uploaded.
  const importCv = (document: CvDocument, targetRole: CvRoleId) => {
    setState((current) => ({
      ...current,
      cvDocument: document,
      cvProfile: {
        ...current.cvProfile,
        name: document.name,
        headline: document.headline,
        email: document.email,
        location: document.location,
        phone: document.phone,
        targetRole,
        showDeveloping: false,
      },
    }))
  }

  const removeCv = () => {
    setState((current) => ({
      ...current,
      cvDocument: null,
      cvProfile: { ...DEFAULT_CV_PROFILE },
    }))
  }

  const discardSession = () => {
    setState((current) => ({ ...current, activeSession: null }))
  }

  const requestDiscard = () => setDiscardOpen(true)

  const confirmDiscard = () => {
    discardSession()
    setDiscardOpen(false)
  }

  const startSession = (config: SessionConfig): boolean => {
    const session = createSession(config, QUESTIONS, state.attempts)
    if (!session) return false
    setState((current) => ({ ...current, activeSession: session }))
    navigate('#/quiz')
    return true
  }

  const handleRetryWeak = (attempt: Attempt) => {
    startSession(buildWeakRetryConfig(attempt))
  }

  const handleResume = () => navigate('#/quiz')

  const saveAnswer = (answer: AnswerRecord) => {
    setState((current) => {
      const session: QuizSession | null = current.activeSession
      if (!session) return current
      return {
        ...current,
        activeSession: {
          ...session,
          answers: { ...session.answers, [answer.questionId]: answer },
        },
      }
    })
  }

  const toggleFlag = (questionId: string) => {
    setState((current) => {
      const session = current.activeSession
      if (!session) return current
      const wasFlagged = session.flags.includes(questionId)
      const flags = wasFlagged
        ? session.flags.filter((id) => id !== questionId)
        : [...session.flags, questionId]
      const existing = session.answers[questionId]
      const answers = existing
        ? { ...session.answers, [questionId]: { ...existing, flagged: !wasFlagged } }
        : session.answers
      return { ...current, activeSession: { ...session, flags, answers } }
    })
  }

  const advanceSession = (nextIndex: number) => {
    setState((current) => {
      const session = current.activeSession
      if (!session) return current
      const clamped = Math.min(Math.max(0, nextIndex), session.questionIds.length - 1)
      return { ...current, activeSession: { ...session, index: clamped } }
    })
  }

  const finishSession = () => {
    const session = state.activeSession
    if (!session) return
    const attempt = completeSession(session, QUESTIONS)
    setState((current) => addAttemptToState(current, attempt))
    navigate(`#/results/${attempt.id}`)
  }

  const clearAllData = () => {
    setState((current) => createDefaultState(current.settings.theme))
    navigate('#/')
  }

  const latestAttempt = getLatestAttempt(state.attempts)

  // Focus mode: the quiz has its own minimal shell and hides site navigation.
  if (route.name === 'quiz' && state.activeSession) {
    return (
      <QuizRunner
        session={state.activeSession}
        onAnswer={saveAnswer}
        onToggleFlag={toggleFlag}
        onAdvance={advanceSession}
        onFinish={finishSession}
        onExit={() => navigate('#/')}
      />
    )
  }

  let screen: ReactNode
  switch (route.name) {
    case 'practice':
    case 'quiz':
      screen = (
        <PracticeSetup
          attempts={state.attempts}
          activeSession={state.activeSession}
          onStart={startSession}
          onResume={handleResume}
          onDiscard={requestDiscard}
        />
      )
      break
    case 'results': {
      const attempt = route.attemptId ? getAttemptById(state.attempts, route.attemptId) : latestAttempt
      screen = <Results attempt={attempt} onRetryWeak={handleRetryWeak} />
      break
    }
    case 'cv':
      screen = (
        <CvStudio
          profile={state.cvProfile}
          document={state.cvDocument}
          latestAttempt={latestAttempt}
          totalAttempts={state.attempts.length}
          onUpdateProfile={updateProfile}
          onImportCv={importCv}
          onRemoveCv={removeCv}
        />
      )
      break
    case 'history':
      screen = <History attempts={state.attempts} onClearAll={clearAllData} />
      break
    default:
      screen = (
        <Dashboard
          attempts={state.attempts}
          activeSession={state.activeSession}
          onResume={handleResume}
          onDiscard={requestDiscard}
        />
      )
  }

  return (
    <>
      <Layout route={route} theme={state.settings.theme} onToggleTheme={toggleTheme}>
        {screen}
      </Layout>
      {discardOpen ? (
        <ConfirmDialog
          title="Discard this session?"
          cancelLabel="Keep it"
          confirmLabel="Discard session"
          tone="danger"
          onCancel={() => setDiscardOpen(false)}
          onConfirm={confirmDiscard}
        >
          <p>
            Your answers and flags from this in-progress session will be removed. Completed
            attempts and your history are not affected.
          </p>
        </ConfirmDialog>
      ) : null}
    </>
  )
}
