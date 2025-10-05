"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Instagram, Send, Phone, Mail } from 'lucide-react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';

export const ContactForm: React.FC = () => {
  const [contactMethod, setContactMethod] = useState<'phone' | 'telegram'>('phone');
  const [contactValue, setContactValue] = useState('');
  const { ref, inView } = useInView({
    threshold: 0.1,
    triggerOnce: true
  });

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length === 0) return '';
    if (numbers.length <= 1) return `+7 (${numbers}`;
    if (numbers.length <= 4) return `+7 (${numbers.slice(1, 4)}`;
    if (numbers.length <= 7) return `+7 (${numbers.slice(1, 4)}) ${numbers.slice(4, 7)}`;
    if (numbers.length <= 9) return `+7 (${numbers.slice(1, 4)}) ${numbers.slice(4, 7)}-${numbers.slice(7, 9)}`;
    return `+7 (${numbers.slice(1, 4)}) ${numbers.slice(4, 7)}-${numbers.slice(7, 9)}-${numbers.slice(9, 11)}`;
  };

  const handleContactChange = (value: string) => {
    if (contactMethod === 'phone') {
      setContactValue(formatPhone(value));
    } else {
      setContactValue(value.startsWith('@') ? value : `@${value.replace('@', '')}`);
    }
  };

  return (
    <section id="contact" className="py-20 bg-white dark:bg-black transition-colors duration-500" ref={ref}>
      <div className="container mx-auto px-4 md:px-16">
        <motion.h2
          className="text-4xl md:text-5xl font-thin text-center mb-16 text-black dark:text-white"
          initial={{ opacity: 0, y: 50 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
          transition={{ duration: 0.8 }}
        >
          Связаться со мной
        </motion.h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Photo - Mobile and Desktop */}
          <motion.div
            initial={{ opacity: 0, x: -100 }}
            animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: -100 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="rounded-lg overflow-hidden shadow-2xl"
          >
            <img
              src="https://i.ibb.co/JjLRNd9n/New-1.jpg"
              alt="София Шолохова"
              className="w-full h-full object-cover"
            />
          </motion.div>

          {/* Social Media & Contact Info - Desktop Only */}
          <motion.div
            className="hidden lg:flex space-y-8 flex-col justify-between"
            initial={{ opacity: 0, x: 100 }}
            animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: 100 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <div>

              <div className="space-y-4">
                {[
                  { icon: Instagram, name: 'Instagram', handle: '@sofia.sholokhova', color: 'text-pink-500' },
                  { icon: Send, name: 'Telegram', handle: '@sofia_psychologist', color: 'text-blue-500' },
                  { icon: Phone, name: 'Телефон', handle: '+7 (999) 123-45-67', color: 'text-green-500' },
                  { icon: Mail, name: 'Email', handle: 'sofia@example.com', color: 'text-blue-600' }
                ].map((social, index) => (
                  <motion.a
                    key={social.name}
                    href={social.name === 'Email' ? `mailto:${social.handle}` : social.name === 'Телефон' ? `tel:${social.handle.replace(/\D/g, '')}` : '#'}
                    className="flex items-center space-x-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-300 group"
                    initial={{ opacity: 0, x: 50 }}
                    animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: 50 }}
                    transition={{ duration: 0.6, delay: 0.6 + index * 0.1 }}
                    whileHover={{ scale: 1.02, x: 10 }}
                  >
                    <social.icon className={`w-6 h-6 ${social.color} group-hover:scale-110 transition-transform duration-300`} />
                    <div>
                      <div className="font-light text-black dark:text-white">{social.name}</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">{social.handle}</div>
                    </div>
                  </motion.a>
                ))}
              </div>
            </div>

            <motion.div
              className="bg-gray-50 dark:bg-gray-800 p-6 rounded-lg"
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
              transition={{ duration: 0.6, delay: 1.0 }}
            >
              <h4 className="text-xl font-light text-black dark:text-white mb-4">
                График работы
              </h4>
              <div className="space-y-2 text-gray-600 dark:text-gray-400 font-light">
                <div>Понедельник - Пятница: 10:00 - 20:00</div>
                <div>Суббота: 10:00 - 16:00</div>
                <div>Воскресенье: Выходной</div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Contact Form - Full Width Section Below */}
      <div className="container mx-auto px-4 md:px-16 mt-20">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
          transition={{ duration: 0.8, delay: 0.6 }}
        >
          <Card className="shadow-2xl border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 max-w-4xl mx-auto">
              <CardHeader>
                <CardTitle className="text-2xl font-light text-black dark:text-white">
                  Форма обратной связи
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <motion.div 
                  className="space-y-2"
                  initial={{ opacity: 0, y: 20 }}
                  animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                >
                  <label className="text-sm font-light text-gray-600 dark:text-gray-400">
                    Имя *
                  </label>
                  <Input
                    placeholder="Ваше имя"
                    className="border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-black dark:text-white font-light rounded-lg focus:ring-2 focus:ring-black dark:focus:ring-white transition-all duration-300 text-base md:text-sm"
                  />
                </motion.div>
                
                <motion.div 
                  className="space-y-2"
                  initial={{ opacity: 0, y: 20 }}
                  animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                  transition={{ duration: 0.6, delay: 0.5 }}
                >
                  <label className="text-sm font-light text-gray-600 dark:text-gray-400">
                    Email
                  </label>
                  <Input
                    type="email"
                    placeholder="your@email.com"
                    className="border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-black dark:text-white font-light focus:ring-2 focus:ring-black dark:focus:ring-white transition-all duration-300 text-base md:text-sm"
                  />
                </motion.div>
                
                <motion.div 
                  className="space-y-2"
                  initial={{ opacity: 0, y: 20 }}
                  animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                  transition={{ duration: 0.6, delay: 0.6 }}
                >
                  <label className="text-sm font-light text-gray-600 dark:text-gray-400">
                    Контакт *
                  </label>
                  
                  {/* Toggle buttons */}
                  <div className="flex space-x-2 mb-2">
                    <motion.button
                      type="button"
                      onClick={() => {
                        setContactMethod('phone');
                        setContactValue('');
                      }}
                      className={`flex-1 md:flex-none px-4 py-2 text-sm font-light transition-all duration-300 ${
                        contactMethod === 'phone'
                          ? 'bg-black dark:bg-white text-white dark:text-black'
                          : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                      }`}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      Телефон
                    </motion.button>
                    <motion.button
                      type="button"
                      onClick={() => {
                        setContactMethod('telegram');
                        setContactValue('@');
                      }}
                      className={`flex-1 md:flex-none px-4 py-2 text-sm font-light transition-all duration-300 ${
                        contactMethod === 'telegram'
                          ? 'bg-black dark:bg-white text-white dark:text-black'
                          : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                      }`}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      Telegram
                    </motion.button>
                  </div>
                  
                  <Input
                    value={contactValue}
                    onChange={(e) => handleContactChange(e.target.value)}
                    placeholder={contactMethod === 'phone' ? '+7 (999) 123-45-67' : '@username'}
                    className="border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-black dark:text-white font-light rounded-lg focus:ring-2 focus:ring-black dark:focus:ring-white transition-all duration-300 text-base md:text-sm"
                  />
                </motion.div>
                
                <motion.div 
                  className="space-y-2"
                  initial={{ opacity: 0, y: 20 }}
                  animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                  transition={{ duration: 0.6, delay: 0.8 }}
                >
                  <label className="text-sm font-light text-gray-600 dark:text-gray-400">
                    Сообщение
                  </label>
                  <Textarea
                    placeholder="Опишите вашу ситуацию или задайте вопрос..."
                    className="min-h-32 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-black dark:text-white font-light rounded-lg focus:ring-2 focus:ring-black dark:focus:ring-white transition-all duration-300 resize-none text-base md:text-sm"
                  />
                </motion.div>
                
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                  transition={{ duration: 0.6, delay: 1.0 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Button className="w-full bg-black dark:bg-white text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200 transition-all duration-300 font-light py-3 rounded-lg">
                    Отправить сообщение
                  </Button>
                </motion.div>
              </CardContent>
            </Card>
        </motion.div>
      </div>
    </section>
  );
};