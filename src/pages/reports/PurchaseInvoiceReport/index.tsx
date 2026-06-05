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
import SelectControlField from 'src/customComponents/SelectControlledField'
import XLSX from 'sheetjs-style'
import jsPDF from 'jspdf'
import MultipleSelect from 'src/customComponents/MultipleSelect'
import CommonTable from 'src/customComponents/data-table/material-react-table'
import { CURRENCY_VALUE } from 'src/AppConfig'

const schemaFilter = yup.object().shape({
    status: yup.string(),
    customer: yup.mixed(),
    start_date: yup.string(),
    end_date: yup.string(),
})

const defaultValues = {
    status: '',
    customer: '',
    start_date: '',
    end_date: '',
}

const statusOptions = [
    { value: 'open', label: 'Open' },
    { value: 'close', label: 'Close' },
    { value: 'closed', label: 'Closed' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' },
]

const PurchaseInvoiceReport = () => {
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

    const getInvoiceStatusColor = (status: string) => {
        switch (status) {
            case 'open':
                return 'success'
            case 'close':
            case 'closed':
                return 'error'
            case 'completed':
                return 'info'
            case 'cancelled':
                return 'warning'
            default:
                return 'primary'
        }
    }

    const formatStatusLabel = (status: string) => {
        return status?.replace(/_/g, ' ').toUpperCase()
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

    const formatCurrency = (value: any) => {
        const numericValue = Number(value)
        if (!Number.isFinite(numericValue)) return '-'

        return `${CURRENCY_VALUE} ${numericValue.toFixed(2)}`
    }

    const getPurchaseInvoiceTotalDays = (invoice: any) => {
        const { status, purchase_date, due_date, close_at } = invoice || {}
        if (['completed', 'cancelled'].includes(status)) return '-'
        if (!purchase_date || !due_date) return '-'

        const purchaseDate = new Date(purchase_date)
        const dueDate = new Date(due_date)
        if (isNaN(purchaseDate.getTime()) || isNaN(dueDate.getTime())) return '-'

        let endDate = new Date()
        if (status === 'close' || status === 'closed') {
            if (!close_at) return '-'
            endDate = new Date(close_at)
        }

        if (isNaN(endDate.getTime())) return '-'

        const diffMs = endDate.getTime() - purchaseDate.getTime()
        const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
        const reportOffsetMs = dueDate.getTime() - purchaseDate.getTime()
        const reportOffsetDays = Math.floor(reportOffsetMs / (1000 * 60 * 60 * 24))
        const resultDays = totalDays - reportOffsetDays

        return `${resultDays} day${Math.abs(resultDays) !== 1 ? 's' : ''}`
    }

    const handleData = (data: any) => {
        setTableData(Array.isArray(data) ? data : [])
    }

    const getExcelData = async () => {
        if (!Array.isArray(tableData) || tableData.length === 0) {
            toast.error('No data available to export')

            return
        }

        const exportData: any[] = []

        tableData.forEach((invoice: any, index: number) => {
            exportData.push({
                'SR NO': index + 1,
                Supplier: invoice?.supplier?.company_name || '-',
                'Invoice ID': invoice?.invoice_number || '-',
                'Memo IN ID': invoice?.reference_number || '-',
                Quantity: invoice?.total_diamond_count || '0',
                Weight: invoice?.total_weight || '0',
                'Total Value': invoice?.total_invoice_value || '0',
                'Create Date': formatDate(invoice?.created_at),
                'Invoice In Date': formatDate(invoice?.purchase_date),
                'Report Date': formatDate(invoice?.due_date),
                'Total Days': getPurchaseInvoiceTotalDays(invoice),
                Status: formatStatusLabel(invoice?.status || ''),
                'Paid Amount': invoice?.total_paid_amount || '0',
                'Remaining Amount': invoice?.remaining_amount || '0',
                Notes: invoice?.notes || '-',
            })

            if (Array.isArray(invoice?.invoice_items) && invoice.invoice_items.length > 0) {
                exportData.push({
                    'SR NO': '',
                    Supplier: 'Item Type',
                    'Invoice ID': 'Stock ID',
                    'Memo IN ID': 'Shape',
                    Quantity: 'Item Qty',
                    Weight: 'Item Weight',
                    'Total Value': 'Item Total Cost',
                    'Create Date': 'Cost / Carat',
                    'Invoice In Date': 'Item Status',
                    'Report Date': 'Returned Qty',
                    'Total Days': 'Returned Wt',
                    Status: 'Supplier Stock ID',
                    'Paid Amount': 'Description',
                    'Remaining Amount': '',
                    Notes: '',
                })

                invoice.invoice_items.forEach((item: any) => {
                    const isDiamond = item?.stock_type === 'diamond'
                    const stockInfo = isDiamond ? item?.diamond : item?.packet_diamond

                    exportData.push({
                        'SR NO': '',
                        Supplier: item?.stock_type?.toUpperCase() || '-',
                        'Invoice ID': isDiamond ? stockInfo?.stock_id || '-' : stockInfo?.packet_id || '-',
                        'Memo IN ID': stockInfo?.shape_master?.name || '-',
                        Quantity: item?.quantity || '-',
                        Weight: item?.weight ?? stockInfo?.weight ?? '-',
                        'Total Value': item?.total_cost ?? '-',
                        'Create Date': item?.cost_per_carat ?? '-',
                        'Invoice In Date': formatStatusLabel(item?.item_status || ''),
                        'Report Date': item?.returned_quantity || '0',
                        'Total Days': item?.returned_weight || '0',
                        Status: stockInfo?.supplier_stock_id || '-',
                        'Paid Amount': item?.description || '-',
                        'Remaining Amount': '',
                        Notes: '',
                    })
                })
            }

            if (Array.isArray(invoice?.payments) && invoice.payments.length > 0) {
                exportData.push({
                    'SR NO': '',
                    Supplier: 'Payment ID',
                    'Invoice ID': 'Payment Amount',
                    'Memo IN ID': 'Payment Date',
                    Quantity: 'Method',
                    Weight: 'Payment Status',
                    'Total Value': '',
                    'Create Date': '',
                    'Invoice In Date': '',
                    'Report Date': '',
                    'Total Days': '',
                    Status: '',
                    'Paid Amount': '',
                    'Remaining Amount': '',
                    Notes: '',
                })

                invoice.payments.forEach((payment: any) => {
                    exportData.push({
                        'SR NO': '',
                        Supplier: payment?.id || '-',
                        'Invoice ID': payment?.payment_amount || '-',
                        'Memo IN ID': formatDate(payment?.payment_date),
                        Quantity: payment?.payment_method || '-',
                        Weight: formatStatusLabel(payment?.payment_status || ''),
                        'Total Value': '',
                        'Create Date': '',
                        'Invoice In Date': '',
                        'Report Date': '',
                        'Total Days': '',
                        Status: '',
                        'Paid Amount': '',
                        'Remaining Amount': '',
                        Notes: '',
                    })
                })
            }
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

                if (rowData['SR NO'] && typeof rowData['SR NO'] === 'number') {
                    worksheet[cellAddress].s = {
                        fill: {
                            fgColor: { rgb: 'FFD6E0' },
                        },
                        font: {
                            bold: true,
                            color: { rgb: '000000' },
                        },
                        alignment: {
                            vertical: 'center',
                            horizontal: 'left',
                        },
                    }
                } else if (rowData['Supplier'] === 'Item Type' || rowData['Supplier'] === 'Payment ID') {
                    worksheet[cellAddress].s = {
                        fill: {
                            fgColor: { rgb: 'FFEEF2' },
                        },
                        font: {
                            bold: true,
                            color: { rgb: '000000' },
                        },
                        alignment: {
                            vertical: 'center',
                            horizontal: 'left',
                        },
                    }
                } else if (rowData['SR NO'] === '' && rowData['Supplier'] !== 'Item Type' && rowData['Supplier'] !== 'Payment ID') {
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
                            horizontal: 'left',
                        },
                    }
                }
            }
        }

        worksheet['!cols'] = [
            { wch: 8 },
            { wch: 28 },
            { wch: 24 },
            { wch: 18 },
            { wch: 12 },
            { wch: 12 },
            { wch: 15 },
            { wch: 13 },
            { wch: 13 },
            { wch: 13 },
            { wch: 12 },
            { wch: 18 },
            { wch: 22 },
            { wch: 16 },
            { wch: 35 },
        ]

        const workbook = XLSX.utils.book_new()
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Purchase Invoice Report')
        XLSX.writeFile(workbook, `Purchase_Invoice_Report_${new Date().toISOString().split('T')[0]}.xlsx`)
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
        const lineHeight = 11

        const toText = (value: any) => {
            if (value === null || value === undefined || value === '') return '-'

            return String(value)
        }

        const toCurrency = (value: any) => {
            if (value === null || value === undefined || value === '') return '-'
            const numericValue = Number(value)

            return Number.isFinite(numericValue) ? `${CURRENCY_VALUE} ${numericValue.toFixed(2)}` : toText(value)
        }

        let pageNumber = 1
        let y = marginTop + 34

        const drawPageHeader = (currentPage: number) => {
            doc.setFont('helvetica', 'bold')
            doc.setFontSize(16)
            doc.setTextColor(117, 33, 70)
            doc.text('Purchase Invoice Report', marginX, marginTop)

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
            }
        }

        drawPageHeader(pageNumber)

        tableData.forEach((invoice: any, index: number) => {
            const notesLines = doc.splitTextToSize(toText(invoice?.notes), contentWidth - 82)
            const safeNotesLines = notesLines.length > 0 ? notesLines : ['-']
            const summaryHeight = 94 + safeNotesLines.length * lineHeight

            ensureSpace(summaryHeight + 12)

            doc.setDrawColor(235, 176, 199)
            doc.setFillColor(255, 246, 250)
            doc.roundedRect(marginX, y, contentWidth, summaryHeight, 6, 6, 'FD')

            doc.setFillColor(255, 231, 241)
            doc.roundedRect(marginX, y, contentWidth, 24, 6, 6, 'F')

            doc.setFont('helvetica', 'bold')
            doc.setFontSize(11)
            doc.setTextColor(92, 27, 56)
            doc.text(`Purchase Invoice #${toText(invoice?.invoice_number)}`, marginX + 10, y + 16)

            doc.setFont('helvetica', 'normal')
            doc.setFontSize(9)
            doc.setTextColor(84, 84, 84)
            doc.text(`Record ${index + 1} of ${tableData.length}`, marginX + contentWidth - 10, y + 16, { align: 'right' })

            const leftX = marginX + 10
            const rightX = marginX + contentWidth / 2 + 10
            const infoY = y + 40

            doc.setFont('helvetica', 'bold')
            doc.setFontSize(9.5)
            doc.setTextColor(92, 27, 56)
            doc.text('Supplier:', leftX, infoY)
            doc.text('Status:', leftX, infoY + 16)
            doc.text('Totals:', leftX, infoY + 32)
            doc.text('Invoice In:', rightX, infoY)
            doc.text('Report:', rightX, infoY + 16)
            doc.text('Notes:', leftX, infoY + 48)

            doc.setFont('helvetica', 'normal')
            doc.setFontSize(9.5)
            doc.setTextColor(48, 48, 48)
            doc.text(toText(invoice?.supplier?.company_name), leftX + 45, infoY)
            doc.text(`${formatStatusLabel(invoice?.status || '')} | ${getPurchaseInvoiceTotalDays(invoice)}`, leftX + 45, infoY + 16)
            doc.text(
                `Qty ${toText(invoice?.total_diamond_count)} | Wt ${toText(invoice?.total_weight)} | Total ${toCurrency(invoice?.total_invoice_value)}`,
                leftX + 36,
                infoY + 32
            )
            doc.text(formatDate(invoice?.purchase_date), rightX + 48, infoY)
            doc.text(formatDate(invoice?.due_date), rightX + 30, infoY + 16)
            doc.text(safeNotesLines, leftX + 36, infoY + 48)

            y += summaryHeight + 8

            const items = Array.isArray(invoice?.invoice_items) ? invoice.invoice_items : []
            if (items.length === 0) {
                ensureSpace(22)
                doc.setFont('helvetica', 'italic')
                doc.setFontSize(9)
                doc.setTextColor(120, 120, 120)
                doc.text('No line items available for this purchase invoice.', marginX + 10, y + 14)
                y += 22
            } else {
                const columnTemplate = [
                    { key: 'stock_type', label: 'Type', ratio: 0.8 },
                    { key: 'stock_id', label: 'Stock ID', ratio: 1.3 },
                    { key: 'shape', label: 'Shape', ratio: 1.0 },
                    { key: 'quantity', label: 'Qty', ratio: 0.7 },
                    { key: 'weight', label: 'Weight', ratio: 0.8 },
                    { key: 'cost_per_carat', label: 'Cost/Carat', ratio: 1.0 },
                    { key: 'total_cost', label: 'Total Cost', ratio: 1.0 },
                    { key: 'item_status', label: 'Item Status', ratio: 1.2 },
                ]

                const ratioSum = columnTemplate.reduce((sum, column) => sum + column.ratio, 0)
                let consumedWidth = 0
                const columns = columnTemplate.map((column, columnIndex) => {
                    if (columnIndex === columnTemplate.length - 1) {
                        return {
                            ...column,
                            width: contentWidth - consumedWidth,
                        }
                    }

                    const width = Math.floor((contentWidth * column.ratio) / ratioSum)
                    consumedWidth += width

                    return {
                        ...column,
                        width,
                    }
                })

                const headerHeight = 22
                const drawItemsHeader = () => {
                    ensureSpace(headerHeight + 2)
                    doc.setFillColor(255, 231, 241)
                    doc.rect(marginX, y, contentWidth, headerHeight, 'F')
                    doc.setDrawColor(235, 176, 199)
                    doc.setFont('helvetica', 'bold')
                    doc.setFontSize(9)
                    doc.setTextColor(117, 33, 70)

                    let x = marginX
                    columns.forEach((column) => {
                        doc.rect(x, y, column.width, headerHeight)
                        doc.text(column.label, x + 4, y + 14)
                        x += column.width
                    })

                    y += headerHeight
                }

                drawItemsHeader()

                items.forEach((item: any, itemIndex: number) => {
                    const isDiamond = item?.stock_type === 'diamond'
                    const stockInfo = isDiamond ? item?.diamond : item?.packet_diamond

                    const rowData: any = {
                        stock_type: toText(item?.stock_type).toUpperCase(),
                        stock_id: isDiamond ? toText(stockInfo?.stock_id) : toText(stockInfo?.packet_id),
                        shape: toText(stockInfo?.shape_master?.name),
                        quantity: toText(item?.quantity),
                        weight: toText(item?.weight ?? stockInfo?.weight),
                        cost_per_carat: toCurrency(item?.cost_per_carat),
                        total_cost: toCurrency(item?.total_cost),
                        item_status: formatStatusLabel(item?.item_status || ''),
                    }

                    const wrappedCells = columns.map((column) => {
                        return doc.splitTextToSize(String(rowData[column.key] ?? '-'), column.width - 8)
                    })

                    const maxLines = Math.max(...wrappedCells.map((lines: any) => lines.length), 1)
                    const rowHeight = Math.max(20, maxLines * lineHeight + 6)

                    if (y + rowHeight > pageHeight - bottomMargin) {
                        doc.addPage()
                        pageNumber += 1
                        drawPageHeader(pageNumber)
                        y = marginTop + 34
                        drawItemsHeader()
                    }

                    if (itemIndex % 2 === 0) {
                        doc.setFillColor(255, 248, 251)
                        doc.rect(marginX, y, contentWidth, rowHeight, 'F')
                    }

                    doc.setDrawColor(235, 176, 199)
                    doc.setFont('helvetica', 'normal')
                    doc.setFontSize(8.7)
                    doc.setTextColor(48, 48, 48)

                    let x = marginX
                    wrappedCells.forEach((lines: any, cellIndex: number) => {
                        const column = columns[cellIndex]
                        doc.rect(x, y, column.width, rowHeight)
                        doc.text(lines, x + 4, y + 13)
                        x += column.width
                    })

                    y += rowHeight
                })

                y += 10
            }

            const payments = Array.isArray(invoice?.payments) ? invoice.payments : []
            if (payments.length > 0) {
                const paymentColumns = [
                    { key: 'payment_id', label: 'Payment ID', ratio: 1.0 },
                    { key: 'amount', label: 'Amount', ratio: 1.2 },
                    { key: 'payment_date', label: 'Payment Date', ratio: 1.4 },
                    { key: 'method', label: 'Method', ratio: 1.2 },
                    { key: 'payment_status', label: 'Status', ratio: 1.2 },
                ]

                const ratioSum = paymentColumns.reduce((sum, column) => sum + column.ratio, 0)
                let consumedWidth = 0
                const columns = paymentColumns.map((column, columnIndex) => {
                    if (columnIndex === paymentColumns.length - 1) {
                        return {
                            ...column,
                            width: contentWidth - consumedWidth,
                        }
                    }

                    const width = Math.floor((contentWidth * column.ratio) / ratioSum)
                    consumedWidth += width

                    return {
                        ...column,
                        width,
                    }
                })

                const headerHeight = 22
                ensureSpace(34)
                doc.setFont('helvetica', 'bold')
                doc.setFontSize(10)
                doc.setTextColor(117, 33, 70)
                doc.text('Payment Details', marginX, y + 10)
                y += 16

                const drawPaymentHeader = () => {
                    ensureSpace(headerHeight + 2)
                    doc.setFillColor(255, 231, 241)
                    doc.rect(marginX, y, contentWidth, headerHeight, 'F')
                    doc.setDrawColor(235, 176, 199)
                    doc.setFont('helvetica', 'bold')
                    doc.setFontSize(9)
                    doc.setTextColor(117, 33, 70)

                    let x = marginX
                    columns.forEach((column) => {
                        doc.rect(x, y, column.width, headerHeight)
                        doc.text(column.label, x + 4, y + 14)
                        x += column.width
                    })

                    y += headerHeight
                }

                drawPaymentHeader()

                payments.forEach((payment: any, paymentIndex: number) => {
                    const rowData: any = {
                        payment_id: toText(payment?.id),
                        amount: toCurrency(payment?.payment_amount),
                        payment_date: formatDate(payment?.payment_date),
                        method: toText(payment?.payment_method),
                        payment_status: formatStatusLabel(payment?.payment_status || ''),
                    }

                    const wrappedCells = columns.map((column) => {
                        return doc.splitTextToSize(String(rowData[column.key] ?? '-'), column.width - 8)
                    })

                    const maxLines = Math.max(...wrappedCells.map((lines: any) => lines.length), 1)
                    const rowHeight = Math.max(20, maxLines * lineHeight + 6)

                    if (y + rowHeight > pageHeight - bottomMargin) {
                        doc.addPage()
                        pageNumber += 1
                        drawPageHeader(pageNumber)
                        y = marginTop + 34
                        drawPaymentHeader()
                    }

                    if (paymentIndex % 2 === 0) {
                        doc.setFillColor(255, 248, 251)
                        doc.rect(marginX, y, contentWidth, rowHeight, 'F')
                    }

                    doc.setDrawColor(235, 176, 199)
                    doc.setFont('helvetica', 'normal')
                    doc.setFontSize(8.7)
                    doc.setTextColor(48, 48, 48)

                    let x = marginX
                    wrappedCells.forEach((lines: any, cellIndex: number) => {
                        const column = columns[cellIndex]
                        doc.rect(x, y, column.width, rowHeight)
                        doc.text(lines, x + 4, y + 13)
                        x += column.width
                    })

                    y += rowHeight
                })

                y += 12
            } else {
                y += 12
            }
        })

        doc.save(`Purchase_Invoice_Report_${new Date().toISOString().split('T')[0]}.pdf`)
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

        if (data.customer) queryObject.supplier_id = data.customer
        if (data.status) queryObject.status = data.status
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
            headerName: 'SR NO',
            field: 'sr_no',
            sr_no: 'sr_no',
        },
        {
            width: 210,
            value: 'supplier',
            value1: 'company_name',
            headerName: 'Customer Name',
            field: 'supplier',
            objectText: 'objectText',
        },
        {
            width: 240,
            value: 'invoice_number',
            headerName: 'Invoice ID',
            field: 'invoice_number',
            text: 'text',
        },
        {
            width: 180,
            value: 'reference_number',
            headerName: 'Memo IN ID',
            field: 'reference_number',
            text: 'text',
        },
        {
            width: 100,
            value: 'total_diamond_count',
            headerName: 'Qty',
            field: 'total_diamond_count',
            text: 'text',
        },
        {
            width: 140,
            value: 'total_weight',
            headerName: 'Weight',
            field: 'total_weight',
            weight: 'weight',
        },
        {
            width: 150,
            value: 'total_invoice_value',
            headerName: 'Total Value',
            field: 'total_invoice_value',
            price: 'price',
        },
        {
            width: 180,
            value: 'created_at',
            headerName: 'Create Date',
            field: 'created_at',
            dateAndTime: 'dateAndTime',
        },
        {
            width: 180,
            value: 'purchase_date',
            headerName: 'Invoice In Date',
            field: 'purchase_date',
            dateAndTime: 'dateAndTime',
        },
        {
            width: 180,
            value: 'due_date',
            headerName: 'Report Date',
            field: 'due_date',
            dateAndTime: 'dateAndTime',
        },
        {
            width: 130,
            value: 'totalDays',
            value1: 'status',
            headerName: 'Total Days',
            field: 'totalDays',
            PurchaseInvoicetotalDays: 'PurchaseInvoicetotalDays',
            enableSorting: false,
            enableColumnFilter: false,
        },
        {
            width: 140,
            value: 'status',
            headerName: 'Status',
            field: 'status',
            customChip: 'customChip',
            getChipColor: getInvoiceStatusColor,
            formatLabel: formatStatusLabel,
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
                        titleTect='Purchase Invoice Report'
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
                                        <MultipleSelect label='Customer Name' fieldName='customer' control={control} errors={errors} options={user} />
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
                        endpoint={'v1/admin/purchase-invoice'}
                        rowRedirection={true}
                        rowRedirectionKey={'id'}
                        rowRedirectionPath={'/purchase-invoice-detail'}
                        keyEncode={false}
                        query={query}
                    />
                </Card>
            </Grid>
        </Grid>
    )
}

export default PurchaseInvoiceReport
