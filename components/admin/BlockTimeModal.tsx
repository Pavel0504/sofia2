"use client";

import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

interface BlockTimeModalProps {
  date: string;
  time: string;
  onClose: () => void;
  onBlock: () => void;
}

export const BlockTimeModal: React.FC<BlockTimeModalProps> = ({ date, time, onClose, onBlock }) => {
  const handleBlock = async () => {
    try {
      await fetch('/api/blocked-times', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          date,
          time
        }),
      });
      
      onBlock();
      onClose();
    } catch (error) {
      console.error('Error blocking time:', error);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-light">Заблокировать время</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-gray-600 dark:text-gray-400">
            Вы хотите заблокировать время {time} на {format(new Date(date), 'd MMMM yyyy', { locale: ru })}?
          </p>
          <p className="text-sm text-gray-500">
            Это время станет недоступным для бронирования клиентами.
          </p>

          <div className="flex justify-end space-x-2 pt-4">
            <Button
              variant="outline"
              onClick={onClose}
              className="font-light"
            >
              Отменить
            </Button>
            <Button
              onClick={handleBlock}
              className="font-light"
            >
              Заблокировать
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};