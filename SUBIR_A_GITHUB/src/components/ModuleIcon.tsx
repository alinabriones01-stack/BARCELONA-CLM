import {
  Award,
  Building2,
  FileBadge2,
  Handshake,
  Landmark,
  Truck,
  Users,
} from 'lucide-react'
import type { ContractModuleId } from '../types/contract'

interface ModuleIconProps {
  moduleId: ContractModuleId
  className?: string
}

export function ModuleIcon({ moduleId, className = 'w-4 h-4' }: ModuleIconProps) {
  switch (moduleId) {
    case 'jugadores':
      return <Users className={className} />
    case 'auspicios':
      return <Award className={className} />
    case 'administrativos':
      return <Building2 className={className} />
    case 'creditos':
      return <Landmark className={className} />
    case 'licencias':
      return <FileBadge2 className={className} />
    case 'acuerdos_pago':
      return <Handshake className={className} />
    case 'proveedores':
      return <Truck className={className} />
  }
}
