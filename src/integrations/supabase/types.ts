export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      approvals: {
        Row: {
          acao: string
          approver_id: string
          comentario: string | null
          created_at: string
          id: string
          level: string
          request_id: string
        }
        ComputedFields: never
        Insert: {
          acao: string
          approver_id: string
          comentario?: string | null
          created_at?: string
          id?: string
          level: string
          request_id: string
        }
        Update: {
          acao?: string
          approver_id?: string
          comentario?: string | null
          created_at?: string
          id?: string
          level?: string
          request_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "approvals_approver_id_fkey"
            columns: ["approver_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "approvals_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "requests"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          acao: string
          actor_id: string | null
          created_at: string
          entidade: string
          entidade_id: string
          id: string
          payload: Json | null
        }
        ComputedFields: never
        Insert: {
          acao: string
          actor_id?: string | null
          created_at?: string
          entidade: string
          entidade_id: string
          id?: string
          payload?: Json | null
        }
        Update: {
          acao?: string
          actor_id?: string | null
          created_at?: string
          entidade?: string
          entidade_id?: string
          id?: string
          payload?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
        ]
      }
      calendar_sync_tokens: {
        Row: {
          access_count: number
          created_at: string
          id: string
          include_pending: boolean
          last_accessed_at: string | null
          person_id: string
          scope: string
          token: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_count?: number
          created_at?: string
          id?: string
          include_pending?: boolean
          last_accessed_at?: string | null
          person_id: string
          scope?: string
          token?: string
          updated_at?: string
        }
        Update: {
          access_count?: number
          created_at?: string
          id?: string
          include_pending?: boolean
          last_accessed_at?: string | null
          person_id?: string
          scope?: string
          token?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "calendar_sync_tokens_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
        ]
      }
      data_change_requests: {
        Row: {
          changes: NonNullable<Json>
          created_at: string
          id: string
          justification: string | null
          kind: string
          person_id: string
          requested_by: string
          review_notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          changes?: NonNullable<Json>
          created_at?: string
          id?: string
          justification?: string | null
          kind?: string
          person_id: string
          requested_by: string
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          changes?: NonNullable<Json>
          created_at?: string
          id?: string
          justification?: string | null
          kind?: string
          person_id?: string
          requested_by?: string
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "data_change_requests_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "data_change_requests_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "data_change_requests_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
        ]
      }
      engagement_points: {
        Row: {
          created_at: string
          id: string
          person_id: string
          points: number
          reason: Database["public"]["Enums"]["engagement_reason"]
          source_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          person_id: string
          points: number
          reason: Database["public"]["Enums"]["engagement_reason"]
          source_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          person_id?: string
          points?: number
          reason?: Database["public"]["Enums"]["engagement_reason"]
          source_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "engagement_points_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
        ]
      }
      external_directors: {
        Row: {
          area: string | null
          ativo: boolean
          created_at: string
          created_by: string | null
          id: string
          nome: string
          updated_at: string
          whatsapp: string
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          ativo?: boolean
          created_at?: string
          created_by?: string | null
          id?: string
          nome: string
          updated_at?: string
          whatsapp: string
        }
        Update: {
          area?: string | null
          ativo?: boolean
          created_at?: string
          created_by?: string | null
          id?: string
          nome?: string
          updated_at?: string
          whatsapp?: string
        }
        Relationships: [
          {
            foreignKeyName: "external_directors_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
        ]
      }
      external_feedback_attachments: {
        Row: {
          created_at: string
          external_url: string | null
          feedback_id: string
          file_name: string
          id: string
          kind: string
          mime_type: string | null
          size_bytes: number | null
          storage_path: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          external_url?: string | null
          feedback_id: string
          file_name: string
          id?: string
          kind?: string
          mime_type?: string | null
          size_bytes?: number | null
          storage_path?: string | null
        }
        Update: {
          created_at?: string
          external_url?: string | null
          feedback_id?: string
          file_name?: string
          id?: string
          kind?: string
          mime_type?: string | null
          size_bytes?: number | null
          storage_path?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "external_feedback_attachments_feedback_id_fkey"
            columns: ["feedback_id"]
            isOneToOne: false
            referencedRelation: "external_feedbacks"
            referencedColumns: ["id"]
          },
        ]
      }
      external_feedbacks: {
        Row: {
          author_id: string | null
          channel: string
          content: string
          created_at: string
          feedback_date: string
          id: string
          person_id: string
          stakeholder_name: string
          stakeholder_org: string | null
          tone: string
          updated_at: string
          visible_to_subject: boolean
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          channel?: string
          content: string
          created_at?: string
          feedback_date?: string
          id?: string
          person_id: string
          stakeholder_name: string
          stakeholder_org?: string | null
          tone?: string
          updated_at?: string
          visible_to_subject?: boolean
        }
        Update: {
          author_id?: string | null
          channel?: string
          content?: string
          created_at?: string
          feedback_date?: string
          id?: string
          person_id?: string
          stakeholder_name?: string
          stakeholder_org?: string | null
          tone?: string
          updated_at?: string
          visible_to_subject?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "external_feedbacks_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "external_feedbacks_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
        ]
      }
      feedback_reminder_cycles: {
        Row: {
          created_at: string
          cycle_start: string
          escalated_at: string | null
          id: string
          last_sent_at: string | null
          manager_id: string
          nudges_sent: number
          pending_never: number
          pending_overdue: number
          resolved_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          cycle_start: string
          escalated_at?: string | null
          id?: string
          last_sent_at?: string | null
          manager_id: string
          nudges_sent?: number
          pending_never?: number
          pending_overdue?: number
          resolved_at?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          cycle_start?: string
          escalated_at?: string | null
          id?: string
          last_sent_at?: string | null
          manager_id?: string
          nudges_sent?: number
          pending_never?: number
          pending_overdue?: number
          resolved_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "feedback_reminder_cycles_manager_id_fkey"
            columns: ["manager_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
        ]
      }
      feedback_reminder_settings: {
        Row: {
          created_at: string
          cycle_days: number
          enabled: boolean
          id: string
          max_nudges: number
          nudge_after_days: number
          overdue_days: number
          send_hour: number
          timezone: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          cycle_days?: number
          enabled?: boolean
          id?: string
          max_nudges?: number
          nudge_after_days?: number
          overdue_days?: number
          send_hour?: number
          timezone?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          cycle_days?: number
          enabled?: boolean
          id?: string
          max_nudges?: number
          nudge_after_days?: number
          overdue_days?: number
          send_hour?: number
          timezone?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "feedback_reminder_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
        ]
      }
      integration_settings: {
        Row: {
          configured_at: string | null
          configured_by: string | null
          email_enabled: boolean | null
          email_error_message: string | null
          email_from_address: string | null
          email_from_name: string | null
          email_status: string | null
          email_test_date: string | null
          figma_client_id: string | null
          figma_client_secret_set: boolean | null
          figma_enabled: boolean | null
          figma_error_message: string | null
          figma_redirect_uri: string | null
          figma_status: string | null
          figma_test_date: string | null
          id: string
          sheets_auto_sync: boolean | null
          sheets_enabled: boolean | null
          sheets_error_message: string | null
          sheets_id: string | null
          sheets_last_sync: string | null
          sheets_service_account_set: boolean | null
          sheets_status: string | null
          sheets_sync_frequency: string | null
          sheets_users_id: string | null
          slack_bot_token_set: boolean | null
          slack_channel_approvals: string | null
          slack_enabled: boolean | null
          slack_error_message: string | null
          slack_status: string | null
          slack_test_date: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          configured_at?: string | null
          configured_by?: string | null
          email_enabled?: boolean | null
          email_error_message?: string | null
          email_from_address?: string | null
          email_from_name?: string | null
          email_status?: string | null
          email_test_date?: string | null
          figma_client_id?: string | null
          figma_client_secret_set?: boolean | null
          figma_enabled?: boolean | null
          figma_error_message?: string | null
          figma_redirect_uri?: string | null
          figma_status?: string | null
          figma_test_date?: string | null
          id?: string
          sheets_auto_sync?: boolean | null
          sheets_enabled?: boolean | null
          sheets_error_message?: string | null
          sheets_id?: string | null
          sheets_last_sync?: string | null
          sheets_service_account_set?: boolean | null
          sheets_status?: string | null
          sheets_sync_frequency?: string | null
          sheets_users_id?: string | null
          slack_bot_token_set?: boolean | null
          slack_channel_approvals?: string | null
          slack_enabled?: boolean | null
          slack_error_message?: string | null
          slack_status?: string | null
          slack_test_date?: string | null
          updated_at?: string | null
        }
        Update: {
          configured_at?: string | null
          configured_by?: string | null
          email_enabled?: boolean | null
          email_error_message?: string | null
          email_from_address?: string | null
          email_from_name?: string | null
          email_status?: string | null
          email_test_date?: string | null
          figma_client_id?: string | null
          figma_client_secret_set?: boolean | null
          figma_enabled?: boolean | null
          figma_error_message?: string | null
          figma_redirect_uri?: string | null
          figma_status?: string | null
          figma_test_date?: string | null
          id?: string
          sheets_auto_sync?: boolean | null
          sheets_enabled?: boolean | null
          sheets_error_message?: string | null
          sheets_id?: string | null
          sheets_last_sync?: string | null
          sheets_service_account_set?: boolean | null
          sheets_status?: string | null
          sheets_sync_frequency?: string | null
          sheets_users_id?: string | null
          slack_bot_token_set?: boolean | null
          slack_channel_approvals?: string | null
          slack_enabled?: boolean | null
          slack_error_message?: string | null
          slack_status?: string | null
          slack_test_date?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      kudos: {
        Row: {
          category: Database["public"]["Enums"]["kudos_category"]
          created_at: string
          from_person_id: string | null
          from_slack_email: string | null
          from_slack_name: string | null
          from_slack_user_id: string | null
          id: string
          message: string
          pending_from: boolean
          pending_to: boolean
          slack_channel_posted: string | null
          to_person_id: string | null
          to_slack_email: string | null
          to_slack_name: string | null
          to_slack_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          category?: Database["public"]["Enums"]["kudos_category"]
          created_at?: string
          from_person_id?: string | null
          from_slack_email?: string | null
          from_slack_name?: string | null
          from_slack_user_id?: string | null
          id?: string
          message: string
          pending_from?: boolean
          pending_to?: boolean
          slack_channel_posted?: string | null
          to_person_id?: string | null
          to_slack_email?: string | null
          to_slack_name?: string | null
          to_slack_user_id?: string | null
        }
        Update: {
          category?: Database["public"]["Enums"]["kudos_category"]
          created_at?: string
          from_person_id?: string | null
          from_slack_email?: string | null
          from_slack_name?: string | null
          from_slack_user_id?: string | null
          id?: string
          message?: string
          pending_from?: boolean
          pending_to?: boolean
          slack_channel_posted?: string | null
          to_person_id?: string | null
          to_slack_email?: string | null
          to_slack_name?: string | null
          to_slack_user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "kudos_from_person_id_fkey"
            columns: ["from_person_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kudos_to_person_id_fkey"
            columns: ["to_person_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
        ]
      }
      leadership_report_links: {
        Row: {
          access_count: number
          channel: string
          created_at: string
          created_by: string | null
          expires_at: string
          external_director_id: string | null
          first_accessed_at: string | null
          id: string
          last_accessed_at: string | null
          manager_person_id: string | null
          recipient_name: string
          recipient_person_id: string | null
          recipient_phone: string | null
          revoked_at: string | null
          scope: string
          token: string
        }
        ComputedFields: never
        Insert: {
          access_count?: number
          channel?: string
          created_at?: string
          created_by?: string | null
          expires_at: string
          external_director_id?: string | null
          first_accessed_at?: string | null
          id?: string
          last_accessed_at?: string | null
          manager_person_id?: string | null
          recipient_name: string
          recipient_person_id?: string | null
          recipient_phone?: string | null
          revoked_at?: string | null
          scope?: string
          token?: string
        }
        Update: {
          access_count?: number
          channel?: string
          created_at?: string
          created_by?: string | null
          expires_at?: string
          external_director_id?: string | null
          first_accessed_at?: string | null
          id?: string
          last_accessed_at?: string | null
          manager_person_id?: string | null
          recipient_name?: string
          recipient_person_id?: string | null
          recipient_phone?: string | null
          revoked_at?: string | null
          scope?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "leadership_report_links_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leadership_report_links_external_director_id_fkey"
            columns: ["external_director_id"]
            isOneToOne: false
            referencedRelation: "external_directors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leadership_report_links_manager_person_id_fkey"
            columns: ["manager_person_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leadership_report_links_recipient_person_id_fkey"
            columns: ["recipient_person_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
        ]
      }
      medical_leaves: {
        Row: {
          affects_team_capacity: boolean
          created_at: string
          created_by: string | null
          end_date: string
          id: string
          justification: string | null
          person_id: string
          start_date: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          affects_team_capacity?: boolean
          created_at?: string
          created_by?: string | null
          end_date: string
          id?: string
          justification?: string | null
          person_id: string
          start_date: string
          status?: string
          updated_at?: string
        }
        Update: {
          affects_team_capacity?: boolean
          created_at?: string
          created_by?: string | null
          end_date?: string
          id?: string
          justification?: string | null
          person_id?: string
          start_date?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_medical_leaves_created_by"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_medical_leaves_person"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_preferences: {
        Row: {
          admin_actions_email: boolean
          admin_actions_slack: boolean
          birthday_email: boolean
          birthday_slack: boolean
          created_at: string
          feedback_reminders_email: boolean
          feedback_reminders_slack: boolean
          id: string
          person_id: string
          preferred_window_end: string
          preferred_window_start: string
          quiet_hours_end: string
          quiet_hours_start: string
          registration_reminders_slack: boolean
          request_updates_email: boolean
          request_updates_slack: boolean
          system_alerts_email: boolean
          system_alerts_slack: boolean
          timezone: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_actions_email?: boolean
          admin_actions_slack?: boolean
          birthday_email?: boolean
          birthday_slack?: boolean
          created_at?: string
          feedback_reminders_email?: boolean
          feedback_reminders_slack?: boolean
          id?: string
          person_id: string
          preferred_window_end?: string
          preferred_window_start?: string
          quiet_hours_end?: string
          quiet_hours_start?: string
          registration_reminders_slack?: boolean
          request_updates_email?: boolean
          request_updates_slack?: boolean
          system_alerts_email?: boolean
          system_alerts_slack?: boolean
          timezone?: string
          updated_at?: string
        }
        Update: {
          admin_actions_email?: boolean
          admin_actions_slack?: boolean
          birthday_email?: boolean
          birthday_slack?: boolean
          created_at?: string
          feedback_reminders_email?: boolean
          feedback_reminders_slack?: boolean
          id?: string
          person_id?: string
          preferred_window_end?: string
          preferred_window_start?: string
          quiet_hours_end?: string
          quiet_hours_start?: string
          registration_reminders_slack?: boolean
          request_updates_email?: boolean
          request_updates_slack?: boolean
          system_alerts_email?: boolean
          system_alerts_slack?: boolean
          timezone?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_preferences_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: true
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
        ]
      }
      offboarding_requests: {
        Row: {
          admin_at: string | null
          admin_id: string | null
          admin_notes: string | null
          created_at: string
          director_at: string | null
          director_id: string | null
          director_notes: string | null
          id: string
          last_day: string | null
          new_manager_id: string | null
          person_id: string
          reason: string
          requested_by: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_at?: string | null
          admin_id?: string | null
          admin_notes?: string | null
          created_at?: string
          director_at?: string | null
          director_id?: string | null
          director_notes?: string | null
          id?: string
          last_day?: string | null
          new_manager_id?: string | null
          person_id: string
          reason: string
          requested_by: string
          status?: string
          updated_at?: string
        }
        Update: {
          admin_at?: string | null
          admin_id?: string | null
          admin_notes?: string | null
          created_at?: string
          director_at?: string | null
          director_id?: string | null
          director_notes?: string | null
          id?: string
          last_day?: string | null
          new_manager_id?: string | null
          person_id?: string
          reason?: string
          requested_by?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "offboarding_requests_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "offboarding_requests_director_id_fkey"
            columns: ["director_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "offboarding_requests_new_manager_id_fkey"
            columns: ["new_manager_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "offboarding_requests_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "offboarding_requests_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_day_change_requests: {
        Row: {
          created_at: string
          current_day: number | null
          effective_from: string | null
          id: string
          justification: string | null
          person_id: string
          requested_day: number
          review_notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          current_day?: number | null
          effective_from?: string | null
          id?: string
          justification?: string | null
          person_id: string
          requested_day: number
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          current_day?: number | null
          effective_from?: string | null
          id?: string
          justification?: string | null
          person_id?: string
          requested_day?: number
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_day_change_requests_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_day_change_requests_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
        ]
      }
      peer_review_pairs: {
        Row: {
          completed_at: string | null
          created_at: string
          dimension: string | null
          id: string
          reminders_sent_count: number
          reviewer_id: string
          run_id: string
          sent_at: string | null
          slack_channel: string | null
          slack_message_ts: string | null
          subject_id: string
          survey_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          dimension?: string | null
          id?: string
          reminders_sent_count?: number
          reviewer_id: string
          run_id: string
          sent_at?: string | null
          slack_channel?: string | null
          slack_message_ts?: string | null
          subject_id: string
          survey_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          dimension?: string | null
          id?: string
          reminders_sent_count?: number
          reviewer_id?: string
          run_id?: string
          sent_at?: string | null
          slack_channel?: string | null
          slack_message_ts?: string | null
          subject_id?: string
          survey_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "peer_review_pairs_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peer_review_pairs_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "pulse_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peer_review_pairs_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peer_review_pairs_survey_id_fkey"
            columns: ["survey_id"]
            isOneToOne: false
            referencedRelation: "pulse_surveys"
            referencedColumns: ["id"]
          },
        ]
      }
      pending_people: {
        Row: {
          cargo: string | null
          created_at: string | null
          created_by: string | null
          data_admissao: string | null
          data_contrato: string | null
          data_nascimento: string | null
          dia_pagamento: number | null
          director_notes: string | null
          email: string | null
          email_pessoal: string | null
          gestor_id: string | null
          id: string
          last_slack_request_at: string | null
          local: string | null
          modelo_contrato: string | null
          nome: string
          papel: string
          rejection_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          slack_request_count: number
          slack_user_id: string | null
          source: string
          status: string
          sub_time: string | null
        }
        ComputedFields: never
        Insert: {
          cargo?: string | null
          created_at?: string | null
          created_by?: string | null
          data_admissao?: string | null
          data_contrato?: string | null
          data_nascimento?: string | null
          dia_pagamento?: number | null
          director_notes?: string | null
          email?: string | null
          email_pessoal?: string | null
          gestor_id?: string | null
          id?: string
          last_slack_request_at?: string | null
          local?: string | null
          modelo_contrato?: string | null
          nome: string
          papel?: string
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          slack_request_count?: number
          slack_user_id?: string | null
          source?: string
          status?: string
          sub_time?: string | null
        }
        Update: {
          cargo?: string | null
          created_at?: string | null
          created_by?: string | null
          data_admissao?: string | null
          data_contrato?: string | null
          data_nascimento?: string | null
          dia_pagamento?: number | null
          director_notes?: string | null
          email?: string | null
          email_pessoal?: string | null
          gestor_id?: string | null
          id?: string
          last_slack_request_at?: string | null
          local?: string | null
          modelo_contrato?: string | null
          nome?: string
          papel?: string
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          slack_request_count?: number
          slack_user_id?: string | null
          source?: string
          status?: string
          sub_time?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pending_people_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pending_people_gestor_id_fkey"
            columns: ["gestor_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pending_people_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
        ]
      }
      people: {
        Row: {
          ativo: boolean | null
          cargo: string | null
          created_at: string | null
          data_admissao: string | null
          data_contrato: string | null
          data_nascimento: string | null
          dia_pagamento: number | null
          email: string
          email_pessoal: string | null
          gestor_direto_email: string | null
          gestor_id: string | null
          id: string
          is_admin: boolean | null
          local: string | null
          maternity_extension_days: number | null
          modelo_contrato: string | null
          nome: string
          papel: string | null
          profile_completed_at: string | null
          slack_user_id: string | null
          sub_time: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          cargo?: string | null
          created_at?: string | null
          data_admissao?: string | null
          data_contrato?: string | null
          data_nascimento?: string | null
          dia_pagamento?: number | null
          email: string
          email_pessoal?: string | null
          gestor_direto_email?: string | null
          gestor_id?: string | null
          id: string
          is_admin?: boolean | null
          local?: string | null
          maternity_extension_days?: number | null
          modelo_contrato?: string | null
          nome: string
          papel?: string | null
          profile_completed_at?: string | null
          slack_user_id?: string | null
          sub_time?: string | null
          updated_at?: string | null
        }
        Update: {
          ativo?: boolean | null
          cargo?: string | null
          created_at?: string | null
          data_admissao?: string | null
          data_contrato?: string | null
          data_nascimento?: string | null
          dia_pagamento?: number | null
          email?: string
          email_pessoal?: string | null
          gestor_direto_email?: string | null
          gestor_id?: string | null
          id?: string
          is_admin?: boolean | null
          local?: string | null
          maternity_extension_days?: number | null
          modelo_contrato?: string | null
          nome?: string
          papel?: string | null
          profile_completed_at?: string | null
          slack_user_id?: string | null
          sub_time?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          id: string
          person_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          person_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          person_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: true
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
        ]
      }
      pulse_questions: {
        Row: {
          created_at: string
          criteria_level: string | null
          id: string
          position: number
          question_text: string
          question_type: string
          required: boolean
          survey_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          criteria_level?: string | null
          id?: string
          position?: number
          question_text: string
          question_type: string
          required?: boolean
          survey_id: string
        }
        Update: {
          created_at?: string
          criteria_level?: string | null
          id?: string
          position?: number
          question_text?: string
          question_type?: string
          required?: boolean
          survey_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pulse_questions_survey_id_fkey"
            columns: ["survey_id"]
            isOneToOne: false
            referencedRelation: "pulse_surveys"
            referencedColumns: ["id"]
          },
        ]
      }
      pulse_responses: {
        Row: {
          id: string
          last_event_at: number | null
          last_event_id: string | null
          question_id: string
          respondent_id: string
          run_id: string
          scale_value: number | null
          slack_message_ts: string | null
          subject_id: string | null
          submitted_at: string
          text_value: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          last_event_at?: number | null
          last_event_id?: string | null
          question_id: string
          respondent_id: string
          run_id: string
          scale_value?: number | null
          slack_message_ts?: string | null
          subject_id?: string | null
          submitted_at?: string
          text_value?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          last_event_at?: number | null
          last_event_id?: string | null
          question_id?: string
          respondent_id?: string
          run_id?: string
          scale_value?: number | null
          slack_message_ts?: string | null
          subject_id?: string | null
          submitted_at?: string
          text_value?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pulse_responses_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "pulse_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pulse_responses_respondent_id_fkey"
            columns: ["respondent_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pulse_responses_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "pulse_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pulse_responses_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
        ]
      }
      pulse_run_recipients: {
        Row: {
          id: string
          pairs_completed: number
          pairs_total: number
          person_id: string
          reminders_sent_count: number
          responded_at: string | null
          run_id: string
          sent_at: string
          slack_channel: string | null
          slack_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          pairs_completed?: number
          pairs_total?: number
          person_id: string
          reminders_sent_count?: number
          responded_at?: string | null
          run_id: string
          sent_at?: string
          slack_channel?: string | null
          slack_user_id?: string | null
        }
        Update: {
          id?: string
          pairs_completed?: number
          pairs_total?: number
          person_id?: string
          reminders_sent_count?: number
          responded_at?: string | null
          run_id?: string
          sent_at?: string
          slack_channel?: string | null
          slack_user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pulse_run_recipients_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pulse_run_recipients_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "pulse_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      pulse_runs: {
        Row: {
          canonical_run_id: string | null
          canonical_week: string | null
          deadline_at: string | null
          dispatch_lease_token: string | null
          dispatch_lease_until: string | null
          dispatched_at: string
          error_message: string | null
          id: string
          peer_pairing_strategy: string | null
          peer_reviews_per_reviewer: number | null
          recipients_count: number
          reminders_sent_at: string[]
          responses_count: number
          status: string
          survey_id: string
        }
        ComputedFields: never
        Insert: {
          canonical_run_id?: string | null
          canonical_week?: string | null
          deadline_at?: string | null
          dispatch_lease_token?: string | null
          dispatch_lease_until?: string | null
          dispatched_at?: string
          error_message?: string | null
          id?: string
          peer_pairing_strategy?: string | null
          peer_reviews_per_reviewer?: number | null
          recipients_count?: number
          reminders_sent_at?: string[]
          responses_count?: number
          status?: string
          survey_id: string
        }
        Update: {
          canonical_run_id?: string | null
          canonical_week?: string | null
          deadline_at?: string | null
          dispatch_lease_token?: string | null
          dispatch_lease_until?: string | null
          dispatched_at?: string
          error_message?: string | null
          id?: string
          peer_pairing_strategy?: string | null
          peer_reviews_per_reviewer?: number | null
          recipients_count?: number
          reminders_sent_at?: string[]
          responses_count?: number
          status?: string
          survey_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pulse_runs_canonical_run_id_fkey"
            columns: ["canonical_run_id"]
            isOneToOne: false
            referencedRelation: "pulse_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pulse_runs_survey_id_fkey"
            columns: ["survey_id"]
            isOneToOne: false
            referencedRelation: "pulse_surveys"
            referencedColumns: ["id"]
          },
        ]
      }
      pulse_surveys: {
        Row: {
          active: boolean
          anonymous: boolean
          contract_filter: string
          created_at: string
          created_by: string
          description: string | null
          evaluation_format: string | null
          frequency: string
          id: string
          kind: Database["public"]["Enums"]["pulse_kind"]
          kudos_categories:
            | Database["public"]["Enums"]["kudos_category"][]
            | null
          kudos_channel: string | null
          last_run_at: string | null
          next_run_at: string | null
          notify_include_text_responses: boolean
          notify_manager_on_negative: boolean
          notify_manager_on_positive: boolean
          notify_negative_threshold: number
          notify_positive_threshold: number
          peer_anonymous: boolean
          peer_fixed_pairs: Json | null
          peer_pairing_strategy: string
          peer_reviews_per_reviewer: number
          prompt_text: string | null
          reminder_enabled: boolean
          reminder_offsets_hours: number[]
          response_deadline_hours: number | null
          target_person_ids: string[] | null
          target_scope: string
          target_team_id: string | null
          target_team_ids: string[] | null
          title: string
          tone: Database["public"]["Enums"]["pulse_tone"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          anonymous?: boolean
          contract_filter?: string
          created_at?: string
          created_by: string
          description?: string | null
          evaluation_format?: string | null
          frequency?: string
          id?: string
          kind?: Database["public"]["Enums"]["pulse_kind"]
          kudos_categories?:
            | Database["public"]["Enums"]["kudos_category"][]
            | null
          kudos_channel?: string | null
          last_run_at?: string | null
          next_run_at?: string | null
          notify_include_text_responses?: boolean
          notify_manager_on_negative?: boolean
          notify_manager_on_positive?: boolean
          notify_negative_threshold?: number
          notify_positive_threshold?: number
          peer_anonymous?: boolean
          peer_fixed_pairs?: Json | null
          peer_pairing_strategy?: string
          peer_reviews_per_reviewer?: number
          prompt_text?: string | null
          reminder_enabled?: boolean
          reminder_offsets_hours?: number[]
          response_deadline_hours?: number | null
          target_person_ids?: string[] | null
          target_scope?: string
          target_team_id?: string | null
          target_team_ids?: string[] | null
          title: string
          tone?: Database["public"]["Enums"]["pulse_tone"]
          updated_at?: string
        }
        Update: {
          active?: boolean
          anonymous?: boolean
          contract_filter?: string
          created_at?: string
          created_by?: string
          description?: string | null
          evaluation_format?: string | null
          frequency?: string
          id?: string
          kind?: Database["public"]["Enums"]["pulse_kind"]
          kudos_categories?:
            | Database["public"]["Enums"]["kudos_category"][]
            | null
          kudos_channel?: string | null
          last_run_at?: string | null
          next_run_at?: string | null
          notify_include_text_responses?: boolean
          notify_manager_on_negative?: boolean
          notify_manager_on_positive?: boolean
          notify_negative_threshold?: number
          notify_positive_threshold?: number
          peer_anonymous?: boolean
          peer_fixed_pairs?: Json | null
          peer_pairing_strategy?: string
          peer_reviews_per_reviewer?: number
          prompt_text?: string | null
          reminder_enabled?: boolean
          reminder_offsets_hours?: number[]
          response_deadline_hours?: number | null
          target_person_ids?: string[] | null
          target_scope?: string
          target_team_id?: string | null
          target_team_ids?: string[] | null
          title?: string
          tone?: Database["public"]["Enums"]["pulse_tone"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pulse_surveys_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
        ]
      }
      pulse_weekly_repair_audit: {
        Row: {
          batch: string
          canonical_run_id: string
          created_at: string
          id: string
          previous_row: NonNullable<Json>
          row_id: string
          table_name: string
        }
        ComputedFields: never
        Insert: {
          batch?: string
          canonical_run_id: string
          created_at?: string
          id?: string
          previous_row: NonNullable<Json>
          row_id: string
          table_name: string
        }
        Update: {
          batch?: string
          canonical_run_id?: string
          created_at?: string
          id?: string
          previous_row?: NonNullable<Json>
          row_id?: string
          table_name?: string
        }
        Relationships: []
      }
      requests: {
        Row: {
          admin_observations: string | null
          conflito_flag: boolean | null
          conflito_refs: string | null
          contract_exception_justification: string | null
          created_at: string
          data_prevista_parto: string | null
          dias_abono: number | null
          fim: string | null
          id: string
          inicio: string | null
          is_contract_exception: boolean | null
          is_historical: boolean
          justificativa: string | null
          original_channel: string | null
          original_created_at: string | null
          portal_rh_solicitado: boolean | null
          requester_id: string
          solicita_13: boolean
          status: string
          tipo: string
          tipo_ferias: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_observations?: string | null
          conflito_flag?: boolean | null
          conflito_refs?: string | null
          contract_exception_justification?: string | null
          created_at?: string
          data_prevista_parto?: string | null
          dias_abono?: number | null
          fim?: string | null
          id?: string
          inicio?: string | null
          is_contract_exception?: boolean | null
          is_historical?: boolean
          justificativa?: string | null
          original_channel?: string | null
          original_created_at?: string | null
          portal_rh_solicitado?: boolean | null
          requester_id: string
          solicita_13?: boolean
          status?: string
          tipo: string
          tipo_ferias?: string | null
          updated_at?: string
        }
        Update: {
          admin_observations?: string | null
          conflito_flag?: boolean | null
          conflito_refs?: string | null
          contract_exception_justification?: string | null
          created_at?: string
          data_prevista_parto?: string | null
          dias_abono?: number | null
          fim?: string | null
          id?: string
          inicio?: string | null
          is_contract_exception?: boolean | null
          is_historical?: boolean
          justificativa?: string | null
          original_channel?: string | null
          original_created_at?: string | null
          portal_rh_solicitado?: boolean | null
          requester_id?: string
          solicita_13?: boolean
          status?: string
          tipo?: string
          tipo_ferias?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "requests_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
        ]
      }
      special_approvals: {
        Row: {
          approved_despite_medical_leave: boolean
          created_at: string
          director_id: string | null
          director_notification_date: string | null
          id: string
          justification: string
          manager_approval_date: string
          manager_id: string
          medical_leave_id: string
          request_id: string
        }
        ComputedFields: never
        Insert: {
          approved_despite_medical_leave?: boolean
          created_at?: string
          director_id?: string | null
          director_notification_date?: string | null
          id?: string
          justification: string
          manager_approval_date?: string
          manager_id: string
          medical_leave_id: string
          request_id: string
        }
        Update: {
          approved_despite_medical_leave?: boolean
          created_at?: string
          director_id?: string | null
          director_notification_date?: string | null
          id?: string
          justification?: string
          manager_approval_date?: string
          manager_id?: string
          medical_leave_id?: string
          request_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_special_approvals_director"
            columns: ["director_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_special_approvals_manager"
            columns: ["manager_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_special_approvals_medical_leave"
            columns: ["medical_leave_id"]
            isOneToOne: false
            referencedRelation: "medical_leaves"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_special_approvals_request"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "requests"
            referencedColumns: ["id"]
          },
        ]
      }
      system_settings: {
        Row: {
          created_at: string
          key: string
          updated_at: string
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          key: string
          updated_at?: string
          updated_by?: string | null
          value: NonNullable<Json>
        }
        Update: {
          created_at?: string
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "system_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
        ]
      }
      team_capacity_alerts: {
        Row: {
          affected_people_count: number
          alert_status: string
          created_at: string
          director_notified_at: string | null
          id: string
          medical_leave_id: string | null
          medical_leave_person_id: string
          period_end: string
          period_start: string
          team_id: string
        }
        ComputedFields: never
        Insert: {
          affected_people_count?: number
          alert_status?: string
          created_at?: string
          director_notified_at?: string | null
          id?: string
          medical_leave_id?: string | null
          medical_leave_person_id: string
          period_end: string
          period_start: string
          team_id: string
        }
        Update: {
          affected_people_count?: number
          alert_status?: string
          created_at?: string
          director_notified_at?: string | null
          id?: string
          medical_leave_id?: string | null
          medical_leave_person_id?: string
          period_end?: string
          period_start?: string
          team_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_team_capacity_alerts_medical_leave"
            columns: ["medical_leave_id"]
            isOneToOne: false
            referencedRelation: "medical_leaves"
            referencedColumns: ["id"]
          },
        ]
      }
      teams: {
        Row: {
          ativo: boolean
          created_at: string
          id: string
          min_capacity_pct: number
          nome: string
          overlap_alert_threshold: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          id?: string
          min_capacity_pct?: number
          nome: string
          overlap_alert_threshold?: number
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          id?: string
          min_capacity_pct?: number
          nome?: string
          overlap_alert_threshold?: number
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      vacation_balances: {
        Row: {
          accrued_days: number
          balance_days: number
          contract_anniversary: string | null
          created_at: string
          id: string
          manual_justification: string | null
          person_id: string
          updated_at: string
          updated_by: string | null
          used_days: number
          year: number
        }
        ComputedFields: never
        Insert: {
          accrued_days?: number
          balance_days?: number
          contract_anniversary?: string | null
          created_at?: string
          id?: string
          manual_justification?: string | null
          person_id: string
          updated_at?: string
          updated_by?: string | null
          used_days?: number
          year: number
        }
        Update: {
          accrued_days?: number
          balance_days?: number
          contract_anniversary?: string | null
          created_at?: string
          id?: string
          manual_justification?: string | null
          person_id?: string
          updated_at?: string
          updated_by?: string | null
          used_days?: number
          year?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      approve_pending_person:
        | {
            Args: {
              p_cargo?: string
              p_data_contrato?: string
              p_data_nascimento?: string
              p_dia_pagamento?: number
              p_director_notes?: string
              p_email?: string
              p_gestor_id?: string
              p_local?: string
              p_modelo_contrato?: string
              p_nome?: string
              p_pending_id: string
              p_reviewer_id: string
              p_sub_time?: string
            }
            Returns: Json
          }
        | {
            Args: {
              p_cargo?: string
              p_data_contrato?: string
              p_data_nascimento?: string
              p_dia_pagamento?: number
              p_director_notes?: string
              p_email?: string
              p_email_pessoal?: string
              p_gestor_id?: string
              p_local?: string
              p_modelo_contrato?: string
              p_nome?: string
              p_pending_id: string
              p_reviewer_id: string
              p_sub_time?: string
            }
            Returns: Json
          }
      award_points: {
        Args: {
          p_person_id: string
          p_points: number
          p_reason: Database["public"]["Enums"]["engagement_reason"]
          p_source_id?: string
        }
        Returns: string
      }
      calendar_scope_allowed: {
        Args: { _person_id: string; _scope: string }
        Returns: boolean
      }
      can_link_profile_to_person: {
        Args: { _person_id: string }
        Returns: boolean
      }
      can_manage_person_feedback: {
        Args: { _person_id: string }
        Returns: boolean
      }
      can_review_data_change: { Args: { _person_id: string }; Returns: boolean }
      can_view_evaluation: {
        Args: { _subject_id: string; _survey_id: string }
        Returns: boolean
      }
      cancel_data_change: { Args: { p_request_id: string }; Returns: Json }
      cancel_offboarding: { Args: { p_request_id: string }; Returns: Json }
      cancel_payment_day_change: {
        Args: { p_request_id: string }
        Returns: Json
      }
      claim_weekly_pulse_dispatch: {
        Args: { p_run_id: string; p_token: string }
        Returns: boolean
      }
      cleanup_orphan_profiles: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      complete_own_profile:
        | {
            Args: {
              p_cargo: string
              p_data_contrato: string
              p_data_nascimento: string
              p_dia_pagamento?: number
              p_local: string
              p_modelo_contrato: string
              p_sub_time: string
            }
            Returns: Json
          }
        | {
            Args: {
              p_cargo: string
              p_corporate_email?: string
              p_data_contrato: string
              p_data_nascimento: string
              p_dia_pagamento?: number
              p_local: string
              p_modelo_contrato: string
              p_sub_time: string
            }
            Returns: Json
          }
        | {
            Args: {
              p_cargo: string
              p_corporate_email?: string
              p_data_contrato: string
              p_data_nascimento: string
              p_dia_pagamento?: number
              p_email_pessoal?: string
              p_local: string
              p_modelo_contrato: string
              p_sub_time: string
            }
            Returns: Json
          }
      create_leadership_report_link: {
        Args: {
          p_channel?: string
          p_days?: number
          p_external_director_id?: string
          p_manager_person_id?: string
          p_recipient_name: string
          p_recipient_person_id?: string
          p_recipient_phone?: string
          p_scope: string
        }
        Returns: {
          expires_at: string
          id: string
          token: string
        }[]
      }
      current_person_id: { Args: Record<PropertyKey, never>; Returns: string }
      deactivate_person: {
        Args: {
          p_justification?: string
          p_new_manager_id?: string
          p_person_id: string
        }
        Returns: Json
      }
      delete_person_permanently: {
        Args: {
          p_justification?: string
          p_new_manager_id?: string
          p_person_id: string
        }
        Returns: Json
      }
      ensure_weekly_pulse_run: {
        Args: {
          p_at: string
          p_deadline?: string
          p_recipients?: number
          p_survey_id: string
        }
        Returns: {
          canonical_run_id: string | null
          canonical_week: string | null
          deadline_at: string | null
          dispatch_lease_token: string | null
          dispatch_lease_until: string | null
          dispatched_at: string
          error_message: string | null
          id: string
          peer_pairing_strategy: string | null
          peer_reviews_per_reviewer: number | null
          recipients_count: number
          reminders_sent_at: string[]
          responses_count: number
          status: string
          survey_id: string
        }
        SetofOptions: {
          from: "*"
          to: "pulse_runs"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      evaluation_level: { Args: { _papel: string }; Returns: string }
      finish_weekly_pulse_dispatch: {
        Args: { p_run_id: string; p_token: string }
        Returns: undefined
      }
      get_active_people_for_kudos: {
        Args: Record<PropertyKey, never>
        Returns: {
          id: string
          nome: string
          sub_time: string
        }[]
      }
      get_active_people_for_signup: {
        Args: Record<PropertyKey, never>
        Returns: {
          email: string
          id: string
          nome: string
        }[]
      }
      get_calendar_feed: { Args: { p_token: string }; Returns: Json }
      get_director_emails: {
        Args: Record<PropertyKey, never>
        Returns: {
          email: string
        }[]
      }
      get_engagement_leaderboard: {
        Args: { p_period?: string; p_scope?: string }
        Returns: {
          nome: string
          person_id: string
          sub_time: string
          total_points: number
        }[]
      }
      get_engagement_monthly_contributors: {
        Args: { p_month: string; p_scope?: string }
        Returns: {
          author_id: string
          author_name: string
          feedbacks: number
          last_at: string
        }[]
      }
      get_engagement_monthly_report: {
        Args: { p_month: string; p_scope?: string }
        Returns: {
          external_feedbacks: number
          kudos_given: number
          kudos_received: number
          last_activity_at: string
          nome: string
          peer_feedbacks: number
          person_id: string
          sub_time: string
          total: number
        }[]
      }
      get_engagement_team_summary:
        | {
            Args: { p_month: string; p_scope?: string }
            Returns: {
              avg_per_person: number
              external_feedbacks: number
              kudos: number
              peer_feedbacks: number
              people_count: number
              sub_time: string
              total: number
            }[]
          }
        | {
            Args: { p_include_team?: string; p_month: string; p_scope?: string }
            Returns: {
              avg_per_person: number
              external_feedbacks: number
              kudos: number
              peer_feedbacks: number
              people_count: number
              sub_time: string
              total: number
            }[]
          }
      get_evaluation_comments: {
        Args: { p_run_id?: string; p_subject_id: string; p_survey_id: string }
        Returns: {
          author_label: string
          dimension: string
          question_text: string
          submitted_at: string
          text_value: string
        }[]
      }
      get_evaluation_matrix: {
        Args: { p_run_id?: string; p_survey_id: string }
        Returns: {
          avg_score: number
          dimension: string
          modelo_contrato: string
          n_scores: number
          pairs_done: number
          pairs_total: number
          papel: string
          question_id: string
          question_position: number
          question_text: string
          sub_time: string
          subject_id: string
          subject_nome: string
        }[]
      }
      get_feedback_collection_pending: {
        Args: { p_overdue_days?: number }
        Returns: {
          bucket: string
          last_feedback_at: string
          manager_email: string
          manager_id: string
          manager_name: string
          person_id: string
          person_name: string
        }[]
      }
      get_feedback_coverage_by_author: {
        Args: { p_since?: string }
        Returns: {
          author_id: string
          author_label: string
          feedbacks: number
          last_at: string
          person_id: string
          person_name: string
        }[]
      }
      get_figma_login_status: {
        Args: Record<PropertyKey, never>
        Returns: {
          figma_enabled: boolean
          figma_status: string
        }[]
      }
      get_kudos_feed: {
        Args: { p_limit?: number }
        Returns: {
          category: Database["public"]["Enums"]["kudos_category"]
          created_at: string
          from_person_id: string
          from_person_nome: string
          from_slack_name: string
          from_slack_user_id: string
          id: string
          message: string
          pending_from: boolean
          pending_to: boolean
          recipient_dm_error: string
          recipient_dm_status: string
          slack_channel_posted: string
          to_person_id: string
          to_person_nome: string
          to_slack_name: string
          to_slack_user_id: string
        }[]
      }
      get_leadership_report: {
        Args: { p_month?: string; p_token: string }
        Returns: Json
      }
      get_manager_deletion_impact: {
        Args: { p_person_id: string }
        Returns: Json
      }
      get_people_in_my_feedback_scope: {
        Args: Record<PropertyKey, never>
        Returns: {
          ativo: boolean
          cargo: string
          id: string
          nome: string
          sub_time: string
        }[]
      }
      get_person_feedback_timeline: {
        Args: { p_person_id: string; p_since?: string }
        Returns: {
          attachments: Json
          author_label: string
          content: string
          id: string
          kind: string
          occurred_at: string
          tag: string
          title: string
          visible_to_subject: boolean
        }[]
      }
      get_person_weekly_wellbeing: {
        Args: { p_person_id: string; p_weeks?: number }
        Returns: Json
      }
      get_pulse_checkin_averages: {
        Args: Record<PropertyKey, never>
        Returns: {
          checkin_avg: number
          checkin_count: number
          checkout_avg: number
          checkout_count: number
        }[]
      }
      get_pulse_checkin_averages_v2: {
        Args: Record<PropertyKey, never>
        Returns: {
          month_checkin_avg: number
          month_checkin_count: number
          month_checkout_avg: number
          month_checkout_count: number
          week_checkin_avg: number
          week_checkin_count: number
          week_checkin_start: string
          week_checkout_avg: number
          week_checkout_count: number
          week_checkout_start: string
        }[]
      }
      get_pulse_responses_safe: {
        Args: { p_survey_id: string }
        Returns: {
          anonymous_label: string
          id: string
          question_id: string
          respondent_id: string
          respondent_name: string
          run_id: string
          scale_value: number
          sub_time: string
          submitted_at: string
          survey_id: string
          text_value: string
        }[]
      }
      get_pulse_survey_teams: {
        Args: { p_survey_id: string }
        Returns: {
          response_count: number
          sub_time: string
        }[]
      }
      get_pulse_weekly_trend: {
        Args: {
          p_question_id?: string
          p_sub_time?: string
          p_survey_id: string
          p_weeks?: number
        }
        Returns: {
          avg_value: number
          respondent_count: number
          response_count: number
          week_start: string
        }[]
      }
      get_vacation_summary: {
        Args: { p_year?: number }
        Returns: {
          accumulated_vacations: number
          average_balance: number
          total_people: number
          without_contract: number
        }[]
      }
      get_wellbeing_report: {
        Args: { p_sub_time?: string; p_weeks?: number }
        Returns: Json
      }
      get_wellbeing_team_weekly: {
        Args: { p_sub_time?: string; p_weeks?: number }
        Returns: {
          avg_value: number
          kind: string
          recipients_count: number
          respondent_count: number
          response_count: number
          sub_time: string
          week_start: string
        }[]
      }
      has_direct_reports: { Args: { _person_id: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_active_team: { Args: { _nome: string }; Returns: boolean }
      is_admin_or_director: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      is_current_user_admin: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      is_final_approver_for: { Args: { _request_id: string }; Returns: boolean }
      is_gerente_only: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_in_my_manager_scope: { Args: { _person_id: string }; Returns: boolean }
      is_manager_level: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_team_final_approver_of_person: {
        Args: { _person_id: string }
        Returns: boolean
      }
      is_weekly_wellbeing: { Args: { p_survey_id: string }; Returns: boolean }
      link_profile_personal_email: {
        Args: { p_person_id: string }
        Returns: Json
      }
      link_profile_with_figma_email: {
        Args: { p_figma_email: string; p_person_id: string }
        Returns: Json
      }
      mark_profile_completed: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      merge_pending_into_person: {
        Args: { _pending_id: string; _person_id: string }
        Returns: undefined
      }
      reassign_and_delete_person: {
        Args: {
          p_justification?: string
          p_new_manager_id: string
          p_person_id: string
        }
        Returns: Json
      }
      recalculate_vacation_balance: {
        Args: { p_person_id: string; p_year?: number }
        Returns: {
          accrued_days: number
          balance_days: number
          contract_anniversary: string
          person_id: string
          used_days: number
          year: number
        }[]
      }
      reject_pending_person: {
        Args: {
          p_pending_id: string
          p_rejection_reason: string
          p_reviewer_id: string
        }
        Returns: Json
      }
      request_data_change: {
        Args: {
          p_changes: Json
          p_justification?: string
          p_kind?: string
          p_person_id: string
        }
        Returns: Json
      }
      request_offboarding: {
        Args: {
          p_last_day?: string
          p_new_manager_id?: string
          p_person_id: string
          p_reason: string
        }
        Returns: Json
      }
      request_payment_day_change: {
        Args: { p_justification?: string; p_requested_day: number }
        Returns: Json
      }
      resolve_pulse_response_target: {
        Args: { p_event_at: string; p_question_id: string; p_run_id: string }
        Returns: Json
      }
      review_data_change: {
        Args: { p_approve: boolean; p_notes?: string; p_request_id: string }
        Returns: Json
      }
      review_offboarding: {
        Args: { p_approve: boolean; p_notes?: string; p_request_id: string }
        Returns: Json
      }
      review_payment_day_change: {
        Args: { p_approve: boolean; p_notes?: string; p_request_id: string }
        Returns: Json
      }
      save_calendar_sync: {
        Args: {
          p_include_pending?: boolean
          p_rotate?: boolean
          p_scope: string
        }
        Returns: {
          access_count: number
          created_at: string
          id: string
          include_pending: boolean
          last_accessed_at: string | null
          person_id: string
          scope: string
          token: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "calendar_sync_tokens"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      set_contract_data_for_current_user:
        | { Args: { p_date: string; p_model: string }; Returns: undefined }
        | {
            Args: { p_date: string; p_dia_pagamento?: number; p_model: string }
            Returns: undefined
          }
      submit_pulse_response: {
        Args: {
          p_event_at: number
          p_event_id: string
          p_message_ts?: string
          p_question_id: string
          p_respondent_id: string
          p_run_id: string
          p_scale?: number
          p_subject_id?: string
          p_text?: string
        }
        Returns: Json
      }
      update_collaborator_onboarding_data: {
        Args: {
          p_data_contrato?: string
          p_data_nascimento?: string
          p_dia_pagamento?: number
          p_modelo_contrato?: string
          p_person_id: string
        }
        Returns: Json
      }
      update_own_birthdate: {
        Args: { p_data_nascimento: string }
        Returns: Json
      }
      update_profile_for_current_user:
        | {
            Args: { p_data_nascimento: string; p_email: string; p_nome: string }
            Returns: undefined
          }
        | {
            Args: {
              p_data_nascimento: string
              p_email: string
              p_email_pessoal?: string
              p_nome: string
            }
            Returns: undefined
          }
      validate_maternity_leave: {
        Args: { p_person_id: string; p_start_date: string }
        Returns: Json
      }
    }
    Enums: {
      app_role: "admin" | "director" | "manager" | "user"
      engagement_reason:
        | "pulse_response"
        | "kudo_received"
        | "kudo_given"
        | "streak"
        | "peer_review"
      kudos_category:
        | "teamwork"
        | "innovation"
        | "delivery"
        | "leadership"
        | "customer"
      pulse_kind: "self" | "peer" | "kudos"
      pulse_tone: "formal" | "neutral" | "casual"
      status:
        | "PENDENTE"
        | "EM_ANALISE_GESTOR"
        | "APROVADO_1NIVEL"
        | "EM_ANALISE_DIRETOR"
        | "APROVADO_FINAL"
        | "REPROVADO"
        | "CANCELADO"
        | "REALIZADO"
        | "EM_ANDAMENTO"
      TipoAusencia:
        | "DAYOFF"
        | "FERIAS"
        | "LICENCA_MEDICA"
        | "LICENCA_MATERNIDADE"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "director", "manager", "user"],
      engagement_reason: [
        "pulse_response",
        "kudo_received",
        "kudo_given",
        "streak",
        "peer_review",
      ],
      kudos_category: [
        "teamwork",
        "innovation",
        "delivery",
        "leadership",
        "customer",
      ],
      pulse_kind: ["self", "peer", "kudos"],
      pulse_tone: ["formal", "neutral", "casual"],
      status: [
        "PENDENTE",
        "EM_ANALISE_GESTOR",
        "APROVADO_1NIVEL",
        "EM_ANALISE_DIRETOR",
        "APROVADO_FINAL",
        "REPROVADO",
        "CANCELADO",
        "REALIZADO",
        "EM_ANDAMENTO",
      ],
      TipoAusencia: [
        "DAYOFF",
        "FERIAS",
        "LICENCA_MEDICA",
        "LICENCA_MATERNIDADE",
      ],
    },
  },
} as const
