/* eslint-disable react-hooks/exhaustive-deps */
import {
    Grid, Card, Drawer, Button
} from '@mui/material'
import { useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import { useForm } from 'react-hook-form'
import { toast } from 'react-hot-toast'
import { appErrors } from 'src/AppConstants'
import DeleteDataModel from 'src/customComponents/delete-model'
import { useRouter } from 'next/router'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import InputControlField from 'src/customComponents/InputControlledField'
import { ADD_BLOG_DATA, DELETE_BLOG_DATA, EDIT_BLOG_DATA, STATUS_BLOG_DATA } from 'src/services/AdminServices'
import TableHeader from 'src/customComponents/data-table/header'
import CommonTable from 'src/customComponents/data-table/material-react-table'

const Schema = yup.object().shape({
    name: yup.string().required('Category Name is required'),
    sortOrder: yup
        .number()
        .typeError('Category Sort Order is required')
        .required('Category Sort Order is required'),
})

const defaultValues = {
    name: '',
    sortOrder: '',
}

const Blog = () => {
    const [drawerAction, setDrawerAction] = useState(false)
    const [editId, setEditId] = useState('')
    const [deleteId, setDeleteId] = useState(0)
    const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
    const [showModel, setShowModel] = useState(false)
    const [loading, setLoading] = useState(false)
    const [loadingDelete, setLoadingDelete] = useState(false)
    const [isSuccess, SetIsSuccess] = useState<boolean>(false)

    const router = useRouter()
    const { id } = router.query

    const {
        control,
        setValue,
        reset,
        handleSubmit,
        formState: { errors }
    } = useForm({
        defaultValues,
        resolver: yupResolver(Schema as any)
    })

    // ****** GETALL API ****** //

    const toggleAddDepartmentDrawer = () => {
        setDrawerAction(!drawerAction)
    }

    const addApi = async (data: any) => {
        const payload = {
            name: data?.name,
            sort_order: data?.sortOrder,
        }
        try {
            const data = await ADD_BLOG_DATA(payload)
            if (data.code === 200 || data.code === '200') {
                toggleAddDepartmentDrawer()
                toast.success('Blog Category Add Successfully')
                clearFormDataHandler()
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

    const editApi = async (data: any) => {
        setLoading(true)
        const payload = {
            name: data?.name,
            sort_order: data?.sortOrder,
        }

        try {
            const data = await EDIT_BLOG_DATA(payload, editId)
            if (data.code === 200 || data.code === '200') {
                toast.success('Edit Successfully')
                toggleAddDepartmentDrawer()
                clearFormDataHandler()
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
            const data = await DELETE_BLOG_DATA(deleteIdData)
            if (data.code === 200 || data.code === '200') {
                toast.success(data.message)
                setShowModel(!showModel)
                SetIsSuccess(true)
            } else {
                return toast.error(data.message)
            }
        } catch (error) { }
        finally {
            setLoadingDelete(false)
        }
    }

    const statusApi = async (row: any) => {

        try {
            const data = await STATUS_BLOG_DATA(row.id)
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

    const editOnClickHandler = async (data: any) => {
        setEditId(data?.original?.id)
        setValue('name', data?.original?.name)
        setValue('sortOrder', data?.original?.sort_order)
        setDialogTitle('Edit')
        toggleAddDepartmentDrawer()
    }

    const deleteOnClickHandler = async (data: any) => {
        setDeleteId(data?.original?.id)
        setShowModel(!showModel)
    }

    const clearFormDataHandler = () => {
        reset()
    }

    const column = [
        {
            flex: 0.5,
            headerName: 'Action',
            field: 'action',
            edit: 'edit',
            editOnClick: editOnClickHandler,
            deleted: 'deleted',
            deletedOnClick: deleteOnClickHandler
        },
        {
            flex: 0.5,
            value: 'name',
            headerName: 'Category Name',
            field: 'name',
            text: 'text'
        },
        {
            flex: 1,
            value: 'slug',
            headerName: 'Category Slug',
            field: 'slug',
            text: 'text'
        },
        {
            flex: 1,
            value: 'sort_order',
            headerName: 'Category sortOrder',
            field: 'sort_order',
            text: 'text'
        },
        {
            flex: 0.5,
            headerName: 'status',
            field: 'status',
            switch: 'switch',
            value: 'is_active',
            SwitchonChange: statusApi
        }
    ]

    const onSubmit = (data: any) => {
        if (dialogTitle === 'Add') {
            addApi(data)
        } else {
            editApi(data)
        }
    }

    useEffect(() => {
        const deleteIdData: string = id as string
        setDeleteId(parseInt(deleteIdData))
    }, [router.isReady])

    useEffect(() => {
        if (!drawerAction) {
            reset()
        }
    }, [drawerAction])

    useEffect(() => {
        if (isSuccess) {
            setTimeout(() => {
                SetIsSuccess(false)
            }, 10);
        }
    }, [isSuccess])

    return (
        <Grid container spacing={6}>
            <Grid item xs={12}>
                <Card>
                    <TableHeader
                        isButton
                        toggle={() => {
                            setDialogTitle('Add')
                            clearFormDataHandler()
                            toggleAddDepartmentDrawer()
                        }}
                        title={true}
                        titleTect="Blog Category"
                        ButtonName='Add Category'
                    />
                    <CommonTable
                        height={"300px"}
                        minheight={"300px"}
                        isSuccess={isSuccess}
                        columns={column}
                        endpoint={"v1/admin/blog-category"}
                    />
                </Card>
            </Grid>
            <Drawer
                open={drawerAction}
                anchor='right'
                variant='temporary'
                onClose={toggleAddDepartmentDrawer}
                ModalProps={{ keepMounted: true }}
                sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: 400 } } }}
            >
                <DrawerHeader
                    title={`${dialogTitle} Blog Category`}
                    onClick={() => {
                        clearFormDataHandler()
                        toggleAddDepartmentDrawer()
                    }}
                    tabBar
                />
                <Box sx={{ p: theme => theme.spacing(0, 6, 6) }}>
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <InputControlField
                            checkEValidation={false}
                            label='Category Name *'
                            maxLength={60}
                            errors={errors}
                            fieldName='name'
                            control={control}
                        />
                        <InputControlField
                            label='Category Sort Order *'
                            maxLength={60}
                            errors={errors}
                            fieldName='sortOrder'
                            control={control}
                            type="number"
                        />
                        <Box sx={{ display: 'flex', alignItems: 'center', mt: 4 }}>
                            <Button variant='contained' sx={{ mr: 3 }} type='submit' disabled={loading}>
                                {!loading ? dialogTitle === 'Add' ? 'SUBMIT' : 'EDIT' : <span className='loader'></span>}
                            </Button>
                            <Button variant='outlined' color='secondary' onClick={toggleAddDepartmentDrawer}>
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

export default Blog
