"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { SuccessModal } from '@/components/SuccessModal';

interface Client {
  id: string;
  login: string;
  name: string;
  contact: string;
}

interface ClientSupportTabProps {
  client: Client;
}

export const ClientSupportTab: React.FC<ClientSupportTabProps> = ({ client }) => {
  const [name, setName] = useState(client.name);
  const [login, setLogin] = useState(client.login);
  const [contact, setContact] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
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
      setContact(formatPhone(value));
    } else {
      setContact(value.startsWith('@') ? value : `@${value.replace('@', '')}`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/client-messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          client_id: client.id,
          name,
          login,
          contact,
          message,
        }),
      });

      if (response.ok) {
        setShowSuccess(true);
        setContact('');
        setMessage('');
      }
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-light text-gray-900 dark:text-white">Обратиться с вопросом</h2>
      
      <Card>
        <CardHeader>
          <CardTitle className="font-light">Форма обратной связи</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Ваше имя</label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="font-light"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Ваш логин</label>
              <Input
                value={login}
                onChange={(e) => setLogin(e.target.value)}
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
                    setContact('');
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
                    setContact('@');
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
                value={contact}
                onChange={(e) => handleContactChange(e.target.value)}
                placeholder={contactMethod === 'phone' ? '+7 (999) 123-45-67' : '@username'}
                className="font-light"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Сообщение</label>
              <Textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Опишите ваш вопрос..."
                className="min-h-32 font-light"
                required
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="font-light"
            >
              {loading ? 'Отправка...' : 'Отправить сообщение'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {showSuccess && (
        <SuccessModal
          isOpen={showSuccess}
          onClose={() => setShowSuccess(false)}
          bookingData={{
            service_type: 'individual',
            service_name: 'Сообщение отправлено',
            booking_date: new Date().toISOString().split('T')[0],
            booking_time: new Date().toTimeString().split(' ')[0],
            client_name: name,
            payment_status: 'sent'
          }}
        />
      )}
    </div>
  );
};