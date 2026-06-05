import { Grid, Card, Box, Typography } from '@mui/material'
import { useState } from 'react'
import TableHeader from 'src/customComponents/data-table/header'
import { toast } from 'react-hot-toast'
import XLSX from 'sheetjs-style'
import jsPDF from 'jspdf'
import CommonTable from 'src/customComponents/data-table/material-react-table'
import { CURRENCY_VALUE } from 'src/AppConfig'

const ExpenseReport = () => {
  const [tableData, setTableData] = useState<any[]>([])

  const handleData = (data: any) => {
    setTableData(Array.isArray(data) ? data : [])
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

  const getNumericAmount = (value: any) => {
    const amount = Number(value)

    return Number.isFinite(amount) ? amount : 0
  }

  const formatCurrency = (value: any) => {
    return `${CURRENCY_VALUE} ${getNumericAmount(value).toFixed(2)}`
  }

  const getTotalExpenseAmount = () => {
    return tableData.reduce((sum: number, item: any) => sum + getNumericAmount(item?.amount), 0)
  }

  const getExcelData = async () => {
    if (!Array.isArray(tableData) || tableData.length === 0) {
      toast.error('No data available to export')

      return
    }

    const exportData = tableData.map((item: any) => ({
      Date: formatDate(item?.date),
      'Expense Type': item?.category_name || '-',
      'Expense Amount': formatCurrency(item?.amount),
    }))

    exportData.push({
      Date: '',
      'Expense Type': 'Total Expense Report',
      'Expense Amount': formatCurrency(getTotalExpenseAmount()),
    })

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

        const isTotalRow = rowData['Expense Type'] === 'Total Expense Report'
        worksheet[cellAddress].s = {
          fill: {
            fgColor: { rgb: isTotalRow ? 'FFD6E0' : 'FFEEF2' },
          },
          font: {
            bold: isTotalRow,
            color: { rgb: '000000' },
          },
          alignment: {
            vertical: 'center',
            horizontal: C === 2 ? 'right' : 'left',
          },
        }
      }
    }

    worksheet['!cols'] = [{ wch: 20 }, { wch: 30 }, { wch: 20 }]

    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Expense Report')
    XLSX.writeFile(workbook, `Total_Expense_Report_${new Date().toISOString().split('T')[0]}.xlsx`)
    toast.success('Data exported successfully')
  }

  const getPdfData = async () => {
    if (!Array.isArray(tableData) || tableData.length === 0) {
      toast.error('No data available to export')

      return
    }

    const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' })
    const pageWidth = doc.internal.pageSize.getWidth()
    const pageHeight = doc.internal.pageSize.getHeight()
    const marginX = 32
    const marginTop = 32
    const bottomMargin = 28
    const contentWidth = pageWidth - marginX * 2
    const columnWidths = [contentWidth * 0.25, contentWidth * 0.5, contentWidth * 0.25]

    let y = marginTop
    let pageNumber = 1

    const drawPageHeader = () => {
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(16)
      doc.setTextColor(117, 33, 70)
      doc.text('Total Expense Report', marginX, marginTop)

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9)
      doc.setTextColor(84, 84, 84)
      doc.text(`Generated: ${formatDate(new Date())}`, pageWidth - marginX, marginTop, { align: 'right' })
      doc.text(`Page ${pageNumber}`, pageWidth - marginX, marginTop + 13, { align: 'right' })

      y = marginTop + 34
    }

    const ensureSpace = (requiredHeight: number) => {
      if (y + requiredHeight > pageHeight - bottomMargin) {
        doc.addPage()
        pageNumber += 1
        drawPageHeader()
        drawTableHeader()
      }
    }

    const drawTableHeader = () => {
      const headers = ['Date', 'Expense Type', 'Expense Amount']
      const headerHeight = 24

      doc.setFillColor(255, 231, 241)
      doc.rect(marginX, y, contentWidth, headerHeight, 'F')
      doc.setDrawColor(235, 176, 199)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(9)
      doc.setTextColor(117, 33, 70)

      let x = marginX
      headers.forEach((header, index) => {
        const width = columnWidths[index]
        doc.rect(x, y, width, headerHeight)
        doc.text(header, index === 2 ? x + width - 6 : x + 6, y + 15, {
          align: index === 2 ? 'right' : 'left',
        })
        x += width
      })

      y += headerHeight
    }

    drawPageHeader()

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.setTextColor(92, 27, 56)
    doc.text(`Total Expense Amount: ${formatCurrency(getTotalExpenseAmount())}`, marginX, y)
    y += 14

    drawTableHeader()

    const rows = tableData.map((item: any) => ({
      date: formatDate(item?.date),
      type: item?.category_name || '-',
      amount: formatCurrency(item?.amount),
    }))

    rows.push({
      date: '',
      type: 'Total Expense Report',
      amount: formatCurrency(getTotalExpenseAmount()),
    })

    rows.forEach((row, rowIndex) => {
      const rowHeight = 22
      ensureSpace(rowHeight)

      const isTotalRow = row.type === 'Total Expense Report'
      if (isTotalRow) {
        doc.setFillColor(255, 214, 224)
      } else if (rowIndex % 2 === 0) {
        doc.setFillColor(255, 248, 251)
      } else {
        doc.setFillColor(255, 255, 255)
      }
      doc.rect(marginX, y, contentWidth, rowHeight, 'F')

      doc.setDrawColor(235, 176, 199)
      doc.setFont('helvetica', isTotalRow ? 'bold' : 'normal')
      doc.setFontSize(9)
      doc.setTextColor(48, 48, 48)

      const values = [row.date, row.type, row.amount]
      let x = marginX
      values.forEach((value, index) => {
        const width = columnWidths[index]
        doc.rect(x, y, width, rowHeight)
        doc.text(value, index === 2 ? x + width - 6 : x + 6, y + 14, {
          align: index === 2 ? 'right' : 'left',
        })
        x += width
      })

      y += rowHeight
    })

    doc.save(`Total_Expense_Report_${new Date().toISOString().split('T')[0]}.pdf`)
  }

  const column = [
    {
      width: 180,
      value: 'date',
      headerName: 'Date',
      field: 'date',
      date: 'date',
    },
    {
      width: 260,
      value: 'category_name',
      headerName: 'Expense Type',
      field: 'category_name',
      text: 'text',
    },
    {
      width: 180,
      value: 'amount',
      headerName: 'Expense Amount',
      field: 'amount',
      price: 'price',
    },
  ]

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
            titleTect='Total Expense Report'
          />

          <Box sx={{ px: 4, pb: 2 }}>
            <Box
              sx={{
                px: 2.5,
                py: 1.8,
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1.5,
                borderRadius: 2,
                border: '1px solid',
                borderColor: 'rgba(235, 176, 199, 0.55)',
                background: 'linear-gradient(135deg, rgba(255, 231, 241, 0.85) 0%, rgba(255, 246, 250, 1) 100%)',
                boxShadow: '0 6px 16px rgba(117, 33, 70, 0.08)',
              }}
            >
              <Box>
                <Typography
                  variant='caption'
                  sx={{
                    color: 'text.secondary',
                    letterSpacing: 0.8,
                    textTransform: 'uppercase',
                    fontWeight: 600,
                  }}
                >
                  Total Expense Amount
                </Typography>
                <Typography
                  variant='h6'
                  sx={{
                    mt: 0.2,
                    color: 'rgb(117, 33, 70)',
                    fontWeight: 700,
                    lineHeight: 1.2,
                  }}
                >
                  {formatCurrency(getTotalExpenseAmount())}
                </Typography>
              </Box>

              <Typography
                variant='caption'
                sx={{
                  px: 1.3,
                  py: 0.5,
                  borderRadius: 99,
                  bgcolor: 'rgba(117, 33, 70, 0.08)',
                  color: 'rgb(117, 33, 70)',
                  fontWeight: 600,
                }}
              >
                {tableData.length} Records
              </Typography>
            </Box>
          </Box>

          <CommonTable
            onDataFetched={handleData}
            columns={column}
            endpoint={'v1/admin/expanse'}
            rowRedirection={false}
            keyEncode={false}
          />
        </Card>
      </Grid>
    </Grid>
  )
}

export default ExpenseReport
