// ** MUI Imports
import {
  Divider,
  Grid,
  Card,
  Drawer,
  Box,
  Accordion,
  AccordionDetails,
  AccordionSummary,
  CardMedia,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Typography
} from '@mui/material'
import { useEffect, useState } from 'react'
import TableHeader from 'src/customComponents/data-table/header'
import { toast } from 'react-hot-toast'
import cartField from '../../../public/Json/cart-field.json'
import { GET_CART_DETAIL } from 'src/services/AdminServices'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import CommonTable from 'src/customComponents/data-table/material-react-table'

const CartList = () => {
  let timer: any

  // ----- State ----- //
  const [drawerAction, setDrawerAction] = useState(false)
  const [selectedCartId, setSelectedCartId] = useState<number | null>(null)
  const [data, setData] = useState<any>()

  // ----- Function ----- //

  const ordersDetailsData = async (selectedCartId: any) => {
    try {
      const data = await GET_CART_DETAIL(selectedCartId)
      if ((data && data.code === 200) || data.code === '200') {
        const cartData = data?.data
        setData(cartData)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message)
    }

    return false
  }

  const toggleCartDrawer = () => {
    setDrawerAction(!drawerAction)
    setData('')
    setSelectedCartId(0)
  }

  const viewOnClickHandler = (id: any) => {
    setDrawerAction(true)
    setSelectedCartId(id?.id)
  }

  // ----- useEffect ----- //
  useEffect(() => {
    if (selectedCartId) {
      ordersDetailsData(selectedCartId)
    }
  }, [selectedCartId])

  // ----- Table column ----- //

  const column = [
    {
      width: 100,
      value: 'action',
      headerName: 'action',
      field: 'action',
      view: 'view',
      sortable: false,
      viewOnClick: viewOnClickHandler
    },
    {
      width: 100,
      value: 'first_name',
      value2: 'last_name',
      headerName: 'Full Name',
      field: 'first_name',
      twoName: 'twoName'
    },
    {
      width: 100,
      value: 'phone_number',
      headerName: 'Phone Number',
      field: 'phone_number',
      phoneNumber: 'phoneNumber'
    },
    {
      width: 150,
      value: 'email',
      headerName: 'email',
      field: 'email',
      text: 'text'
    },
    {
      width: 100,
      value: 'product',
      headerName: 'Stock Id',
      field: 'id',
      productName: 'productName'
    },
    {
      width: 100,
      value: 'company_name',
      headerName: 'Company Name',
      field: 'company_name',
      text: 'text'
    },
    {
      width: 100,
      value: 'company_website',
      headerName: 'Company Website',
      field: 'company_website',
      text: 'text'
    },
    {
      width: 100,
      value: 'country',
      headerName: 'country',
      field: 'country',
      text: 'text'
    }
  ]

  const UserDataList = () => {
    return (
      <>
        <Accordion>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography>User Data</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <TableContainer component={Paper}>
              <Table>
                <TableBody>
                  <TableRow>
                    <TableCell>Name</TableCell>
                    <TableCell>
                      {data?.first_name ? data?.first_name : '-'} {data?.last_name ? data?.last_name : '-'}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Email</TableCell>
                    <TableCell>{data?.email ? data?.email : '-'}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Phone number</TableCell>
                    <TableCell>{data?.phone_number ? data?.phone_number?.slice(0, 3) + - + data?.phone_number?.slice(3) : '-'}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </AccordionDetails>
        </Accordion>
        <Accordion>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography>Company Data</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <TableContainer component={Paper}>
              <Table>
                <TableBody>
                  <TableRow>
                    <TableCell>Company Name</TableCell>
                    <TableCell>{data?.company_name ? data?.company_name : '-'}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Company Website</TableCell>
                    <TableCell>
                      <a href={data?.company_website} target='_blank' rel='noopener noreferrer'>
                        {data?.company_website ? data?.company_website : '-'}
                      </a>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Registration Number</TableCell>
                    <TableCell>{data?.registration_number ? data?.registration_number : '-'}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Address</TableCell>
                    <TableCell>{data?.address ? data?.address : '-'}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>City</TableCell>
                    <TableCell>{data?.city ? data?.city : '-'}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>State</TableCell>
                    <TableCell>{data?.state ? data?.state : '-'}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Country</TableCell>
                    <TableCell>{data?.country ? data?.country : '-'}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Postcode</TableCell>
                    <TableCell>{data?.postcode ? data?.postcode : '-'}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </AccordionDetails>
        </Accordion>
      </>
    )
  }

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <TableHeader
            title={true}
            titleTect="Cart List"
          />
          <CommonTable
            columns={column}
            endpoint={"v1/admin/cart"}
          />
        </Card>
      </Grid>
      <Drawer
        open={drawerAction}
        anchor='right'
        variant='temporary'
        onClose={toggleCartDrawer}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 600, sm: 500 } } }}
      >
        <Box sx={{ padding: 0 }}>
          <Typography
            variant='h5'
            sx={{ mb: 2, cursor: 'pointer', marginLeft: 5, marginTop: 5, marginBottom: 5 }}
            onClick={toggleCartDrawer}
          >
            Cart List Data
          </Typography>
          <Divider sx={{ mb: 2 }} />

          <Typography variant="h5" fontWeight="bold" sx={{ color: '#BC5181', marginLeft: 5, marginTop: 5 }}>
            {data?.product?.weight} ct {data?.product?.shapeName} {data?.product?.colorName} {data?.product?.color_intensityName} Diamond
          </Typography>

          <Grid margin={5}>
            <Card>
              <CardMedia
                component='img'
                alt='Wishlist Image'
                height='full'
                image={data?.product?.image ? data?.product?.image : '/images/diamond-animation.gif'}
                title='Wishlist Image'
                sx={{ borderRadius: 1 }}
                onProgress={(e) => {
                  e.preventDefault();
                  const targetElement = e.target as HTMLImageElement;
                  targetElement.src = '/images/diamond-animation.gif';
                  targetElement.style.opacity = "0.5";
                }}
                onError={(e) => {
                  e.preventDefault();
                  const targetElement = e.target as HTMLImageElement;
                  targetElement.src = '/images/diamond-animation.gif';
                  targetElement.style.opacity = "0.5";
                }}
              />
            </Card>
          </Grid>

          {/* item data */}
          <Typography variant='h6' sx={{ mb: 2, cursor: 'pointer', marginLeft: 5, marginTop: 5, marginBottom: 5 }}>
            Item Data
          </Typography>
          <TableContainer component={Paper}>
            <Table>
              <TableBody>
                {data &&
                  cartField.field.map((t: any) => (
                    <TableRow key={t.title}>
                      <TableCell
                        sx={{
                          textTransform: 'capitalize',
                          fontWeight: 700
                        }}
                      >
                        {t.title.replaceAll('_', ' ')}
                      </TableCell>
                      <TableCell style={{ wordWrap: 'break-word', whiteSpace: 'normal' }}>
                        {data?.product?.[t.field] === null
                          ? '-'
                          : t.field === 'rate'
                            ? data?.product?.[t.field].toFixed(2)
                            : data?.product?.[t.field]}
                      </TableCell>
                    </TableRow>
                  ))}

                <TableRow>
                  <TableCell
                    sx={{
                      textTransform: 'capitalize',
                      fontWeight: 700
                    }}
                  >
                    Video Link
                  </TableCell>
                  <TableCell
                    sx={{
                      wordWrap: 'break-word',
                      whiteSpace: 'normal',
                      maxWidth: '325px',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: 'block',
                    }}
                  >
                    <a href={data?.product?.video} target='_blank' rel='noopener noreferrer'>
                      {data?.product?.video ? data?.product?.video : '-'}
                    </a>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell
                    sx={{
                      textTransform: 'capitalize',
                      fontWeight: 700
                    }}
                  >
                    Certificate Link
                  </TableCell>
                  <TableCell>
                    <a href={data?.product?.certificate} target='_blank' rel='noopener noreferrer'>
                      {data?.product?.certificate ? data?.product?.certificate : '-'}
                    </a>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
          <UserDataList />
        </Box>
      </Drawer>
    </Grid>
  )
}

export default CartList
