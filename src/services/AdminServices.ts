import { apiEndPoints } from 'src/AppConstants'
import { ICommonPagination, IRoleConfiguration } from 'src/data/interface'
import { getQueryUrlFormPagiantion, getQueryUrlFormPagination } from 'src/utils/sharedFunction'
import { httpMethods, serviceMaker } from './ServiceWarpper'

// ---- Authentication ---- //

export const FORGOT_PASSWORD = (payload: any) =>
  serviceMaker(`${apiEndPoints.FORGOT_PASSWORD}`, httpMethods.POST, payload)

export const RESET_PASSWORD = (payload: any) =>
  serviceMaker(`${apiEndPoints.RESET_PASSWORD}`, httpMethods.POST, payload)

export const CHANGE_PASSWORD = (payload: any, userID: any) =>
  serviceMaker(`${apiEndPoints.CHANGE_PASSWORD}/${userID}`, httpMethods.POST, payload)

// ---- MASTER ---- //

export const ADD_MASTER = (payload: any) =>
  serviceMaker(`${apiEndPoints.ADD_MASTER}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const EDIT_MASTER = (payload: any, id: any) =>
  serviceMaker(`${apiEndPoints.ADD_MASTER}${id}/`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const DELETE_MASTER = (id: any, master_type: any) =>
  serviceMaker(`${apiEndPoints.ADD_MASTER}${id}/${master_type}`, httpMethods.DELETE)

export const STATUS_UPDATE_MASTER = (id: any, master_type: any) =>
  serviceMaker(`${apiEndPoints.ADD_MASTER}${id}/${master_type}`, httpMethods.PATCH)

export const GET_ALL_MASTER = (payload: ICommonPagination, master_type: any) =>
  serviceMaker(`${apiEndPoints.GET_ALL_MASTER}${master_type}?${getQueryUrlFormPagination(payload)}`, httpMethods.GET)

export const GET_SINGLE_MASTER = (master_type: any) =>
  serviceMaker(`${apiEndPoints.GET_ALL_MASTER}${master_type}?no_pagination=1`, httpMethods.GET)

export const GET_All_MASTER_FILTER = () =>
  serviceMaker(`${apiEndPoints.GET_ALL_MASTER_FILTER}`, httpMethods.GET)

// ---- COUNTRY MASTER ---- //

export const COUNTRY_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.COUNTRY}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const COUNTRY_DELETE = (id: number) => serviceMaker(`${apiEndPoints.COUNTRY}${id}`, httpMethods.DELETE)
export const COUNTRY_ADD = (payload: any) => serviceMaker(`${apiEndPoints.COUNTRY}`, httpMethods.POST, payload)
export const COUNTRY_STATUS = (id: any) =>
  serviceMaker(`${apiEndPoints.COUNTRY}${id}`, httpMethods.PATCH)
export const COUNTRY_EDIT = (payload: any, id: any) => serviceMaker(`${apiEndPoints.COUNTRY}${id}`, httpMethods.PUT, payload)
export const COUNTRY_LIST = () =>
  serviceMaker(`${apiEndPoints.COUNTRY}?no_pagination=1`, httpMethods.GET)

// ---- COMPANY MASTER ---- //

export const COMPANY_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.COMPANY}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const COMPANY_DELETE = (id: number) => serviceMaker(`${apiEndPoints.COMPANY}${id}`, httpMethods.DELETE)
export const COMPANY_ADD = (payload: any) => serviceMaker(`${apiEndPoints.COMPANY}`, httpMethods.POST, payload)
export const COMPANY_STATUS = (id: any) =>
  serviceMaker(`${apiEndPoints.COMPANY}${id}`, httpMethods.PATCH)
export const COMPANY_EDIT = (payload: any, id: any) => serviceMaker(`${apiEndPoints.COMPANY}${id}`, httpMethods.PUT, payload)
export const COMPANY_LIST = () =>
  serviceMaker(`${apiEndPoints.COMPANY}?no_pagination=1`, httpMethods.GET)

// ---- ROLE & PERMISSION ---- //

export const GET_ALL_ROLES = () => serviceMaker(`${apiEndPoints.GET_ALL_ROLES}?no_pagination=1`, httpMethods.GET)

export const GET_ALL_MENU_ITEMS = () =>
  serviceMaker(`${apiEndPoints.GET_ALL_MENU_ITEMS}?no_pagination=1&sort_by=name&order_by=asc`, httpMethods.GET)

export const GET_ALL_ACTIONS = () => serviceMaker(`${apiEndPoints.GET_ALL_ACTIONS}?no_pagination=1`, httpMethods.GET)
export const GET_ACCESS_MENU_ITEMS = () => serviceMaker(`${apiEndPoints.GET_ACCESS_MENU_ITEMS}`, httpMethods.GET)

export const ADD_ROLE_CONFIGURATION = (payload: IRoleConfiguration) =>
  serviceMaker(`${apiEndPoints.ADD_ROLE_CONFIGURATION}`, httpMethods.POST, payload)

export const GET_ROLE_CONFIGURATION = (id: number) =>
  serviceMaker(`${apiEndPoints.GET_ROLE_CONFIGURATION}/${id}`, httpMethods.GET)

export const UPDATE_ROLE_CONFIGRATION = (payload: IRoleConfiguration, id: number) =>
  serviceMaker(`${apiEndPoints.UPDATE_ROLE_CONFIGURATION}/${id}`, httpMethods.PUT, payload)

export const ROLE_DELETE = (id: number) => serviceMaker(`${apiEndPoints.DELETE_ROLE}${id}`, httpMethods.DELETE)

// ---- User ---- //

export const GET_ALL_USER = (payload: ICommonPagination, status_type: any) =>
  serviceMaker(
    `${apiEndPoints.GET_ALL_USER}?status=${status_type}&${getQueryUrlFormPagination(payload)}`,
    httpMethods.GET
  )

export const GET_USER_ALL_CREDIT_NOTES = (id: number) =>
  serviceMaker(`${apiEndPoints.GET_ALL_CREDIT_NOTES}/${id}`, httpMethods.GET)

export const GET_USER_ALL_WALLET_NOTES = (id: number) =>
  serviceMaker(`${apiEndPoints.GET_USER_ALL_WALLET_NOTES}/${id}/wallet-history?no_pagination=1`, httpMethods.GET)

export const GET_ALL_USER_DETAIL = () =>
  serviceMaker(
    `${apiEndPoints.GET_ALL_USER}?status=approved&no_pagination=1`,
    httpMethods.GET
  )

export const ADD_USER = (payload: any) =>
  serviceMaker(`${apiEndPoints.ADD_USER}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const EDIT_USER = (payload: any, id: number) =>
  serviceMaker(`${apiEndPoints.EDIT_USER}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const GET_ALL_BUSINESS_USER = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.GET_ALL_BUSINESS_USER}?${getQueryUrlFormPagination(payload)}`, httpMethods.GET)

export const ADD_BUSINESS_USER = (payload: any) =>
  serviceMaker(`${apiEndPoints.ADD_BUSINESS_USER}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const UPDATE_BUSINESS_USER = (payload: FormData, id: number) =>
  serviceMaker(`${apiEndPoints.UPDATE_BUSINESS_USER}/${id.toString()}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const BUSINESS_USER_STATUS = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.BUSINESS_USER_STATUS}${id}`, httpMethods.PATCH, payload)

export const DELETE_BUSINESS_USER = (id: number) =>
  serviceMaker(`${apiEndPoints.DELETE_BUSINESS_USER}/${id.toString()}`, httpMethods.DELETE)

export const STATUS_USER = (id: any, payload?: any) =>
  serviceMaker(`${apiEndPoints.STATUS_USER}/${id}`, httpMethods.PATCH, payload)

export const GET_USER_DETAIL_BY_ID = (id: number) =>
  serviceMaker(`${apiEndPoints.GET_USER_DETAIL_BY_ID}/${id}`, httpMethods.GET)

// ---- Stock ---- //

export const GET_ALL_STOCK = (payload: ICommonPagination, query?: any) => {
  const queryString = query ? `${query}&` : '';

  return serviceMaker(`${apiEndPoints.GET_STOCK_LIST}?${queryString}${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET);
};

