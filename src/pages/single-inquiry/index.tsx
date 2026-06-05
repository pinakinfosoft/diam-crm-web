import { Box, Button, Dialog, DialogActions, CardMedia, DialogContent, DialogTitle, Drawer, Grid, Paper, Slide, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material'
import { Card, CardHeader, Divider } from '@mui/material'
import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { appErrors } from 'src/AppConstants'
import { EDIT_ADMIN_COMMENTS_INQUIRY } from 'src/services/AdminServices'
import InputControlField from 'src/customComponents/InputControlledField'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import cartField from '../../../public/Json/cart-field.json'
import CommonTable from 'src/customComponents/data-table/material-react-table'
import TableHeader from 'src/customComponents/data-table/header'

const SingleInquiry = () => {

    // ---- state ---- //
    const [drawerAction, setDrawerAction] = useState(false)
    const [viewData, setViewData] = useState<any>()
    const [open, setOpen] = useState<any>(false);
    const [editId, setEditId] = useState<any>()
    const [isSuccess, SetIsSuccess] = useState<boolean>(false)

    // ---- const ---- //
    let timer: any
    const schema = yup.object().shape({
        admin_comments: yup.string(),
    });
    const defaultValues = {
        admin_comments: '',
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

    const toggleWishlistDrawer = () => {
        setDrawerAction(!drawerAction)
    }

    const viewOnClickHandler = (data: any) => {
        const view = data
        delete view.id
        delete view.created_at
        setViewData(view)
        setDrawerAction(true)
    }

    const inputOnclick = (value: any) => {
        setValue('admin_comments', value?.original?.admin_comments)
        setEditId(value?.original?.id)
    }

    const onSubmit = async (data: any) => {

        const payload = {
            "admin_comments": data?.admin_comments
        }
        try {
            const data = await EDIT_ADMIN_COMMENTS_INQUIRY(payload, editId)
            if (data.code === 200 || data.code === '200') {
                toast.success('Admin Comments Edited Successfully')
                setOpen(false)
                setEditId('')
                SetIsSuccess(true)
            } else {
                return toast.error(data.message)
            }
        } catch (e: any) {
            toast.error(e?.data?.error || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }

        return false
    };

    const handleClose = () => {
        setOpen(false);
        reset()
        setEditId('')
    };

    // ---- useeffect ---- //

    useEffect(() => {
        if (editId) {
            setOpen(true)
        }
    }, [editId])

    useEffect(() => {
        if (isSuccess) {
            setTimeout(() => {
                SetIsSuccess(false)
            }, 10);
        }
    }, [isSuccess])

    // column
    const column = [
        {
            width: 200,
            value: 'action',
            headerName: 'action',
            field: 'action',
            view: 'view',
            sortable: false,
            viewOnClick: viewOnClickHandler
        },
        {
            width: 150,
            value: 'product',
            value1: 'stock_id',
            headerName: 'stock id',
            field: 'product_id',
            objectText: 'objectText'
        },
        {
            width: 350,
            value: 'full_name',
            headerName: 'Full Name',
            field: 'full_name',
            text: 'text'
        },
        {
            width: 175,
            value: 'phone_number',
            headerName: 'phone number',
            field: 'phone_number',
            text: 'text'
        },
        {
            width: 150,
            value: 'email',
            headerName: 'email',
            field: 'email',
            text: 'text'
        },
        {
            width: 250,
            value: 'message',
            headerName: 'message',
            field: 'message',
            text: 'text'
        },
        {
            width: 250,
            value: 'admin_comments',
            headerName: 'admin_comments',
            field: 'admin_comments',
            admin_comments: 'admin_comments',
            adminCommentsOnClick: inputOnclick
        }
    ]

    return (
        <>
            <Grid container spacing={6}>
                <Grid item xs={12}>
                    <Card>
                        <TableHeader
                            title={true}
                            titleTect="Single Inquiry List"
                        />
                        <CommonTable
                            columns={column}
                            isSuccess={isSuccess}
                            endpoint={"v1/admin/single-inquiry"}
                        />
                    </Card>
                </Grid>
            </Grid>

            <Dialog
                open={open}
                TransitionComponent={Slide}
                keepMounted
                onClose={handleClose}
                aria-describedby="alert-dialog-slide-description"
                sx={{
                    maxHeight: 420,
                    overflow: 'auto',
                }}
            >
                <form onSubmit={handleSubmit(onSubmit)}>
                    <DialogTitle>{"Edit Admin Comments"}</DialogTitle>
                    <Divider sx={{ mt: 2, mb: '0 !important' }} />
                    <DialogContent>
                        <InputControlField checkEValidation={false} multiline={true} label='Admin Comments' errors={errors} fieldName='admin_comments' control={control} />
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={handleClose}>Cancel</Button>
                        <Button type="submit" variant="contained">
                            Add
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>

            <Drawer
                open={drawerAction}
                anchor='right'
                variant='temporary'
                onClose={toggleWishlistDrawer}
                ModalProps={{ keepMounted: true }}
                sx={{ '& .MuiDrawer-paper': { width: { xs: 600, sm: 500 } } }}
            >
                <Box sx={{ padding: 0 }}>
                    <Typography
                        variant='h5'
                        sx={{ mb: 2, cursor: 'pointer', marginLeft: 5, marginTop: 5, marginBottom: 5 }}
                        onClick={toggleWishlistDrawer}
                    >
                        Inquiry Detail
                    </Typography>
                    <Divider />

                    <Box sx={{ mb: 2 }}>
                        <TableContainer component={Paper} sx={{ mt: 1 }}>
                            <Table>
                                <TableBody>
                                    <TableRow>
                                        <TableCell sx={{ minWidth: '125px' }}><strong>Full Name:</strong></TableCell>
                                        <TableCell sx={{ minWidth: '125px' }}>{viewData?.full_name}</TableCell>
                                    </TableRow>
                                    <TableRow>
                                        <TableCell><strong>Email:</strong></TableCell>
                                        <TableCell>{viewData?.email}</TableCell>
                                    </TableRow>
                                    <TableRow>
                                        <TableCell><strong>Phone Number:</strong></TableCell>
                                        <TableCell>{viewData?.phone_number}</TableCell>
                                    </TableRow>
                                    <TableRow>
                                        <TableCell><strong>Message :</strong></TableCell>
                                        <TableCell>{viewData?.message}</TableCell>
                                    </TableRow>
                                    <TableRow>
                                        <TableCell><strong>Admin Comments :</strong></TableCell>
                                        <TableCell sx={{
                                            wordWrap: 'break-word',
                                            whiteSpace: 'normal',
                                            maxWidth: '350px',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            display: 'block',
                                        }}>{viewData?.admin_comments}</TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Box>

                    <Grid margin={5}>
                        <Card>
                            <CardMedia
                                component='img'
                                alt='Wishlist Image'
                                height='full'
                                image={viewData?.product?.image}
                                title='Wishlist Image'
                                sx={{ borderRadius: 1 }}
                                onError={e => {
                                    e.preventDefault()
                                    const targetElement = e.target as HTMLImageElement
                                    targetElement.src = '/images/diamond-animation.gif'
                                }}
                            />
                        </Card>
                    </Grid>

                    {viewData && (
                        <Table>
                            <TableBody>
                                {viewData?.product &&
                                    cartField.field.map((t: any) => (
                                        <TableRow key={t.title}>
                                            <TableCell
                                                sx={{
                                                    textTransform: 'capitalize',
                                                    fontWeight: 700
                                                }}
                                            >
                                                {t.title.replaceAll('_', ' ')}
                                            </TableCell>
                                            <TableCell style={{ wordWrap: 'break-word', whiteSpace: 'normal' }}>
                                                {viewData?.product?.[t.field] === null
                                                    ? '-'
                                                    : t.field === 'rate'
                                                        ? viewData?.product?.[t.field].toFixed(2)
                                                        : viewData?.product?.[t.field]}
                                            </TableCell>
                                        </TableRow>
                                    ))}

                                <TableRow>
                                    <TableCell
                                        sx={{
                                            textTransform: 'capitalize',
                                            fontWeight: 700
                                        }}
                                    >
                                        Video Link
                                    </TableCell>
                                    <TableCell
                                        sx={{
                                            wordWrap: 'break-word',
                                            whiteSpace: 'normal',
                                            maxWidth: '325px',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            display: 'block',
                                        }}
                                    >
                                        <a href={viewData?.product?.video} target='_blank' rel='noopener noreferrer'>
                                            {viewData?.product?.video ? viewData?.product?.video : '-'}
                                        </a>
                                    </TableCell>
                                </TableRow>
                                <TableRow>
                                    <TableCell
                                        sx={{
                                            textTransform: 'capitalize',
                                            fontWeight: 700
                                        }}
                                    >
                                        Certificate Link
                                    </TableCell>
                                    <TableCell>
                                        <a href={viewData?.product?.certificate} target='_blank' rel='noopener noreferrer'>
                                            {viewData?.product?.certificate ? viewData?.product?.certificate : '-'}
                                        </a>
                                    </TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    )}
                </Box>
            </Drawer>
        </>
    )
}

export default SingleInquiry
