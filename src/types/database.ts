export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = "client" | "admin";

export type SubscriptionStatus = "active" | "inactive" | "past_due" | "pending";

export type ProductCategory = "book" | "accessory" | "apparel" | "supplement";

export type PaymentStatus = "pending" | "paid" | "failed";

export type OrderItemType = "product" | "subscription";

export type MuscleGroup =
  | "pectoral"
  | "piernas"
  | "espalda"
  | "hombros"
  | "triceps"
  | "biceps"
  | "core"
  | "calentamiento"
  | "flexibilidad";

export type HifitTechnique =
  | "Altres"
  | "Relay"
  | "Raping"
  | "4 All"
  | "Bionic"
  | "Sempli"
  | "Steel"
  | "Standard";

export type DifficultyLevel = "principiante" | "intermedio" | "avanzado";

export interface SessionExerciseItem {
  exercise_id: string;
  name: string;
  muscle_group: MuscleGroup;
  hifit_technique: HifitTechnique;
  sets: number;
  reps_or_seconds: string;
  rest_seconds?: number;
  notes?: string;
}

export interface WorkoutSessionPayload {
  warmup: SessionExerciseItem[];
  main_workout: SessionExerciseItem[];
  cooldown: SessionExerciseItem[];
}

export interface TrainingCycleSessionPlan {
  week_number: 1 | 2 | 3 | 4;
  day_number: 1 | 2 | 3 | 4;
  focus_title: string;
  is_conditioning_phase: boolean;
  payload: WorkoutSessionPayload;
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          role: UserRole;
          created_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          role?: UserRole;
          created_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          role?: UserRole;
          created_at?: string;
        };
        Relationships: [];
      };
      subscriptions: {
        Row: {
          id: string;
          user_id: string;
          plan_name: string;
          status: SubscriptionStatus;
          start_date: string;
          end_date: string | null;
          cycle_number: number;
          payment_reference: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          plan_name: string;
          status?: SubscriptionStatus;
          start_date?: string;
          end_date?: string | null;
          cycle_number?: number;
          payment_reference?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          plan_name?: string;
          status?: SubscriptionStatus;
          start_date?: string;
          end_date?: string | null;
          cycle_number?: number;
          payment_reference?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string;
          category: ProductCategory;
          base_price: number;
          is_digital: boolean;
          is_preorder: boolean;
          images: string[];
          active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description: string;
          category: ProductCategory;
          base_price: number;
          is_digital?: boolean;
          is_preorder?: boolean;
          images?: string[];
          active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          description?: string;
          category?: ProductCategory;
          base_price?: number;
          is_digital?: boolean;
          is_preorder?: boolean;
          images?: string[];
          active?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      product_variants: {
        Row: {
          id: string;
          product_id: string;
          sku: string;
          name: string;
          price_modifier: number;
          stock_quantity: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          sku: string;
          name: string;
          price_modifier?: number;
          stock_quantity?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          sku?: string;
          name?: string;
          price_modifier?: number;
          stock_quantity?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      orders: {
        Row: {
          id: string;
          user_id: string;
          payment_method: string;
          payment_status: PaymentStatus;
          payment_proof_url: string | null;
          shipping_address: Json | null;
          total_amount: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          payment_method: string;
          payment_status?: PaymentStatus;
          payment_proof_url?: string | null;
          shipping_address?: Json | null;
          total_amount: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          payment_method?: string;
          payment_status?: PaymentStatus;
          payment_proof_url?: string | null;
          shipping_address?: Json | null;
          total_amount?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string | null;
          variant_id: string | null;
          subscription_id: string | null;
          item_type: OrderItemType;
          quantity: number;
          unit_price: number;
        };
        Insert: {
          id?: string;
          order_id: string;
          product_id?: string | null;
          variant_id?: string | null;
          subscription_id?: string | null;
          item_type?: OrderItemType;
          quantity?: number;
          unit_price: number;
        };
        Update: {
          id?: string;
          order_id?: string;
          product_id?: string | null;
          variant_id?: string | null;
          subscription_id?: string | null;
          item_type?: OrderItemType;
          quantity?: number;
          unit_price?: number;
        };
        Relationships: [];
      };
      exercises: {
        Row: {
          id: string;
          name: string;
          muscle_group: MuscleGroup;
          video_url: string | null;
          hifit_technique: HifitTechnique;
          difficulty: DifficultyLevel;
          progression_chain: string | null;
          progression_order: number;
          is_conditioning: boolean;
          required_equipment: string[];
          contraindications: string[];
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          muscle_group: MuscleGroup;
          video_url?: string | null;
          hifit_technique?: HifitTechnique;
          difficulty?: DifficultyLevel;
          progression_chain?: string | null;
          progression_order?: number;
          is_conditioning?: boolean;
          required_equipment?: string[];
          contraindications?: string[];
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          muscle_group?: MuscleGroup;
          video_url?: string | null;
          hifit_technique?: HifitTechnique;
          difficulty?: DifficultyLevel;
          progression_chain?: string | null;
          progression_order?: number;
          is_conditioning?: boolean;
          required_equipment?: string[];
          contraindications?: string[];
          created_at?: string;
        };
        Relationships: [];
      };
      user_clinical_profiles: {
        Row: {
          user_id: string;
          level: DifficultyLevel;
          goal: string;
          days_per_week: number;
          available_equipment: string[];
          active_injuries: string[];
          medical_conditions: string[];
          updated_at: string;
        };
        Insert: {
          user_id: string;
          level?: DifficultyLevel;
          goal?: string;
          days_per_week?: number;
          available_equipment?: string[];
          active_injuries?: string[];
          medical_conditions?: string[];
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          level?: DifficultyLevel;
          goal?: string;
          days_per_week?: number;
          available_equipment?: string[];
          active_injuries?: string[];
          medical_conditions?: string[];
          updated_at?: string;
        };
        Relationships: [];
      };
      training_cycles: {
        Row: {
          id: string;
          user_id: string;
          subscription_id: string | null;
          cycle_number: number;
          start_date: string;
          end_date: string;
          sessions_plan: TrainingCycleSessionPlan[];
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          subscription_id?: string | null;
          cycle_number?: number;
          start_date?: string;
          end_date?: string;
          sessions_plan?: TrainingCycleSessionPlan[];
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          subscription_id?: string | null;
          cycle_number?: number;
          start_date?: string;
          end_date?: string;
          sessions_plan?: TrainingCycleSessionPlan[];
          created_at?: string;
        };
        Relationships: [];
      };
      workout_logs: {
        Row: {
          id: string;
          cycle_id: string;
          user_id: string;
          week_number: number;
          day_number: number;
          session_payload: WorkoutSessionPayload;
          completed_exercises: number;
          total_exercises: number;
          weights_or_progression_notes: Json;
          completed_at: string | null;
        };
        Insert: {
          id?: string;
          cycle_id: string;
          user_id: string;
          week_number: number;
          day_number: number;
          session_payload: WorkoutSessionPayload;
          completed_exercises?: number;
          total_exercises?: number;
          weights_or_progression_notes?: Json;
          completed_at?: string | null;
        };
        Update: {
          id?: string;
          cycle_id?: string;
          user_id?: string;
          week_number?: number;
          day_number?: number;
          session_payload?: WorkoutSessionPayload;
          completed_exercises?: number;
          total_exercises?: number;
          weights_or_progression_notes?: Json;
          completed_at?: string | null;
        };
        Relationships: [];
      };
      blog_posts: {
        Row: {
          id: string;
          title: string;
          slug: string;
          excerpt: string;
          content: string;
          category: string;
          cover_image: string | null;
          read_time_minutes: number;
          published: boolean;
          published_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          slug: string;
          excerpt: string;
          content: string;
          category?: string;
          cover_image?: string | null;
          read_time_minutes?: number;
          published?: boolean;
          published_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          slug?: string;
          excerpt?: string;
          content?: string;
          category?: string;
          cover_image?: string | null;
          read_time_minutes?: number;
          published?: boolean;
          published_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      curiosities: {
        Row: {
          id: string;
          title: string;
          fact: string;
          metric_highlight: string | null;
          source_reference: string | null;
          category: string;
          display_order: number;
          active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          fact: string;
          metric_highlight?: string | null;
          source_reference?: string | null;
          category?: string;
          display_order?: number;
          active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          fact?: string;
          metric_highlight?: string | null;
          source_reference?: string | null;
          category?: string;
          display_order?: number;
          active?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      decrement_stock: {
        Args: {
          p_variant_id: string;
          p_quantity: number;
        };
        Returns: number;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
