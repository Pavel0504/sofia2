"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ExternalLink, Play } from 'lucide-react';
import { ThemeProvider } from '@/components/ThemeProvider';
import Link from 'next/link';
import { useParams } from 'next/navigation';

interface Webinar {
  id: string;
  title: string;
  description: string;
  webinar_videos: Array<{ id: string; title: string; iframe_code: string }>;
  webinar_documents: Array<{ id: string; title: string; document_url: string }>;
}

export default function WebinarViewPage() {
  const params = useParams();
  const webinarId = params.id as string;
  const [webinar, setWebinar] = useState<Webinar | null>(null);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [client, setClient] = useState<any>(null);

  useEffect(() => {
    const savedClient = localStorage.getItem('client');
    if (savedClient) {
      setClient(JSON.parse(savedClient));
    }
  }, []);

  useEffect(() => {
    if (client && webinarId) {
      loadWebinar();
    }
  }, [client, webinarId]);

  const loadWebinar = async () => {
    try {
      const response = await fetch(`/api/client-webinars?clientId=${client.id}`);
      const data = await response.json();

      if (response.ok) {
        const clientWebinar = data.find((cw: any) => cw.webinar.id === webinarId);
        if (clientWebinar) {
          setWebinar(clientWebinar.webinar);
        }
      }
    } catch (error) {
      console.error('Error loading webinar:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <ThemeProvider>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
          <div className="text-center">Загрузка...</div>
        </div>
      </ThemeProvider>
    );
  }

  if (!webinar) {
    return (
      <ThemeProvider>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-500 mb-4">Вебинар не найден</p>
            <Link href="/client">
              <Button className="font-light">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Вернуться в кабинет
              </Button>
            </Link>
          </div>
        </div>
      </ThemeProvider>
    );
  }

  const currentVideo = webinar.webinar_videos?.[currentVideoIndex];

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="w-full px-4 md:px-8 py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* Header */}
            <div className="container mx-auto flex items-center justify-between mb-8">
              <Link href="/client">
                <Button variant="outline" className="font-light">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  К вебинарам
                </Button>
              </Link>
            </div>

            <h1 className="container mx-auto text-3xl md:text-4xl font-thin mb-8 text-black dark:text-white">
              {webinar.title}
            </h1>

            <div className="w-full space-y-8">
              {/* Main Content */}
              <div className="space-y-8">
                {/* Video Section */}
                {webinar.webinar_videos && webinar.webinar_videos.length > 0 && (
                  <div className="container mx-auto">
                    <h2 className="text-2xl font-light mb-6 text-black dark:text-white">Видео</h2>
                    
                    {/* Video Player */}
                    {currentVideo && (
                      <div className="mb-6">
                        <div className="relative w-full bg-black rounded-lg overflow-hidden shadow-2xl" style={{ paddingBottom: '56.25%' }}>
                          <div 
                            className="absolute inset-0"
                            dangerouslySetInnerHTML={{ 
                              __html: currentVideo.iframe_code.replace(
                                /<iframe/g, 
                                '<iframe style="width: 100%; height: 100%;"'
                              )
                            }}
                          />
                        </div>
                        <h3 className="mt-4 text-lg font-medium text-gray-900 dark:text-white">
                          {currentVideo.title}
                        </h3>
                      </div>
                    )}

                    {/* Video List */}
                    {webinar.webinar_videos.length > 1 && (
                      <div className="space-y-3">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                          Все видео курса
                        </h3>
                        <div className="grid grid-cols-1 gap-3">
                          {webinar.webinar_videos.map((video, index) => (
                            <Button
                              key={video.id}
                              variant={index === currentVideoIndex ? "default" : "outline"}
                              onClick={() => setCurrentVideoIndex(index)}
                              className="font-light text-left justify-start p-4 h-auto"
                            >
                              <Play className="w-4 h-4 mr-3 flex-shrink-0" />
                              <span className="text-left">{video.title}</span>
                            </Button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Description */}
                <div className="container mx-auto">
                  <h2 className="text-2xl font-light mb-6 text-black dark:text-white">Описание</h2>
                  <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
                    <p className="text-gray-600 dark:text-gray-400 font-light leading-relaxed">
                      {webinar.description}
                    </p>
                  </div>
                </div>

                {/* Documents Section */}
                {webinar.webinar_documents && webinar.webinar_documents.length > 0 && (
                  <div className="container mx-auto">
                    <h3 className="text-lg font-medium mb-4 text-black dark:text-white">
                      Дополнительные материалы
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {webinar.webinar_documents.map((doc) => (
                        <a
                          key={doc.id}
                          href={doc.document_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-lg shadow-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors group"
                        >
                          <span className="font-light text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400">
                            {doc.title}
                          </span>
                          <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </ThemeProvider>
  );
}