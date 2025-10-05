"use client";

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { motion } from 'framer-motion';
import Link from 'next/link';

interface ClientAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (client: any) => void;
}

export const ClientAuthModal: React.FC<ClientAuthModalProps> = ({ isOpen, onClose, onLogin }) => {
  const [loginData, setLoginData] = useState({ login: '', password: '' });
  const [registerData, setRegisterData] = useState({ 
    name: '', 
    contact: '', 
    login: '', 
    password: '' 
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [contactMethod, setContactMethod] = useState<'phone' | 'telegram'>('phone');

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
      setRegisterData(prev => ({ ...prev, contact: formatPhone(value) }));
    } else {
      setRegisterData(prev => ({ ...prev, contact: value.startsWith('@') ? value : `@${value.replace('@', '')}` }));
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/client-auth', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(loginData),
      });

      const data = await response.json();

      if (response.ok) {
        onLogin(data.client);
      } else {
        setError(data.error || 'Ошибка входа');
      }
    } catch (err) {
      setError('Ошибка подключения к серверу');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/clients', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(registerData),
      });

      const data = await response.json();

      if (response.ok) {
        onLogin(data);
      } else {
        setError(data.error || 'Ошибка регистрации');
      }
    } catch (err) {
      setError('Ошибка подключения к серверу');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-light">Вход в аккаунт</DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="login" className="space-y-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login" className="font-light">Вход</TabsTrigger>
            <TabsTrigger value="register" className="font-light">Регистрация</TabsTrigger>
          </TabsList>

          <TabsContent value="login">
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Input
                  type="text"
                  placeholder="Логин"
                  value={loginData.login}
                  onChange={(e) => setLoginData(prev => ({ ...prev, login: e.target.value }))}
                  className="font-light"
                  required
                />
              </div>
              <div>
                <Input
                  type="password"
                  placeholder="Пароль"
                  value={loginData.password}
                  onChange={(e) => setLoginData(prev => ({ ...prev, password: e.target.value }))}
                  className="font-light"
                  required
                />
              </div>
              {error && (
                <p className="text-red-500 text-sm font-light">{error}</p>
              )}
              <Button
                type="submit"
                className="w-full font-light"
                disabled={loading}
              >
                {loading ? 'Вход...' : 'Войти'}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="register">
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <Input
                  type="text"
                  placeholder="Ваше имя"
                  value={registerData.name}
                  onChange={(e) => setRegisterData(prev => ({ ...prev, name: e.target.value }))}
                  className="font-light"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Контакт *</label>
                <div className="flex space-x-2 mb-2">
                  <motion.button
                    type="button"
                    onClick={() => {
                      setContactMethod('phone');
                      setRegisterData(prev => ({ ...prev, contact: '' }));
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
                      setRegisterData(prev => ({ ...prev, contact: '@' }));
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
                  value={registerData.contact}
                  onChange={(e) => handleContactChange(e.target.value)}
                  placeholder={contactMethod === 'phone' ? '+7 (999) 123-45-67' : '@username'}
                  className="font-light"
                  required
                />
              </div>
              <div>
                <Input
                  type="text"
                  placeholder="Придумайте логин"
                  value={registerData.login}
                  onChange={(e) => setRegisterData(prev => ({ ...prev, login: e.target.value }))}
                  className="font-light"
                  required
                />
              </div>
              <div>
                <Input
                  type="password"
                  placeholder="Придумайте пароль"
                  value={registerData.password}
                  onChange={(e) => setRegisterData(prev => ({ ...prev, password: e.target.value }))}
                  className="font-light"
                  required
                />
              </div>
              {error && (
                <p className="text-red-500 text-sm font-light">{error}</p>
              )}
              <Button
                type="submit"
                className="w-full font-light"
                disabled={loading}
              >
                {loading ? 'Регистрация...' : 'Зарегистрироваться'}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};