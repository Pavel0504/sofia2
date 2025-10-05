"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { AnimatedBackground } from '@/components/AnimatedBackground';
import { ThemeProvider } from '@/components/ThemeProvider';
import { WebinarCard } from '@/components/WebinarCard';
import { WebinarPurchaseModal } from '@/components/WebinarPurchaseModal';
import Link from 'next/link';

interface Webinar {
  id: string;
  title: string;
  description: string;
  price: number;
  published: boolean;
  access_months: number;
  cover_image?: string;
}

export default function WebinarsPage() {
  const { ref: titleRef, inView: titleInView } = useInView({
    threshold: 0.1,
    triggerOnce: true
  });
  const [webinars, setWebinars] = useState<Webinar[]>([]);
  const [selectedWebinar, setSelectedWebinar] = useState<Webinar | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [client, setClient] = useState<any>(null);
  const [clientWebinars, setClientWebinars] = useState<string[]>([]);

  useEffect(() => {
    const savedClient = localStorage.getItem('client');
    if (savedClient) {
      const clientData = JSON.parse(savedClient);
      setClient(clientData);
      loadClientWebinars(clientData.id);
    }
  }, []);

  useEffect(() => {
    loadWebinars();
  }, []);

  const loadWebinars = async () => {
    try {
      const response = await fetch('/api/webinars');
      const data = await response.json();

      if (Array.isArray(data)) {
        const publishedWebinars = data.filter(w => w.published);
        setWebinars(publishedWebinars);
      }
    } catch (error) {
      console.error('Error loading webinars:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadClientWebinars = async (clientId: string) => {
    try {
      const response = await fetch(`/api/client-webinars?clientId=${clientId}`);
      const data = await response.json();
      
      if (response.ok && Array.isArray(data)) {
        const webinarIds = data.map((item: any) => item.webinar.id);
        setClientWebinars(webinarIds);
      }
    } catch (error) {
      console.error('Error loading client webinars:', error);
    }
  };

  const handleWebinarAction = (webinar: Webinar) => {
    if (client && clientWebinars.includes(webinar.id)) {
      // Redirect to webinar page
      window.location.href = `/client/webinar/${webinar.id}`;
    } else {
      // Open purchase modal
      setSelectedWebinar(webinar);
    }
  };

  return (
    <ThemeProvider>
      <div className="min-h-screen relative">
        <AnimatedBackground />
        <Header />
        
        <main className="pt-24 pb-20">
          <div className="container mx-auto px-4 md:px-16">
            {/* Back to Home Button */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="mb-12"
            >
              <Link href="/">
                <Button 
                  variant="outline" 
                  className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 font-light"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Вернуться на главную
                </Button>
              </Link>
            </motion.div>

            {/* Title */}
            <motion.h1 
              ref={titleRef}
              className="text-4xl md:text-5xl font-thin text-center mb-16 text-black dark:text-white"
              initial={{ opacity: 0, y: 50 }}
              animate={titleInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
              transition={{ duration: 0.8 }}
            >
              Вебинары
            </motion.h1>

            {loading ? (
              <div className="text-center py-12">
                <p className="text-gray-500 dark:text-gray-400">Загрузка...</p>
              </div>
            ) : webinars.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 dark:text-gray-400 text-lg">
                  Вебинары пока не доступны
                </p>
              </div>
            ) : (
              <>
                {/* Desktop Grid */}
                <div className="hidden md:grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {webinars.map((webinar, index) => (
                    <WebinarCard
                      key={webinar.id}
                      webinar={webinar}
                      index={index}
                      onPurchase={() => handleWebinarAction(webinar)}
                      isPurchased={client && clientWebinars.includes(webinar.id)}
                    />
                  ))}
                </div>

                {/* Mobile Slider */}
                <div className="md:hidden">
                  <div className="overflow-hidden">
                    <motion.div 
                      className="flex"
                      animate={{ x: -currentSlide * 100 + '%' }}
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    >
                      {webinars.map((webinar, index) => (
                        <div key={webinar.id} className="w-full flex-shrink-0 px-4">
                          <WebinarCard
                            webinar={webinar}
                            index={index}
                            onPurchase={() => handleWebinarAction(webinar)}
                            isPurchased={client && clientWebinars.includes(webinar.id)}
                          />
                        </div>
                      ))}
                    </motion.div>
                  </div>
                  
                  {/* Navigation */}
                  <div className="flex justify-center mt-6 space-x-4">
                    <Button
                      variant="outline"
                      onClick={() => setCurrentSlide(Math.max(0, currentSlide - 1))}
                      disabled={currentSlide === 0}
                      className="font-light"
                    >
                      ←
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setCurrentSlide(Math.min(webinars.length - 1, currentSlide + 1))}
                      disabled={currentSlide === webinars.length - 1}
                      className="font-light"
                    >
                      →
                    </Button>
                  </div>
                  
                  {/* Dots */}
                  <div className="flex justify-center mt-4 space-x-2">
                    {webinars.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentSlide(index)}
                        className={`w-2 h-2 rounded-full transition-all duration-300 ${
                          index === currentSlide 
                            ? 'bg-black dark:bg-white' 
                            : 'bg-gray-300 dark:bg-gray-600'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </>
            )}
            </div>
        </main>

        <Footer hideNavigation />
        
        {selectedWebinar && (
          <WebinarPurchaseModal
            webinar={selectedWebinar}
            onClose={() => setSelectedWebinar(null)}
          />
        )}
      </div>
    </ThemeProvider>
  );
}