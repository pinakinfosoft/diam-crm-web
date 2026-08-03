
import { Icon } from '@iconify/react'
import {
  Box,
  Card,
  CardContent,
  Chip,
  Divider,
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
    <Box sx={{ minHeight: '100vh', bgcolor: '#F8F9FB', p: { xs: 2, md: 3 } }}>

      {/* ── Hero welcome banner ── */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
          borderRadius: '20px',
          p: { xs: 3, md: 4 },
          mb: 3,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* decorative circles */}
        <Box sx={{ position: 'absolute', top: -40, right: -40, width: 180, height: 180, borderRadius: '50%', background: 'rgba(188,81,129,0.15)', pointerEvents: 'none' }} />
        <Box sx={{ position: 'absolute', bottom: -30, right: 120, width: 100, height: 100, borderRadius: '50%', background: 'rgba(188,81,129,0.08)', pointerEvents: 'none' }} />

        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2, position: 'relative' }}>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
              <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#BC5181' }} />
              <Typography sx={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px', fontWeight: 500, letterSpacing: 1.5, textTransform: 'uppercase' }}>
                Silver Specialist Inc
              </Typography>
            </Box>
            <Typography variant='h4' sx={{ fontWeight: 700, color: '#fff', mb: 0.5, letterSpacing: '-0.5px' }}>
              Business Overview
            </Typography>
            <Typography sx={{ color: 'rgba(255,255,255,0.45)', fontSize: '14px' }}>
              Real-time diamond &amp; jewellery analytics
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 2 }}>
            {[
              { label: 'Memo', value: dashboard?.totalMemo || '0', icon: 'tabler:clipboard-text' },
              { label: 'Invoices', value: dashboard?.totalInvoice || '0', icon: 'tabler:file-invoice' },
            ].map((kpi, i) => (
              <Box key={i} sx={{ textAlign: 'center', bgcolor: 'rgba(255,255,255,0.06)', borderRadius: '14px', px: 3, py: 2, border: '1px solid rgba(255,255,255,0.08)' }}>
                <Icon icon={kpi.icon} fontSize='18px' color='#BC5181' />
                <Typography sx={{ color: '#fff', fontWeight: 700, fontSize: '22px', lineHeight: 1.2, mt: 0.5 }}>{kpi.value}</Typography>
                <Typography sx={{ color: 'rgba(255,255,255,0.4)', fontSize: '11px', fontWeight: 500 }}>{kpi.label}</Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>

      {/* ── KPI stat cards ── */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        {cardData.map((card, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card sx={{
              borderRadius: '16px',
              border: '1px solid #F0F0F5',
              boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
              bgcolor: '#fff',
              transition: 'all 0.25s ease',
              overflow: 'hidden',
              position: 'relative',
              '&:hover': { boxShadow: '0 8px 24px rgba(0,0,0,0.10)', transform: 'translateY(-3px)' }
            }}>
              {/* colored top accent bar */}
              <Box sx={{ height: 3, background: `linear-gradient(90deg, ${card.color}, ${card.color}88)` }} />
              <CardContent sx={{ p: 2.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
                  <Box sx={{
                    width: 44, height: 44, borderRadius: '12px',
                    bgcolor: card.bgColor,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Icon icon={card.icon} fontSize='22px' color={card.color} />
                  </Box>
                  <Box sx={{
                    width: 28, height: 28, borderRadius: '8px',
                    bgcolor: '#F8F9FB',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Icon icon='tabler:trending-up' fontSize='14px' color='#9CA3AF' />
                  </Box>
                </Box>
                <Typography sx={{ color: '#6B7280', fontSize: '12px', fontWeight: 500, mb: 0.5, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  {card.title}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.5 }}>
                  {card.title.includes('Price') && (
                    <Typography component='span' sx={{ fontWeight: 600, color: card.color, fontSize: '14px' }}>$</Typography>
                  )}
                  <Typography component='span' sx={{ fontWeight: 800, color: '#111827', fontSize: '28px', letterSpacing: '-1.5px', lineHeight: 1 }}>
                    {card.value.replace(/^\$/, '').replace(/\sct$/, '')}
                  </Typography>
                  {card.value.endsWith('ct') && (
                    <Typography component='span' sx={{ fontWeight: 600, color: '#9CA3AF', fontSize: '12px', ml: 0.3 }}>ct</Typography>
                  )}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* ── Charts row ── */}
      <Grid container spacing={2.5} sx={{ mb: 2.5 }}>

        {/* Sales vs Purchases */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: '16px', border: '1px solid #F0F0F5', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', bgcolor: '#fff', height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box sx={{ width: 36, height: 36, borderRadius: '10px', bgcolor: '#FDF2F8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon icon='tabler:chart-bar' fontSize='18px' color='#BC5181' />
                  </Box>
                  <Box>
                    <Typography sx={{ fontWeight: 700, fontSize: '14px', color: '#111827' }}>Sales vs. Purchases</Typography>
                    <Typography sx={{ color: '#9CA3AF', fontSize: '11px' }}>Monthly comparison</Typography>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  {[{ color: '#BC5181', label: 'Sales' }, { color: '#E5E7EB', label: 'Purchases' }].map(l => (
                    <Box key={l.label} sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
                      <Box sx={{ width: 10, height: 10, borderRadius: '3px', bgcolor: l.color }} />
                      <Typography sx={{ fontSize: '11px', color: '#6B7280', fontWeight: 500 }}>{l.label}</Typography>
                    </Box>
                  ))}
                </Box>
              </Box>
              <Divider sx={{ my: 2, borderColor: '#F3F4F6' }} />
              {isChartReady && typeof window !== 'undefined' ? (
                <Charts type='bar' height={280} options={getSalesPurchasesOptions(salesPurchasesData.categories)} series={salesPurchasesData.series} />
              ) : (
                <Box sx={{ height: 280, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Typography variant='body2' color='text.secondary'>Loading chart...</Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Inventory by Shape */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: '16px', border: '1px solid #F0F0F5', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', bgcolor: '#fff', height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box sx={{ width: 36, height: 36, borderRadius: '10px', bgcolor: '#EEF2FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon icon='tabler:diamond' fontSize='18px' color='#6366F1' />
                  </Box>
                  <Box>
                    <Typography sx={{ fontWeight: 700, fontSize: '14px', color: '#111827' }}>Inventory by Shape</Typography>
                    <Typography sx={{ color: '#9CA3AF', fontSize: '11px' }}>
                      {dashboard?.totalAvailableCarat ? `${dashboard.totalAvailableCarat} ct total` : 'Stone distribution'}
                    </Typography>
                  </Box>
                </Box>
                <Chip label={`${inventoryData.series.length} shapes`} size='small' sx={{ fontSize: '10px', height: 22, bgcolor: '#F3F4F6', color: '#6B7280', fontWeight: 600 }} />
              </Box>
              <Box sx={{
                display: 'flex', flexWrap: 'wrap', gap: 0.8, my: 1.5, maxHeight: 44, overflow: 'hidden',
              }}>
                {inventoryData.series.slice(0, 10).map((item: any, idx: number) => {
                  const colorCode = getColorCode(item.name)
                  return (
                    <Box key={idx} sx={{ display: 'flex', alignItems: 'center', gap: 0.5, bgcolor: '#F8F9FB', borderRadius: '6px', px: 1, py: 0.3 }}>
                      <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: colorCode, flexShrink: 0, border: colorCode === '#FFFFFF' ? '1px solid #E5E7EB' : 'none' }} />
                      <Typography sx={{ color: '#6B7280', fontSize: '10px', fontWeight: 500 }}>{item.name}</Typography>
                    </Box>
                  )
                })}
              </Box>
              <Divider sx={{ mb: 1, borderColor: '#F3F4F6' }} />
              {isChartReady && typeof window !== 'undefined' ? (
                <Charts type='bar' height={260} options={getInventoryOptions(inventoryData.categories, inventoryData.series)} series={inventoryData.series} />
              ) : (
                <Box sx={{ height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Typography variant='body2' color='text.secondary'>Loading chart...</Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* ── Bottom row: area chart + transactions ── */}
      <Grid container spacing={2.5}>

        {/* Memo Value Over Time */}
        <Grid item xs={12} md={8}>
          <Card sx={{ borderRadius: '16px', border: '1px solid #F0F0F5', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', bgcolor: '#fff', height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box sx={{ width: 36, height: 36, borderRadius: '10px', bgcolor: '#ECFDF5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon icon='tabler:timeline' fontSize='18px' color='#10B981' />
                  </Box>
                  <Box>
                    <Typography sx={{ fontWeight: 700, fontSize: '14px', color: '#111827' }}>Memo Value Over Time</Typography>
                    <Typography sx={{ color: '#9CA3AF', fontSize: '11px' }}>Trend of outstanding memo value</Typography>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, bgcolor: '#FDF2F8', borderRadius: '8px', px: 1.5, py: 0.5 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#BC5181' }} />
                  <Typography sx={{ fontSize: '11px', color: '#BC5181', fontWeight: 600 }}>Memo Value</Typography>
                </Box>
              </Box>
              <Divider sx={{ my: 2, borderColor: '#F3F4F6' }} />
              {isChartReady && typeof window !== 'undefined' ? (
                <Charts type='area' height={300} options={getMemoValueOptions(memoValueData.categories)} series={memoValueData.series} />
              ) : (
                <Box sx={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Typography variant='body2' color='text.secondary'>Loading chart...</Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Transactions */}
        <Grid item xs={12} md={4}>
          <Card sx={{ borderRadius: '16px', border: '1px solid #F0F0F5', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', bgcolor: '#fff', height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box sx={{ width: 36, height: 36, borderRadius: '10px', bgcolor: '#FFFBEB', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon icon='tabler:receipt-2' fontSize='18px' color='#F59E0B' />
                  </Box>
                  <Box>
                    <Typography sx={{ fontWeight: 700, fontSize: '14px', color: '#111827' }}>Recent Transactions</Typography>
                    <Typography sx={{ color: '#9CA3AF', fontSize: '11px' }}>{transactions.length} recent entries</Typography>
                  </Box>
                </Box>
              </Box>
              <Divider sx={{ my: 2, borderColor: '#F3F4F6' }} />

              {transactions.length === 0 ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 6, gap: 1 }}>
                  <Icon icon='tabler:inbox' fontSize='36px' color='#D1D5DB' />
                  <Typography sx={{ color: '#9CA3AF', fontSize: '13px' }}>No transactions yet</Typography>
                </Box>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0, maxHeight: 340, overflowY: 'auto',
                  '&::-webkit-scrollbar': { width: '4px' },
                  '&::-webkit-scrollbar-track': { background: '#F3F4F6', borderRadius: '4px' },
                  '&::-webkit-scrollbar-thumb': { background: '#BC5181', borderRadius: '4px' },
                }}>
                  {transactions.map((transaction: any, index: number) => (
                    <Box
                      key={index}
                      sx={{
                        display: 'flex', alignItems: 'center', gap: 2,
                        py: 1.8,
                        borderBottom: index < transactions.length - 1 ? '1px dashed #F3F4F6' : 'none',
                        transition: 'background 0.15s',
                        borderRadius: '8px', px: 1, mx: -1,
                        '&:hover': { bgcolor: '#FAFAFA' }
                      }}
                    >
                      <Box sx={{
                        width: 38, height: 38, borderRadius: '10px',
                        bgcolor: transaction.iconBg,
                        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                      }}>
                        <Icon icon={transaction.icon} fontSize='18px' color={transaction.iconColor} />
                      </Box>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.3 }}>
                          <Typography sx={{ fontWeight: 600, color: '#111827', fontSize: '12px', lineHeight: 1.3 }}>
                            {transaction.type}
                          </Typography>
                          <Chip
                            label={`#${transaction.id}`}
                            size='small'
                            sx={{ height: 16, fontSize: '9px', fontWeight: 600, bgcolor: '#F3F4F6', color: '#6B7280', '& .MuiChip-label': { px: 0.8 } }}
                          />
                        </Box>
                        <Typography sx={{ color: '#9CA3AF', fontSize: '11px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {transaction.party}
                        </Typography>
                      </Box>
                      <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
                        <Typography sx={{
                          fontWeight: 700, fontSize: '12px',
                          color: transaction.isPositive ? '#10B981' : transaction.isPositive === false ? '#EF4444' : '#6B7280',
                        }}>
                          {transaction.amount}
                        </Typography>
                        <Typography sx={{ color: '#D1D5DB', fontSize: '10px' }}>{transaction.date}</Typography>
                      </Box>
                    </Box>
                  ))}
                </Box>
              )}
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
