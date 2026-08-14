import React from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import BottomNav from '../components/BottomNav'
import Header from '../components/Header'

export default function Layout() {
  return (
    <div className="min-h-screen flex bg-transparent px-2 py-2 md:px-4 md:py-4">
      <div className="flex w-full overflow-hidden rounded-[28px] border border-slate-200/60 bg-white/70 shadow-[0_30px_80px_rgba(15,32,46,0.08)] backdrop-blur-xl">
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0 bg-[radial-gradient(circle_at_top_left,_rgba(29,183,178,0.08),_transparent_30%),linear-gradient(180deg,_rgba(255,255,255,0.94),_rgba(236,246,250,0.92))]">
          <Header />
          <main className="flex-1 p-4 md:p-6 xl:p-8">
            <Outlet />
          </main>
          <BottomNav />
        </div>
      </div>
    </div>
  )
}
