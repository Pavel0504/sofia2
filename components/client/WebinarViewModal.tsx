"use client";

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ExternalLink } from 'lucide-react';

interface Webinar {
  id: string;
  title: string;
  description: string;
  webinar_videos: Array<{ id: string; title: string; iframe_code: string }>;
  webinar_documents: Array<{ id: string; title: string; document_url: string }>;
}

interface WebinarViewModalProps {
  webinar: Webinar;
  onClose: () => void;
}

export const WebinarViewModal: React.FC<WebinarViewModalProps> = ({ webinar, onClose }) => {
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);

  const currentVideo = webinar.webinar_videos?.[currentVideoIndex];

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="font-light">{webinar.title}</DialogTitle>
            <Button variant="outline" onClick={onClose} className="font-light">
              <ArrowLeft className="w-4 h-4 mr-2" />
              К вебинарам
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Video Section */}
          {webinar.webinar_videos && webinar.webinar_videos.length > 0 && (
            <div>
              <h3 className="text-lg font-medium mb-4">Видео</h3>
              
              {/* Video Player */}
              {currentVideo && (
                <div className="mb-4">
                  <div 
                    className="relative w-full bg-black rounded-lg overflow-hidden"
                    style={{ paddingBottom: '56.25%' }}
                  >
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
                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                    {currentVideo.title}
                  </p>
                </div>
              )}

              {/* Video List */}
              {webinar.webinar_videos.length > 1 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {webinar.webinar_videos.map((video, index) => (
                    <Button
                      key={video.id}
                      variant={index === currentVideoIndex ? "default" : "outline"}
                      onClick={() => setCurrentVideoIndex(index)}
                      className="font-light text-left justify-start"
                    >
                      {video.title}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Documents Section */}
          {webinar.webinar_documents && webinar.webinar_documents.length > 0 && (
            <div>
              <h3 className="text-lg font-medium mb-4">Дополнительные материалы</h3>
              <div className="space-y-2">
                {webinar.webinar_documents.map((doc) => (
                  <a
                    key={doc.id}
                    href={doc.document_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <span className="font-light">{doc.title}</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Description */}
          <div>
            <h3 className="text-lg font-medium mb-4">Описание</h3>
            <p className="text-gray-600 dark:text-gray-400 font-light leading-relaxed">
              {webinar.description}
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};