export const STOCK_ADD = (payload: any) => serviceMaker(`${apiEndPoints.STOCK_ADD}`, httpMethods.POST, payload)

export const STOCK_STATUS = (id: any) =>
  serviceMaker(`${apiEndPoints.STOCK_STATUS}${id}`, httpMethods.PATCH)

export const STOCK_HOLD = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.STOCK_HOLD}${id}/hold`, httpMethods.POST, payload)

export const STOCK_RELEASE_HOLD = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.STOCK_HOLD}${id}/release-hold`, httpMethods.POST, payload)

export const STOCK_DELETE = (id: number) => serviceMaker(`${apiEndPoints.STOCK_DELETE}${id}`, httpMethods.DELETE)

export const STOCK_EDIT = (payload: any, id: any) => serviceMaker(`${apiEndPoints.STOCK_EDIT}${id}`, httpMethods.PUT, payload)

export const STOCK_DETAIL = (id: any) => serviceMaker(`${apiEndPoints.STOCK_EDIT}${id}`, httpMethods.GET)

export const MULTIPLE_STOCK_DELETE = (payload: any) => serviceMaker(`${apiEndPoints.MULTIPLE_STOCK_DELETE}/${payload}`, httpMethods.DELETE)

export const GET_ALL_STOCK_LIST = () =>
  serviceMaker(`${apiEndPoints.GET_STOCK_LIST}?no_pagination=1`, httpMethods.GET)

