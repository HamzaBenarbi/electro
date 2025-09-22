// user.model.ts
export interface User {
  id?: string;
  name: string;
  email: string;
  password?: string; 
  favoris?: string[]; 
  historiqueAchat?: string[]; 
  ratings?: { [key: string]: string }[]; 
  reviews?: { [key: string]: string }[]; 
}