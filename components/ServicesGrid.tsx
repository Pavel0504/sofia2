"use client";

import React from 'react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { BookingModal } from './BookingModal';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// Hook для обработки touch событий
const useSwipe = (onSwipeLeft: () => void, onSwipeRight: () => void) => {
  const [touchStart, setTouchStart] = React.useState<number | null>(null);
  const [touchEnd, setTouchEnd] = React.useState<number | null>(null);

  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe) {
      onSwipeLeft();
    } else if (isRightSwipe) {
      onSwipeRight();
    }
  };

  return {
    onTouchStart,
    onTouchMove,
    onTouchEnd,
  };
};

const services = [
  {
    title: "Индивидуальная консультация",
    description: "Выход из тупика и чёткий план — в одной встрече",
    image: "https://images.pexels.com/photos/4101143/pexels-photo-4101143.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&dpr=1",
    delay: 0,
    bookable: true
  },
  {
    title: "Парная консультация",
    description: "Работа с конфликтами, обидами и отдалением, чтобы снова быть командой",
    image: "https://images.pexels.com/photos/7176026/pexels-photo-7176026.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&dpr=1",
    delay: 0.2,
    bookable: true
  },
  {
    title: "Вебинары",
    description: "Материалы, которые ускоряют рост и расширяют навыки психолога.",
    image: "https://images.pexels.com/photos/4144923/pexels-photo-4144923.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&dpr=1",
    delay: 0.4,
    bookable: false
  },
  {
    title: "Супервизия",
    description: "Точка роста для психолога: уверенность в каждом шаге с клиентом.",
    image: "https://images.pexels.com/photos/5428836/pexels-photo-5428836.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&dpr=1",
    delay: 0.6,
    bookable: true
  },
  {
    title: "Групповая терапия",
    description: "Пространство, где встреча с другими меняет тебя навсегда",
    image: "https://images.pexels.com/photos/7176319/pexels-photo-7176319.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&dpr=1",
    delay: 0.8,
    bookable: false
  },
  {
    title: "Для бизнеса",
    description: "Решения для собственников: делегирование, лидерство, команда",
    image: "https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&dpr=1",
    delay: 1.0,
    bookable: false
  }
];

export const ServicesGrid: React.FC = () => {
  const { ref, inView } = useInView({
    threshold: 0.1,
    triggerOnce: true
  });
  
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedService, setSelectedService] = useState<'individual' | 'couple' | 'supervision'>('individual');
  const [currentSlide, setCurrentSlide] = useState(0);

  const swipeHandlers = useSwipe(
    () => setCurrentSlide(Math.min(services.length - 1, currentSlide + 1)),
    () => setCurrentSlide(Math.max(0, currentSlide - 1))
  );

  return (
    <section id="services" className="py-20 bg-white dark:bg-black transition-colors duration-500" ref={ref}>
      <div className="container mx-auto px-16">
        <motion.h2 
          className="text-4xl md:text-5xl font-thin text-center mb-16 text-black dark:text-white"
          initial={{ opacity: 0, y: 50 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
          transition={{ duration: 0.8 }}
        >
          Услуги
        </motion.h2>
        
        <div className="hidden md:grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => {
            const isTopRow = index < 3;
            const animationDirection = isTopRow ? 1 : -1;
            
            return (
              <motion.div
                key={index}
                initial={{ 
                  opacity: 0, 
                  x: animationDirection * 100,
                  y: 50
                }}
                animate={inView ? { 
                  opacity: 1, 
                  x: 0,
                  y: 0
                } : { 
                  opacity: 0, 
                  x: animationDirection * 100,
                  y: 50
                }}
                transition={{ 
                  duration: 0.8, 
                  delay: service.delay,
                  type: "spring",
                  stiffness: 100
                }}
              >
                <Card className="group hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-4 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 hover:scale-105 h-full flex flex-col">
                  <CardHeader className="p-0">
                    <div className="relative overflow-hidden h-48">
                      <motion.img
                        src={service.image}
                        alt={service.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        whileHover={{ scale: 1.1 }}
                      />
                      <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-all duration-300" />
                    </div>
                    <CardTitle className="text-xl font-light text-black dark:text-white group-hover:text-gray-600 dark:group-hover:text-gray-300 transition-colors text-center">
                      {service.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col justify-between p-6">
                    <CardDescription className="text-gray-600 dark:text-gray-400 mb-6 font-light leading-relaxed text-center">
                      {service.description}
                    </CardDescription>
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="mt-auto"
                    >
                      <Button 
                        className="w-full bg-black dark:bg-white text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200 transition-all duration-300 font-light"
                        onClick={() => {
                          if (service.bookable) {
                            let serviceType: 'individual' | 'couple' | 'supervision' = 'individual';
                            if (service.title === "Парная консультация") serviceType = 'couple';
                            if (service.title === "Супервизия") serviceType = 'supervision';
                            
                            setSelectedService(serviceType);
                            setShowBookingModal(true);
                          } else if (service.title === "Вебинары") {
                            window.location.href = "/webinars";
                          } else if (service.title === "Групповая терапия") {
                            window.location.href = "/group-therapy";
                          } else if (service.title === "Для бизнеса") {
                            window.location.href = "/business";
                          }
                        }}
                      >
                        {service.bookable ? 'Записаться' : 'Подробнее'}
                      </Button>
                    </motion.div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
        
        {/* Mobile Grid */}
        <div className="md:hidden space-y-6">
          {services.map((service, index) => (
            <motion.div
              key={index}
              initial={{
                opacity: 0,
                y: 50
              }}
              animate={inView ? {
                opacity: 1,
                y: 0
              } : {
                opacity: 0,
                y: 50
              }}
              transition={{
                duration: 0.8,
                delay: service.delay,
                type: "spring",
                stiffness: 100
              }}
            >
              <Card className="group hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-4 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 hover:scale-105 h-full flex flex-col">
                <CardHeader className="p-0">
                  <div className="relative overflow-hidden h-48">
                    <motion.img
                      src={service.image}
                      alt={service.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      whileHover={{ scale: 1.1 }}
                    />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-all duration-300" />
                  </div>
                  <CardTitle className="text-xl font-light text-black dark:text-white group-hover:text-gray-600 dark:group-hover:text-gray-300 transition-colors text-center p-4">
                    {service.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col justify-between p-6 pt-0">
                  <CardDescription className="text-gray-600 dark:text-gray-400 mb-6 font-light leading-relaxed text-center">
                    {service.description}
                  </CardDescription>
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="mt-auto"
                  >
                    <Button
                      className="w-full bg-black dark:bg-white text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200 transition-all duration-300 font-light"
                      onClick={() => {
                        if (service.bookable) {
                          let serviceType: 'individual' | 'couple' | 'supervision' = 'individual';
                          if (service.title === "Парная консультация") serviceType = 'couple';
                          if (service.title === "Супервизия") serviceType = 'supervision';

                          setSelectedService(serviceType);
                          setShowBookingModal(true);
                        } else if (service.title === "Вебинары") {
                          window.location.href = "/webinars";
                        } else if (service.title === "Групповая терапия") {
                          window.location.href = "/group-therapy";
                        } else if (service.title === "Для бизнеса") {
                          window.location.href = "/business";
                        }
                      }}
                    >
                      {service.bookable ? 'Записаться' : 'Подробнее'}
                    </Button>
                  </motion.div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
      
      {/* Booking Modal */}
      {showBookingModal && (
        <BookingModal
          isOpen={showBookingModal}
          onClose={() => setShowBookingModal(false)}
          serviceType={selectedService}
        />
      )}
    </section>
  );
};