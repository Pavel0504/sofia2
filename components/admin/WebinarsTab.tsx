"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CreditCard as Edit, Trash2, Plus, ChevronDown, ChevronRight } from 'lucide-react';
import { WebinarModal } from './WebinarModal';
import { DeleteConfirmModal } from './DeleteConfirmModal';

interface Webinar {
  id: string;
  title: string;
  description: string;
  price: number;
  access_months?: number;
  cover_image?: string;
  published: boolean;
  videos?: Array<{ id?: string; title: string; iframe_code: string }>;
  documents?: Array<{ id?: string; title: string; document_url: string }>;
}

export const WebinarsTab: React.FC = () => {
  const [webinars, setWebinars] = useState<Webinar[]>([]);
  const [expandedWebinar, setExpandedWebinar] = useState<string | null>(null);
  const [editingWebinar, setEditingWebinar] = useState<Webinar | null>(null);
  const [deletingWebinar, setDeletingWebinar] = useState<Webinar | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWebinars();
  }, []);

  const loadWebinars = async () => {
    try {
      const response = await fetch('/api/webinars');
      const webinarsData = await response.json();

      if (Array.isArray(webinarsData)) {
        setWebinars(webinarsData);
      }
    } catch (error) {
      console.error('Error loading webinars:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (webinar: Webinar) => {
    try {
      await fetch(`/api/webinars?id=${webinar.id}`, {
        method: 'DELETE',
      });
      setWebinars(prev => prev.filter(w => w.id !== webinar.id));
      setDeletingWebinar(null);
    } catch (error) {
      console.error('Error deleting webinar:', error);
    }
  };

  const toggleExpanded = (webinarId: string) => {
    setExpandedWebinar(expandedWebinar === webinarId ? null : webinarId);
  };

  if (loading) {
    return <div className="text-center py-8">Загрузка...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-light text-gray-900 dark:text-white">Вебинары</h2>
        <Button
          onClick={() => setShowCreateModal(true)}
          className="font-light"
        >
          <Plus className="w-4 h-4 mr-2" />
          Создать вебинар
        </Button>
      </div>

      <div className="space-y-4">
        {webinars.map((webinar) => (
          <Card key={webinar.id} className="bg-white dark:bg-gray-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div 
                  className="flex items-center space-x-3 cursor-pointer flex-1"
                  onClick={() => toggleExpanded(webinar.id)}
                >
                  {expandedWebinar === webinar.id ? (
                    <ChevronDown className="w-5 h-5 text-gray-500" />
                  ) : (
                    <ChevronRight className="w-5 h-5 text-gray-500" />
                  )}
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                      {webinar.title}
                    </h3>
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <span>{webinar.price.toLocaleString()} ₽</span>
                      <span className={webinar.published ? 'text-green-600' : 'text-red-600'}>
                        {webinar.published ? 'Опубликован' : 'Не опубликован'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditingWebinar(webinar)}
                    className="font-light"
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setDeletingWebinar(webinar)}
                    className="font-light text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <AnimatePresence>
                {expandedWebinar === webinar.id && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                    className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700"
                  >
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium text-gray-900 dark:text-white mb-2">Описание:</h4>
                        <p className="text-gray-600 dark:text-gray-400 font-light">
                          {webinar.description}
                        </p>
                      </div>

                      {webinar.videos && webinar.videos.length > 0 && (
                        <div>
                          <h4 className="font-medium text-gray-900 dark:text-white mb-2">Видео:</h4>
                          <ul className="space-y-1">
                            {webinar.videos.map((video) => (
                              <li key={video.id} className="text-sm text-gray-600 dark:text-gray-400">
                                • {video.title}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {webinar.documents && webinar.documents.length > 0 && (
                        <div>
                          <h4 className="font-medium text-gray-900 dark:text-white mb-2">Документы:</h4>
                          <ul className="space-y-1">
                            {webinar.documents.map((doc) => (
                              <li key={doc.id} className="text-sm text-gray-600 dark:text-gray-400">
                                • {doc.title}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Modals */}
      {(showCreateModal || editingWebinar) && (
        <WebinarModal
          webinar={editingWebinar}
          onClose={() => {
            setShowCreateModal(false);
            setEditingWebinar(null);
          }}
          onSave={() => {
            loadWebinars();
            setShowCreateModal(false);
            setEditingWebinar(null);
          }}
        />
      )}

      {deletingWebinar && (
        <DeleteConfirmModal
          title="Удалить вебинар"
          message={`Вы уверены, что хотите удалить вебинар "${deletingWebinar.title}"?`}
          onConfirm={() => handleDelete(deletingWebinar)}
          onCancel={() => setDeletingWebinar(null)}
        />
      )}
    </div>
  );
};