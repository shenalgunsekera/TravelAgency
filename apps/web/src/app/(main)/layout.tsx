import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ChatbotWidget } from '@/components/chatbot/ChatbotWidget';
import { SiteContentProvider } from '@/contexts/SiteContentContext';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <SiteContentProvider>
      <Navbar />
      <main className="pt-20">
        {children}
      </main>
      <Footer />
      <ChatbotWidget />
    </SiteContentProvider>
  );
}
