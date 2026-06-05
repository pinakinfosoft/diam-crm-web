// ** MUI Imports
import { Divider, CardHeader, Grid, Card, Drawer, Button } from '@mui/material'
import { useEffect, useState } from 'react'
import TableHeader from 'src/customComponents/data-table/header'
import DataTable from 'src/customComponents/data-table/table'
import { DEFAULT_STATUS_CODE_SUCCESS, SEARCH_DELAY_TIME, appErrors } from 'src/AppConstants'
import { toast } from 'react-hot-toast'
import { ICommonPagination } from 'src/data/interface'
import { createPagination } from 'src/utils/sharedFunction'
import { useRouter } from 'next/router'
import { FormType } from 'src/utils/formTitle'
import { GET_ALL_TRANSACTIONLIST } from 'src/services/AdminServices'

const UserList = () => {
  let timer: any

  // ----- State ----- //
  const [transaction, setTransaction] = useState<any>([])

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
      const data = await GET_ALL_TRANSACTIONLIST(buPagination)
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        setTransaction(data?.data.result)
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
      flex: 1.5,
      value: 'payment_transaction_id',
      headerName: 'Payment Transaction Id',
      field: 'payment_transaction_id',
      text: 'text'
    },
    {
      flex: 1,
      value: 'payment_source_type',
      headerName: 'Payment Source Type',
      field: 'payment_source_type',
      text: 'text'
    },
    {
      flex: 1,
      value: 'payment_datetime',
      headerName: 'Payment Date & Time',
      field: 'payment_datetime',
      dateAndTime: 'dateAndTime'
    },

    {
      flex: 1,
      value: 'order_amount',
      headerName: 'Order Amount',
      field: 'order_amount',
      text: 'text'
    },

    {
      flex: 1,
      value: 'payment_status',
      headerName: 'Payment Status',
      field: 'payment_status',
      payment_status_chip: 'payment_status_chip'
    }
  ]

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <CardHeader title='Transaction List'></CardHeader>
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
            rows={transaction}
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
