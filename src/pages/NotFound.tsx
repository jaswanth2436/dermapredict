import React from 'react'
import { Link } from 'react-router-dom'

export default function NotFound(){
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-semibold">Page not found</h2>
        <Link to="/" className="text-primary">Go home</Link>
      </div>
    </div>
  )
}
