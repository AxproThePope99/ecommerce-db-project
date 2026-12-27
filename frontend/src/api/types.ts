/** Shapes returned by the FastAPI backend (backend/app/routers). Field names mirror SQL columns. */

export interface Trace {
  action: string
  sql: string
  durationMs: number
}

// ---- Personas -------------------------------------------------------------

export interface BuyerPersona {
  user_id: number
  user_name: string
  email_address: string
  kyc_status: string | null
}

export interface SellerPersona {
  shop_id: number
  shop_name: string
  shop_status: string
  user_id: number
  user_name: string
  staff_role: string
}

export interface AdminPersona {
  admin_id: number
  employee_code: string
  full_name: string
  admin_role: string
}

export interface Country {
  country_id: number
  country_name: string
}

export interface PersonaList {
  buyers: BuyerPersona[]
  sellers: SellerPersona[]
  admins: AdminPersona[]
  countries: Country[]
}

// ---- Catalog --------------------------------------------------------------

export interface Category {
  category_id: number
  parent_category_id: number | null
  category_name: string
}

export interface ProductSummary {
  product_id: number
  product_title: string
  thumbnail_img_key: string | null
  min_display_price: number
  total_sold_count: number
  ship_from_province: string | null
  review_count: number
  avg_rating: number | null
  shop_name: string | null
}

export interface FlashItem {
  flash_item_id: number
  product_id: number
  product_title: string
  thumbnail_img_key: string | null
  option_summary: string | null
  base_price: number
  flash_price: number
  allocated_stock: number
  sold_count: number
  remaining_flash_stock: number
}

export interface FlashCampaign {
  campaign_id: number
  campaign_name: string
  start_time: string
  end_time: string
  items: FlashItem[]
}

export interface ProductVariant {
  variant_id: number
  sku_code: string
  option_summary: string | null
  variant_img_key: string | null
  base_price: number
  sale_price: number
  available_stock: number
  weight_grams: number
  is_active: boolean
  flash_item_id: number | null
  flash_price: number | null
  flash_allocated_stock: number | null
  flash_sold_count: number | null
  flash_limit_per_user: number | null
  options: { group_name: string; option_value_id: number; value_label: string }[]
}

export interface ProductAxis {
  option_group_id: number
  group_name: string
  values: { option_value_id: number; value_label: string }[]
}

export interface PriceHistoryRow {
  variant_id: number
  base_price: number
  sale_price: number
  valid_from: string
  valid_to: string
}

export interface ProductReview {
  review_id: number
  rating: number
  comment: string | null
  seller_reply: string | null
  created_timestamp: string
  option_summary: string | null
  buyer_name: string
}

export interface ProductDetail {
  product: {
    product_id: number
    shop_id: number
    shop_name: string
    category_id: number
    category_name: string
    product_title: string
    brand: string | null
    thumbnail_img_key: string | null
    min_display_price: number
    total_sold_count: number
    status: string
    ship_from_province: string | null
    review_count: number
    avg_rating: number | null
    rich_description_json: string | null
    plain_description_text: string | null
  }
  media: { media_id: number; media_key: string }[]
  attributes: { attribute_id: number; attribute_name: string; attribute_value: string; unit: string | null }[]
  axes: ProductAxis[]
  variants: ProductVariant[]
  priceHistory: PriceHistoryRow[]
  reviews: ProductReview[]
}

export interface ShippingMethod {
  shipping_method_id: number
  carrier_name: string
  service_tier: string
  base_fee: number
  fee_per_kg: number
  max_weight_grams: number
  supports_cod: boolean
}

// ---- Buyer ----------------------------------------------------------------

export interface CartItem {
  variant_id: number
  quantity: number
  is_selected: boolean
  product_id: number
  product_title: string
  thumbnail_img_key: string | null
  shop_id: number
  shop_name: string
  sku_code: string
  option_summary: string | null
  base_price: number
  flash_item_id: number | null
  effective_unit_price: number
  line_subtotal: number
  available_stock: number
  weight_grams: number
}

export type DiscountMode = 'FixedAmount' | 'Percentage' | 'FreeShipping'

export interface VoucherTerms {
  voucher_id: number
  voucher_code: string
  issue_shop_id: number | null
  shop_name: string | null
  discount_mode: DiscountMode
  discount_value: number
  max_discount_cap: number | null
  min_spend: number
}

export interface AvailableVoucher extends VoucherTerms {
  usage_quota: number
  used_count: number
  limit_per_user: number
  valid_end_timestamp: string
}

export interface ClaimedVoucher extends VoucherTerms {
  user_voucher_id: number
  usage_status: string
  claimed_timestamp: string
  used_timestamp: string | null
}

export interface VoucherList {
  available: AvailableVoucher[]
  claimed: ClaimedVoucher[]
}

export interface Address {
  address_id: number
  country_id: number
  country_name: string
  recipient_full_name: string
  phone_number: string
  region_province: string
  district_ward: string
  detail_address: string
  postal_code: string | null
  label: string
  is_default: boolean
}

export type SavedMethodType = 'CreditCard' | 'DebitCard' | 'EWallet' | 'BankAccount'

export interface SavedPaymentMethod {
  user_payment_method_id: number
  method_type: SavedMethodType
  provider_name: string
  account_display: string
  expiry_month: number | null
  expiry_year: number | null
  is_default: boolean
}

export interface ProfileResponse {
  profile: {
    user_id: number
    user_name: string
    email_address: string
    phone_number: string | null
    gender: string | null
    dob: string | null
    legal_full_name: string | null
    kyc_status: string | null
  }
  shops: { shop_id: number; shop_name: string; status: string; staff_role: string }[]
}

export interface OrderItem {
  order_item_id: number
  variant_id: number
  quantity: number
  snapshot_product_title: string
  snapshot_option_summary: string | null
  snapshot_sku_code: string
  unit_price_at_purchase: number
  line_total: number
  review_id: number | null
  review_rating: number | null
}

export interface SubOrder {
  suborder_id: number
  shop_name: string
  merchandise_subtotal: number
  shipping_fee: number
  shop_discount_amount: number
  allocated_platform_discount: number
  buyer_paid_subtotal: number
  order_status: string
  tracking_number: string | null
  shipping_address_snapshot_json: string
  items: OrderItem[]
  statusLogs: {
    log_id: number
    to_status: string
    actor_type: string
    reason_note: string | null
    changed_timestamp: string
  }[]
}

export interface Payment {
  payment_id: number
  suborder_id: number | null
  payment_method_type: string
  provider_name: string | null
  payment_amount: number
  payment_status: string
}

export interface FullOrder {
  full_order_id: number
  total_merchandise_amount: number
  total_shipping_fee: number
  total_shop_discount: number
  total_platform_discount: number
  final_payable_amount: number
  payment_method_type: string
  payment_status: string
  checkout_timestamp: string
  subOrders: SubOrder[]
  payments: Payment[]
}

export interface ReturnRequest {
  return_request_id: number
  order_item_id: number
  suborder_id: number
  shop_name: string
  snapshot_product_title: string
  return_quantity: number
  request_type: string
  reason_category: string
  description: string
  requested_refund_amount: number
  approved_refund_amount: number | null
  resolution_status: string
  resolution_note: string | null
  created_timestamp: string
  refund_amount: number | null
  refund_status: string | null
}
