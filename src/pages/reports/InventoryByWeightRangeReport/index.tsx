import { useEffect, useMemo, useState } from 'react'
import {
  Box,
  Button,
  Card,
  Grid,
  Typography,
} from '@mui/material'
import TableHeader from 'src/customComponents/data-table/header'
import { toast } from 'react-hot-toast'
import { appErrors } from 'src/AppConstants'
import { GET_ADMIN_REPORTS, GET_All_MASTER_FILTER } from 'src/services/AdminServices'
import XLSX from 'sheetjs-style'
import jsPDF from 'jspdf'
import CommonTable from 'src/customComponents/data-table/material-react-table'
import MultipleSelect from 'src/customComponents/MultipleSelect'
import SelectControlField from 'src/customComponents/SelectControlledField'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { CURRENCY_VALUE } from 'src/AppConfig'

type InventorySummary = {
  total_stones?: string | number
  total_carats?: number
  total_inventory_value?: number | null
  avg_weight?: number
  avg_rate_per_carat?: number | null
  available_stones?: string | number
  memo_stones?: string | number
  sold_stones?: string | number
  on_hold_stones?: string | number
  certified_stones?: string | number
  unique_shapes?: string | number
  unique_colors?: string | number
  unique_intensities?: string | number
  unique_clarities?: string | number
}

type InventoryRow = {
  sr: string | number
  shape: string
  color: string
  intensity: string
  clarity: string
  pcs: number
  carat: number
  row_type: string
}

type ColorTotalRow = {
  color: string
  pcs: number
  carat: number
}

type Option = {
  value: string | number
  label: string
}

type InventoryFilterValues = {
  shape?: any
  color?: any
  weight_range?: string
}

type WeightRangeOption = {
  value: string
  label: string
  carat_min: string
  carat_max?: string
}

const todayDate = () => new Date().toISOString().split('T')[0]

const formatDate = (value: any) => {
  if (!value) return '-'
  const date = new Date(value)
  if (isNaN(date.getTime())) return '-'

  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()

  return `${day}/${month}/${year}`
}

