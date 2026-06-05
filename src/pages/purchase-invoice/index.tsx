import { Box, Card } from '@mui/material'
import React, { useState } from 'react'
import toast from 'react-hot-toast'
import TableHeader from 'src/customComponents/data-table/header'
import CommonTable from 'src/customComponents/data-table/material-react-table'
import XLSX from 'sheetjs-style'

const PurchaseInvoice = () => {
    const [tableData, setTableData] = useState<any>('')

    const getInvoiceStatusColor = (status: string) => {
        switch (status) {
            case 'open': return 'success';
            case 'close': return 'error';
            default: return 'primary';
        }
    };

    const formatStatusLabel = (status: string) => {
        return status?.replace(/_/g, ' ').toUpperCase();
    };

    const handleData = (data: any) => {
        setTableData(data)
    }

    const getExcelData = async () => {
        if (!tableData || tableData.length === 0) {
            toast?.error('No data available to export')

            return;
        }

        const exportData: any[] = [];
        let currentRow = 1;

        tableData.forEach((invoice: any, index: number) => {
            // Main Invoice Row
            exportData.push({
                'SR NO': index + 1,
                'Supplier': invoice?.supplier?.company_name || '-',
                'Company': invoice?.company?.name || '-',
                'Invoice Number': invoice?.invoice_number || '-',
                'Purchase Date': invoice?.purchase_date ? new Date(invoice.purchase_date).toLocaleDateString() : '-',
                'Receipt Date': invoice?.receipt_date ? new Date(invoice.receipt_date).toLocaleDateString() : '-',
                'Due Date': invoice?.due_date ? new Date(invoice.due_date).toLocaleDateString() : '-',
                'Total Diamond Count': invoice?.total_diamond_count || '0',
                'Total Weight': invoice?.total_weight || '0',
                'Total Invoice Value': invoice?.total_invoice_value || '0',
                'Total Paid Amount': invoice?.total_paid_amount || '0',
                'Remaining Amount': invoice?.remaining_amount || '0',
                'Status': formatStatusLabel(invoice?.status || ''),
                'Payment Terms': invoice?.payment_terms || '-',
                'Shipping Terms': invoice?.shipping_terms || '-',
                'Notes': invoice?.notes || '-',
            });
            currentRow++;

            // Invoice Items Section
            if (invoice?.invoice_items && invoice.invoice_items.length > 0) {
                exportData.push({
                    'SR NO': '',
                    'Supplier': 'Item Type',
                    'Company': 'Stock ID',
                    'Invoice Number': 'Shape',
                    'Purchase Date': 'Item Quantity',
                    'Receipt Date': 'Item Weight',
                    'Due Date': 'Cost Per Carat',
                    'Total Diamond Count': 'Total Cost',
                    'Total Weight': 'Item Status',
                    'Total Invoice Value': 'Returned Quantity',
                    'Total Paid Amount': 'Returned Weight',
                    'Remaining Amount': '',
                    'Status': '',
                    'Payment Terms': '',
                    'Shipping Terms': '',
                    'Notes': '',
                });
                currentRow++;

                invoice.invoice_items.forEach((item: any) => {
                    const isDiamond = item.stock_type === 'diamond';
                    const stockInfo = isDiamond ? item.diamond : item.packet_diamond;
                    exportData.push({
                        'SR NO': '',
                        'Supplier': item?.stock_type?.toUpperCase() || '-',
                        'Company': isDiamond ? (stockInfo?.stock_id || '-') : (stockInfo?.packet_id || '-'),
                        'Invoice Number': stockInfo?.shape_master?.name || '-',
                        'Purchase Date': item?.quantity || '-',
                        'Receipt Date': item?.weight || stockInfo?.weight || '-',
                        'Due Date': item?.cost_per_carat || '-',
                        'Total Diamond Count': item?.total_cost || '-',
                        'Total Weight': formatStatusLabel(item?.item_status || ''),
                        'Total Invoice Value': item?.returned_quantity || '0',
                        'Total Paid Amount': item?.returned_weight || '0',
                        'Remaining Amount': '',
                        'Status': '',
                        'Payment Terms': '',
                        'Shipping Terms': '',
                        'Notes': '',
                    });
                    currentRow++;
                });
            }

            // Payments Section
            if (invoice?.payments && invoice.payments.length > 0) {
                exportData.push({
                    'SR NO': '',
                    'Supplier': 'Payment ID',
                    'Company': 'Payment Amount',
                    'Invoice Number': 'Payment Date',
                    'Purchase Date': 'Payment Method',
                    'Receipt Date': 'Payment Status',
                    'Due Date': '',
                    'Total Diamond Count': '',
                    'Total Weight': '',
                    'Total Invoice Value': '',
                    'Total Paid Amount': '',
                    'Remaining Amount': '',
                    'Status': '',
                    'Payment Terms': '',
                    'Shipping Terms': '',
                    'Notes': '',
                });
                currentRow++;

                invoice.payments.forEach((payment: any) => {
                    exportData.push({
                        'SR NO': '',
                        'Supplier': payment?.id || '-',
                        'Company': payment?.payment_amount || '-',
                        'Invoice Number': payment?.payment_date ? new Date(payment.payment_date).toLocaleDateString() : '-',
                        'Purchase Date': payment?.payment_method || '-',
                        'Receipt Date': formatStatusLabel(payment?.payment_status || ''),
                        'Due Date': '',
                        'Total Diamond Count': '',
                        'Total Weight': '',
                        'Total Invoice Value': '',
                        'Total Paid Amount': '',
                        'Remaining Amount': '',
                        'Status': '',
                        'Payment Terms': '',
                        'Shipping Terms': '',
                        'Notes': '',
                    });
                    currentRow++;
                });
            }
        });

        // Create worksheet
        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');

        // Style Header Row
        for (let C = range.s.c; C <= range.e.c; ++C) {
            const headerAddress = XLSX.utils.encode_cell({ r: 0, c: C });
            if (worksheet[headerAddress]) {
                worksheet[headerAddress].s = {
                    fill: { fgColor: { rgb: "FFB6C1" } },
                    font: { bold: true, color: { rgb: "000000" } },
                    alignment: { vertical: "center", horizontal: "center" }
                };
            }
        }

        // Style Data Rows based on content
        for (let R = range.s.r + 1; R <= range.e.r; ++R) {
            const rowData = exportData[R - 1];
            for (let C = range.s.c; C <= range.e.c; ++C) {
                const cellAddress = XLSX.utils.encode_cell({ r: R, c: C });
                if (!worksheet[cellAddress]) continue;

                if (rowData['SR NO'] && typeof rowData['SR NO'] === 'number') {
                    worksheet[cellAddress].s = {
                        fill: { fgColor: { rgb: "FFD6E0" } },
                        font: { bold: true, color: { rgb: "000000" } },
                        alignment: { vertical: "center", horizontal: "left" }
                    };
                } else if (rowData['Supplier'] === 'Item Type' || rowData['Supplier'] === 'Payment ID') {
                    worksheet[cellAddress].s = {
                        fill: { fgColor: { rgb: "FFEEF2" } },
                        font: { bold: true, color: { rgb: "000000" } },
                        alignment: { vertical: "center", horizontal: "left" }
                    };
                } else if (rowData['SR NO'] === '' && rowData['Supplier'] !== 'Item Type' && rowData['Supplier'] !== 'Payment ID') {
                    worksheet[cellAddress].s = {
                        fill: { fgColor: { rgb: "FFEEF2" } },
                        font: { bold: false, color: { rgb: "000000" } },
                        alignment: { vertical: "center", horizontal: "left" }
                    };
                }
            }
        }

        // Column widths
        worksheet['!cols'] = [
            { wch: 8 },   // SR NO
            { wch: 25 },  // Supplier
            { wch: 25 },  // Company
            { wch: 30 },  // Invoice Number
            { wch: 15 },  // Purchase Date
            { wch: 15 },  // Receipt Date
            { wch: 15 },  // Due Date
            { wch: 18 },  // Total Diamond Count
            { wch: 15 },  // Total Weight
            { wch: 20 },  // Total Invoice Value
            { wch: 18 },  // Total Paid Amount
            { wch: 18 },  // Remaining Amount
            { wch: 20 },  // Status
            { wch: 20 },  // Payment Terms
            { wch: 20 },  // Shipping Terms
            { wch: 50 },  // Notes
        ];

        // Create workbook and export
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Purchase Invoice');
        XLSX.writeFile(workbook, `Purchase_Invoice_${new Date().toISOString().split('T')[0]}.xlsx`);
        toast.success('Data exported successfully');
    }

    const column = [
        {
            width: 120,
            headerName: 'SR NO',
            field: 'sr_no',
            sr_no: 'sr_no'
        },
        {
            width: 150,
            value: 'supplier',
            value1: 'company_name',
            headerName: 'Supplier',
            field: 'supplier',
            objectText: 'objectText'
        },
        {
            width: 225,
            value: 'invoice_number',
            headerName: 'Invoice ID',
            field: 'invoice_number',
            text: 'text'
        },
        {
            width: 150,
            value: 'reference_number',
            headerName: 'Memo IN ID',
            field: 'reference_number',
            text: 'text'
        },
        {
            width: 100,
            value: 'total_diamond_count',
            headerName: 'Qty',
            field: 'total_diamond_count',
            text: 'text'
        },
        {
            width: 150,
            value: 'total_weight',
            headerName: 'Weight',
            field: 'total_weight',
            text: 'text'
        },
        {
            width: 150,
            value: 'total_invoice_value',
            headerName: 'Total Value',
            field: 'total_invoice_value',
            price: 'price'
        },
        {
            width: 175,
            value: 'created_at',
            headerName: 'Create Date',
            field: 'created_at',
            dateAndTime: 'date',
        },
        {
            width: 175,
            value: 'purchase_date',
            headerName: 'Invoice In Date',
            field: 'purchase_date',
            dateAndTime: 'dateAndTime',
        },
        {
            width: 175,
            value: 'due_date',
            headerName: 'Report Date',
            field: 'due_date',
            dateAndTime: 'date',
        },
        {
            width: 125,
            value: 'totalDays',
            value1: 'status',
            headerName: 'Total Days',
            field: 'totalDays',
            PurchaseInvoicetotalDays: 'PurchaseInvoicetotalDays',
            enableSorting: false,
            enableColumnFilter: false,
        },
        {
            width: 150,
            value: 'status',
            headerName: 'Status',
            field: 'status',
            customChip: 'customChip',
            getChipColor: getInvoiceStatusColor,
            formatLabel: formatStatusLabel
        },
    ]

    return (
        <Card sx={{ overflow: "visible" }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', flexDirection: 'column', width: '100%', pb: 0 }}>
                <TableHeader
                    isButton
                    toggle={() => {
                        window.open('/purchase-invoice-add', '_blank');
                    }}
                    excelButton={true}
                    excelButtonClick={getExcelData}
                    ButtonName="Add Purchase Invoice"
                    title={true}
                    titleTect="Purchase Invoice"
                />
            </Box>
            <CommonTable
                onDataFetched={handleData}
                cards={false}
                rowExpand={false}
                header={false}
                columns={column}
                endpoint={"v1/admin/purchase-invoice"}
                rowRedirection={true}
                rowRedirectionKey={'id'}
                rowRedirectionPath={'/purchase-invoice-detail'}
                newpage={true}
            />
        </Card>
    )
}

export default PurchaseInvoice