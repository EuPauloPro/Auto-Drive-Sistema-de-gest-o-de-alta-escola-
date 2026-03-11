import { AlunosService } from './lib/alunosService';
import { supabase } from './lib/supabase';

async function test() {
  console.log('Testing Supabase connection...');
  console.log('URL:', process.env.NEXT_PUBLIC_SUPABASE_URL);
  
  try {
    const { data: tables, error } = await supabase.from('alunos').select('*').limit(1);
    if (error) {
      console.error('Error fetching alunos:', error);
    } else {
      console.log('Success! Tables accessible. Alunos:', tables);
    }
  } catch (e) {
    console.error('Unexpected error:', e);
  }
}

test();
