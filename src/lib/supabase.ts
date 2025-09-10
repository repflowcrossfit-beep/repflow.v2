import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Please check your .env file.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Types for our database
export interface MovementDetailed {
  id: string;
  name: string;
  category: 'strength' | 'cardio' | 'gymnastics' | 'olympic' | 'accessory';
  unit: 'weight' | 'reps' | 'time' | 'distance';
  description: string;
  instructions: string[];
  tips: string[];
  common_mistakes: string[];
  video_url?: string;
  image_url?: string;
  equipment: string[];
  muscles: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  variations: Array<{
    name: string;
    description: string;
    difficulty: 'easier' | 'harder';
  }>;
  is_public: boolean;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

// Database functions
export const movementsService = {
  // Get all public movements
  async getPublicMovements(): Promise<MovementDetailed[]> {
    const { data, error } = await supabase
      .from('movements_detailed')
      .select('*')
      .eq('is_public', true)
      .order('name');
    
    if (error) throw error;
    return data || [];
  },

  // Get movements by category
  async getMovementsByCategory(category: string): Promise<MovementDetailed[]> {
    const { data, error } = await supabase
      .from('movements_detailed')
      .select('*')
      .eq('category', category)
      .eq('is_public', true)
      .order('name');
    
    if (error) throw error;
    return data || [];
  },

  // Search movements
  async searchMovements(query: string): Promise<MovementDetailed[]> {
    const { data, error } = await supabase
      .from('movements_detailed')
      .select('*')
      .eq('is_public', true)
      .or(`name.ilike.%${query}%,description.ilike.%${query}%`)
      .order('name');
    
    if (error) throw error;
    return data || [];
  },

  // Get movement by ID
  async getMovementById(id: string): Promise<MovementDetailed | null> {
    const { data, error } = await supabase
      .from('movements_detailed')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) throw error;
    return data;
  },

  // Create new movement (for authenticated users)
  async createMovement(movement: Omit<MovementDetailed, 'id' | 'created_at' | 'updated_at'>): Promise<MovementDetailed> {
    const { data, error } = await supabase
      .from('movements_detailed')
      .insert(movement)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Update movement
  async updateMovement(id: string, updates: Partial<MovementDetailed>): Promise<MovementDetailed> {
    const { data, error } = await supabase
      .from('movements_detailed')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }
};

// WOD Service for database operations
export const wodService = {
  // Get user's WODs
  async getUserWODs(): Promise<any[]> {
    const { data, error } = await supabase
      .from('wods')
      .select(`
        *,
        wod_blocks (
          *,
          wod_exercises (
            *,
            movements (*)
          )
        )
      `)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  // Create new WOD
  async createWOD(wodData: {
    title: string;
    description?: string;
    time_cap?: number;
    difficulty: string;
    tags?: string[];
    blocks: Array<{
      type: string;
      title: string;
      description?: string;
      duration?: number;
      rounds?: number;
      rest_between_sets?: number;
      target_rpe?: number;
      notes?: string;
      order_index: number;
      exercises?: Array<{
        movement_id: string;
        reps?: number;
        sets?: number;
        weight?: number;
        percentage?: number;
        distance?: number;
        duration?: number;
        order_index: number;
      }>;
    }>;
  }): Promise<any> {
    try {
      // 1. Create the WOD
      const { data: wod, error: wodError } = await supabase
        .from('wods')
        .insert({
          title: wodData.title,
          description: wodData.description,
          time_cap: wodData.time_cap,
          difficulty: wodData.difficulty,
          tags: wodData.tags || [],
          is_public: false
        })
        .select()
        .single();

      if (wodError) throw wodError;

      // 2. Create blocks
      for (const blockData of wodData.blocks) {
        const { data: block, error: blockError } = await supabase
          .from('wod_blocks')
          .insert({
            wod_id: wod.id,
            type: blockData.type,
            title: blockData.title,
            description: blockData.description,
            duration: blockData.duration,
            rounds: blockData.rounds,
            rest_between_sets: blockData.rest_between_sets,
            target_rpe: blockData.target_rpe,
            notes: blockData.notes,
            order_index: blockData.order_index
          })
          .select()
          .single();

        if (blockError) throw blockError;
        
        // 3. Create exercises for this block
        if (blockData.exercises && blockData.exercises.length > 0) {
          const exercisesToInsert = blockData.exercises.map(exercise => ({
            block_id: block.id,
            movement_id: exercise.movement_id,
            reps: exercise.reps,
            sets: exercise.sets,
            weight: exercise.weight,
            percentage: exercise.percentage,
            distance: exercise.distance,
            duration: exercise.duration,
            order_index: exercise.order_index
          }));

          const { error: exercisesError } = await supabase
            .from('wod_exercises')
            .insert(exercisesToInsert);

          if (exercisesError) throw exercisesError;
        }
      }

      return wod;
    } catch (error) {
      console.error('Error creating WOD:', error);
      throw error;
    }
  },

  // Update WOD
  async updateWOD(wodId: string, updates: any): Promise<any> {
    const { data, error } = await supabase
      .from('wods')
      .update(updates)
      .eq('id', wodId)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Delete WOD
  async deleteWOD(wodId: string): Promise<void> {
    const { error } = await supabase
      .from('wods')
      .delete()
      .eq('id', wodId);
    
    if (error) throw error;
  }
};