// components/DiplomaSlider.tsx
"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, X, Maximize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { useInView } from "react-intersection-observer";

// Hook для обработки touch событий (swipe)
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
    if (touchStart === null || touchEnd === null) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe) onSwipeLeft();
    else if (isRightSwipe) onSwipeRight();
  };

  return {
    onTouchStart,
    onTouchMove,
    onTouchEnd,
  };
};

const diplomas = [
  {
    id: 1,
    image:
      "https://i.postimg.cc/cCNBq128/ddd-01-1.jpg",
    title: "Открытый Институт - Высшая профессиональная школа",
    description:
      "Национальный исследовательский университет «Высшая школа экономики»",
    year: "2017",
  },
  {
    id: 2,
    image:
      "https://i.postimg.cc/qqXXpVHJ/ddd-02-1.jpg",
    title: "Национальный исследовательский университет «Высшая школа экономики»",
    description:
      "Национальный исследовательский университет «Высшая школа экономики» – магистр",
    year: "2019",
  },
  {
    id: 3,
    image:
      "https://i.postimg.cc/hvbbKWRt/ddd-03-1.jpg",
    title: "Национальный исследовательский университет «Высшая школа экономики»",
    description:
      "Национальный исследовательский университет «Высшая школа экономики» – бакалавр",
    year: "2017",
  },
  {
    id: 4,
    image:
      "https://i.postimg.cc/brj9XYWr/ddd-04-1.jpg",
    title: "Основы когнитивно-поведенческой психотерапии",
    description:
      "Институт психотерапии и клинической психологии",
    year: "2017",
  },
];

