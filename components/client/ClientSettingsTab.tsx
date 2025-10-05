"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface Client {
  id: string;
  login: string;
  name: string;
  contact: string;
}

interface ClientSettingsTabProps {
  client: Client;
  onUpdate: (client: Client) => void;
}

export const ClientSettingsTab: React.FC<ClientSettingsTabProps> = ({ client, onUpdate }) => {
  const [newLogin, setNewLogin] = useState(client.login);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSave = async () => {
    if (newPassword && newPassword !== confirmPassword) {
      setMessage('Пароли не совпадают');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const updateData: any = { id: client.id, login: newLogin };
      if (newPassword) {
        updateData.password = newPassword;
      }

      const response = await fetch('/api/clients', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });

      if (response.ok) {
        const updatedClient = { ...client, login: newLogin };
        onUpdate(updatedClient);
        localStorage.setItem('client', JSON.stringify(updatedClient));
        setMessage('Настройки сохранены');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setMessage('Ошибка при сохранении');
      }
    } catch (error) {
      setMessage('Ошибка подключения к серверу');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-light text-gray-900 dark:text-white">Настройки аккаунта</h2>
      
      <Card>
        <CardHeader>
          <CardTitle className="font-light">Изменить данные</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Логин</label>
            <Input
              value={newLogin}
              onChange={(e) => setNewLogin(e.target.value)}
              className="font-light"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Новый пароль</label>
            <Input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Оставьте пустым, если не хотите менять"
              className="font-light"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Подтвердите пароль</label>
            <Input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Повторите новый пароль"
              className="font-light"
            />
          </div>

          {message && (
            <p className={`text-sm ${message.includes('Ошибка') ? 'text-red-500' : 'text-green-500'}`}>
              {message}
            </p>
          )}

          <Button
            onClick={handleSave}
            disabled={loading}
            className="font-light"
          >
            {loading ? 'Сохранение...' : 'Сохранить'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};