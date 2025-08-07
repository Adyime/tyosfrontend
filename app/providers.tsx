"use client"

import { Provider } from 'react-redux'
import { Toaster } from '@/components/ui/sonner'
import { useEffect } from 'react'
import { store } from '@/lib/store'
import { fetchCartFromBackend } from '@/lib/store'
import { authClient } from '@/lib/auth-client'

function CartLoader() {
  useEffect(() => {
    const loadCartIfAuthenticated = async () => {
      try {
        const { data: session } = await authClient.getSession()
        if (session) {
          store.dispatch(fetchCartFromBackend())
        }
      } catch (error) {
        // Silently fail - user might not be authenticated
      }
    }

    loadCartIfAuthenticated()
  }, [])

  return null
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <CartLoader />
      {children}
      <Toaster position="top-right" richColors />
    </Provider>
  )
} 