import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AuthProvider } from '@/hooks/useAuth'
import AppRouter from '@/router'
import { AiAssistant } from '@/components/common/AiAssistant'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRouter />
        <AiAssistant />
        <Toaster richColors position="top-right" closeButton />
      </AuthProvider>
    </BrowserRouter>
  )
}