export const GET_ALL_STOCK_LIST_AVAILABLE = () =>
  serviceMaker(`${apiEndPoints.GET_STOCK_LIST}?no_pagination=1&status=available`, httpMethods.GET)

export const GET_ALL_STOCK_LIST_AVAILABLE_QUERY = (query: any) =>
  serviceMaker(`${apiEndPoints.GET_STOCK_LIST}?no_pagination=1&status=available&company=${query}`, httpMethods.GET)

export const GET_ALL_STOCK_LIST_QUERY = (query: any) =>
  serviceMaker(`${apiEndPoints.GET_STOCK_LIST}?${query}&no_pagination=1`, httpMethods.GET)

// ---- wishlist ---- //

export const GET_ALL_WISHLIST = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.GET_ALL_WISHLIST}?${getQueryUrlFormPagination(payload)}`, httpMethods.GET)

export const GET_WISHLIST_DETAIL = (id: any) =>
  serviceMaker(`${apiEndPoints.GET_WISHLIST_DETAIL}/${id}`, httpMethods.GET, id)

// ---- cart ---- //

export const GET_ALL_CART = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.GET_ALL_CART}?${getQueryUrlFormPagination(payload)}`, httpMethods.GET)

export const GET_CART_DETAIL = (id: any) => serviceMaker(`${apiEndPoints.GET_CART_DETAIL}/${id}`, httpMethods.GET, id)


// ---- Bulk Uploads ---- //

