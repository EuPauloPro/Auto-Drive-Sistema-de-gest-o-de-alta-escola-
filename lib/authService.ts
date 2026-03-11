import { supabase } from './supabase';
import bcrypt from 'bcryptjs';

export const AuthService = {
  async changePassword(userId: string, newPassword: string): Promise<void> {
    const salt = await bcrypt.genSalt(10);
    const senha_hash = await bcrypt.hash(newPassword, salt);

    const { error } = await supabase
      .from('usuarios')
      .update({ 
        senha_hash,
        deve_mudar_senha: false 
      })
      .eq('id', userId);

    if (error) throw error;
  }
};
