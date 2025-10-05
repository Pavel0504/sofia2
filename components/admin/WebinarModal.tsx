"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Progress } from '@/components/ui/progress';
import { X, Upload, Trash2 } from 'lucide-react';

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

interface WebinarModalProps {
  webinar?: Webinar | null;
  onClose: () => void;
  onSave: () => void;
}

export const WebinarModal: React.FC<WebinarModalProps> = ({ webinar, onClose, onSave }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(0);
  const [accessMonths, setAccessMonths] = useState(12);
  const [coverImage, setCoverImage] = useState('');
  const [published, setPublished] = useState(false);
  const [videos, setVideos] = useState<Array<{ id?: string; title: string; iframe_code: string }>>([]);
  const [documents, setDocuments] = useState<Array<{ id?: string; title: string; document_url: string }>>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (webinar) {
      setTitle(webinar.title);
      setDescription(webinar.description);
      setPrice(webinar.price);
      setAccessMonths(webinar.access_months || 12);
      setCoverImage(webinar.cover_image || '');
      setPublished(webinar.published);
      setVideos(webinar.videos || []);
      setDocuments(webinar.documents || []);
    }
  }, [webinar]);

  const addVideo = () => {
    setVideos(prev => [...prev, { title: '', iframe_code: '' }]);
  };

  const addDocument = () => {
    setDocuments(prev => [...prev, { title: '', document_url: '' }]);
  };

  const removeVideo = (index: number) => {
    setVideos(prev => prev.filter((_, i) => i !== index));
  };

  const removeDocument = (index: number) => {
    setDocuments(prev => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      let webinarId = webinar?.id;

      if (webinar) {
        // Update existing webinar
        await fetch('/api/webinars', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            id: webinar.id,
            title,
            description,
            price,
            access_months: accessMonths,
            cover_image: coverImage,
            published
          }),
        });
      } else {
        // Create new webinar
        const response = await fetch('/api/webinars', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            title,
            description,
            price,
            access_months: accessMonths,
            cover_image: coverImage,
            published
          }),
        });
        
        const result = await response.json();
        webinarId = result.id;
      }

      if (webinarId) {
        // Handle videos
        for (const video of videos) {
          if (!video.id && video.title && video.iframe_code) {
            await fetch('/api/webinar-videos', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                webinar_id: webinarId,
                title: video.title,
                iframe_code: video.iframe_code
              }),
            });
          }
        }

        // Handle documents
        for (const doc of documents) {
          if (!doc.id && doc.title && doc.document_url) {
            await fetch('/api/webinar-documents', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                webinar_id: webinarId,
                title: doc.title,
                document_url: doc.document_url
              }),
            });
          }
        }
      }

      onSave();
    } catch (error) {
      console.error('Error saving webinar:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-light">
            {webinar ? 'Редактировать вебинар' : 'Создать вебинар'}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Название</label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Название вебинара"
                className="font-light"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Цена (₽)</label>
              <Input
                type="number"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                placeholder="0"
                className="font-light"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Доступность (месяцев)</label>
              <Input
                type="number"
                value={accessMonths}
                onChange={(e) => setAccessMonths(Number(e.target.value))}
                placeholder="12"
                className="font-light"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Ссылка на обложку</label>
              <Input
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                placeholder="https://example.com/image.jpg"
                className="font-light"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Описание</label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Описание вебинара"
              className="min-h-32 font-light"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              checked={published}
              onCheckedChange={setPublished}
            />
            <label className="text-sm font-medium">Опубликован</label>
          </div>

          {/* Videos Section */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium">Видео</h3>
              <Button
                type="button"
                variant="outline"
                onClick={addVideo}
                className="font-light"
              >
                <Upload className="w-4 h-4 mr-2" />
                Добавить видео
              </Button>
            </div>

            <div className="space-y-3">
              {videos.map((video, index) => (
                <div key={index} className="p-3 bg-gray-50 dark:bg-gray-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <Input
                      placeholder="Название видео"
                      value={video.title}
                      onChange={(e) => setVideos(prev => prev.map((v, i) => 
                        i === index ? { ...v, title: e.target.value } : v
                      ))}
                      className="font-light"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeVideo(index)}
                      className="text-red-600 hover:text-red-700 ml-2"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  <Textarea
                    placeholder="Вставьте iframe код видео"
                    value={video.iframe_code}
                    onChange={(e) => setVideos(prev => prev.map((v, i) => 
                      i === index ? { ...v, iframe_code: e.target.value } : v
                    ))}
                    className="font-light min-h-20"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Documents Section */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium">Документы</h3>
              <Button
                type="button"
                variant="outline"
                onClick={addDocument}
                className="font-light"
              >
                <Upload className="w-4 h-4 mr-2" />
                Добавить документ
              </Button>
            </div>

            <div className="space-y-3">
              {documents.map((doc, index) => (
                <div key={index} className="p-3 bg-gray-50 dark:bg-gray-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <Input
                      placeholder="Название документа"
                      value={doc.title}
                      onChange={(e) => setDocuments(prev => prev.map((d, i) => 
                        i === index ? { ...d, title: e.target.value } : d
                      ))}
                      className="font-light"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeDocument(index)}
                      className="text-red-600 hover:text-red-700 ml-2"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  <Input
                    placeholder="Ссылка на документ"
                    value={doc.document_url}
                    onChange={(e) => setDocuments(prev => prev.map((d, i) => 
                      i === index ? { ...d, document_url: e.target.value } : d
                    ))}
                    className="font-light"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end space-x-4 pt-4">
            <Button variant="outline" onClick={onClose} className="font-light">
              Отменить
            </Button>
            <Button onClick={handleSave} disabled={loading} className="font-light">
              {loading ? 'Сохранение...' : 'Сохранить'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};