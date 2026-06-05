// ** MUI Imports
import { Grid, Card } from '@mui/material'
import { useEffect, useState } from 'react'
import TableHeader from 'src/customComponents/data-table/header'
import { BUSINESS_USER_STATUS } from 'src/services/AppServices'
import { DEFAULT_STATUS_CODE_SUCCESS, appErrors } from 'src/AppConstants'
import { toast } from 'react-hot-toast'
import { GET_ALL_USER_DETAIL, STATUS_USER } from 'src/services/AdminServices'
import CommonTable from 'src/customComponents/data-table/material-react-table'
import { localStorageUtils } from 'src/utils/localStorageUtils'
import XLSX from 'sheetjs-style'

const ApprovalUserList = () => {

    const [statusSuccess, SetStatusSuccess] = useState<boolean>(false)
    const [userListData, setUserListData] = useState<any[]>([])

    const handleDataFetched = (data: any[]) => {
        setUserListData(data)
        localStorageUtils.setUserListData(data)
    }

    const statusActiveApi = async (statusData: any) => {
        try {
            const data = await STATUS_USER(statusData.id)
            if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                toast.success(data.message)
                SetStatusSuccess(true)
            } else {
                return toast.error(data.message)
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }

        return false
    }

    const statusApi = async (statusData: any) => {
        const payload = {
            status: statusData?.status
        }
        try {
            const data = await BUSINESS_USER_STATUS(statusData.id, payload)
            if (data.code === 200 || data.code === '200') {
                toast.success(data.message)
                SetStatusSuccess(true)
            } else {
                return toast.error(data.message)
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }

        return false
    }

    const viewOnClickHandler = async (data: any) => {
        window.open(`/userDetails?id=${data?.id}`, '_blank')
    }

    const editOnClickHandler = async (data: any) => {
        window.open(`/user-list/add?id=${data?.original?.id}`, '_blank')
    }

    useEffect(() => {
        if (statusSuccess) {
            setTimeout(() => {
                SetStatusSuccess(false)
            }, 1);
        }
    }, [statusSuccess])

    const exportToExcel = async () => {
        try {
            const res = await GET_ALL_USER_DETAIL()
            if (res?.code !== 200 || !res?.data?.length) {
                toast.error('No data available to export')

                return
            }
            const rows = res.data.map((u: any, index: number) => ({
                'Sr No': index + 1,
                'Company Name': u.company_name ?? '',
                'First Name': u.first_name ?? '',
                'Last Name': u.last_name ?? '',
                'Email': u.email ?? '',
                'Phone Number': u.phone_number ?? '',
                'Country': u.country ?? '',
                'State': u.state ?? '',
                'Registration Number': u.registration_number ?? '',
                'Memo Terms': u.memo_terms ?? '',
                'Credit Terms': u.credit_terms ?? '',
                'Limit': u.limit ?? '',
                'Wallet Balance': u.wallet_balance ?? 0,
                'Due Payment': u.due_payment ?? 0,
            }))

            const worksheet = XLSX.utils.json_to_sheet(rows)

            worksheet['!cols'] = [
                { wch: 8 },   // Sr No
                { wch: 35 },  // Company Name
                { wch: 18 },  // First Name
                { wch: 18 },  // Last Name
                { wch: 35 },  // Email
                { wch: 18 },  // Phone Number
                { wch: 12 },  // Country
                { wch: 12 },  // State
                { wch: 22 },  // Registration Number
                { wch: 15 },  // Memo Terms
                { wch: 15 },  // Credit Terms
                { wch: 12 },  // Limit
                { wch: 16 },  // Wallet Balance
                { wch: 14 },  // Due Payment
            ]

            const headerStyle = {
                font: { bold: true, color: { rgb: 'FFFFFF' } },
                fill: { fgColor: { rgb: 'BC5181' } },
                alignment: { horizontal: 'center', vertical: 'center', wrapText: true },
                border: {
                    top: { style: 'thin', color: { rgb: '000000' } },
                    bottom: { style: 'thin', color: { rgb: '000000' } },
                    left: { style: 'thin', color: { rgb: '000000' } },
                    right: { style: 'thin', color: { rgb: '000000' } },
                }
            }
            const headers = Object.keys(rows[0])
            headers.forEach((_, i) => {
                const cellRef = XLSX.utils.encode_cell({ r: 0, c: i })
                if (worksheet[cellRef]) worksheet[cellRef].s = headerStyle
            })

            const workbook = XLSX.utils.book_new()
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Company List')
            XLSX.writeFile(workbook, 'Company_List.xlsx')
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }
    }

    const column = [
        {
            width: 150,
            value: 'action',
            headerName: 'action',
            field: 'action',
            view: 'view',
            viewOnClick: viewOnClickHandler,
            edit: 'edit',
            editOnClick: editOnClickHandler,
            more: 'more',
            moreHandler: () => { },
            sortable: false,
            statusApi: statusApi
        },
        {
            width: 130,
            value: 'first_name',
            value2: 'last_name',
            headerName: 'User Name',
            field: 'first_name',
            userName: 'userName'
        },
        {
            width: 150,
            value: 'company_name',
            headerName: 'Company Name',
            field: 'company_name',
            text: 'text'
        },
        {
            width: 175,
            value: 'first_name',
            value2: 'last_name',
            headerName: 'contact person',
            field: 'last_name',
            twoName: 'twoName'
        },
        {
            width: 200,
            value: 'email',
            headerName: 'email',
            field: 'email',
            text: 'text'
        },
        {
            width: 150,
            value: 'phone_number',
            headerName: 'Phone Number',
            field: 'phone_number',
            phoneNumber: 'phoneNumber'
        },
        {
            width: 200,
            value: 'state',
            value2: 'country',
            headerName: 'Location',
            field: 'state',
            location: 'location'
        },
        {
            width: 150,
            value: 'is_verified',
            headerName: 'Verification',
            field: 'is_verified',
            user_status_chip: 'user_status_chip'
        },
        {
            width: 100,
            headerName: 'status',
            field: 'is_active',
            switch: 'switch',
            value: 'is_active',
            SwitchonChange: statusActiveApi
        }
    ]

    return (
        <Grid container spacing={6}>
            <Grid item xs={12}>
                <Card>
                    <TableHeader
                        isButton
                        title={true}
                        titleTect="Company List"
                        toggle={() => {
                            localStorageUtils.setUserListData(userListData)
                            window.open('/user-list/add', '_blank')
                        }}
                        ButtonName='Add Company'
                        excelButton={true}
                        excelButtonClick={exportToExcel}
                    />
                    <CommonTable
                        columns={column}
                        statusSuccess={statusSuccess}
                        endpoint={"v1/admin/users?status=approved"}
                        onDataFetched={handleDataFetched}
                    />
                </Card>
            </Grid>
        </Grid>
    )
}

export default ApprovalUserList