export const BULK_UPLOAD = (payload: any) =>
  serviceMaker(`${apiEndPoints.BULK_UPLOAD}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const BULK_UPLOAD_EDIT = (payload: any) =>
  serviceMaker(`${apiEndPoints.BULK_UPLOAD_EDIT}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const BULK_UPLOAD_DELETE = (payload: any) =>
  serviceMaker(`${apiEndPoints.BULK_UPLOAD_DELETE}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })


// ---- inquiry list ---- //

export const INQUIRY_LIST = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.INQUIRY}?${getQueryUrlFormPagination(payload)}`, httpMethods.GET)

export const SINGLE_INQUIRY_LIST = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.SINGLE_INQUIRY}?${getQueryUrlFormPagination(payload)}`, httpMethods.GET)

export const EDIT_ADMIN_COMMENTS_INQUIRY = (payload: any, id: any) => serviceMaker(`${apiEndPoints.EDIT_ADMIN_COMMENTS_INQUIRY}${id}`, httpMethods.PUT, payload)

// ---- CURRENCY MASTER ---- //

export const CURRENCY_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.CURRENCY}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const CURRENCY_DELETE = (id: number) => serviceMaker(`${apiEndPoints.CURRENCY}/${id}`, httpMethods.DELETE)
export const CURRENCY_ADD = (payload: any) => serviceMaker(`${apiEndPoints.CURRENCY}`, httpMethods.POST, payload)
export const CURRENCY_STATUS = (id: any) =>
  serviceMaker(`${apiEndPoints.CURRENCY}/${id}`, httpMethods.PATCH)
export const CURRENCY_EDIT = (payload: any, id: any) => serviceMaker(`${apiEndPoints.CURRENCY}/${id}`, httpMethods.PUT, payload)














// ----Memo ---- //

export const GET_MEMO_DETAILS = (id: number) =>
  serviceMaker(`${apiEndPoints.GET_ALL_MEMO}/${id}`, httpMethods.GET)

export const GET_PURCHASE_MEMO_DETAILS = (id: number) =>
  serviceMaker(`${apiEndPoints.PURCHASE_MEMO}/${id}`, httpMethods.GET)

export const POST_PURCHASE_MEMO_RETURN = (id: number, payload: any) =>
  serviceMaker(`${apiEndPoints.PURCHASE_MEMO}/${id}/return`, httpMethods.POST, payload)

export const POST_PURCHASE_MEMO_CANCEL = (id: number, payload: any) =>
  serviceMaker(`${apiEndPoints.PURCHASE_MEMO}/${id}/Cancel`, httpMethods.POST, payload)

export const POST_PURCHASE_MEMO_ADD_STOCK = (id: number, payload: any) =>
  serviceMaker(`${apiEndPoints.PURCHASE_MEMO}/${id}/add-stock`, httpMethods.POST, payload)

export const POST_PURCHASE_MEMO_DELETE_STOCK = (id: number, payload: any) =>
  serviceMaker(`${apiEndPoints.PURCHASE_MEMO}/${id}/delete-stock`, httpMethods.POST, payload)

export const POST_PURCHASE_MEMO_UPDATE_PRICE = (id: number, payload: any) =>
  serviceMaker(`${apiEndPoints.PURCHASE_MEMO}/${id}/update-price`, httpMethods.PUT, payload)

export const UPDATE_PURCHASE_MEMO_DESCRIPTION = (itemId: any, payload: any) =>
  serviceMaker(`${apiEndPoints.PURCHASE_MEMO}/${itemId}/update-description`, httpMethods.PUT, payload)

export const GET_ALL_MEMO = (payload: ICommonPagination, query: any) =>
  serviceMaker(`${apiEndPoints.GET_ALL_MEMO}?${getQueryUrlFormPagination(payload)}&${query}`, httpMethods.GET)

export const GET_USER_ALL_MEMO = (payload: ICommonPagination, query: any, company: any) =>
  serviceMaker(`${apiEndPoints.GET_ALL_MEMO}?${getQueryUrlFormPagination(payload)}&customer=${query}&status=active&company=${company}`, httpMethods.GET)

export const GET_ALL_MEMO_EXCEL = (query: any) =>
  serviceMaker(`${apiEndPoints.GET_ALL_MEMO}?no_pagination=1&${query}`, httpMethods.GET)

export const ADD_MEMO = (payload: any) =>
  serviceMaker(`${apiEndPoints.GET_ALL_MEMO}`, httpMethods.POST, payload)

export const DELETE_STOCK_MEMO = (stocks: any, payload: any) =>
  serviceMaker(`${apiEndPoints.GET_ALL_MEMO}/${stocks}`, httpMethods.POST, payload)

export const UPDATE_MEMO_STOCK_PRICES = (memoId: any, payload: any) =>
  serviceMaker(`${apiEndPoints.GET_ALL_MEMO}/${memoId}/update-price`, httpMethods.PUT, payload)

export const UPDATE_MEMO_DESCRIPTION = (memoId: any, payload: any) =>
  serviceMaker(`${apiEndPoints.GET_ALL_MEMO}/${memoId}/update-description`, httpMethods.PUT, payload)

export const EDIT_ADD_MEMO = (payload: any, id: any) =>
  serviceMaker(`${apiEndPoints.EDIT_MEMO}/${id}/`, httpMethods.PUT_CONFIG, payload)

export const STOCK_DROP_DOWN = (companyId: number) =>
  serviceMaker(`${apiEndPoints.STOCK_DROP_DOWN}?no_pagination=1&status=available&company=${companyId}`, httpMethods.GET)

export const STOCK_DROP_DOWN_MANUAL_INVOICE = () =>
  serviceMaker(`${apiEndPoints.STOCK_DROP_DOWN}?no_pagination=1&status=available`, httpMethods.GET)

export const CUSTOMER_DROP_DOWN = () =>
  serviceMaker(`${apiEndPoints.CUSTOMER_DROP_DOWN}?no_pagination=1`, httpMethods.GET)

export const CANCEL_MEMO = (payload: number, id: number) =>
  serviceMaker(`${apiEndPoints.GET_ALL_MEMO}/${id}/return-stock`, httpMethods.PUT, payload)

// ---- Purchase Memo ---- //

export const ADD_PURCHASE_MEMO = (payload: any) =>
  serviceMaker(`${apiEndPoints.PURCHASE_MEMO}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const GET_SUPPLIER_ALL_PURCHASE_MEMO = (payload: ICommonPagination, supplierId: any, companyId: any) =>
  serviceMaker(`${apiEndPoints.PURCHASE_MEMO}?${getQueryUrlFormPagination(payload)}&supplier_id=${supplierId}&company_id=${companyId}&status=fully_received`, httpMethods.GET)

