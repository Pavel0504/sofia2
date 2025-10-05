"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Play, FileText } from 'lucide-react';
import { WebinarViewModal } from './WebinarViewModal';

interface Webinar {
  id: string;
  title: string;
  description: string;
  webinar_videos: Array<{ id: string; title: string; iframe_code: string }>;
  webinar_documents: Array<{ id: string; title: string; document_url: string }>;
}

interface ClientWebinar {
  id: string;
  purchased_at: string;
  expires_at: string;
  webinar: Webinar;
}

interface ClientWebinarsTabProps {
  clientId: string;
}

export const ClientWebinarsTab: React.FC<ClientWebinarsTabProps> = ({ clientId }) => {
  const [webinars, setWebinars] = useState<ClientWebinar[]>([]);
  const [selectedWebinar, setSelectedWebinar] = useState<Webinar | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWebinars();
  }, [clientId]);

  const loadWebinars = async () => {
    try {
      const response = await fetch(`/api/client-webinars?clientId=${clientId}`);
      const data = await response.json();

      if (response.ok) {
        setWebinars(data);
      }
    } catch (error) {
      console.error('Error loading webinars:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Загрузка...</div>;
  }

  if (webinars.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 dark:text-gray-400 text-lg">
          У вас пока нет купленных вебинаров
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-light text-gray-900 dark:text-white">Мои вебинары</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {webinars.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          >
            <Card className="group hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 bg-white dark:bg-gray-800 h-full flex flex-col">
              <CardHeader>
                <CardTitle className="text-lg font-light text-gray-900 dark:text-white">
                  {item.webinar.title}
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400 font-light">
                  {item.webinar.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col justify-between">
                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-500">
                    <Play className="w-4 h-4 mr-2" />
                    {item.webinar.webinar_videos?.length || 0} видео
                  </div>
                  <div className="flex items-center text-sm text-gray-500">
                    <FileText className="w-4 h-4 mr-2" />
                    {item.webinar.webinar_documents?.length || 0} документов
                  </div>
                  <div className="text-xs text-gray-400">
                    Доступен до: {new Date(item.expires_at).toLocaleDateString('ru-RU')}
                  </div>
                </div>
                <Button
                  onClick={() => window.location.href = `/client/webinar/${item.webinar.id}`}
                  className="w-full bg-black dark:bg-white text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200 font-light"
                >
                  Смотреть
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
};