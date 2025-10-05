"use client";

import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

interface BlockDayModalProps {
  date: string;
  onClose: () => void;
  onBlock: () => void;
}

export const BlockDayModal: React.FC<BlockDayModalProps> = ({ date, onClose, onBlock }) => {
  const handleBlockDay = async () => {
    try {
      // Get work hours to block all time slots
      const settingsResponse = await fetch('/api/settings');
      const settingsData = await settingsResponse.json();
      
      const startTime = Array.isArray(settingsData) ? settingsData.find((s: any) => s.key === 'work_hours_start')?.value || '09:00' : '09:00';
      const endTime = Array.isArray(settingsData) ? settingsData.find((s: any) => s.key === 'work_hours_end')?.value || '18:00' : '18:00';
      
      const [startHour] = startTime.split(':').map(Number);
      const [endHour] = endTime.split(':').map(Number);
      
      // Block all time slots for the day
      const blockPromises = [];
      for (let hour = startHour; hour < endHour; hour++) {
        const timeStr = `${hour.toString().padStart(2, '0')}:00`;
        blockPromises.push(
          fetch('/api/blocked-times', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              date,
              time: timeStr
            }),
          })
        );
      }
      
      await Promise.all(blockPromises);
      
      onBlock();
      onClose();
    } catch (error) {
      console.error('Error blocking day:', error);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-light">Заблокировать день</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-gray-600 dark:text-gray-400">
            Вы хотите заблокировать весь день {format(new Date(date), 'd MMMM yyyy', { locale: ru })}?
          </p>
          <p className="text-sm text-gray-500">
            Все временные слоты этого дня станут недоступными для бронирования клиентами.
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
              onClick={handleBlockDay}
              className="font-light"
            >
              Заблокировать день
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};