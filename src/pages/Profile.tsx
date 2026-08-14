import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function Profile() {
  const { user, logout } = useAuth()
  const nav = useNavigate()

  function handleLogout() {
    logout()
    nav('/login')
  }

  return (
    <div className="max-w-2xl">
      <h2 className="text-xl font-semibold">Profile</h2>
      <div className="mt-4 p-4 bg-white rounded border">
        <div className="text-sm">Name: {user?.name || 'Not available'}</div>
        <div className="text-sm">Email: {user?.email || 'Not available'}</div>
        <div className="text-sm">Date of birth: {user?.dob || 'Not provided'}</div>
        <div className="text-sm">Gender: {user?.gender || 'Not provided'}</div>
        <div className="text-sm">
          Monitoring start:{' '}
          {(() => {
            const rawDate = user?.created_at || user?.createdAt
            if (!rawDate) return 'Not available'
            try {
              return new Date(rawDate).toISOString().slice(0, 10)
            } catch {
              return 'Not available'
            }
          })()}
        </div>
        <div className="mt-4">
          <button type="button" onClick={handleLogout} className="border p-2 rounded">
            Logout
          </button>
        </div>
      </div>
    </div>
  )
}
