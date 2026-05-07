import React from 'react'
import { Sidebar } from './Sidebar'
import { useAppStore } from '@/store'

interface LayoutProps {
  children: React.ReactNode
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-gray-950">
      <div className="flex">
        <Sidebar />
        <main className="flex-1 w-full">
          <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}