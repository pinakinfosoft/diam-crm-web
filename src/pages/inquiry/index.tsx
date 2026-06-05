import { Box, Drawer, Grid, Link, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material'
import { Card, CardHeader, Divider } from '@mui/material'
import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { DEFAULT_STATUS_CODE_SUCCESS, SEARCH_DELAY_TIME } from 'src/AppConstants'
import DataTable from 'src/customComponents/data-table/table'
import { ICommonPagination } from 'src/data/interface'
import { INQUIRY_LIST } from 'src/services/AdminServices'
import { createPagination } from 'src/utils/sharedFunction'
import TableHeader from 'src/customComponents/data-table/header'
import CommonTable from 'src/customComponents/data-table/material-react-table'

const Inquiry = () => {

  // ---- state ---- //

  const [drawerAction, setDrawerAction] = useState(false)
  const [viewData, setViewData] = useState<any>()

  // ---- function ---- //

  const toggleWishlistDrawer = () => {
    setDrawerAction(!drawerAction)
  }

  const viewOnClickHandler = (data: any) => {
    const view = data
    delete view.id
    delete view.created_at
    setViewData(view)
    setDrawerAction(true)
  }

  // column
  const column = [
    {
      width: 150,
      value: 'action',
      headerName: 'action',
      field: 'action',
      view: 'view',
      sortable: false,
      viewOnClick: viewOnClickHandler
    },
    {
      width: 250,
      value: 'inquiry_number',
      headerName: 'Inquiry Number',
      field: 'inquiry_number',
      text: 'text'
    },
    {
      width: 150,
      value: 'total',
      headerName: 'total',
      field: 'total',
      price: 'price'
    },
    {
      width: 350,
      value: 'email',
      headerName: 'email',
      field: 'email',
      text: 'text'
    },
    {
      width: 500,
      value: 'inquiry_note',
      headerName: 'message',
      field: 'inquiry_note',
      text: 'text'
    }
  ]

  return (
    <>
      <Grid container spacing={6}>
        <Grid item xs={12}>
          <Card>
            <TableHeader
              title={true}
              titleTect="Multiple Inquiry List"
            />
            <CommonTable
              columns={column}
              endpoint={"v1/admin/inquiry"}
            />
          </Card>
        </Grid>
      </Grid>
      <Drawer
        open={drawerAction}
        anchor='right'
        variant='temporary'
        onClose={toggleWishlistDrawer}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 800, sm: 700 } } }}
      >
        <Box sx={{ padding: 0 }}>
          <Typography
            variant='h5'
            sx={{ mb: 2, cursor: 'pointer', marginLeft: 5, marginTop: 5, marginBottom: 5 }}
            onClick={toggleWishlistDrawer}
          >
            Inquiry Detail
          </Typography>
          <Divider />

          {viewData && (
            <Box sx={{ minWidth: 400, backgroundColor: '#f9f9f9' }}>

              <Box sx={{ mb: 4, textAlign: 'center', display: 'flex', justifyContent: 'space-between', px: '24px', py: 4 }}>
                <Box sx={{ display: 'flex' }}>
                  <Typography variant="h5" sx={{ display: 'flex' }}>{`Inquiry Number :`}
                    <Typography variant="h5" fontWeight={500} sx={{ color: '#BC5181', pl: 1 }}>
                      {viewData?.inquiry_number}
                    </Typography>
                  </Typography>
                </Box>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "4px 16px",
                    borderRadius: "8px",
                    backgroundColor: "white",
                    textAlign: "center",
                    border: '1px solid lightpink'
                  }}
                >
                  <Typography
                    variant="h6"
                    fontWeight="medium"
                    sx={{ marginRight: "8px", color: "grey.700" }}
                  >
                    Total :
                  </Typography>
                  <Typography
                    variant="h6"
                    fontWeight="bold"
                    color="primary"
                    sx={{ display: "inline-block" }}
                  >
                    `$ {viewData?.total}`
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ mb: 2 }}>
                <Typography variant="h6" sx={{ pl: '24px' }}>Inquiry Details</Typography>
                <TableContainer component={Paper} sx={{ mt: 1 }}>
                  <Table>
                    <TableBody>
                      <TableRow>
                        <TableCell sx={{ minWidth: '125px' }}><strong>Note:</strong></TableCell>
                        <TableCell sx={{ minWidth: '125px' }}>{viewData?.inquiry_note}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell><strong>Email:</strong></TableCell>
                        <TableCell>{viewData?.email}</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>

              <Box sx={{ mb: 2 }}>
                <Typography variant="h6" sx={{ pl: '24px' }}>Address</Typography>
                <TableContainer component={Paper} sx={{ mt: 1 }}>
                  <Table>
                    <TableBody>
                      <TableRow>
                        <TableCell sx={{ minWidth: '105px' }}><strong>Name:</strong></TableCell>
                        <TableCell>{`${viewData?.inquiry_address.first_name} ${viewData?.inquiry_address.last_name}`}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell sx={{ minWidth: '105px' }}><strong>Phone:</strong></TableCell>
                        <TableCell>{viewData?.inquiry_address.phone_number}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell sx={{ minWidth: '105px' }}><strong>Address:</strong></TableCell>
                        <TableCell>
                          {`${viewData?.inquiry_address.address}, ${viewData?.inquiry_address.city}, 
                              ${viewData?.inquiry_address.state}, ${viewData?.inquiry_address.country} - ${viewData?.inquiry_address.postcode}`}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>

              <Box sx={{ mb: 2 }}>
                <Typography variant="h6" sx={{ pl: '24px' }}>Diamond Products</Typography>
                <TableContainer component={Paper} sx={{ mt: 1 }}>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Stock ID</TableCell>
                        <TableCell>Weight</TableCell>
                        <TableCell>Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {viewData?.diamondProduct.map((product: any, index: number) => (
                        <TableRow key={index}>
                          <TableCell>{product.stock_id}</TableCell>
                          <TableCell>{`${product.weight} ct`}</TableCell>
                          <TableCell>{product.status}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>

              <Box>
                <Typography variant="h6" sx={{ pl: '24px' }}>User Information</Typography>
                <TableContainer component={Paper} sx={{ mt: 1 }}>
                  <Table>
                    <TableBody>
                      <TableRow>
                        <TableCell sx={{ minWidth: '125px' }}><strong>Name:</strong></TableCell>
                        <TableCell>{`${viewData?.user.first_name} ${viewData?.user.last_name}`}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell sx={{ minWidth: '125px' }}><strong>Phone:</strong></TableCell>
                        <TableCell>{viewData?.user.phone_number}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell sx={{ minWidth: '125px' }}><strong>Email:</strong></TableCell>
                        <TableCell>{viewData?.user.email}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell sx={{ minWidth: '125px' }}><strong>Company:</strong></TableCell>
                        <TableCell>{viewData?.user.company_name}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell sx={{ minWidth: '125px' }}><strong>Website:</strong></TableCell>
                        <TableCell>
                          <Link href={`https://${viewData?.user.company_website}`} target="_blank" rel="noreferrer">
                            {viewData?.user.company_website}
                          </Link>
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell sx={{ minWidth: '125px' }}><strong>Registration No:</strong></TableCell>
                        <TableCell>{viewData?.user.registration_number}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell sx={{ minWidth: '125px' }}><strong>Address:</strong></TableCell>
                        <TableCell>
                          {`${viewData?.user.address}, ${viewData?.user.city}, 
                              ${viewData?.user.state}, ${viewData?.user.country} - ${viewData?.user.postcode}`}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            </Box>
          )}
        </Box>
      </Drawer>
    </>
  )
}

export default Inquiry