export const GET_PURCHASE_MEMO = (payload: ICommonPagination, supplierId: any, companyId: any) =>
  serviceMaker(`${apiEndPoints.PURCHASE_MEMO}?${getQueryUrlFormPagination(payload)}&supplier_id=${supplierId}&company_id=${companyId}`, httpMethods.GET)

// ---- Invoice ---- //

export const GET_DETAILS_INVOICE = (id: number) =>
  serviceMaker(`${apiEndPoints.GET_ALL_INVOICE}/${id}`, httpMethods.GET)

export const GET_USER_ALL_INVOICE = (payload: ICommonPagination, query: any) =>
  serviceMaker(`${apiEndPoints.GET_ALL_INVOICE}?${getQueryUrlFormPagination(payload)}&customer=${query}`, httpMethods.GET)

export const GET_ALL_INVOICE = (payload: ICommonPagination, query: any) =>
  serviceMaker(`${apiEndPoints.GET_ALL_INVOICE}?${getQueryUrlFormPagination(payload)}&${query}`, httpMethods.GET)

export const ADD_INVOICE = (payload: any) =>
  serviceMaker(`${apiEndPoints.INVOICE}`, httpMethods.POST, payload)

export const GET_ALL_INVOICE_EXCEL = (query: any) =>
  serviceMaker(`${apiEndPoints.GET_ALL_INVOICE}?no_pagination=1&${query}`, httpMethods.GET)

export const ADD_PAYMENT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.GET_ALL_INVOICE}/payment/${id}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const RESTORE_INVOICE = (id: any, payload: number) =>
  serviceMaker(`${apiEndPoints.INVOICE}/${id}/return-stock`, httpMethods.PUT, payload)

export const DELETE_INVOICE = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.INVOICE}/${id}/return-stock`, httpMethods.PUT, payload)

export const ADD_STOCK_TO_INVOICE = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.EDIT_INVOICE}/${id}`, httpMethods.PUT, payload)

export const DELETE_STOCK_INVOICE = (invoiceId: any, payload: any) =>
  serviceMaker(`${apiEndPoints.GET_ALL_INVOICE}/${invoiceId}`, httpMethods.POST, payload)

export const UPDATE_INVOICE_STOCK_PRICES = (invoiceId: any, payload: any) =>
  serviceMaker(`${apiEndPoints.INVOICE}/${invoiceId}/update-price`, httpMethods.PUT, payload)

export const UPDATE_INVOICE_DESCRIPTION = (invoiceItemId: any, payload: any) =>
  serviceMaker(`${apiEndPoints.INVOICE}/${invoiceItemId}/update-description`, httpMethods.PUT, payload)

export const GET_PURCHASE_INVOICE_DETAILS = (id: number) =>
  serviceMaker(`${apiEndPoints.PURCHASE_INVOICE}/${id}`, httpMethods.GET)

export const CREATE_PURCHASE_INVOICE = (payload: any) =>
  serviceMaker(`${apiEndPoints.PURCHASE_INVOICE}/convert-memo-items`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const ADD_PURCHASE_INVOICE_PAYMENT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.PURCHASE_INVOICE}/${id}/payment`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const ADD_PURCHASE_INVOICE = (payload: any) =>
  serviceMaker(`${apiEndPoints.PURCHASE_INVOICE}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const POST_PURCHASE_INVOICE_ADD_STOCK = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.PURCHASE_INVOICE}/${id}/add-stock`, httpMethods.POST, payload)

export const POST_PURCHASE_INVOICE_DELETE_STOCK = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.PURCHASE_INVOICE}/${id}/delete-stock`, httpMethods.POST, payload)

export const POST_PURCHASE_INVOICE_UPDATE_PRICE = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.PURCHASE_INVOICE}/${id}/update-price`, httpMethods.PUT, payload)

export const UPDATE_PURCHASE_INVOICE_DESCRIPTION = (itemId: any, payload: any) =>
  serviceMaker(`${apiEndPoints.PURCHASE_INVOICE}/${itemId}/update-description`, httpMethods.PUT, payload)

export const POST_PURCHASE_INVOICE_RETURN = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.PURCHASE_INVOICE}/${id}/return`, httpMethods.POST, payload)

// Login

export const ADMIN_LOGIN = (payload: any) => serviceMaker(`${apiEndPoints.ADMIN_LOGIN}`, httpMethods.POST, payload)

// Order