export const DiplomaSlider: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const { ref, inView } = useInView({
    threshold: 0.1,
    triggerOnce: true,
  });

  React.useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % diplomas.length);
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const swipeHandlers = useSwipe(
    () => setCurrentIndex((prev) => (prev + 1) % diplomas.length),
    () => setCurrentIndex((prev) => (prev - 1 + diplomas.length) % diplomas.length)
  );

  const nextSlide = () => setCurrentIndex((prev) => (prev + 1) % diplomas.length);
  const prevSlide = () => setCurrentIndex((prev) => (prev - 1 + diplomas.length) % diplomas.length);

  const currentDiploma = diplomas[currentIndex];

  return (
    <section
      id="diplomas"
      className="py-20 bg-gray-50 dark:bg-gray-900 transition-colors duration-500"
      ref={ref}
    >
      <div className="container mx-auto px-6 md:px-16">
        <motion.h2
          className="text-4xl md:text-5xl font-thin text-center mb-16 text-black dark:text-white"
          initial={{ opacity: 0, y: 50 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
          transition={{ duration: 0.8 }}
        >
          Образование
        </motion.h2>

        {/* Desktop / large */}
        <div className="hidden lg:grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Slider (left) */}
          <motion.div
            className="relative"
            initial={{ opacity: 0, x: -100 }}
            animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: -100 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <div className="relative overflow-hidden rounded-2xl shadow-2xl group">
              <motion.img
                {...swipeHandlers}
                key={currentIndex}
                src={currentDiploma.image}
                alt={currentDiploma.title}
                className="w-full h-96 object-cover cursor-pointer"
                initial={{ opacity: 0, scale: 1.1 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                onClick={() => setIsFullscreen(true)}
                whileHover={{ scale: 1.05 }}
              />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-all duration-300" />

              <motion.button
                className="absolute top-4 right-4 bg-black/50 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                onClick={() => setIsFullscreen(true)}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                aria-label="Open fullscreen"
              >
                <Maximize2 className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Navigation */}
            <div className="flex justify-center mt-6 space-x-4">
              <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                <Button
                  onClick={prevSlide}
                  variant="outline"
                  size="icon"
                  className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <ChevronLeft className="w-5 h-5" />
                </Button>
              </motion.div>

              <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                <Button
                  onClick={nextSlide}
                  variant="outline"
                  size="icon"
                  className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <ChevronRight className="w-5 h-5" />
                </Button>
              </motion.div>
            </div>

            {/* Dots */}
            <div className="flex justify-center mt-4 space-x-2">
              {diplomas.map((_, index) => (
                <motion.button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    index === currentIndex ? "bg-black dark:bg-white" : "bg-gray-300 dark:bg-gray-600"
                  }`}
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.8 }}
                  aria-label={`Перейти к слайду ${index + 1}`}
                />
              ))}
            </div>
          </motion.div>

          {/* Description (right) */}
          <motion.div
            className="space-y-6"
            initial={{ opacity: 0, x: 100 }}
            animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: 100 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={currentIndex}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <div className="inline-block px-4 py-2 bg-black dark:bg-white text-white dark:text-black rounded-full text-sm font-light">
                  {currentDiploma.year}
                </div>

                <h3 className="text-3xl md:text-4xl font-light text-black dark:text-white leading-tight mt-4">
                  {currentDiploma.title}
                </h3>

                <p className="text-lg text-gray-600 dark:text-gray-400 leading-relaxed font-light mt-4">
                  {currentDiploma.description}
                </p>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Mobile */}
        <div className="lg:hidden">
          <motion.div
            className="relative mb-8"
            initial={{ opacity: 0, y: 50 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <div className="relative overflow-hidden rounded-2xl shadow-2xl group">
              <motion.img
                {...swipeHandlers}
                key={currentIndex}
                src={currentDiploma.image}
                alt={currentDiploma.title}
                className="w-full h-64 object-cover cursor-pointer"
                initial={{ opacity: 0, scale: 1.1 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                onClick={() => setIsFullscreen(true)}
                whileHover={{ scale: 1.02 }}
              />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-all duration-300" />

              <motion.button
                className="absolute top-4 right-4 bg-black/50 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                onClick={() => setIsFullscreen(true)}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                aria-label="Open fullscreen"
              >
                <Maximize2 className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Navigation */}
            <div className="flex justify-center mt-6 space-x-4">
              <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                <Button
                  onClick={prevSlide}
                  variant="outline"
                  size="icon"
                  className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <ChevronLeft className="w-5 h-5" />
                </Button>
              </motion.div>

              <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                <Button
                  onClick={nextSlide}
                  variant="outline"
                  size="icon"
                  className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <ChevronRight className="w-5 h-5" />
                </Button>
              </motion.div>
            </div>

            {/* Dots indicator */}
            <div className="flex justify-center mt-4 space-x-2">
              {diplomas.map((_, index) => (
                <motion.button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    index === currentIndex ? "bg-black dark:bg-white" : "bg-gray-300 dark:bg-gray-600"
                  }`}
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.8 }}
                />
              ))}
            </div>
          </motion.div>

          {/* Mobile description */}
          <motion.div
            className="space-y-6 px-4"
            initial={{ opacity: 0, y: 50 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={currentIndex}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <div className="inline-block px-4 py-2 bg-black dark:bg-white text-white dark:text-black rounded-full text-sm font-light">
                  {currentDiploma.year}
                </div>

                <h3 className="text-2xl md:text-4xl font-light text-black dark:text-white leading-tight mt-4">
                  {currentDiploma.title}
                </h3>

                <p className="text-base text-gray-600 dark:text-gray-400 leading-relaxed font-light mt-4">
                  {currentDiploma.description}
                </p>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Fullscreen modal */}
        <AnimatePresence>
          {isFullscreen && (
            <motion.div
              className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFullscreen(false)}
            >
              <motion.div
                className="relative max-w-4xl max-h-full"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                onClick={(e) => e.stopPropagation()}
              >
                <img
                  src={currentDiploma.image}
                  alt={currentDiploma.title}
                  className="w-full h-full object-contain rounded-lg"
                />
                <motion.button
                  className="absolute top-4 right-4 bg-white/20 text-white p-2 rounded-full backdrop-blur-sm"
                  onClick={() => setIsFullscreen(false)}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  aria-label="Close fullscreen"
                >
                  <X className="w-6 h-6" />
                </motion.button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};

export default DiplomaSlider;
