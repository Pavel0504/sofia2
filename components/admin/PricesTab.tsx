"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Edit, Trash2 } from 'lucide-react';

interface ServicePrice {
  id: string;
  service_name: string;
  price: number;
}

export const PricesTab: React.FC = () => {
  const [prices, setPrices] = useState<ServicePrice[]>([]);
  const [editingPrice, setEditingPrice] = useState<ServicePrice | null>(null);
  const [newService, setNewService] = useState({ name: '', price: 0 });
  const [showAddForm, setShowAddForm] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPrices();
  }, []);

  const loadPrices = async () => {
    try {
      const response = await fetch('/api/service-prices');
      const data = await response.json();

      if (Array.isArray(data)) {
        setPrices(data);
      }
    } catch (error) {
      console.error('Error loading prices:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (price: ServicePrice) => {
    try {
      await fetch('/api/service-prices', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id: price.id, price: price.price }),
      });

      setPrices(prev => prev.map(p => p.id === price.id ? price : p));
      setEditingPrice(null);
    } catch (error) {
      console.error('Error updating price:', error);
    }
  };

  const handleAdd = async () => {
    if (!newService.name.trim()) return;

    try {
      const response = await fetch('/api/service-prices', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          service_name: newService.name,
          price: newService.price
        }),
      });

      const result = await response.json();

      if (response.ok) {
        const newPrice = { id: result.id.toString(), service_name: newService.name, price: newService.price };
        setPrices(prev => [...prev, newPrice]);
        setNewService({ name: '', price: 0 });
        setShowAddForm(false);
      }
    } catch (error) {
      console.error('Error adding service:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Вы уверены, что хотите удалить эту услугу?')) return;

    try {
      await fetch(`/api/service-prices?id=${id}`, {
        method: 'DELETE',
      });

      setPrices(prev => prev.filter(p => p.id !== id));
    } catch (error) {
      console.error('Error deleting service:', error);
    }
  };

  const serviceNames: { [key: string]: string } = {
    individual: 'Индивидуальная консультация',
    couple: 'Парная консультация',
    supervision: 'Супервизия'
  };

  if (loading) {
    return <div className="text-center py-8">Загрузка...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-light text-gray-900 dark:text-white">Цены на услуги</h2>
        <Button
          onClick={() => setShowAddForm(true)}
          className="font-light"
        >
          <Plus className="w-4 h-4 mr-2" />
          Добавить услугу
        </Button>
      </div>

      {showAddForm && (
        <Card>
          <CardHeader>
            <CardTitle className="font-light">Новая услуга</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Название услуги</label>
                <Input
                  value={newService.name}
                  onChange={(e) => setNewService(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Название услуги"
                  className="font-light"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Цена (₽)</label>
                <Input
                  type="number"
                  value={newService.price}
                  onChange={(e) => setNewService(prev => ({ ...prev, price: Number(e.target.value) }))}
                  placeholder="0"
                  className="font-light"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-2 mt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setShowAddForm(false);
                  setNewService({ name: '', price: 0 });
                }}
                className="font-light"
              >
                Отменить
              </Button>
              <Button
                onClick={handleAdd}
                className="font-light"
              >
                Добавить
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {prices.map((price) => (
          <Card key={price.id}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-medium text-gray-900 dark:text-white">
                  {serviceNames[price.service_name] || price.service_name}
                </h3>
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditingPrice(price)}
                    className="font-light"
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(price.id)}
                    className="font-light text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {editingPrice?.id === price.id ? (
                <div className="space-y-3">
                  <Input
                    type="number"
                    value={editingPrice.price}
                    onChange={(e) => setEditingPrice(prev => prev ? { ...prev, price: Number(e.target.value) } : null)}
                    className="font-light"
                  />
                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      onClick={() => handleSave(editingPrice)}
                      className="font-light"
                    >
                      Сохранить
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setEditingPrice(null)}
                      className="font-light"
                    >
                      Отменить
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-2xl font-light text-gray-900 dark:text-white">
                  {price.price.toLocaleString()} ₽
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};