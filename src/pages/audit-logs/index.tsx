import { Box, Card } from '@mui/material'
import React from 'react'
import TableHeader from 'src/customComponents/data-table/header'
import CommonTable from 'src/customComponents/data-table/material-react-table'

const AuditLogs = () => {

    const column = [
        {
            width: 100,
            imageUserProfile: 'imageUserProfile',
            headerName: 'User Profile',
            value: 'image',
            field: 'image'
        },
        {
            width: 175,
            value: 'customer_name',
            user_id: 'user_id',
            headerName: 'User',
            field: 'customer_name',
            venderText: 'venderText'
        },
        {
            width: 100,
            value: 'user_id',
            text: 'text',
            headerName: 'Action',
            field: 'user_id',
        },
        {
            width: 100,
            value: 'user_id',
            text: 'text',
            headerName: 'Environment',
            field: 'user_id2',
        },
        {
            width: 100,
            value: 'company_name',
            text: 'text',
            headerName: 'Company Name',
            field: 'company_name',
        },
        {
            width: 100,
            value: 'user_id',
            text: 'text',
            headerName: 'User Role',
            field: 'user_id3',
        },
        {
            width: 180,
            value: 'created_at',
            headerName: 'Timing',
            field: 'created_at',
            dateAndTime: 'dateAndTime',
        },
    ]

    return (
        <Card sx={{ overflow: "visible" }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', flexDirection: 'column', width: '100%', pb: 0 }}>
                <TableHeader
                    title={true}
                    titleTect="Audit Logs"
                />
            </Box >
            <CommonTable
                cards={false}
                header={false}
                columns={column}
                endpoint={"v1/admin/stock"}
            />
        </Card>
    )
}

export default AuditLogs
