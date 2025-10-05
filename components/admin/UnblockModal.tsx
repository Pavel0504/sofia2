"use client";

import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

interface UnblockModalProps {
  item: { id: string; date: string; time?: string };
  onClose: () => void;
  onUnblock: () => void;
}

export const UnblockModal: React.FC<UnblockModalProps> = ({ item, onClose, onUnblock }) => {
  const handleUnblock = async () => {
    try {
      if (item.time) {
        // Unblock specific time
        await fetch(`/api/blocked-times?id=${item.id}`, {
          method: 'DELETE',
        });
      } else {
        // Unblock entire day
        await fetch(`/api/blocked-times?date=${item.date}`, {
          method: 'DELETE',
        });
      }
      
      onUnblock();
      onClose();
    } catch (error) {
      console.error('Error unblocking:', error);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-light">Разблокировать время</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-gray-600 dark:text-gray-400">
            {item.time ? (
              <>
                Вы хотите разблокировать время {item.time} на {format(new Date(item.date), 'd MMMM yyyy', { locale: ru })}?
              </>
            ) : (
              <>
                Вы хотите разблокировать весь день {format(new Date(item.date), 'd MMMM yyyy', { locale: ru })}?
              </>
            )}
          </p>
          <p className="text-sm text-gray-500">
            Это время снова станет доступным для бронирования клиентами.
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
              onClick={handleUnblock}
              className="font-light"
            >
              Разблокировать
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};