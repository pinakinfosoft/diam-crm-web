import { number } from 'yup'
import { API_DETAIL } from './services/AdminServices'

export const apiEndPoints = {

  // ---- AUTHENTICATION ---- //

  LOGIN: 'v1/signin',
  FORGOT_PASSWORD: 'v1/forgotPassword',
  RESET_PASSWORD: 'v1/resetPassword',
  CHANGE_PASSWORD: 'v1/changePassword',

  // ---- MASTER ---- //

  ADD_MASTER: 'v1/admin/master/',
  GET_ALL_MASTER: 'v1/admin/masters/',
  GET_ALL_MASTER_FILTER: 'v1/user/filter-list',

  // ---- COMPANY MASTER ---- //

  COUNTRY: 'v1/admin/country/',
  COMPANY: 'v1/admin/company/',

  // ---- CURRENCY MASTER ---- //

  CURRENCY: 'v1/admin/currency',

  // ---- Role ---- //

  GET_ALL_ROLES: 'v1/roles',
  GET_ALL_ACTIONS: 'v1/actions',
  GET_ALL_MENU_ITEMS: 'v1/menu-items',
  ADD_ROLE_CONFIGURATION: 'v1/role-configuration',
  GET_ROLE_CONFIGURATION: 'v1/role-configuration',
  UPDATE_ROLE_CONFIGURATION: 'v1/role-configuration',
  GET_ACCESS_MENU_ITEMS: 'v1/user-access-menu-items',
  DELETE_ROLE: 'v1/roles/',

  // ---- Permission ---- //

  BUSINESS_USER_STATUS: 'v1/admin/user-verified/',
  ADD_BUSINESS_USER: 'v1/business-user',
  UPDATE_BUSINESS_USER: 'v1/business-user',
  DELETE_BUSINESS_USER: 'v1/business-user',
  GET_ALL_BUSINESS_USER: 'v1/business-user',

  // ---- User ---- //

  GET_ALL_USER: 'v1/admin/users',
  ADD_USER: 'v1/signup',
  EDIT_USER: 'v1/admin/user',
  STATUS_USER: 'v1/admin/user-status',
  GET_USER_DETAIL_BY_ID: 'v1/admin/user',

  // ---- Stock ---- //

  GET_STOCK_LIST: 'v1/admin/stock',
  STOCK_STATUS: 'v1/admin/stock/',
  STOCK_DELETE: 'v1/admin/stock/',
  STOCK_ADD: 'v1/admin/stock',
  STOCK_EDIT: 'v1/admin/stock/',
  STOCK_HOLD: 'v1/admin/stock/',

  MULTIPLE_STOCK_DELETE: 'v1/admin/stock-bulk-delete',
  BULK_UPLOAD: 'v1/admin/stock/import',
  BULK_UPLOAD_DELETE: 'v1/admin/stock-bulk-delete-csv',
  BULK_UPLOAD_EDIT: 'v1/admin/stock-bulk-edit',

  // ---- Packet ---- //

  PACKET_STATUS: 'v1/admin/packet/',
  PACKET_EDIT: 'v1/admin/packet/',
  PACKET_DELETE: 'v1/admin/packet/',
  MULTIPLE_PACKET_DELETE: 'v1/admin/packet-bulk-delete',
  BULK_UPLOAD_PACKET: 'v1/admin/packet/import',
  PACKET_ADD: 'v1/admin/packet',
  PACKET_DROP_DOWN: 'v1/admin/packet',
  BULK_UPLOAD_DELETE_PACKET: 'v1/admin/packet-bulk-delete-csv',

  // --- WISHLIST ---- //

  GET_ALL_WISHLIST: 'v1/admin/wishlist',
  GET_WISHLIST_DETAIL: 'v1/admin/wishlist',

  // ---- Cart ---- //
  GET_ALL_CART: 'v1/admin/cart',
  GET_CART_DETAIL: 'v1/admin/cart',

  // ---- Inquiry ---- //
  INQUIRY: 'v1/admin/inquiry',
  SINGLE_INQUIRY: 'v1/admin/single-inquiry',
  EDIT_ADMIN_COMMENTS_INQUIRY: 'v1/admin/single-inquiry/',


  // ---- Api ---- //
  ADD_API_DATA: 'v1/admin/api',
  API_DELETE: 'v1/admin/api/',
  API_DETAIL: 'v1/admin/api/',
  API_EDIT: 'v1/admin/api/',
  API_STATUS: 'v1/admin/api/',
  API_BULK_UPDATE_PRICING: 'v1/admin/api/bulk-update',












  // ---- Internal stock transfer ---- //
  ADD_STOCK_TRANSFER: 'v1/admin/stock-transfer',
  ACCEPT_STOCK_TRANSFER: 'v1/admin/stock-transfer/accept',
  DECLINE_STOCK_TRANSFER: 'v1/admin/stock-transfer/reject',
  RETURN_ACCEPT_TRANSFER: 'v1/admin/stock-transfer/close',
  RETURN_STOCK_TRANSFER: 'v1/admin/stock-transfer',

  // ---- Memo ---- //

  GET_ALL_MEMO: 'v1/admin/memo',
  STOCK_DROP_DOWN: 'v1/admin/stock',
  CUSTOMER_DROP_DOWN: 'v1/admin/customer',
  EDIT_MEMO: 'v1/admin/update-memo',

  // ---- Purchase Memo ---- //

  PURCHASE_MEMO: 'v1/admin/purchase-memo',

  // ---- Purchase Invoice ---- //

  PURCHASE_INVOICE: 'v1/admin/purchase-invoice',

  //   ---- Invoice ---- //

  GET_ALL_INVOICE: 'v1/admin/invoice',

  INVOICE: 'v1/admin/invoice',
  EDIT_INVOICE: 'v1/admin/update-invoice',
  
  // LOGIN: 'signin',
  ADMIN_LOGIN: 'admin/login',

  // ORDER
  GET_ALL_ORDER: 'admin/orders',
  ORDER_DETAIL: 'admin/order',
  ORDER_STATUS_UPDATE: 'admin/order-status/',
  DELIVERY_STATUS_UPDATE: 'admin/delivery-status/',

  // CONCIERGE
  DIAMOND_CONCIERGE_LIST: 'v1/admin/diamond-concierge',

  // ---- EXPANSE ---- //
  EXPANSE: 'v1/admin/expanse',

  JEWELRY_CONCIERGE_LIST: 'admin/jewelry-concierge',
  JEWELRY_CONCIERGE_DETAIL: 'admin/jewelry-concierge',


  // category

  GET_ALL_CATEGORY: 'admin/categories',
  GET_SUB_CATEGORY: 'admin/category',



  // TRANSACTIONLIST
  GET_ALL_TRANSACTIONLIST: 'admin/order-transactions',

  // MASTER PREFERENCE
  GET_ALL_PREFERENCE: 'admin/preferences',

  // STATIC_PAGE

  GET_ALL_STATIC_PAGE: 'v1/admin/static-pages',
  ADD_STATIC_PAGE: 'v1/admin/static-page',

  // Sidebar

  GET_ADMIN_SIDEBAR: '/Admin/GetAdminSidebar',

  // Dashboard

  // Master

  // Password

  // FORGOT_PASSWORD: 'forgotPassword',

  // BANNER
  GET_ALL_BANNERLIST: 'admin/banners',
  STATUS_BANNER: 'admin/banner',
  ADD_BANNER: 'admin/banner',
  EDIT_BANNER: 'admin/banner',
  GET_BANNER_AS_PER_ID: 'admin/banner',
  DELETE_BANNER: 'admin/banner',

  // loose diamond
  GET_SMALL_DIAMONDS: 'admin/small-diamond',

  HOME_PAGE_SECTIONS: 'admin/home-page-section',
  HOME_PAGE_SECTIONS_GET: 'v1/admin/home-page-section',
  BLOG_CATEGORY: 'v1/admin/blog-category',
  DASHBOARD: 'v1/admin/dashboard',
  ACCOUNTING_DASHBOARD: 'v1/admin/accounting-dashboard',
  REPORTS: 'v1/admin/reports',
  BLOG: 'v1/admin/blog',

  GET_ALL_WALLET: 'v1/admin/wallet/',
  GET_ALL_CREDIT_NOTES: 'v1/admin/credit-notes/customer',
  GET_USER_ALL_WALLET_NOTES: 'v1/admin/customer',
}

