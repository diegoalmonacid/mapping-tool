export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      graphql: {
        Args: { extensions?: Json; operationName?: string; query?: string; variables?: Json };
        Returns: Json;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  public: {
    Tables: {
      fields: {
        Row: {
          created_at: string;
          data_type: Database["public"]["Enums"]["field_data_type"];
          description: string | null;
          example: string | null;
          format_id: string;
          id: string;
          is_required: boolean;
          max_length: number | null;
          name: string;
          path: string;
          pattern: string | null;
          position: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          data_type?: Database["public"]["Enums"]["field_data_type"];
          description?: string | null;
          example?: string | null;
          format_id: string;
          id?: string;
          is_required?: boolean;
          max_length?: number | null;
          name: string;
          path: string;
          pattern?: string | null;
          position: number;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          data_type?: Database["public"]["Enums"]["field_data_type"];
          description?: string | null;
          example?: string | null;
          format_id?: string;
          id?: string;
          is_required?: boolean;
          max_length?: number | null;
          name?: string;
          path?: string;
          pattern?: string | null;
          position?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "fields_format_id_fkey";
            columns: ["format_id"];
            isOneToOne: false;
            referencedRelation: "formats";
            referencedColumns: ["id"];
          },
        ];
      };
      formats: {
        Row: {
          created_at: string;
          format_type: Database["public"]["Enums"]["format_type"];
          id: string;
          integration_id: string;
          side: Database["public"]["Enums"]["format_side"];
          system_name: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          format_type?: Database["public"]["Enums"]["format_type"];
          id?: string;
          integration_id: string;
          side: Database["public"]["Enums"]["format_side"];
          system_name: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          format_type?: Database["public"]["Enums"]["format_type"];
          id?: string;
          integration_id?: string;
          side?: Database["public"]["Enums"]["format_side"];
          system_name?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "formats_integration_id_fkey";
            columns: ["integration_id"];
            isOneToOne: false;
            referencedRelation: "integrations";
            referencedColumns: ["id"];
          },
        ];
      };
      integrations: {
        Row: {
          client_name: string;
          created_at: string;
          created_by: string | null;
          description: string | null;
          id: string;
          name: string;
          status: Database["public"]["Enums"]["integration_status"];
          status_changed_at: string;
          updated_at: string;
          version: number;
          workspace_id: string;
        };
        ComputedFields: never;
        Insert: {
          client_name: string;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          id?: string;
          name: string;
          status?: Database["public"]["Enums"]["integration_status"];
          status_changed_at?: string;
          updated_at?: string;
          version?: number;
          workspace_id: string;
        };
        Update: {
          client_name?: string;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          id?: string;
          name?: string;
          status?: Database["public"]["Enums"]["integration_status"];
          status_changed_at?: string;
          updated_at?: string;
          version?: number;
          workspace_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "integrations_workspace_id_fkey";
            columns: ["workspace_id"];
            isOneToOne: false;
            referencedRelation: "workspaces";
            referencedColumns: ["id"];
          },
        ];
      };
      workspace_members: {
        Row: {
          created_at: string;
          role: Database["public"]["Enums"]["workspace_role"];
          user_id: string;
          workspace_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          role?: Database["public"]["Enums"]["workspace_role"];
          user_id: string;
          workspace_id: string;
        };
        Update: {
          created_at?: string;
          role?: Database["public"]["Enums"]["workspace_role"];
          user_id?: string;
          workspace_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "workspace_members_workspace_id_fkey";
            columns: ["workspace_id"];
            isOneToOne: false;
            referencedRelation: "workspaces";
            referencedColumns: ["id"];
          },
        ];
      };
      workspaces: {
        Row: {
          created_at: string;
          id: string;
          name: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          name: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          name?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      create_integration: {
        Args: {
          p_client_name: string;
          p_description?: string;
          p_name: string;
          p_source_format?: Database["public"]["Enums"]["format_type"];
          p_source_system?: string;
          p_target_format?: Database["public"]["Enums"]["format_type"];
          p_target_system?: string;
          p_workspace_id: string;
        };
        Returns: string;
      };
      has_format_access: { Args: { p_format_id: string }; Returns: boolean };
      has_integration_access: { Args: { p_integration_id: string }; Returns: boolean };
      is_workspace_member: { Args: { ws: string }; Returns: boolean };
      reorder_fields: {
        Args: { p_format_id: string; p_ordered_ids: string[] };
        Returns: undefined;
      };
      update_integration: {
        Args: {
          p_client_name: string;
          p_description?: string;
          p_id: string;
          p_name: string;
          p_source_format?: Database["public"]["Enums"]["format_type"];
          p_source_system?: string;
          p_target_format?: Database["public"]["Enums"]["format_type"];
          p_target_system?: string;
        };
        Returns: undefined;
      };
    };
    Enums: {
      field_data_type:
        "string" | "integer" | "decimal" | "date" | "datetime" | "boolean" | "object" | "array";
      format_side: "source" | "target";
      format_type: "json" | "xml" | "csv" | "fixed_width" | "excel" | "other";
      integration_status: "draft" | "in_review" | "agreed";
      workspace_role: "owner" | "member";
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
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      field_data_type: [
        "string",
        "integer",
        "decimal",
        "date",
        "datetime",
        "boolean",
        "object",
        "array",
      ],
      format_side: ["source", "target"],
      format_type: ["json", "xml", "csv", "fixed_width", "excel", "other"],
      integration_status: ["draft", "in_review", "agreed"],
      workspace_role: ["owner", "member"],
    },
  },
} as const;
