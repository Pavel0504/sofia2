"use client";

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Header } from '@/components/Header';
import { ThemeProvider } from '@/components/ThemeProvider';
import { Button } from '@/components/ui/button';
import { CircleCheck as CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function PaymentSuccess() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('order_id');
  const [client, setClient] = useState<any>(null);

  useEffect(() => {
    const savedClient = localStorage.getItem('client');
    if (savedClient) {
      setClient(JSON.parse(savedClient));
    }
  }, []);

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-white dark:bg-black">
        <Header hideNavigation={true} />

        <div className="container mx-auto px-4 pt-32 pb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl mx-auto text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="mb-8"
            >
              <CheckCircle className="w-24 h-24 text-green-500 mx-auto" />
            </motion.div>

            <h1 className="text-4xl md:text-5xl font-light mb-6 text-black dark:text-white">
              Оплата успешна!
            </h1>

            <p className="text-xl text-gray-600 dark:text-gray-400 mb-8">
              Спасибо за покупку! Вебинар появится в вашем личном кабинете в течение нескольких минут.
            </p>

            {orderId && (
              <p className="text-sm text-gray-500 dark:text-gray-500 mb-8">
                Номер заказа: {orderId}
              </p>
            )}

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {client ? (
                <Button
                  onClick={() => window.location.href = '/client'}
                  className="bg-black dark:bg-white text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200 font-light px-8 py-3"
                >
                  Перейти в личный кабинет
                </Button>
              ) : (
                <Button
                  onClick={() => window.location.href = '/client'}
                  className="bg-black dark:bg-white text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200 font-light px-8 py-3"
                >
                  Войти в аккаунт
                </Button>
              )}

              <Button
                onClick={() => window.location.href = '/'}
                variant="outline"
                className="font-light px-8 py-3"
              >
                Вернуться на главную
              </Button>
            </div>

            <div className="mt-12 p-6 bg-gray-50 dark:bg-gray-900 rounded-lg">
              <h3 className="font-medium text-lg mb-4">Что делать дальше?</h3>
              <ul className="text-left space-y-3 text-gray-600 dark:text-gray-400">
                <li className="flex items-start">
                  <span className="mr-2">1.</span>
                  <span>Войдите в личный кабинет, используя ваш логин и пароль</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">2.</span>
                  <span>Перейдите в раздел "Мои вебинары"</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">3.</span>
                  <span>Начните просмотр купленного вебинара</span>
                </li>
              </ul>
            </div>
          </motion.div>
        </div>
      </div>
    </ThemeProvider>
  );
}
