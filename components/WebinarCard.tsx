"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface Webinar {
  id: string;
  title: string;
  description: string;
  price: number;
  published: boolean;
  access_months: number;
  cover_image?: string;
}

interface WebinarCardProps {
  webinar: Webinar;
  index: number;
  onPurchase: () => void;
  isPurchased?: boolean;
}

export const WebinarCard: React.FC<WebinarCardProps> = ({ webinar, index, onPurchase, isPurchased = false }) => {
  const { ref, inView } = useInView({
    threshold: 0.1,
    triggerOnce: true
  });

  const images = [
    "https://images.pexels.com/photos/4144923/pexels-photo-4144923.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&dpr=1",
    "https://images.pexels.com/photos/4101143/pexels-photo-4101143.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&dpr=1",
    "https://images.pexels.com/photos/5428836/pexels-photo-5428836.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&dpr=1",
    "https://images.pexels.com/photos/7176026/pexels-photo-7176026.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&dpr=1",
    "https://images.pexels.com/photos/7176319/pexels-photo-7176319.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&dpr=1",
    "https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&dpr=1"
  ];

  const image = webinar.cover_image || images[index % images.length];

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 100, scale: 0.8 }}
      animate={inView ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 100, scale: 0.8 }}
      transition={{ 
        duration: 0.8, 
        delay: (index % 3) * 0.2,
        type: "spring",
        stiffness: 100
      }}
    >
      <Card className="group hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-4 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 hover:scale-105 h-full flex flex-col">
        <CardHeader className="p-0">
          <div className="relative overflow-hidden h-48">
            <motion.img
              src={image}
              alt={webinar.title}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              whileHover={{ scale: 1.1 }}
            />
            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-all duration-300" />
            {!isPurchased && (
              <div className="absolute top-4 right-4 bg-black/80 text-white px-3 py-1 text-sm font-light">
                {webinar.price.toLocaleString()} ₽
              </div>
            )}
            {isPurchased && (
              <div className="absolute top-4 right-4 bg-green-600/90 text-white px-3 py-1 text-sm font-light">
                Куплено
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col justify-between p-6">
          <div>
            <CardTitle className="text-xl font-light text-black dark:text-white group-hover:text-gray-600 dark:group-hover:text-gray-300 transition-colors mb-3">
              {webinar.title}
            </CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-400 mb-6 font-light leading-relaxed">
              {webinar.description}
            </CardDescription>
            <div className="text-xs text-gray-500 mb-4">
              Доступ: {webinar.access_months} месяцев
            </div>
          </div>
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="mt-auto"
          >
            <Button 
              onClick={onPurchase}
              className="w-full bg-black dark:bg-white text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200 transition-all duration-300 font-light"
            >
              {isPurchased ? 'Перейти к вебинару' : 'Купить'}
            </Button>
          </motion.div>
        </CardContent>
      </Card>
    </motion.div>
  );
};