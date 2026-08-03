import { useEffect, useMemo, useState } from 'react'
import { Box, Card, Grid, Typography } from '@mui/material'
import TableHeader from 'src/customComponents/data-table/header'
import { toast } from 'react-hot-toast'
import { appErrors } from 'src/AppConstants'
import { GET_ADMIN_REPORTS } from 'src/services/AdminServices'
import XLSX from 'sheetjs-style'
import jsPDF from 'jspdf'
import CommonTable from 'src/customComponents/data-table/material-react-table'
import { CURRENCY_VALUE } from 'src/AppConfig'

type DueSummary = {
  total_due_invoices?: string | number
  total_invoice_value?: number
  total_paid_amount?: number
  total_refund_amount?: number
  total_credit_note_balance?: number
  total_due_amount?: number
  unique_customers_with_due?: string | number
}

type DuePaymentRow = {
  id: string
  invoice_number: string
  report_date?: string | null
  customer_name: string
  customer_id: string
  invoice_created_at: string | null
  invoice_value: number
  paid_amount: number
  refunded_amount: number
  credit_note_balance: number
  remaining_payment: number
  payment_status: string
  total_stones: string | number
}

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

const formatCurrency = (value: any) => {
  const numberValue = Number(value)
  if (!Number.isFinite(numberValue)) return `${CURRENCY_VALUE} 0.00`

  return `${CURRENCY_VALUE} ${numberValue.toFixed(2)}`
}

const todayDate = () => new Date().toISOString().split('T')[0]

const STATEMENT_COMPANY_NAME = 'Silver Specialist Inc'
const STATEMENT_COMPANY_ADDRESS_LINE_1 = '1177, Avenue of the Americas, Suite 5064,, New York, 10036'
const STATEMENT_COMPANY_ADDRESS_LINE_2 = 'Office: +1-9294655766 | Email: silverspecialistincusa@gmail.com'
const STATEMENT_COMPANY_CONTACT = 'Website: www.silverspecialistinc.com'

