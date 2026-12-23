import styles from './UserAvatar.module.css'

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')

export function UserAvatar({ name }: { name: string }) {
  return (
    <span className={styles.avatar}>
      <span className={styles.initials} aria-hidden="true">
        {initialsOf(name)}
      </span>
      <span>{name}</span>
    </span>
  )
}
