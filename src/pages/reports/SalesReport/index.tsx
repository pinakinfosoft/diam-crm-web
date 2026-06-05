import { useEffect, useState } from 'react'
import {
  Box,
  Button,
  Card,
  Grid,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material'
import TableHeader from 'src/customComponents/data-table/header'
import { toast } from 'react-hot-toast'
import { appErrors } from 'src/AppConstants'
import { GET_ADMIN_REPORTS, GET_All_MASTER_FILTER } from 'src/services/AdminServices'
import XLSX from 'sheetjs-style'
import jsPDF from 'jspdf'
import { CURRENCY_VALUE } from 'src/AppConfig'
import CommonTable from 'src/customComponents/data-table/material-react-table'

type ReportFormat = 'summary' | 'detailed'

type SalesSummaryRow = {
  shape: string
  color: string
  clarity: string
  stones_sold: string | number
  total_carats_sold: number
  total_sales_value: number
  avg_rate_per_carat: number
  total_cost_value: number
  total_profit: number
  min_carat_sold: number
  max_carat_sold: number
}

type DetailedSalesRow = {
  stock_id: string
  shape: string
  color: string
  clarity: string
  weight: number
  client_name: string
  invoice_date: string
  price: number
  cost_per_carat: number | null
  profit: number | null
}

type ReportColumn = {
  key: string
  label: string
}

type Option = {
  value: string
  label: string
}

type SalesFilterValues = {
  shape: string
  color: string
  carat_min: string
  carat_max: string
}

const defaultFilters: SalesFilterValues = {
  shape: '',
  color: '',
  carat_min: '',
  carat_max: '',
}

const formatDecimal = (value: any, digits = 2) => {
  const numberValue = Number(value)
  if (!Number.isFinite(numberValue)) return '-'

  return numberValue.toFixed(digits)
}

const formatCurrency = (value: any) => {
  const numberValue = Number(value)
  if (!Number.isFinite(numberValue)) return '-'

  return `${CURRENCY_VALUE} ${numberValue.toFixed(2)}`
}

const formatDateTime = (value: string) => {
  if (!value) return '-'
  const date = new Date(value)
  if (isNaN(date.getTime())) return '-'

  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()

  return `${day}/${month}/${year}`
}

const SalesReport = () => {
  const [filterVisible, setFilterVisible] = useState(false)
  const [animateOut, setAnimateOut] = useState(false)
  const [loading, setLoading] = useState(false)
  const [query, setQuery] = useState('')
  const [tableRows, setTableRows] = useState<any[]>([])

  const [format, setFormat] = useState<ReportFormat>('detailed')
  const [appliedFormat, setAppliedFormat] = useState<ReportFormat>('detailed')
  const [shape, setShape] = useState(defaultFilters.shape)
  const [color, setColor] = useState(defaultFilters.color)
  const [minWeight, setMinWeight] = useState(defaultFilters.carat_min)
  const [maxWeight, setMaxWeight] = useState(defaultFilters.carat_max)

  const [generatedAt, setGeneratedAt] = useState('')
  const [summaryData, setSummaryData] = useState<SalesSummaryRow[]>([])
  const [detailedData, setDetailedData] = useState<DetailedSalesRow[]>([])
  const [shapeOptions, setShapeOptions] = useState<Option[]>([])
  const [colorOptions, setColorOptions] = useState<Option[]>([])
  const [appliedFilters, setAppliedFilters] = useState<SalesFilterValues>(defaultFilters)

  const getCompanyId = () => {
    if (typeof window === 'undefined') return ''

    try {
      const userData = localStorage.getItem('userDetails')
      if (!userData) return ''
      const parsedUserData = JSON.parse(userData)

      return parsedUserData?.company_id ? String(parsedUserData.company_id) : ''
    } catch {
      return ''
    }
  }

  const fetchMasterData = async () => {
    try {
      const response = await GET_All_MASTER_FILTER()
      if (response?.code === 200 || response?.code === '200') {
        const shapes = Array.isArray(response?.data?.shapeData) ? response?.data?.shapeData : []
        const colors = Array.isArray(response?.data?.colorData) ? response?.data?.colorData : []

        setShapeOptions(
          shapes
            .map((item: any) => ({
              value: String(item?.id || ''),
              label: item?.name || '',
            }))
            .filter((item: Option) => item.value && item.label)
        )

        setColorOptions(
          colors
            .map((item: any) => ({
              value: String(item?.id || ''),
              label: item?.name || '',
            }))
            .filter((item: Option) => item.value && item.label)
        )
      } else {
        toast.error(response?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
      }
    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  const fetchSalesReport = async (
    filters: SalesFilterValues = {
      shape,
      color,
      carat_min: minWeight,
      carat_max: maxWeight,
    },
    selectedFormat: ReportFormat = format
  ) => {
    const normalizedFilters: SalesFilterValues = {
      shape: (filters?.shape || '').trim(),
      color: (filters?.color || '').trim(),
      carat_min: (filters?.carat_min || '').trim(),
      carat_max: (filters?.carat_max || '').trim(),
    }

    if (normalizedFilters.carat_min && Number.isNaN(Number(normalizedFilters.carat_min))) {
      toast.error('Min weight should be a valid number')

      return
    }

    if (normalizedFilters.carat_max && Number.isNaN(Number(normalizedFilters.carat_max))) {
      toast.error('Max weight should be a valid number')

      return
    }

    if (
      normalizedFilters.carat_min &&
      normalizedFilters.carat_max &&
      Number(normalizedFilters.carat_min) > Number(normalizedFilters.carat_max)
    ) {
      toast.error('Min weight should be less than or equal to max weight')

      return
    }

    try {
      setLoading(true)

      const queryParams = new URLSearchParams({
        report_type: 'sales_stone_details',
        format: selectedFormat,
      })

      const companyId = getCompanyId()
      if (companyId) {
        queryParams.set('company_id', companyId)
      }

      if (normalizedFilters.shape) {
        queryParams.set('shape', normalizedFilters.shape)
      }

      if (normalizedFilters.color) {
        queryParams.set('color', normalizedFilters.color)
      }

      if (normalizedFilters.carat_min) {
        queryParams.set('carat_min', normalizedFilters.carat_min)
      }

      if (normalizedFilters.carat_max) {
        queryParams.set('carat_max', normalizedFilters.carat_max)
      }

      const queryString = queryParams.toString()
      setAppliedFormat(selectedFormat)
      setAppliedFilters(normalizedFilters)
      setQuery(queryString)

      const response = await GET_ADMIN_REPORTS(queryString)

      if (response?.code === 200 || response?.code === '200') {
        const payload = response?.data || {}
        const summaryRows = Array.isArray(payload?.sales_summary) ? payload.sales_summary : []
        const detailedRows = Array.isArray(payload?.detailed_sales) ? payload.detailed_sales : []

        setSummaryData(summaryRows)
        setDetailedData(detailedRows)
        setGeneratedAt(payload?.generated_at || '')
      } else {
        toast.error(response?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
      }
    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMasterData()
    fetchSalesReport(defaultFilters, 'detailed')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleFilter = () => {
    if (filterVisible) {
      setAnimateOut(true)
      setTimeout(() => setFilterVisible(false), 500)
    } else {
      setFilterVisible(true)
      setAnimateOut(false)
    }
  }

  const handleCancel = () => {
    setAnimateOut(true)
    setTimeout(() => setFilterVisible(false), 500)
  }

  const handleReset = () => {
    setShape(defaultFilters.shape)
    setColor(defaultFilters.color)
    setMinWeight(defaultFilters.carat_min)
    setMaxWeight(defaultFilters.carat_max)
    setFormat('detailed')
  }

  const handleSubmitFilter = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    await fetchSalesReport(
      {
        shape,
        color,
        carat_min: minWeight,
        carat_max: maxWeight,
      },
      format
    )
  }

  const getSelectedLabel = (value: string, options: Option[]) => {
    if (!value) return 'All'

    return options.find((option) => option.value === value)?.label || value
  }

  const getSelectedWeightRange = () => {
    const min = (appliedFilters?.carat_min || '').trim()
    const max = (appliedFilters?.carat_max || '').trim()

    if (min && max) return `${min} to ${max} carat`
    if (min) return `From ${min} carat`
    if (max) return `Up to ${max} carat`

    return 'All'
  }

  const appliedShapeLabel = getSelectedLabel(appliedFilters?.shape, shapeOptions)
  const appliedColorLabel = getSelectedLabel(appliedFilters?.color, colorOptions)
  const appliedWeightLabel = getSelectedWeightRange()

  const summaryColumns: ReportColumn[] = [
    { key: 'shape', label: 'Shape' },
    { key: 'color', label: 'Color' },
    { key: 'clarity', label: 'Clarity' },
    { key: 'stones_sold', label: 'Stones Sold' },
    { key: 'total_carats_sold', label: 'Total Carats Sold' },
    { key: 'total_sales_value', label: 'Total Sales Value' },
    { key: 'avg_rate_per_carat', label: 'Avg Rate / Carat' },
    { key: 'total_cost_value', label: 'Total Cost Value' },
    { key: 'total_profit', label: 'Total Profit' },
    { key: 'min_carat_sold', label: 'Min Carat Sold' },
    { key: 'max_carat_sold', label: 'Max Carat Sold' },
  ]

  const detailedColumns: ReportColumn[] = [
    { key: 'stock_id', label: 'Stock ID' },
    { key: 'shape', label: 'Shape' },
    { key: 'color', label: 'Color' },
    { key: 'clarity', label: 'Clarity' },
    { key: 'weight', label: 'Weight' },
    { key: 'client_name', label: 'Client Name' },
    { key: 'invoice_date', label: 'Invoice Date' },
    { key: 'price', label: 'Price' },
    { key: 'cost_per_carat', label: 'Cost / Carat' },
    { key: 'profit', label: 'Profit' },
  ]

  const summaryTableColumns = [
    {
      width: 120,
      value: 'shape',
      headerName: 'Shape',
      field: 'shape',
      text: 'text',
    },
    {
      width: 120,
      value: 'color',
      headerName: 'Color',
      field: 'color',
      text: 'text',
    },
    {
      width: 120,
      value: 'clarity',
      headerName: 'Clarity',
      field: 'clarity',
      text: 'text',
    },
    {
      width: 150,
      value: 'stones_sold',
      headerName: 'Stones Sold',
      field: 'stones_sold',
      number: 'number',
    },
    {
      width: 190,
      value: 'total_carats_sold',
      headerName: 'Total Carats Sold',
      field: 'total_carats_sold',
      weight: 'weight',
    },
    {
      width: 190,
      value: 'total_sales_value',
      headerName: 'Total Sales Value',
      field: 'total_sales_value',
      price: 'price',
    },
    {
      width: 190,
      value: 'avg_rate_per_carat',
      headerName: 'Avg Rate / Carat',
      field: 'avg_rate_per_carat',
      price: 'price',
    },
    {
      width: 190,
      value: 'total_cost_value',
      headerName: 'Total Cost Value',
      field: 'total_cost_value',
      price: 'price',
    },
    {
      width: 160,
      value: 'total_profit',
      headerName: 'Total Profit',
      field: 'total_profit',
      price: 'price',
    },
    {
      width: 170,
      value: 'min_carat_sold',
      headerName: 'Min Carat Sold',
      field: 'min_carat_sold',
      weight: 'weight',
    },
    {
      width: 180,
      value: 'max_carat_sold',
      headerName: 'Max Carat Sold',
      field: 'max_carat_sold',
      weight: 'weight',
    },
  ]

  const detailedTableColumns = [
    {
      width: 130,
      value: 'stock_id',
      headerName: 'Stock ID',
      field: 'stock_id',
      text: 'text',
    },
    {
      width: 120,
      value: 'shape',
      headerName: 'Shape',
      field: 'shape',
      text: 'text',
    },
    {
      width: 120,
      value: 'color',
      headerName: 'Color',
      field: 'color',
      text: 'text',
    },
    {
      width: 120,
      value: 'clarity',
      headerName: 'Clarity',
      field: 'clarity',
      text: 'text',
    },
    {
      width: 120,
      value: 'weight',
      headerName: 'Weight',
      field: 'weight',
      weight: 'weight',
    },
    {
      width: 220,
      value: 'client_name',
      headerName: 'Client Name',
      field: 'client_name',
      text: 'text',
    },
    {
      width: 220,
      value: 'invoice_date',
      headerName: 'Invoice Date',
      field: 'invoice_date',
      dateAndTime: 'dateAndTime',
    },
    {
      width: 130,
      value: 'price',
      headerName: 'Price',
      field: 'price',
      price: 'price',
    },
    {
      width: 150,
      value: 'cost_per_carat',
      headerName: 'Cost / Carat',
      field: 'cost_per_carat',
      price: 'price',
    },
    {
      width: 120,
      value: 'profit',
      headerName: 'Profit',
      field: 'profit',
      price: 'price',
    },
  ]

  const activeTableColumns = appliedFormat === 'summary' ? summaryTableColumns : detailedTableColumns
  const responseDataPath = appliedFormat === 'summary' ? 'sales_summary' : 'detailed_sales'

  const getSummaryExcelRows = () => {
    return summaryData.map((row) => ({
      Shape: row?.shape || '-',
      Color: row?.color || '-',
      Clarity: row?.clarity || '-',
      'Stones Sold': Number(row?.stones_sold || 0),
      'Total Carats Sold': formatDecimal(row?.total_carats_sold),
      'Total Sales Value': formatCurrency(row?.total_sales_value),
      'Avg Rate / Carat': formatCurrency(row?.avg_rate_per_carat),
      'Total Cost Value': formatCurrency(row?.total_cost_value),
      'Total Profit': formatCurrency(row?.total_profit),
      'Min Carat Sold': formatDecimal(row?.min_carat_sold),
      'Max Carat Sold': formatDecimal(row?.max_carat_sold),
    }))
  }

  const getDetailedExcelRows = () => {
    return detailedData.map((row) => ({
      'Stock ID': row?.stock_id || '-',
      Shape: row?.shape || '-',
      Color: row?.color || '-',
      Clarity: row?.clarity || '-',
      Weight: formatDecimal(row?.weight),
      'Client Name': row?.client_name || '-',
      'Invoice Date': formatDateTime(row?.invoice_date),
      Price: formatCurrency(row?.price),
      'Cost / Carat': formatCurrency(row?.cost_per_carat),
      Profit: formatCurrency(row?.profit),
    }))
  }

  const getExcelData = async () => {
    if (summaryData.length === 0 && detailedData.length === 0) {
      toast.error('No data available to export')

      return
    }

    const workbook = XLSX.utils.book_new()

    if (summaryData.length > 0) {
      const summarySheet = XLSX.utils.json_to_sheet(getSummaryExcelRows())
      XLSX.utils.book_append_sheet(workbook, summarySheet, 'Sales Summary')
    }

    if (detailedData.length > 0) {
      const detailedSheet = XLSX.utils.json_to_sheet(getDetailedExcelRows())
      XLSX.utils.book_append_sheet(workbook, detailedSheet, 'Detailed Sales')
    }

    XLSX.writeFile(workbook, `Sales_Report_${new Date().toISOString().split('T')[0]}.xlsx`)
    toast.success('Data exported successfully')
  }

  const truncateText = (doc: jsPDF, text: string, maxWidth: number) => {
    if (doc.getTextWidth(text) <= maxWidth) return text

    let output = text
    while (output.length > 0 && doc.getTextWidth(`${output}...`) > maxWidth) {
      output = output.slice(0, -1)
    }

    return `${output}...`
  }

  const getPdfData = async () => {
    if (summaryData.length === 0 && detailedData.length === 0) {
      toast.error('No data available to export')

      return
    }

    const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' })
    const pageWidth = doc.internal.pageSize.getWidth()
    const pageHeight = doc.internal.pageSize.getHeight()
    const marginX = 24
    const marginY = 28
    const contentWidth = pageWidth - marginX * 2
    const bottomSafeArea = 26

    let y = marginY

    const addNewPage = () => {
      doc.addPage()
      y = marginY
    }

    const ensureSpace = (requiredHeight: number) => {
      if (y + requiredHeight > pageHeight - bottomSafeArea) {
        addNewPage()
      }
    }

    const drawSectionTable = (title: string, headers: string[], rows: string[][]) => {
      if (rows.length === 0) return

      const rowHeight = 18
      const headerHeight = 22
      const sectionGap = 18
      const colWidth = contentWidth / headers.length

      ensureSpace(36)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(11)
      doc.setTextColor(117, 33, 70)
      doc.text(title, marginX, y)
      y += 12

      ensureSpace(headerHeight)
      doc.setFillColor(255, 231, 241)
      doc.rect(marginX, y, contentWidth, headerHeight, 'F')
      doc.setDrawColor(235, 176, 199)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(8)
      doc.setTextColor(72, 26, 48)

      headers.forEach((header, columnIndex) => {
        const x = marginX + colWidth * columnIndex
        doc.rect(x, y, colWidth, headerHeight)
        doc.text(truncateText(doc, header, colWidth - 8), x + 4, y + 14)
      })

      y += headerHeight

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(7.8)
      doc.setTextColor(48, 48, 48)

      rows.forEach((row) => {
        ensureSpace(rowHeight)

        row.forEach((cell, columnIndex) => {
          const x = marginX + colWidth * columnIndex
          doc.rect(x, y, colWidth, rowHeight)
          doc.text(truncateText(doc, cell || '-', colWidth - 8), x + 4, y + 12)
        })

        y += rowHeight
      })

      y += sectionGap
    }

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(16)
    doc.setTextColor(117, 33, 70)
    doc.text('Sales Report', marginX, y)

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(84, 84, 84)
    doc.text(`Generated: ${generatedAt ? formatDateTime(generatedAt) : formatDateTime(new Date().toISOString())}`, pageWidth - marginX, y, {
      align: 'right',
    })
    y += 16

    doc.text(`Shape: ${appliedShapeLabel}`, marginX, y)
    doc.text(`Color: ${appliedColorLabel}`, marginX + contentWidth / 3, y)
    doc.text(`Weight: ${appliedWeightLabel}`, pageWidth - marginX, y, {
      align: 'right',
    })
    y += 18

    const summaryHeaders = summaryColumns.map((column) => column.label)
    const summaryRows = summaryData.map((row) => [
      row?.shape || '-',
      row?.color || '-',
      row?.clarity || '-',
      String(Number(row?.stones_sold || 0)),
      formatDecimal(row?.total_carats_sold),
      formatCurrency(row?.total_sales_value),
      formatCurrency(row?.avg_rate_per_carat),
      formatCurrency(row?.total_cost_value),
      formatCurrency(row?.total_profit),
      formatDecimal(row?.min_carat_sold),
      formatDecimal(row?.max_carat_sold),
    ])

    const detailedHeaders = detailedColumns.map((column) => column.label)
    const detailedRows = detailedData.map((row) => [
      row?.stock_id || '-',
      row?.shape || '-',
      row?.color || '-',
      row?.clarity || '-',
      formatDecimal(row?.weight),
      row?.client_name || '-',
      formatDateTime(row?.invoice_date),
      formatCurrency(row?.price),
      formatCurrency(row?.cost_per_carat),
      formatCurrency(row?.profit),
    ])

    drawSectionTable('Sales Summary', summaryHeaders, summaryRows)
    drawSectionTable('Detailed Sales', detailedHeaders, detailedRows)

    doc.save(`Sales_Report_${new Date().toISOString().split('T')[0]}.pdf`)
  }

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <TableHeader
            isButton
            filterButton={true}
            filterButtonClick={handleFilter}
            excelButton={true}
            excelButtonClick={getExcelData}
            pdfButton={true}
            pdfButtonClick={getPdfData}
            title={true}
            titleTect="Sales Report"
          />

          {filterVisible && (
            <Box
              sx={{
                pb: 4,
                px: 6,
                pr: 4,
                pl: 4,
                display: 'flex',
                justifyContent: 'start',
                animation: animateOut ? 'fadeOut 0.5s ease-in-out' : 'fadeIn 0.5s ease-in-out',
                '@keyframes fadeIn': {
                  '0%': { opacity: 0, transform: 'translateY(-10px)' },
                  '100%': { opacity: 1, transform: 'translateY(0)' },
                },
                '@keyframes fadeOut': {
                  '0%': { opacity: 1, transform: 'translateY(0)' },
                  '100%': { opacity: 0, transform: 'translateY(-10px)' },
                },
              }}
            >
              <form onSubmit={handleSubmitFilter} style={{ width: '100%' }}>
                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6} md={2.4}>
                    <TextField
                      select
                      fullWidth
                      size='small'
                      label='Shape'
                      value={shape}
                      onChange={(event) => setShape(event.target.value)}
                    >
                      <MenuItem value=''>All</MenuItem>
                      {shapeOptions.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>

                  <Grid item xs={12} sm={6} md={2.4}>
                    <TextField
                      select
                      fullWidth
                      size='small'
                      label='Color'
                      value={color}
                      onChange={(event) => setColor(event.target.value)}
                    >
                      <MenuItem value=''>All</MenuItem>
                      {colorOptions.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>

                  <Grid item xs={12} sm={6} md={2.4}>
                    <TextField
                      fullWidth
                      size='small'
                      type='number'
                      label='Min Weight Carat'
                      value={minWeight}
                      onChange={(event) => setMinWeight(event.target.value)}
                      inputProps={{ min: 0, step: '0.01' }}
                    />
                  </Grid>

                  <Grid item xs={12} sm={6} md={2.4}>
                    <TextField
                      fullWidth
                      size='small'
                      type='number'
                      label='Max Weight Carat'
                      value={maxWeight}
                      onChange={(event) => setMaxWeight(event.target.value)}
                      inputProps={{ min: 0, step: '0.01' }}
                    />
                  </Grid>

                  <Grid item xs={12} sm={6} md={2.4}>
                    <TextField
                      select
                      fullWidth
                      size='small'
                      label='Table Format'
                      value={format}
                      onChange={(event) => setFormat(event.target.value as ReportFormat)}
                    >
                      <MenuItem value='summary'>Summary</MenuItem>
                      <MenuItem value='detailed'>Detailed</MenuItem>
                    </TextField>
                  </Grid>

                  <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
                    <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'flex-end', width: '100%' }}>
                      <Button onClick={handleCancel} variant='outlined' color='secondary'>
                        Cancel
                      </Button>
                      <Button onClick={handleReset} variant='outlined' color='secondary'>
                        Reset
                      </Button>
                      <Button type='submit' variant='contained' disabled={loading}>
                        {loading ? 'Loading...' : 'Submit'}
                      </Button>
                    </Box>
                  </Grid>
                </Grid>
              </form>
            </Box>
          )}

          <Box sx={{ px: 4, pb: 4 }}>
            {query ? (
              <CommonTable
                onDataFetched={(data: any) => setTableRows(Array.isArray(data) ? data : [])}
                columns={activeTableColumns}
                endpoint={'v1/admin/reports'}
                keyEncode={false}
                rowRedirection={false}
                query={query}
                responseDataPath={responseDataPath}
                noRecordsMessage='No records found for selected filters.'
              />
            ) : (
              <Box sx={{ py: 4, textAlign: 'center', color: 'text.secondary' }}>Loading report...</Box>
            )}
          </Box>
        </Card>
      </Grid>
    </Grid>
  )
}

export default SalesReport