export const GET_ALL_ORDER = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.GET_ALL_ORDER}?${getQueryUrlFormPagination(payload)}`, httpMethods.GET)

export const ORDER_DETAIL = (payload: any) =>
  serviceMaker(`${apiEndPoints.ORDER_DETAIL}/${payload}`, httpMethods.GET, payload)

export const ORDER_STATUS_UPDATE = (id: any, status: any) =>
  serviceMaker(`${apiEndPoints.ORDER_STATUS_UPDATE}${id}`, httpMethods.PATCH, status)

// Banner

export const GET_ALL_BANNERLIST = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.GET_ALL_BANNERLIST}?${getQueryUrlFormPagination(payload)}`, httpMethods.GET)

export const STATUS_BANNER = (id: any, status: any) =>
  serviceMaker(`${apiEndPoints.STATUS_BANNER}/${id}`, httpMethods.PATCH, status)

export const ADD_BANNER = (payload: any) =>
  serviceMaker(`${apiEndPoints.ADD_BANNER}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const EDIT_BANNER = (payload: any, id: any) =>
  serviceMaker(`${apiEndPoints.ADD_BANNER}/${id}/`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const GET_BANNER_AS_PER_ID = (id: any) =>
  serviceMaker(`${apiEndPoints.GET_BANNER_AS_PER_ID}/${id}`, httpMethods.GET, id)

export const DELETE_BANNER = (id: number) => serviceMaker(`${apiEndPoints.DELETE_BANNER}/${id}`, httpMethods.DELETE)

// concierge

export const DIAMOND_CONCIERGE_LIST = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.DIAMOND_CONCIERGE_LIST}?${getQueryUrlFormPagination(payload)}`, httpMethods.GET)

export const DIAMOND_CONCIERGE_DETAIL = (id: any) =>
  serviceMaker(`${apiEndPoints.DIAMOND_CONCIERGE_LIST}/${id}`, httpMethods.GET, id)

export const JEWELRY_CONCIERGE_LIST = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.JEWELRY_CONCIERGE_LIST}?${getQueryUrlFormPagination(payload)}`, httpMethods.GET)

export const JEWELRY_CONCIERGE_DETAIL = (id: any) =>
  serviceMaker(`${apiEndPoints.JEWELRY_CONCIERGE_DETAIL}/${id}`, httpMethods.GET, id)

// Transaction list

export const GET_ALL_TRANSACTIONLIST = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.GET_ALL_TRANSACTIONLIST}?${getQueryUrlFormPagination(payload)}`, httpMethods.GET)

// Admin Master Preference

export const GET_ALL_PREFERENCE = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.GET_ALL_PREFERENCE}?${getQueryUrlFormPagination(payload)}`, httpMethods.GET)

// delivery status

export const DELIVERY_STATUS_UPDATE = (id: any, status: any) =>
  serviceMaker(`${apiEndPoints.DELIVERY_STATUS_UPDATE}${id}`, httpMethods.PATCH, status)

// Dashboard

export const GET_DASHBOARD = () => serviceMaker(`${apiEndPoints.DASHBOARD}`, httpMethods.GET)

export const GET_ACCOUNTING_DASHBOARD = () => serviceMaker(`${apiEndPoints.ACCOUNTING_DASHBOARD}`, httpMethods.GET)

export const GET_ADMIN_REPORTS = (query: string) =>
  serviceMaker(`${apiEndPoints.REPORTS}?${query}`, httpMethods.GET)

// Password



// SIDEBAR ADMIN

export const GET_ADMIN_SIDEBAR = (payload: any) =>
  serviceMaker(`${apiEndPoints.GET_ADMIN_SIDEBAR}?id=${payload}`, httpMethods.GET, payload)

// Static Page
export const ADD_STATIC_PAGE = (payload: any) =>
  serviceMaker(`${apiEndPoints.ADD_STATIC_PAGE}`, httpMethods.POST, payload)

export const EDIT_STATIC_PAGE = (payload: any, id: any) =>
  serviceMaker(`${apiEndPoints.ADD_STATIC_PAGE}/${id}`, httpMethods.PUT, payload)

export const GET_ALL_STATIC_PAGE = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.GET_ALL_STATIC_PAGE}?${getQueryUrlFormPagination(payload)}`, httpMethods.GET)

export const DELETE_STATIC_PAGE = (id: any) => serviceMaker(`${apiEndPoints.ADD_STATIC_PAGE}/${id}`, httpMethods.DELETE)

export const STATUS_UPDATE_STATIC_PAGE = (id: any) =>
  serviceMaker(`${apiEndPoints.ADD_STATIC_PAGE}/${id}`, httpMethods.PATCH)


// Loose Diamond


