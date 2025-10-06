import type { User } from "../../shared/types";

export interface AuthState { 
    user: User | null; 
    loading: boolean;
    error: string | null
};
