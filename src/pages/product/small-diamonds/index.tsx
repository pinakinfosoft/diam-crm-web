import { Box, Drawer, Grid, Table, TableBody, TableCell, TableContainer, TableRow, Typography } from '@mui/material'
import { Card, CardHeader, Divider } from '@mui/material'
import { useRouter } from 'next/router'
import React, { useEffect, useState } from 'react'
import DataTable from 'src/customComponents/data-table/table'
import { createPagination } from 'src/utils/sharedFunction'
import TableHeader from 'src/customComponents/data-table/header'
import { ICommonPagination } from 'src/data/interface'
import { SMALL_DIAMOND_DETAIL, SMALL_DIAMOND_LIST } from 'src/services/AdminServices'
import { DEFAULT_STATUS_CODE_SUCCESS, SEARCH_DELAY_TIME } from 'src/AppConstants'
import toast from 'react-hot-toast'
import smallDetail from '../../../../public/Json/small-diamonds-field.json'

const SmallDiamondList = () => {
  // ---- LET ----
  let timer: any

  // ---- STATE ----
  const [drawerAction, setDrawerAction] = useState(false)
  const [smallDiamonds, setSmallDiamonds] = useState<any>([])
  const [searchFilter, setSearchFilter] = useState()
  const [smallDiamondDetail, setSmallDiamondDetail] = useState<any>()
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: '' })

  // ---- API ----
  const fetchSmallDiamondList = async (buPagination: ICommonPagination) => {
    try {
      const data = await SMALL_DIAMOND_LIST(buPagination)
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        setSmallDiamonds(data?.data.result)
        setPagination(data?.data.pagination)
      } else {
        toast.error(data?.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message)
    }
  }
  const fetchSmallDiamondDetail = async (product_id: string) => {
    try {
      const data = await SMALL_DIAMOND_DETAIL(product_id)
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        setSmallDiamondDetail(data?.data)
      } else {
        toast.error(data?.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message)
    }
  }

  // ---- useEffect ----
  useEffect(() => {
    fetchSmallDiamondList(pagination)
  }, [])

  useEffect(() => {
    searchSmallDiamonds()
  }, [searchFilter])

  // ---- FUNCTION ----
  const searchSmallDiamonds = async () => {
    if (timer) {
      clearTimeout(timer)
    }

    timer = setTimeout(() => {
      fetchSmallDiamondList({ ...pagination, current_page: 1, search_text: searchFilter })
    }, SEARCH_DELAY_TIME)
  }
  const handleChangeSortBy = (orderSort: any) => {
    fetchSmallDiamondList({
      ...pagination,
      sort_by: orderSort == undefined ? 'id' : orderSort.map((t: any) => t.field),
      order_by: orderSort == undefined ? 'ASC' : orderSort.map((t: any) => t.sort)
    })
  }
  const handleChangePerPageRows = (perPageRows: any) => {
    fetchSmallDiamondList({ ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
  }

  const viewOnClickHandler = (data: any) => {
    fetchSmallDiamondDetail(data.id)
    setDrawerAction(true)
  }

  const toggleWishlistDrawer = () => {
    setDrawerAction(!drawerAction)
  }
  // ----- Table column ----- //
  const column = [
    {
      flex: 1,
      value: 'stone',
      headerName: 'Stone',
      field: 'stone',
      text: 'text'
    },
    {
      flex: 1,
      value: 'stone_type',
      headerName: 'Stone Type',
      field: 'stone_type',
      text: 'text'
    },
    {
      flex: 1,
      value: 'shape',
      headerName: 'Stone shape',
      field: 'shape',
      text: 'text'
    },

    {
      flex: 1,
      value: 'weight',
      headerName: 'Stone weight',
      field: 'weight',
      text: 'text'
    },

    {
      flex: 1,
      value: 'clarity',
      headerName: 'Clarity',
      field: 'clarity',
      text: 'text'
    },

    {
      flex: 1,
      value: 'color',
      headerName: 'Color',
      field: 'color',
      text: 'text'
    },
    {
      flex: 1,
      value: 'cut_grade',
      headerName: 'Cut',
      field: 'cut_grade',
      text: 'text'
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
          <CardHeader title='Small Diamonds List'></CardHeader>
          <Divider />
          <TableHeader value={searchFilter} onChange={(e: any) => setSearchFilter(e.target.value)} />
          <DataTable
            column={column}
            rows={smallDiamonds}
            handleSortChanges={handleChangeSortBy}
            pageSize={parseInt(pagination.per_page_rows.toString())}
            iconTitle={'User'}
            rowCount={pagination.total_items}
            page={pagination.current_page - 1}
            onPageChange={handleChangePerPageRows}
          />
        </Card>
      </Grid>
      <Drawer
        open={drawerAction}
        anchor='right'
        variant='temporary'
        onClose={toggleWishlistDrawer}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 600, sm: 500 } } }}
      >
        <Box sx={{ padding: 2 }}>
          <Typography
            variant='h5'
            sx={{ mb: 2, cursor: 'pointer', marginLeft: 5, marginTop: 5, marginBottom: 5 }}
            onClick={toggleWishlistDrawer}
          >
            Small Diamond Detail
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <Table>
            <TableBody>
              {smallDiamondDetail &&
                smallDetail?.data.map(t => {
                  return (
                    <TableRow key={t.title}>
                      <TableCell
                        sx={{
                          fontWeight: 'bold',
                          textTransform: 'capitalize',
                          fontSize: 17
                        }}
                      >
                        {t.title}
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 17
                        }}
                      >
                        {smallDiamondDetail[t.filed] === null ? '-' : smallDiamondDetail[t.filed]}
                      </TableCell>
                    </TableRow>
                  )
                })}
            </TableBody>
          </Table>
        </Box>
      </Drawer>
    </Grid>
  )
}

export default SmallDiamondList
