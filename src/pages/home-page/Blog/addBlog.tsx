import React, { useEffect, useState } from 'react'
import * as yup from 'yup'
import { ADD_BLOG_DETAIL_DATA, BLOG_DETAIL, EDIT_BLOG_DETAIL_DATA, GET_BLOG_CATEGORY_DATA } from 'src/services/AdminServices'
import { Controller, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import {
    Button, Card, Divider, FormControl, FormHelperText,
    Grid,
    Typography
} from '@mui/material'
import Box from '@mui/material/Box'
import { toast } from 'react-hot-toast'
import { appErrors } from 'src/AppConstants'
import { useRouter } from 'next/router'
import SingleFileUpload from 'src/customComponents/Form-Elements/file-upload/singleFile-upload'
import InputControlField from 'src/customComponents/InputControlledField'
import SelectControlField from 'src/customComponents/SelectControlledField'
import dynamic from 'next/dynamic'
import BackArrow from 'src/customComponents/components/back-arrow'

const Editor = dynamic(() => import('src/customComponents/Form-Elements/newEditor'), { ssr: false })

const AddSchema = yup.object().shape({
    title: yup.string().required('Title is required'),
    category_id: yup.string().required('Category is required'),
    sort_order: yup.string().required('Sort Order is required'),
    author: yup.string().required('Author is required'),
    metaTitle: yup.string().required('Meta Title is required'),
    metaDescription: yup.string().required('Meta Description is required'),
    metaKeyWord: yup.string().required('Meta KeyWord is required'),
    shortDescription: yup.string().required('Short Description is required'),
    imageFile: yup.string().required('Image is required'),
    bannerFile: yup.string().required('Banner is required'),
    description: yup.string().required('Description is required'),
})

const EditSchema = yup.object().shape({
    title: yup.string().required('Title is required'),
    category_id: yup.string().required('Category is required'),
    sort_order: yup.string().required('Sort Order is required'),
    author: yup.string().required('Author is required'),
    metaTitle: yup.string().required('Meta Title is required'),
    metaDescription: yup.string().required('Meta Description is required'),
    metaKeyWord: yup.string().required('Meta KeyWord is required'),
    shortDescription: yup.string().required('Short Description is required'),
    description: yup.string().required('Description is required'),
})

const defaultValues = {
    title: '',
    category_id: '',
    author: '',
    metaTitle: '',
    sort_order: '',
    metaDescription: '',
    metaKeyWord: '',
    shortDescription: '',
    imageFile: '',
    bannerFile: '',
    description: '',

}

const AddBlog = () => {

    const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
    const [loading, setLoading] = useState(false)
    const route = useRouter()
    const { blogId }: any = route.query
    const [decodedId, setDecodedId] = useState<any>()
    const [categoryData, setCategoryData] = useState<any>()
    const [blogDetail, setBlogDetail] = useState<any>()

    const [imageFile, setImageFile] = useState(undefined)
    const [imageShow, setImageShow] = useState(undefined)
    const [removeImage, setRemoveImage] = useState('0')

    const [bannerFile, setBannerFile] = useState(undefined)
    const [bannerShow, setBannerShow] = useState(undefined)
    const [removeBanner, setRemoveBanner] = useState('0')

    const [editorData, setEditorData] = useState('<p></p>')

    const {
        control,
        setValue,
        reset,
        handleSubmit,
        formState: { errors }
    } = useForm({
        defaultValues,
        resolver: yupResolver(decodedId ? EditSchema as any : AddSchema as any)
    })

    const handleImageURLs = (e: any) => {
        setImageFile(e)
    }

    const handleBannerURLs = (e: any) => {
        setBannerFile(e)
    }

    const getBlog = async (decodedId: any) => {
        try {
            const data = await BLOG_DETAIL(decodedId);
            if (data?.code === 200 || data?.code === '200') {
                setBlogDetail(data?.data)
                setValue('title', data?.data?.title)
                setValue('category_id', data?.data?.id_category)
                setValue('author', data?.data?.author)
                setValue('metaTitle', data?.data?.meta_title)
                setValue('sort_order', data?.data?.sort_order)
                setValue('metaDescription', data?.data?.meta_description)
                setValue('metaKeyWord', data?.data?.meta_keywords)
                setValue('shortDescription', data?.data?.sort_description)
                setEditorData(data?.data?.description)
                setValue('description', data?.data?.description)
                setImageShow(data?.data?.image_path || undefined)
                setImageFile(data?.data?.image_path)
                setBannerShow(data?.data?.image_path || undefined)
                setBannerFile(data?.data?.image_path)
            } else {
                return toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || 'ERROR');
        }

        return false;
    };

    const getAllMasterDataApi = async () => {
        try {
            const data = await GET_BLOG_CATEGORY_DATA();
            if (data.code === 200 || data.code === '200') {

                const Category = data?.data?.map((item: any) => ({
                    value: item.id,
                    label: item.name,
                }));

                setCategoryData(Category);
            } else {
                toast.error(data.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }
    };

    const addApi = async (data: any) => {

        setLoading(true)

        const payload = {
            image: imageFile,
            banner: bannerFile,
            title: data?.title,
            description: data?.description,
            sort_description: data?.shortDescription,
            meta_title: data?.metaTitle,
            meta_description: data?.metaDescription,
            meta_keywords: data?.metaKeyWord,
            author: data?.author,
            id_category: data?.category_id,
            sort_order: data?.sort_order,
        }

        try {
            const data = await ADD_BLOG_DETAIL_DATA(payload)
            if (data.code === 200 || data.code === '200') {
                toast.success('Blog Add Successfully')
                window.close()
                reset()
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

        const isValidUploadedFile = (file?: { path?: string; preview?: string }) =>
            file &&
            typeof file.path === 'string' &&
            typeof file.preview === 'string' &&
            file.preview.startsWith('blob:');

        const payload = {
            ...(isValidUploadedFile(imageFile) ? { image: imageFile } : { image_id: blogDetail?.id_image }),
            ...(isValidUploadedFile(bannerFile) ? { banner: bannerFile } : { banner_id: blogDetail?.id_banner_image }),
            title: data?.title,
            description: data?.description,
            sort_description: data?.shortDescription,
            meta_title: data?.metaTitle,
            meta_description: data?.metaDescription,
            meta_keywords: data?.metaKeyWord,
            author: data?.author,
            id_category: data?.category_id,
            sort_order: data?.sort_order,
        };

        try {
            const data = await EDIT_BLOG_DETAIL_DATA(payload, decodedId)
            if (data.code === 200 || data.code === '200') {
                toast.success('Edit Successfully')
                window.close()
                reset()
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

    const onSubmit = (data: any) => {
        if (dialogTitle === 'Add') {
            addApi(data)
        } else {
            editApi(data)
        }
    }

    useEffect(() => {
        if (decodedId) {
            getBlog(decodedId);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [decodedId])

    useEffect(() => {
        getAllMasterDataApi()
    }, []);

    useEffect(() => {
        if (blogId) {
            const decoded = Buffer.from(blogId as string, 'base64').toString(
                'utf-8',
            )
            setDecodedId(decoded)
        }
    }, [blogId])

    useEffect(() => {
        if (decodedId) {
            setDialogTitle('Edit')
        }
    }, [decodedId])

    const handleEditorChange = (editor: any) => {
        const data = editor
        setEditorData(data)
    }

    return (
        <Box >
            <form onSubmit={handleSubmit(onSubmit)}>
                <Card sx={{ mt: 2 }}>

                    <Box sx={{ display: 'flex', alignItems: 'center', pl: 4, pr: 2 }}>
                        <BackArrow size='md' />
                        <h2 style={{ marginTop: 10, marginBottom: 10 }}>{decodedId ? 'Edit Blog' : 'Add Blog'}</h2>
                    </Box>

                    <Divider sx={{ my: 2, borderColor: '#d3d3d3' }} />
                    <Box sx={{ px: 5, py: 5 }}>
                        <Grid container columnSpacing={7} rowSpacing={2}>
                            <Grid item xs={4}>
                                <InputControlField
                                    checkEValidation={false}
                                    label='Title *'
                                    errors={errors}
                                    fieldName='title'
                                    control={control}
                                />
                            </Grid>
                            <Grid item xs={4}>
                                <SelectControlField label="Category *" fieldName="category_id" control={control} errors={errors} options={categoryData} />
                            </Grid>
                            <Grid item xs={4}>
                                <InputControlField
                                    checkEValidation={false}
                                    label='Author *'
                                    errors={errors}
                                    fieldName='author'
                                    control={control}
                                />
                            </Grid>
                            <Grid item xs={4}>
                                <InputControlField
                                    checkEValidation={false}
                                    label='Meta Title *'
                                    errors={errors}
                                    fieldName='metaTitle'
                                    control={control}
                                />
                            </Grid>
                            <Grid item xs={4}>
                                <InputControlField
                                    checkEValidation={false}
                                    label='Meta Description *'
                                    errors={errors}
                                    fieldName='metaDescription'
                                    control={control}
                                />
                            </Grid>
                            <Grid item xs={4}>
                                <InputControlField
                                    checkEValidation={false}
                                    label='Meta KeyWord *'
                                    errors={errors}
                                    multiline={true}
                                    fieldName='metaKeyWord'
                                    control={control}
                                />
                            </Grid>
                            <Grid item xs={8}>
                                <InputControlField
                                    checkEValidation={false}
                                    label='Short Description *'
                                    errors={errors}
                                    multiline={true}
                                    fieldName='shortDescription'
                                    control={control}
                                />
                            </Grid>
                            <Grid item xs={4}>
                                <InputControlField
                                    label='Sort Order *'
                                    errors={errors}
                                    multiline={true}
                                    fieldName='sort_order'
                                    control={control}
                                />
                            </Grid>
                            <Grid item xs={6}>
                                <Typography sx={{ color: '#000' }}>Image</Typography>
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
                            </Grid>
                            <Grid item xs={6}>
                                <Typography sx={{ color: '#000' }}>Banner</Typography>
                                <FormControl fullWidth>
                                    <Controller
                                        name='bannerFile'
                                        control={control}
                                        rules={{ required: true }}
                                        render={({ field }: any) => (
                                            <SingleFileUpload
                                                onDrop={(file: any) => {
                                                    setBannerFile(file)
                                                    setBannerShow(file)
                                                    field.onChange(file)
                                                }}
                                                onClick={removeBanner}
                                                imageFile={bannerShow}
                                                uploadedImage={bannerFile}
                                                handleImageURL={handleBannerURLs}
                                                error={Boolean(errors.bannerFile)}
                                                {...field}
                                            />
                                        )}
                                    />
                                    {errors.bannerFile && (
                                        <FormHelperText sx={{ color: 'error.main' }}>
                                            Banner is required field
                                        </FormHelperText>
                                    )}
                                </FormControl>
                            </Grid>
                            <Grid item xs={12} sx={{ mt: 4, mb: 4 }}>
                                <Typography sx={{ color: 'text.secondary' }}>Description</Typography>
                                <FormControl fullWidth sx={{ mb: 4 }}>
                                    <Controller
                                        name='description'
                                        control={control}
                                        rules={{ required: true }}
                                        render={({ field }: any) => (
                                            <Editor
                                                onChange={(value: any) => {
                                                    handleEditorChange(value)
                                                    field.onChange(value)
                                                }}
                                                value={editorData}
                                            />
                                        )}
                                    />
                                    {errors.description && (
                                        <FormHelperText sx={{ color: 'error.main' }}>{errors?.description?.message}</FormHelperText>
                                    )}
                                </FormControl>
                            </Grid>
                        </Grid>
                        <Box sx={{ display: 'flex', justifyContent: 'end', alignItems: 'center', mt: 2 }}>
                            <Button variant='contained' sx={{ mr: 3 }} type='submit' disabled={loading}>
                                {!loading ? dialogTitle === 'Add' ? 'SUBMIT' : 'EDIT' : <span className='loader'></span>}
                            </Button>
                            <Button variant='outlined' color='secondary' onClick={() => window.close()}>
                                Cancel
                            </Button>
                        </Box>
                    </Box>
                </Card>
            </form>
        </Box>
    )
}

export default AddBlog
