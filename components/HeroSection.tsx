"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { BookingModal } from './BookingModal';

const CounterAnimation: React.FC<{ target: number; duration: number }> = ({ target, duration }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime: number;
    let animationFrame: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / (duration * 1000), 1);
      
      setCount(Math.floor(progress * target));
      
      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);
    
    return () => cancelAnimationFrame(animationFrame);
  }, [target, duration]);

  return <span>{count.toLocaleString()}+</span>;
};

export const HeroSection: React.FC = () => {
  const [showBookingModal, setShowBookingModal] = useState(false);

  return (
    <>
      <section id="hero" className="min-h-screen flex items-center relative bg-black text-white overflow-hidden">
      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-no-repeat md:bg-center"
        style={{
          backgroundImage: `url('https://i.postimg.cc/brHHqcfb/Frame-1-6.jpg')`,
          backgroundPositionX: '77%'
        }}
      />

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-transparent" />

      {/* Desktop animated gradient orb (left side) */}
      <div className="hidden md:block absolute left-0 top-1/2 -translate-y-1/2 w-96 h-96 rounded-full"
        style={{
          background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.3), rgba(147, 51, 234, 0.3), rgba(236, 72, 153, 0.3))',
          filter: 'blur(80px)',
          animation: 'gradientShift 8s ease-in-out infinite'
        }}
      />

      <div className="container mx-auto px-4 md:px-16 relative z-10">
        <div className="max-w-2xl md:pl-[10vw] text-left md:text-center">
          {/* Glowing animated name */}
          <motion.h1
            className="text-3xl md:text-7xl font-thin mb-8 leading-tight relative"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
          >
            <motion.div
              className="relative"
              initial={{ opacity: 0, y: -50 }}
              animate={{
                opacity: 1,
                y: 0,
                textShadow: [
                  "0 0 5px rgba(255,255,255,0.3)",
                  "0 0 15px rgba(255,255,255,0.6)",
                  "0 0 25px rgba(255,255,255,0.4)",
                  "0 0 15px rgba(255,255,255,0.6)",
                  "0 0 5px rgba(255,255,255,0.3)"
                ]
              }}
              transition={{
                duration: 1.5,
                textShadow: {
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut"
                }
              }}
            >
              <span className="block md:inline">СОФИЯ </span>
              <span className="block md:inline text-2xl md:text-6xl">ШОЛОХОВА</span>
            </motion.div>
          </motion.h1>

          <motion.div
            className="mb-8"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 1 }}
          >
            <div className="text-2xl md:text-4xl font-light mb-2">
              <CounterAnimation target={5000} duration={3} />
            </div>
            <div className="text-base md:text-lg text-gray-300 mb-6">Довольных клиентов</div>

            <motion.div
              className="text-sm md:text-lg text-gray-200 space-y-2 mb-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 1.5 }}
            >
              <p>10+ лет практики - Преподаватель РУДН и МИП</p>
              <p>Психолог - Гипнотерапевт - КПТ-практик</p>
              <p>Член профессиональной гильдии психологов</p>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 2 }}
          >
            <Button
              className="bg-white text-black hover:bg-gray-200 transition-all duration-300 font-light px-8 py-3 transform hover:scale-105 text-base md:text-lg"
              style={{ borderRadius: '3px' }}
              onClick={() => setShowBookingModal(true)}
            >
              Записаться
            </Button>
          </motion.div>
        </div>
      </div>
    </section>

    {/* Booking Modal */}
    {showBookingModal && (
      <BookingModal
        isOpen={showBookingModal}
        onClose={() => setShowBookingModal(false)}
        showServiceSelect={true}
      />
    )}
    </>
  );
};