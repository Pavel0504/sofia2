"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { ArrowLeft, LogOut, ChevronLeft, ChevronRight } from 'lucide-react';
import { ClientWebinarsTab } from '@/components/client/ClientWebinarsTab';
import { ClientSettingsTab } from '@/components/client/ClientSettingsTab';
import { ClientSupportTab } from '@/components/client/ClientSupportTab';
import { ClientLoginForm } from '@/components/client/ClientLoginForm';
import { LogoutModal } from '@/components/client/LogoutModal';
import { ThemeProvider } from '@/components/ThemeProvider';
import Link from 'next/link';

interface Client {
  id: string;
  login: string;
  name: string;
  contact: string;
}

export default function ClientPage() {
  const [client, setClient] = useState<Client | null>(null);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [currentTab, setCurrentTab] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  const tabs = [
    { value: 'webinars', label: 'Вебинары' },
    { value: 'settings', label: 'Настройки' },
    { value: 'support', label: 'Обратиться с вопросом' }
  ];

  useEffect(() => {
    const savedClient = localStorage.getItem('client');
    if (savedClient) {
      setClient(JSON.parse(savedClient));
    }

    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleLogin = (clientData: Client) => {
    setClient(clientData);
    localStorage.setItem('client', JSON.stringify(clientData));
  };

  const handleLogout = () => {
    setClient(null);
    localStorage.removeItem('client');
    setShowLogoutModal(false);
  };

  if (!client) {
    return (
      <ThemeProvider>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
          <ClientLoginForm onLogin={handleLogin} />
        </div>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="container mx-auto px-6 py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex items-center justify-between mb-8">
              <h1 className="text-3xl font-light text-gray-900 dark:text-white">
                Личный кабинет
              </h1>
              <Button
                variant="outline"
                onClick={() => setShowLogoutModal(true)}
                className="font-light text-red-600 hover:text-red-700"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Выйти
              </Button>
            </div>

            <div className="mb-6">
              <p className="text-gray-600 dark:text-gray-400">
                Добро пожаловать, <span className="font-medium">{client.name}</span>!
              </p>
            </div>

            <div className="flex items-center justify-between mb-8 md:hidden">
              <div className="flex items-center space-x-4">
                <Link href="/">
                  <Button variant="outline" className="font-light">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    На главную
                  </Button>
                </Link>
              </div>
            </div>

            <div className="hidden md:flex items-center justify-between mb-8">
              <div className="flex items-center space-x-4">
                <Link href="/">
                  <Button variant="outline" className="font-light">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    На главную
                  </Button>
                </Link>
              </div>
            </div>

            <Tabs defaultValue="webinars" className="space-y-6">
              {/* Desktop Tabs */}
              <div className="hidden md:block">
                <TabsList className="grid w-full grid-cols-3 bg-white dark:bg-gray-800">
                  <TabsTrigger value="webinars" className="font-light">Вебинары</TabsTrigger>
                  <TabsTrigger value="settings" className="font-light">Настройки</TabsTrigger>
                  <TabsTrigger value="support" className="font-light">Обратиться с вопросом</TabsTrigger>
                </TabsList>
              </div>

              {/* Mobile Tab Slider */}
              <div className="md:hidden">
                <div className="flex items-center justify-between mb-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentTab(Math.max(0, currentTab - 1))}
                    disabled={currentTab === 0}
                    className="font-light"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  
                  <div className="flex-1 text-center">
                    <h2 className="text-lg font-medium text-gray-900 dark:text-white">
                      {tabs[currentTab].label}
                    </h2>
                  </div>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentTab(Math.min(tabs.length - 1, currentTab + 1))}
                    disabled={currentTab === tabs.length - 1}
                    className="font-light"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
                
                {/* Dots indicator */}
                <div className="flex justify-center mb-6 space-x-2">
                  {tabs.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentTab(index)}
                      className={`w-2 h-2 rounded-full transition-all duration-300 ${
                        index === currentTab 
                          ? 'bg-black dark:bg-white' 
                          : 'bg-gray-300 dark:bg-gray-600'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <TabsContent value="webinars" className={isMobile && currentTab !== 0 ? 'hidden' : ''}>
                <ClientWebinarsTab clientId={client.id} />
              </TabsContent>

              <TabsContent value="settings" className={isMobile && currentTab !== 1 ? 'hidden' : ''}>
                <ClientSettingsTab client={client} onUpdate={setClient} />
              </TabsContent>

              <TabsContent value="support" className={isMobile && currentTab !== 2 ? 'hidden' : ''}>
                <ClientSupportTab client={client} />
              </TabsContent>

              {/* Mobile Content */}
              {isMobile && (
                <div>
                  {currentTab === 0 && <ClientWebinarsTab clientId={client.id} />}
                  {currentTab === 1 && <ClientSettingsTab client={client} onUpdate={setClient} />}
                  {currentTab === 2 && <ClientSupportTab client={client} />}
                </div>
              )}
            </Tabs>
          </motion.div>
        </div>
      </div>

      {showLogoutModal && (
        <LogoutModal
          onConfirm={handleLogout}
          onCancel={() => setShowLogoutModal(false)}
        />
      )}
    </ThemeProvider>
  );
}