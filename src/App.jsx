import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AuthProvider } from '@/hooks/useAuth'
import AppRouter from '@/router'
import { AiAssistant } from '@/components/common/AiAssistant'
import { ScrollToTop } from '@/components/common/ScrollToTop'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ScrollToTop />
        <AppRouter />
        <AiAssistant />
        <Toaster richColors position="top-right" closeButton />
      </AuthProvider>
    </BrowserRouter>
  )
}