export const SMALL_DIAMOND_LIST = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.GET_SMALL_DIAMONDS}?${getQueryUrlFormPagination(payload)}`, httpMethods.GET)

export const SMALL_DIAMOND_DETAIL = (product_id: string) =>
  serviceMaker(`${apiEndPoints.GET_SMALL_DIAMONDS}/${product_id}`, httpMethods.GET)

// ---- home page section CRUD ---- //

export const ADD_BANNER_DATA = (payload: any) =>
  serviceMaker(`${apiEndPoints.HOME_PAGE_SECTIONS_GET}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const GET_BANNER_DATA = (section: any, payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.HOME_PAGE_SECTIONS_GET}/${section}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)

export const DELETE_BANNER_DATA = (id: any) =>
  serviceMaker(`${apiEndPoints.HOME_PAGE_SECTIONS_GET}/${id}`, httpMethods.DELETE)

export const EDIT_BANNER_DATA = (payload: any, id: any) =>
  serviceMaker(`${apiEndPoints.HOME_PAGE_SECTIONS_GET}/${id}/`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const STATUS_BANNER_DATA = (id: number) =>
  serviceMaker(`${apiEndPoints.HOME_PAGE_SECTIONS_GET}/${id}`, httpMethods.PATCH)

export const GET_SECTION_DATA = (id: any) =>
  serviceMaker(`${apiEndPoints.HOME_PAGE_SECTIONS_GET}/${`diamond_shape`}/${id}`, httpMethods.GET)

export const EDIT_SECTION_DATA = (payload: any, id: any) =>
  serviceMaker(`${apiEndPoints.HOME_PAGE_SECTIONS_GET}/${id}/`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const GET_DIAMOND_SECTION_DATA = (section: any) =>
  serviceMaker(`${apiEndPoints.HOME_PAGE_SECTIONS_GET}/${section}`, httpMethods.GET)





// ---- Api ---- //

export const API_ADD = (payload: any) => serviceMaker(`${apiEndPoints.ADD_API_DATA}`, httpMethods.POST, payload)

export const API_GET_ALL_LIST = () => serviceMaker(`${apiEndPoints.ADD_API_DATA}?no_pagination=1`, httpMethods.GET)

export const API_DELETE = (id: number) => serviceMaker(`${apiEndPoints.API_DELETE}${id}`, httpMethods.DELETE)

export const API_DETAIL = (id: any) => serviceMaker(`${apiEndPoints.API_DETAIL}${id}`, httpMethods.GET)

export const API_EDIT = (payload: any, id: any) => serviceMaker(`${apiEndPoints.API_EDIT}${id}`, httpMethods.PUT, payload)

export const API_STATUS = (id: any) =>
  serviceMaker(`${apiEndPoints.API_STATUS}${id}`, httpMethods.PATCH)

export const API_BULK_UPDATE_PRICING = (payload: any) =>
  serviceMaker(`${apiEndPoints.API_BULK_UPDATE_PRICING}`, httpMethods.POST, payload)



// ---- Packet ---- //

export const PACKET_STATUS = (id: any) =>
  serviceMaker(`${apiEndPoints.PACKET_STATUS}${id}`, httpMethods.PATCH)

export const PACKET_DELETE = (id: number) => serviceMaker(`${apiEndPoints.PACKET_DELETE}${id}`, httpMethods.DELETE)

export const PACKET_DETAIL = (id: any) => serviceMaker(`${apiEndPoints.PACKET_EDIT}${id}`, httpMethods.GET)

export const MULTIPLE_PACKET_DELETE = (payload: any) => serviceMaker(`${apiEndPoints.MULTIPLE_PACKET_DELETE}/${payload}`, httpMethods.DELETE)

export const BULK_UPLOAD_PACKET = (payload: any) =>
  serviceMaker(`${apiEndPoints.BULK_UPLOAD_PACKET}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const BULK_UPLOAD_DELETE_PACKET = (payload: any) =>
  serviceMaker(`${apiEndPoints.BULK_UPLOAD_DELETE_PACKET}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })


export const PACKET_ADD = (payload: any) => serviceMaker(`${apiEndPoints.PACKET_ADD}`, httpMethods.POST, payload)

export const PACKET_EDIT = (payload: any, id: any) => serviceMaker(`${apiEndPoints.PACKET_EDIT}${id}`, httpMethods.PUT, payload)

export const PACKET_DROP_DOWN = (companyId: number, forMemo?: number) =>
  serviceMaker(`${apiEndPoints.PACKET_DROP_DOWN}?no_pagination=1&company=${companyId}${forMemo ? `&for_memo=${forMemo}` : ''}`, httpMethods.GET)

export const STOCK_DROP_DOWN_LIST = (companyId: number) =>
  serviceMaker(`${apiEndPoints.STOCK_DROP_DOWN}?no_pagination=1&status=available&certified=1&company=${companyId}`, httpMethods.GET)

export const STOCK_DROP_DOWN_LIST_MEMO = (companyId: number) =>
  serviceMaker(`${apiEndPoints.STOCK_DROP_DOWN}?no_pagination=1&status=available&company=${companyId}`, httpMethods.GET)

export const STOCK_DROP_DOWN_MANUAL = (companyId: number) =>
  serviceMaker(`${apiEndPoints.STOCK_DROP_DOWN}?no_pagination=1&status=available&certified=1&company=${companyId}`, httpMethods.GET)



// STOCK TRANSFTER

export const ADD_STOCK_TRANSFER = (payload: any) =>
  serviceMaker(`${apiEndPoints.ADD_STOCK_TRANSFER}`, httpMethods.POST, payload)

export const RETURN_STOCK_TRANSFER = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.RETURN_STOCK_TRANSFER}/${id}`, httpMethods.POST, payload)

export const ACCEPT_STOCK_TRANSFER = (id: any) =>
  serviceMaker(`${apiEndPoints.ACCEPT_STOCK_TRANSFER}/${id}`, httpMethods.PATCH)

export const DECLINE_STOCK_TRANSFER = (id: any) =>
  serviceMaker(`${apiEndPoints.DECLINE_STOCK_TRANSFER}/${id}`, httpMethods.PATCH)

export const RETURN_ACCEPT_TRANSFER = (id: any) =>
  serviceMaker(`${apiEndPoints.RETURN_ACCEPT_TRANSFER}/${id}`, httpMethods.PATCH)





// ---- Blog Page CRUD ---- //

export const ADD_BLOG_DATA = (payload: any) =>
  serviceMaker(`${apiEndPoints.BLOG_CATEGORY}`, httpMethods.POST, payload)

export const DELETE_BLOG_DATA = (id: any) =>
  serviceMaker(`${apiEndPoints.BLOG_CATEGORY}/${id}`, httpMethods.DELETE)

export const EDIT_BLOG_DATA = (payload: any, id: any) =>
  serviceMaker(`${apiEndPoints.BLOG_CATEGORY}/${id}/`, httpMethods.PUT_CONFIG, payload)

export const STATUS_BLOG_DATA = (id: number) =>
  serviceMaker(`${apiEndPoints.BLOG_CATEGORY}/${id}`, httpMethods.PATCH)

export const GET_BLOG_CATEGORY_DATA = () =>
  serviceMaker(`${apiEndPoints.BLOG_CATEGORY}?no_pagination=1`, httpMethods.GET)



export const BLOG_DETAIL = (id: any) => serviceMaker(`${apiEndPoints.BLOG}/${id}`, httpMethods.GET)

export const ADD_BLOG_DETAIL_DATA = (payload: any) =>
  serviceMaker(`${apiEndPoints.BLOG}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const DELETE_BLOG_DETAIL_DATA = (id: any) =>
  serviceMaker(`${apiEndPoints.BLOG}/${id}`, httpMethods.DELETE)

export const EDIT_BLOG_DETAIL_DATA = (payload: any, id: any) =>
  serviceMaker(`${apiEndPoints.BLOG}/${id}/`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const STATUS_BLOG_DETAIL_DATA = (id: number) =>
  serviceMaker(`${apiEndPoints.BLOG}/${id}`, httpMethods.PATCH)

// ---- wallet ---- //

export const GET_ALL_WALLET = (id: any) =>
  serviceMaker(`${apiEndPoints.GET_ALL_WALLET}${id}/history?no_pagination=1`, httpMethods.GET)

// ---- EXPANSE ---- //

export const ADD_EXPANSE = (payload: any) =>
  serviceMaker(`${apiEndPoints.EXPANSE}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const GET_EXPANSE_LIST = () =>
  serviceMaker(`${apiEndPoints.EXPANSE}?no_pagination=1`, httpMethods.GET)

export const EDIT_EXPANSE = (payload: any, id: any) =>
  serviceMaker(`${apiEndPoints.EXPANSE}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const DELETE_EXPANSE = (id: number) =>
  serviceMaker(`${apiEndPoints.EXPANSE}/${id}`, httpMethods.DELETE)