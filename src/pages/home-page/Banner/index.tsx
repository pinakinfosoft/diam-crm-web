/* eslint-disable react-hooks/exhaustive-deps */
import {
    Grid, Card, Drawer, Button, FormControl, FormHelperText
} from '@mui/material'
import { useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'react-hot-toast'
import { appErrors } from 'src/AppConstants'
import DeleteDataModel from 'src/customComponents/delete-model'
import { useRouter } from 'next/router'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import SingleFileUpload from 'src/customComponents/Form-Elements/file-upload/singleFile-upload'
import InputControlField from 'src/customComponents/InputControlledField'
import { ADD_BANNER_DATA, DELETE_BANNER_DATA, EDIT_BANNER_DATA, STATUS_BANNER_DATA } from 'src/services/AdminServices'
import SelectControlField from 'src/customComponents/SelectControlledField'
import TableHeader from 'src/customComponents/data-table/header'
import CommonTable from 'src/customComponents/data-table/material-react-table'

const Schema = yup.object().shape({
    imageFile: yup.string().required('Image is required'),
    title: yup.string().required('Title is required'),
    subTitle: yup.mixed().nullable(),
    buttonNane: yup.string().required('Button Name is required'),
    buttonLink: yup.string().required('Button Link is required'),
    align: yup.string().required('Align Content is required')
})

const defaultValues = {
    imageFile: '',
    title: '',
    subTitle: '',
    buttonNane: '',
    buttonLink: '',
    align: ''
}

const Banner = () => {
    const [drawerAction, setDrawerAction] = useState(false)
    const [editId, setEditId] = useState('')
    const [deleteId, setDeleteId] = useState(0)
    const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
    const [showModel, setShowModel] = useState(false)
    const [imageFile, setImageFile] = useState(undefined)
    const [imageShow, setImageShow] = useState(undefined)
    const [removeImage, setRemoveImage] = useState('0')
    const [loading, setLoading] = useState(false)
    const [loadingDelete, setLoadingDelete] = useState(false)
    const [isSuccess, SetIsSuccess] = useState<boolean>(false)

    const router = useRouter()
    const { id } = router.query
    const Align = [
        {
            value: 'left',
            label: 'left',
        },
        {
            value: 'right',
            label: 'right',
        }
    ]
    const serviceType = 'banner'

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
        if (drawerAction === false) {
            setRemoveImage('1')
        } else {
            setRemoveImage('0')
        }
        setDrawerAction(!drawerAction)
    }

    const addApi = async (data: any) => {

        const payload = {
            title: data?.title,
            sub_title: data?.subTitle,
            section_type: serviceType,
            image: imageFile,
            button_color: data?.buttonNane,
            link: data?.buttonLink,
            alignment: data?.align
        }

        setLoading(true)
        try {
            const data = await ADD_BANNER_DATA(payload)
            if (data.code === 200 || data.code === '200') {
                toggleAddDepartmentDrawer()
                toast.success('Banner Add Successfully')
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
            title: data?.title,
            sub_title: data?.subTitle,
            section_type: serviceType,
            image: imageFile,
            button_color: data?.buttonNane,
            link: data?.buttonLink,
            alignment: data?.align
        }

        try {
            const data = await EDIT_BANNER_DATA(payload, editId)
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
            const data = await DELETE_BANNER_DATA(deleteIdData)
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
            const data = await STATUS_BANNER_DATA(row.id)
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
        setValue('title', data?.original?.title)
        setValue('subTitle', data?.original?.sub_title)
        setValue('buttonNane', data?.original?.button_color)
        setValue('buttonLink', data?.original?.link)
        setValue('imageFile', data?.original?.image_path)
        setImageShow(data?.original?.image_path)
        setImageFile(data?.original?.image_path)
        setValue('align', data?.original?.alignment)
        setDialogTitle('Edit')
        toggleAddDepartmentDrawer()
    }

    const deleteOnClickHandler = async (data: any) => {
        setDeleteId(data?.original?.id)
        setShowModel(!showModel)
    }

    const clearFormDataHandler = () => {
        reset()
        setImageShow(undefined)
        setImageFile(undefined)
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
            value: 'image_path',
            headerName: 'Image',
            field: 'Image',
            avatarsService: 'avatarsService',
        },
        {
            flex: 0.5,
            value: 'title',
            headerName: 'Title',
            field: 'title',
            text: 'text'
        },
        {
            flex: 1,
            value: 'sub_title',
            headerName: 'Sub Title',
            field: 'sub_title',
            text: 'text'
        },
        {
            flex: 1,
            value: 'button_color',
            headerName: 'Button Color',
            field: 'button_color',
            text: 'text'
        },
        {
            flex: 1,
            value: 'link',
            headerName: 'Button Link',
            field: 'link',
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

    const handleImageURLs = (e: any) => {
        setImageFile(e)
    }


    useEffect(() => {
        const deleteIdData: string = id as string
        setDeleteId(parseInt(deleteIdData))
    }, [router.isReady])

    useEffect(() => {
        if (!drawerAction) {
            reset()
            setImageFile(undefined)
            setImageShow(undefined)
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
                        titleTect="Banner"
                        ButtonName='Add Banner'
                    />
                    <CommonTable
                        height={"300px"}
                        minheight={"300px"}
                        isSuccess={isSuccess}
                        columns={column}
                        endpoint={"v1/admin/home-page-section/banner"}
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
                    title={`${dialogTitle} Banner`}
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
                            label='Title *'
                            maxLength={60}
                            errors={errors}
                            fieldName='title'
                            control={control}
                        />
                        <InputControlField
                            checkEValidation={false}
                            label='Sub Title'
                            maxLength={60}
                            errors={errors}
                            fieldName='subTitle'
                            control={control}
                        />
                        <InputControlField
                            checkEValidation={false}
                            label='Button Nane *'
                            maxLength={60}
                            errors={errors}
                            fieldName='buttonNane'
                            control={control}
                        />
                        <InputControlField
                            checkEValidation={false}
                            label='Button Link *'
                            maxLength={60}
                            errors={errors}
                            fieldName='buttonLink'
                            control={control}
                        />
                        <SelectControlField label="Align *" fieldName="align" control={control} errors={errors} options={Align} />
                        <FormControl fullWidth >
                            <Controller
                                name='imageFile'
                                control={control}
                                rules={{ required: true }}
                                render={({ field }: any) => (
                                    <SingleFileUpload
                                        onDrop={(file: any) => {
                                            setImageFile(file)
                                            setImageShow(file)
                                            field.onChange(file)
                                        }}
                                        onClick={removeImage}
                                        imageFile={imageShow}
                                        uploadedImage={imageFile}
                                        handleImageURL={handleImageURLs}
                                        error={Boolean(errors.imageFile)}
                                        {...field}
                                    />
                                )}
                            />
                            {errors.imageFile && (
                                <FormHelperText sx={{ color: 'error.main' }}>Image is required field</FormHelperText>
                            )}
                        </FormControl>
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

export default Banner
