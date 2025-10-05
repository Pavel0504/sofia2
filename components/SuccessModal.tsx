"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { CircleCheck as CheckCircle, Calendar, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

interface SuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookingData: {
    service_type: 'individual' | 'couple' | 'supervision';
    service_name?: string;
    booking_date: string;
    booking_time: string;
    client_name: string;
    payment_status: string;
  };
  showAccountButton?: boolean;
  onGoToAccount?: () => void;
}

export const SuccessModal: React.FC<SuccessModalProps> = ({ 
  isOpen, 
  onClose, 
  bookingData, 
  showAccountButton = false,
  onGoToAccount 
}) => {
  const serviceNames = {
    individual: 'Индивидуальная консультация',
    couple: 'Парная консультация',
    supervision: 'Супервизия'
  };

  const displayServiceName = bookingData.service_name || serviceNames[bookingData.service_type];

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0, y: 50 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.8, opacity: 0, y: 50 }}
        transition={{ 
          type: "spring", 
          stiffness: 300, 
          damping: 30 
        }}
        className="bg-white dark:bg-gray-900 p-8 max-w-md w-full mx-4 shadow-2xl relative z-[61]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-center space-y-6 py-4">
          {/* Animated checkmark */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ 
              type: "spring", 
              stiffness: 200, 
              damping: 10,
              delay: 0.2 
            }}
            className="flex justify-center"
          >
            <div className="relative">
              <motion.div
                initial={{ scale: 0, rotate: 0 }}
                animate={{ scale: 1, rotate: 360 }}
                transition={{ 
                  duration: 0.6,
                  delay: 0.3,
                  ease: "easeOut"
                }}
                className="w-20 h-20 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center"
              >
                <CheckCircle className="w-12 h-12 text-green-600 dark:text-green-400" />
              </motion.div>
              
              {/* Animated rings */}
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1.5, opacity: 0 }}
                transition={{ 
                  duration: 1.5,
                  delay: 0.5,
                  ease: "easeOut"
                }}
                className="absolute inset-0 border-2 border-green-400 rounded-full"
              />
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 2, opacity: 0 }}
                transition={{ 
                  duration: 1.5,
                  delay: 0.7,
                  ease: "easeOut"
                }}
                className="absolute inset-0 border-2 border-green-300 rounded-full"
              />
            </div>
          </motion.div>

          {/* Success message */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.5 }}
            className="space-y-2"
          >
            <h2 className="text-2xl font-light text-gray-900 dark:text-white">
              Спасибо за запись!
            </h2>
            <p className="text-gray-600 dark:text-gray-400 font-light">
              Ваше бронирование успешно создано
            </p>
          </motion.div>

          {/* Booking details */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 0.5 }}
            className="bg-gray-50 dark:bg-gray-800 p-6 rounded-lg space-y-4"
          >
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                <Calendar className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="text-left">
                <p className="text-sm text-gray-500 dark:text-gray-400">Услуга</p>
                <p className="font-medium text-gray-900 dark:text-white">
                  {displayServiceName}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center">
                <Calendar className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="text-left">
                <p className="text-sm text-gray-500 dark:text-gray-400">Дата</p>
                <p className="font-medium text-gray-900 dark:text-white">
                  {format(new Date(bookingData.booking_date), 'd MMMM yyyy', { locale: ru })}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-orange-100 dark:bg-orange-900 rounded-full flex items-center justify-center">
                <Clock className="w-4 h-4 text-orange-600 dark:text-orange-400" />
              </div>
              <div className="text-left">
                <p className="text-sm text-gray-500 dark:text-gray-400">Время</p>
                <p className="font-medium text-gray-900 dark:text-white">
                  {bookingData.booking_time}
                </p>
              </div>
            </div>

            {bookingData.payment_status === 'unpaid' && (
              <div className="bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded-lg">
                <p className="text-sm text-yellow-800 dark:text-yellow-200">
                  💡 Не забудьте произвести оплату до начала консультации
                </p>
              </div>
            )}
          </motion.div>

          {/* Contact info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 0.5 }}
            className="text-sm text-gray-600 dark:text-gray-400 space-y-2"
          >
            <p>Мы свяжемся с вами в ближайшее время для подтверждения записи.</p>
            <p>Если у вас есть вопросы, напишите нам в Telegram или Instagram.</p>
          </motion.div>

          {/* Close button */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1.4, duration: 0.3 }}
            className="space-y-2"
          >
            {showAccountButton && onGoToAccount ? (
              <>
                <Button
                  onClick={onGoToAccount}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-light"
                >
                  Перейти в аккаунт
                </Button>
                <Button
                  onClick={onClose}
                  variant="outline"
                  className="w-full font-light"
                >
                  Закрыть
                </Button>
              </>
            ) : (
              <Button
                onClick={onClose}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-light"
              >
                Отлично!
              </Button>
            )}
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
};