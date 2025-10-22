import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export const signUp = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });
  return { data, error };
};

export const signIn = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  return { data, error };
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  return { error };
};

export const getUserProgress = async (userId: string) => {
  const { data, error } = await supabase
    .from('user_progress')
    .select('*')
    .eq('user_id', userId)
    .single();
  
  return { data, error };
};

export const updateUserProgress = async (userId: string, progress: any) => {
  const { data, error } = await supabase
    .from('user_progress')
    .upsert({
      user_id: userId,
      total_xp: progress.totalXP,
      current_level: progress.currentLevel,
      unlocked_themes: progress.unlockedThemes,
      updated_at: new Date().toISOString(),
    })
    .select();
  
  return { data, error };
};

export const createSession = async (session: any) => {
  const { data, error } = await supabase
    .from('sessions')
    .insert({
      user_id: session.userId,
      duration_minutes: session.durationMinutes,
      xp_earned: session.xpEarned,
      completed_at: session.completedAt,
    })
    .select();
  
  return { data, error };
};

export const updateUserStreak = async (userId: string, currentStreak: number, longestStreak: number) => {
  const { data, error } = await supabase
    .from('users')
    .update({
      current_streak: currentStreak,
      longest_streak: longestStreak,
      last_session_date: new Date().toISOString(),
    })
    .eq('id', userId)
    .select();
  
  return { data, error };
};
