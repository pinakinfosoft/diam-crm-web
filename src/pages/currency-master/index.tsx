// ---- MUI Imports ---- //
import {
    Divider,
    Grid,
    Card,
    Drawer,
    Button,
} from '@mui/material'
import { useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import { toast } from 'react-hot-toast'
import { appErrors } from 'src/AppConstants'
import { useForm } from 'react-hook-form'
import { CURRENCY_ADD, CURRENCY_DELETE, CURRENCY_EDIT, CURRENCY_STATUS } from 'src/services/AdminServices'
import { useRouter } from 'next/router'
import { yupResolver } from '@hookform/resolvers/yup'
import DeleteDataModel from 'src/customComponents/delete-model'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import TableHeader from 'src/customComponents/data-table/header'
import * as yup from 'yup'
import InputControlField from 'src/customComponents/InputControlledField'
import SwitchControlField from 'src/customComponents/Form-Elements/switchControllField'
import CommonTable from 'src/customComponents/data-table/material-react-table'

const defaultValues = {
    countryName: '',
    code: '',
    symbol: '',
    format: '',
    default: ''
}

const Country = () => {

    // ---- state ---- //

    const [drawerAction, setDrawerAction] = useState(false)
    const [countryId, setCountryId] = useState('')
    const [deleteId, setDeleteId] = useState(0)
    const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
    const [showModel, setShowModel] = useState(false)
    const [isSuccess, SetIsSuccess] = useState<boolean>(false)
    const [loadingDelete, setLoadingDelete] = useState(false)
    const [loading, setLoading] = useState(false)

    // ---- const ---- //

    const router = useRouter()
    const { id } = router.query
    const addCountryScheme = yup.object().shape({
        countryName: yup.string().required('Country Name  is required field'),
        code: yup.string().required('Country code  is required field'),
        symbol: yup.string().required('Symbol  is required field'),
        format: yup.string().required('Format name  is required field'),
        default: yup.string()
    })
    const {
        control,
        setValue,
        reset,
        handleSubmit,
        formState: { errors }
    } = useForm({
        defaultValues,
        resolver: yupResolver(addCountryScheme as any),
    })

    // ---- function ---- //

    const toggleAddCountryDrawer = () => setDrawerAction(!drawerAction)

    const editOnClickHandler = async (data: any) => {
        setValue('countryName', data?.original?.name)
        setValue('code', data?.original?.code)
        setValue('symbol', data?.original?.symbol)
        setValue('format', data?.original?.format)
        setValue('default', data?.original?.is_default)
        setDialogTitle('Edit')
        toggleAddCountryDrawer()
        setCountryId(data?.original?.id)
    }

    const deleteOnClickHandler = async (data: any) => {
        setDeleteId(data?.original?.id)
        setShowModel(!showModel)
    }

    const clearFormData = () => {
        reset()
    }

    const addApi = async (data: any) => {
        setLoading(true)

        const payload = {
            name: data?.countryName,
            code: data?.code,
            format: data?.format,
            symbol: data?.symbol,
            is_default: data?.default === "" ? "0" : data?.default
        }
        try {
            const data = await CURRENCY_ADD(payload)
            if (data.code === 200 || data.code === '200') {
                toggleAddCountryDrawer()
                toast.success(data.message)
                clearFormData()
                SetIsSuccess(true)
            } else {
                return toast.error(data.message, {
                    position: 'top-center'
                })
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        } finally {
            setLoading(false)
        }

        return false
    }

    const editApi = async (data: any) => {
        setLoading(true)

        const payload = {
            name: data?.countryName,
            code: data?.code,
            format: data?.format,
            symbol: data?.symbol,
            is_default: data?.default
        }

        try {
            const data = await CURRENCY_EDIT(payload, countryId)
            if (data.code === 200 || data.code === '200') {
                toast.success(data.message)
                toggleAddCountryDrawer()
                clearFormData()
                SetIsSuccess(true)

            } else {
                return toast.error(data.message, {
                    position: 'top-center'
                })
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
                position: 'top-center'
            })
        } finally {
            setLoading(false)
        }

        return false
    }

    const toggleModel = (showdata: any) => {
        setShowModel(showdata)
    }

    const deleteApi = async (deleteIdData: number) => {
        setLoadingDelete(true)
        try {
            const data = await CURRENCY_DELETE(deleteIdData)
            if (data.code === 200 || data.code === '200') {
                toast.success('Record deleted successfully')
                setShowModel(!showModel)
                SetIsSuccess(true)
            } else {
                return toast.error(data.message)
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        } finally {
            setLoadingDelete(false)
        }

        return false
    }

    const statusApi = async (row: any) => {
        try {
            const data = await CURRENCY_STATUS(row.id)
            if (data.code === 200 || data.code === '200') {
                toast.success(data.message)
                SetIsSuccess(true)

            } else {
                return toast.error(data.message)
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }

        return false
    }

    const onSubmit = (data: any) => {
        if (dialogTitle === 'Add') {
            addApi(data)
        } else {
            editApi(data)
        }
    }

    // ---- useEffect ---- //

    useEffect(() => {
        if (isSuccess) {
            setTimeout(() => {
                SetIsSuccess(false)
            }, 10);
        }
    }, [isSuccess])

    useEffect(() => {
        if (!drawerAction) {
            reset()
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [drawerAction])

    useEffect(() => {
        const deleteIdData: string = id as string
        setDeleteId(parseInt(deleteIdData))
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [router.isReady])

    const column = [
        {
            flex: 1,
            headerName: 'Action',
            field: 'action',
            edit: 'edit',
            sortable: false,
            editOnClick: editOnClickHandler,
            deletedCurrency: 'deletedCurrency',
            deletedOnClickCurrency: deleteOnClickHandler
        },
        {
            flex: 1,
            value: 'name',
            headerName: 'country name',
            field: 'name',
            text: 'text'
        },
        {
            flex: 1,
            value: 'code',
            headerName: 'Code',
            field: 'code',
            text: 'text'
        },
        {
            flex: 1,
            value: 'name',
            headerName: 'country name',
            field: 'name',
            text: 'text'
        },
        {
            flex: 1,
            value: 'symbol',
            headerName: 'Symbol',
            field: 'symbol',
            text: 'text'
        },
        {
            flex: 1,
            value: 'format',
            headerName: 'format',
            field: 'format',
            text: 'text'
        },
        {
            flex: 1,
            headerName: 'Status',
            field: 'is_active',
            switchCurrency: 'switchCurrency',
            value: 'is_active',
            value1: 'is_default',
            SwitchonChangeCurrency: statusApi,
        }
    ]

    return (
        <Grid container spacing={6}>
            <Grid item xs={12}>
                <Card>
                    <TableHeader
                        isButton
                        toggle={() => {
                            setDialogTitle('Add')
                            toggleAddCountryDrawer()
                        }}
                        title={true}
                        titleTect="Currency List"
                        ButtonName='Add Currency'
                    />
                    <CommonTable
                        isSuccess={isSuccess}
                        columns={column}
                        endpoint={"v1/admin/currency"}
                    />
                </Card>
            </Grid>
            <Drawer
                open={drawerAction}
                anchor='right'
                variant='temporary'
                onClose={toggleAddCountryDrawer}
                ModalProps={{ keepMounted: true }}
                sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: 400 } } }}
            >
                <DrawerHeader
                    title={`${dialogTitle} Currency`}
                    onClick={() => {
                        clearFormData()
                        toggleAddCountryDrawer()
                    }}
                />
                <Divider sx={{ mb: 6 }} />
                <Box
                    sx={{ p: (theme: { spacing: (arg0: number, arg1: number, arg2: number) => any }) => theme.spacing(0, 6, 6) }}
                >
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <InputControlField checkEValidation={false} label='Country Name *' errors={errors} fieldName='countryName' control={control} />
                        <InputControlField checkEValidation={false} label='Country Code *' errors={errors} fieldName='code' control={control} />
                        <InputControlField label='Symbol *' errors={errors} fieldName='symbol' control={control} />
                        <InputControlField label='Format *' errors={errors} fieldName='format' control={control} />
                        <SwitchControlField label='Default Currency' errors={errors} fieldName='default' control={control} />
                        <Box sx={{ display: 'flex', alignItems: 'center', mt: 4 }}>
                            <Button variant='contained' sx={{ mr: 3 }} color="primary" type='submit' disabled={loading}>
                                {!loading ? dialogTitle === 'Add' ? 'SUBMIT' : 'EDIT' : <span className='loader'></span>}
                            </Button>
                            <Button variant='outlined' color='secondary' onClick={toggleAddCountryDrawer}>
                                Cancel
                            </Button>
                        </Box>
                    </form>
                </Box>
            </Drawer>
            <DeleteDataModel isloading={loadingDelete} showModel={showModel} toggle={toggleModel} onClick={() => deleteApi(deleteId)} />
        </Grid>
    )
}

export default Country
