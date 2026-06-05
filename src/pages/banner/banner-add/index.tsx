// ** MUI Imports
import { Icon } from '@iconify/react'
import { CardContent, CardHeader, Grid, Card, Button, Typography, FormControl, FormHelperText } from '@mui/material'
import * as yup from 'yup'
import { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'react-hot-toast'
import Router, { useRouter } from 'next/router'
import { appErrors, DEFAULT_STATUS_CODE_SUCCESS, FIELD_REQUIRED } from 'src/AppConstants'
import { ADD_BANNER, EDIT_BANNER, GET_BANNER_AS_PER_ID } from 'src/services/AdminServices'
import SingleFileUpload from 'src/customComponents/Form-Elements/file-upload/singleFile-upload'
import Input from 'src/customComponents/Form-Elements/inputField'
import { yupResolver } from '@hookform/resolvers/yup'

interface FormType {
  title: string
  link: string
  imageFile: any
  buttonName: string
  content: string
}

const schema = yup.object().shape({
  title: yup.string().required('Title is Required'),
  link: yup.string().required('Link is Required'),
  buttonName: yup.string().required('Button Name is Required'),
  content: yup.string().required('Content is Required'),
  imageFile: yup.mixed().required('Image is Required')
})

const AddEditBanner = () => {
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
  const [imageFile, setImageFile] = useState<any>('')
  const [removeimage, setRemoveImage] = useState('0')
  const [imageShow, setImageShow] = useState(undefined)
  const [imageError, SetImageError] = useState<boolean>(false)

  const router = useRouter()
  const { id } = router.query

  const defaultValues = {
    title: '',
    buttonName: '',
    content: '',
    link: '',
    imageFile: imageFile
  }

  const {
    setValue,
    reset,
    control,
    handleSubmit,
    clearErrors,
    formState: { errors }
  } = useForm<FormType>({
    defaultValues,
    resolver: yupResolver(schema)
  })

  const getApi = async (id: any) => {
    if (id) {
      try {
        const data = await GET_BANNER_AS_PER_ID(id)
        if (data?.code === 200 || data?.code === '200') {
          setValue('title', data?.data?.title)
          setValue('buttonName', data?.data?.button_name)
          setValue('content', data?.data?.content)
          setValue('link', data?.data?.link)
          setImageShow(data?.data?.image_path)
        }
      } catch (e: any) {
        toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
          position: 'top-center'
        })
      }
    }
  }

  useEffect(() => {
    getApi(id)
    if (id) {
      setDialogTitle('Edit')
    }
  }, [router?.query])

  // ****** ADD API
  const addBannerApi = async (data: FormType) => {
    const formData = new FormData()

    formData.append('title', data.title)
    formData.append('button_name', data.buttonName)
    formData.append('content', data.content)
    formData.append('link', data.link)
    if (imageFile) {
      formData.append('image', imageFile || '')
    }

    try {
      const data = await ADD_BANNER(formData)
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        toast.success(data.message)
        clearFormDataHandler()
        window.close()
      } else {
        return toast.error(data.message, {
          position: 'top-center'
        })
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
        position: 'top-center'
      })
    }

    return false
  }

  // ****** Edit API
  const editBannerApi = async (data: FormType) => {
    const formData = new FormData()
    formData.append('title', data.title)
    formData.append('button_name', data.buttonName)
    formData.append('content', data.content)
    formData.append('link', data.link)
    if (imageFile) {
      formData.append('image', imageFile)
    }

    try {
      const data = await EDIT_BANNER(formData, id)
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        toast.success(data.message)
        clearFormDataHandler()
        router.push('/banner/banner-list')
      } else {
        return toast.error(data.message, {
          position: 'top-center'
        })
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }

    return false
  }

  const clearFormDataHandler = () => {
    reset()
  }

  const onSubmit = (data: any) => {
    if ((dialogTitle === 'Add' && !imageFile) || (dialogTitle === 'Edit' && !imageShow)) {
      SetImageError(true)

      return
    }

    if (dialogTitle === 'Add') {
      addBannerApi(data)
    } else {
      editBannerApi(data)
    }
  }

  useEffect(() => {
    if ((dialogTitle === 'Add' && imageFile) || (dialogTitle === 'Edit' && imageShow)) {
      SetImageError(false)
    }
  }, [(dialogTitle === 'Add' && imageFile) || (dialogTitle === 'Edit' && imageShow)])

  const handleImageURLs = (e: any) => {
    setImageFile(e)
  }

  useEffect(() => {
    clearErrors(['title', 'buttonName', 'content', 'link', 'imageFile'])
    if (dialogTitle === 'Add') {
      setImageFile([])
      setImageShow(undefined)
    }
  }, [dialogTitle === 'Add'])

  return (
    <>
      <Button variant='contained' sx={{ mb: 4, mt: -2, '& svg': { mr: 2 } }} onClick={() => Router.back()}>
        <Icon icon='material-symbols:arrow-back-rounded' />
        Back
      </Button>
      <Card>
        <CardContent>
          <CardHeader sx={{ mt: -5, ml: -5 }} title={`${dialogTitle} Banner`}></CardHeader>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <Controller
                    name='title'
                    control={control}
                    rules={{ required: true }}
                    render={({ field: { value, onChange, onBlur } }) => (
                      <Input
                        label='Title'
                        fullWidth
                        sx={{ mb: 4, mt: 4 }}
                        value={value}
                        onChange={onChange}
                        onBlur={onBlur}
                        error={Boolean(errors.title)}
                      />
                    )}
                  />
                  {errors.title && typeof errors.title.message === 'string' && (
                    <FormHelperText sx={{ color: 'error.main', mt: '-10px' }}>{errors.title.message}</FormHelperText>
                  )}
                </FormControl>
              </Grid>

              <Grid item xs={6}>
                <FormControl fullWidth>
                  <Controller
                    name='buttonName'
                    control={control}
                    rules={{ required: true }}
                    render={({ field: { value, onChange, onBlur } }) => (
                      <Input
                        label='Button Name'
                        fullWidth
                        sx={{ mb: 4, mt: 4 }}
                        value={value}
                        onChange={onChange}
                        onBlur={onBlur}
                        error={Boolean(errors.buttonName)}
                      />
                    )}
                  />
                  {errors.buttonName && typeof errors.buttonName.message === 'string' && (
                    <FormHelperText sx={{ color: 'error.main', mt: '-10px' }}>
                      {errors.buttonName.message}
                    </FormHelperText>
                  )}
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <Controller
                    name='content'
                    control={control}
                    rules={{ required: true }}
                    render={({ field: { value, onChange, onBlur } }) => (
                      <Input
                        label='Content'
                        fullWidth
                        sx={{ mb: 4, mt: 4 }}
                        value={value}
                        onChange={onChange}
                        onBlur={onBlur}
                        error={Boolean(errors.content)}
                      />
                    )}
                  />
                  {errors.content && typeof errors.content.message === 'string' && (
                    <FormHelperText sx={{ color: 'error.main', mt: '-10px' }}>{errors.content.message}</FormHelperText>
                  )}
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <Controller
                    name='link'
                    control={control}
                    rules={{ required: true }}
                    render={({ field: { value, onChange, onBlur } }) => (
                      <Input
                        label='Link'
                        fullWidth
                        sx={{ mb: 4, mt: 4 }}
                        value={value}
                        onChange={onChange}
                        onBlur={onBlur}
                        error={Boolean(errors.link)}
                      />
                    )}
                  />
                  {errors.link && typeof errors.link.message === 'string' && (
                    <FormHelperText sx={{ color: 'error.main', mt: '-10px' }}>{errors.link.message}</FormHelperText>
                  )}
                </FormControl>
              </Grid>

              <Grid item xs={12}>
                <>
                  <SingleFileUpload
                    onDrop={(file: any) => {
                      setImageFile(file)
                      setImageShow(file)
                    }}
                    onClick={removeimage}
                    imageFile={imageShow}
                  />
                  {imageError === true && (
                    <FormHelperText sx={{ color: 'error.main' }}>Image is required</FormHelperText>
                  )}
                </>
              </Grid>

              <Grid item xs={12} sm={12} sx={{ display: 'flex', justifyContent: 'end', mt: 4 }}>
                <Button variant='contained' sx={{ mr: 3 }} type='submit'>
                  {dialogTitle === 'Add' ? 'SUBMIT' : 'EDIT'}
                </Button>
              </Grid>
            </Grid>
          </form>
        </CardContent>
      </Card>
    </>
  )
}

export default AddEditBanner
