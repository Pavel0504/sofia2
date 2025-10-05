"use client";

import { Header } from '@/components/Header';
import { HeroSection } from '@/components/HeroSection';
import { ServicesGrid } from '@/components/ServicesGrid';
import { DiplomaSlider } from '@/components/DiplomaSlider';
import { ContactForm } from '@/components/ContactForm';
import { AnimatedBackground } from '@/components/AnimatedBackground';
import { ThemeProvider } from '@/components/ThemeProvider';
import { Footer } from '@/components/Footer';

export default function Home() {
  return (
    <ThemeProvider>
      <div className="min-h-screen relative">
        <AnimatedBackground />
        <Header />
        <main>
          <HeroSection />
          <ServicesGrid />
          <DiplomaSlider />
          <ContactForm />
        </main>
        <Footer />
      </div>
    </ThemeProvider>
  );
}