import React from 'react'

const notifications = [
  {
    id: 1,
    title: 'Follow-up reminder',
    detail: 'Complete your skin check in 3 days and compare with the latest image.',
    level: 'info'
  },
  {
    id: 2,
    title: 'Progress review due',
    detail: 'Your lesion trend has increased by 1.4% since the last scan.',
    level: 'warning'
  },
  {
    id: 3,
    title: 'Monitoring stable',
    detail: 'No significant change was detected in the current review window.',
    level: 'success'
  }
]

export default function Notifications() {
  return (
    <div className="max-w-3xl">
      <h2 className="text-xl font-semibold">Notifications</h2>
      <div className="mt-4 space-y-3">
        {notifications.map((item) => (
          <div key={item.id} className="rounded border bg-white p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="font-medium">{item.title}</div>
              <span
                className={`px-2 py-1 text-xs rounded-full ${
                  item.level === 'warning'
                    ? 'bg-amber-100 text-amber-800'
                    : item.level === 'success'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-sky-100 text-sky-800'
                }`}
              >
                {item.level}
              </span>
            </div>
            <div className="mt-2 text-sm text-slate-600">{item.detail}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
