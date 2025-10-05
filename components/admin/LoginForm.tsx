"use client";

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

interface LoginFormProps {
  onLogin: () => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onLogin }) => {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/settings');
      const data = await response.json();

      const adminLogin = Array.isArray(data) ? data.find((item: any) => item.key === 'admin_login')?.value || 'admin' : 'admin';
      const adminPassword = Array.isArray(data) ? data.find((item: any) => item.key === 'admin_password')?.value || 'admin123' : 'admin123';

      if (login === adminLogin && password === adminPassword) {
        onLogin();
      } else {
        setError('Неверный логин или пароль');
      }
    } catch (err) {
      setError('Ошибка подключения к серверу');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="w-96 shadow-xl">
        <CardHeader>
          <div className="flex justify-between items-center mb-4">
            <div></div>
            <Link href="/">
              <Button variant="outline" size="sm" className="font-light">
                <ArrowLeft className="w-4 h-4 mr-2" />
                На главную
              </Button>
            </Link>
          </div>
          <CardTitle className="text-center font-light">Вход в админку</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <Input
                type="text"
                placeholder="Логин"
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                className="font-light"
                required
              />
            </div>
            <div>
              <Input
                type="password"
                placeholder="Пароль"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
        </CardContent>
      </Card>
    </motion.div>
  );
};