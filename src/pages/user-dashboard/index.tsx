import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import Typography from '@mui/material/Typography'
import CardContent from '@mui/material/CardContent'

import Icon from 'src/@core/components/icon'
import { ThemeColor } from 'src/@core/layouts/types'

import CustomAvatar from 'src/@core/components/mui/avatar'
import dynamic from 'next/dynamic'
import { useTheme } from '@mui/material/styles'

const Charts = dynamic(() => import('src/@core/components/react-apexcharts'), { ssr: false })

interface DataType {
  icon: string
  stats: string
  title: string
  color: ThemeColor
}

const renderStats = (details:any) => {

  const data: DataType[] = [
    {
      stats: details?.total_memo_weight === null ? '0' : details?.total_memo_weight?.toFixed(2),
      title: 'Total Memo Carat',
      color: 'primary',
      icon: 'tabler:chart-pie-2'
    },
    {
      color: 'info',
      stats: details?.total_invoice_weight == null ? '0' : details?.total_invoice_weight?.toFixed(2),
      title: 'Total Invoice Carat',
      icon: 'tabler:users'
    },
    {
      color: 'error',
      stats:details?.total_memo_price === null ? '0' : details?.total_memo_price?.toFixed(2),
      title: 'Total Memo Amount',
      icon: 'tabler:shopping-cart'
    },
    {
      stats: details?.total_invoice_price === null ? '0' : details?.total_invoice_price?.toFixed(2),
      color: 'success',
      title: 'Total Invoice Amount',
      icon: 'tabler:currency-dollar'
    },
    {
      color: 'error',
      stats: details?.total_memo === null ? '0' : details?.total_memo,
      title: 'Total Memo Number',
      icon: 'tabler:shopping-cart'
    },
    {
      stats: details?.total_invoice === null ? '0' :details?.total_invoice,
      color: 'success',
      title: 'Total Invoice Number',
      icon: 'tabler:currency-dollar'
    }
  ]

  return data.map((sale: DataType, index: number) => (
    <Grid item xs={12} md={4} key={index}>
      <Card sx={{ boxShadow: 3, borderRadius: 2 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <CustomAvatar skin='light' color={sale.color} sx={{ mr: 3, width: 50, height: 50 }}>
              <Icon icon={sale.icon} fontSize='2rem' />
            </CustomAvatar>
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              <Typography variant='h4' color='textPrimary'>{sale.stats || 'N/A'}</Typography>
              <Typography variant='body1' color='textSecondary'>{sale.title || 'No Title'}</Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Grid>
  ))
}

const series = [32, 41]

const donutColors = {
  series2: '#00d4bd',
  series3: '#826bf8',
}

const UserDashboard = (props:any) => {
  const theme = useTheme()

  const options: any = {
    stroke: { width: 0 },
    labels: ['Total Memo Carat', 'Total Invoice Carat'],
    colors: [donutColors.series3, donutColors.series2],
    dataLabels: {
      enabled: true,
      formatter: (val: string) => `${parseInt(val, 10)}%`
    },
    legend: {
      position: 'bottom',
      markers: { offsetX: -3 },
      labels: { colors: theme.palette.text.secondary },
      itemMargin: {
        vertical: 3,
        horizontal: 10
      }
    },
    plotOptions: {
      pie: {
        donut: {
          labels: {
            show: true,
            name: {
              fontSize: '1.2rem'
            },
            value: {
              fontSize: '1.2rem',
              color: theme.palette.text.secondary,
            },
            total: {
              show: true,
              fontSize: '0.7rem',
              label: 'Total Memo Carat & Total Invoice Carat',
              color: theme.palette.text.primary
            }
          }
        }
      }
    },
    responsive: [
      {
        breakpoint: 992,
        options: {
          chart: {
            height: 380
          },
          legend: {
            position: 'bottom'
          }
        }
      },
    ]
  }

  return (
    <Box>
      {props?.userDetails !== undefined &&<Card sx={{ mb: 4 }}>
        <CardContent>
          <Grid container spacing={4}>
            {renderStats(props?.userDetails)}
          </Grid>
        </CardContent>
      </Card>}

      {/* <Card sx={{ mt: 2 }}>
        <CardHeader title="Carat Distribution" />
        <CardContent>
          <Charts type='donut' height={400} options={options} series={series} />
        </CardContent>
      </Card> */}
    </Box>
  )
}

export default UserDashboard
