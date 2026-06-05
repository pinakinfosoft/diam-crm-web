import {
  Box,
  Card,
  CardContent,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Typography
} from '@mui/material'
import CustomAvatar from 'src/@core/components/mui/avatar'
import { Icon } from '@iconify/react'
import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { BUSINESS_USER_STATUS, GET_USER_DETAIL_BY_ID } from 'src/services/AdminServices'
import { appErrors } from 'src/AppConstants'
import { formatPhoneNumber } from 'src/@core/layouts/utils'
import Tab from '@mui/material/Tab';
import TabContext from '@mui/lab/TabContext';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';
import UserDashboard from '../user-dashboard'
import UserMemoHistory from '../user-memo-history'
import UserInvoiceHistory from '../user-invoice-history'
import CreditNote from '../creditNote'
import WalletNote from '../walletNote'

interface PdfFile {
  id: string;
  file_path: string;
}

const UserDetails = () => {

  // ---- State ---- //
  const [userDetail, setUserDetail] = useState<any>()
  const [userStatus, setUserStatus] = useState<any>()
  const [status, setStatus] = useState<any>()
  const [value, setValue] = useState('1');

  // ---- const ---- //
  const router = useRouter()
  const { id } = router.query
  const UserData = userDetail?.user
  const imageName = userDetail?.user?.image_path?.substring(userDetail?.user?.image_path?.lastIndexOf('/') + 1);
  const cleanImageName = imageName?.split('?')[0];
  const pdfFiles = userDetail?.user?.id_pdf || [];

  // ---- Function ---- //
  const userData = async (id: any) => {
    if (id) {
      try {
        const data = await GET_USER_DETAIL_BY_ID(JSON.parse(id))
        if (data.code === 200 || data.code === '200') {
          setUserDetail(data.data)
        }
      } catch (e: any) {
        toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
      }
    }

    return false
  }

  const handleChange = (event: React.SyntheticEvent, newValue: string) => {
    setValue(newValue);
  };

  const statusApi = async (statusData: any) => {
    const payload = {
      status: statusData
    }
    try {
      const data = await BUSINESS_USER_STATUS(id, payload)
      if (data.code === 200 || data.code === '200') {
        toast.success(data.message)
        userData(id)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }

    return false
  }

  const getWebsiteUrl = (url: any) => {
    if (!url) return '#';

    return url.startsWith('http://') || url.startsWith('https://') ? url : `https://${url}`;
  };

  // ---- use effect ---- //
  useEffect(() => {
    if (router.isReady && id) {
      userData(id)
    }
  }, [router.isReady, id])

  useEffect(() => {
    if (userDetail?.user?.is_verified === 'admin_verified') {
      setUserStatus('Verified')
    } else if (userDetail?.user?.is_verified === 'user_verified') {
      setUserStatus('Pending')
    } else {
      setUserStatus('Not Verified')
    }
  }, [userDetail])

  useEffect(() => {
    if (userDetail) {
      setStatus(userDetail?.user?.is_verified)
    }
  }, [userDetail])

  return (
    <div>
      {userDetail !== undefined && <Grid container spacing={12}>
        <Grid item xs={12} md={12} lg={12}>
          <Box sx={{ padding: 2 }}>
            <IconButton onClick={() => window.close()} color='primary'>
              <Icon icon='material-symbols:arrow-back-rounded' />
            </IconButton>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 2 }}>
              <Card sx={{
                flex: '1 1 300px', minWidth: 280, maxWidth: 400,
                m: 2,
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                borderRadius: 2,
                background: 'linear-gradient(to bottom, #ffffff, #f8f9fa)',
                border: '1px solid #e0e0e0'
              }}>
                <Box sx={{
                  background: '#f8f9fa',
                  borderBottom: '1px solid #e0e0e0',
                  p: 3,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center'
                }}>
                  <CustomAvatar
                    src=''
                    variant='circular'
                    alt=''
                    sx={{
                      width: 100,
                      height: 100,
                      mb: 4,
                      boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
                      border: '4px solid #fff'
                    }}
                  />
                  {status && userDetail?.user?.is_verified !== 'not_verified' && (
                    <FormControl sx={{ minWidth: 200 }}>
                      <InputLabel id='status-label' size='small'>
                        Status
                      </InputLabel>
                      <Select
                        size='small'
                        disabled={userDetail?.user?.is_verified === 'not_verified'}
                        onChange={(e: any) => {
                          statusApi(e.target.value)
                          setStatus(e.target.value)
                        }}
                        label='Status'
                        id='status-select'
                        labelId='status-label'
                        defaultValue={status}
                        sx={{
                          '& .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#e0e0e0'
                          }
                        }}
                      >
                        <MenuItem value={'user_verified'}>Pending</MenuItem>
                        <MenuItem value={'admin_verified'}>Verify</MenuItem>
                      </Select>
                    </FormControl>
                  )}
                </Box>
                <Box sx={{ p: 3 }}>
                  <Typography
                    variant='subtitle1'
                    sx={{
                      color: '#2c3e50',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      mb: 3,
                      borderBottom: '2px solid #3498db',
                      pb: 1,
                      display: 'inline-block'
                    }}
                  >
                    User Details
                  </Typography>
                  <Box sx={{
                    pt: 2,
                    '& .detail-row': {
                      mb: 3,
                      p: 1.5,
                      borderRadius: 1,
                      '&:hover': {
                        bgcolor: '#f8f9fa'
                      }
                    }
                  }}>
                    <Box className="detail-row" sx={{ display: 'flex', alignItems: 'center' }}>
                      <Box sx={{ mr: 2, display: 'flex', alignItems: 'center' }}>
                        <Icon icon="mdi:account" fontSize={20} color="#666" />
                      </Box>
                      <Typography sx={{ fontWeight: 500, minWidth: '30%', color: '#546e7a' }}>Username</Typography>
                      <Typography sx={{ color: '#2c3e50' }}>
                        {UserData?.first_name + ' ' + UserData?.last_name}
                      </Typography>
                    </Box>
                    <Box className="detail-row" sx={{ display: 'flex', alignItems: 'center' }}>
                      <Box sx={{ mr: 2, display: 'flex', alignItems: 'center' }}>
                        <Icon icon="mdi:phone" fontSize={20} color="#666" />
                      </Box>
                      <Typography sx={{ fontWeight: 500, minWidth: '30%', color: '#546e7a' }}>Contact</Typography>
                      <Typography sx={{ color: '#2c3e50' }}>
                        {formatPhoneNumber(UserData?.phone_number)}
                      </Typography>
                    </Box>
                    <Box className="detail-row" sx={{ display: 'flex', alignItems: 'center' }}>
                      <Box sx={{ mr: 2, display: 'flex', alignItems: 'center' }}>
                        <Icon icon="mdi:email" fontSize={20} color="#666" />
                      </Box>
                      <Typography sx={{ fontWeight: 500, minWidth: '30%', color: '#546e7a' }}>Email</Typography>
                      <Typography sx={{ color: '#2c3e50', maxWidth: 200, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {UserData?.email}
                      </Typography>
                    </Box>
                    <Box className="detail-row" sx={{ display: 'flex', alignItems: 'center' }}>
                      <Box sx={{ mr: 2, display: 'flex', alignItems: 'center' }}>
                        <Icon icon="mdi:check-decagram" fontSize={20} color="#666" />
                      </Box>
                      <Typography sx={{ fontWeight: 500, minWidth: '30%', color: '#546e7a' }}>Status</Typography>
                      <Typography sx={{
                        color: userStatus === 'Verified' ? '#2ecc71' : userStatus === 'Pending' ? '#f39c12' : '#e74c3c',
                        fontWeight: 500
                      }}>
                        {userStatus}
                      </Typography>
                    </Box>
                    <Box className="detail-row" sx={{ display: 'flex', alignItems: 'flex-start' }}>
                      <Box sx={{ mr: 2, display: 'flex', alignItems: 'center', mt: 0.5 }}>
                        <Icon icon="mdi:note-text-outline" fontSize={20} color="#666" />
                      </Box>
                      <Typography sx={{ fontWeight: 500, minWidth: '30%', color: '#546e7a', mt: 0.2 }}>Remarks</Typography>
                      <Typography
                        sx={{
                          color: '#2c3e50',
                          whiteSpace: 'pre-line',
                          wordBreak: 'break-word',
                          flex: 1
                        }}
                      >
                        {UserData?.remarks
                          ? UserData.remarks.replace(/\r\n/g, '\n').replace(/\n{2,}/g, '\n').trim()
                          : '-'}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              </Card>
              <Card sx={{
                flex: '1 1 300px', minWidth: 280, maxWidth: 400, m: 2,
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                borderRadius: 2,
                background: 'linear-gradient(to bottom, #ffffff, #f8f9fa)',
                border: '1px solid #e0e0e0'
              }}>
                <Box sx={{ p: 3 }}>
                  <Typography
                    variant='subtitle1'
                    sx={{
                      color: '#2c3e50',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      mb: 3,
                      borderBottom: '2px solid #3498db',
                      pb: 1,
                      display: 'inline-block'
                    }}
                  >
                    Company Details
                  </Typography>
                  <Box sx={{
                    pt: 2,
                    '& .detail-row': {
                      mb: 3,
                      p: 1.5,
                      borderRadius: 1,
                      '&:hover': {
                        bgcolor: '#f8f9fa'
                      }
                    }
                  }}>
                    <Box sx={{ mb: 5, display: 'flex', alignItems: 'center' }}>
                      <Box sx={{ mr: 2, display: 'flex', alignItems: 'center' }}>
                        <Icon icon="mdi:identifier" fontSize={20} color="#666" />
                      </Box>
                      <Typography sx={{ fontWeight: 500, minWidth: '40%', color: '#546e7a' }}>Registration Number</Typography>
                      <Typography sx={{ color: '#2c3e50' }}>{userDetail?.registration_number}</Typography>
                    </Box>
                    <Box sx={{ mb: 5, display: 'flex', alignItems: 'center' }}>
                      <Box sx={{ mr: 2, display: 'flex', alignItems: 'center' }}>
                        <Icon icon="mdi:domain" fontSize={20} color="#666" />
                      </Box>
                      <Typography sx={{ fontWeight: 500, minWidth: '40%', color: '#546e7a' }}>Company Name</Typography>
                      <Typography sx={{ color: '#2c3e50' }}>{userDetail?.company_name}</Typography>
                    </Box>
                    <Box sx={{ mb: 5, display: 'flex', alignItems: 'center' }}>
                      <Box sx={{ mr: 2, display: 'flex', alignItems: 'center' }}>
                        <Icon icon="mdi:flag" fontSize={20} color="#666" />
                      </Box>
                      <Typography sx={{ fontWeight: 500, minWidth: '40%', color: '#546e7a' }}>Country</Typography>
                      <Typography sx={{ color: '#2c3e50' }}>{userDetail?.country}</Typography>
                    </Box>
                    <Box sx={{ mb: 5, display: 'flex', alignItems: 'center' }}>
                      <Box sx={{ mr: 2, display: 'flex', alignItems: 'center' }}>
                        <Icon icon="mdi:city" fontSize={20} color="#666" />
                      </Box>
                      <Typography sx={{ fontWeight: 500, minWidth: '40%', color: '#546e7a' }}>City</Typography>
                      <Typography sx={{ color: '#2c3e50' }}>{userDetail?.city}</Typography>
                    </Box>
                    <Box sx={{ mb: 5, display: 'flex', alignItems: 'center' }}>
                      <Box sx={{ mr: 2, display: 'flex', alignItems: 'center' }}>
                        <Icon icon="mdi:map" fontSize={20} color="#666" />
                      </Box>
                      <Typography sx={{ fontWeight: 500, minWidth: '40%', color: '#546e7a' }}>State</Typography>
                      <Typography sx={{ color: '#2c3e50' }}>{userDetail?.state}</Typography>
                    </Box>
                    <Box sx={{ mb: 5, display: 'flex', alignItems: 'center' }}>
                      <Box sx={{ mr: 2, display: 'flex', alignItems: 'center' }}>
                        <Icon icon="mdi:map-marker" fontSize={20} color="#666" />
                      </Box>
                      <Typography sx={{ fontWeight: 500, minWidth: '40%', color: '#546e7a' }}>Address</Typography>
                      <Typography sx={{ color: '#2c3e50' }}>{userDetail?.address}</Typography>
                    </Box>
                    <Box sx={{ mb: 5, display: 'flex', alignItems: 'center' }}>
                      <Box sx={{ mr: 2, display: 'flex', alignItems: 'center' }}>
                        <Icon icon="mdi:postage-stamp" fontSize={20} color="#666" />
                      </Box>
                      <Typography sx={{ fontWeight: 500, minWidth: '40%', color: '#546e7a' }}>PostCode</Typography>
                      <Typography sx={{ color: '#2c3e50' }}>{userDetail?.postcode}</Typography>
                    </Box>
                    <Box sx={{ mb: 5, display: 'flex', alignItems: 'center' }}>
                      <Box sx={{ mr: 2, display: 'flex', alignItems: 'center' }}>
                        <Icon icon="mdi:web" fontSize={20} color="#666" />
                      </Box>
                      <Typography sx={{ fontWeight: 500, minWidth: '40%', color: '#546e7a' }}>Website</Typography>
                      <Box
                        component="a"
                        href={getWebsiteUrl(userDetail?.company_website)}
                        target="_blank"
                        rel="noopener noreferrer"
                        sx={{
                          color: '#3498db',
                          textDecoration: 'none',
                          '&:hover': {
                            textDecoration: 'underline'
                          }
                        }}
                      >
                        {userDetail?.company_website}
                      </Box>
                    </Box>
                  </Box>
                </Box>
              </Card>
              <Card sx={{
                flex: '1 1 300px', minWidth: 280, maxWidth: 400, m: 2,
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                borderRadius: 2,
                background: 'linear-gradient(to bottom, #ffffff, #f8f9fa)',
                border: '1px solid #e0e0e0'
              }}>
                <Box sx={{ p: 3 }}>
                  <Typography
                    variant='subtitle1'
                    sx={{
                      color: '#2c3e50',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      mb: 3,
                      borderBottom: '2px solid #3498db',
                      pb: 1,
                      display: 'inline-block'
                    }}
                  >
                    Financial Overview
                  </Typography>
                  <Box sx={{
                    '& .detail-row': {
                      mb: 3,
                      p: 1.5,
                      borderRadius: 1,
                      '&:hover': {
                        bgcolor: '#f8f9fa'
                      }
                    }
                  }}>
                    <Typography
                      variant='subtitle2'
                      sx={{
                        color: '#546e7a',
                        fontWeight: 600,
                        mb: 2,
                        mt: 1
                      }}
                    >
                      Memo Statistics
                    </Typography>
                    <Box sx={{ mb: 1, display: 'flex', alignItems: 'center' }}>
                      <Box sx={{ mr: 3 }}>
                        <Icon icon='mdi:file-document-outline' fontSize={20} color='#666' />
                      </Box>
                      <Typography sx={{ color: '#546e7a', fontWeight: 500, width: '100px' }}>Total:</Typography>
                      <Typography sx={{ color: '#2c3e50', fontWeight: 600 }}>{userDetail?.total_memo ? userDetail?.total_memo : '-'}</Typography>
                    </Box>
                    <Box sx={{ mb: 1, display: 'flex', alignItems: 'center' }}>
                      <Box sx={{ mr: 3 }}>
                        <Icon icon='mdi:scale-balance' fontSize={20} color='#666' />
                      </Box>
                      <Typography sx={{ color: '#546e7a', fontWeight: 500, width: '100px' }}>Weight:</Typography>
                      <Typography sx={{ color: '#2c3e50', fontWeight: 600 }}>{userDetail?.total_memo_weight ? `${userDetail?.total_memo_weight} ct` : '-'}</Typography>
                    </Box>
                    <Box sx={{ mb: 1, display: 'flex', alignItems: 'center' }}>
                      <Box sx={{ mr: 3 }}>
                        <Icon icon='mdi:currency-usd' fontSize={20} color='#666' />
                      </Box>
                      <Typography sx={{ color: '#546e7a', fontWeight: 500, width: '100px' }}>Value:</Typography>
                      <Typography sx={{ color: '#2c3e50', fontWeight: 600 }}>{userDetail?.total_memo_price ? `$ ${userDetail?.total_memo_price}` : '-'}</Typography>
                    </Box>
                    <Typography
                      variant='subtitle2'
                      sx={{
                        color: '#546e7a',
                        fontWeight: 600,
                        mb: 2,
                        mt: 3
                      }}
                    >
                      Invoice Statistics
                    </Typography>
                    <Box sx={{ mb: 1, display: 'flex', alignItems: 'center' }}>
                      <Box sx={{ mr: 3 }}>
                        <Icon icon='mdi:file-document' fontSize={20} color='#666' />
                      </Box>
                      <Typography sx={{ color: '#546e7a', fontWeight: 500, width: '100px' }}>Total:</Typography>
                      <Typography sx={{ color: '#2c3e50', fontWeight: 600 }}>{userDetail?.total_invoice ? userDetail?.total_invoice : '-'}</Typography>
                    </Box>
                    <Box sx={{ mb: 1, display: 'flex', alignItems: 'center' }}>
                      <Box sx={{ mr: 3 }}>
                        <Icon icon='mdi:scale-balance' fontSize={20} color='#666' />
                      </Box>
                      <Typography sx={{ color: '#546e7a', fontWeight: 500, width: '100px' }}>Weight:</Typography>
                      <Typography sx={{ color: '#2c3e50', fontWeight: 600 }}>{userDetail?.total_invoice_weight ? `${userDetail?.total_invoice_weight} ct` : '-'}</Typography>
                    </Box>
                    <Box sx={{ mb: 1, display: 'flex', alignItems: 'center' }}>
                      <Box sx={{ mr: 3 }}>
                        <Icon icon='mdi:currency-usd' fontSize={20} color='#666' />
                      </Box>
                      <Typography sx={{ color: '#546e7a', fontWeight: 500, width: '100px' }}>Value:</Typography>
                      <Typography sx={{ color: '#2c3e50', fontWeight: 600 }}>{userDetail?.total_invoice_price ? `$ ${userDetail?.total_invoice_price}` : '-'}</Typography>
                    </Box>
                    <Typography
                      variant='subtitle2'
                      sx={{
                        color: '#546e7a',
                        fontWeight: 600,
                        mb: 2,
                        mt: 3
                      }}
                    >
                      Payment Summary
                    </Typography>
                    <Box sx={{ mb: 3 }}>
                      <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                          <Box sx={{
                            p: 2,
                            borderRadius: 1,
                            bgcolor: 'rgba(46, 204, 113, 0.1)',
                            border: '1px solid rgba(46, 204, 113, 0.2)',
                          }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                              <Icon icon='mdi:wallet' fontSize={20} color='#2ecc71' />
                              <Typography sx={{ ml: 1, color: '#2ecc71', fontWeight: 500 }}>
                                Wallet Balance
                              </Typography>
                            </Box>
                            <Typography variant='h6' sx={{ color: '#2ecc71', fontWeight: 600 }}>
                              $ {userDetail?.wallet_balance ? userDetail?.wallet_balance : 0}
                            </Typography>
                          </Box>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <Box sx={{
                            p: 2,
                            borderRadius: 1,
                            bgcolor: 'rgba(231, 76, 60, 0.1)',
                            border: '1px solid rgba(231, 76, 60, 0.2)',
                          }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                              <Icon icon='mdi:alert' fontSize={20} color='#e74c3c' />
                              <Typography sx={{ ml: 1, color: '#e74c3c', fontWeight: 500 }}>
                                Due Payment
                              </Typography>
                            </Box>
                            <Typography variant='h6' sx={{ color: '#e74c3c', fontWeight: 600 }}>
                              $ {userDetail?.due_payment ? userDetail?.due_payment : 0}
                            </Typography>
                          </Box>
                        </Grid>
                      </Grid>
                    </Box>
                    <Box sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                      <Box sx={{ mr: 3 }}>
                        <Icon icon='mdi:file-document-alert' fontSize={20} color='#666' />
                      </Box>
                      <Typography sx={{ color: '#546e7a', fontWeight: 500, width: '180px' }}>Unpaid Invoices:</Typography>
                      <Typography sx={{ color: '#e74c3c', fontWeight: 600 }}>{userDetail?.unpaid_invoices_count}</Typography>
                    </Box>
                    <Box sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                      <Box sx={{ mr: 3 }}>
                        <Icon icon='mdi:cash-check' fontSize={20} color='#666' />
                      </Box>
                      <Typography sx={{ color: '#546e7a', fontWeight: 500, width: '180px' }}>Total Payments Made:</Typography>
                      <Typography sx={{ color: '#2ecc71', fontWeight: 600 }}>$ {userDetail?.total_payments_made}</Typography>
                    </Box>
                  </Box>
                </Box>
              </Card>
            </Box>
            <Box sx={{ width: '100%', typography: 'body1' }}>
              <TabContext value={value}>
                <TabList
                  onChange={handleChange}
                  aria-label="Tabs example"
                  variant="scrollable"
                  scrollButtons="auto"
                  sx={{
                    my: 2, p: 2,
                    '& .MuiTab-root': {
                      fontWeight: 'bold',
                      textTransform: 'none',
                    },
                    '& .Mui-selected': {
                      color: 'primary.main',
                    },
                  }}
                >
                  <Tab
                    label="Dashboard"
                    value="1"
                    icon={<Icon fontSize="20px" icon="ri:dashboard-fill" />}
                    iconPosition="start"
                  />
                  {(userDetail?.user?.image_path || (userDetail?.user?.id_pdf && userDetail?.user?.id_pdf.length > 0)) && (
                    <Tab
                      label="Document"
                      value="2"
                      icon={<Icon fontSize="20px" icon="majesticons:document" />}
                      iconPosition="start"
                    />
                  )}
                  {userDetail?.total_memo > 0 &&
                    <Tab label="Memo History" value="3" icon={<Icon fontSize="20px" icon="circum:memo-pad" />} iconPosition="start" />
                  }
                  {userDetail?.total_invoice > 0 &&
                    <Tab label="Invoice History" value="4" icon={<Icon fontSize="20px" icon="stash:invoice" />} iconPosition="start" />
                  }
                  {userDetail?.wallet_balance !== null &&
                    <Tab label="Credit Note" value="5" icon={<Icon fontSize="20px" icon="mdi:cash-check" />} iconPosition="start" />
                  }
                  {userDetail?.wallet_balance !== null &&
                    <Tab label="Wallet History" value="6" icon={<Icon fontSize="20px" icon="mdi:wallet" />} iconPosition="start" />
                  }
                </TabList>
                <Box>
                  <TabPanel value="1" sx={{ padding: 2 }}>
                    <UserDashboard userDetails={userDetail} />
                  </TabPanel>
                  <TabPanel value="2" sx={{ padding: 3 }}>
                    <Card>
                      <CardContent>
                        {userDetail?.user?.image_path && <Box sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          gap: 2,
                          backgroundColor: '#BC5181',
                          padding: '16px',
                          borderRadius: '8px',
                        }}>
                          <Typography variant="h6" fontWeight="600" sx={{
                            display: 'flex',
                            alignItems: 'center',
                            fontSize: '18px',
                            color: '#fff',
                          }}>
                            Image :
                            <Typography
                              variant="body2"
                              sx={{
                                marginLeft: 2,
                                marginTop: '5px',
                                wordBreak: 'break-word',
                                fontWeight: 'normal',
                                fontSize: '14px',
                                color: '#fff',
                              }}
                            >
                              {cleanImageName}
                            </Typography>
                          </Typography>
                          <Box sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                          }}>
                            <a href={`${userDetail?.user?.image_path}`} target='_blank' rel='noreferrer'>
                              <IconButton size='small' sx={{ color: 'white' }}>
                                <Icon icon='bytesize:download' />
                              </IconButton>
                            </a>
                          </Box>
                        </Box>}
                        {pdfFiles.map((pdf: PdfFile, index: number) => (
                          <Box key={pdf.id} sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            gap: 2,
                            backgroundColor: '#BC5181',
                            padding: '16px',
                            borderRadius: '8px',
                            mt: index === 0 && !userDetail?.user?.image_path ? 0 : 3
                          }}>
                            <Typography variant="h6" fontWeight="600" sx={{
                              display: 'flex',
                              alignItems: 'center',
                              fontSize: '18px',
                              color: '#fff',
                            }}>
                              Document {index + 1} :
                              <Typography
                                variant="body2"
                                sx={{
                                  marginLeft: 2,
                                  wordBreak: 'break-word',
                                  fontWeight: 'normal',
                                  fontSize: '14px',
                                  color: '#fff',
                                }}
                              >
                                {pdf.file_path.substring(pdf.file_path.lastIndexOf('/') + 1).split('?')[0]}
                              </Typography>
                            </Typography>
                            <Box sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1,
                            }}>
                              <a href={pdf.file_path} target='_blank' rel='noreferrer'>
                                <IconButton size='small' sx={{ color: 'white' }}>
                                  <Icon icon='bytesize:download' />
                                </IconButton>
                              </a>
                            </Box>
                          </Box>
                        ))}
                      </CardContent>
                    </Card>
                  </TabPanel>
                  <TabPanel value="3" sx={{ padding: 2 }}>
                    <UserMemoHistory id={userDetail?.id} />
                  </TabPanel>
                  <TabPanel value="4" sx={{ padding: 2 }}>
                    <UserInvoiceHistory id={userDetail?.id} />
                  </TabPanel>
                  <TabPanel value="5" sx={{ padding: 2 }}>
                    <CreditNote userId={userDetail?.id} />
                  </TabPanel>
                  <TabPanel value="6" sx={{ padding: 2 }}>
                    <WalletNote userId={userDetail?.id} />
                  </TabPanel>
                </Box>
              </TabContext>
            </Box>
          </Box>
        </Grid>
      </Grid>}
    </div>
  )
}

export default UserDetails