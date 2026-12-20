import { BookOpen, CupSoda, FileText, KeyRound, Package, Shirt, Smartphone, Wallet, Watch } from 'lucide-react'

// "value" must match the categories allowed by the backend
export const CATEGORIES = [
  { value: 'electronics', label: 'Electronics', icon: Smartphone },
  { value: 'documents', label: 'Documents and cards', icon: FileText },
  { value: 'wallet_bag', label: 'Wallet or bag', icon: Wallet },
  { value: 'keys', label: 'Keys', icon: KeyRound },
  { value: 'clothing', label: 'Clothing', icon: Shirt },
  { value: 'books', label: 'Books and notes', icon: BookOpen },
  { value: 'accessories', label: 'Accessories', icon: Watch },
  { value: 'bottle_lunch', label: 'Bottle or lunch box', icon: CupSoda },
  { value: 'other', label: 'Other', icon: Package },
]

export function categoryInfo(value) {
  return CATEGORIES.find((c) => c.value === value) || CATEGORIES[CATEGORIES.length - 1]
}