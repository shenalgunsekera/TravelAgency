import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { HeroSection } from '@/components/home/HeroSection';
import { StatsSection } from '@/components/home/StatsSection';
import { FeaturedPackages } from '@/components/home/FeaturedPackages';
import { DestinationsSection } from '@/components/home/DestinationsSection';
import { WhyChooseUs } from '@/components/home/WhyChooseUs';
import { TestimonialsSection } from '@/components/home/TestimonialsSection';
import { CTASection } from '@/components/home/CTASection';
import { ChatbotWidget } from '@/components/chatbot/ChatbotWidget';

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <HeroSection />
        <div>
          <StatsSection />
          <FeaturedPackages />
          <DestinationsSection />
          <WhyChooseUs />
          <TestimonialsSection />
          <CTASection />
        </div>
      </main>
      <Footer />
      <ChatbotWidget />
    </>
  );
}
