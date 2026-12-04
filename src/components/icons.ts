import { AlertTriangle, Circle, Crown, EyeOff, Hand, Heart, HeartCrack, HeartPulse, Layers, Moon, Play, Scale, Shield, Skull, Sunrise, Sword, Swords, Trash2, Users, type LucideIcon } from 'lucide-react'

const map: Record<string, LucideIcon> = { AlertTriangle, Crown, EyeOff, Hand, Heart, HeartCrack, HeartPulse, Layers, Moon, Play, Scale, Shield, Skull, Sunrise, Sword, Swords, Trash2, Users }
export const iconFor = (name: string): LucideIcon => map[name] ?? Circle
