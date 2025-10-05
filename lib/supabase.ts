import { createClient } from '@/utils/supabase/client'

export const supabase = createClient()

export type Database = {
  public: {
    Tables: {
      webinars: {
        Row: {
          id: string;
          title: string;
          description: string;
          price: number;
          cover_image: string;
          access_months: number;
          published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description: string;
          price: number;
          cover_image?: string;
          access_months?: number;
          published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string;
          price?: number;
          cover_image?: string;
          access_months?: number;
          published?: boolean;
          updated_at?: string;
        };
      };
      webinar_videos: {
        Row: {
          id: string;
          webinar_id: string;
          video_path: string;
          title: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          webinar_id: string;
          video_path: string;
          title: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          webinar_id?: string;
          video_path?: string;
          title?: string;
        };
      };
      webinar_documents: {
        Row: {
          id: string;
          webinar_id: string;
          document_path: string;
          title: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          webinar_id: string;
          document_path: string;
          title: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          webinar_id?: string;
          document_path?: string;
          title?: string;
        };
      };
      bookings: {
        Row: {
          id: string;
          service_type: 'individual' | 'couple' | 'supervision';
          client_name: string;
          client_contact: string;
          booking_date: string;
          booking_time: string;
          status: 'confirmed' | 'cancelled';
          created_at: string;
        };
        Insert: {
          id?: string;
          service_type: 'individual' | 'couple' | 'supervision';
          client_name: string;
          client_contact: string;
          booking_date: string;
          booking_time: string;
          status?: 'confirmed' | 'cancelled';
          created_at?: string;
        };
        Update: {
          id?: string;
          service_type?: 'individual' | 'couple' | 'supervision';
          client_name?: string;
          client_contact?: string;
          booking_date?: string;
          booking_time?: string;
          status?: 'confirmed' | 'cancelled';
        };
      };
      blocked_times: {
        Row: {
          id: string;
          date: string;
          time: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          date: string;
          time: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          date?: string;
          time?: string;
        };
      };
      settings: {
        Row: {
          id: string;
          key: string;
          value: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          key: string;
          value: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          key?: string;
          value?: string;
          updated_at?: string;
        };
      };
      service_prices: {
        Row: {
          id: string;
          service_name: string;
          price: number;
          updated_at: string;
        };
        Insert: {
          id?: string;
          service_name: string;
          price: number;
          updated_at?: string;
        };
        Update: {
          id?: string;
          service_name?: string;
          price?: number;
          updated_at?: string;
        };
      };
    };
  };
};