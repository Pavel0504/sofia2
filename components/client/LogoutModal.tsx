"use client";

import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface LogoutModalProps {
  onConfirm: () => void;
  onCancel: () => void;
}

export const LogoutModal: React.FC<LogoutModalProps> = ({ onConfirm, onCancel }) => {
  return (
    <Dialog open={true} onOpenChange={onCancel}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-light">Выйти из аккаунта</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-gray-600 dark:text-gray-400">
            Вы уверены, что хотите выйти из аккаунта?
          </p>

          <div className="flex justify-end space-x-2 pt-4">
            <Button
              variant="outline"
              onClick={onCancel}
              className="font-light"
            >
              Отменить
            </Button>
            <Button
              onClick={onConfirm}
              className="font-light bg-red-600 hover:bg-red-700 text-white"
            >
              Выйти
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};