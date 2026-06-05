import { Box, Table, Button, Card, Dialog, DialogContent, DialogTitle, Grid, Paper, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip, Typography } from '@mui/material'
import { useRouter } from 'next/router'
import React, { useState, useEffect } from 'react'
import TableHeader from 'src/customComponents/data-table/header'
import CommonTable from 'src/customComponents/data-table/material-react-table'
import SelectControlField from 'src/customComponents/SelectControlledField'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { useForm } from 'react-hook-form'
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from '@mui/icons-material/Close';
import { ACCEPT_STOCK_TRANSFER, DECLINE_STOCK_TRANSFER, GET_All_MASTER_FILTER, RETURN_ACCEPT_TRANSFER, RETURN_STOCK_TRANSFER } from 'src/services/AdminServices'
import toast from 'react-hot-toast'
import { appErrors } from 'src/AppConstants'
import { localStorageUtils } from 'src/utils/localStorageUtils'
import DateControlField from 'src/customComponents/data-table/DateControlledField'
import WarningDataModel from 'src/customComponents/data-table/warning-modal'
import CustomChip from 'src/@core/components/mui/chip'

const InternalStockList = () => {

    const [filterVisible, setFilterVisible] = useState(false);
    const [animateOut, setAnimateOut] = useState(false);
    const [masterData, setMasterData] = useState<Record<string, any>>({});
    const [isSuccess, SetIsSuccess] = useState<boolean>(false)

    useEffect(() => {
        if (isSuccess) {
            setTimeout(() => {
                SetIsSuccess(false)
            }, 10);
        }
    }, [isSuccess])

    const getAllMasterDataApi = async () => {
        try {
            const data = await GET_All_MASTER_FILTER();
            if (data.code === 200 || data.code === '200') {
                setMasterData(data?.data);
            } else {
                toast.error(data.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }
    };

    useEffect(() => {
        getAllMasterDataApi()
    }, []);

    const schema = yup.object().shape({
        companyFrom: yup.mixed(),
        companyTo: yup.mixed(),
        start_date: yup.string(),
        end_date: yup.string(),
    });

    const defaultValues = {
        companyFrom: '',
        companyTo: '',
        start_date: '',
        end_date: ''
    };

    const {
        control,
        reset,
        setValue,
        handleSubmit,
        formState: { errors }
    } = useForm({
        defaultValues,
        resolver: yupResolver(schema as any),
    })

    const company = masterData?.companyData?.map((item: any) => ({
        value: item.id,
        label: item.name,
    }));

    const [detail, setDetail] = useState<any>([])

    const viewOnClickHandler = async (data: any) => {
        setOpenNewModal(true)
        setDetail(data?.transfer_details)
    }

    const route = useRouter()

    const handleFilter = () => {
        if (filterVisible) {
            setAnimateOut(true);
            setTimeout(() => setFilterVisible(false), 500);
        } else {
            setFilterVisible(true);
            setAnimateOut(false);
        }
    };

    const onSubmitFilter = async (data: any) => {
        console.log(data)
    }

    const handleCancel = () => {
        setAnimateOut(true);
        reset()
        setTimeout(() => setFilterVisible(false), 500);
    };

    const handleReset = () => {
        reset()
    };

    const userRole = localStorageUtils.getUserRole()

    const [openNewModal, setOpenNewModal] = useState(false);

    const handleCloseNewModal = () => {
        setOpenNewModal(false);
        setDetail([])
    };

    const [showModel, setShowModel] = useState(false)
    const [apiData, setApiData] = useState<any>('')
    const [loading, setLoading] = useState(false)
    const [copiedCellKey, setCopiedCellKey] = useState<string | null>(null)

    const ConfirmClickHandler = async (data: any) => {
        setApiData(data)
        setShowModel(!showModel)
    }

    const toggleModel = (showdata: any) => {
        setShowModel(showdata)
    }

    useEffect(() => {
        if (showModel === false) {
            setApiData('')
        }
    }, [showModel])

    useEffect(() => {
        if (!copiedCellKey) return

        const timer = window.setTimeout(() => {
            setCopiedCellKey(null)
        }, 1200)

        return () => window.clearTimeout(timer)
    }, [copiedCellKey])

    const handleCopyCellValue = async (value: string | number | null | undefined, cellKey: string) => {
        const hasValue = value !== null && value !== undefined && String(value).trim() !== ''
        if (!hasValue) return

        const valueToCopy = String(value)

        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(valueToCopy)
            } else {
                const textArea = document.createElement('textarea')
                textArea.value = valueToCopy
                document.body.appendChild(textArea)
                textArea.select()
                document.execCommand('copy')
                document.body.removeChild(textArea)
            }

            setCopiedCellKey(cellKey)
        } catch {
            setCopiedCellKey(null)
        }
    }

    const stockTransferApi = async (apiData: any) => {
        if (apiData?.text === 'accept') {
            setLoading(true)
            try {
                const data = await ACCEPT_STOCK_TRANSFER(apiData?.data?.id)
                if (data.code === 200 || data.code === "200") {
                    toast.success("Stock Data Added to your Branch")
                    SetIsSuccess(true)
                    setShowModel(!showModel)

                    return true
                }
            } catch (error) {
                return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
            } finally {
                setLoading(false)
            }
        } else if (apiData?.text === 'decline') {
            setLoading(true)
            try {
                const data = await DECLINE_STOCK_TRANSFER(apiData?.data?.id)
                if (data.code === 200 || data.code === "200") {
                    toast.success("Request Declined")
                    SetIsSuccess(true)
                    setShowModel(!showModel)

                    return true
                }
            } catch (error) {
                return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
            } finally {
                setLoading(false)
            }
        } else if (apiData?.text === 'return') {
            const mapStockToIdPrice = (selectedRows: any[]) => {
                return selectedRows.map((item: any) => ({
                    stock_id: item.stock_id,
                    status: item.status === "available" ? 'return' : 'sold',
                }));
            };
            const stockList = mapStockToIdPrice(apiData?.data?.transfer_details);
            const payload = {
                stock_list: stockList
            }
            setLoading(true)
            try {
                const data = await RETURN_STOCK_TRANSFER(apiData?.data?.id, payload)
                if (data.code === 200 || data.code === '200') {
                    toast.success(data.message)
                    SetIsSuccess(true)
                    setShowModel(!showModel)
                } else {
                    return toast.error(data.message)
                }
            } catch (e: any) {
                toast.error(e?.data?.message)
            } finally {
                setLoading(false)
            }

            return false
        } else if (apiData?.text === 'acceptReturn') {
            setLoading(true)
            try {
                const data = await RETURN_ACCEPT_TRANSFER(apiData?.data?.id)
                if (data.code === 200 || data.code === "200") {
                    toast.success("Stock Data Added to your Branch")
                    SetIsSuccess(true)
                    setShowModel(!showModel)

                    return true
                }
            } catch (error) {
                return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
            } finally {
                setLoading(false)
            }
        }
    }

    const column = [
        {
            width: 235,
            headerName: 'Action',
            field: 'action',
            closeButton: 'closeButton',
            rejectedButton: 'rejectedButton',
            acceptButton: 'acceptButton',
            onAcceptButtonClick: ConfirmClickHandler,
            declineButton: 'declineButton',
            onDeclineButtonClick: ConfirmClickHandler,
            returnButton: 'returnButton',
            onReturnButtonClick: ConfirmClickHandler,
            acceptButtonReturn: 'acceptButtonReturn',
            onAcceptButtonReturnClick: ConfirmClickHandler,
        },
        {
            width: 235,
            headerName: 'View Detail',
            field: 'action',
            view: 'view',
            viewOnClick: viewOnClickHandler,
        },
        {
            width: 250,
            value: 'sender_name',
            headerName: 'From Company',
            field: 'sender_name',
            text: 'text'
        },
        {
            width: 250,
            value: 'receiver_name',
            headerName: 'To Company',
            field: 'receiver_name',
            text: 'text'
        },
        {
            width: 130,
            value: 'consignment_details',
            value2: 'total_quantity',
            headerName: 'Quantity',
            field: 'quantity',
            array2: 'array2'
        },
        {
            width: 200,
            value: 'created_at',
            headerName: 'Date',
            field: 'created_at',
            dateAndTime: 'dateAndTime',
        },
    ]

    const stockStatus: any = {
        available: { title: 'Available', color: 'success' },
        sold: { title: 'Sold', color: 'error' },
        memo: { title: 'Memo', color: 'warning' },
        on_hold: { title: 'On Hold', color: 'error' }
    }

    return (
        <Card sx={{ overflow: "visible" }}>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', flexDirection: 'column', width: '100%', pb: 0 }}>
                <TableHeader
                    filterButton={userRole?.roleId == 0 ? true : false}
                    filterButtonClick={handleFilter}
                    toggle={() => {
                        window.open('/internal-stock-transfer', '_blank')
                    }}
                    ButtonName="Add Internal Stock Transfer "
                    title={true}
                    titleTect="Internal Stock Transfer"
                />

                {
                    filterVisible && (
                        <Box
                            sx={{
                                pb: 4,
                                px: 0,
                                width: '100%',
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
                            <form onSubmit={handleSubmit(onSubmitFilter)} style={{
                                width: '100%',
                            }}>
                                <Grid container columnSpacing={5} rowSpacing={5}>
                                    <Grid item xs={12}>
                                        <Box sx={{ px: 2, borderRadius: 3 }}>
                                            <Box sx={{ mx: '16px' }}>
                                                <Grid container columnSpacing={5} rowSpacing={5}>
                                                    <Grid item xs={3}>
                                                        <SelectControlField label="Company From" fieldName="companyFrom" control={control} errors={errors} options={company} />
                                                    </Grid>
                                                    <Grid item xs={3}>
                                                        <SelectControlField label="Company To" fieldName="companyTo" control={control} errors={errors} options={company} />
                                                    </Grid>
                                                    <Grid item xs={3}>
                                                        <DateControlField label="Date From" fieldName="start_date" control={control} errors={errors} />
                                                    </Grid>
                                                    <Grid item xs={3}>
                                                        <DateControlField label="Date To" fieldName="end_date" control={control} errors={errors} />
                                                    </Grid>
                                                </Grid>
                                            </Box>
                                        </Box>
                                    </Grid>

                                    <Grid item xs={12} sx={{ mx: '16px' }}>
                                        <Box
                                            sx={{
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "space-between",
                                                bgcolor: "#F0F0F0	",
                                                p: 2,
                                                borderRadius: 3,
                                            }}
                                        >
                                            <Typography variant="body1" color="textSecondary" sx={{ ml: 3 }}>
                                                {/* {tableData?.length} */}
                                                0  Total Stones Found
                                            </Typography>
                                            <Grid container spacing={1} sx={{ width: "auto" }}>
                                                <Grid item>
                                                    <Button variant="outlined" sx={{ backgroundColor: "primary", color: "black", borderRadius: '15px', textTransform: "none" }} onClick={handleCancel} startIcon={<CloseIcon />}>
                                                        Cancel
                                                    </Button>
                                                </Grid>
                                                <Grid item>
                                                    <Button variant="contained" sx={{ backgroundColor: "primary", color: "white", borderRadius: '15px', textTransform: "none" }} onClick={handleReset} startIcon={<RestartAltIcon />}>
                                                        Reset
                                                    </Button>
                                                </Grid>
                                                <Grid item>
                                                    <Button type="submit" variant="contained" sx={{ backgroundColor: "primary", borderRadius: '15px', color: "white", textTransform: "none" }} startIcon={<SearchIcon />}>
                                                        Search
                                                    </Button>
                                                </Grid>
                                            </Grid>
                                        </Box>
                                    </Grid>
                                </Grid>
                            </form>
                        </Box>
                    )
                }
            </Box >

            <CommonTable
                cards={false}
                header={false}
                columns={column}
                endpoint={"v1/admin/stock-transfer"}
                isSuccess={isSuccess}
            />

            <Dialog open={openNewModal} onClose={handleCloseNewModal} fullWidth maxWidth="xl">
                <DialogTitle>Stock Detail</DialogTitle>
                <DialogContent dividers>
                    <TableContainer component={Paper} sx={{ maxHeight: 400, overflow: 'auto' }}>
                        <Table aria-label="scrollable table">
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{ whiteSpace: 'nowrap' }} >Stock ID</TableCell>
                                    <TableCell sx={{ whiteSpace: 'nowrap' }} >Shape</TableCell>
                                    <TableCell sx={{ whiteSpace: 'nowrap' }} >Color</TableCell>
                                    <TableCell sx={{ whiteSpace: 'nowrap' }} >Weight</TableCell>
                                    <TableCell sx={{ whiteSpace: 'nowrap' }} >Clarity</TableCell>
                                    <TableCell sx={{ whiteSpace: 'nowrap' }} >Lab</TableCell>
                                    <TableCell sx={{ whiteSpace: 'nowrap' }} >Rate</TableCell>
                                    <TableCell sx={{ whiteSpace: 'nowrap' }} >Company</TableCell>
                                    <TableCell sx={{ whiteSpace: 'nowrap' }} >Quantity</TableCell>
                                    <TableCell sx={{ whiteSpace: 'nowrap' }} >Status</TableCell>
                                    <TableCell sx={{ whiteSpace: 'nowrap' }} >Sender Price</TableCell>
                                    <TableCell sx={{ whiteSpace: 'nowrap' }} >Receiver Price</TableCell>
                                    <TableCell sx={{ whiteSpace: 'nowrap' }} >Created At</TableCell>
                                    <TableCell sx={{ whiteSpace: 'nowrap' }} >Status</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {detail?.map((row: any) => (
                                    <TableRow key={row.id}>
                                        <TableCell
                                            onClick={() => handleCopyCellValue(row?.stock_id, `stock-id-${row.id}`)}
                                            sx={{
                                                whiteSpace: 'nowrap',
                                                cursor: row?.stock_id !== null && row?.stock_id !== undefined && String(row?.stock_id).trim() !== '' ? 'pointer' : 'default'
                                            }}
                                        >
                                            <Tooltip
                                                title={row?.stock_id !== null && row?.stock_id !== undefined && String(row?.stock_id).trim() !== '' ? (copiedCellKey === `stock-id-${row.id}` ? 'Copied!' : 'Click to copy') : ''}
                                                arrow
                                                disableHoverListener={!(row?.stock_id !== null && row?.stock_id !== undefined && String(row?.stock_id).trim() !== '')}
                                            >
                                                <Typography sx={{ color: copiedCellKey === `stock-id-${row.id}` ? 'success.main' : 'inherit', transition: 'color 0.15s ease' }}>
                                                    {row?.stock_id || 'N/A'}
                                                </Typography>
                                            </Tooltip>
                                        </TableCell>
                                        <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.shape}</TableCell>
                                        <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.color}</TableCell>
                                        <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.weight}</TableCell>
                                        <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.clarity}</TableCell>
                                        <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.lab}</TableCell>
                                        <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.rate}</TableCell>
                                        <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.company}</TableCell>
                                        <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.quantity}</TableCell>
                                        <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.status}</TableCell>
                                        <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.sender_price}</TableCell>
                                        <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.receiver_price}</TableCell>
                                        <TableCell sx={{ whiteSpace: 'nowrap' }}>{new Date(row.created_at).toLocaleString()}</TableCell>
                                        <TableCell sx={{ whiteSpace: 'nowrap' }}>
                                            <CustomChip
                                                rounded
                                                skin='light'
                                                size='small'
                                                label={stockStatus?.[row?.status]?.title}
                                                color={stockStatus?.[row?.status]?.color}
                                                sx={{ textTransform: 'capitalize' }}
                                            />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </DialogContent>
            </Dialog>

            <WarningDataModel showModel={showModel} isloading={loading} toggle={toggleModel} data={apiData} onClick={() => stockTransferApi(apiData)} />

        </Card>
    )
}

export default InternalStockList
