import styles from './StatusScreen.module.css'

export function StatusScreen({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <main className={styles.screen}>
      <p role="status">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry}>
          Try again
        </button>
      )}
    </main>
  )
}
