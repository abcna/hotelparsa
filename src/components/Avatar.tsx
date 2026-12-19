import type { User } from '../types'

interface AvatarProps {
  user: User
  size?: number
}

export function Avatar({ user, size = 28 }: AvatarProps) {
  return (
    <span
      className="avatar"
      title={user.name}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.4,
        background: user.color,
      }}
    >
      {user.avatar}
    </span>
  )
}

interface AvatarGroupProps {
  users: User[]
  max?: number
}

export function AvatarGroup({ users, max = 3 }: AvatarGroupProps) {
  const shown = users.slice(0, max)
  const extra = users.length - shown.length

  return (
    <div className="avatar-group">
      {shown.map((u) => (
        <Avatar key={u.id} user={u} />
      ))}
      {extra > 0 && <span className="avatar avatar-extra">+{extra}</span>}
    </div>
  )
}
