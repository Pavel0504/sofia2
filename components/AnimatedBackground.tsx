"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

export const AnimatedBackground: React.FC = () => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    // Set initial window size
    setWindowSize({ width: window.innerWidth, height: window.innerHeight });

    const handleResize = () => {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    };

    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-white dark:bg-black transition-colors duration-500">
        {/* Mouse depth effect */}
        <div 
          className="absolute inset-0 transition-all duration-300 ease-out"
          style={{
            background: `radial-gradient(circle 200px at ${mousePosition.x}px ${mousePosition.y}px, rgba(0,0,0,0.1) 0%, transparent 70%)`,
            filter: 'blur(20px)'
          }}
        />
        
        {/* Moving orb */}
        <motion.div
          className="absolute w-32 h-32 rounded-full opacity-20 blur-xl"
          style={{
            background: 'radial-gradient(circle, rgba(255,255,255,0.8) 0%, transparent 70%)',
          }}
          animate={{
            x: [0, Math.max(windowSize.width - 128, 0), 0],
            y: [0, Math.max(windowSize.height - 128, 0), 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear"
          }}
        />
        
        <motion.div
          className="absolute w-24 h-24 rounded-full opacity-15 blur-lg"
          style={{
            background: 'radial-gradient(circle, rgba(0,0,0,0.6) 0%, transparent 70%)',
          }}
          animate={{
            x: [windowSize.width, 0, windowSize.width],
            y: [windowSize.height / 2, 0, windowSize.height],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "linear",
            delay: 5
          }}
        />
        
        {/* Flowing lines */}
        <svg className="absolute inset-0 w-full h-full opacity-5 dark:opacity-10" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0"/>
              <stop offset="50%" stopColor="currentColor" stopOpacity="0.3"/>
              <stop offset="100%" stopColor="currentColor" stopOpacity="0"/>
            </linearGradient>
          </defs>
          <path d="M0,100 Q300,50 600,100 T1200,100" stroke="url(#grad1)" strokeWidth="2" fill="none" className="text-black dark:text-white">
            <animate attributeName="d" dur="15s" repeatCount="indefinite" values="M0,100 Q300,50 600,100 T1200,100;M0,120 Q300,70 600,120 T1200,120;M0,100 Q300,50 600,100 T1200,100"/>
          </path>
          <path d="M0,200 Q400,150 800,200 T1600,200" stroke="url(#grad1)" strokeWidth="1" fill="none" className="text-black dark:text-white">
            <animate attributeName="d" dur="20s" repeatCount="indefinite" values="M0,200 Q400,150 800,200 T1600,200;M0,180 Q400,130 800,180 T1600,180;M0,200 Q400,150 800,200 T1600,200"/>
          </path>
        </svg>
      </div>
    </div>
  );
};