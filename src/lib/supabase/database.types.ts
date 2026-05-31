export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      areas: {
        Row: {
          admin1: string | null
          centroid_lat: number | null
          centroid_lng: number | null
          country_code: string
          created_at: string
          display_name: string
          id: number
          is_active: boolean
          metro_label: string | null
          name: string
          population: number | null
          region_label: string | null
          slug: string
        }
        Insert: {
          admin1?: string | null
          centroid_lat?: number | null
          centroid_lng?: number | null
          country_code: string
          created_at?: string
          display_name: string
          id?: never
          is_active?: boolean
          metro_label?: string | null
          name: string
          population?: number | null
          region_label?: string | null
          slug: string
        }
        Update: {
          admin1?: string | null
          centroid_lat?: number | null
          centroid_lng?: number | null
          country_code?: string
          created_at?: string
          display_name?: string
          id?: never
          is_active?: boolean
          metro_label?: string | null
          name?: string
          population?: number | null
          region_label?: string | null
          slug?: string
        }
        Relationships: []
      }
      blocks: {
        Row: {
          blocked_id: string
          blocker_id: string
          created_at: string
        }
        Insert: {
          blocked_id: string
          blocker_id: string
          created_at?: string
        }
        Update: {
          blocked_id?: string
          blocker_id?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "blocks_blocked_id_fkey"
            columns: ["blocked_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blocks_blocker_id_fkey"
            columns: ["blocker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      board_sections: {
        Row: {
          community_id: number
          created_at: string
          description: string | null
          id: number
          is_active: boolean
          name: string
          slug: string
          sort_order: number
        }
        Insert: {
          community_id: number
          created_at?: string
          description?: string | null
          id?: never
          is_active?: boolean
          name: string
          slug: string
          sort_order?: number
        }
        Update: {
          community_id?: number
          created_at?: string
          description?: string | null
          id?: never
          is_active?: boolean
          name?: string
          slug?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "board_sections_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
        ]
      }
      comments: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
          is_deleted: boolean
          parent_id: string | null
          post_id: string
          updated_at: string
        }
        Insert: {
          author_id: string
          body: string
          created_at?: string
          id?: string
          is_deleted?: boolean
          parent_id?: string | null
          post_id: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          is_deleted?: boolean
          parent_id?: string | null
          post_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "comments_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      communities: {
        Row: {
          area_id: number | null
          created_at: string
          description: string | null
          hobby_id: number
          id: number
          is_active: boolean
          name: string
          slug: string
          updated_at: string
        }
        Insert: {
          area_id?: number | null
          created_at?: string
          description?: string | null
          hobby_id: number
          id?: never
          is_active?: boolean
          name: string
          slug: string
          updated_at?: string
        }
        Update: {
          area_id?: number | null
          created_at?: string
          description?: string | null
          hobby_id?: number
          id?: never
          is_active?: boolean
          name?: string
          slug?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "communities_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "areas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "communities_hobby_id_fkey"
            columns: ["hobby_id"]
            isOneToOne: false
            referencedRelation: "hobbies"
            referencedColumns: ["id"]
          },
        ]
      }
      community_members: {
        Row: {
          community_id: number
          joined_at: string
          profile_id: string
          role: Database["public"]["Enums"]["community_role_t"]
        }
        Insert: {
          community_id: number
          joined_at?: string
          profile_id: string
          role?: Database["public"]["Enums"]["community_role_t"]
        }
        Update: {
          community_id?: number
          joined_at?: string
          profile_id?: string
          role?: Database["public"]["Enums"]["community_role_t"]
        }
        Relationships: [
          {
            foreignKeyName: "community_members_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_members_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_participants: {
        Row: {
          conversation_id: string
          is_muted: boolean
          joined_at: string
          last_read_at: string
          left_at: string | null
          profile_id: string
          role: string
        }
        Insert: {
          conversation_id: string
          is_muted?: boolean
          joined_at?: string
          last_read_at?: string
          left_at?: string | null
          profile_id: string
          role?: string
        }
        Update: {
          conversation_id?: string
          is_muted?: boolean
          joined_at?: string
          last_read_at?: string
          left_at?: string | null
          profile_id?: string
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_participants_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversation_participants_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          community_id: number | null
          created_at: string
          created_by: string | null
          dm_key: string | null
          id: string
          last_message_at: string | null
          last_message_preview: string | null
          title: string | null
          type: Database["public"]["Enums"]["conversation_type_t"]
          updated_at: string
        }
        Insert: {
          community_id?: number | null
          created_at?: string
          created_by?: string | null
          dm_key?: string | null
          id?: string
          last_message_at?: string | null
          last_message_preview?: string | null
          title?: string | null
          type?: Database["public"]["Enums"]["conversation_type_t"]
          updated_at?: string
        }
        Update: {
          community_id?: number | null
          created_at?: string
          created_by?: string | null
          dm_key?: string | null
          id?: string
          last_message_at?: string | null
          last_message_preview?: string | null
          title?: string | null
          type?: Database["public"]["Enums"]["conversation_type_t"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversations_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      follows: {
        Row: {
          created_at: string
          followee_id: string
          follower_id: string
        }
        Insert: {
          created_at?: string
          followee_id: string
          follower_id: string
        }
        Update: {
          created_at?: string
          followee_id?: string
          follower_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "follows_followee_id_fkey"
            columns: ["followee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "follows_follower_id_fkey"
            columns: ["follower_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      hobbies: {
        Row: {
          category: string | null
          created_at: string
          description: string | null
          display_name: string
          icon_name: string | null
          id: number
          is_active: boolean
          slug: string
          sort_order: number
        }
        Insert: {
          category?: string | null
          created_at?: string
          description?: string | null
          display_name: string
          icon_name?: string | null
          id?: never
          is_active?: boolean
          slug: string
          sort_order?: number
        }
        Update: {
          category?: string | null
          created_at?: string
          description?: string | null
          display_name?: string
          icon_name?: string | null
          id?: never
          is_active?: boolean
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      hobby_terms: {
        Row: {
          created_at: string
          facet_values: Json | null
          hobby_id: number
          id: number
          label: string
          sort_order: number
          term_key: string
        }
        Insert: {
          created_at?: string
          facet_values?: Json | null
          hobby_id: number
          id?: never
          label: string
          sort_order?: number
          term_key: string
        }
        Update: {
          created_at?: string
          facet_values?: Json | null
          hobby_id?: number
          id?: never
          label?: string
          sort_order?: number
          term_key?: string
        }
        Relationships: [
          {
            foreignKeyName: "hobby_terms_hobby_id_fkey"
            columns: ["hobby_id"]
            isOneToOne: false
            referencedRelation: "hobbies"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          body: string | null
          client_msg_id: string
          conversation_id: string
          created_at: string
          id: string
          image_path: string | null
          is_deleted: boolean
          kind: Database["public"]["Enums"]["message_kind_t"]
          sender_id: string
        }
        Insert: {
          body?: string | null
          client_msg_id: string
          conversation_id: string
          created_at?: string
          id?: string
          image_path?: string | null
          is_deleted?: boolean
          kind?: Database["public"]["Enums"]["message_kind_t"]
          sender_id: string
        }
        Update: {
          body?: string | null
          client_msg_id?: string
          conversation_id?: string
          created_at?: string
          id?: string
          image_path?: string | null
          is_deleted?: boolean
          kind?: Database["public"]["Enums"]["message_kind_t"]
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      post_likes: {
        Row: {
          created_at: string
          post_id: string
          profile_id: string
        }
        Insert: {
          created_at?: string
          post_id: string
          profile_id: string
        }
        Update: {
          created_at?: string
          post_id?: string
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_likes_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      posts: {
        Row: {
          author_id: string
          body: string | null
          comment_count: number
          community_id: number | null
          created_at: string
          facets: Json
          hobby_id: number | null
          id: string
          image_paths: string[]
          is_deleted: boolean
          like_count: number
          section_id: number | null
          updated_at: string
          visibility: Database["public"]["Enums"]["post_visibility_t"]
        }
        Insert: {
          author_id: string
          body?: string | null
          comment_count?: number
          community_id?: number | null
          created_at?: string
          facets?: Json
          hobby_id?: number | null
          id?: string
          image_paths?: string[]
          is_deleted?: boolean
          like_count?: number
          section_id?: number | null
          updated_at?: string
          visibility?: Database["public"]["Enums"]["post_visibility_t"]
        }
        Update: {
          author_id?: string
          body?: string | null
          comment_count?: number
          community_id?: number | null
          created_at?: string
          facets?: Json
          hobby_id?: number | null
          id?: string
          image_paths?: string[]
          is_deleted?: boolean
          like_count?: number
          section_id?: number | null
          updated_at?: string
          visibility?: Database["public"]["Enums"]["post_visibility_t"]
        }
        Relationships: [
          {
            foreignKeyName: "posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_hobby_id_fkey"
            columns: ["hobby_id"]
            isOneToOne: false
            referencedRelation: "hobbies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "board_sections"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_hobbies: {
        Row: {
          created_at: string
          experience_level: number
          hobby_id: number
          is_primary: boolean
          profile_id: string
          seriousness: number | null
        }
        Insert: {
          created_at?: string
          experience_level: number
          hobby_id: number
          is_primary?: boolean
          profile_id: string
          seriousness?: number | null
        }
        Update: {
          created_at?: string
          experience_level?: number
          hobby_id?: number
          is_primary?: boolean
          profile_id?: string
          seriousness?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "profile_hobbies_hobby_id_fkey"
            columns: ["hobby_id"]
            isOneToOne: false
            referencedRelation: "hobbies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_hobbies_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_tags: {
        Row: {
          created_at: string
          profile_id: string
          tag_id: number
        }
        Insert: {
          created_at?: string
          profile_id: string
          tag_id: number
        }
        Update: {
          created_at?: string
          profile_id?: string
          tag_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "profile_tags_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "tags"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          account_status: Database["public"]["Enums"]["account_status_t"]
          area_id: number | null
          avatar_path: string | null
          bio: string | null
          birthdate: string | null
          created_at: string
          display_name: string
          gender: Database["public"]["Enums"]["gender_t"] | null
          gender_visible: boolean
          id: string
          is_paid: boolean | null
          last_seen_at: string | null
          onboarding_complete: boolean
          tier: Database["public"]["Enums"]["subscription_tier_t"]
          updated_at: string
          username: string
        }
        Insert: {
          account_status?: Database["public"]["Enums"]["account_status_t"]
          area_id?: number | null
          avatar_path?: string | null
          bio?: string | null
          birthdate?: string | null
          created_at?: string
          display_name: string
          gender?: Database["public"]["Enums"]["gender_t"] | null
          gender_visible?: boolean
          id: string
          is_paid?: boolean | null
          last_seen_at?: string | null
          onboarding_complete?: boolean
          tier?: Database["public"]["Enums"]["subscription_tier_t"]
          updated_at?: string
          username: string
        }
        Update: {
          account_status?: Database["public"]["Enums"]["account_status_t"]
          area_id?: number | null
          avatar_path?: string | null
          bio?: string | null
          birthdate?: string | null
          created_at?: string
          display_name?: string
          gender?: Database["public"]["Enums"]["gender_t"] | null
          gender_visible?: boolean
          id?: string
          is_paid?: boolean | null
          last_seen_at?: string | null
          onboarding_complete?: boolean
          tier?: Database["public"]["Enums"]["subscription_tier_t"]
          updated_at?: string
          username?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "areas"
            referencedColumns: ["id"]
          },
        ]
      }
      push_tokens: {
        Row: {
          platform: string
          profile_id: string
          token: string
          updated_at: string
        }
        Insert: {
          platform: string
          profile_id: string
          token: string
          updated_at?: string
        }
        Update: {
          platform?: string
          profile_id?: string
          token?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_tokens_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      reports: {
        Row: {
          created_at: string
          details: string | null
          id: string
          reason: string
          reporter_id: string | null
          status: Database["public"]["Enums"]["report_status_t"]
          target_id: string
          target_type: Database["public"]["Enums"]["report_target_t"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          details?: string | null
          id?: string
          reason: string
          reporter_id?: string | null
          status?: Database["public"]["Enums"]["report_status_t"]
          target_id: string
          target_type: Database["public"]["Enums"]["report_target_t"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          details?: string | null
          id?: string
          reason?: string
          reporter_id?: string | null
          status?: Database["public"]["Enums"]["report_status_t"]
          target_id?: string
          target_type?: Database["public"]["Enums"]["report_target_t"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          created_at: string
          current_period_end: string | null
          id: string
          profile_id: string
          provider: string | null
          provider_sub_id: string | null
          status: Database["public"]["Enums"]["subscription_status_t"]
          tier: Database["public"]["Enums"]["subscription_tier_t"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          current_period_end?: string | null
          id?: string
          profile_id: string
          provider?: string | null
          provider_sub_id?: string | null
          status: Database["public"]["Enums"]["subscription_status_t"]
          tier: Database["public"]["Enums"]["subscription_tier_t"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          current_period_end?: string | null
          id?: string
          profile_id?: string
          provider?: string | null
          provider_sub_id?: string | null
          status?: Database["public"]["Enums"]["subscription_status_t"]
          tier?: Database["public"]["Enums"]["subscription_tier_t"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      tags: {
        Row: {
          created_at: string
          display_name: string
          id: number
          is_active: boolean
          slug: string
          usage_count: number
        }
        Insert: {
          created_at?: string
          display_name: string
          id?: never
          is_active?: boolean
          slug: string
          usage_count?: number
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: never
          is_active?: boolean
          slug?: string
          usage_count?: number
        }
        Relationships: []
      }
      user_settings: {
        Row: {
          area_visibility: string
          created_at: string
          email_notifications: boolean
          profile_id: string
          profile_visibility: Database["public"]["Enums"]["audience_t"]
          push_notifications: boolean
          show_area: boolean
          show_in_search: boolean
          show_online: boolean
          updated_at: string
          who_can_follow: Database["public"]["Enums"]["audience_t"]
          who_can_message: Database["public"]["Enums"]["audience_t"]
        }
        Insert: {
          area_visibility?: string
          created_at?: string
          email_notifications?: boolean
          profile_id: string
          profile_visibility?: Database["public"]["Enums"]["audience_t"]
          push_notifications?: boolean
          show_area?: boolean
          show_in_search?: boolean
          show_online?: boolean
          updated_at?: string
          who_can_follow?: Database["public"]["Enums"]["audience_t"]
          who_can_message?: Database["public"]["Enums"]["audience_t"]
        }
        Update: {
          area_visibility?: string
          created_at?: string
          email_notifications?: boolean
          profile_id?: string
          profile_visibility?: Database["public"]["Enums"]["audience_t"]
          push_notifications?: boolean
          show_area?: boolean
          show_in_search?: boolean
          show_online?: boolean
          updated_at?: string
          who_can_follow?: Database["public"]["Enums"]["audience_t"]
          who_can_message?: Database["public"]["Enums"]["audience_t"]
        }
        Relationships: [
          {
            foreignKeyName: "user_settings_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      add_hobby: {
        Args: {
          p_experience: number
          p_hobby_id: number
          p_seriousness: number
        }
        Returns: undefined
      }
      add_profile_tag: { Args: { p_label: string }; Returns: undefined }
      complete_onboarding: {
        Args: {
          p_area_id: number
          p_birthdate: string
          p_display_name: string
          p_gender: Database["public"]["Enums"]["gender_t"]
          p_gender_visible: boolean
          p_hobbies: Json
          p_show_in_search: boolean
          p_username: string
          p_who_can_message: Database["public"]["Enums"]["audience_t"]
        }
        Returns: undefined
      }
      create_group_conversation: {
        Args: { p_member_ids: string[]; p_title: string }
        Returns: string
      }
      dev_set_subscription: {
        Args: { p_tier: Database["public"]["Enums"]["subscription_tier_t"] }
        Returns: undefined
      }
      followers_of: {
        Args: { p: string }
        Returns: {
          avatar_path: string
          display_name: string
          id: string
          username: string
          viewer_follows: boolean
        }[]
      }
      following_of: {
        Args: { p: string }
        Returns: {
          avatar_path: string
          display_name: string
          id: string
          username: string
          viewer_follows: boolean
        }[]
      }
      is_blocked: { Args: { a: string; b: string }; Returns: boolean }
      is_community_member: {
        Args: { c: number; uid: string }
        Returns: boolean
      }
      is_conv_participant: {
        Args: { conv: string; uid: string }
        Returns: boolean
      }
      leave_conversation: {
        Args: { p_conversation_id: string }
        Returns: undefined
      }
      list_blocked: {
        Args: never
        Returns: {
          avatar_path: string
          display_name: string
          id: string
          username: string
        }[]
      }
      mark_read: { Args: { p_conversation_id: string }; Returns: undefined }
      max_hobbies_for_tier: {
        Args: { t: Database["public"]["Enums"]["subscription_tier_t"] }
        Returns: number
      }
      my_conversations: {
        Args: never
        Returns: {
          conversation_id: string
          is_muted: boolean
          last_message_at: string
          last_message_preview: string
          member_count: number
          other_avatar_path: string
          other_display_name: string
          other_id: string
          other_username: string
          title: string
          type: Database["public"]["Enums"]["conversation_type_t"]
          unread: number
        }[]
      }
      passes_audience: {
        Args: {
          aud: Database["public"]["Enums"]["audience_t"]
          owner: string
          viewer: string
        }
        Returns: boolean
      }
      profile_follow_counts: {
        Args: { p: string }
        Returns: {
          followers: number
          following: number
        }[]
      }
      search_users: {
        Args: {
          p_area_id?: number
          p_gender?: Database["public"]["Enums"]["gender_t"]
          p_hobby_id?: number
          p_limit?: number
          p_min_experience?: number
          p_min_seriousness?: number
          p_query?: string
        }
        Returns: {
          area_id: number
          area_label: string
          avatar_path: string
          display_name: string
          id: string
          username: string
          viewer_follows: boolean
        }[]
      }
      send_message: {
        Args: {
          p_body: string
          p_client_msg_id: string
          p_conversation_id: string
        }
        Returns: {
          body: string | null
          client_msg_id: string
          conversation_id: string
          created_at: string
          id: string
          image_path: string | null
          is_deleted: boolean
          kind: Database["public"]["Enums"]["message_kind_t"]
          sender_id: string
        }
        SetofOptions: {
          from: "*"
          to: "messages"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      show_limit: { Args: never; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
      soft_delete_post: { Args: { p_post_id: string }; Returns: undefined }
      start_direct_conversation: {
        Args: { other_profile_id: string }
        Returns: string
      }
      unread_counts: {
        Args: never
        Returns: {
          conversation_id: string
          n: number
        }[]
      }
    }
    Enums: {
      account_status_t: "active" | "disabled" | "suspended" | "deleted"
      audience_t: "everyone" | "followers" | "nobody"
      community_role_t: "member" | "moderator" | "owner"
      conversation_type_t: "direct" | "group"
      gender_t: "female" | "male" | "non_binary" | "other" | "prefer_not_to_say"
      message_kind_t: "text" | "image" | "system"
      post_visibility_t: "public" | "followers" | "community"
      report_status_t: "open" | "reviewing" | "actioned" | "dismissed"
      report_target_t: "user" | "post" | "message" | "comment"
      subscription_status_t:
        | "active"
        | "trialing"
        | "past_due"
        | "canceled"
        | "expired"
      subscription_tier_t: "free" | "plus" | "pro"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      account_status_t: ["active", "disabled", "suspended", "deleted"],
      audience_t: ["everyone", "followers", "nobody"],
      community_role_t: ["member", "moderator", "owner"],
      conversation_type_t: ["direct", "group"],
      gender_t: ["female", "male", "non_binary", "other", "prefer_not_to_say"],
      message_kind_t: ["text", "image", "system"],
      post_visibility_t: ["public", "followers", "community"],
      report_status_t: ["open", "reviewing", "actioned", "dismissed"],
      report_target_t: ["user", "post", "message", "comment"],
      subscription_status_t: [
        "active",
        "trialing",
        "past_due",
        "canceled",
        "expired",
      ],
      subscription_tier_t: ["free", "plus", "pro"],
    },
  },
} as const