const DuePaymentReport = () => {
  const [loading, setLoading] = useState(false)
  const [query, setQuery] = useState('')
  const [tableRows, setTableRows] = useState<any[]>([])
  const [generatedAt, setGeneratedAt] = useState('')
  const [summary, setSummary] = useState<DueSummary>({})
  const [duePaymentData, setDuePaymentData] = useState<DuePaymentRow[]>([])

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

  const buildQuery = () => {
    const queryParams = new URLSearchParams({
      report_type: 'due_payment',
      format: 'summary',
    })

    const companyId = getCompanyId()
    if (companyId) {
      queryParams.set('company_id', companyId)
    }

    return queryParams.toString()
  }

  const fetchDuePaymentReport = async () => {
    try {
      setLoading(true)
      const queryString = buildQuery()
      setQuery(queryString)

      const response = await GET_ADMIN_REPORTS(queryString)

      if (response?.code === 200 || response?.code === '200') {
        const payload = response?.data || {}
        const summaryData = payload?.summary || {}
        const rows = Array.isArray(payload?.due_payment_data) ? payload.due_payment_data : []

        setGeneratedAt(payload?.generated_at || '')
        setSummary(summaryData)
        setDuePaymentData(rows)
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
    fetchDuePaymentReport()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const column = [
    {
      width: 160,
      headerName: 'Serial Number',
      field: 'sr_no',
      sr_no: 'sr_no',
      enableColumnFilter: false,
    },
    {
      width: 140,
      value: 'invoice_number',
      headerName: 'Ref',
      field: 'invoice_number',
      text: 'text',
    },
    {
      width: 230,
      value: 'customer_name',
      headerName: 'Customer',
      field: 'customer_name',
      text: 'text',
    },
    {
      width: 180,
      value: 'invoice_created_at',
      headerName: 'Date',
      field: 'invoice_created_at',
      dateAndTime: 'dateAndTime',
    },
    {
      width: 150,
      value: 'invoice_value',
      headerName: 'Amount',
      field: 'invoice_value',
      price: 'price',
    },
    {
      width: 150,
      value: 'paid_amount',
      headerName: 'Paid',
      field: 'paid_amount',
      price: 'price',
    },
    {
      width: 150,
      value: 'remaining_payment',
      headerName: 'Balance',
      field: 'remaining_payment',
      price: 'price',
    },
    {
      width: 160,
      value: 'payment_status',
      headerName: 'Payment Status',
      field: 'payment_status',
      text: 'text',
    },
    {
      width: 140,
      value: 'total_stones',
      headerName: 'Total Stones',
      field: 'total_stones',
      text: 'text',
    },
  ]

  const summaryRows = useMemo(
    () => [
      ['Report Type', 'Due Payment'],
      ['Generated At', formatDateTime(generatedAt)],
      ['Total Due Invoices', String(summary?.total_due_invoices || 0)],
      ['Unique Customers With Due', String(summary?.unique_customers_with_due || 0)],
      ['Total Invoice Value', formatCurrency(summary?.total_invoice_value)],
      ['Total Paid Amount', formatCurrency(summary?.total_paid_amount)],
      ['Total Credit Note Balance', formatCurrency(summary?.total_credit_note_balance)],
      ['Total Due Amount', formatCurrency(summary?.total_due_amount)],
    ],
    [generatedAt, summary]
  )

  type StatementExportRow = {
    dateLabel: string
    dueLabel: string
    ref: string
    customer: string
    stones: number
    status: string
    amount: number
    paid: number
    balance: number
    runningBalance: number
    dueDate: Date | null
  }

  const getNumericValue = (value: any) => {
    const numberValue = Number(value)

    return Number.isFinite(numberValue) ? numberValue : 0
  }

  const formatStatementAmount = (value: any) => {
    return getNumericValue(value).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  }

  const getValidDate = (value: any): Date | null => {
    if (!value) return null
    const date = new Date(value)

    return isNaN(date.getTime()) ? null : date
  }

  const getRowDate = (row: DuePaymentRow) => {
    return getValidDate(row?.report_date || row?.invoice_created_at)
  }

  const buildStatementRows = (): StatementExportRow[] => {
    const mappedRows = duePaymentData
      .map((row) => {
        const dueDate = getRowDate(row)

        return {
          dateLabel: dueDate ? formatDate(dueDate) : '-',
          dueLabel: dueDate ? formatDate(dueDate) : '-',
          ref: String(row?.invoice_number || '-'),
          customer: row?.customer_name || '-',
          stones: getNumericValue(row?.total_stones),
          status: String(row?.payment_status || '-').replace(/_/g, ' '),
          amount: getNumericValue(row?.invoice_value),
          paid: getNumericValue(row?.paid_amount),
          balance: getNumericValue(row?.remaining_payment),
          runningBalance: 0,
          dueDate,
        }
      })
      .sort((a, b) => {
        const timeA = a.dueDate ? a.dueDate.getTime() : Number.MAX_SAFE_INTEGER
        const timeB = b.dueDate ? b.dueDate.getTime() : Number.MAX_SAFE_INTEGER

        if (timeA !== timeB) return timeA - timeB

        return a.ref.localeCompare(b.ref)
      })

    let runningBalance = 0

    return mappedRows.map((row) => {
      runningBalance += row.balance

      return {
        ...row,
        runningBalance,
      }
    })
  }

  const getAgingBuckets = (rows: StatementExportRow[]) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const buckets = {
      current: 0,
      day1to30: 0,
      day31to60: 0,
      day61to90: 0,
      over90: 0,
    }

    rows.forEach((row) => {
      const amount = getNumericValue(row?.balance)
      if (amount <= 0) return

      if (!row.dueDate) {
        buckets.current += amount

        return
      }

      const due = new Date(row.dueDate)
      due.setHours(0, 0, 0, 0)

      const dayDifference = Math.floor((today.getTime() - due.getTime()) / (24 * 60 * 60 * 1000))

      if (dayDifference <= 0) {
        buckets.current += amount
      } else if (dayDifference <= 30) {
        buckets.day1to30 += amount
      } else if (dayDifference <= 60) {
        buckets.day31to60 += amount
      } else if (dayDifference <= 90) {
        buckets.day61to90 += amount
      } else {
        buckets.over90 += amount
      }
    })

    return buckets
  }

  const getAccountBalance = (rows: StatementExportRow[]) => {
    const summaryBalance = getNumericValue(summary?.total_due_amount)
    if (summaryBalance > 0) return summaryBalance

    return rows.reduce((sum, row) => sum + getNumericValue(row?.balance), 0)
  }

  const getExcelData = async () => {
    if (!Array.isArray(duePaymentData) || duePaymentData.length === 0) {
      toast.error('No data available to export')

      return
    }

    const statementRows = buildStatementRows()
    const aging = getAgingBuckets(statementRows)
    const accountBalance = getAccountBalance(statementRows)

    const wsData: any[][] = []

    wsData.push([STATEMENT_COMPANY_NAME, '', '', '', 'STATEMENT', '', ''])
    const brandHeaderRow = wsData.length

    wsData.push([
      STATEMENT_COMPANY_ADDRESS_LINE_1,
      '',
      '',
      '',
      'Statement Date:',
      '',
      formatDate(new Date()),
    ])
    const addressRow = wsData.length

    wsData.push([
      `${STATEMENT_COMPANY_ADDRESS_LINE_2}\n${STATEMENT_COMPANY_CONTACT}`,
      '',
      '',
      '',
      'Generated:',
      '',
      generatedAt ? formatDateTime(generatedAt) : formatDateTime(new Date()),
    ])
    const contactRow = wsData.length

    wsData.push([])

    wsData.push(['Due Payment Statement', '', '', '', '', '', ''])
    const reportTitleRow = wsData.length

    wsData.push([`Customers With Due: ${String(summary?.unique_customers_with_due || 0)}`, '', '', '', '', '', ''])
    const customerCountRow = wsData.length

    wsData.push([`Total Due Invoices: ${String(summary?.total_due_invoices || 0)}`, '', '', '', '', '', ''])
    const totalInvoicesRow = wsData.length

    wsData.push([])

    wsData.push(['Ref', 'Date', 'Due', 'Amount', 'Paid', 'Balance', 'Running Bal.'])
    const tableHeaderRow = wsData.length

    const mainDataRows: number[] = []
    const detailRows: number[] = []

    statementRows.forEach((row) => {
      wsData.push([
        row.ref,
        row.dateLabel,
        row.dueLabel,
        row.amount,
        row.paid,
        row.balance,
        row.runningBalance,
      ])
      mainDataRows.push(wsData.length)

      wsData.push([
        '',
        `Line Details: ${row.customer}`,
        `Qty ${row.stones}`,
        `Status: ${row.status}`,
        '',
        '',
        '',
      ])
      detailRows.push(wsData.length)
    })

    wsData.push([])

    wsData.push(['PAST DUE', 'Current', '1 - 30 Days', '31 - 60 Days', '61 - 90 Days', 'Over 90 Days', 'Account Balance'])
    const pastDueHeaderRow = wsData.length

    wsData.push([
      '',
      aging.current,
      aging.day1to30,
      aging.day31to60,
      aging.day61to90,
      aging.over90,
      accountBalance,
    ])
    const pastDueValueRow = wsData.length

    const worksheet = XLSX.utils.aoa_to_sheet(wsData)

    worksheet['!merges'] = [
      { s: { r: brandHeaderRow - 1, c: 0 }, e: { r: brandHeaderRow - 1, c: 3 } },
      { s: { r: brandHeaderRow - 1, c: 4 }, e: { r: brandHeaderRow - 1, c: 6 } },
      { s: { r: addressRow - 1, c: 0 }, e: { r: addressRow - 1, c: 3 } },
      { s: { r: addressRow - 1, c: 4 }, e: { r: addressRow - 1, c: 5 } },
      { s: { r: contactRow - 1, c: 0 }, e: { r: contactRow - 1, c: 3 } },
      { s: { r: contactRow - 1, c: 4 }, e: { r: contactRow - 1, c: 5 } },
      { s: { r: reportTitleRow - 1, c: 0 }, e: { r: reportTitleRow - 1, c: 6 } },
      { s: { r: customerCountRow - 1, c: 0 }, e: { r: customerCountRow - 1, c: 6 } },
      { s: { r: totalInvoicesRow - 1, c: 0 }, e: { r: totalInvoicesRow - 1, c: 6 } },
      ...detailRows.map((rowNumber) => ({ s: { r: rowNumber - 1, c: 1 }, e: { r: rowNumber - 1, c: 3 } })),
    ]

    const border = {
      top: { style: 'thin', color: { rgb: '9A9A9A' } },
      bottom: { style: 'thin', color: { rgb: '9A9A9A' } },
      left: { style: 'thin', color: { rgb: '9A9A9A' } },
      right: { style: 'thin', color: { rgb: '9A9A9A' } },
    }

    const applyRangeStyle = (rowNumber: number, startCol: number, endCol: number, style: any) => {
      for (let column = startCol; column <= endCol; column++) {
        const address = XLSX.utils.encode_cell({ r: rowNumber - 1, c: column })
        if (!worksheet[address]) worksheet[address] = { t: 's', v: '' }

        worksheet[address].s = {
          ...(worksheet[address].s || {}),
          ...style,
        }
      }
    }

    const applyBorder = (rowNumber: number, startCol: number, endCol: number, borderStyle: any = border) => {
      for (let column = startCol; column <= endCol; column++) {
        const address = XLSX.utils.encode_cell({ r: rowNumber - 1, c: column })
        if (!worksheet[address]) worksheet[address] = { t: 's', v: '' }

        worksheet[address].s = {
          ...(worksheet[address].s || {}),
          border: borderStyle,
        }
      }
    }

    applyRangeStyle(brandHeaderRow, 0, 3, {
      font: { bold: true, sz: 21, color: { rgb: '2C2C2C' } },
      alignment: { horizontal: 'left', vertical: 'center' },
    })

    applyRangeStyle(brandHeaderRow, 4, 6, {
      font: { bold: true, sz: 19, color: { rgb: '2C2C2C' } },
      alignment: { horizontal: 'right', vertical: 'center' },
    })

    applyRangeStyle(addressRow, 0, 3, {
      font: { sz: 10.5, color: { rgb: '4A4A4A' } },
      alignment: { horizontal: 'left', vertical: 'center' },
    })

    applyRangeStyle(contactRow, 0, 3, {
      font: { sz: 10, color: { rgb: '4A4A4A' } },
      alignment: { horizontal: 'left', vertical: 'top', wrapText: true },
    })

    applyRangeStyle(addressRow, 4, 6, {
      font: { sz: 10, color: { rgb: '3C3C3C' } },
      alignment: { horizontal: 'right', vertical: 'center' },
    })

    applyRangeStyle(contactRow, 4, 6, {
      font: { sz: 10, color: { rgb: '3C3C3C' } },
      alignment: { horizontal: 'right', vertical: 'center' },
    })

    applyBorder(brandHeaderRow, 0, 6, {
      top: { style: 'thin', color: { rgb: 'FFFFFF' } },
      bottom: { style: 'thin', color: { rgb: '8E8E8E' } },
      left: { style: 'thin', color: { rgb: 'FFFFFF' } },
      right: { style: 'thin', color: { rgb: 'FFFFFF' } },
    })

    applyRangeStyle(reportTitleRow, 0, 6, {
      font: { bold: true, sz: 13, color: { rgb: '2F2F2F' } },
      alignment: { horizontal: 'left', vertical: 'center' },
      fill: { fgColor: { rgb: 'F2F2F2' } },
    })

    applyRangeStyle(customerCountRow, 0, 6, {
      font: { sz: 10, color: { rgb: '3A3A3A' } },
      alignment: { horizontal: 'left', vertical: 'center' },
    })

    applyRangeStyle(totalInvoicesRow, 0, 6, {
      font: { sz: 10, color: { rgb: '3A3A3A' } },
      alignment: { horizontal: 'left', vertical: 'center' },
    })

    applyRangeStyle(tableHeaderRow, 0, 6, {
      fill: { fgColor: { rgb: 'E4E4E4' } },
      font: { bold: true, color: { rgb: '242424' } },
      alignment: { horizontal: 'center', vertical: 'center' },
    })
    applyBorder(tableHeaderRow, 0, 6)

    mainDataRows.forEach((rowNumber) => {
      applyRangeStyle(rowNumber, 0, 6, {
        font: { sz: 10, color: { rgb: '2F2F2F' } },
        alignment: { horizontal: 'center', vertical: 'center' },
      })
      applyBorder(rowNumber, 0, 6)

      // Numeric cells are right-aligned for statement readability.
      applyRangeStyle(rowNumber, 3, 6, {
        alignment: { horizontal: 'right', vertical: 'center' },
        numFmt: '#,##0.00',
      })
    })

    detailRows.forEach((rowNumber) => {
      applyRangeStyle(rowNumber, 0, 6, {
        font: { sz: 9, italic: true, color: { rgb: '4A4A4A' } },
        alignment: { horizontal: 'left', vertical: 'center' },
        fill: { fgColor: { rgb: 'FAFAFA' } },
      })

      applyBorder(rowNumber, 0, 6, {
        top: { style: 'dashed', color: { rgb: 'A3A3A3' } },
        bottom: { style: 'thin', color: { rgb: 'A3A3A3' } },
        left: { style: 'thin', color: { rgb: 'A3A3A3' } },
        right: { style: 'thin', color: { rgb: 'A3A3A3' } },
      })
    })

    applyRangeStyle(pastDueHeaderRow, 0, 6, {
      fill: { fgColor: { rgb: 'EFEFEF' } },
      font: { bold: true, color: { rgb: '262626' } },
      alignment: { horizontal: 'center', vertical: 'center' },
    })
    applyBorder(pastDueHeaderRow, 0, 6)

    applyRangeStyle(pastDueValueRow, 0, 6, {
      fill: { fgColor: { rgb: 'F9F9F9' } },
      font: { bold: false, color: { rgb: '2F2F2F' } },
      alignment: { horizontal: 'center', vertical: 'center' },
    })
    applyRangeStyle(pastDueValueRow, 1, 6, {
      alignment: { horizontal: 'right', vertical: 'center' },
      numFmt: '#,##0.00',
    })
    applyRangeStyle(pastDueValueRow, 6, 6, {
      font: { bold: true, sz: 12, color: { rgb: '1F1F1F' } },
    })

    applyBorder(pastDueValueRow, 0, 6)

    worksheet['!cols'] = [
      { wch: 12 },
      { wch: 14 },
      { wch: 14 },
      { wch: 14 },
      { wch: 14 },
      { wch: 14 },
      { wch: 16 },
    ]

    worksheet['!rows'] = wsData.map((_, index) => {
      const rowNumber = index + 1

      if (rowNumber === brandHeaderRow) return { hpt: 28 }
      if (rowNumber === addressRow) return { hpt: 18 }
      if (rowNumber === contactRow) return { hpt: 30 }
      if (rowNumber === reportTitleRow) return { hpt: 22 }
      if (rowNumber === tableHeaderRow) return { hpt: 20 }
      if (mainDataRows.includes(rowNumber)) return { hpt: 20 }
      if (detailRows.includes(rowNumber)) return { hpt: 19 }
      if (rowNumber === pastDueHeaderRow || rowNumber === pastDueValueRow) return { hpt: 22 }

      return { hpt: 16 }
    })

    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Due Payment Statement')
    XLSX.writeFile(workbook, `Due_Payment_Statement_${todayDate()}.xlsx`)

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
    if (!Array.isArray(duePaymentData) || duePaymentData.length === 0) {
      toast.error('No data available to export')

      return
    }

    const statementRows = buildStatementRows()
    const aging = getAgingBuckets(statementRows)
    const accountBalance = getAccountBalance(statementRows)

    const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' })
    const pageWidth = doc.internal.pageSize.getWidth()
    const pageHeight = doc.internal.pageSize.getHeight()
    const marginX = 34
    const marginY = 34
    const contentWidth = pageWidth - marginX * 2
    const bottomSafeArea = 30

    const tableHeaders = ['Ref', 'Date', 'Due', 'Amount', 'Paid', 'Balance', 'Running Bal.']
    const tableRatios = [1.0, 1.15, 1.15, 1.05, 1.0, 1.08, 1.2]
    const ratioSum = tableRatios.reduce((sum, ratio) => sum + ratio, 0)

    let consumedWidth = 0
    const columnWidths = tableRatios.map((ratio, index) => {
      if (index === tableRatios.length - 1) return contentWidth - consumedWidth
      const width = Math.floor((contentWidth * ratio) / ratioSum)
      consumedWidth += width

      return width
    })

    let currentPage = 1
    let y = marginY

    const drawPageHeader = (showInfoBox: boolean) => {
      const headerTopY = y

      doc.setFont('times', 'bold')
      doc.setFontSize(19)
      doc.setTextColor(50, 50, 50)
      doc.text(STATEMENT_COMPANY_NAME, marginX, headerTopY + 20)

      doc.setFont('times', 'normal')
      doc.setFontSize(8.5)
      doc.setTextColor(85, 85, 85)
      doc.text(STATEMENT_COMPANY_ADDRESS_LINE_1, marginX, headerTopY + 35)
      doc.text(STATEMENT_COMPANY_ADDRESS_LINE_2, marginX, headerTopY + 47)
      doc.text(STATEMENT_COMPANY_CONTACT, marginX, headerTopY + 59)

      doc.setFont('times', 'bold')
      doc.setFontSize(28)
      doc.setTextColor(55, 55, 55)
      doc.text('STATEMENT', pageWidth - marginX, headerTopY + 20, { align: 'right' })

      doc.setFont('times', 'normal')
      doc.setFontSize(10)
      doc.text('Statement Date:', pageWidth - marginX - 130, headerTopY + 38)
      doc.text(formatDate(new Date()), pageWidth - marginX, headerTopY + 38, { align: 'right' })

      doc.setDrawColor(120, 120, 120)
      doc.setLineWidth(0.7)
      doc.line(marginX, headerTopY + 66, marginX + contentWidth, headerTopY + 66)

      y = headerTopY + 78

      if (showInfoBox) {
        const infoBoxWidth = contentWidth * 0.64
        const infoBoxHeight = 76

        doc.setDrawColor(90, 90, 90)
        doc.setFillColor(250, 250, 250)
        doc.rect(marginX, y, infoBoxWidth, infoBoxHeight, 'FD')

        doc.setFont('times', 'bold')
        doc.setFontSize(10.5)
        doc.text('Due Payment Statement', marginX + 8, y + 14)

        doc.setFont('times', 'normal')
        doc.setFontSize(9)
        doc.text(`Customers With Due: ${String(summary?.unique_customers_with_due || 0)}`, marginX + 8, y + 31)
        doc.text(`Total Due Invoices: ${String(summary?.total_due_invoices || 0)}`, marginX + 8, y + 45)
        doc.text(`Total Due Amount: ${formatStatementAmount(accountBalance)}`, marginX + 8, y + 59)
        doc.text(`Generated: ${generatedAt ? formatDateTime(generatedAt) : formatDateTime(new Date())}`, marginX + 8, y + 73)

        y += infoBoxHeight + 14
      }

      drawTableHeader()
    }

    const drawTableHeader = () => {
      const headerHeight = 17

      doc.setDrawColor(110, 110, 110)
      doc.setLineWidth(0.7)
      doc.line(marginX, y, marginX + contentWidth, y)

      doc.setFont('times', 'bold')
      doc.setFontSize(10)
      doc.setTextColor(45, 45, 45)

      let x = marginX
      tableHeaders.forEach((header, index) => {
        const width = columnWidths[index]
        doc.text(header, x + width / 2, y + 12, { align: 'center' })
        x += width
      })

      doc.line(marginX, y + headerHeight, marginX + contentWidth, y + headerHeight)
      y += headerHeight + 2
    }

    const ensureSpace = (requiredHeight: number) => {
      if (y + requiredHeight > pageHeight - bottomSafeArea - 18) {
        doc.addPage()
        currentPage += 1
        y = marginY
        drawPageHeader(false)
      }
    }

    drawPageHeader(true)

    statementRows.forEach((row) => {
      const mainRowHeight = 16
      const detailTopGap = 4
      const detailLineHeight = 10
      const bottomGap = 4
      const rowBlockHeight = mainRowHeight + detailTopGap + detailLineHeight * 2 + bottomGap

      ensureSpace(rowBlockHeight)

      doc.setFont('times', 'normal')
      doc.setFontSize(9)
      doc.setTextColor(43, 43, 43)

      const values = [
        row.ref,
        row.dateLabel,
        row.dueLabel,
        formatStatementAmount(row.amount),
        formatStatementAmount(row.paid),
        formatStatementAmount(row.balance),
        formatStatementAmount(row.runningBalance),
      ]

      let x = marginX
      values.forEach((value, index) => {
        const width = columnWidths[index]
        if (index >= 3) {
          doc.text(truncateText(doc, value, width - 7), x + width - 3, y + 11, { align: 'right' })
        } else {
          doc.text(truncateText(doc, value, width - 7), x + 2, y + 11)
        }
        x += width
      })

      doc.setLineDashPattern([2, 2], 0)
      doc.setDrawColor(120, 120, 120)
      doc.line(marginX, y + mainRowHeight, marginX + contentWidth, y + mainRowHeight)
      doc.setLineDashPattern([], 0)

      const lineDetailsY = y + mainRowHeight + detailTopGap + 7
      const customerY = lineDetailsY + detailLineHeight

      doc.setFont('times', 'italic')
      doc.setFontSize(8.4)
      doc.text('Line Details', marginX + columnWidths[0] + 4, lineDetailsY)
      doc.text(`Qty ${row.stones}`, marginX + columnWidths[0] + columnWidths[1] + 4, lineDetailsY)
      doc.text(
        truncateText(doc, `Status ${row.status}`, columnWidths[3] + columnWidths[4] - 10),
        marginX + columnWidths[0] + columnWidths[1] + columnWidths[2] + 4,
        lineDetailsY
      )

      doc.setFont('times', 'normal')
      doc.text(
        truncateText(doc, row.customer, columnWidths[1] + columnWidths[2] + columnWidths[3] + columnWidths[4] - 10),
        marginX + columnWidths[0] + 4,
        customerY
      )

      doc.setDrawColor(110, 110, 110)
      doc.line(marginX, y + rowBlockHeight, marginX + contentWidth, y + rowBlockHeight)

      y += rowBlockHeight
    })

    ensureSpace(72)

    const pastDueY = y + 8
    const leftWidth = Math.floor(contentWidth * 0.63)
    const rightWidth = contentWidth - leftWidth
    const blockHeight = 56

    doc.setDrawColor(90, 90, 90)
    doc.rect(marginX, pastDueY, leftWidth, blockHeight)

    const titleHeight = 14
    const labelHeight = 18
    const valueHeight = blockHeight - titleHeight - labelHeight
    const bucketWidth = leftWidth / 5

    doc.line(marginX, pastDueY + titleHeight, marginX + leftWidth, pastDueY + titleHeight)
    doc.line(marginX, pastDueY + titleHeight + labelHeight, marginX + leftWidth, pastDueY + titleHeight + labelHeight)

    for (let i = 1; i < 5; i++) {
      const lineX = marginX + bucketWidth * i
      doc.line(lineX, pastDueY + titleHeight, lineX, pastDueY + blockHeight)
    }

    doc.setFont('times', 'bold')
    doc.setFontSize(10)
    doc.text('PAST DUE', marginX + leftWidth / 2, pastDueY + 10, { align: 'center' })

    const bucketLabels = ['Current', '1 - 30 Days', '31 - 60 Days', '61 - 90 Days', 'Over 90 Days']
    const bucketValues = [
      aging.current,
      aging.day1to30,
      aging.day31to60,
      aging.day61to90,
      aging.over90,
    ]

    doc.setFont('times', 'normal')
    doc.setFontSize(8.5)
    bucketLabels.forEach((label, index) => {
      const cellX = marginX + bucketWidth * index
      doc.text(label, cellX + bucketWidth / 2, pastDueY + titleHeight + 12, { align: 'center' })
      doc.text(formatStatementAmount(bucketValues[index]), cellX + bucketWidth / 2, pastDueY + titleHeight + labelHeight + 12, { align: 'center' })
    })

    const rightX = marginX + leftWidth
    doc.rect(rightX, pastDueY, rightWidth, blockHeight)
    const accountSplitX = rightX + Math.floor(rightWidth * 0.62)
    doc.line(accountSplitX, pastDueY, accountSplitX, pastDueY + blockHeight)

    doc.setFont('times', 'bold')
    doc.setFontSize(13)
    doc.text('Account', rightX + 10, pastDueY + 22)
    doc.text('Balance', rightX + 10, pastDueY + 40)

    doc.setFont('times', 'normal')
    doc.setFontSize(14)
    doc.text(formatStatementAmount(accountBalance), rightX + rightWidth - 8, pastDueY + 34, { align: 'right' })

    const totalPages = doc.getNumberOfPages()

    for (let page = 1; page <= totalPages; page++) {
      doc.setPage(page)
      doc.setFont('times', 'normal')
      doc.setFontSize(8)
      doc.setTextColor(70, 70, 70)
      doc.text('Generated by Silver Specialist Inc Admin', marginX, pageHeight - 12)
      doc.text(`Pg. ${page} / ${totalPages}`, pageWidth - marginX, pageHeight - 12, { align: 'right' })
    }

    doc.save(`Due_Payment_Statement_${todayDate()}.pdf`)
  }

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <TableHeader
            isButton
            excelButton={true}
            excelButtonClick={getExcelData}
            pdfButton={true}
            pdfButtonClick={getPdfData}
            title={true}
            titleTect='Due Payment Report'
          />

          <Box sx={{ px: { xs: 2.5, md: 4 }, pb: 2.5 }}>
            <Box
              sx={{
                position: 'relative',
                overflow: 'hidden',
                px: { xs: 2, md: 2.7 },
                py: { xs: 2, md: 2.3 },
                borderRadius: 2.5,
                border: '1px solid',
                borderColor: 'rgba(164, 34, 85, 0.24)',
                background: 'linear-gradient(132deg, #fff4f8 0%, #ffeaf2 42%, #fff9fc 100%)',
                boxShadow: '0 10px 24px rgba(117, 33, 70, 0.1)',
              }}
            >
              <Box
                sx={{
                  position: 'absolute',
                  top: -34,
                  right: -26,
                  width: 150,
                  height: 150,
                  borderRadius: '50%',
                  bgcolor: 'rgba(255, 255, 255, 0.42)',
                }}
              />

              <Box
                sx={{
                  position: 'relative',
                  zIndex: 1,
                  display: 'flex',
                  alignItems: { xs: 'flex-start', md: 'center' },
                  justifyContent: 'space-between',
                  flexDirection: { xs: 'column', md: 'row' },
                  gap: 1.2,
                  mb: 1.8,
                }}
              >
                <Box>
                  <Typography
                    variant='subtitle2'
                    sx={{
                      color: 'rgb(97, 27, 58)',
                      fontWeight: 700,
                      letterSpacing: 0.3,
                    }}
                  >
                    Due Payment Snapshot
                  </Typography>
                  <Typography variant='body2' sx={{ color: 'rgba(90, 44, 66, 0.86)' }}>
                    Overview of dues, invoices, and customer exposure.
                  </Typography>
                </Box>

                <Box
                  sx={{
                    px: 4,
                    pt: 1,
                    pb: 2,
                    borderRadius: 99,
                    bgcolor: 'rgba(117, 33, 70, 0.12)',
                    border: '1px solid rgba(117, 33, 70, 0.18)',
                  }}
                >
                  <Typography variant='caption' sx={{ color: 'rgb(97, 27, 58)', fontWeight: 700, letterSpacing: 0.4 }}>
                    Last Sync: {generatedAt ? formatDateTime(generatedAt) : '-'}
                  </Typography>
                </Box>
              </Box>

              <Box
                sx={{
                  position: 'relative',
                  zIndex: 1,
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    sm: 'repeat(2, minmax(0, 1fr))',
                    lg: 'repeat(4, minmax(0, 1fr))',
                  },
                  gap: 1.3,
                }}
              >
                {[
                  {
                    key: 'due-invoices',
                    label: 'Total Due Invoices',
                    value: String(summary?.total_due_invoices || 0),
                    accent: 'rgb(117, 33, 70)',
                  },
                  {
                    key: 'customers',
                    label: 'Customers With Due',
                    value: String(summary?.unique_customers_with_due || 0),
                    accent: 'rgb(95, 48, 128)',
                  },
                  {
                    key: 'due-amount',
                    label: 'Total Due Amount',
                    value: formatCurrency(summary?.total_due_amount),
                    accent: 'rgb(52, 101, 132)',
                  },
                  {
                    key: 'rows',
                    label: 'Showing Rows',
                    value: String(tableRows.length),
                    accent: 'rgb(109, 77, 38)',
                  },
                ].map(metric => (
                  <Box
                    key={metric.key}
                    sx={{
                      px: 1.6,
                      py: 1.2,
                      borderRadius: 1.8,
                      bgcolor: 'rgba(255, 255, 255, 0.72)',
                      border: `1px solid ${metric.accent.replace('rgb', 'rgba').replace(')', ', 0.18)')}`,
                      boxShadow: '0 4px 12px rgba(35, 21, 28, 0.06)',
                    }}
                  >
                    <Typography
                      variant='caption'
                      sx={{
                        color: 'text.secondary',
                        letterSpacing: 0.7,
                        textTransform: 'uppercase',
                        fontWeight: 600,
                      }}
                    >
                      {metric.label}
                    </Typography>
                    <Typography variant='h6' sx={{ mt: 0.25, color: metric.accent, fontWeight: 700, lineHeight: 1.2 }}>
                      {metric.value}
                    </Typography>
                  </Box>
                ))}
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
                responseDataPath='due_payment_data'
                noRecordsMessage='No due invoices found.'
              />
            ) : (
              <Box sx={{ py: 4, textAlign: 'center', color: 'text.secondary' }}>{loading ? 'Loading report...' : 'Preparing report...'}</Box>
            )}
          </Box>
        </Card>
      </Grid>
    </Grid>
  )
}

export default DuePaymentReport
