
import { Icon } from '@iconify/react'
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
} from '@mui/material'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { DEFAULT_STATUS_CODE_SUCCESS } from 'src/AppConstants'
import { GET_DASHBOARD } from 'src/services/AdminServices'
import dynamic from 'next/dynamic'

const Charts = dynamic(() => import('src/@core/components/react-apexcharts'), {
  ssr: false,
  loading: () => <Box sx={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading chart...</Box>
})

const stringToColor = (str: string): string => {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash)
  }
  const hue = Math.abs(hash % 360)
  const saturation = 65 + (Math.abs(hash) % 20)
  const lightness = 45 + (Math.abs(hash >> 8) % 20)
  const h = hue / 360
  const s = saturation / 100
  const l = lightness / 100
  let r, g, b
  if (s === 0) {
    r = g = b = l
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1
      if (t > 1) t -= 1
      if (t < 1 / 6) return p + (q - p) * 6 * t
      if (t < 1 / 2) return q
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6

      return p
    }
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s
    const p = 2 * l - q
    r = hue2rgb(p, q, h + 1 / 3)
    g = hue2rgb(p, q, h)
    b = hue2rgb(p, q, h - 1 / 3)
  }
  const toHex = (x: number) => {
    const hex = Math.round(x * 255).toString(16)

    return hex.length === 1 ? '0' + hex : hex
  }

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase()
}

const getColorCode = (colorName: string): string => {
  const baseColorMap: { [key: string]: string } = {
    'PINK': '#EC4899',
    'BLACK': '#000000',
    'BLUE': '#3B82F6',
    'BROWN': '#92400E',
    'GREEN': '#10B981',
    'ORANGE': '#F97316',
    'RED': '#EF4444',
    'YELLOW': '#FACC15',
    'WHITE': '#FFFFFF',
    'PURPLE': '#A855F7',
    'CHAMPAGNE': '#F3E5AB',
  }
  if (baseColorMap[colorName]) {
    return baseColorMap[colorName]
  }
  const upperColorName = colorName.toUpperCase()
  for (const [key, value] of Object.entries(baseColorMap)) {
    if (upperColorName.includes(key)) {
      if (upperColorName.includes('VIVID') || upperColorName.includes('INTENSE')) {
        return adjustColorBrightness(value, 10)
      } else if (upperColorName.includes('LIGHT') || upperColorName.includes('PALE')) {
        return adjustColorBrightness(value, 30)
      } else if (upperColorName.includes('DEEP') || upperColorName.includes('DARK')) {
        return adjustColorBrightness(value, -20)
      }

      return value
    }
  }
  if (/^[A-Z]$/.test(colorName) || colorName.match(/^[D-Z]$/)) {
    const charCode = colorName.charCodeAt(0)
    const lightness = 85 - ((charCode - 68) * 3)

    return `hsl(0, 0%, ${Math.max(60, Math.min(90, lightness))}%)`
  }

  return stringToColor(colorName)
}

const adjustColorBrightness = (hex: string, percent: number): string => {
  const num = parseInt(hex.replace('#', ''), 16)
  let r = (num >> 16) + Math.round(2.55 * percent)
  let g = ((num >> 8) & 0x00FF) + Math.round(2.55 * percent)
  let b = (num & 0x0000FF) + Math.round(2.55 * percent)
  r = Math.max(0, Math.min(255, r))
  g = Math.max(0, Math.min(255, g))
  b = Math.max(0, Math.min(255, b))

  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0').toUpperCase()}`
}

