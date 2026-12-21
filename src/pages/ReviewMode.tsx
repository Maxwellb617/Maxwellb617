import { Link } from 'react-router-dom'
import { unitIdForLesson } from '../data/lessons.ts'
import { useProgress } from '../state/ProgressContext.tsx'

// Review resurfaces questions and writing prompts that were missed.
export function ReviewMode() {
  const { progress } = useProgress()

  return (
    <div className="space-y-4">
      <h2 className="page-title">Review</h2>
      <p className="text-muted">Wrong answers stay here until you get them right.</p>
      {progress.wrongItems.length === 0 ? (
        <p className="toy-card p-4">Nothing to review. Miss a question or a practice check, and it will land here.</p>
      ) : (
        <ul className="space-y-2">
          {progress.wrongItems.map((item) => {
            const href =
              item.kind === 'practice' && item.promptId
                ? `/unit/1/practice/${item.promptId}`
                : item.lessonId === 'board-challenge'
                  ? '/unit/1/challenge'
                  : item.lessonId === 'unit3-circuit-challenge'
                    ? '/unit/3/challenge'
                  : item.lessonId
                    ? `/unit/${unitIdForLesson(item.lessonId)}/lesson/${item.lessonId}`
                    : '/unit/1'
            return (
              <li key={item.id}>
                <Link to={href} className="toy-card block min-h-14 px-4 py-3">
                  <span className="block text-xs text-muted">{item.kind}</span>
                  <span className="font-medium">{item.title}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
