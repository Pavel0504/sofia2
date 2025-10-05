"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CreditCard as Edit, Trash2, Plus, UserPlus } from 'lucide-react';
import { DeleteConfirmModal } from './DeleteConfirmModal';

interface Client {
  id: string;
  login: string;
  name: string;
  contact: string;
  created_at: string;
  client_webinars?: Array<{
    id: string;
    webinar: {
      id: string;
      title: string;
    };
    expires_at: string;
  }>;
}

interface Webinar {
  id: string;
  title: string;
  access_months: number;
}

export const UsersTab: React.FC = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [webinars, setWebinars] = useState<Webinar[]>([]);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [deletingClient, setDeletingClient] = useState<Client | null>(null);
  const [showAddWebinarModal, setShowAddWebinarModal] = useState<Client | null>(null);
  const [selectedWebinarId, setSelectedWebinarId] = useState('');
  const [newLogin, setNewLogin] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadClients();
    loadWebinars();
  }, []);

  const loadClients = async () => {
    try {
      const response = await fetch('/api/clients');
      const data = await response.json();

      if (Array.isArray(data)) {
        setClients(data);
      }
    } catch (error) {
      console.error('Error loading clients:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadWebinars = async () => {
    try {
      const response = await fetch('/api/webinars');
      const data = await response.json();

      if (Array.isArray(data)) {
        setWebinars(data.filter(w => w.published));
      }
    } catch (error) {
      console.error('Error loading webinars:', error);
    }
  };

  const handleEditClient = (client: Client) => {
    setEditingClient(client);
    setNewLogin(client.login);
    setNewPassword('');
  };

  const handleSaveClient = async () => {
    if (!editingClient) return;

    try {
      const updateData: any = { id: editingClient.id, login: newLogin };
      if (newPassword) {
        updateData.password = newPassword;
      }

      await fetch('/api/clients', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });

      setClients(prev => prev.map(c => 
        c.id === editingClient.id 
          ? { ...c, login: newLogin }
          : c
      ));

      setEditingClient(null);
      setNewLogin('');
      setNewPassword('');
    } catch (error) {
      console.error('Error updating client:', error);
    }
  };

  const handleDeleteClient = async (client: Client) => {
    try {
      await fetch(`/api/clients?id=${client.id}`, {
        method: 'DELETE',
      });

      setClients(prev => prev.filter(c => c.id !== client.id));
      setDeletingClient(null);
    } catch (error) {
      console.error('Error deleting client:', error);
    }
  };

  const handleAddWebinar = async () => {
    if (!showAddWebinarModal || !selectedWebinarId) return;

    try {
      const webinar = webinars.find(w => w.id === selectedWebinarId);
      if (!webinar) return;

      await fetch('/api/client-webinars', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          clientId: showAddWebinarModal.id,
          webinarId: selectedWebinarId,
          accessMonths: webinar.access_months
        }),
      });

      loadClients(); // Reload to get updated data
      setShowAddWebinarModal(null);
      setSelectedWebinarId('');
    } catch (error) {
      console.error('Error adding webinar to client:', error);
    }
  };

  const handleRemoveWebinar = async (clientWebinarId: string) => {
    try {
      await fetch(`/api/client-webinars?id=${clientWebinarId}`, {
        method: 'DELETE',
      });

      loadClients(); // Reload to get updated data
    } catch (error) {
      console.error('Error removing webinar from client:', error);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Загрузка...</div>;
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-light text-gray-900 dark:text-white">Пользователи</h2>

      <div className="grid grid-cols-1 gap-6">
        {clients.map((client) => (
          <Card key={client.id} className="bg-white dark:bg-gray-800">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="font-light">{client.name}</CardTitle>
                  <p className="text-sm text-gray-500">
                    Логин: {client.login} | Контакт: {client.contact}
                  </p>
                  <p className="text-xs text-gray-400">
                    Регистрация: {new Date(client.created_at).toLocaleDateString('ru-RU')}
                  </p>
                </div>
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEditClient(client)}
                    className="font-light"
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAddWebinarModal(client)}
                    className="font-light text-blue-600 hover:text-blue-700"
                  >
                    <UserPlus className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setDeletingClient(client)}
                    className="font-light text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {client.client_webinars && client.client_webinars.length > 0 ? (
                <div>
                  <h4 className="font-medium mb-3">Купленные вебинары:</h4>
                  <div className="space-y-2">
                    {client.client_webinars.map((cw) => (
                      <div key={cw.id} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700 rounded">
                        <div>
                          <span className="font-light">{cw.webinar.title}</span>
                          <span className="text-xs text-gray-500 ml-2">
                            до {new Date(cw.expires_at).toLocaleDateString('ru-RU')}
                          </span>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRemoveWebinar(cw.id)}
                          className="font-light text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-gray-500 text-sm">Нет купленных вебинаров</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Edit Client Modal */}
      {editingClient && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-gray-800 p-6 rounded-lg max-w-md w-full"
          >
            <h3 className="text-lg font-medium mb-4">Редактировать пользователя</h3>
            <div className="space-y-4">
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
            </div>
            <div className="flex justify-end space-x-2 mt-6">
              <Button
                variant="outline"
                onClick={() => setEditingClient(null)}
                className="font-light"
              >
                Отменить
              </Button>
              <Button onClick={handleSaveClient} className="font-light">
                Сохранить
              </Button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Add Webinar Modal */}
      {showAddWebinarModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-gray-800 p-6 rounded-lg max-w-md w-full"
          >
            <h3 className="text-lg font-medium mb-4">
              Добавить вебинар для {showAddWebinarModal.name}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Выберите вебинар</label>
                <Select value={selectedWebinarId} onValueChange={setSelectedWebinarId}>
                  <SelectTrigger className="font-light">
                    <SelectValue placeholder="Выберите вебинар" />
                  </SelectTrigger>
                  <SelectContent>
                    {webinars.map((webinar) => (
                      <SelectItem key={webinar.id} value={webinar.id}>
                        {webinar.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex justify-end space-x-2 mt-6">
              <Button
                variant="outline"
                onClick={() => {
                  setShowAddWebinarModal(null);
                  setSelectedWebinarId('');
                }}
                className="font-light"
              >
                Отменить
              </Button>
              <Button
                onClick={handleAddWebinar}
                disabled={!selectedWebinarId}
                className="font-light"
              >
                Добавить
              </Button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingClient && (
        <DeleteConfirmModal
          title="Удалить пользователя"
          message={`Вы уверены, что хотите удалить пользователя "${deletingClient.name}"? Это действие также удалит все его вебинары.`}
          onConfirm={() => handleDeleteClient(deletingClient)}
          onCancel={() => setDeletingClient(null)}
        />
      )}
    </div>
  );
};