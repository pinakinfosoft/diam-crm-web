// ** MUI Imports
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
import XLSX from 'sheetjs-style'
import jsPDF from 'jspdf'
import MultipleSelect from 'src/customComponents/MultipleSelect'
import CommonTable from 'src/customComponents/data-table/material-react-table'

const schemaFilter = yup.object().shape({
    shape: yup.mixed(),
    color: yup.mixed(),
    company: yup.string(),
    customer: yup.mixed(),
    min_weight: yup.string(),
    max_weight: yup.string(),
    clarity: yup.mixed(),
    colorIntensity: yup.mixed(),
    start_date: yup.string(),
    end_date: yup.string(),
});

const defaultValues = {
    shape: '',
    color: '',
    company: '',
    customer: '',
    min_weight: '',
    max_weight: '',
    clarity: '',
    colorIntensity: '',
    start_date: '',
    end_date: ''
};

const InvoiceList = () => {

    // ----- State ----- //

    const [searchFilter, setSearchFilter] = useState()
    const [filterVisible, setFilterVisible] = useState(false);
    const [animateOut, setAnimateOut] = useState(false);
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
    });

    const getAllCustomerList = async () => {
        try {
            const data = await CUSTOMER_DROP_DOWN()
            if (data.code === 200 || data.code === '200') {
                const options = data?.data?.map((item: any) => ({
                    value: item.id,
                    label: item.company_name,
                }));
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
        setTableData(data)
    }

    const formatDateDDMMYYYY = (dateValue: any) => {
        if (!dateValue) return '-'
        const date = new Date(dateValue)
        if (isNaN(date.getTime())) return '-'

        const day = String(date.getDate()).padStart(2, '0')
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const year = date.getFullYear()

        return `${day}/${month}/${year}`
    }

    const getInvoiceTotalDays = (invoice: any) => {
        const { status, invoice_created_at, created_at, report_date, close_at } = invoice || {}
        if (['completed', 'cancelled'].includes(status)) return '-'

        const invoiceCreatedAt = invoice_created_at || created_at
        if (!invoiceCreatedAt || !report_date) return '-'

        const startDate = new Date(invoiceCreatedAt)
        const reportDate = new Date(report_date)
        if (isNaN(startDate.getTime()) || isNaN(reportDate.getTime())) return '-'

        let endDate = new Date()
        if (status === 'close' || status === 'closed') {
            if (!close_at) return '-'
            endDate = new Date(close_at)
        }
        if (isNaN(endDate.getTime())) return '-'

        const diffMs = endDate.getTime() - startDate.getTime()
        const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
        const reportOffsetMs = reportDate.getTime() - startDate.getTime()
        const reportOffsetDays = Math.floor(reportOffsetMs / (1000 * 60 * 60 * 24))
        const resultDays = totalDays - reportOffsetDays

        return `${resultDays} day${Math.abs(resultDays) !== 1 ? 's' : ''}`
    }

    const getExcelData = async () => {
        if (!Array.isArray(tableData) || tableData.length === 0) {
            toast?.error('No data available to export')

            return
        }

        const exportData: any[] = []

        tableData.forEach((invoice: any, index: number) => {
            exportData.push({
                'SR NO': index + 1,
                'Company Name': invoice?.customer_name || '-',
                'Reference Memo ID': invoice?.reference_number || '-',
                'Quantity': invoice?.total_diamond_count || '0',
                'Weight': invoice?.total_weight || '0',
                'Total Value': invoice?.total_price || '0',
                'Invoice Date': formatDateDDMMYYYY(invoice?.created_at),
                'Report Date': formatDateDDMMYYYY(invoice?.report_date),
                'Total Days': getInvoiceTotalDays(invoice),
                'Status': invoice?.status?.toUpperCase() || '-',
                'Invoice Number': invoice?.invoice_number || '-',
                'Contact': invoice?.contact || invoice?.phone_number || '-',
                'Total Item Price': invoice?.total_item_price || '0',
                'Discount': invoice?.discount || '0',
                'Shipping Charge': invoice?.shipping_charge || '0',
                'Total Tax': invoice?.total_tax_price || '0',
                'Payment Status': invoice?.payment_status?.toUpperCase() || '-',
                'Remarks': invoice?.remarks || '-',
            })

            if (Array.isArray(invoice?.invoice_details) && invoice.invoice_details.length > 0) {
                exportData.push({
                    'SR NO': '',
                    'Company Name': 'Stock Type',
                    'Reference Memo ID': 'Color',
                    'Quantity': 'Item Quantity',
                    'Weight': 'Item Weight',
                    'Total Value': 'Stock Price',
                    'Invoice Date': 'Clarity',
                    'Report Date': '',
                    'Total Days': '',
                    'Status': 'Item Status',
                    'Invoice Number': 'Shape',
                    'Contact': 'Stock ID',
                    'Total Item Price': 'Invoice Type',
                    'Discount': '',
                    'Shipping Charge': '',
                    'Total Tax': '',
                    'Payment Status': '',
                    'Remarks': '',
                })

                invoice.invoice_details.forEach((item: any) => {
                    exportData.push({
                        'SR NO': '',
                        'Company Name': item?.stock_type?.toUpperCase() || '-',
                        'Reference Memo ID': item?.color || '-',
                        'Quantity': item?.quantity || '-',
                        'Weight': item?.weight || '-',
                        'Total Value': item?.stock_price || '-',
                        'Invoice Date': item?.clarity || '-',
                        'Report Date': '',
                        'Total Days': '',
                        'Status': item?.status || '-',
                        'Invoice Number': item?.shape || '-',
                        'Contact': item?.stock_id || '-',
                        'Total Item Price': item?.invoice_type || '-',
                        'Discount': '',
                        'Shipping Charge': '',
                        'Total Tax': '',
                        'Payment Status': '',
                        'Remarks': '',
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
                        fgColor: { rgb: 'FFB6C1' }
                    },
                    font: {
                        bold: true,
                        color: { rgb: '000000' }
                    },
                    alignment: {
                        vertical: 'center',
                        horizontal: 'center'
                    }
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
                            fgColor: { rgb: 'FFD6E0' }
                        },
                        font: {
                            bold: true,
                            color: { rgb: '000000' }
                        },
                        alignment: {
                            vertical: 'center',
                            horizontal: 'left'
                        }
                    }
                } else if (rowData['Company Name'] === 'Stock Type') {
                    worksheet[cellAddress].s = {
                        fill: {
                            fgColor: { rgb: 'FFEEF2' }
                        },
                        font: {
                            bold: true,
                            color: { rgb: '000000' }
                        },
                        alignment: {
                            vertical: 'center',
                            horizontal: 'left'
                        }
                    }
                } else if (rowData['SR NO'] === '' && rowData['Company Name'] !== 'Stock Type') {
                    worksheet[cellAddress].s = {
                        fill: {
                            fgColor: { rgb: 'FFEEF2' }
                        },
                        font: {
                            bold: false,
                            color: { rgb: '000000' }
                        },
                        alignment: {
                            vertical: 'center',
                            horizontal: 'left'
                        }
                    }
                }
            }
        }

        worksheet['!cols'] = [
            { wch: 8 },
            { wch: 25 },
            { wch: 22 },
            { wch: 14 },
            { wch: 14 },
            { wch: 16 },
            { wch: 15 },
            { wch: 15 },
            { wch: 12 },
            { wch: 14 },
            { wch: 20 },
            { wch: 20 },
            { wch: 18 },
            { wch: 12 },
            { wch: 18 },
            { wch: 15 },
            { wch: 15 },
            { wch: 35 },
        ]

        const workbook = XLSX.utils.book_new()
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Invoice List')
        XLSX.writeFile(workbook, `Invoice_Report_${new Date().toISOString().split('T')[0]}.xlsx`)
        toast.success('Data exported successfully')
    }

    const getPdfIconDataUrl = async (path: string) => {
        try {
            const response = await fetch(path)
            if (!response.ok) return null

            const blob = await response.blob()
            const dataUrl = await new Promise<string>((resolve, reject) => {
                const reader = new FileReader()
                reader.onloadend = () => resolve(reader.result as string)
                reader.onerror = () => reject(new Error('Unable to read image file'))
                reader.readAsDataURL(blob)
            })

            return dataUrl
        } catch {
            return null
        }
    }

    const getPdfData = async () => {
        if (!Array.isArray(tableData) || tableData.length === 0) {
            toast?.error('No data available to export')

            return
        }

        const pdfIcon = await getPdfIconDataUrl('/pdf-file.png')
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

        const toUpperText = (value: any) => {
            const text = toText(value)

            return text === '-' ? text : text.toUpperCase()
        }

        const toCurrency = (value: any) => {
            if (value === null || value === undefined || value === '') return '-'
            const numericValue = Number(value)

            return Number.isFinite(numericValue) ? `$${numericValue.toFixed(2)}` : `$${toText(value)}`
        }

        let pageNumber = 1
        let y = marginTop + 34

        const drawPageHeader = (currentPage: number) => {
            doc.setFont('helvetica', 'bold')
            doc.setFontSize(16)

            const iconSize = 18
            const headerTextX = pdfIcon ? marginX + iconSize + 8 : marginX
            if (pdfIcon) {
                doc.addImage(pdfIcon, 'PNG', marginX, marginTop - 12, iconSize, iconSize)
            }

            doc.setTextColor(117, 33, 70)
            doc.text('Invoice Report', headerTextX, marginTop)

            doc.setFont('helvetica', 'normal')
            doc.setFontSize(9)
            doc.setTextColor(84, 84, 84)
            doc.text(`Generated: ${formatDateDDMMYYYY(new Date())}`, pageWidth - marginX, marginTop, { align: 'right' })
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
            const remarksLines = doc.splitTextToSize(toText(invoice?.remarks), contentWidth - 82)
            const safeRemarksLines = remarksLines.length > 0 ? remarksLines : ['-']
            const summaryHeight = 94 + safeRemarksLines.length * lineHeight

            ensureSpace(summaryHeight + 12)

            doc.setDrawColor(235, 176, 199)
            doc.setFillColor(255, 246, 250)
            doc.roundedRect(marginX, y, contentWidth, summaryHeight, 6, 6, 'FD')

            doc.setFillColor(255, 231, 241)
            doc.roundedRect(marginX, y, contentWidth, 24, 6, 6, 'F')

            doc.setFont('helvetica', 'bold')
            doc.setFontSize(11)
            doc.setTextColor(117, 33, 70)
            doc.text(`Invoice #${toText(invoice?.invoice_number)}`, marginX + 10, y + 16)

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
            doc.text('Customer:', leftX, infoY)
            doc.text('Status:', leftX, infoY + 16)
            doc.text('Totals:', leftX, infoY + 32)
            doc.text('Contact:', rightX, infoY)
            doc.text('Date:', rightX, infoY + 16)
            doc.text('Remarks:', leftX, infoY + 48)

            doc.setFont('helvetica', 'normal')
            doc.setFontSize(9.5)
            doc.setTextColor(48, 48, 48)
            doc.text(`${toText(invoice?.customer_name)} | Ref ${toText(invoice?.reference_number)}`, leftX + 48, infoY)
            doc.text(`${toUpperText(invoice?.status)} | ${getInvoiceTotalDays(invoice)}`, leftX + 48, infoY + 16)
            doc.text(
                `Qty ${toText(invoice?.total_diamond_count)} | Wt ${toText(invoice?.total_weight)} | Total ${toCurrency(invoice?.total_item_price ?? invoice?.total_price)}`,
                leftX + 36,
                infoY + 32
            )
            doc.text(toText(invoice?.contact || invoice?.phone_number), rightX + 40, infoY)
            doc.text(
                `Inv ${formatDateDDMMYYYY(invoice?.created_at)} | Rep ${formatDateDDMMYYYY(invoice?.report_date)}`,
                rightX + 28,
                infoY + 16
            )
            doc.text(safeRemarksLines, leftX + 46, infoY + 48)

            y += summaryHeight + 8

            const items = Array.isArray(invoice?.invoice_details) ? invoice.invoice_details : []
            if (items.length === 0) {
                ensureSpace(22)
                doc.setFont('helvetica', 'italic')
                doc.setFontSize(9)
                doc.setTextColor(120, 120, 120)
                doc.text('No line items available for this invoice.', marginX + 10, y + 14)
                y += 22

                return
            }

            const columnTemplate = [
                { key: 'stock_type', label: 'Type', ratio: 0.8 },
                { key: 'stock_id', label: 'Stock ID', ratio: 1.2 },
                { key: 'shape', label: 'Shape', ratio: 0.9 },
                { key: 'color', label: 'Color', ratio: 1.0 },
                { key: 'clarity', label: 'Clarity', ratio: 0.9 },
                { key: 'item_status', label: 'Item Status', ratio: 1.0 },
                { key: 'quantity', label: 'Qty', ratio: 0.6 },
                { key: 'weight', label: 'Weight', ratio: 0.8 },
                { key: 'amount', label: 'Amount', ratio: 1.0 },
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
                const rowData: any = {
                    stock_type: toUpperText(item?.stock_type),
                    stock_id: toText(item?.stock_id),
                    shape: toText(item?.shape || item?.shape_name),
                    color: toText(item?.color || item?.color_name),
                    clarity: toText(item?.clarity || item?.clarity_name),
                    item_status: toUpperText(item?.status),
                    quantity: toText(item?.quantity),
                    weight: toText(item?.weight),
                    amount: toCurrency(item?.stock_price ?? item?.cost_per_carat),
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

            y += 12
        })

        doc.save('Invoice.pdf')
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
        const queryString = Object.entries(data)
            .filter(([key, value]) => value)
            .map(([key, value]) => `${key}=${value}`)
            .join('&');
        setQuery(queryString)
    }

    const handleCancel = () => {
        setAnimateOut(true);
        setTimeout(() => setFilterVisible(false), 500);
    };

    const handleReset = () => {
        reset();
        setQuery('')
    };

    const column = [
        {
            width: 120,
            value: 'invoice_number',
            headerName: ' SR.No.',
            field: 'invoice_number',
            number: 'number'
        },
        {
            width: 220,
            value: 'customer_name',
            headerName: 'Company Name',
            field: 'customer_name',
            text: 'text'
        },
        {
            width: 200,
            value: 'reference_number',
            headerName: 'Reference Memo ID',
            field: 'reference_number',
            text: 'text'
        },
        {
            width: 140,
            value: 'total_diamond_count',
            headerName: 'Quantity',
            field: 'total_diamond_count',
            text: 'text'
        },
        {
            width: 140,
            value: 'total_weight',
            headerName: 'Weight',
            field: 'total_weight',
            weight: 'weight'
        },
        {
            width: 180,
            value: 'total_price',
            headerName: 'Total Value',
            field: 'total_price',
            price: 'price'
        },
        {
            width: 200,
            value: 'created_at',
            headerName: 'Invoice Date',
            field: 'created_at',
            dateAndTime: 'dateAndTime'
        },
        {
            width: 200,
            value: 'report_date',
            headerName: 'Report Date',
            field: 'report_date',
            dateAndTime: 'dateAndTime'
        },
        {
            width: 125,
            value: 'totalDays',
            value1: 'status',
            headerName: 'Total Days',
            field: 'totalDays',
            invoicetotalDays: 'invoicetotalDays',
            enableSorting: false,
        },
        {
            width: 120,
            headerName: 'status',
            field: 'status',
            memoStatus: 'memoStatus',
            value: 'status',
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
                        value={searchFilter}
                        pdfButton={true}
                        pdfButtonClick={getPdfData}
                        onChange={(e: any) => setSearchFilter(e.target.value)}
                        title={true}
                        titleTect="Invoice Report"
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

                                animation: animateOut
                                    ? 'fadeOut 0.5s ease-in-out'
                                    : 'fadeIn 0.5s ease-in-out',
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
                                        <MultipleSelect label="Customer Name" fieldName="customer" control={control} errors={errors} options={user} />
                                    </Grid>
                                    <Grid item xs={12} sm={6} md={4}>
                                        <DateControlField label="Date From" fieldName="start_date" control={control} errors={errors} />
                                    </Grid>
                                    <Grid item xs={12} sm={6} md={4}>
                                        <DateControlField label="Date To" fieldName="end_date" control={control} errors={errors} />
                                    </Grid>
                                    <Grid item xs={12} sx={{ display: "flex", justifyContent: "flex-end", alignItems: 'center' }}>
                                        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'flex-end', width: '100%' }}>
                                            <Button
                                                onClick={handleCancel}
                                                variant="outlined"
                                                color="secondary"
                                            >
                                                Cancel
                                            </Button>
                                            <Button
                                                onClick={handleReset}
                                                variant="outlined"
                                                color="secondary"
                                            >
                                                reset
                                            </Button>
                                            <Button
                                                type="submit"
                                                variant="contained"
                                            >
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
                        endpoint={"v1/admin/invoice"}
                        rowRedirection={true}
                        rowRedirectionKey={'id'}
                        rowRedirectionPath={'/invoice/details'}
                        keyEncode={false}
                        query={query}
                    />
                </Card>
            </Grid>
        </Grid>
    )
}

export default InvoiceList