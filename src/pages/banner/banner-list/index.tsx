import { Divider, CardHeader, Grid, Card } from '@mui/material'
import { useEffect, useState } from 'react'
import TableHeader from 'src/customComponents/data-table/header'
import DataTable from 'src/customComponents/data-table/table'
import { DEFAULT_STATUS_CODE_SUCCESS, SEARCH_DELAY_TIME, appErrors } from 'src/AppConstants'
import { toast } from 'react-hot-toast'
import { ICommonPagination } from 'src/data/interface'
import { createPagination } from 'src/utils/sharedFunction'
import Router, { useRouter } from 'next/router'
import { DELETE_BANNER, GET_ALL_BANNERLIST, STATUS_BANNER } from 'src/services/AdminServices'
import DeleteDataModel from 'src/customComponents/delete-model'

const BannerList = () => {
  let timer: any

  // ----- State ----- //
  const [bannerData, setBannerData] = useState<any>([])
  const [searchFilter, setSearchFilter] = useState()
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: '' })
  const [showModel, setShowModel] = useState(false)
  const [dataId, setDataId] = useState<any>('')

  // ----- Hook ----- //
  const router = useRouter()
  const { id } = router.query

  // ----- Get All Business Api ----- //
  const fetchBusinessUser = async (buPagination: ICommonPagination) => {
    try {
      const data = await GET_ALL_BANNERLIST(buPagination)
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        setBannerData(data?.data.result)
        setPagination(data?.data.pagination)
      } else {
        toast.error(data?.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message)
    }
  }

  // ---- Status api ---- //
  const statusApi = async (statusData: any) => {
    const payload = {
      status: statusData?.status
    }
    try {
      const data = await STATUS_BANNER(statusData.id, payload)
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        toast.success(data.message)
        fetchBusinessUser(pagination)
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
    fetchBusinessUser(pagination)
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

  const editOnClickHandler = async (data: any) => {
    window.open(`/banner/banner-add?id=${data.id}`, '_blank')
  }

  // ----- DELETE  API ----- //
  const deleteOnclickHandler = (data: any) => {
    setDataId(data?.id)
    setShowModel(!showModel)
  }

  const deleteApi = async () => {
    try {
      const data = await DELETE_BANNER(dataId)
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        toast.success(data.message)
        setShowModel(!showModel)
        fetchBusinessUser(pagination)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
    
    return false
  }

  // ----- Table column ----- //
  const column = [
    {
      flex: 1,
      headerName: 'image',
      field: 'image_path',
      avatars: 'avatars',
      value: 'image_path'
    },
    {
      flex: 1,
      value: 'title',
      headerName: 'Title',
      field: 'title',
      text: 'text'
    },
    {
      flex: 1.5,
      value: 'content',
      headerName: 'Content',
      field: 'content',
      text: 'text'
    },
    {
      flex: 1,
      value: 'button_name',
      headerName: 'Button Name',
      field: 'button_name',
      text: 'text'
    },
    {
      flex: 1.5,
      value: 'link',
      headerName: 'Link',
      field: 'link',
      text: 'text'
    },
    {
      flex: 1,
      headerName: 'status',
      field: 'is_active',
      switch: 'switch',
      value: 'is_active',
      sortable: false,
      SwitchonChange: statusApi
    },
    {
      flex: 1,
      headerName: 'Action',
      field: 'action',
      edit: 'edit',
      deleted: 'deleted',
      editOnClick: editOnClickHandler,
      deletedOnClick: deleteOnclickHandler,
      sortable: false
    }
  ]

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <CardHeader title='Banner List'></CardHeader>
          <Divider />
          <TableHeader
            isButton
            value={searchFilter}
            onChange={(e: any) => setSearchFilter(e.target.value)}
            toggle={() => {
              Router.push('/banner/banner-add')
            }}
            ButtonName='Add Banner'
          />
          <DataTable
            column={column}
            rows={bannerData}
            handleSortChanges={handleChangeSortBy}
            pageSize={parseInt(pagination.per_page_rows.toString())}
            iconTitle={'Banner'}
            rowCount={pagination.total_items}
            page={pagination.current_page - 1}
            onPageChange={handleChangePerPageRows}
          />
        </Card>
      </Grid>
      <DeleteDataModel showModel={showModel} toggle={(show: any) => setShowModel(show)} onClick={deleteApi} />
    </Grid>
  )
}

export default BannerList