const Home = () => {
  const [dashboard, setDashboard] = useState<any>()
  const [isChartReady, setIsChartReady] = useState(false)

  const totalAvailableCarat = Number(dashboard?.totalAvailableCarat || 0) + Number(dashboard?.totalCaratMemo || 0)
  const cardData = [
    {
      title: "Total Memo",
      value: dashboard?.totalMemo || '0',
      icon: "tabler:clipboard-text",
      color: '#EC4899',
      bgColor: '#FDF2F8'
    },
    {
      title: "Carat Memo",
      value: dashboard?.totalCaratMemo ? `${dashboard.totalCaratMemo} ct` : '0',
      icon: "tabler:diamond",
      color: '#6366F1',
      bgColor: '#EEF2FF'
    },
    {
      title: "Memo Price",
      value: dashboard?.totalMemoPrice || '0',
      icon: "tabler:currency-dollar",
      color: '#10B981',
      bgColor: '#ECFDF5'
    },
    {
      title: "Available Stones",
      value: dashboard?.totalAvailableStone
        ? dashboard.totalAvailableStone
        : '0',
      icon: "tabler:crystal-ball",
      color: '#EF4444',
      bgColor: '#FEF2F2'
    },
    {
      title: "Total Invoices",
      value: dashboard?.totalInvoice || '0',
      icon: "tabler:file-invoice",
      color: '#F59E0B',
      bgColor: '#FFFBEB'
    },
    {
      title: "Carat Invoice",
      value: dashboard?.totalCaratInvoice ? `${dashboard.totalCaratInvoice} ct` : '0',
      icon: "tabler:diamond",
      color: '#3B82F6',
      bgColor: '#EFF6FF'
    },
    {
      title: "Invoice Price",
      value: dashboard?.totalInvoicePrice || '0',
      icon: "tabler:receipt",
      color: '#8B5CF6',
      bgColor: '#F5F3FF'
    },
    {
      title: "Available Carats",
      value: totalAvailableCarat ? `${totalAvailableCarat.toFixed(2)} ct` : '0',
      icon: "tabler:diamond",
      color: '#8B5CF6',
      bgColor: '#F5F3FF'
    },
  ]
  const salesPurchasesData = dashboard?.salesPurchasesData || {
    series: [],
    categories: []
  }
  const inventoryData = dashboard?.inventoryData || {
    series: [],
    categories: []
  }
  const memoValueData = dashboard?.memoValueData || {
    series: [],
    categories: []
  }
  const transactions = (dashboard?.recentTransactions || []).map((transaction: any) => {
    const isInvoice = transaction.type === 'invoice'
    const amount = parseFloat(transaction.amount)
    const isPositive = amount > 0

    return {
      id: transaction.reference,
      type: isInvoice ? 'Invoice' : transaction.type,
      description: transaction.description,
      party: transaction.party,
      date: transaction.date,
      amount: isPositive ? `+$${Math.abs(amount).toFixed(2)}` : amount < 0 ? `-$${Math.abs(amount).toFixed(2)}` : `$${amount.toFixed(2)}`,
      isPositive: amount === 0 ? null : isPositive,
      icon: isInvoice
        ? (isPositive ? 'tabler:arrow-down-circle' : 'tabler:arrow-up-circle')
        : 'tabler:arrows-exchange',
      iconColor: isInvoice
        ? (isPositive ? '#10B981' : '#EF4444')
        : '#3B82F6',
      iconBg: isInvoice
        ? (isPositive ? '#ECFDF5' : '#FEF2F2')
        : '#EFF6FF'
    }
  })

  const getDashboardApi = async () => {
    try {
      const data = await GET_DASHBOARD()
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        setDashboard(data?.data)
      } else {
        toast.error(data?.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message)
    }
  }

  useEffect(() => {
    getDashboardApi()
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsChartReady(true)
    }, 300)

    return () => clearTimeout(timer)
  }, [])

  return (
    <Box sx={{ minHeight: '100vh', p: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Box>
          <Typography variant='h4' sx={{ fontWeight: 600, color: '#111827', mb: 0.5 }}>
            Dashboard
          </Typography>
          <Typography variant='body2' sx={{ color: '#6B7280', fontSize: '14px' }}>
            Welcome back, here's your real-time business overview.
          </Typography>
        </Box>
      </Box>
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {cardData.map((card, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card
              sx={{
                borderRadius: '16px',
                boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                border: 'none',
                bgcolor: '#FFFFFF',
                transition: 'all 0.2s ease',
                overflow: 'visible',
                position: 'relative',
                '&:hover': {
                  boxShadow: '0 8px 16px rgba(0,0,0,0.1)',
                  transform: 'translateY(-4px)'
                }
              }}
            >
              <CardContent >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Box
                    sx={{
                      width: 52,
                      height: 52,
                      borderRadius: '12px',
                      bgcolor: card.bgColor,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    <Icon icon={card.icon} fontSize='26px' color={card.color} />
                  </Box>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant='body2' sx={{ color: '#6B7280', fontSize: '13px', fontWeight: 500, mb: 0.5, lineHeight: 1.3 }}>
                      {card.title}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.5 }}>
                      {card.title.includes('Price') && (
                        <Typography
                          component='span'
                          sx={{
                            fontWeight: 600,
                            color: '#9CA3AF',
                            fontSize: '16px',
                            lineHeight: 1
                          }}
                        >
                          $
                        </Typography>
                      )}
                      <Typography
                        component='span'
                        sx={{
                          fontWeight: 700,
                          color: '#1F2937',
                          fontSize: '26px',
                          letterSpacing: '-1px',
                          lineHeight: 1
                        }}
                      >
                        {card.value.replace(/^\$/, '').replace(/\sct$/, '')}
                      </Typography>
                      {card.value.endsWith('ct') && (
                        <Typography
                          component='span'
                          sx={{
                            fontWeight: 600,
                            color: '#9CA3AF',
                            fontSize: '13px',
                            lineHeight: 1,
                            ml: 0.3
                          }}
                        >
                          ct
                        </Typography>
                      )}
                    </Box>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={6}>
          <Card
            sx={{
              borderRadius: '16px',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
              border: 'none',
              bgcolor: '#FFFFFF',
              height: '100%'
            }}
          >
            <CardContent sx={{ p: 4 }}>
              <Typography variant='h6' sx={{ fontWeight: 600, fontSize: '15px', color: '#1F2937', mb: 0.5 }}>
                Sales vs. Purchases
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mt: 2.5, mb: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box sx={{ width: 14, height: 3, borderRadius: '2px', bgcolor: '#EC4899' }} />
                  <Typography variant='caption' sx={{ color: '#6B7280', fontSize: '12px', fontWeight: 500 }}>Sales</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box sx={{ width: 14, height: 3, borderRadius: '2px', bgcolor: '#D1D5DB' }} />
                  <Typography variant='caption' sx={{ color: '#6B7280', fontSize: '12px', fontWeight: 500 }}>Purchases</Typography>
                </Box>
              </Box>
              {isChartReady && typeof window !== 'undefined' ? (
                <Charts
                  type='bar'
                  height={300}
                  options={getSalesPurchasesOptions(salesPurchasesData.categories)}
                  series={salesPurchasesData.series}
                />
              ) : (
                <Box sx={{ height: 290, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Typography variant='body2' color='text.secondary'>Loading chart...</Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card
            sx={{
              borderRadius: '16px',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
              border: 'none',
              bgcolor: '#FFFFFF',
              height: '100%'
            }}
          >
            <CardContent sx={{ p: 4, pb: 2, '&:last-child': { pb: 2 } }}>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
                <Box>
                  <Typography variant='h6' sx={{ fontWeight: 600, fontSize: '15px', color: '#1F2937', mb: 0.5 }}>
                    Inventory Composition by Shape
                  </Typography>
                  <Typography variant='caption' sx={{ color: '#6B7280', fontSize: '12px', fontWeight: 500 }}>
                    {dashboard?.totalAvailableCarat ? `${dashboard.totalAvailableCarat} ct` : '0 ct'}
                  </Typography>
                </Box>
              </Box>
              <Box sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(125px, 1fr))',
                gap: 0.8,
                mb: 1.5,
                maxHeight: '50px',
                overflow: 'auto',
                '&::-webkit-scrollbar': {
                  height: '4px',
                  width: '4px',
                },
                '&::-webkit-scrollbar-track': {
                  background: '#F3F4F6',
                  borderRadius: '4px',
                },
                '&::-webkit-scrollbar-thumb': {
                  background: '#EC4899',
                  borderRadius: '4px',
                  '&:hover': {
                    background: '#9CA3AF',
                  }
                }
              }}>
                {inventoryData.series.map((item: any, idx: number) => {
                  const colorCode = getColorCode(item.name)

                  return (
                    <Box key={idx} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: colorCode, flexShrink: 0, border: colorCode === '#FFFFFF' ? '1px solid #E5E7EB' : 'none' }} />
                      <Typography variant='caption' sx={{ color: '#6B7280', fontSize: '9px', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</Typography>
                    </Box>
                  )
                })}
              </Box>
              {isChartReady && typeof window !== 'undefined' ? (
                <Charts
                  type='bar'
                  height={300}
                  options={getInventoryOptions(inventoryData.categories, inventoryData.series)}
                  series={inventoryData.series}
                />
              ) : (
                <Box sx={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Typography variant='body2' color='text.secondary'>Loading chart...</Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card
            sx={{
              borderRadius: '16px',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
              border: 'none',
              bgcolor: '#FFFFFF',
              height: '100%'
            }}
          >
            <CardContent sx={{ p: 4 }}>
              <Typography variant='h6' sx={{ fontWeight: 600, fontSize: '15px', color: '#1F2937', mb: 3.5 }}>
                Memo Value Over Time
              </Typography>
              {isChartReady && typeof window !== 'undefined' ? (
                <Charts
                  type='area'
                  height={320}
                  options={getMemoValueOptions(memoValueData.categories)}
                  series={memoValueData.series}
                />
              ) : (
                <Box sx={{ height: 320, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Typography variant='body2' color='text.secondary'>Loading chart...</Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card
            sx={{
              borderRadius: '16px',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
              border: 'none',
              bgcolor: '#FFFFFF',
              height: '100%'
            }}
          >
            <CardContent sx={{ p: 4 }}>
              <Typography variant='h6' sx={{ fontWeight: 600, fontSize: '15px', color: '#1F2937', mb: 3.5 }}>
                Current Transactions
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {transactions.map((transaction: any, index: number) => (
                  <Box
                    key={index}
                    sx={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 2,
                      py: 2.5,
                      borderBottom: index < transactions.length - 1 ? '1px solid #F3F4F6' : 'none',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        bgcolor: '#F9FAFB',
                        borderRadius: '8px',
                        px: 1.5,
                        mx: -1.5
                      }
                    }}
                  >
                    <Box
                      sx={{
                        width: 42,
                        height: 42,
                        borderRadius: '10px',
                        bgcolor: transaction.iconBg,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}
                    >
                      <Icon icon={transaction.icon} fontSize='20px' color={transaction.iconColor} />
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant='body2' sx={{ fontWeight: 600, color: '#1F2937', fontSize: '13px', mb: 0.5, lineHeight: 1.4 }}>
                        {transaction.type} #{transaction.id}
                      </Typography>
                      <Typography variant='caption' sx={{ color: '#9CA3AF', fontSize: '12px', display: 'block', lineHeight: 1.4 }}>
                        {transaction.party}
                      </Typography>
                      <Typography variant='caption' sx={{ color: '#D1D5DB', fontSize: '11px', display: 'block', mt: 0.5 }}>
                        {transaction.date}
                      </Typography>
                    </Box>
                    <Typography
                      variant='body2'
                      sx={{
                        fontWeight: 700,
                        fontSize: '13px',
                        color: transaction.isPositive ? '#10B981' : transaction.isPositive === false ? '#EF4444' : '#6B7280',
                        flexShrink: 0,
                        mt: 0.5
                      }}
                    >
                      {transaction.amount}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}

const getSalesPurchasesOptions = (categories: string[] = []): any => ({
  chart: {
    type: 'bar',
    toolbar: { show: false },
    fontFamily: 'Inter, sans-serif, -apple-system, BlinkMacSystemFont',
    foreColor: '#6B7280'
  },
  plotOptions: {
    bar: {
      horizontal: false,
      columnWidth: '55%',
      borderRadius: 6,
      borderRadiusApplication: 'end'
    }
  },
  colors: ['#EC4899', '#E5E7EB'],
  dataLabels: { enabled: false },
  stroke: {
    show: true,
    width: 0,
    colors: ['transparent']
  },
  grid: {
    show: true,
    strokeDashArray: 0,
    borderColor: '#F3F4F6',
    xaxis: { lines: { show: false } },
    yaxis: { lines: { show: true } },
    padding: { top: -10, right: 10, bottom: 0, left: 10 }
  },
  xaxis: {
    categories: categories,
    labels: {
      style: { colors: '#9CA3AF', fontSize: '11px', fontWeight: 500 },
      offsetY: 0
    },
    axisBorder: { show: false },
    axisTicks: { show: false }
  },
  yaxis: {
    labels: {
      style: { colors: '#9CA3AF', fontSize: '11px', fontWeight: 500 },
      formatter: (value: number) => `$${value.toFixed(0)}`,
      offsetX: -5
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
    }
  }
})

const getInventoryOptions = (categories: string[] = [], series: any[] = []): any => {
  const dynamicColors = series.map((item: any) => getColorCode(item.name))

  return {
    chart: {
      type: 'bar',
      stacked: true,
      toolbar: { show: false },
      fontFamily: 'Inter, sans-serif, -apple-system, BlinkMacSystemFont',
      foreColor: '#6B7280'
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: '50%',
        borderRadius: 0,
        borderRadiusApplication: 'end',
        borderRadiusWhenStacked: 'last'
      }
    },
    colors: dynamicColors,
    dataLabels: { enabled: false },
    stroke: {
      show: true,
      width: 2,
      colors: ['#FFFFFF']
    },
    grid: {
      show: true,
      strokeDashArray: 0,
      borderColor: '#F3F4F6',
      xaxis: { lines: { show: false } },
      yaxis: { lines: { show: true } },
      padding: { top: -10, right: 10, bottom: 10, left: 10 }
    },
    xaxis: {
      categories: categories,
      labels: {
        style: { colors: '#9CA3AF', fontSize: '9px', fontWeight: 500 },
        offsetY: 0,
        rotate: -45,
        rotateAlways: false,
        hideOverlappingLabels: true,
        trim: true,
        maxHeight: 80
      },
      axisBorder: { show: false },
      axisTicks: { show: false }
    },
    yaxis: {
      labels: {
        style: { colors: '#9CA3AF', fontSize: '11px', fontWeight: 500 },
        formatter: (value: number) => `${value}`,
        offsetX: -5
      }
    },
    legend: { show: false },
    tooltip: {
      enabled: true,
      shared: true,
      intersect: false,
      followCursor: true,
      custom: function ({ series, seriesIndex, dataPointIndex, w }: any) {
        const categories = w.globals.labels
        const category = categories[dataPointIndex]
        let tooltipContent = `<div style="padding: 8px 12px; min-width: 200px; max-height: 400px; overflow-y: auto;">
          <div style="font-weight: 600; margin-bottom: 8px; color: #1F2937; font-size: 13px;">${category}</div>`
        series.forEach((data: any, idx: number) => {
          const seriesName = w.globals.seriesNames[idx]
          const value = data[dataPointIndex]
          const color = w.globals.colors[idx]
          if (value > 0) {
            tooltipContent += `
              <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px;">
                <div style="display: flex; align-items: center; gap: 6px;">
                  <span style="width: 10px; height: 10px; border-radius: 50%; background-color: ${color}; display: inline-block; ${color === '#FFFFFF' ? 'border: 1px solid #E5E7EB;' : ''}"></span>
                  <span style="color: #6B7280; font-size: 12px;">${seriesName}</span>
                </div>
                <span style="font-weight: 600; color: #1F2937; font-size: 12px; margin-left: 12px;">${value} stones</span>
              </div>`
          }
        })
        tooltipContent += '</div>'

        return tooltipContent
      },
      style: {
        fontSize: '12px'
      }
    }
  }
}

const getMemoValueOptions = (categories: string[] = []): any => ({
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

export default Home
