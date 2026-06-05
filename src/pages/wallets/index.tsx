import { CardHeader, Grid, Card, Typography } from '@mui/material'
import toast from 'react-hot-toast';
import { appErrors } from 'src/AppConstants';
import CommonTable from 'src/customComponents/data-table/material-react-table'
import { GET_ALL_WALLET } from 'src/services/AdminServices';
import WalletHistoryDialog from 'src/customComponents/WalletHistoryDialog';
import { useState } from 'react';
import TableHeader from 'src/customComponents/data-table/header';

const Wallets = () => {
    const [dialogOpen, setDialogOpen] = useState(false);
    const [walletHistoryData, setWalletHistoryData] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    const historyOnClickHandler = async (id: any) => {
        try {
            setLoading(true);
            const data = await GET_ALL_WALLET(id?.id);
            if (data.code === 200 || data.code === '200') {
                setWalletHistoryData(data.data);
                setDialogOpen(true);
            } else {
                toast.error(data.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        } finally {
            setLoading(false);
        }
    };

    const handleCloseDialog = () => {
        setDialogOpen(false);
        setWalletHistoryData(null);
    };

    const column = [
        {
            width: 100,
            value: 'action',
            headerName: 'action',
            field: 'action',
            history: 'history',
            historyOnClick: historyOnClickHandler,
            sortable: false,
        },
        {
            width: 200,
            value: 'customer',
            value1: 'company_name',
            headerName: 'Customer Name',
            field: 'customer',
            twoValueData: 'twoValueData'
        },
        {
            width: 120,
            value: 'balance',
            headerName: 'Balance',
            field: 'balance',
            text: 'text'
        },
        {
            width: 180,
            value: 'created_at',
            headerName: 'created at',
            field: 'created_at',
            dateAndTime: 'dateAndTime',
        },
        {
            width: 180,
            value: 'updated_at',
            headerName: 'updated at',
            field: 'updated_at',
            dateAndTime: 'dateAndTime',
        },
    ]

    return (
        <Grid container spacing={6}>
            <Grid item xs={12}>
                <Card>
                    <TableHeader
                        title={true}
                        titleTect="Wallets"
                    />
                    <CommonTable
                        columns={column}
                        endpoint={`v1/admin/wallets`}
                    />
                </Card>
            </Grid>

            {/* Wallet History Dialog */}
            <WalletHistoryDialog
                open={dialogOpen}
                onClose={handleCloseDialog}
                walletData={walletHistoryData}
            />
        </Grid>
    )
}

export default Wallets