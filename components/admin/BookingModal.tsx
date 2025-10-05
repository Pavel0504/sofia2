"use client";

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DeleteConfirmModal } from './DeleteConfirmModal';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

interface Booking {
  id: string;
  service_type: 'individual' | 'couple' | 'supervision';
  client_name: string;
  client_contact: string;
  booking_date: string;
  booking_time: string;
  status: string;
  payment_status?: string;
}

interface BookingModalProps {
  booking: Booking;
  onClose: () => void;
  onUpdate: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({ booking, onClose, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editDate, setEditDate] = useState(booking.booking_date);
  const [editTime, setEditTime] = useState(booking.booking_time);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const serviceNames = {
    individual: 'Индивидуальная консультация',
    couple: 'Парная консультация',
    supervision: 'Супервизия'
  };

  const handleUpdate = async () => {
    setLoading(true);
    try {
      await fetch('/api/bookings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: booking.id,
          booking_date: editDate,
          booking_time: editTime
        }),
      });
      onUpdate();
      onClose();
    } catch (error) {
      console.error('Error updating booking:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await fetch(`/api/bookings?id=${booking.id}`, {
        method: 'DELETE',
      });
      onUpdate();
      onClose();
    } catch (error) {
      console.error('Error deleting booking:', error);
    }
  };

  return (
    <>
      <Dialog open={true} onOpenChange={onClose}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-light">Информация о бронировании</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Услуга</label>
              <p className="text-gray-900 dark:text-white">{serviceNames[booking.service_type]}</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Клиент</label>
              <p className="text-gray-900 dark:text-white">{booking.client_name}</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Контакт</label>
              <p className="text-gray-900 dark:text-white">{booking.client_contact}</p>
            </div>
            
            {isEditing ? (
              <>
                <div>
                  <label className="block text-sm font-medium mb-1">Дата</label>
                  <Input
                    type="date"
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    className="font-light"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Время</label>
                  <Input
                    type="time"
                    value={editTime}
                    onChange={(e) => setEditTime(e.target.value)}
                    className="font-light"
                  />
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="block text-sm font-medium mb-1">Дата</label>
                  <p className="text-gray-900 dark:text-white">
                    {format(new Date(booking.booking_date), 'd MMMM yyyy', { locale: ru })}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Время</label>
                  <p className="text-gray-900 dark:text-white">{booking.booking_time}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Статус оплаты</label>
                  <p className={`font-medium ${
                    booking.payment_status === 'paid' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {booking.payment_status === 'paid' ? 'Оплачено' : 'Не оплачено'}
                  </p>
                </div>
              </>
            )}
            
            <div className="flex justify-end space-x-2 pt-4">
              {isEditing ? (
                <>
                  <Button
                    variant="outline"
                    onClick={() => setIsEditing(false)}
                    className="font-light"
                  >
                    Отменить
                  </Button>
                  <Button
                    onClick={handleUpdate}
                    disabled={loading}
                    className="font-light"
                  >
                    {loading ? 'Сохранение...' : 'Сохранить'}
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="outline"
                    onClick={() => setIsEditing(true)}
                    className="font-light"
                  >
                    Изменить
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setShowDeleteModal(true)}
                    className="font-light text-red-600 hover:text-red-700"
                  >
                    Удалить
                  </Button>
                </>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
      
      {showDeleteModal && (
        <DeleteConfirmModal
          title="Удалить бронирование"
          message="Вы уверены, что хотите удалить это бронирование?"
          onConfirm={handleDelete}
          onCancel={() => setShowDeleteModal(false)}
        />
      )}
    </>
  );
};