// ** MUI Imports
import { Divider, CardHeader, Grid, Card, Drawer, Button } from '@mui/material'
import { useEffect, useState } from 'react'
import TableHeader from 'src/customComponents/data-table/header'
import DataTable from 'src/customComponents/data-table/table'
import { BUSINESS_USER_STATUS, GET_ALL_USER } from 'src/services/AppServices'
import { DEFAULT_STATUS_CODE_SUCCESS, SEARCH_DELAY_TIME, appErrors } from 'src/AppConstants'
import { toast } from 'react-hot-toast'
import { BusinessUser, ICommonPagination, IRole } from 'src/data/interface'
import { createPagination } from 'src/utils/sharedFunction'
import Router, { useRouter } from 'next/router'
import { UserListType } from 'src/utils/enum'
import { STATUS_USER } from 'src/services/AdminServices'

const UserList = () => {
  let timer: any

  // ----- State ----- //
  const [searchFilter, setSearchFilter] = useState()
  const [businessUserList, setBusinessUserList] = useState<BusinessUser[]>([])
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: '' })

  // ----- Hook ----- //
  const router = useRouter()
  const { id } = router.query

  // ----- Get All Business Api ----- //

  const status_type = UserListType.Approved

  const fetchUserData = async (buPagination: ICommonPagination, status_type: any) => {
    try {
      const data = await GET_ALL_USER(buPagination, status_type)
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        setBusinessUserList(data.data.result)
        setPagination(data.data.pagination)
      } else {
        toast.error(data?.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message)
    }
  }

  // ---- Status api ----

  // ---- IS ACTIVE API ---- //

  const statusActiveApi = async (statusData: any) => {
    const payload = {
      status: statusData?.status
    }
    try {
      const data = await STATUS_USER(statusData.id, payload)
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        toast.success(data.message)
        fetchUserData(pagination, status_type)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
    
    return false
  }

  // ---- VERIFY STATUS API ---- //
  const statusApi = async (statusData: any) => {
    const payload = {
      status: statusData?.status
    }
    try {
      const data = await BUSINESS_USER_STATUS(statusData.id, payload)
      if (data.code === 200 || data.code === '200') {
        toast.success(data.message)
        fetchUserData(pagination, status_type)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }

    return false
  }

  // ----- useEffect ----- //

  useEffect(() => {
    fetchUserData(pagination, status_type)
  }, [])

  useEffect(() => {
    searchBusinessUser()
  }, [searchFilter])

  // ----- Function ----- //

  const searchBusinessUser = async () => {
    if (timer) {
      clearTimeout(timer)
    }

    timer = setTimeout(() => {
      fetchUserData({ ...pagination, current_page: 1, search_text: searchFilter }, status_type)
    }, SEARCH_DELAY_TIME)
  }

  const handleChangePerPageRows = (perPageRows: any) => {
    fetchUserData(
      { ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 },
      status_type
    )
  }

  const handleChangeSortBy = (orderSort: any) => {
    fetchUserData(
      {
        ...pagination,
        sort_by: orderSort === undefined || orderSort.length === 0 ? 'id' : orderSort.map((t: any) => t.field),
        order_by: orderSort === undefined || orderSort.length === 0 ? 'ASC' : orderSort.map((t: any) => t.sort)
      },
      status_type
    )
  }

  const viewOnClickHandler = async (data: any) => {
    window.open(`/userDetails?id=${data.id}`, '_blank')
  }

  const moreOnClickHandler = (data: any) => { }

  // ----- Table column ----- //

  const column = [
    {
      flex: 1,
      value: 'first_name',
      value2: 'last_name',
      headerName: 'name',
      field: 'first_name',
      twoName: 'twoName'
    },
    {
      flex: 1,
      value: 'email',
      headerName: 'email',
      field: 'email',
      text: 'text'
    },
    {
      flex: 1,
      value: 'phone_number',
      headerName: 'Phone Number',
      field: 'phone_number',
      phoneNumber: 'phoneNumber'
    },
    {
      flex: 1,
      value: 'is_verified',
      headerName: 'Status',
      field: 'is_verified',
      user_status_chip: 'user_status_chip'
    },
    {
      flex: 1,
      headerName: 'status',
      field: 'is_active',
      switch: 'switch',
      value: 'is_active',
      SwitchonChange: statusActiveApi
    },
    {
      flex: 1,
      value: 'action',
      headerName: 'action',
      field: 'action',
      view: 'view',
      viewOnClick: viewOnClickHandler,
      more: 'more',
      moreHandler: moreOnClickHandler,
      sortable: false,
      statusApi: statusApi
    }
  ]

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <CardHeader title='User List'></CardHeader>
          <Divider />
          <TableHeader value={searchFilter} onChange={(e: any) => setSearchFilter(e.target.value)} />
          <DataTable
            column={column}
            rows={businessUserList}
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
