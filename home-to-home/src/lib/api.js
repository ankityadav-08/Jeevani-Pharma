import { supabase, supabaseReady } from './supabase.js'

const run = async (q) => { const { data, error } = await q; if (error) throw error; return data }
const off = (v) => Promise.resolve(v)

export const getServices = () => supabaseReady
  ? run(supabase.from('services').select('*').eq('is_active', true).order('sort_order').order('name')) : off([])
export const getFaqs = () => supabaseReady
  ? run(supabase.from('faqs').select('*').eq('is_active', true).order('sort_order').order('created_at')) : off([])
export const getPosts = () => supabaseReady
  ? run(supabase.from('blog_posts').select('slug,title,excerpt,category,published_at').eq('is_published', true).order('published_at', { ascending: false })) : off([])
export const getPost = (slug) => supabaseReady
  ? run(supabase.from('blog_posts').select('*').eq('slug', slug).eq('is_published', true).maybeSingle()) : off(null)
