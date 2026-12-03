export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18";
  };
  public: {
    Tables: {
      coin_items: {
        Row: {
          active: boolean;
          description: string | null;
          description_en: string | null;
          icon: string;
          id: string;
          name: string;
          name_en: string | null;
          price: number;
          sort: number;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          description?: string | null;
          description_en?: string | null;
          icon: string;
          id: string;
          name: string;
          name_en?: string | null;
          price: number;
          sort?: number;
        };
        Update: {
          active?: boolean;
          description?: string | null;
          description_en?: string | null;
          icon?: string;
          id?: string;
          name?: string;
          name_en?: string | null;
          price?: number;
          sort?: number;
        };
        Relationships: [];
      };
      coin_ledger: {
        Row: {
          created_at: string;
          day: string;
          delta: number;
          id: number;
          item_id: string | null;
          reason: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          day: string;
          delta: number;
          id?: never;
          item_id?: string | null;
          reason: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          day?: string;
          delta?: number;
          id?: never;
          item_id?: string | null;
          reason?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "coin_ledger_item_id_fkey";
            columns: ["item_id"];
            isOneToOne: false;
            referencedRelation: "coin_items";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "coin_ledger_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      collect_events: {
        Row: {
          character_type: string;
          content_id: number | null;
          created_at: string;
          day: string;
          id: number;
          kind: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          character_type: string;
          content_id?: number | null;
          created_at?: string;
          day: string;
          id?: never;
          kind: string;
          user_id: string;
        };
        Update: {
          character_type?: string;
          content_id?: number | null;
          created_at?: string;
          day?: string;
          id?: never;
          kind?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "collect_events_content_id_fkey";
            columns: ["content_id"];
            isOneToOne: false;
            referencedRelation: "contents";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "collect_events_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      collectibles: {
        Row: {
          character_type: string;
          description: string | null;
          icon: string;
          id: string;
          image_url: string | null;
          name: string | null;
          rule: string;
          rule_value: number | null;
          slot: number;
        };
        ComputedFields: never;
        Insert: {
          character_type: string;
          description?: string | null;
          icon: string;
          id: string;
          image_url?: string | null;
          name?: string | null;
          rule: string;
          rule_value?: number | null;
          slot: number;
        };
        Update: {
          character_type?: string;
          description?: string | null;
          icon?: string;
          id?: string;
          image_url?: string | null;
          name?: string | null;
          rule?: string;
          rule_value?: number | null;
          slot?: number;
        };
        Relationships: [];
      };
      content_bookmarks: {
        Row: {
          content_id: number;
          created_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          content_id: number;
          created_at?: string;
          user_id: string;
        };
        Update: {
          content_id?: number;
          created_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "content_bookmarks_content_id_fkey";
            columns: ["content_id"];
            isOneToOne: false;
            referencedRelation: "contents";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "content_bookmarks_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      content_categories: {
        Row: {
          label: string;
          layout: string;
          slug: string;
          sort_order: number;
        };
        ComputedFields: never;
        Insert: {
          label: string;
          layout?: string;
          slug: string;
          sort_order?: number;
        };
        Update: {
          label?: string;
          layout?: string;
          slug?: string;
          sort_order?: number;
        };
        Relationships: [];
      };
      content_likes: {
        Row: {
          content_id: number;
          created_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          content_id: number;
          created_at?: string;
          user_id: string;
        };
        Update: {
          content_id?: number;
          created_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "content_likes_content_id_fkey";
            columns: ["content_id"];
            isOneToOne: false;
            referencedRelation: "contents";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "content_likes_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      contents: {
        Row: {
          body_1: string | null;
          body_2: string | null;
          category: string;
          character_type: string;
          cover_image_url: string | null;
          created_at: string;
          id: number;
          language: string;
          like_count: number;
          quote_author: string | null;
          situation_no: number | null;
          title: string;
        };
        ComputedFields: never;
        Insert: {
          body_1?: string | null;
          body_2?: string | null;
          category: string;
          character_type: string;
          cover_image_url?: string | null;
          created_at?: string;
          id?: number;
          language?: string;
          like_count?: number;
          quote_author?: string | null;
          situation_no?: number | null;
          title: string;
        };
        Update: {
          body_1?: string | null;
          body_2?: string | null;
          category?: string;
          character_type?: string;
          cover_image_url?: string | null;
          created_at?: string;
          id?: number;
          language?: string;
          like_count?: number;
          quote_author?: string | null;
          situation_no?: number | null;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: "contents_category_fkey";
            columns: ["category"];
            isOneToOne: false;
            referencedRelation: "content_categories";
            referencedColumns: ["slug"];
          },
        ];
      };
      discount_codes: {
        Row: {
          active: boolean;
          code: string;
          created_at: string;
          expires_at: string | null;
          id: string;
          kind: string;
          max_uses: number | null;
          used_count: number;
          value: number;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          code: string;
          created_at?: string;
          expires_at?: string | null;
          id?: string;
          kind: string;
          max_uses?: number | null;
          used_count?: number;
          value: number;
        };
        Update: {
          active?: boolean;
          code?: string;
          created_at?: string;
          expires_at?: string | null;
          id?: string;
          kind?: string;
          max_uses?: number | null;
          used_count?: number;
          value?: number;
        };
        Relationships: [];
      };
      member_collectibles: {
        Row: {
          collectible_id: string;
          earned_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          collectible_id: string;
          earned_at?: string;
          user_id: string;
        };
        Update: {
          collectible_id?: string;
          earned_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "member_collectibles_collectible_id_fkey";
            columns: ["collectible_id"];
            isOneToOne: false;
            referencedRelation: "collectibles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "member_collectibles_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      member_items: {
        Row: {
          bought_at: string;
          item_id: string;
          placed: boolean;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          bought_at?: string;
          item_id: string;
          placed?: boolean;
          user_id: string;
        };
        Update: {
          bought_at?: string;
          item_id?: string;
          placed?: boolean;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "member_items_item_id_fkey";
            columns: ["item_id"];
            isOneToOne: false;
            referencedRelation: "coin_items";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "member_items_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          created_at: string;
          display_name: string | null;
          id: string;
          role: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          avatar_url?: string | null;
          created_at?: string;
          display_name?: string | null;
          id: string;
          role?: string;
          updated_at?: string;
        };
        Update: {
          avatar_url?: string | null;
          created_at?: string;
          display_name?: string | null;
          id?: string;
          role?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      shop_order_events: {
        Row: {
          actor: string;
          created_at: string;
          id: number;
          kind: string;
          order_id: string;
        };
        ComputedFields: never;
        Insert: {
          actor?: string;
          created_at?: string;
          id?: never;
          kind: string;
          order_id: string;
        };
        Update: {
          actor?: string;
          created_at?: string;
          id?: never;
          kind?: string;
          order_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "shop_order_events_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "shop_orders";
            referencedColumns: ["id"];
          },
        ];
      };
      shop_order_items: {
        Row: {
          id: number;
          order_id: string;
          product_slug: string;
          quantity: number;
          title: string;
          unit_price_satang: number;
        };
        ComputedFields: never;
        Insert: {
          id?: never;
          order_id: string;
          product_slug: string;
          quantity: number;
          title: string;
          unit_price_satang: number;
        };
        Update: {
          id?: never;
          order_id?: string;
          product_slug?: string;
          quantity?: number;
          title?: string;
          unit_price_satang?: number;
        };
        Relationships: [
          {
            foreignKeyName: "shop_order_items_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "shop_orders";
            referencedColumns: ["id"];
          },
        ];
      };
      shop_orders: {
        Row: {
          carrier: string | null;
          created_at: string;
          customer_name: string | null;
          discount_code: string | null;
          discount_code_id: string | null;
          discount_satang: number;
          email: string | null;
          fulfillment_status: string;
          id: string;
          paid_at: string | null;
          phone: string | null;
          refunded_at: string | null;
          refunded_satang: number | null;
          shipped_at: string | null;
          shipping_address: Json | null;
          status: string;
          stock_reserved: boolean;
          stripe_checkout_url: string | null;
          stripe_payment_intent: string | null;
          stripe_refund_id: string | null;
          stripe_session_id: string | null;
          subtotal_satang: number;
          total_satang: number;
          tracking_number: string | null;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          carrier?: string | null;
          created_at?: string;
          customer_name?: string | null;
          discount_code?: string | null;
          discount_code_id?: string | null;
          discount_satang?: number;
          email?: string | null;
          fulfillment_status?: string;
          id?: string;
          paid_at?: string | null;
          phone?: string | null;
          refunded_at?: string | null;
          refunded_satang?: number | null;
          shipped_at?: string | null;
          shipping_address?: Json | null;
          status?: string;
          stock_reserved?: boolean;
          stripe_checkout_url?: string | null;
          stripe_payment_intent?: string | null;
          stripe_refund_id?: string | null;
          stripe_session_id?: string | null;
          subtotal_satang: number;
          total_satang: number;
          tracking_number?: string | null;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          carrier?: string | null;
          created_at?: string;
          customer_name?: string | null;
          discount_code?: string | null;
          discount_code_id?: string | null;
          discount_satang?: number;
          email?: string | null;
          fulfillment_status?: string;
          id?: string;
          paid_at?: string | null;
          phone?: string | null;
          refunded_at?: string | null;
          refunded_satang?: number | null;
          shipped_at?: string | null;
          shipping_address?: Json | null;
          status?: string;
          stock_reserved?: boolean;
          stripe_checkout_url?: string | null;
          stripe_payment_intent?: string | null;
          stripe_refund_id?: string | null;
          stripe_session_id?: string | null;
          subtotal_satang?: number;
          total_satang?: number;
          tracking_number?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "shop_orders_discount_code_id_fkey";
            columns: ["discount_code_id"];
            isOneToOne: false;
            referencedRelation: "discount_codes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "shop_orders_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      shop_product_images: {
        Row: {
          created_at: string;
          id: number;
          path: string;
          product_slug: string;
          sort_order: number;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: never;
          path: string;
          product_slug: string;
          sort_order: number;
        };
        Update: {
          created_at?: string;
          id?: never;
          path?: string;
          product_slug?: string;
          sort_order?: number;
        };
        Relationships: [
          {
            foreignKeyName: "shop_product_images_product_slug_fkey";
            columns: ["product_slug"];
            isOneToOne: false;
            referencedRelation: "shop_products";
            referencedColumns: ["slug"];
          },
        ];
      };
      shop_products: {
        Row: {
          active: boolean;
          character_type: string | null;
          created_at: string;
          description: string;
          description_en: string | null;
          image_path: string | null;
          is_test: boolean;
          kind: string;
          price_satang: number;
          slug: string;
          sort_order: number;
          stock_qty: number;
          title: string;
          title_en: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          character_type?: string | null;
          created_at?: string;
          description?: string;
          description_en?: string | null;
          image_path?: string | null;
          is_test?: boolean;
          kind: string;
          price_satang: number;
          slug: string;
          sort_order?: number;
          stock_qty?: number;
          title: string;
          title_en?: string | null;
          updated_at?: string;
        };
        Update: {
          active?: boolean;
          character_type?: string | null;
          created_at?: string;
          description?: string;
          description_en?: string | null;
          image_path?: string | null;
          is_test?: boolean;
          kind?: string;
          price_satang?: number;
          slug?: string;
          sort_order?: number;
          stock_qty?: number;
          title?: string;
          title_en?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      admin_cancel_order: { Args: { p_order_id: string }; Returns: boolean };
      admin_members: {
        Args: { p_limit?: number; p_offset?: number; p_search?: string };
        Returns: {
          avatar_url: string;
          created_at: string;
          display_name: string;
          email: string;
          id: string;
          orders_paid: number;
          role: string;
          total_count: number;
        }[];
      };
      admin_overview: { Args: Record<PropertyKey, never>; Returns: Json };
      admin_refund_order: {
        Args: {
          p_amount: number;
          p_order_id: string;
          p_payment_intent: string;
          p_refund_id: string;
          p_restock: boolean;
        };
        Returns: boolean;
      };
      admin_set_role: {
        Args: { p_role: string; p_user: string };
        Returns: undefined;
      };
      admin_ship_order: {
        Args: { p_carrier: string; p_order_id: string; p_tracking: string };
        Returns: undefined;
      };
      coin_buy: {
        Args: { item: string };
        Returns: {
          balance: number;
        }[];
      };
      coin_checkin: {
        Args: Record<PropertyKey, never>;
        Returns: {
          added: number;
          balance: number;
          bonus: number;
          streak: number;
        }[];
      };
      coin_status: {
        Args: Record<PropertyKey, never>;
        Returns: {
          balance: number;
          checked_today: boolean;
          streak: number;
          week: string[];
        }[];
      };
      collect_record: {
        Args: { character_type?: string; content_id?: number; kind: string };
        Returns: {
          character_type: string;
          description: string | null;
          icon: string;
          id: string;
          image_url: string | null;
          name: string | null;
          rule: string;
          rule_value: number | null;
          slot: number;
        }[];
        SetofOptions: {
          from: "*";
          to: "collectibles";
          isOneToOne: false;
          isSetofReturn: true;
        };
      };
      collect_sync: {
        Args: Record<PropertyKey, never>;
        Returns: {
          collectible_id: string;
          current: number;
          earned_at: string;
          target: number;
        }[];
      };
      shop_attach_session: {
        Args: { p_order_id: string; p_session_id: string; p_url: string };
        Returns: boolean;
      };
      shop_cancel_my_order: { Args: { p_order_id: string }; Returns: boolean };
      shop_expire_order: {
        Args: { p_order_id: string; p_session_id: string };
        Returns: boolean;
      };
      shop_is_live: { Args: Record<PropertyKey, never>; Returns: boolean };
      shop_mark_paid: {
        Args: {
          p_address?: Json;
          p_amount_total: number;
          p_email?: string;
          p_name?: string;
          p_order_id: string;
          p_phone?: string;
          p_session_id: string;
        };
        Returns: string;
      };
      shop_place_order: {
        Args: { p_code?: string; p_items: Json };
        Returns: string;
      };
      shop_quote: { Args: { p_code?: string; p_items: Json }; Returns: Json };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
