"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { Instagram, Send, Phone, Mail } from 'lucide-react';

export const Footer: React.FC<{ hideNavigation?: boolean }> = ({ hideNavigation = false }) => {
  const { ref, inView } = useInView({
    threshold: 0.1,
    triggerOnce: true
  });

  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-black dark:bg-white text-white dark:text-black py-16 transition-colors duration-500" ref={ref}>
      <div className="container mx-auto px-6 md:px-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {/* Logo and Description */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
            transition={{ duration: 0.8 }}
          >
            <div className="mb-6">
              <img 
                src="https://i.ibb.co/tMf5xM9B/IMG-9557-1.png" 
                alt="Логотип" 
                className="w-12 h-12 object-contain"
              />
            </div>
            <p className="text-gray-300 dark:text-gray-700 font-light leading-relaxed">
              Профессиональная психологическая помощь. 10+ лет практики, 5000+ довольных клиентов.
            </p>
          </motion.div>

          {/* Navigation */}
          {!hideNavigation && (
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <h3 className="text-lg font-light mb-6">Навигация</h3>
              <nav className="space-y-3">
                {[
                  { name: 'Главная', href: '#hero' },
                  { name: 'Услуги', href: '#services' },
                  { name: 'Образование', href: '#diplomas' },
                  { name: 'Контакты', href: '#contact' }
                ].map((item, index) => (
                  <motion.a
                    key={item.name}
                    href={item.href}
                    className="block text-gray-300 dark:text-gray-700 hover:text-white dark:hover:text-black transition-colors duration-300 font-light"
                    initial={{ opacity: 0, x: -20 }}
                    animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
                    transition={{ duration: 0.6, delay: 0.4 + index * 0.1 }}
                    whileHover={{ x: 10 }}
                  >
                    {item.name}
                  </motion.a>
                ))}
              </nav>
            </motion.div>
          )}

          {/* Contact Info */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className={hideNavigation ? 'md:col-start-3' : ''}
          >
            <h3 className="text-lg font-light mb-6">Контакты</h3>
            <div className="space-y-4">
              {[
                { icon: Phone, text: '+7 (999) 123-45-67', href: 'tel:+79991234567' },
                { icon: Mail, text: 'sofia@example.com', href: 'mailto:sofia@example.com' },
                { icon: Instagram, text: '@sofia.sholokhova', href: '#' },
                { icon: Send, text: '@sofia_psychologist', href: '#' }
              ].map((contact, index) => (
                <motion.a
                  key={contact.text}
                  href={contact.href}
                  className="flex items-center space-x-3 text-gray-300 dark:text-gray-700 hover:text-white dark:hover:text-black transition-colors duration-300 group"
                  initial={{ opacity: 0, x: 20 }}
                  animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: 20 }}
                  transition={{ duration: 0.6, delay: 0.6 + index * 0.1 }}
                  whileHover={{ x: -5 }}
                >
                  <contact.icon className="w-5 h-5 group-hover:scale-110 transition-transform duration-300" />
                  <span className="font-light">{contact.text}</span>
                </motion.a>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Copyright */}
        <motion.div
          className="border-t border-gray-800 dark:border-gray-200 mt-12 pt-8 text-center"
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
        >
          <motion.p 
            className="text-gray-400 dark:text-gray-600 font-light"
            animate={{
              opacity: [0.7, 1, 0.7],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            © {currentYear} София Шолохова. Все права защищены.
          </motion.p>
        </motion.div>
      </div>
    </footer>
  );
};