const formatDateTime = (value: any) => {
  if (!value) return '-'
  const date = new Date(value)
  if (isNaN(date.getTime())) return '-'

  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')

  return `${day}/${month}/${year} ${hours}:${minutes}`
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

const schemaFilter = yup.object().shape({
  shape: yup.mixed(),
  color: yup.mixed(),
  weight_range: yup.string(),
})

const defaultFilters: InventoryFilterValues = {
  shape: '',
  color: '',
  weight_range: '',
}

const buildWeightRangeOptions = (): WeightRangeOption[] => {
  const dynamicRanges = Array.from({ length: 30 }, (_, index) => {
    const min = index + 1

    return {
      value: `${min}_${min}.99`,
      label: `${min} to ${min}.99`,
      carat_min: `${min}`,
      carat_max: `${min}.99`,
    }
  })

  return [
    {
      value: 'below_1',
      label: 'Below 1',
      carat_min: '0',
      carat_max: '0.99',
    },
    ...dynamicRanges,
    {
      value: 'greater_than_30',
      label: 'Greater than 30',
      carat_min: '30.01',
    },
  ]
}

const InventoryByWeightRangeReport = () => {
  const [loading, setLoading] = useState(false)
  const [query, setQuery] = useState('')
  const [tableRows, setTableRows] = useState<any[]>([])
  const [filterVisible, setFilterVisible] = useState(false)
  const [animateOut, setAnimateOut] = useState(false)

  const [generatedAt, setGeneratedAt] = useState('')
  const [summary, setSummary] = useState<InventorySummary>({})
  const [inventoryRows, setInventoryRows] = useState<InventoryRow[]>([])
  const [colorTotals, setColorTotals] = useState<ColorTotalRow[]>([])
  const [shapeOptions, setShapeOptions] = useState<Option[]>([])
  const [colorOptions, setColorOptions] = useState<Option[]>([])
  const [appliedFilters, setAppliedFilters] = useState<InventoryFilterValues>(defaultFilters)

  const weightRangeOptions = useMemo(() => buildWeightRangeOptions(), [])

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: defaultFilters,
    resolver: yupResolver(schemaFilter as any),
  })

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

  const normalizeArrayValue = (value: any) => {
    if (Array.isArray(value)) return value
    if (value === '' || value === null || value === undefined) return []

    return [value]
  }

  const buildQuery = (filters: InventoryFilterValues) => {
    const queryParams = new URLSearchParams({
      report_type: 'inventory_by_weight_range',
      format: 'summary',
    })

    const companyId = getCompanyId()
    if (companyId) {
      queryParams.set('company_id', companyId)
    }

    const shapeValues = normalizeArrayValue(filters?.shape)
    const colorValues = normalizeArrayValue(filters?.color)

    if (shapeValues.length > 0) {
      queryParams.set('shape', shapeValues.join(','))
    }

    if (colorValues.length > 0) {
      queryParams.set('color', colorValues.join(','))
    }

    const selectedWeightRange = weightRangeOptions.find((option) => option.value === filters?.weight_range)

    if (selectedWeightRange) {
      queryParams.set('carat_min', selectedWeightRange.carat_min)
      if (selectedWeightRange.carat_max) {
        queryParams.set('carat_max', selectedWeightRange.carat_max)
      }
    }

    return queryParams.toString()
  }

  const fetchMasterData = async () => {
    try {
      const response = await GET_All_MASTER_FILTER()
      if (response?.code === 200 || response?.code === '200') {
        const shapes = Array.isArray(response?.data?.shapeData) ? response?.data?.shapeData : []
        const colors = Array.isArray(response?.data?.colorData) ? response?.data?.colorData : []

        setShapeOptions(
          shapes.map((item: any) => ({
            value: item?.id,
            label: item?.name,
          }))
        )

        setColorOptions(
          colors.map((item: any) => ({
            value: item?.id,
            label: item?.name,
          }))
        )
      } else {
        toast.error(response?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
      }
    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  const fetchInventoryReport = async (filters: InventoryFilterValues) => {
    try {
      setLoading(true)

      const normalizedFilters: InventoryFilterValues = {
        shape: normalizeArrayValue(filters?.shape),
        color: normalizeArrayValue(filters?.color),
        weight_range: filters?.weight_range || '',
      }

      const queryString = buildQuery(normalizedFilters)
      setAppliedFilters(normalizedFilters)
      setQuery(queryString)

      const response = await GET_ADMIN_REPORTS(queryString)

      if (response?.code === 200 || response?.code === '200') {
        const payload = response?.data || {}

        setGeneratedAt(payload?.generated_at || '')
        setSummary(payload?.summary || {})
        setInventoryRows(Array.isArray(payload?.inventory_rows) ? payload.inventory_rows : [])
        setColorTotals(Array.isArray(payload?.by_color_total) ? payload.by_color_total : [])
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
    fetchInventoryReport(defaultFilters)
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

  const handleReset = async () => {
    reset(defaultFilters)
    await fetchInventoryReport(defaultFilters)
  }

  const onSubmitFilter = async (data: InventoryFilterValues) => {
    await fetchInventoryReport(data)
  }

  const getSelectedLabels = (selectedValues: any, options: Option[]) => {
    const values = normalizeArrayValue(selectedValues)
    if (values.length === 0) return '-'

    const labelList = options
      .filter((option) => values.includes(option.value))
      .map((option) => option.label)

    return labelList.length > 0 ? labelList.join(', ') : '-'
  }

  const selectedWeightLabel = useMemo(() => {
    const selected = weightRangeOptions.find((option) => option.value === appliedFilters?.weight_range)

    return selected?.label || '-'
  }, [appliedFilters?.weight_range, weightRangeOptions])

  const column = [
    {
      width: 120,
      headerName: 'Serial Number',
      field: 'sr_no',
      sr_no: 'sr_no',
      enableColumnFilter: false,
    },
    {
      width: 110,
      value: 'sr',
      headerName: 'SR',
      field: 'sr',
      text: 'text',
    },
    {
      width: 150,
      value: 'shape',
      headerName: 'Shape',
      field: 'shape',
      text: 'text',
    },
    {
      width: 170,
      value: 'color',
      headerName: 'Color',
      field: 'color',
      text: 'text',
    },
    {
      width: 210,
      value: 'intensity',
      headerName: 'Intensity',
      field: 'intensity',
      text: 'text',
    },
    {
      width: 150,
      value: 'clarity',
      headerName: 'Clarity',
      field: 'clarity',
      text: 'text',
    },
    {
      width: 120,
      value: 'pcs',
      headerName: 'PCS',
      field: 'pcs',
      number: 'number',
    },
    {
      width: 140,
      value: 'carat',
      headerName: 'Carat',
      field: 'carat',
      weight: 'weight',
    },
    {
      width: 140,
      value: 'row_type',
      headerName: 'Type',
      field: 'row_type',
      text: 'text',
    },
  ]

  const getSummarySheetRows = () => {
    return [
      { Metric: 'Report Type', Value: 'Inventory' },
      { Metric: 'Generated At', Value: formatDateTime(generatedAt) },
      { Metric: 'Selected Shape', Value: getSelectedLabels(appliedFilters?.shape, shapeOptions) },
      { Metric: 'Selected Color', Value: getSelectedLabels(appliedFilters?.color, colorOptions) },
      { Metric: 'Selected Weight Range', Value: selectedWeightLabel },
      { Metric: 'Total Stones', Value: String(summary?.total_stones || 0) },
      { Metric: 'Total Carats', Value: formatDecimal(summary?.total_carats) },
      { Metric: 'Total Inventory Value', Value: formatCurrency(summary?.total_inventory_value) },
      { Metric: 'Average Weight', Value: formatDecimal(summary?.avg_weight, 4) },
      { Metric: 'Average Rate Per Carat', Value: formatCurrency(summary?.avg_rate_per_carat) },
      { Metric: 'Available Stones', Value: String(summary?.available_stones || 0) },
      { Metric: 'Memo Stones', Value: String(summary?.memo_stones || 0) },
      { Metric: 'Sold Stones', Value: String(summary?.sold_stones || 0) },
      { Metric: 'On Hold Stones', Value: String(summary?.on_hold_stones || 0) },
      { Metric: 'Certified Stones', Value: String(summary?.certified_stones || 0) },
      { Metric: 'Unique Shapes', Value: String(summary?.unique_shapes || 0) },
      { Metric: 'Unique Colors', Value: String(summary?.unique_colors || 0) },
      { Metric: 'Unique Intensities', Value: String(summary?.unique_intensities || 0) },
      { Metric: 'Unique Clarities', Value: String(summary?.unique_clarities || 0) },
    ]
  }

  type InventoryExportRow = {
    sr: string | number
    color: string
    intensity: string
    clarity: string
    pcs: number
    carat: number
    row_type: 'detail' | 'subtotal' | 'grand_total'
  }

  const getNumericValue = (value: any) => {
    const numeric = Number(value)

    return Number.isFinite(numeric) ? numeric : 0
  }

  const getColorTheme = (colorValue: string) => {
    const normalized = (colorValue || '').toUpperCase().replace(/TOTAL/g, '').trim()

    const matches = (...patterns: RegExp[]) => patterns.some((pattern) => pattern.test(normalized))

    if (!normalized || normalized === '-' || normalized === 'SUBTOTAL') {
      return {
        detailFill: 'F1F3F5',
        subtotalFill: 'D9DEE3',
        textColor: '39424E',
      }
    }

    if (matches(/\bBLACK\b/)) {
      return {
        detailFill: 'E2E5EB',
        subtotalFill: 'C2C8D3',
        textColor: '2F3640',
      }
    }

    if (matches(/\bBLUE\b/)) {
      return {
        detailFill: 'E4EEFF',
        subtotalFill: 'C4D8F7',
        textColor: '1D4E89',
      }
    }

    if (matches(/\bBROWN\b/)) {
      return {
        detailFill: 'EFE3D7',
        subtotalFill: 'DDC3A9',
        textColor: '6F4A2F',
      }
    }

    if (matches(/\bCHAMPAGNE\b/)) {
      return {
        detailFill: 'F4EAD7',
        subtotalFill: 'E8D2A6',
        textColor: '7A5D2E',
      }
    }

    if (matches(/\bWHITE\b/)) {
      return {
        detailFill: 'F4F6FA',
        subtotalFill: 'DCE1EA',
        textColor: '364153',
      }
    }

    // Diamond color grades (D/E/F and ranges) get cooler light tones.
    if (matches(/\bD\b/, /\bD\/E\b/, /\bD-E\b/)) {
      return {
        detailFill: 'EDF5FF',
        subtotalFill: 'CBDDF5',
        textColor: '1F4E79',
      }
    }

    if (matches(/\bE\/F\b/, /\bE-F\b/, /\bEF\b/)) {
      return {
        detailFill: 'F4F8FF',
        subtotalFill: 'D8E4F7',
        textColor: '2A517A',
      }
    }

    if (matches(/\bE\b/)) {
      return {
        detailFill: 'F2F7FF',
        subtotalFill: 'D4E2F7',
        textColor: '275178',
      }
    }

    if (matches(/\bF\b/)) {
      return {
        detailFill: 'F7FAFF',
        subtotalFill: 'DEE8F7',
        textColor: '2D4E72',
      }
    }

    if (normalized.includes('YELLOW') || normalized.includes('Y-Z') || normalized.startsWith('Y-')) {
      return {
        detailFill: 'ECE7C6',
        subtotalFill: 'E7DC94',
        textColor: '866A00',
      }
    }

    if (matches(/\bPINK\b/)) {
      return {
        detailFill: 'F7E3EE',
        subtotalFill: 'EFC1D9',
        textColor: '7A2D55',
      }
    }

    if (matches(/\bGREEN\b/)) {
      return {
        detailFill: 'E6F3E6',
        subtotalFill: 'C8E2C8',
        textColor: '2E6B2E',
      }
    }

    if (matches(/\bGRAY\b/, /\bGREY\b/)) {
      return {
        detailFill: 'ECEFF3',
        subtotalFill: 'D3DAE4',
        textColor: '3B4A5A',
      }
    }

    const fallbackThemes = [
      { detailFill: 'F7EEDF', subtotalFill: 'EBD6B7', textColor: '6E5534' },
      { detailFill: 'EAF2F8', subtotalFill: 'CFDFEE', textColor: '345A7A' },
      { detailFill: 'F2EAF6', subtotalFill: 'DDCEE7', textColor: '5A3D74' },
      { detailFill: 'E9F4EF', subtotalFill: 'CCE6D9', textColor: '2F6750' },
      { detailFill: 'F6ECEA', subtotalFill: 'E6D1CC', textColor: '78453A' },
    ]

    const hash = normalized.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0)
    const themeIndex = hash % fallbackThemes.length

    return fallbackThemes[themeIndex]
  }

  const hexToRgb = (hex: string) => {
    const sanitized = (hex || '').replace('#', '')
    if (sanitized.length !== 6) return [255, 255, 255]

    const parsed = parseInt(sanitized, 16)
    if (Number.isNaN(parsed)) return [255, 255, 255]

    return [(parsed >> 16) & 255, (parsed >> 8) & 255, parsed & 255]
  }

  const getStyledInventoryRows = (): InventoryExportRow[] => {
    let parsedRows: InventoryExportRow[] = inventoryRows.map((row) => {
      const isSubtotal = String(row?.row_type || '').toLowerCase() === 'subtotal'
      const sourceColor = String(row?.color || '-').trim()
      const subtotalLabel = !sourceColor || sourceColor === '-'
        ? 'Subtotal'
        : /total/i.test(sourceColor)
          ? sourceColor
          : `${sourceColor} Total`

      return {
        sr: row?.sr ?? '',
        color: isSubtotal ? subtotalLabel : sourceColor || '-',
        intensity: row?.intensity || '-',
        clarity: row?.clarity || '-',
        pcs: getNumericValue(row?.pcs),
        carat: getNumericValue(row?.carat),
        row_type: isSubtotal ? 'subtotal' : 'detail',
      }
    })

    const hasSubtotals = parsedRows.some((row) => row.row_type === 'subtotal')

    if (!hasSubtotals) {
      const groupedRows: InventoryExportRow[] = []
      const detailRows = parsedRows

      let currentColor = ''
      let subtotalPcs = 0
      let subtotalCarat = 0

      detailRows.forEach((row, index) => {
        if (!currentColor) {
          currentColor = row.color
        }

        if (row.color !== currentColor) {
          groupedRows.push({
            sr: '',
            color: `${currentColor} Total`,
            intensity: '',
            clarity: '',
            pcs: subtotalPcs,
            carat: subtotalCarat,
            row_type: 'subtotal',
          })

          currentColor = row.color
          subtotalPcs = 0
          subtotalCarat = 0
        }

        groupedRows.push(row)
        subtotalPcs += row.pcs
        subtotalCarat += row.carat

        if (index === detailRows.length - 1) {
          groupedRows.push({
            sr: '',
            color: `${currentColor} Total`,
            intensity: '',
            clarity: '',
            pcs: subtotalPcs,
            carat: subtotalCarat,
            row_type: 'subtotal',
          })
        }
      })

      parsedRows = groupedRows
    }

    const subtotalRows = parsedRows.filter((row) => row.row_type === 'subtotal')
    const rowsForGrandTotal = subtotalRows.length > 0 ? subtotalRows : parsedRows.filter((row) => row.row_type === 'detail')

    const grandTotalPcs = rowsForGrandTotal.reduce((sum, row) => sum + row.pcs, 0)
    const grandTotalCarat = rowsForGrandTotal.reduce((sum, row) => sum + row.carat, 0)

    return [
      ...parsedRows,
      {
        sr: '',
        color: 'GRAND TOTAL',
        intensity: '',
        clarity: '',
        pcs: grandTotalPcs,
        carat: grandTotalCarat,
        row_type: 'grand_total',
      },
    ]
  }

  const getExcelData = async () => {
    if (!Array.isArray(inventoryRows) || inventoryRows.length === 0) {
      toast.error('No data available to export')

      return
    }

    const styledRows = getStyledInventoryRows()
    const headers = ['Sr.', 'Color', 'Intensity', 'Clarity', 'Pcs', 'Carat']
    const worksheetData: any[][] = [
      ['SILVER SPECIALIST INC - INVENTORY REPORT'],
      ['Grouped by Color  •  Intensity  •  Clarity'],
      [],
      headers,
      ...styledRows.map((row) => [
        row.sr,
        row.color,
        row.intensity,
        row.clarity,
        row.pcs,
        Number(row.carat.toFixed(2)),
      ]),
    ]

    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData)

    worksheet['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 5 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 5 } },
    ]

    const border = {
      top: { style: 'thin', color: { rgb: 'A6A6A6' } },
      bottom: { style: 'thin', color: { rgb: 'A6A6A6' } },
      left: { style: 'thin', color: { rgb: 'A6A6A6' } },
      right: { style: 'thin', color: { rgb: 'A6A6A6' } },
    }

    const applyRowStyle = (rowNumber: number, style: any) => {
      for (let col = 0; col <= 5; col++) {
        const address = XLSX.utils.encode_cell({ r: rowNumber - 1, c: col })
        if (!worksheet[address]) worksheet[address] = { t: 's', v: '' }
        worksheet[address].s = {
          ...style,
          border,
        }
      }
    }

    const applyCellAlignment = (rowNumber: number, col: number, horizontal: 'left' | 'center' | 'right') => {
      const address = XLSX.utils.encode_cell({ r: rowNumber - 1, c: col })
      if (!worksheet[address]) worksheet[address] = { t: 's', v: '' }

      worksheet[address].s = {
        ...(worksheet[address].s || {}),
        alignment: {
          ...(worksheet[address].s?.alignment || {}),
          vertical: 'center',
          horizontal,
        },
      }
    }

    applyRowStyle(1, {
      fill: { fgColor: { rgb: 'E680D6' } },
      font: { bold: true, sz: 17, color: { rgb: 'FFFFFF' } },
      alignment: { horizontal: 'center', vertical: 'center' },
    })

    applyRowStyle(2, {
      fill: { fgColor: { rgb: 'E680D6' } },
      font: { bold: false, italic: true, sz: 11, color: { rgb: 'FFFFFF' } },
      alignment: { horizontal: 'center', vertical: 'center' },
    })

    applyRowStyle(4, {
      fill: { fgColor: { rgb: '253B6A' } },
      font: { bold: true, sz: 12, color: { rgb: 'FFFFFF' } },
      alignment: { horizontal: 'center', vertical: 'center' },
    })

    styledRows.forEach((row, index) => {
      const rowNumber = index + 5

      if (row.row_type === 'grand_total') {
        applyRowStyle(rowNumber, {
          fill: { fgColor: { rgb: '1E3058' } },
          font: { bold: true, sz: 12, color: { rgb: 'FFFFFF' } },
          alignment: { horizontal: 'center', vertical: 'center' },
        })
      } else {
        const theme = getColorTheme(row.color)
        const fillColor = row.row_type === 'subtotal' ? theme.subtotalFill : theme.detailFill

        applyRowStyle(rowNumber, {
          fill: { fgColor: { rgb: fillColor } },
          font: { bold: row.row_type === 'subtotal', color: { rgb: theme.textColor } },
          alignment: { horizontal: 'center', vertical: 'center' },
        })
      }

      applyCellAlignment(rowNumber, 0, 'center')
      applyCellAlignment(rowNumber, 1, 'center')
      applyCellAlignment(rowNumber, 2, 'center')
      applyCellAlignment(rowNumber, 3, 'center')
      applyCellAlignment(rowNumber, 4, 'right')
      applyCellAlignment(rowNumber, 5, 'right')
    })

    worksheet['!cols'] = [
      { wch: 6 },
      { wch: 40 },
      { wch: 22 },
      { wch: 14 },
      { wch: 14 },
      { wch: 16 },
    ]

    worksheet['!rows'] = worksheetData.map((_, index) => {
      if (index === 0) return { hpt: 28 }
      if (index === 1) return { hpt: 20 }
      if (index === 2) return { hpt: 6 }
      if (index === 3) return { hpt: 24 }

      return { hpt: 18 }
    })

    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Inventory Report')
    XLSX.writeFile(workbook, `Inventory_Report_${todayDate()}.xlsx`)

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
    if (!Array.isArray(inventoryRows) || inventoryRows.length === 0) {
      toast.error('No data available to export')

      return
    }

    const styledRows = getStyledInventoryRows()
    const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' })

    const pageWidth = doc.internal.pageSize.getWidth()
    const pageHeight = doc.internal.pageSize.getHeight()
    const marginX = 16
    const marginY = 16
    const contentWidth = pageWidth - marginX * 2
    const bottomSafeArea = 18

    const tableHeaders = ['Sr.', 'Color', 'Intensity', 'Clarity', 'Pcs', 'Carat']
    const columnRatios = [0.6, 2.8, 1.9, 1.3, 1.15, 1.25]
    const ratioSum = columnRatios.reduce((sum, ratio) => sum + ratio, 0)

    let consumedWidth = 0
    const columnWidths = columnRatios.map((ratio, index) => {
      if (index === columnRatios.length - 1) return contentWidth - consumedWidth
      const width = Math.floor((contentWidth * ratio) / ratioSum)
      consumedWidth += width

      return width
    })

    let y = marginY

    const drawTitleBanner = () => {
      const titleHeight = 28
      const subtitleHeight = 18

      doc.setFillColor(230, 128, 214)
      doc.rect(marginX, y, contentWidth, titleHeight, 'F')
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(14)
      doc.setTextColor(255, 255, 255)
      doc.text('SILVER SPECIALIST INC - INVENTORY REPORT', marginX + contentWidth / 2, y + 19, { align: 'center' })
      y += titleHeight

      doc.setFillColor(230, 128, 214)
      doc.rect(marginX, y, contentWidth, subtitleHeight, 'F')
      doc.setFont('helvetica', 'italic')
      doc.setFontSize(8.6)
      doc.text('Grouped by Color  •  Intensity  •  Clarity', marginX + contentWidth / 2, y + 12, { align: 'center' })
      y += subtitleHeight + 4
    }

    const drawTableHeader = () => {
      const headerHeight = 20

      doc.setFillColor(37, 59, 106)
      doc.rect(marginX, y, contentWidth, headerHeight, 'F')
      doc.setDrawColor(166, 166, 166)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(9.3)
      doc.setTextColor(255, 255, 255)

      let x = marginX
      tableHeaders.forEach((header, index) => {
        const width = columnWidths[index]
        doc.rect(x, y, width, headerHeight)
        doc.text(header, x + width / 2, y + 13, { align: 'center' })
        x += width
      })

      y += headerHeight
    }

    const drawPageHeader = () => {
      drawTitleBanner()
      drawTableHeader()
    }

    const ensureSpace = (requiredHeight: number) => {
      if (y + requiredHeight > pageHeight - bottomSafeArea) {
        doc.addPage()
        y = marginY
        drawPageHeader()
      }
    }

    drawPageHeader()

    styledRows.forEach((row) => {
      const rowHeight = 16
      ensureSpace(rowHeight)

      let fillColor = 'F4F0DD'
      let textColor = '3B3B3B'
      let isBold = false

      if (row.row_type === 'grand_total') {
        fillColor = '1E3058'
        textColor = 'FFFFFF'
        isBold = true
      } else {
        const theme = getColorTheme(row.color)
        fillColor = row.row_type === 'subtotal' ? theme.subtotalFill : theme.detailFill
        textColor = theme.textColor
        isBold = row.row_type === 'subtotal'
      }

      const [fillR, fillG, fillB] = hexToRgb(fillColor)
      const [textR, textG, textB] = hexToRgb(textColor)

      doc.setFillColor(fillR, fillG, fillB)
      doc.rect(marginX, y, contentWidth, rowHeight, 'F')

      doc.setDrawColor(166, 166, 166)
      doc.setFont('helvetica', isBold ? 'bold' : 'normal')
      doc.setFontSize(8)
      doc.setTextColor(textR, textG, textB)

      const values = [
        row.sr ? String(row.sr) : '',
        row.color || '-',
        row.intensity || '-',
        row.clarity || '-',
        String(row.pcs),
        formatDecimal(row.carat),
      ]

      let x = marginX
      values.forEach((value, index) => {
        const width = columnWidths[index]
        doc.rect(x, y, width, rowHeight)

        if (index === 0) {
          doc.text(truncateText(doc, value, width - 7), x + width / 2, y + 11, { align: 'center' })
        } else if (index >= 4) {
          doc.text(truncateText(doc, value, width - 7), x + width - 4, y + 11, { align: 'right' })
        } else {
          doc.text(truncateText(doc, value, width - 7), x + width / 2, y + 11, { align: 'center' })
        }

        x += width
      })

      y += rowHeight
    })

    doc.save(`Inventory_Report_${todayDate()}.pdf`)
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
            titleTect='Inventory'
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
              <form onSubmit={handleSubmit(onSubmitFilter)} style={{ width: '100%' }}>
                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6} md={4}>
                    <MultipleSelect label='Shape' fieldName='shape' control={control} errors={errors} options={shapeOptions} />
                  </Grid>

                  <Grid item xs={12} sm={6} md={4}>
                    <MultipleSelect label='Color' fieldName='color' control={control} errors={errors} options={colorOptions} />
                  </Grid>

                  <Grid item xs={12} sm={6} md={4}>
                    <SelectControlField
                      label='Weight Range'
                      fieldName='weight_range'
                      control={control}
                      errors={errors}
                      options={weightRangeOptions}
                      required={false}
                      disableClearable={false}
                    />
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

          <Box sx={{ px: 4, pb: 2 }}>
            <Box
              sx={{
                px: 2.5,
                py: 1.8,
                borderRadius: 2,
                border: '1px solid',
                borderColor: 'rgba(235, 176, 199, 0.55)',
                background: 'linear-gradient(135deg, rgba(255, 231, 241, 0.85) 0%, rgba(255, 246, 250, 1) 100%)',
                boxShadow: '0 6px 16px rgba(117, 33, 70, 0.08)',
              }}
            >
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    sm: '1fr 1fr',
                    md: '1.5fr 1fr 1fr 1fr',
                  },
                  gap: 1.3,
                }}
              >
                <Box sx={{ px: 1.5, py: 1.1, borderRadius: 1.5, bgcolor: 'rgba(255, 255, 255, 0.55)' }}>
                  <Typography
                    variant='caption'
                    sx={{
                      color: 'text.secondary',
                      letterSpacing: 0.7,
                      textTransform: 'uppercase',
                      fontWeight: 600,
                    }}
                  >
                    Generated At
                  </Typography>
                  <Typography sx={{ mt: 0.2, color: 'rgb(92, 27, 56)', fontWeight: 600 }}>
                    {generatedAt ? formatDateTime(generatedAt) : '-'}
                  </Typography>
                </Box>

                <Box sx={{ px: 1.5, py: 1.1, borderRadius: 1.5, bgcolor: 'rgba(255, 255, 255, 0.55)' }}>
                  <Typography
                    variant='caption'
                    sx={{
                      color: 'text.secondary',
                      letterSpacing: 0.7,
                      textTransform: 'uppercase',
                      fontWeight: 600,
                    }}
                  >
                    Total Stones
                  </Typography>
                  <Typography variant='h6' sx={{ mt: 0.1, color: 'rgb(117, 33, 70)', fontWeight: 700, lineHeight: 1.2 }}>
                    {summary?.total_stones || 0}
                  </Typography>
                </Box>

                <Box sx={{ px: 1.5, py: 1.1, borderRadius: 1.5, bgcolor: 'rgba(255, 255, 255, 0.55)' }}>
                  <Typography
                    variant='caption'
                    sx={{
                      color: 'text.secondary',
                      letterSpacing: 0.7,
                      textTransform: 'uppercase',
                      fontWeight: 600,
                    }}
                  >
                    Total Carats
                  </Typography>
                  <Typography variant='h6' sx={{ mt: 0.1, color: 'rgb(117, 33, 70)', fontWeight: 700, lineHeight: 1.2 }}>
                    {formatDecimal(summary?.total_carats)}
                  </Typography>
                </Box>

                <Box sx={{ px: 1.5, py: 1.1, borderRadius: 1.5, bgcolor: 'rgba(255, 255, 255, 0.55)' }}>
                  <Typography
                    variant='caption'
                    sx={{
                      color: 'text.secondary',
                      letterSpacing: 0.7,
                      textTransform: 'uppercase',
                      fontWeight: 600,
                    }}
                  >
                    Showing Rows
                  </Typography>
                  <Typography variant='h6' sx={{ mt: 0.1, color: 'rgb(117, 33, 70)', fontWeight: 700, lineHeight: 1.2 }}>
                    {tableRows.length}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Box>

          <Box sx={{ px: 4, pb: 4 }}>
            {query ? (
              <CommonTable
                onDataFetched={(data: any) => setTableRows(Array.isArray(data) ? data : [])}
                columns={column}
                endpoint={'v1/admin/reports'}
                keyEncode={false}
                rowRedirection={false}
                query={query}
                responseDataPath='inventory_rows'
                noRecordsMessage='No inventory records found for selected filters.'
              />
            ) : (
              <Box sx={{ py: 4, textAlign: 'center', color: 'text.secondary' }}>
                {loading ? 'Loading report...' : 'Preparing report...'}
              </Box>
            )}
          </Box>
        </Card>
      </Grid>
    </Grid>
  )
}

export default InventoryByWeightRangeReport
