interface MonthYear {
  year: number
  month: number
}

interface Fns {
  cardType(cardNumber: string): string
  formatCardNumber(cardNumber: string): string
  validateCardNumber(cardNumber: string): boolean
  validateCardCVC(cvc: string, type?: string): boolean
  validateCardExpiry(monthYear: string, year?: string): boolean
  cardExpiryVal(monthYear: string | HTMLInputElement): MonthYear
}

export type PaymentTypes = {
  fns: Fns
  formatCardCVC(elem: HTMLInputElement): HTMLInputElement
  restrictNumeric(elem: HTMLInputElement): HTMLInputElement
  formatCardNumber(elem: HTMLInputElement): HTMLInputElement
  formatCardExpiry(elem: HTMLInputElement): HTMLInputElement
}

export type DashBoardType = {
  new_order: number
  confirm_order: number
  in_process_order: number
  out_of_delivery_order: number
  delivery_order: number
  failed_order: number
  cancel_order: number
  return_order: number
  total_order: number
  total_jewelry: number
  total_diamond: number
  total_small_diamond: number
  total_cart_item: number
  total_wishlist_item: number
  total_admin_verified_user: number
  total_user_verified_user: number
  total_not_verified_user: number
  total_active_user: number
  total_inactive_user: number
  total_user: number
  total_jewelry_concierge: number
  total_diamond_concierge: number
  total_contact_us: number
  total_revenue: number
  items: number
  latest_order: {
    id: number
    order_number: string
    discount: number
    email: string
    total_tax: number
    order_date: string
    payment_method: string
    shipping_cost: number
    sub_total: number
    user_id: number
    order_status: string
    payment_status: string
    transaction_ref_id: null | string
    order_note: string
    order_shipping_address: {
      id: string
      user_id: string
      first_name: string
      last_name: string
      phone_number: string
      address: string
      city: string
      state: string
      country: string
      postcode: string
      is_default: string
    }
    order_billing_address: {
      id: string
      user_id: string
      first_name: string
      last_name: string
      phone_number: string
      address: string
      city: string
      state: string
      country: string
      postcode: string
      is_default: string
    }
    delivery_status: string
    order_total: number
    order_detail: [
      {
        quantity: number
        sub_total: number
        product_tax: number
        product_id: number
        product_type: string
        order_details_json: any
        product_metal_karat: {
          id: null | string
          name: null | string
        }
        product_metal: {
          id: null | string
          name: null | string
        }
        product_metal_tone: {
          id: null | string
          name: null | string
        }
      }
    ]
  }[],
}
