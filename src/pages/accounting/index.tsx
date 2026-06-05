/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect, useMemo } from 'react'
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import IconButton from '@mui/material/IconButton'
import Divider from '@mui/material/Divider'
import Icon from 'src/@core/components/icon'
import dynamic from 'next/dynamic'
import { useForm } from 'react-hook-form'
import { useRouter } from 'next/router'
import AutocompleteControlField from 'src/customComponents/SelectControlledField'
import FileUploadControlField from 'src/customComponents/FileUploadControlField'
import InputControlField from 'src/customComponents/inputControlField'
import DateControlField from 'src/customComponents/dateControlledField'
import { GET_SINGLE_MASTER, COMPANY_LIST, ADD_EXPANSE, GET_EXPANSE_LIST, GET_ACCOUNTING_DASHBOARD } from 'src/services/AdminServices'
import { appErrors } from 'src/AppConstants'
import toast from 'react-hot-toast'
import { localStorageUtils } from 'src/utils/localStorageUtils'

const Charts = dynamic(() => import('src/@core/components/react-apexcharts'), {
  ssr: false,
  loading: () => <Box sx={{ height: 350, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading chart...</Box>
})

const Accounting = () => {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState(0)
  const [isChartReady, setIsChartReady] = useState(false)
  const [openExpenseDialog, setOpenExpenseDialog] = useState(false)
  const [categoryOptions, setCategoryOptions] = useState([])
  const [companyOptions, setCompanyOptions] = useState([])
  const [loading, setLoading] = useState(false)
  const [recentExpenses, setRecentExpenses] = useState<any[]>([])
  const [expenseSuccess, setExpenseSuccess] = useState(false)
  const [accountingDashboardData, setAccountingDashboardData] = useState<any>(null)

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    defaultValues: {
      category: '',
      amount: '',
      payee: '',
      description: '',
      date: '',
      company_id: '',
      file: null
    },
    mode: 'onChange'
  })

  const purchasesData = {
    stats: [
      {
        label: 'Purchase Memos',
        value: accountingDashboardData?.purchase?.memosCount?.toString() || '0',
        color: 'text.primary' as const
      },
      {
        label: 'Paid Invoices',
        value: `$${parseFloat(accountingDashboardData?.purchase?.paidInvoicesAmount || '0').toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        color: 'success.main' as const
      },
      {
        label: 'Pending Payments',
        value: `$${parseFloat(accountingDashboardData?.purchase?.pendingPaymentsAmount || '0').toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        color: 'error.main' as const
      }
    ],
    chartType: 'line' as const,
    chartData: {
      series: accountingDashboardData?.purchase?.monthlyOverview?.series || [{
        name: 'Total Purchases',
        data: []
      }],
      categories: accountingDashboardData?.purchase?.monthlyOverview?.categories || []
    }
  }

  const salesData = {
    stats: [
      {
        label: 'Sales Memos',
        value: accountingDashboardData?.sales?.memosCount?.toString() || '0',
        color: 'text.primary' as const
      },
      {
        label: 'Collected Revenue',
        value: `$${parseFloat(accountingDashboardData?.sales?.collectedPaymentAmount || '0').toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        color: 'success.main' as const
      },
      {
        label: 'Outstanding Revenue',
        value: `$${parseFloat(accountingDashboardData?.sales?.outstandingAmount || '0').toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        color: 'warning.main' as const
      }
    ],
    chartType: 'bar' as const,
    chartData: {
      series: accountingDashboardData?.sales?.salesVsPurchases?.series || [
        { name: 'Sales', data: [] },
        { name: 'Purchases', data: [] }
      ],
      categories: accountingDashboardData?.sales?.salesVsPurchases?.categories || []
    }
  }

  const calculateExpenseChange = () => {
    const total = parseFloat(accountingDashboardData?.expenses?.totalExpenses || '0')
    const lastMonth = parseFloat(accountingDashboardData?.expenses?.lastMonthExpenses || '0')
    if (total === 0) return { change: '0%', trend: 'up' }
    const percentChange = lastMonth === 0 ? 100 : ((total - lastMonth) / lastMonth * 100)

    return {
      change: `${percentChange > 0 ? '+' : ''}${percentChange.toFixed(1)}%`,
      trend: percentChange >= 0 ? 'up' : 'down'
    }
  }

  const expenseChange = calculateExpenseChange()
  const userRole = localStorageUtils.getUserRole();

  const expensesData = {
    stats: [
      {
        label: 'Total Expenses',
        value: `$${parseFloat(accountingDashboardData?.expenses?.totalExpenses || '0').toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        change: expenseChange.change,
        trend: expenseChange.trend,
        subtitle: 'Year to date'
      },
      {
        label: 'Last Month',
        value: `$${parseFloat(accountingDashboardData?.expenses?.lastMonthExpenses || '0').toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        change: expenseChange.change,
        trend: expenseChange.trend,
        subtitle: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      }
    ],
    recentExpenses: accountingDashboardData?.expenses?.recentExpenses?.map((expense: any) => ({
      name: expense.payee || expense.description || 'Expense',
      amount: `$${parseFloat(expense.amount || '0').toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      date: expense.date
    })) || recentExpenses,
    chartType: 'donut' as const,
    chartData: {
      series: accountingDashboardData?.expenses?.expensesByCategory?.series || [],
      labels: accountingDashboardData?.expenses?.expensesByCategory?.labels || []
    }
  }

  const currentData = activeTab === 0 ? purchasesData : activeTab === 1 ? salesData : expensesData

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setIsChartReady(false)
    setActiveTab(newValue)
    setTimeout(() => {
      setIsChartReady(true)
    }, 100)
  }

  const handleOpenExpenseDialog = () => {
    setOpenExpenseDialog(true)
  }

  const handleCloseExpenseDialog = () => {
    setOpenExpenseDialog(false)
    reset()
  }

  const handleSaveExpense = async (data: any) => {
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('category', data.category)
      formData.append('amount', data.amount)
      formData.append('payee', data.payee)
      formData.append('description', data.description)
      formData.append('date', data.date)
      if (data.company_id) {
        formData.append('company_id', data.company_id)
      }
      if (data.file) {
        formData.append('file', data.file)
      }

      const response = await ADD_EXPANSE(formData)
      if (response.code === 200 || response.code === '200') {
        toast.success(response.message || 'Expense added successfully')
        handleCloseExpenseDialog()
        setExpenseSuccess(!expenseSuccess) // Trigger refresh
      } else {
        toast.error(response.message || 'Failed to add expense')
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    } finally {
      setLoading(false)
    }
  }

  const getAllCategoryOptions = async () => {
    try {
      const data = await GET_SINGLE_MASTER('expanse_master')
      if (data.code === 200 || data.code === '200') {
        const options = data?.data?.map((item: any) => ({
          value: item.id,
          label: item.name,
        }))
        setCategoryOptions(options)
      } else {
        toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  const getAllCompanyOptions = async () => {
    try {
      const data = await COMPANY_LIST()
      if (data.code === 200 || data.code === '200') {
        const options = data?.data?.map((item: any) => ({
          value: item.id,
          label: item.name,
        }))
        setCompanyOptions(options)
      } else {
        toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  const getAccountingDashboard = async () => {
    try {
      const data = await GET_ACCOUNTING_DASHBOARD()
      if (data.code === 200 || data.code === '200') {
        setAccountingDashboardData(data?.data)
        console.log('Accounting Dashboard Data:', data?.data)
      } else {
        toast.error(data.message)
      }
    } catch (e: any) {
      console.error('Error fetching accounting dashboard:', e)
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsChartReady(true)
    }, 300)

    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    getAllCategoryOptions()
    getAllCompanyOptions()
    getAccountingDashboard()
  }, [])

  useEffect(() => {
    if (expenseSuccess) {
      getAccountingDashboard()
    }
  }, [expenseSuccess])

  return (
    <Box sx={{ bgcolor: '#F5F5F7', minHeight: '100vh', p: 3 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant='h4' sx={{ mb: 0.5, fontWeight: 700, color: '#1A1A1A' }}>
          Accounting Module
        </Typography>
        <Typography variant='body2' sx={{ color: '#6B7280', fontSize: '14px' }}>
          Manage all your financial transactions in one place.
        </Typography>
      </Box>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          sx={{
            minHeight: 40,
            '& .MuiTab-root': {
              textTransform: 'none',
              fontSize: '15px',
              fontWeight: 500,
              minWidth: 100,
              minHeight: 40,
              color: '#6B7280',
              px: 0,
              mr: 4,
              '&:hover': {
                color: '#E91E63'
              }
            },
            '& .Mui-selected': {
              color: '#E91E63 !important',
              fontWeight: 600
            },
            '& .MuiTabs-indicator': {
              backgroundColor: '#E91E63',
              height: 3,
              borderRadius: '3px 3px 0 0'
            }
          }}
        >
          <Tab label='Purchases' />
          <Tab label='Sales' />
          <Tab label='Expenses' />
        </Tabs>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          {activeTab === 0 && (
            <>
              <Button
                variant='contained'
                startIcon={<Icon icon='tabler:plus' fontSize='18px' />}
                onClick={() => window.open('/memo/create-purchase-memo', '_blank')}
              >
                Add Purchase Memo
              </Button>
              <Button
                variant='contained'
                startIcon={<Icon icon='tabler:plus' fontSize='18px' />}
                onClick={() => window.open('/purchase-invoice-add', '_blank')}
              >
                Add Purchase Invoice
              </Button>
            </>
          )}
          {activeTab === 1 && (
            <>
              <Button
                variant='contained'
                startIcon={<Icon icon='tabler:plus' fontSize='18px' />}
                onClick={() => window.open('/memo/create-memo/', '_blank')}
              >
                Add Sales Memo
              </Button>
              <Button
                variant='contained'
                startIcon={<Icon icon='tabler:plus' fontSize='18px' />}
                onClick={() => window.open('/invoice/create-invoice/', '_blank')}
              >
                Add Sales Invoice
              </Button>
            </>
          )}
          {activeTab === 2 && (
            <Button
              variant='contained'
              startIcon={<Icon icon='tabler:plus' fontSize='18px' />}
              onClick={handleOpenExpenseDialog}
            >
              Add Expense
            </Button>
          )}
        </Box>
      </Box>
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {activeTab === 2 ? (
          expensesData.stats.map((stat, index) => (
            <Grid item xs={12} sm={6} key={index}>
              <Card
                sx={{
                  height: '100%',
                  borderRadius: '12px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                  border: '1px solid #E5E7EB',
                  bgcolor: '#FFFFFF',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                    borderColor: '#D1D5DB'
                  }
                }}
              >
                <CardContent sx={{ p: 3.5 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Typography variant='body2' sx={{ color: '#6B7280', fontSize: '13px', fontWeight: 500, letterSpacing: '0.3px' }}>
                      {stat.label}
                    </Typography>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5,
                        px: 1,
                        py: 0.5,
                        borderRadius: '6px',
                        bgcolor: stat.trend === 'up' ? '#FEF2F2' : '#F0FDF4'
                      }}
                    >
                      <Icon
                        icon={stat.trend === 'up' ? 'tabler:arrow-up' : 'tabler:arrow-down'}
                        fontSize='14px'
                        color={stat.trend === 'up' ? '#EF4444' : '#10B981'}
                      />
                      <Typography
                        variant='caption'
                        sx={{
                          color: stat.trend === 'up' ? '#EF4444' : '#10B981',
                          fontSize: '12px',
                          fontWeight: 600
                        }}
                      >
                        {stat.change}
                      </Typography>
                    </Box>
                  </Box>
                  <Typography variant='h3' sx={{ fontWeight: 700, color: '#111827', fontSize: '32px', mb: 0.5, letterSpacing: '-0.5px' }}>
                    {stat.value}
                  </Typography>
                  <Typography variant='caption' sx={{ color: '#9CA3AF', fontSize: '12px' }}>
                    {stat.subtitle}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))
        ) : (
          currentData.stats.map((stat, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Card
                sx={{
                  height: '100%',
                  borderRadius: '12px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                  border: '1px solid #E5E7EB',
                  bgcolor: '#FFFFFF'
                }}
              >
                <CardContent sx={{ textAlign: 'center', py: 4 }}>
                  <Typography variant='body2' sx={{ color: '#6B7280', mb: 1.5, fontSize: '13px', fontWeight: 500 }}>
                    {stat.label}
                  </Typography>
                  <Typography
                    variant='h3'
                    sx={{
                      fontWeight: 700,
                      color: 'color' in stat && stat.color === 'success.main' ? '#10B981' :
                        'color' in stat && stat.color === 'error.main' ? '#EF4444' :
                          'color' in stat && stat.color === 'warning.main' ? '#F59E0B' : '#1A1A1A',
                      fontSize: '32px'
                    }}
                  >
                    {stat.value}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))
        )}
      </Grid>
      <Grid container spacing={3}>
        {activeTab === 2 ? (
          <>
            <Grid item xs={12} md={7} lg={8}>
              <Card
                sx={{
                  height: '100%',
                  borderRadius: '12px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                  border: '1px solid #E5E7EB',
                  bgcolor: '#FFFFFF'
                }}
              >
                <CardContent sx={{ p: 4 }}>
                  <Box sx={{ mb: 3 }}>
                    <Typography variant='h6' sx={{ fontWeight: 600, fontSize: '16px', color: '#111827', mb: 0.5 }}>
                      Expenses by Category
                    </Typography>
                    <Typography variant='body2' sx={{ color: '#6B7280', fontSize: '13px' }}>
                      Distribution of expenses across categories
                    </Typography>
                  </Box>
                  {isChartReady && typeof window !== 'undefined' ? (
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '380px' }}>
                      <Charts
                        key={`expense-chart-${activeTab}`}
                        type='donut'
                        height={380}
                        width='100%'
                        options={getDonutChartOptions(expensesData.chartData.labels)}
                        series={expensesData.chartData.series}
                      />
                    </Box>
                  ) : (
                    <Box sx={{ height: 380, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Typography variant='body2' color='text.secondary'>Loading chart...</Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={5} lg={4}>
              <Card
                sx={{
                  height: '100%',
                  borderRadius: '12px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                  border: '1px solid #E5E7EB',
                  bgcolor: '#FFFFFF'
                }}
              >
                <CardContent sx={{ p: 4 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                    <Box>
                      <Typography variant='h6' sx={{ fontWeight: 600, fontSize: '16px', color: '#111827', mb: 0.5 }}>
                        Recent Expenses
                      </Typography>
                      <Typography variant='body2' sx={{ color: '#6B7280', fontSize: '13px' }}>
                        Latest transactions
                      </Typography>
                    </Box>
                    <Button
                      variant='outlined'
                      size='small'
                      onClick={() => window.open('/expense-list', '_blank')}
                      sx={{
                        textTransform: 'none',
                        fontSize: '13px',
                        fontWeight: 500,
                        borderColor: '#E91E63',
                        color: '#E91E63',
                        '&:hover': {
                          borderColor: '#C2185B',
                          backgroundColor: 'rgba(233, 30, 99, 0.04)'
                        }
                      }}
                    >
                      View All
                    </Button>
                  </Box>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                    {expensesData.recentExpenses.length > 0 ? (
                      expensesData.recentExpenses.map((expense: any, index: number) => (
                        <Box key={index}>
                          <Box
                            sx={{
                              py: 2.5,
                              transition: 'all 0.2s ease'
                            }}
                          >
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 0.5 }}>
                              <Typography variant='body2' sx={{ fontWeight: 500, color: '#111827', fontSize: '14px' }}>
                                {expense.name}
                              </Typography>
                              <Typography variant='body2' sx={{ fontWeight: 600, color: '#111827', fontSize: '14px' }}>
                                {expense.amount}
                              </Typography>
                            </Box>
                            <Typography variant='caption' sx={{ color: '#9CA3AF', fontSize: '12px' }}>
                              {expense.date}
                            </Typography>
                          </Box>
                          {index < expensesData.recentExpenses.length - 1 && (
                            <Divider sx={{ borderColor: '#F3F4F6' }} />
                          )}
                        </Box>
                      ))
                    ) : (
                      <Box sx={{ py: 4, textAlign: 'center' }}>
                        <Typography variant='body2' sx={{ color: '#9CA3AF', fontSize: '14px' }}>
                          No expenses found
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </>
        ) : (
          <Grid item xs={12}>
            <Card
              sx={{
                borderRadius: '12px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                border: '1px solid #E5E7EB',
                bgcolor: '#FFFFFF'
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Typography variant='h6' sx={{ mb: 3, fontWeight: 600, fontSize: '16px', color: '#1A1A1A' }}>
                  {activeTab === 0 ? 'Monthly Purchase Overview' : 'Sales vs Purchases'}
                </Typography>
                {isChartReady && typeof window !== 'undefined' ? (
                  activeTab === 0 ? (
                    <Charts
                      key={`purchase-chart-${activeTab}`}
                      type='area'
                      height={400}
                      options={getAreaChartOptions(purchasesData.chartData.categories)}
                      series={purchasesData.chartData.series}
                    />
                  ) : (
                    <Charts
                      key={`sales-chart-${activeTab}`}
                      type='bar'
                      height={400}
                      options={getBarChartOptions(salesData.chartData.categories)}
                      series={salesData.chartData.series}
                    />
                  )
                ) : (
                  <Box sx={{ height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Typography variant='body2' color='text.secondary'>Loading chart...</Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>
      <Dialog
        open={openExpenseDialog}
        onClose={handleCloseExpenseDialog}
        maxWidth='md'
        fullWidth
        PaperProps={{
          sx: { borderRadius: 2 }
        }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 2 }}>
          <Typography variant='h6' sx={{ fontWeight: 600 }}>
            Add New Expense
          </Typography>
          <IconButton onClick={handleCloseExpenseDialog} size='small'>
            <Icon icon='tabler:x' />
          </IconButton>
        </DialogTitle>
        <Divider />
        <form onSubmit={handleSubmit(handleSaveExpense)}>
          <DialogContent sx={{ pt: 3 }}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <AutocompleteControlField
                  label='Category*'
                  fieldName='category'
                  control={control}
                  errors={errors}
                  options={categoryOptions}
                  disabled={loading}
                  required={true}
                />
              </Grid>
              {userRole?.roleId == 0 && (
                <Grid item xs={12} md={6}>
                  <AutocompleteControlField
                    label='Company*'
                    fieldName='company_id'
                    control={control}
                    errors={errors}
                    options={companyOptions}
                    disabled={loading}
                    required={true}
                  />
                </Grid>
              )}
              <Grid item xs={12} md={6}>
                <InputControlField
                  label='Amount*'
                  type='number'
                  fieldName='amount'
                  control={control}
                  errors={errors}
                  placeholder='0.00'
                  disabled={loading}
                  required={true}
                  InputProps={{
                    startAdornment: <Typography sx={{ mr: 1 }}>$</Typography>
                  }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <DateControlField
                  label='Date*'
                  fieldName='date'
                  control={control}
                  errors={errors}
                  allowPast={true}
                />
              </Grid>
              <Grid item xs={12}>
                <InputControlField
                  label='Payee / Vendor*'
                  type='text'
                  fieldName='payee'
                  control={control}
                  errors={errors}
                  placeholder='e.g., Office Supplies Inc.'
                  disabled={loading}
                  required={true}
                />
              </Grid>
              <Grid item xs={12}>
                <InputControlField
                  label='Description'
                  type='text'
                  fieldName='description'
                  control={control}
                  errors={errors}
                  placeholder='Enter expense description'
                  disabled={loading}
                  required={false}
                  multiline={true}
                  maxRows={3}
                />
              </Grid>
              <Grid item xs={12}>
                <FileUploadControlField
                  label='File Upload'
                  fieldName='file'
                  control={control}
                  errors={errors}
                  accept='image/*,application/pdf'
                  disabled={loading}
                  required={false}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button
              onClick={handleCloseExpenseDialog}
              variant='outlined'
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type='submit'
              variant='contained'
              disabled={loading}
              startIcon={loading ? <Icon icon='eos-icons:loading' /> : null}
            >
              {loading ? 'Saving...' : 'Save Expense'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  )
}

const getAreaChartOptions = (categories: string[] = []): any => ({
  chart: {
    type: 'area',
    toolbar: { show: false },
    fontFamily: 'Inter, sans-serif, -apple-system, BlinkMacSystemFont',
    foreColor: '#6B7280',
    zoom: { enabled: false }
  },
  stroke: {
    width: 3,
    curve: 'smooth'
  },
  colors: ['#EC4899'],
  fill: {
    type: 'gradient',
    gradient: {
      shadeIntensity: 1,
      opacityFrom: 0.45,
      opacityTo: 0.05,
      stops: [0, 100]
    }
  },
  dataLabels: { enabled: false },
  grid: {
    show: true,
    strokeDashArray: 0,
    borderColor: '#F3F4F6',
    xaxis: { lines: { show: true } },
    yaxis: { lines: { show: true } },
    padding: { top: 0, right: 15, bottom: 0, left: 0 }
  },
  xaxis: {
    categories: categories,
    labels: {
      style: { colors: '#9CA3AF', fontSize: '11px', fontWeight: 500 },
      offsetY: 0
    },
    axisBorder: { show: false },
    axisTicks: { show: false },
    tickPlacement: 'on'
  },
  yaxis: {
    labels: {
      style: { colors: '#9CA3AF', fontSize: '11px', fontWeight: 500 },
      formatter: (value: number) => `$${value.toFixed(0)}`,
      offsetX: -5
    }
  },
  markers: {
    size: 0,
    strokeWidth: 0,
    hover: {
      size: 6,
      sizeOffset: 3
    }
  },
  legend: { show: false },
  tooltip: {
    enabled: true,
    shared: true,
    intersect: false,
    y: {
      formatter: (val: number) => `$${val.toFixed(2)}`
    },
    style: {
      fontSize: '12px'
    },
    x: {
      show: true
    }
  }
})

const getBarChartOptions = (categories: string[] = []): any => ({
  chart: {
    type: 'bar',
    toolbar: { show: false },
    fontFamily: 'Inter, sans-serif, -apple-system, BlinkMacSystemFont',
    foreColor: '#6B7280'
  },
  plotOptions: {
    bar: {
      horizontal: false,
      columnWidth: '45%',
      borderRadius: 8,
      borderRadiusApplication: 'end',
      borderRadiusWhenStacked: 'last',
      dataLabels: {
        position: 'top'
      }
    }
  },
  colors: ['#F48FB1', '#90CAF9'],
  dataLabels: {
    enabled: false
  },
  stroke: {
    show: true,
    width: 0,
    colors: ['transparent']
  },
  grid: {
    show: true,
    strokeDashArray: 3,
    borderColor: '#E5E7EB',
    position: 'back',
    xaxis: {
      lines: { show: false }
    },
    yaxis: {
      lines: { show: true }
    },
    padding: {
      top: 0,
      right: 10,
      bottom: 0,
      left: 10
    }
  },
  xaxis: {
    categories: categories.length > 0 ? categories : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    labels: {
      style: {
        colors: '#9CA3AF',
        fontSize: '12px',
        fontFamily: 'Inter, sans-serif',
        fontWeight: 400
      },
      offsetY: 5
    },
    axisBorder: {
      show: false
    },
    axisTicks: {
      show: false
    }
  },
  yaxis: {
    labels: {
      style: {
        colors: '#9CA3AF',
        fontSize: '12px',
        fontFamily: 'Inter, sans-serif',
        fontWeight: 400
      },
      formatter: (value: number) => {
        if (value >= 1000000) {
          return `$${(value / 1000000).toFixed(1)}M`
        } else if (value >= 1000) {
          return `$${Math.round(value / 1000)}k`
        }

        return `$${value}`
      },
      offsetX: -10
    }
  },
  legend: {
    show: true,
    position: 'top',
    horizontalAlign: 'center',
    fontSize: '13px',
    fontFamily: 'Inter, sans-serif',
    fontWeight: 400,
    markers: {
      width: 12,
      height: 12,
      radius: 2
    },
    itemMargin: {
      horizontal: 12,
      vertical: 0
    },
    offsetY: -5
  },
  tooltip: {
    enabled: true,
    shared: true,
    intersect: false,
    y: {
      formatter: (val: number) => `$${val.toLocaleString()}`
    },
    style: {
      fontSize: '12px',
      fontFamily: 'Inter, sans-serif'
    }
  },
  fill: {
    opacity: 1,
    type: 'solid'
  },
  states: {
    hover: {
      filter: {
        type: 'darken',
        value: 0.1
      }
    },
    active: {
      filter: {
        type: 'darken',
        value: 0.2
      }
    }
  }
})

const getDonutChartOptions = (labels: string[] = []): any => ({
  chart: {
    type: 'donut',
    fontFamily: 'Inter, sans-serif, -apple-system, BlinkMacSystemFont',
    foreColor: '#6B7280',
    toolbar: {
      show: false
    },
    animations: {
      enabled: true,
      easing: 'easeinout',
      speed: 800,
      animateGradually: {
        enabled: true,
        delay: 150
      },
      dynamicAnimation: {
        enabled: true,
        speed: 350
      }
    }
  },
  labels: labels.length > 0 ? labels : ['Salaries', 'Rent', 'Utilities', 'Marketing', 'Supplies'],
  colors: ['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899'],
  legend: {
    show: true,
    position: 'bottom',
    horizontalAlign: 'center',
    fontSize: '13px',
    fontFamily: 'Inter, sans-serif',
    fontWeight: 500,
    markers: {
      width: 12,
      height: 12,
      radius: 2,
      offsetX: -2,
      offsetY: 0
    },
    itemMargin: {
      horizontal: 16,
      vertical: 10
    },
    offsetY: 10,
    labels: {
      colors: '#6B7280',
      useSeriesColors: false
    },
    formatter: (seriesName: string, opts: any) => {
      if (!opts?.w?.globals?.series || !opts?.w?.globals?.seriesTotals) {
        return seriesName
      }
      const value = opts.w.globals.series[opts.seriesIndex]
      const total = opts.w.globals.seriesTotals.reduce((a: number, b: number) => a + b, 0)
      const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0

      return `${seriesName}: ${percentage}%`
    }
  },
  plotOptions: {
    pie: {
      donut: {
        size: '70%',
        background: 'transparent',
        labels: {
          show: true,
          name: {
            show: true,
            fontSize: '14px',
            fontFamily: 'Inter, sans-serif',
            fontWeight: 500,
            color: '#6B7280',
            offsetY: -10
          },
          value: {
            show: true,
            fontSize: '32px',
            fontFamily: 'Inter, sans-serif',
            fontWeight: 700,
            color: '#111827',
            offsetY: 8,
            formatter: (val: any) => {
              return `${parseFloat(val).toFixed(1)}%`
            }
          },
          total: {
            show: true,
            showAlways: true,
            label: 'Total',
            fontSize: '14px',
            fontFamily: 'Inter, sans-serif',
            fontWeight: 500,
            color: '#9CA3AF',
            formatter: (w: any) => {
              return '100%'
            }
          }
        }
      },
      expandOnClick: false
    }
  },
  dataLabels: {
    enabled: false
  },
  stroke: {
    show: true,
    width: 3,
    colors: ['#FFFFFF']
  },
  tooltip: {
    enabled: true,
    y: {
      formatter: (val: number, opts: any) => {
        if (!opts?.w?.globals?.seriesTotals) {
          return `$${val.toLocaleString()}`
        }
        const total = opts.w.globals.seriesTotals.reduce((a: number, b: number) => a + b, 0)
        const percentage = total > 0 ? ((val / total) * 100).toFixed(1) : 0

        return `$${val.toLocaleString()} (${percentage}%)`
      },
      title: {
        formatter: (seriesName: string) => seriesName
      }
    },
    style: {
      fontSize: '13px',
      fontFamily: 'Inter, sans-serif'
    },
    fillSeriesColor: false,
    theme: 'light'
  },
  states: {
    hover: {
      filter: {
        type: 'lighten',
        value: 0.05
      }
    },
    active: {
      allowMultipleDataPointsSelection: false,
      filter: {
        type: 'darken',
        value: 0.1
      }
    }
  },
  responsive: [
    {
      breakpoint: 992,
      options: {
        chart: {
          width: '100%'
        },
        legend: {
          position: 'bottom',
          fontSize: '12px'
        }
      }
    },
    {
      breakpoint: 480,
      options: {
        chart: {
          width: 320
        },
        legend: {
          position: 'bottom',
          fontSize: '11px'
        },
        plotOptions: {
          pie: {
            donut: {
              labels: {
                value: {
                  fontSize: '24px'
                }
              }
            }
          }
        }
      }
    }
  ]
})

export default Accounting
