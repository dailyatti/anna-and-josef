import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://gbnhptcfczxzvdketfem.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdibmhwdGNmY3p4enZka2V0ZmVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY5OTk1NzMsImV4cCI6MjA3MjU3NTU3M30.FXhw-ql2kzgRHu0me6zf9jK3HOlPFdP-CU4iznThA8o'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
