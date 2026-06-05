// ** MUI Imports
import { Divider, CardHeader, Grid, Card, Drawer, Button } from '@mui/material'
import { useEffect, useState } from 'react'
import TableHeader from 'src/customComponents/data-table/header'
import DataTable from 'src/customComponents/data-table/table'
import { DEFAULT_STATUS_CODE_SUCCESS, SEARCH_DELAY_TIME, appErrors } from 'src/AppConstants'
import { toast } from 'react-hot-toast'
import { ICommonPagination } from 'src/data/interface'
import { createPagination } from 'src/utils/sharedFunction'
import Router, { useRouter } from 'next/router'
import { FormType } from 'src/utils/formTitle'
import { GET_ALL_ORDER } from 'src/services/AdminServices'

const UserList = () => {
  let timer: any

  // ----- State ----- //
  const [orderdata, setOrderdata] = useState<any>([])

  const [searchFilter, setSearchFilter] = useState()
  const [roleOptions, setRoleOptions] = useState<{ name: string; id: number }[]>([])
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: '' })
  const [dialogTitle, setDialogTitle] = useState<string>(FormType.add)
  const [userId, setUserId] = useState(0)

  // ----- Hook ----- //
  const router = useRouter()
  const { id } = router.query

  // ----- Get All Business Api ----- //
  const fetchBusinessUser = async (buPagination: ICommonPagination) => {
    try {
      const data = await GET_ALL_ORDER(buPagination)
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        setOrderdata(data?.data.result)
        setPagination(data?.data.pagination)
      } else {
        toast.error(data?.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message)
    }
  }

  // ---- Status api ----

  // ---- IS ACTIVE API ---- //

  // ---- VERIFY STATUS API ---- //
  const statusApi = async (statusData: any) => {
    //   const payload = {
    //     status: statusData?.status
    //   }
    //   try {
    //     const data = await BUSINESS_USER_STATUS(statusData.id, payload)
    //     if (data.code === 200 || data.code === '200') {
    //       toast.success(data.message)
    //       fetchBusinessUser(pagination)
    //     } else {
    //       return toast.error(data.message)
    //     }
    //   } catch (e: any) {
    //     toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    //   }
    //   return false
  }

  // ----- useEffect ----- //

  useEffect(() => {
    const deleteIdData: string = id as string
    setUserId(parseInt(deleteIdData))
  }, [router.isReady])

  useEffect(() => {
    fetchBusinessUser(pagination)

    // getAllRoles()
  }, [])

  useEffect(() => {
    searchBusinessUser()
  }, [searchFilter])

  const searchBusinessUser = async () => {
    if (timer) {
      clearTimeout(timer)
    }

    timer = setTimeout(() => {
      fetchBusinessUser({ ...pagination, current_page: 1, search_text: searchFilter })
    }, SEARCH_DELAY_TIME)
  }

  const handleChangePerPageRows = (perPageRows: any) => {
    fetchBusinessUser({ ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
  }

  const handleChangeSortBy = (orderSort: any) => {
    fetchBusinessUser({
      ...pagination,
      sort_by: orderSort == undefined ? 'id' : orderSort.map((t: any) => t.field),
      order_by: orderSort == undefined ? 'ASC' : orderSort.map((t: any) => t.sort)
    })
  }

  const viewOnClickHandler = async (data: any) => {
    Router.push({ pathname: '/order/order-detail', query: { id: data.id } })
  }

  const moreOnClickHandler = (data: any) => {}

  // ----- Table column ----- //

  const column = [
    {
      flex: 1,
      value: 'order_number',
      headerName: 'Order Number',
      field: 'order_number',
      text: 'text'
    },
    {
      flex: 1,
      value: 'email',
      headerName: 'email',
      field: 'email',
      text: 'text'
    },
    {
      flex: 1.5,
      value: 'order_date',
      headerName: 'Date',
      field: 'order_date',
      dateAndTime: 'dateAndTime'
    },

    {
      flex: 1,
      value: 'sub_total',
      headerName: 'Sub Total',
      field: 'sub_total',
      orderprice: 'orderprice'
    },
    {
      flex: 1,
      value: 'order_status',
      headerName: 'Order Status',
      field: 'order_status',
      order_status_chip: 'order_status_chip'
    },
    {
      flex: 1,
      value: 'delivery_status',
      headerName: 'Delivery Status',
      field: 'delivery_status',
      delivery_status_chip: 'delivery_status_chip'
    },
    {
      flex: 1,
      value: 'action',
      headerName: 'action',
      field: 'action',
      view: 'view',
      sortable: false,
      viewOnClick: viewOnClickHandler
      
    }
  ]

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <CardHeader title='Order List'></CardHeader>
          <Divider />
          <TableHeader
            value={searchFilter}
            onChange={(e: any) => setSearchFilter(e.target.value)}
            toggle={() => {
              setDialogTitle(FormType.add)
              //   toggleAddUserDrawer()
            }}

            // isButton
            // ButtonName='Add New User'
          />
          <DataTable
            column={column}
            rows={orderdata}
            handleSortChanges={handleChangeSortBy}
            pageSize={parseInt(pagination.per_page_rows.toString())}
            iconTitle={'User'}
            rowCount={pagination.total_items}
            page={pagination.current_page - 1}
            onPageChange={handleChangePerPageRows}
          />
        </Card>
      </Grid>
    </Grid>
  )
}

export default UserList
