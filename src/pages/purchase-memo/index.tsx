import { Box, Card } from '@mui/material'
import React, { useState } from 'react'
import toast from 'react-hot-toast'
import TableHeader from 'src/customComponents/data-table/header'
import CommonTable from 'src/customComponents/data-table/material-react-table'
import XLSX from 'sheetjs-style'

const PurchaseMemo = () => {

    const [tableData, setTableData] = useState<any>('')

    const getMemoStatusColor = (status: string) => {
        switch (status) {
            case 'open': return 'success';
            case 'close': return 'error';
            default: return 'primary';
        }
    };

    const handleData = (data: any) => {
        setTableData(data)
    }

    const formatStatusLabel = (status: string) => {
        return status?.replace(/_/g, ' ').toUpperCase();
    };

    const getExcelData = async () => {
        if (!tableData || tableData.length === 0) {
            toast?.error('No data available to export')

            return;
        }
        const exportData: any[] = [];
        let currentRow = 1;
        tableData.forEach((memo: any, index: number) => {
            exportData.push({
                'SR NO': index + 1,
                'Supplier': memo?.supplier?.company_name || '-',
                'Company': memo?.company?.name || '-',
                'Reference Number': memo?.memo_reference_number || '-',
                'Purchase Date': memo?.purchase_date ? new Date(memo.purchase_date).toLocaleDateString() : '-',
                'Receipt Date': memo?.receipt_date ? new Date(memo.receipt_date).toLocaleDateString() : '-',
                'Report Date': memo?.report_date ? new Date(memo.report_date).toLocaleDateString() : '-',
                'Total Diamond Count': memo?.total_diamond_count || '0',
                'Total Weight': memo?.total_weight || '0',
                'Total Purchase Value': memo?.total_purchase_value || '0',
                'Received Count': memo?.received_diamond_count || '0',
                'Returned Count': memo?.returned_diamond_count || '0',
                'Invoiced Count': memo?.invoiced_diamond_count || '0',
                'Status': formatStatusLabel(memo?.status || ''),
                'Notes': memo?.notes || '-',
            });
            currentRow++;
            if (memo?.memo_items && memo.memo_items.length > 0) {
                exportData.push({
                    'SR NO': '',
                    'Supplier': 'Item Type',
                    'Company': 'Stock ID',
                    'Reference Number': 'Supplier Stock ID',
                    'Purchase Date': 'Shape',
                    'Receipt Date': 'Item Quantity',
                    'Report Date': 'Item Weight',
                    'Total Diamond Count': 'Cost Per Carat',
                    'Total Weight': 'Total Cost',
                    'Total Purchase Value': 'Item Status',
                    'Received Count': '',
                    'Returned Count': '',
                    'Invoiced Count': '',
                    'Status': '',
                    'Notes': '',
                });
                currentRow++;
                memo.memo_items.forEach((item: any) => {
                    const isDiamond = item.stock_type === 'diamond';
                    const stockInfo = isDiamond ? item.diamond : item.packet_diamond;
                    exportData.push({
                        'SR NO': '',
                        'Supplier': item?.stock_type?.toUpperCase() || '-',
                        'Company': isDiamond ? (stockInfo?.stock_id || '-') : (stockInfo?.packet_id || '-'),
                        'Reference Number': isDiamond ? (stockInfo?.supplier_stock_id || '-') : '-',
                        'Purchase Date': stockInfo?.shape_master?.name || '-',
                        'Receipt Date': item?.quantity || '-',
                        'Report Date': item?.weight || stockInfo?.weight || '-',
                        'Total Diamond Count': item?.cost_per_carat || '-',
                        'Total Weight': item?.total_cost || '-',
                        'Total Purchase Value': formatStatusLabel(item?.item_status || ''),
                        'Received Count': '',
                        'Returned Count': '',
                        'Invoiced Count': '',
                        'Status': '',
                        'Notes': '',
                    });
                    currentRow++;
                });
            }
        });
        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
        for (let C = range.s.c; C <= range.e.c; ++C) {
            const headerAddress = XLSX.utils.encode_cell({ r: 0, c: C });
            if (worksheet[headerAddress]) {
                worksheet[headerAddress].s = {
                    fill: {
                        fgColor: { rgb: "FFB6C1" }
                    },
                    font: {
                        bold: true,
                        color: { rgb: "000000" }
                    },
                    alignment: {
                        vertical: "center",
                        horizontal: "center"
                    }
                };
            }
        }
        for (let R = range.s.r + 1; R <= range.e.r; ++R) {
            const rowData = exportData[R - 1];
            for (let C = range.s.c; C <= range.e.c; ++C) {
                const cellAddress = XLSX.utils.encode_cell({ r: R, c: C });
                if (!worksheet[cellAddress]) continue;
                if (rowData['SR NO'] && typeof rowData['SR NO'] === 'number') {
                    worksheet[cellAddress].s = {
                        fill: {
                            fgColor: { rgb: "FFD6E0" }
                        },
                        font: {
                            bold: true,
                            color: { rgb: "000000" }
                        },
                        alignment: {
                            vertical: "center",
                            horizontal: "left"
                        }
                    };
                } else if (rowData['Supplier'] === 'Item Type') {
                    worksheet[cellAddress].s = {
                        fill: {
                            fgColor: { rgb: "FFEEF2" }
                        },
                        font: {
                            bold: true,
                            color: { rgb: "000000" }
                        },
                        alignment: {
                            vertical: "center",
                            horizontal: "left"
                        }
                    };
                } else if (rowData['SR NO'] === '' && rowData['Supplier'] !== 'Item Type') {
                    worksheet[cellAddress].s = {
                        fill: {
                            fgColor: { rgb: "FFEEF2" }
                        },
                        font: {
                            bold: false,
                            color: { rgb: "000000" }
                        },
                        alignment: {
                            vertical: "center",
                            horizontal: "left"
                        }
                    };
                }
            }
        }
        const columnWidths = [
            { wch: 8 },
            { wch: 25 },
            { wch: 25 },
            { wch: 20 },
            { wch: 15 },
            { wch: 15 },
            { wch: 15 },
            { wch: 18 },
            { wch: 15 },
            { wch: 20 },
            { wch: 15 },
            { wch: 15 },
            { wch: 15 },
            { wch: 20 },
            { wch: 30 }
        ];
        worksheet['!cols'] = columnWidths;
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Purchase Memo');
        XLSX.writeFile(workbook, `Purchase_Memo_${new Date().toISOString().split('T')[0]}.xlsx`);
        toast.success('Data exported successfully');
    }

    const column = [
        {
            width: 120,
            headerName: 'SR NO',
            field: 'sr_no',
            sr_no: 'sr_no',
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
            width: 150,
            value: 'memo_reference_number',
            headerName: 'Memo ID',
            field: 'memo_reference_number',
            text: 'text'
        },
        {
            width: 150,
            value: 'total_diamond_count',
            headerName: 'Quantity',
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
            value: 'total_purchase_value',
            headerName: 'Total Value',
            field: 'total_purchase_value',
            price: 'price',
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
            headerName: 'Memo In Date',
            field: 'purchase_date',
            dateAndTime: 'date',
        },
        {
            width: 175,
            value: 'report_date',
            headerName: 'Report Date',
            field: 'report_date',
            dateAndTime: 'date',
        },
        {
            width: 125,
            value: 'totalDays',
            value1: 'status',
            headerName: 'Total Days',
            field: 'totalDays',
            PurchaseMemototalDays: 'PurchaseMemototalDays',
            enableSorting: false,
            enableColumnFilter: false,
        },
        {
            width: 150,
            value: 'status',
            headerName: 'Status',
            field: 'status',
            customChip: 'customChip',
            getChipColor: getMemoStatusColor,
            formatLabel: formatStatusLabel
        },
    ]

    return (
        <Card sx={{ overflow: "visible" }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', flexDirection: 'column', width: '100%', pb: 0 }}>
                <TableHeader
                    isButton
                    toggle={() => {
                        window.open('/memo/create-purchase-memo', '_blank')
                    }}
                    excelButton={true}
                    excelButtonClick={getExcelData}
                    ButtonName="Add Purchase Memo"
                    title={true}
                    titleTect="Purchase Memo"
                />
            </Box>
            <CommonTable
                onDataFetched={handleData}
                cards={false}
                rowExpand={false}
                header={false}
                columns={column}
                endpoint={"v1/admin/purchase-memo"}
                rowRedirection={true}
                rowRedirectionKey={'id'}
                rowRedirectionPath={'/purchase-memo-detail'}
                newpage={true}
            />
        </Card>
    )
}

export default PurchaseMemo
