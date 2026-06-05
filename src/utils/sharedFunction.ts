import { CRYPTO_JS_IV, CRYPTO_JS_KEY } from 'src/AppConfig'
import { PAGINATION_INITIAL_VALUE } from 'src/AppConstants'
import { ICommonOrderPagination, ICommonPagination } from 'src/data/interface'
import CryptoJS from 'crypto-js'
import { localStorageUtils } from './localStorageUtils'

// const CryptoJS = require('crypto-js')

export const getQueryUrlFormPagination = (payload: ICommonPagination) => {
  let query = ''
  query += payload.current_page ? `current_page=${payload.current_page}&` : ''
  query += payload.per_page_rows ? `per_page_rows=${payload.per_page_rows}&` : ''
  query += payload.order_by ? `order_by=${payload.order_by}&` : ''
  query += payload.sort_by ? `sort_by=${payload.sort_by}&` : ''
  query += payload.search_text ? `search_text=${payload.search_text}&` : ''

  return query.length > 0 ? query.slice(0, -1) : query
}

export const getQueryUrlFormPagiantion = (payload: any) => {
  let query = ''
  query += payload.current_page ? `current_page=${payload.current_page}&` : ''
  query += payload.per_page_rows ? `per_page_rows=${payload.per_page_rows}&` : ''
  query += payload.sort_direction ? `sort_direction=${payload.sort_direction}&` : ''
  query += payload.sort_by ? `sort_by=${payload.sort_by}&` : ''
  query += payload.search_text ? `search_text=${payload.search_text}&` : '&'

  return query.length > 0 ? query.slice(0, -1) : query
}


export const createPagination = (payload?: ICommonPagination) => {
  return {
    current_page: payload?.current_page || PAGINATION_INITIAL_VALUE.current_page,
    per_page_rows: payload?.per_page_rows || PAGINATION_INITIAL_VALUE.per_page_rows,
    order_by: payload?.order_by || PAGINATION_INITIAL_VALUE.order_by,
    sort_by: payload?.sort_by || PAGINATION_INITIAL_VALUE.sort_by,
    total_pages: payload?.total_pages || PAGINATION_INITIAL_VALUE.total_pages,
    total_items: payload?.total_items || PAGINATION_INITIAL_VALUE.total_items
  }
}

export const getAdminLoginId = () => {
  const userDetails = localStorageUtils.getUserInfo()

  return userDetails && userDetails.id
}

export const getAdminProfileAvatar = () => {
  const userDetails = localStorageUtils.getUserAvatar()

  return userDetails
}
