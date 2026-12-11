/**
 * Tipe skema database Supabase untuk NgekosSehat.
 * Diselaraskan dengan migration SQL di `supabase/migrations/20260101000001_init_schema.sql`.
 * Catatan: jika Supabase lokal aktif, tipe ini dapat diperbarui ulang dengan `npm run db:types`.
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      cities: {
        Row: {
          id: string;
          name: string;
          province: string;
          price_index: number;
        };
        Insert: {
          id?: string;
          name: string;
          province: string;
          price_index?: number;
        };
        Update: {
          id?: string;
          name?: string;
          province?: string;
          price_index?: number;
        };
        Relationships: [];
      };
      menus: {
        Row: {
          id: string;
          city_id: string;
          name: string;
          meal_type: 'sarapan' | 'siang' | 'malam' | 'camilan';
          price_idr: number;
          kcal: number;
          protein_g: number;
          carbs_g: number;
          fat_g: number;
          ingredients: Json;
          steps: Json;
          tags: string[];
          is_instant_noodle: boolean;
          verified: boolean;
          source: string;
        };
        Insert: {
          id?: string;
          city_id: string;
          name: string;
          meal_type: 'sarapan' | 'siang' | 'malam' | 'camilan';
          price_idr: number;
          kcal: number;
          protein_g?: number;
          carbs_g?: number;
          fat_g?: number;
          ingredients?: Json;
          steps?: Json;
          tags?: string[];
          is_instant_noodle?: boolean;
          verified?: boolean;
          source?: string;
        };
        Update: {
          id?: string;
          city_id?: string;
          name?: string;
          meal_type?: 'sarapan' | 'siang' | 'malam' | 'camilan';
          price_idr?: number;
          kcal?: number;
          protein_g?: number;
          carbs_g?: number;
          fat_g?: number;
          ingredients?: Json;
          steps?: Json;
          tags?: string[];
          is_instant_noodle?: boolean;
          verified?: boolean;
          source?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'menus_city_id_fkey';
            columns: ['city_id'];
            isOneToOne: false;
            referencedRelation: 'cities';
            referencedColumns: ['id'];
          },
        ];
      };
      places: {
        Row: {
          id: string;
          city_id: string;
          name: string;
          type: 'warung' | 'pasar' | 'toko';
          address: string;
          lat: number | null;
          lng: number | null;
          price_range: string;
          submitted_by: string | null;
          status: 'pending' | 'approved';
        };
        Insert: {
          id?: string;
          city_id: string;
          name: string;
          type: 'warung' | 'pasar' | 'toko';
          address: string;
          lat?: number | null;
          lng?: number | null;
          price_range: string;
          submitted_by?: string | null;
          status?: 'pending' | 'approved';
        };
        Update: {
          id?: string;
          city_id?: string;
          name?: string;
          type?: 'warung' | 'pasar' | 'toko';
          address?: string;
          lat?: number | null;
          lng?: number | null;
          price_range?: string;
          submitted_by?: string | null;
          status?: 'pending' | 'approved';
        };
        Relationships: [
          {
            foreignKeyName: 'places_city_id_fkey';
            columns: ['city_id'];
            isOneToOne: false;
            referencedRelation: 'cities';
            referencedColumns: ['id'];
          },
        ];
      };
      user_logs: {
        Row: {
          id: string;
          user_id: string;
          log_date: string;
          meal_type: 'sarapan' | 'siang' | 'malam' | 'camilan';
          menu_id: string | null;
          price_idr: number;
          kcal: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          log_date: string;
          meal_type: 'sarapan' | 'siang' | 'malam' | 'camilan';
          menu_id?: string | null;
          price_idr: number;
          kcal: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          log_date?: string;
          meal_type?: 'sarapan' | 'siang' | 'malam' | 'camilan';
          menu_id?: string | null;
          price_idr?: number;
          kcal?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'user_logs_menu_id_fkey';
            columns: ['menu_id'];
            isOneToOne: false;
            referencedRelation: 'menus';
            referencedColumns: ['id'];
          },
        ];
      };
      profiles: {
        Row: {
          id: string;
          display_name: string;
          sex: 'pria' | 'wanita';
          age: number;
          height_cm: number;
          weight_kg: number;
          activity_level: 'sangat_jarang' | 'ringan' | 'sedang' | 'berat' | 'sangat_berat';
          goal: 'turun' | 'jaga' | 'naik';
          monthly_budget_idr: number;
          city_id: string | null;
          updated_at: string;
        };
        Insert: {
          id: string;
          display_name: string;
          sex: 'pria' | 'wanita';
          age: number;
          height_cm: number;
          weight_kg: number;
          activity_level: 'sangat_jarang' | 'ringan' | 'sedang' | 'berat' | 'sangat_berat';
          goal: 'turun' | 'jaga' | 'naik';
          monthly_budget_idr: number;
          city_id?: string | null;
          updated_at?: string;
        };
        Update: {
          id?: string;
          display_name?: string;
          sex?: 'pria' | 'wanita';
          age?: number;
          height_cm?: number;
          weight_kg?: number;
          activity_level?: 'sangat_jarang' | 'ringan' | 'sedang' | 'berat' | 'sangat_berat';
          goal?: 'turun' | 'jaga' | 'naik';
          monthly_budget_idr?: number;
          city_id?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'profiles_city_id_fkey';
            columns: ['city_id'];
            isOneToOne: false;
            referencedRelation: 'cities';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
