"use client";

import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { motion } from 'framer-motion';
import { SuccessModal } from './SuccessModal';

interface Webinar {
  id: string;
  title: string;
  description: string;
  price: number;
  access_months: number;
}

interface WebinarPurchaseModalProps {
  webinar: Webinar;
  onClose: () => void;
}

export const WebinarPurchaseModal: React.FC<WebinarPurchaseModalProps> = ({ webinar, onClose }) => {
  const [step, setStep] = useState(1);
  const [hasAccount, setHasAccount] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentClient, setCurrentClient] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    contact: '',
    login: '',
    password: ''
  });
  const [contactMethod, setContactMethod] = useState<'phone' | 'telegram'>('phone');
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [createdClient, setCreatedClient] = useState<any>(null);

  useEffect(() => {
    const savedClient = localStorage.getItem('client');
    if (savedClient) {
      const client = JSON.parse(savedClient);
      setCurrentClient(client);
      setIsLoggedIn(true);
      setStep(3); // Skip to confirmation
    }
  }, []);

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
      setFormData(prev => ({ ...prev, contact: formatPhone(value) }));
    } else {
      setFormData(prev => ({ ...prev, contact: value.startsWith('@') ? value : `@${value.replace('@', '')}` }));
    }
  };

  const handleNext = () => {
    if (hasAccount && step === 1) {
      setStep(3); // Skip to confirmation for existing accounts
    } else if (step < 3) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handlePurchase = async () => {
    setLoading(true);

    try {
      let clientLogin;
      let clientPhone = '';
      let clientEmail = '';

      if (isLoggedIn && currentClient) {
        clientLogin = currentClient.login;
        clientPhone = currentClient.contact || '';
      } else if (hasAccount) {
        clientLogin = formData.login;
      } else {
        clientLogin = formData.login;
        clientPhone = contactMethod === 'phone' ? formData.contact : '';
      }

      const orderId = `webinar-${webinar.id}-${clientLogin}-${Date.now()}`;

      const paymentResponse = await fetch('/api/prodamus/create-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          order_id: orderId,
          customer_phone: clientPhone,
          customer_email: clientEmail,
          customer_extra: `Вебинар: ${webinar.title}, Клиент: ${formData.name || clientLogin}`,
          products: [
            {
              name: webinar.title,
              price: webinar.price,
              quantity: 1,
              sku: webinar.id,
            },
          ],
        }),
      });

      if (!paymentResponse.ok) {
        throw new Error('Ошибка создания платежа');
      }

      const { paymentLink } = await paymentResponse.json();

      if (!hasAccount && !isLoggedIn) {
        const clientResponse = await fetch('/api/clients', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            login: formData.login,
            password: formData.password,
            name: formData.name,
            contact: formData.contact
          }),
        });

        if (clientResponse.ok) {
          const client = await clientResponse.json();
          setCreatedClient(client);
        }
      }

      window.location.href = paymentLink;
    } catch (error) {
      console.error('Purchase error:', error);
      alert('Ошибка при покупке вебинара');
      setLoading(false);
    }
  };

  const sendTelegramNotification = async () => {
    try {
      const settingsResponse = await fetch('/api/settings');
      const settingsData = await settingsResponse.json();
      
      if (!Array.isArray(settingsData)) return;
      
      const botToken = settingsData.find((s: any) => s.key === 'telegram_bot_token')?.value;
      const chatId = settingsData.find((s: any) => s.key === 'telegram_chat_id')?.value;
      
      if (!botToken || !chatId) return;

      const clientName = formData.name || `Пользователь ${formData.login}`;
      const clientContact = formData.contact || 'Не указан';
      const message = `🎓 Новая покупка вебинара!\n\n👤 ${clientName}\n📚 ${webinar.title}\n💰 ${webinar.price.toLocaleString()} ₽\n📞 ${clientContact}`;
      
      await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chat_id: chatId,
          text: message
        }),
      });
    } catch (error) {
      console.error('Telegram notification error:', error);
    }
  };

  const handleGoToAccount = () => {
    if (createdClient) {
      localStorage.setItem('client', JSON.stringify(createdClient));
      window.location.href = '/client';
    }
  };

  if (showSuccess) {
    return (
      <SuccessModal
        isOpen={showSuccess}
        onClose={() => {
          setShowSuccess(false);
          onClose();
        }}
        bookingData={{
          service_type: 'individual',
          service_name: `Вебинар "${webinar.title}"`,
          booking_date: new Date().toISOString().split('T')[0],
          booking_time: new Date().toTimeString().split(' ')[0],
          client_name: formData.name,
          payment_status: 'paid'
        }}
        showAccountButton={true}
        onGoToAccount={handleGoToAccount}
      />
    );
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-light">Покупка вебинара</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {step === 1 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-4"
            >
              <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                <h3 className="font-medium text-lg mb-2">{webinar.title}</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">{webinar.description}</p>
                <p className="text-xl font-medium">{webinar.price.toLocaleString()} ₽</p>
                <p className="text-sm text-gray-500">Доступ: {webinar.access_months} месяцев</p>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="hasAccount"
                  checked={hasAccount}
                  onChange={(e) => setHasAccount(e.target.checked)}
                  className="rounded"
                />
                <label htmlFor="hasAccount" className="text-sm font-light">
                  У меня уже есть аккаунт
                </label>
              </div>

              {hasAccount ? (
                <div>
                  <label className="block text-sm font-medium mb-2">Логин *</label>
                  <Input
                    value={formData.login}
                    onChange={(e) => setFormData(prev => ({ ...prev, login: e.target.value }))}
                    placeholder="Введите ваш логин"
                    className="font-light"
                  />
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-sm font-medium mb-2">Ваше имя *</label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Введите ваше имя"
                      className="font-light"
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
                          setFormData(prev => ({ ...prev, contact: '' }));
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
                          setFormData(prev => ({ ...prev, contact: '@' }));
                        }}
                        className="font-light"
                      >
                        Telegram
                      </Button>
                    </div>
                    <Input
                      value={formData.contact}
                      onChange={(e) => handleContactChange(e.target.value)}
                      placeholder={contactMethod === 'phone' ? '+7 (999) 123-45-67' : '@username'}
                      className="font-light"
                    />
                  </div>
                </>
              )}

              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={onClose} className="font-light">
                  Отменить
                </Button>
                <Button 
                  onClick={handleNext}
                  disabled={hasAccount ? !formData.login : (!formData.name || !formData.contact)}
                  className="font-light"
                >
                  Далее
                </Button>
              </div>
            </motion.div>
          )}

          {step === 2 && !hasAccount && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium mb-2">Придумайте логин *</label>
                <Input
                  value={formData.login}
                  onChange={(e) => setFormData(prev => ({ ...prev, login: e.target.value }))}
                  placeholder="Логин для входа в аккаунт"
                  className="font-light"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Придумайте пароль *</label>
                <Input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                  placeholder="Пароль для входа в аккаунт"
                  className="font-light"
                />
              </div>

              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={handleBack} className="font-light">
                  Назад
                </Button>
                <Button 
                  onClick={handleNext}
                  disabled={!formData.login || !formData.password}
                  className="font-light"
                >
                  Далее
                </Button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-4"
            >
              <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                <h3 className="font-medium mb-4">Подтверждение покупки</h3>
                <div className="space-y-2 text-sm">
                  <p><strong>Вебинар:</strong> {webinar.title}</p>
                  <p><strong>Стоимость:</strong> {webinar.price.toLocaleString()} ₽</p>
                  {!isLoggedIn && (
                    <>
                      <p><strong>Имя:</strong> {hasAccount ? 'Существующий аккаунт' : formData.name}</p>
                      <p><strong>Контакт:</strong> {hasAccount ? 'Из аккаунта' : formData.contact}</p>
                      <p><strong>Логин:</strong> {formData.login}</p>
                    </>
                  )}
                  {isLoggedIn && (
                    <p><strong>Аккаунт:</strong> {currentClient.name} ({currentClient.login})</p>
                  )}
                  <p><strong>Доступ:</strong> {webinar.access_months} месяцев</p>
                </div>
              </div>

              <div className="flex justify-end space-x-2">
                {!isLoggedIn && (
                  <Button variant="outline" onClick={handleBack} className="font-light">
                    Назад
                  </Button>
                )}
                <Button 
                  onClick={handlePurchase}
                  disabled={loading}
                  className="font-light bg-green-600 hover:bg-green-700 text-white"
                >
                  {loading ? 'Оплата...' : 'Оплатить'}
                </Button>
              </div>
            </motion.div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};