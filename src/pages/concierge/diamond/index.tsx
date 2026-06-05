// ** MUI Imports
import {
  Divider,
  Grid,
  Card,
  Drawer,
  Typography,
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Accordion,
  AccordionDetails,
  AccordionSummary
} from '@mui/material'
import { useEffect, useState } from 'react'
import TableHeader from 'src/customComponents/data-table/header'
import { DEFAULT_STATUS_CODE_SUCCESS, SEARCH_DELAY_TIME, appErrors } from 'src/AppConstants'
import { toast } from 'react-hot-toast'
import { ICommonPagination } from 'src/data/interface'
import { createPagination } from 'src/utils/sharedFunction'
import { useRouter } from 'next/router'
import { FormType } from 'src/utils/formTitle'
import { DIAMOND_CONCIERGE_DETAIL, DIAMOND_CONCIERGE_LIST } from 'src/services/AdminServices'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import { formatPhoneNumber } from 'src/@core/layouts/utils'
import CommonTable from 'src/customComponents/data-table/material-react-table'

const UserList = () => {
  let timer: any

  // ----- State ----- //
  const [diamondConciergeDetailData, setDiamondConciergeDetailData] = useState<any>()
  const [selectedConciergeId, setSelectedConciergeId] = useState<number | null>(null)
  const [drawerAction, setDrawerAction] = useState(false)

  // ----- Hook ----- //
  const viewOnClickHandler = (id: any) => {
    setDrawerAction(true)
    setSelectedConciergeId(id?.id)
  }

  // ---- diamond concierge detail Data ---- //

  const ordersDetailsData = async (selectedConciergeId: any) => {
    try {
      const data = await DIAMOND_CONCIERGE_DETAIL(selectedConciergeId)
      if (data.code == DEFAULT_STATUS_CODE_SUCCESS) {
        setDiamondConciergeDetailData(data.data)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message)
    }

    return false
  }

  useEffect(() => {
    if (selectedConciergeId) {
      ordersDetailsData(selectedConciergeId)
    }
  }, [selectedConciergeId])

  const toggleCartDrawer = () => {
    setDrawerAction(!drawerAction)
  }

  // ----- Table column ----- //

  const column = [
    {
      flex: 1,
      value: 'action',
      headerName: 'action',
      field: 'action',
      view: 'view',
      sortable: false,
      viewOnClick: viewOnClickHandler
    },
    {
      flex: 1,
      value: 'name',
      headerName: 'Name',
      field: 'name',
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
      flex: 1,
      value: 'phone_number',
      headerName: 'Phone Number',
      field: 'phone_number',
      phoneNumber: 'phoneNumber'
    },
    {
      flex: 2,
      value: 'message',
      headerName: 'Message',
      field: 'message',
      text: 'text'
    },
    {
      flex: 1,
      value: 'stones',
      headerName: 'Stones',
      field: 'stones',
      text: 'text'
    },
    {
      flex: 1,
      value: 'weight',
      headerName: 'Weight',
      field: 'weight',
      text: 'text'
    }
  ]

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <TableHeader
            titleTect="Diamond Concierge List"
            title={true}
          />
          <CommonTable
            columns={column}
            endpoint={"v1/admin/diamond-concierge"}
          />

        </Card>
      </Grid>

      <Drawer
        open={drawerAction}
        anchor='right'
        variant='temporary'
        onClose={toggleCartDrawer}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 600, sm: 700 } } }}
      >
        <Box sx={{ padding: 2 }}>
          <Typography
            variant='h5'
            sx={{ mb: 2, cursor: 'pointer', marginLeft: 5, marginTop: 5, marginBottom: 5, fontWeight: 'bold' }}
            onClick={toggleCartDrawer}
          >
            Diamond Concierge Detail
          </Typography>
          <Divider sx={{ mb: 2 }} />

          {/* diamond concierge form data */}
          <TableContainer component={Paper}>
            <Table>
              <TableBody>
                <TableRow>
                  <TableCell sx={{ fontSize: '14px', fontWeight: 600 }}>Name :-</TableCell>
                  <TableCell sx={{ fontSize: '14px' }}>{diamondConciergeDetailData?.name}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell sx={{ fontSize: '14px', fontWeight: 600 }}>Email :-</TableCell>
                  <TableCell sx={{ fontSize: '14px' }}>{diamondConciergeDetailData?.email}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell sx={{ fontSize: '14px', fontWeight: 600 }}>Phone number :-</TableCell>
                  <TableCell sx={{ fontSize: '14px' }}>{formatPhoneNumber(diamondConciergeDetailData?.phone_number)}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell sx={{ fontSize: '14px', fontWeight: 600 }}>Message :-</TableCell>
                  <TableCell sx={{ fontSize: '14px' }}>{diamondConciergeDetailData?.message}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell sx={{ fontSize: '14px', fontWeight: 600 }}>Clarity :-</TableCell>
                  <TableCell sx={{ fontSize: '14px' }}>{diamondConciergeDetailData?.clarityData?.name}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell sx={{ fontSize: '14px', fontWeight: 600 }}>Color :-</TableCell>
                  <TableCell sx={{ fontSize: '14px' }}>{diamondConciergeDetailData?.colorData?.name}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell sx={{ fontSize: '14px', fontWeight: 600 }}>Shape :-</TableCell>
                  <TableCell sx={{ fontSize: '14px' }}>{diamondConciergeDetailData?.shapeData?.name}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell sx={{ fontSize: '14px', fontWeight: 600 }}>Stone :-</TableCell>
                  <TableCell sx={{ fontSize: '14px' }}>{diamondConciergeDetailData?.stonesData?.name}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>

          {/* user data */}
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <p style={{ fontSize: '16px', fontWeight: 'bold' }}>User Data</p>
            </AccordionSummary>
            <AccordionDetails>
              <TableContainer>
                <Table>
                  <TableBody>
                    <TableRow>
                      <TableCell sx={{ fontSize: '14px', fontWeight: 600 }}>Name :-</TableCell>
                      <TableCell sx={{ fontSize: '14px' }}>
                        {diamondConciergeDetailData?.user?.first_name ? diamondConciergeDetailData?.user?.first_name : '' +
                          ' ' +
                          diamondConciergeDetailData?.user?.last_name ? diamondConciergeDetailData?.user?.last_name : ''}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontSize: '14px', fontWeight: 600 }}>Email :-</TableCell>
                      <TableCell sx={{ fontSize: '14px' }}>{diamondConciergeDetailData?.user?.email}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontSize: '14px', fontWeight: 600 }}>Phone number :-</TableCell>
                      <TableCell sx={{ fontSize: '14px' }}>{diamondConciergeDetailData?.user?.phone_number ? formatPhoneNumber(diamondConciergeDetailData?.user?.phone_number) : ''}</TableCell>
                    </TableRow>

                  </TableBody>
                </Table>
              </TableContainer>
            </AccordionDetails>
          </Accordion>

          {/* company data */}
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <p style={{ fontSize: '16px', fontWeight: 'bold' }}>Customers Data</p>
            </AccordionSummary>
            <AccordionDetails>
              <TableContainer >
                <Table>
                  <TableBody>
                    <TableRow>
                      <TableCell sx={{ fontSize: '14px', fontWeight: 600 }}>Company Name :-</TableCell>
                      <TableCell sx={{ fontSize: '14px' }}>{diamondConciergeDetailData?.user?.customer_name}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontSize: '14px', fontWeight: 600 }}>Company Website :-</TableCell>
                      <TableCell sx={{ fontSize: '14px' }}>
                        <a
                          href={diamondConciergeDetailData?.user?.customer_website}
                          target='_blank'
                          rel='noopener noreferrer'
                        >
                          {diamondConciergeDetailData?.user?.customer_website}
                        </a>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontSize: '14px', fontWeight: 600 }}>Registration No :-</TableCell>
                      <TableCell>{diamondConciergeDetailData?.user?.registration_number}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontSize: '14px', fontWeight: 600 }}>Address :-</TableCell>
                      <TableCell sx={{ fontSize: '14px' }}>{diamondConciergeDetailData?.user?.address}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontSize: '14px', fontWeight: 600 }}>City :-</TableCell>
                      <TableCell sx={{ fontSize: '14px' }}>{diamondConciergeDetailData?.user?.city}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontSize: '14px', fontWeight: 600 }}>State :-</TableCell>
                      <TableCell sx={{ fontSize: '14px' }}>{diamondConciergeDetailData?.user?.state}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontSize: '14px', fontWeight: 600 }}>Country :-</TableCell>
                      <TableCell sx={{ fontSize: '14px' }}>{diamondConciergeDetailData?.user?.country}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontSize: '14px', fontWeight: 600 }}>Pincode :-</TableCell>
                      <TableCell sx={{ fontSize: '14px' }}>{diamondConciergeDetailData?.user?.postcode}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </AccordionDetails>
          </Accordion>
        </Box>
      </Drawer>
    </Grid>
  )
}

export default UserList
