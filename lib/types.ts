// Database types for Amei Cosméticos

export type UserRole = 'admin' | 'reseller'
export type OrderStatus = 'new' | 'attended' | 'finished'

export interface Profile {
  id: string
  role: UserRole
  name: string
  whatsapp: string | null
  instagram: string | null
  avatar_url: string | null
  created_at: string
}

export interface CatalogModel {
  id: string
  name: string
  banner_url: string | null
  logo_url: string | null
  theme_primary_color: string
  theme_secondary_color: string
  is_active: boolean
  created_at: string
}

export interface Category {
  id: string
  catalog_model_id: string | null
  name: string
  order_index: number
  created_at: string
}

export interface Product {
  id: string
  catalog_model_id: string | null
  category_id: string | null
  name: string
  description: string | null
  image_url: string | null
  suggested_price: number
  is_featured: boolean
  is_active: boolean
  order_index: number
  created_at: string
  category?: Category
}

export interface ResellerCatalog {
  id: string
  reseller_id: string
  catalog_model_id: string | null
  catalog_name: string
  slug: string
  custom_banner_url: string | null
  custom_logo_url: string | null
  is_active: boolean
  created_at: string
  profile?: Profile
  catalog_model?: CatalogModel
}

export interface ResellerProductSetting {
  id: string
  reseller_catalog_id: string
  product_id: string
  custom_price: number | null
  is_hidden: boolean
}

export interface Campaign {
  id: string
  name: string
  banner_url: string | null
  start_date: string
  end_date: string
  is_active: boolean
  created_at: string
}

export interface CampaignProduct {
  id: string
  campaign_id: string
  product_id: string
}

export interface Order {
  id: string
  reseller_catalog_id: string | null
  customer_name: string
  customer_phone: string | null
  customer_neighborhood: string | null
  observation: string | null
  status: OrderStatus
  total: number
  created_at: string
  items?: OrderItem[]
  reseller_catalog?: ResellerCatalog
}

export interface OrderItem {
  id: string
  order_id: string
  product_id: string | null
  product_name: string
  quantity: number
  unit_price: number
}

// Cart types for public catalog
export interface CartItem {
  product: Product
  quantity: number
  customPrice?: number
}

export interface Cart {
  items: CartItem[]
  resellerCatalogId: string
  resellerWhatsapp: string
}
