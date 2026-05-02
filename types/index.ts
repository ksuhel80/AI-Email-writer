export interface Contact { 
  id: string 
  user_id: string 
  list_id: string | null 
  first_name: string 
  last_name: string | null 
  email: string 
  company: string | null 
  role: string | null 
  linkedin_url: string | null 
  notes: string | null 
  tags: string[] 
  status: 'active' | 'unsubscribed' | 'bounced' 
  created_at: string 
} 

export interface ContactList { 
  id: string 
  user_id: string 
  name: string 
  description: string | null 
  color: string 
  contact_count: number 
  created_at: string 
} 

export interface EmailTemplate { 
  id: string 
  user_id: string 
  name: string 
  type: 'cold_outreach' | 'follow_up' | 'thank_you' | 'introduction' | 'custom' 
  subject_template: string 
  body_template: string 
  variables: string[] 
  usage_count: number 
  created_at: string 
} 

export interface Campaign { 
  id: string 
  user_id: string 
  list_id: string | null 
  name: string 
  description: string | null 
  status: 'draft' | 'active' | 'paused' | 'completed' 
  total_contacts: number 
  sent_count: number 
  opened_count: number 
  replied_count: number 
  created_at: string 
  updated_at: string 
} 

export interface Email { 
  id: string 
  user_id: string 
  contact_id: string 
  campaign_id: string | null 
  template_id: string | null 
  subject: string 
  body: string 
  status: 'draft' | 'scheduled' | 'sent' | 'opened' | 'replied' | 'bounced' | 'failed' 
  scheduled_at: string | null 
  sent_at: string | null 
  sequence_step: number 
  created_at: string 
  contact?: Contact 
} 

export interface SenderProfile { 
  id: string 
  full_name: string | null 
  email: string | null 
  company: string | null 
  role: string | null 
  offering: string | null 
  signature: string | null 
} 

export interface DashboardStats { 
  total_contacts: number 
  total_emails_sent: number 
  total_campaigns: number 
  emails_this_week: number 
  open_rate: number 
  reply_rate: number 
} 
