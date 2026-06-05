import { yupResolver } from '@hookform/resolvers/yup'
import { Grid, Box, Card, CardHeader, Divider, FormControl, FormHelperText, Button } from '@mui/material'
import React, { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import SingleFileUpload from 'src/customComponents/Form-Elements/file-upload/singleFile-upload'
import InputControlField from 'src/customComponents/InputControlledField'
import { EDIT_SECTION_DATA, GET_SECTION_DATA } from 'src/services/AdminServices'
import * as yup from 'yup'

const Schema = yup.object().shape({
    title: yup.string().required('Title is required'),
    order: yup.string().required('Order is required'),
    imageFile: yup.mixed().required('Image is required'),
})

const defaultValues = {
    title: '',
    order: '',
    imageFile: '',
}

const GallerySection = ({ fetchId, submitId }: { fetchId: number; submitId: number }) => {
    const [loading, setLoading] = useState(false)
    const [imageFile, setImageFile] = useState<any>(undefined)
    const [imageShow, setImageShow] = useState(undefined)

    const serviceType = 'diamond_shape'

    const {
        control,
        setValue,
        handleSubmit,
        formState: { errors }
    } = useForm({
        defaultValues,
        resolver: yupResolver(Schema as any)
    })

    const fetchData = async () => {
        try {
            const response = await GET_SECTION_DATA(fetchId)
            if (response?.code === 200) {
                const data = response?.data
                setValue('title', data?.title || '')
                setValue('order', data?.sort_order || '')
                setImageFile(data?.image_path || '')
                setImageShow(data?.image_path || '')
            }
        } catch (error) {
            toast.error('Error fetching data')
        }
    }

    const editApi = async (data: any) => {
        setLoading(true)

        const formData = new FormData()
        formData.append('title', data.title)
        formData.append('sort_order', data.order)
        formData.append('image', imageFile)
        formData.append('section_type', serviceType)

        try {
            const response = await EDIT_SECTION_DATA(formData, submitId)
            if (response?.code === 200) {
                toast.success('Updated Successfully')
                fetchData()
            } else {
                toast.error('Update failed')
            }
        } catch (error) {
            toast.error('Error updating data')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [fetchId])

    return (
        <Grid container spacing={6} >
            <Grid item xs={12}>
                <Card>
                    <Grid container spacing={3} sx={{ p: 5 }}>
                        <Grid item xs={12}>
                            <InputControlField checkEValidation={false} label='Title *' fieldName='title' control={control} errors={errors} />
                        </Grid>
                        <Grid item xs={12}>
                            <InputControlField label='Order *' fieldName='order' control={control} errors={errors} />
                        </Grid>
                        <Grid item xs={12}>
                            <FormControl fullWidth>
                                <Controller
                                    name='imageFile'
                                    control={control}
                                    render={({ field }) => (
                                        <SingleFileUpload
                                            onDrop={(file: any) => {
                                                setImageFile(file)
                                                setImageShow(file)
                                                field.onChange(file)
                                            }}
                                            imageFile={imageShow}
                                            uploadedImage={imageFile}
                                            error={Boolean(errors.imageFile)}
                                            {...field}
                                        />
                                    )}
                                />
                                {errors.imageFile && <FormHelperText error>Image is required</FormHelperText>}
                            </FormControl>
                        </Grid>
                        <Grid item xs={12}>
                            <Box sx={{ display: 'flex', justifyContent: 'end', mt: 4 }}>
                                <Button onClick={handleSubmit(editApi)} variant='contained' disabled={loading}>
                                    {loading ? <span className='loader'></span> : 'EDIT'}
                                </Button>
                            </Box>
                        </Grid>
                    </Grid>
                </Card>
            </Grid>
        </Grid>
    )
}

export default GallerySection
