"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export const SettingsTab: React.FC = () => {
  const [settings, setSettings] = useState({
    admin_login: '',
    admin_password: '',
    work_hours_start: '',
    work_hours_end: '',
    telegram_bot_token: '',
    telegram_chat_id: '',
    instagram: '',
    telegram: '',
    email: '',
    phone: '',
    weekend_days: '0,6'
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const response = await fetch('/api/settings');
      const data = await response.json();

      if (Array.isArray(data)) {
        const settingsObj = data.reduce((acc: any, item: any) => {
          acc[item.key] = item.value;
          return acc;
        }, {} as any);
        
        setSettings(prev => ({ ...prev, ...settingsObj }));
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await fetch('/api/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(settings),
      });

      alert('Настройки сохранены');
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Ошибка при сохранении настроек');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (key: string, value: string) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  if (loading) {
    return <div className="text-center py-8">Загрузка...</div>;
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-light text-gray-900 dark:text-white">Настройки</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="font-light">Администратор</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Логин</label>
              <Input
                value={settings.admin_login}
                onChange={(e) => handleChange('admin_login', e.target.value)}
                className="font-light"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Пароль</label>
              <Input
                type="password"
                value={settings.admin_password}
                onChange={(e) => handleChange('admin_password', e.target.value)}
                className="font-light"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-light">Рабочие часы</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Начало работы</label>
              <Input
                type="time"
                value={settings.work_hours_start}
                onChange={(e) => handleChange('work_hours_start', e.target.value)}
                className="font-light"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Конец работы</label>
              <Input
                type="time"
                value={settings.work_hours_end}
                onChange={(e) => handleChange('work_hours_end', e.target.value)}
                className="font-light"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Выходные дни</label>
              <div className="space-y-2">
                {[
                  { value: '0', label: 'Воскресенье' },
                  { value: '1', label: 'Понедельник' },
                  { value: '2', label: 'Вторник' },
                  { value: '3', label: 'Среда' },
                  { value: '4', label: 'Четверг' },
                  { value: '5', label: 'Пятница' },
                  { value: '6', label: 'Суббота' }
                ].map((day) => (
                  <label key={day.value} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={settings.weekend_days.split(',').includes(day.value)}
                      onChange={(e) => {
                        const currentDays = settings.weekend_days.split(',').filter(d => d);
                        if (e.target.checked) {
                          handleChange('weekend_days', [...currentDays, day.value].join(','));
                        } else {
                          handleChange('weekend_days', currentDays.filter(d => d !== day.value).join(','));
                        }
                      }}
                      className="rounded"
                    />
                    <span className="text-sm">{day.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-light">Telegram Bot</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Токен бота</label>
              <Input
                value={settings.telegram_bot_token}
                onChange={(e) => handleChange('telegram_bot_token', e.target.value)}
                placeholder="123456789:ABCdefGHIjklMNOpqrsTUVwxyz"
                className="font-light"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">ID чата</label>
              <Input
                value={settings.telegram_chat_id}
                onChange={(e) => handleChange('telegram_chat_id', e.target.value)}
                placeholder="-1001234567890"
                className="font-light"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-light">Контакты</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Instagram</label>
              <Input
                value={settings.instagram}
                onChange={(e) => handleChange('instagram', e.target.value)}
                className="font-light"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Telegram</label>
              <Input
                value={settings.telegram}
                onChange={(e) => handleChange('telegram', e.target.value)}
                className="font-light"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <Input
                type="email"
                value={settings.email}
                onChange={(e) => handleChange('email', e.target.value)}
                className="font-light"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Телефон</label>
              <Input
                value={settings.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                className="font-light"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end">
        <Button
          onClick={handleSave}
          disabled={saving}
          className="font-light"
        >
          {saving ? 'Сохранение...' : 'Сохранить настройки'}
        </Button>
      </div>
    </div>
  );
};