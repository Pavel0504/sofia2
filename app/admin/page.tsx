"use client";

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { WebinarsTab } from '@/components/admin/WebinarsTab';
import { CalendarTab } from '@/components/admin/CalendarTab';
import { SettingsTab } from '@/components/admin/SettingsTab';
import { PricesTab } from '@/components/admin/PricesTab';
import { UsersTab } from '@/components/admin/UsersTab';
import { LoginForm } from '@/components/admin/LoginForm';
import { ThemeProvider } from '@/components/ThemeProvider';

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  if (!isAuthenticated) {
    return (
      <ThemeProvider>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
          <LoginForm onLogin={() => setIsAuthenticated(true)} />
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
                Панель администратора
              </h1>
              <button
                onClick={() => setIsAuthenticated(false)}
                className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
              >
                Выйти
              </button>
            </div>

            <Tabs defaultValue="webinars" className="space-y-6">
              <TabsList className="grid w-full grid-cols-5 bg-white dark:bg-gray-800">
                <TabsTrigger value="webinars" className="font-light">Вебинары</TabsTrigger>
                <TabsTrigger value="calendar" className="font-light">Календарь</TabsTrigger>
                <TabsTrigger value="users" className="font-light">Пользователи</TabsTrigger>
                <TabsTrigger value="settings" className="font-light">Настройки</TabsTrigger>
                <TabsTrigger value="prices" className="font-light">Цены</TabsTrigger>
              </TabsList>

              <TabsContent value="webinars">
                <WebinarsTab />
              </TabsContent>

              <TabsContent value="calendar">
                <CalendarTab />
              </TabsContent>

              <TabsContent value="users">
                <UsersTab />
              </TabsContent>

              <TabsContent value="settings">
                <SettingsTab />
              </TabsContent>

              <TabsContent value="prices">
                <PricesTab />
              </TabsContent>
            </Tabs>
          </motion.div>
        </div>
      </div>
    </ThemeProvider>
  );
}