"use client";

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  serviceName: string;
}

export const ContactModal: React.FC<ContactModalProps> = ({ isOpen, onClose, serviceName }) => {
  const [name, setName] = useState('');
  const [contactMethod, setContactMethod] = useState<'phone' | 'telegram'>('phone');
  const [contactValue, setContactValue] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Simulate form submission
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      alert('Ваше сообщение отправлено! Мы свяжемся с вами в ближайшее время.');
      onClose();
      
      // Reset form
      setName('');
      setContactValue('');
      setMessage('');
    } catch (error) {
      alert('Ошибка при отправке сообщения');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-light">Связаться с нами</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Ваше имя *</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Введите ваше имя"
              className="font-light"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Контакт *</label>
            <div className="flex space-x-2 mb-2">
              <Button
                type="button"
                variant={contactMethod === 'phone' ? 'default' : 'outline'}
                onClick={() => {
                  setContactMethod('phone');
                  setContactValue('');
                }}
                className="font-light"
              >
                Телефон
              </Button>
              <Button
                type="button"
                variant={contactMethod === 'telegram' ? 'default' : 'outline'}
                onClick={() => {
                  setContactMethod('telegram');
                  setContactValue('@');
                }}
                className="font-light"
              >
                Telegram
              </Button>
            </div>
            <Input
              value={contactValue}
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
              placeholder={`Интересует услуга: ${serviceName}`}
              className="min-h-24 font-light"
            />
          </div>

          <div className="flex justify-end space-x-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="font-light"
            >
              Отменить
            </Button>
            <Button
              type="submit"
              disabled={loading || !name.trim() || !contactValue.trim()}
              className="font-light"
            >
              {loading ? 'Отправка...' : 'Отправить'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};