export const appConstant = {
  INVALID_METHOD: 'Invalid Method',
  INVALID_RESPONSE: 'Invalid Response'
}

export const publicRoutePath = {
  login: '/login'
}

export const appErrors = {
  UNKNOWN_ERROR_TRY_AGAIN: 'Unknown Errror Occured...! Try again.'
}

export const DEFAULT_STATUS_CODE_SUCCESS = 200
export const UNAUTHORIZED_ACCESS_CODE_SUCCESS = 401

export const PAGINATION_INITIAL_VALUE = {
  current_page: 1,
  per_page_rows: 10,
  order_by: 'desc',
  sort_by: 'id',
  total_pages: 0,
  total_items: 0
}

export const ORDER_PAGINATION_INITIAL_VALUE = {
  current_page: 1,
  per_page_rows: 10,
  order_by: 'DESC',
  sort_by: 'id',
  total_pages: 0,
  total_items: 0,
  order_status: number
}

export const STONE_TYPE = {
  center: 1,
  side: 2
}

export const googleAuthConst = {
  scriptSrcGoogle: 'https://accounts.google.com/gsi/client',
  scriptSrcGapi: 'https://apis.google.com/js/api.js'
}

export const FIELD_REQUIRED = 'This Field is required'

export const SEARCH_DELAY_TIME = 1000 // in millisecond
