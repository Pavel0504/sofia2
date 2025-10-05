"use client";

import React, { useState, useEffect } from 'react';
import { Menu, X, Instagram, Send, Phone, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BookingModal } from './BookingModal';
import { ClientAuthModal } from './ClientAuthModal';
import { motion, AnimatePresence } from 'framer-motion';

export const Header: React.FC<{ hideNavigation?: boolean }> = ({ hideNavigation = false }) => {
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showClientAuthModal, setShowClientAuthModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const [client, setClient] = useState<any>(null);

  useEffect(() => {
    const savedClient = localStorage.getItem('client');
    if (savedClient) {
      setClient(JSON.parse(savedClient));
    }
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const sections = ['hero', 'services', 'diplomas', 'contact'];
      const scrollPosition = window.scrollY + 100;

      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const offsetTop = element.offsetTop;
          const offsetHeight = element.offsetHeight;
          
          if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleClientAuth = () => {
    if (client) {
      window.location.href = '/client';
    } else {
      setShowClientAuthModal(true);
    }
  };

  const handleClientLogin = (clientData: any) => {
    setClient(clientData);
    localStorage.setItem('client', JSON.stringify(clientData));
    setShowClientAuthModal(false);
    window.location.href = '/client';
  };
  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200 transition-all duration-500">
      <div className="container mx-auto px-16 py-4 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center space-x-2 animate-fade-in">
          <img 
            src="https://i.ibb.co/tMf5xM9B/IMG-9557-1.png" 
            alt="Логотип" 
            className="w-12 h-12 object-contain"
          />
        </div>

        {/* Navigation */}
        {!hideNavigation && (
          <nav className="hidden md:flex items-center space-x-8 animate-fade-in" style={{animationDelay: '0.2s'}}>
            <a
              href="#hero"
              className={`transition-colors font-light ${
                activeSection === 'hero'
                  ? 'text-black border-b-2 border-black'
                  : 'text-gray-600 hover:text-black'
              }`}
            >
              Главная
            </a>
            <a
              href="#services"
              className={`transition-colors font-light ${
                activeSection === 'services'
                  ? 'text-black border-b-2 border-black'
                  : 'text-gray-600 hover:text-black'
              }`}
            >
              Услуги
            </a>
            <a
              href="#diplomas"
              className={`transition-colors font-light ${
                activeSection === 'diplomas'
                  ? 'text-black border-b-2 border-black'
                  : 'text-gray-600 hover:text-black'
              }`}
            >
              Образование
            </a>
            <a
              href="#contact"
              className={`transition-colors font-light ${
                activeSection === 'contact'
                  ? 'text-black border-b-2 border-black'
                  : 'text-gray-600 hover:text-black'
              }`}
            >
              Контакты
            </a>
          </nav>
        )}

        {/* Right side buttons */}
        <div className="flex items-center space-x-4 animate-fade-in" style={{animationDelay: '0.4s'}}>
          <button
            className="hidden md:block p-2 rounded-full hover:bg-gray-100 transition-colors duration-300"
            onClick={handleClientAuth}
            title={client ? 'Личный кабинет' : 'Войти в аккаунт'}
          >
            <User className={`w-5 h-5 ${client ? 'text-green-600' : 'text-gray-600'}`} />
          </button>

          <Button
            className="hidden md:block bg-black text-white hover:bg-gray-800 transition-all duration-300 font-light px-6 py-2 transform hover:scale-105"
            style={{ borderRadius: '3px' }}
            onClick={() => setShowBookingModal(true)}
          >
            Записаться на консультацию
          </Button>

          <button
            className="md:hidden p-2 rounded-full hover:bg-gray-100 transition-colors duration-300"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ?
              <X className="w-5 h-5 text-gray-600" /> :
              <Menu className="w-5 h-5 text-gray-600" />
            }
          </button>
        </div>
      </div>
      
      </header>
      
      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="fixed inset-0 bg-black/50 z-40 md:hidden"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.5, ease: 'easeInOut' }}
              className="fixed top-0 right-0 h-full w-80 bg-white z-50 md:hidden shadow-2xl"
            >
              <div className="p-6 pt-20">
                <nav className="space-y-6">
                  {[
                    { name: 'Главная', href: '#hero' },
                    { name: 'Услуги', href: '#services' },
                    { name: 'Образование', href: '#diplomas' },
                    { name: 'Контакты', href: '#contact' }
                  ].map((item, index) => (
                    <motion.a
                      key={item.name}
                      href={window.location.pathname === '/' ? item.href : `/${item.href}`}
                      className={`block text-xl font-light transition-colors ${
                        activeSection === item.href.slice(1)
                          ? 'text-black'
                          : 'text-gray-600'
                      }`}
                      onClick={() => setMobileMenuOpen(false)}
                      initial={{ opacity: 0, x: 50 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.4, delay: 0.2 + index * 0.1 }}
                    >
                      {item.name}
                    </motion.a>
                  ))}
                </nav>

                <motion.div 
                  className="mt-12 space-y-6"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.6 }}
                >
                  <div className="flex items-center space-x-6">
                    <a href="#" className="text-gray-600 hover:text-pink-500 transition-colors">
                      <Instagram className="w-6 h-6" />
                    </a>
                    <a href="#" className="text-gray-600 hover:text-blue-500 transition-colors">
                      <Send className="w-6 h-6" />
                    </a>
                    <a href="#" className="text-gray-600 hover:text-green-500 transition-colors">
                      <Phone className="w-6 h-6" />
                    </a>
                  </div>
                </motion.div>
              </div>

                <motion.div
                  className="px-6 space-y-4"
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.8 }}
                >
                  <button
                    onClick={handleClientAuth}
                    className="flex items-center space-x-3 text-gray-600 hover:text-black transition-colors"
                  >
                    <User className={`w-5 h-5 ${client ? 'text-green-600' : ''}`} />
                    <span className="font-light">
                      {client ? 'Личный кабинет' : 'Войти в аккаунт'}
                    </span>
                  </button>
                  <Button
                    className="w-full bg-black text-white hover:bg-gray-800 transition-all duration-300 font-light px-6 py-2 text-sm"
                    style={{ borderRadius: '3px' }}
                    onClick={() => {
                      setShowBookingModal(true);
                      setMobileMenuOpen(false);
                    }}
                  >
                    Записаться на консультацию
                  </Button>
                </motion.div>

            </motion.div>
          </>
        )}
      </AnimatePresence>
      
      {/* Booking Modal */}
      {showBookingModal && (
        <BookingModal
          isOpen={showBookingModal}
          onClose={() => setShowBookingModal(false)}
          showServiceSelect={true}
        />
      )}
      
      {/* Client Auth Modal */}
      {showClientAuthModal && (
        <ClientAuthModal
          isOpen={showClientAuthModal}
          onClose={() => setShowClientAuthModal(false)}
          onLogin={handleClientLogin}
        />
      )}
    </>
  );
};