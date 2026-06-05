import { Grid, Card, Box, Button } from '@mui/material'
import { useEffect, useState } from 'react'
import TableHeader from 'src/customComponents/data-table/header'
import { appErrors } from 'src/AppConstants'
import { toast } from 'react-hot-toast'
import { CUSTOMER_DROP_DOWN } from 'src/services/AdminServices'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import DateControlField from 'src/customComponents/data-table/DateControlledField'
import MultipleSelect from 'src/customComponents/MultipleSelect'
import XLSX from 'sheetjs-style'
import jsPDF from 'jspdf'
import CommonTable from 'src/customComponents/data-table/material-react-table'
import { CURRENCY_VALUE } from 'src/AppConfig'

const schemaFilter = yup.object().shape({
  customer: yup.mixed(),
  start_date: yup.string(),
  end_date: yup.string(),
})

const defaultValues = {
  customer: '',
  start_date: '',
  end_date: '',
}

const CreditReport = () => {
  const [filterVisible, setFilterVisible] = useState(false)
  const [animateOut, setAnimateOut] = useState(false)
  const [query, setQuery] = useState<any>('')
  const [user, setUser] = useState([])
  const [tableData, setTableData] = useState<any[]>([])

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues,
    resolver: yupResolver(schemaFilter as any),
  })

  const getAllCustomerList = async () => {
    try {
      const data = await CUSTOMER_DROP_DOWN()
      if (data.code === 200 || data.code === '200') {
        const options = data?.data?.map((item: any) => ({
          value: item.id,
          label: item.company_name,
        }))
        setUser(options)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }

    return false
  }

  const handleData = (data: any) => {
    setTableData(Array.isArray(data) ? data : [])
  }

  const formatDate = (dateValue: any) => {
    if (!dateValue) return '-'
    const date = new Date(dateValue)
    if (isNaN(date.getTime())) return '-'

    const day = String(date.getDate()).padStart(2, '0')
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const year = date.getFullYear()

    return `${day}/${month}/${year}`
  }

  const getInvoiceDate = (creditNote: any) => {
    return creditNote?.original_invoice?.invoice_created_at || creditNote?.original_invoice?.created_at || ''
  }

  const formatCurrency = (value: any) => {
    const numericValue = Number(value)
    if (!Number.isFinite(numericValue)) return `${CURRENCY_VALUE} 0.00`

    return `${CURRENCY_VALUE} ${numericValue.toFixed(2)}`
  }

  const getExcelData = async () => {
    if (!Array.isArray(tableData) || tableData.length === 0) {
      toast.error('No data available to export')

      return
    }

    const exportData = tableData.map((item: any, index: number) => ({
      'Serial number': index + 1,
      'Client name': item?.customer?.company_name || '-',
      'Invoice reference number': item?.original_invoice?.invoice_number || '-',
      'Invoice date': formatDate(getInvoiceDate(item)),
      'Credit note create date': formatDate(item?.created_at),
      Amount: formatCurrency(item?.credited_amount),
    }))

    const worksheet = XLSX.utils.json_to_sheet(exportData)
    const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1')

    for (let C = range.s.c; C <= range.e.c; ++C) {
      const headerAddress = XLSX.utils.encode_cell({ r: 0, c: C })
      if (worksheet[headerAddress]) {
        worksheet[headerAddress].s = {
          fill: {
            fgColor: { rgb: 'FFB6C1' },
          },
          font: {
            bold: true,
            color: { rgb: '000000' },
          },
          alignment: {
            vertical: 'center',
            horizontal: 'center',
          },
        }
      }
    }

    for (let R = range.s.r + 1; R <= range.e.r; ++R) {
      const rowData = exportData[R - 1]
      for (let C = range.s.c; C <= range.e.c; ++C) {
        const cellAddress = XLSX.utils.encode_cell({ r: R, c: C })
        if (!worksheet[cellAddress]) continue

        worksheet[cellAddress].s = {
          fill: {
            fgColor: { rgb: 'FFEEF2' },
          },
          font: {
            bold: false,
            color: { rgb: '000000' },
          },
          alignment: {
            vertical: 'center',
            horizontal: rowData['Serial number'] && C === 5 ? 'right' : 'left',
          },
        }
      }
    }

    worksheet['!cols'] = [
      { wch: 14 },
      { wch: 28 },
      { wch: 24 },
      { wch: 20 },
      { wch: 24 },
      { wch: 16 },
    ]

    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Total Credit Report')
    XLSX.writeFile(workbook, `Total_Credit_Report_${new Date().toISOString().split('T')[0]}.xlsx`)
    toast.success('Data exported successfully')
  }

  const getPdfData = async () => {
    if (!Array.isArray(tableData) || tableData.length === 0) {
      toast.error('No data available to export')

      return
    }

    const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' })
    const pageWidth = doc.internal.pageSize.getWidth()
    const pageHeight = doc.internal.pageSize.getHeight()
    const marginX = 24
    const marginTop = 30
    const bottomMargin = 24
    const contentWidth = pageWidth - marginX * 2
    const headers = [
      'Serial number',
      'Client name',
      'Invoice reference number',
      'Invoice date',
      'Credit note create date',
      'Amount',
    ]
    const ratios = [0.9, 2.0, 1.9, 1.4, 1.8, 1.0]
    const ratioSum = ratios.reduce((sum, ratio) => sum + ratio, 0)

    let consumedWidth = 0
    const columnWidths = ratios.map((ratio, index) => {
      if (index === ratios.length - 1) return contentWidth - consumedWidth
      const width = Math.floor((contentWidth * ratio) / ratioSum)
      consumedWidth += width

      return width
    })

    let pageNumber = 1
    let y = marginTop + 34

    const drawPageHeader = (currentPage: number) => {
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(16)
      doc.setTextColor(117, 33, 70)
      doc.text('Total Credit Report', marginX, marginTop)

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9)
      doc.setTextColor(84, 84, 84)
      doc.text(`Generated: ${formatDate(new Date())}`, pageWidth - marginX, marginTop, { align: 'right' })
      doc.text(`Page ${currentPage}`, pageWidth - marginX, marginTop + 13, { align: 'right' })
    }

    const ensureSpace = (requiredHeight: number) => {
      if (y + requiredHeight > pageHeight - bottomMargin) {
        doc.addPage()
        pageNumber += 1
        drawPageHeader(pageNumber)
        y = marginTop + 34
        drawTableHeader()
      }
    }

    const drawTableHeader = () => {
      const headerHeight = 24
      ensureSpace(headerHeight + 2)

      doc.setFillColor(255, 231, 241)
      doc.rect(marginX, y, contentWidth, headerHeight, 'F')
      doc.setDrawColor(235, 176, 199)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(8.8)
      doc.setTextColor(117, 33, 70)

      let x = marginX
      headers.forEach((header, index) => {
        const width = columnWidths[index]
        doc.rect(x, y, width, headerHeight)
        doc.text(header, index === headers.length - 1 ? x + width - 4 : x + 4, y + 15, {
          align: index === headers.length - 1 ? 'right' : 'left',
        })
        x += width
      })

      y += headerHeight
    }

    drawPageHeader(pageNumber)
    drawTableHeader()

    tableData.forEach((item: any, index: number) => {
      const rowHeight = 22
      ensureSpace(rowHeight)

      if (index % 2 === 0) {
        doc.setFillColor(255, 248, 251)
        doc.rect(marginX, y, contentWidth, rowHeight, 'F')
      }

      const row = [
        String(index + 1),
        item?.customer?.company_name || '-',
        item?.original_invoice?.invoice_number || '-',
        formatDate(getInvoiceDate(item)),
        formatDate(item?.created_at),
        formatCurrency(item?.credited_amount),
      ]

      doc.setDrawColor(235, 176, 199)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8.5)
      doc.setTextColor(48, 48, 48)

      let x = marginX
      row.forEach((cellValue, cellIndex) => {
        const width = columnWidths[cellIndex]
        doc.rect(x, y, width, rowHeight)
        doc.text(String(cellValue), cellIndex === row.length - 1 ? x + width - 4 : x + 4, y + 14, {
          align: cellIndex === row.length - 1 ? 'right' : 'left',
        })
        x += width
      })

      y += rowHeight
    })

    doc.save(`Total_Credit_Report_${new Date().toISOString().split('T')[0]}.pdf`)
  }

  useEffect(() => {
    getAllCustomerList()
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

  const onSubmitFilter = (data: any) => {
    const queryObject: any = {}

    if (data.customer) queryObject.customer_id = data.customer
    if (data.start_date) queryObject.start_date = data.start_date
    if (data.end_date) queryObject.end_date = data.end_date

    const queryString = Object.entries(queryObject)
      .map(([key, value]) => `${key}=${value}`)
      .join('&')

    setQuery(queryString)
  }

  const handleCancel = () => {
    setAnimateOut(true)
    setTimeout(() => setFilterVisible(false), 500)
  }

  const handleReset = () => {
    reset()
    setQuery('')
  }

  const column = [
    {
      width: 120,
      headerName: 'Serial number',
      field: 'sr_no',
      sr_no: 'sr_no',
      enableColumnFilter: false,
    },
    {
      width: 220,
      value: 'customer',
      value1: 'company_name',
      headerName: 'Client name',
      field: 'customer',
      objectText: 'objectText',
    },
    {
      width: 220,
      value: 'original_invoice',
      value1: 'invoice_number',
      headerName: 'Invoice reference number',
      field: 'original_invoice',
      objectText: 'objectText',
    },
    {
      width: 180,
      value: 'original_invoice',
      value1: 'invoice_created_at',
      value2: 'created_at',
      headerName: 'Invoice date',
      field: 'invoice_date',
      objectDate: 'objectDate',
      enableSorting: false,
    },
    {
      width: 210,
      value: 'created_at',
      headerName: 'Credit note create date',
      field: 'created_at',
      dateAndTime: 'dateAndTime',
    },
    {
      width: 160,
      value: 'credited_amount',
      headerName: 'Amount',
      field: 'credited_amount',
      price: 'price',
    },
  ]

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
            titleTect='Total Credit Report'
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
                    <MultipleSelect label='Client Name' fieldName='customer' control={control} errors={errors} options={user} />
                  </Grid>
                  <Grid item xs={12} sm={6} md={4}>
                    <DateControlField label='Date From' fieldName='start_date' control={control} errors={errors} />
                  </Grid>
                  <Grid item xs={12} sm={6} md={4}>
                    <DateControlField label='Date To' fieldName='end_date' control={control} errors={errors} />
                  </Grid>
                  <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
                    <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'flex-end', width: '100%' }}>
                      <Button onClick={handleCancel} variant='outlined' color='secondary'>
                        Cancel
                      </Button>
                      <Button onClick={handleReset} variant='outlined' color='secondary'>
                        Reset
                      </Button>
                      <Button type='submit' variant='contained'>
                        Submit
                      </Button>
                    </Box>
                  </Grid>
                </Grid>
              </form>
            </Box>
          )}

          <CommonTable
            onDataFetched={handleData}
            columns={column}
            endpoint={'v1/admin/credit-notes'}
            rowRedirection={false}
            keyEncode={false}
            query={query}
            noRecordsMessage='No credit notes found.'
          />
        </Card>
      </Grid>
    </Grid>
  )
}

export default CreditReport
