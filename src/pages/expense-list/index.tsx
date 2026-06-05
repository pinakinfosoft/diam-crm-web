/* eslint-disable react-hooks/exhaustive-deps */
// ---- MUI Imports ---- //
import { Divider, Grid, Card, Drawer, Button, Typography } from '@mui/material'
import { useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import { toast } from 'react-hot-toast'
import { appErrors } from 'src/AppConstants'
import { useForm } from 'react-hook-form'
import {
  ADD_EXPANSE,
  EDIT_EXPANSE,
  DELETE_EXPANSE,
  GET_SINGLE_MASTER,
  COMPANY_LIST
} from 'src/services/AdminServices'
import { useRouter } from 'next/router'
import { yupResolver } from '@hookform/resolvers/yup'
import DeleteDataModel from 'src/customComponents/delete-model'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import TableHeader from 'src/customComponents/data-table/header'
import * as yup from 'yup'
import InputControlField from 'src/customComponents/inputControlField'
import AutocompleteControlField from 'src/customComponents/SelectControlledField'
import DateControlField from 'src/customComponents/dateControlledField'
import FileUploadControlField from 'src/customComponents/FileUploadControlField'
import CommonTable from 'src/customComponents/data-table/material-react-table'
import { localStorageUtils } from 'src/utils/localStorageUtils'

const defaultValues = {
  category: '',
  amount: '',
  payee: '',
  description: '',
  date: '',
  company_id: '',
  file: null
}

const Expense = () => {

  // ---- State ---- //
  const [drawerAction, setDrawerAction] = useState(false)
  const [expenseId, setExpenseId] = useState('')
  const [deleteId, setDeleteId] = useState(0)
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
  const [showModel, setShowModel] = useState(false)
  const [isSuccess, setIsSuccess] = useState<boolean>(false)
  const [loadingDelete, setLoadingDelete] = useState(false)
  const [loading, setLoading] = useState(false)
  const [categoryOptions, setCategoryOptions] = useState([])
  const [companyOptions, setCompanyOptions] = useState([])
  const [existingFileUrl, setExistingFileUrl] = useState<string>('')

  // ---- Const ---- //
  const router = useRouter()
  const { id } = router.query
  const IMAGE_ENDPOINT = process.env.NEXT_PUBLIC_IMG_ENDPOINT || ''
  const userRole = localStorageUtils.getUserRole();

  const expenseSchema = yup.object().shape({
    category: yup.string().required('Category is required'),
    amount: yup.string().required('Amount is required'),
    payee: yup.string().required('Payee/Vendor is required'),
    date: yup.string().required('Date is required'),
    company_id: userRole?.roleId == 0 ? yup.string().required('Company is required') : yup.string(),
    description: yup.string(),
    file: yup.mixed().nullable()
  })

  const {
    control,
    setValue,
    reset,
    handleSubmit,
    formState: { errors }
  } = useForm({
    defaultValues,
    resolver: yupResolver(expenseSchema as any),
  })

  // ---- Functions ---- //
  const toggleDrawer = () => setDrawerAction(!drawerAction)
  const editOnClickHandler = async (data: any) => {
    setValue('category', data?.original?.category)
    setValue('amount', data?.original?.amount)
    setValue('payee', data?.original?.payee)
    setValue('description', data?.original?.description || '')
    const dateValue = data?.original?.date
    if (dateValue) {
      const formattedDate = new Date(dateValue).toISOString().split('T')[0]
      setValue('date', formattedDate)
    }
    setValue('company_id', data?.original?.company_id)
    if (data?.original?.file) {
      const fullFileUrl = `${IMAGE_ENDPOINT}${data?.original?.file}`
      setExistingFileUrl(fullFileUrl)
    } else {
      setExistingFileUrl('')
    }
    setDialogTitle('Edit')
    toggleDrawer()
    setExpenseId(data?.original?.id)
  }

  const deleteOnClickHandler = async (data: any) => {
    setDeleteId(data?.original?.id)
    setShowModel(!showModel)
  }

  const clearFormData = () => {
    reset()
    setExistingFileUrl('')
  }

  const getAllCategoryOptions = async () => {
    try {
      const data = await GET_SINGLE_MASTER('expanse_master')
      if (data.code === 200 || data.code === '200') {
        const options = data?.data?.map((item: any) => ({
          label: item?.name,
          value: item?.id
        }))
        setCategoryOptions(options)
      } else {
        toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  const getAllCompanyOptions = async () => {
    try {
      const data = await COMPANY_LIST()
      if (data.code === 200 || data.code === '200') {
        const options = data?.data?.map((item: any) => ({
          label: item?.name,
          value: item?.id
        }))
        setCompanyOptions(options)
      } else {
        toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  const addApi = async (data: any) => {
    setLoading(true)
    const formData = new FormData()
    formData.append('category', data?.category)
    formData.append('amount', data?.amount)
    formData.append('payee', data?.payee)
    formData.append('description', data?.description)
    formData.append('date', data?.date)
    if (data?.company_id) {
      formData.append('company_id', data.company_id)
    }
    if (data?.file) {
      formData.append('file', data?.file)
    }

    try {
      const response = await ADD_EXPANSE(formData)
      if (response.code === 200 || response.code === '200') {
        toggleDrawer()
        toast.success(response.message || 'Expense added successfully')
        clearFormData()
        setIsSuccess(true)
      } else {
        return toast.error(response.message, {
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
    const formData = new FormData()
    formData.append('category', data?.category)
    formData.append('amount', data?.amount)
    formData.append('payee', data?.payee)
    formData.append('description', data?.description)
    formData.append('date', data?.date)
    if (data?.company_id) {
      formData.append('company_id', data?.company_id)
    }
    if (data?.file) {
      formData.append('file', data?.file)
    }

    try {
      const response = await EDIT_EXPANSE(formData, expenseId)
      if (response.code === 200 || response.code === '200') {
        toast.success(response.message || 'Expense updated successfully')
        toggleDrawer()
        clearFormData()
        setIsSuccess(true)
      } else {
        return toast.error(response.message, {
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
      const data = await DELETE_EXPANSE(deleteIdData)
      if (data.code === 200 || data.code === '200') {
        toast.success('Expense deleted successfully')
        setShowModel(!showModel)
        setIsSuccess(true)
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

  const onSubmit = (data: any) => {
    if (dialogTitle === 'Add') {
      addApi(data)
    } else {
      editApi(data)
    }
  }

  // ---- useEffect ---- //
  useEffect(() => {
    getAllCategoryOptions()
    getAllCompanyOptions()
  }, [])

  useEffect(() => {
    if (isSuccess) {
      setTimeout(() => {
        setIsSuccess(false)
      }, 10)
    }
  }, [isSuccess])

  useEffect(() => {
    if (!drawerAction) {
      reset()
    }
  }, [drawerAction])

  useEffect(() => {
    const deleteIdData: string = id as string
    setDeleteId(parseInt(deleteIdData))
  }, [router.isReady])

  // ---- Return Statement ---- //
  const column = [
    {
      flex: 1,
      value: 'payee',
      headerName: 'Payee/Vendor',
      field: 'payee',
      text: 'text'
    },
    {
      flex: 1,
      value: 'category',
      headerName: 'Category',
      field: 'category',
      text: 'text'
    },
    {
      flex: 1,
      value: 'amount',
      headerName: 'Amount',
      field: 'amount',
      text: 'text'
    },
    {
      flex: 1,
      value: 'date',
      headerName: 'Date',
      field: 'date',
      text: 'text'
    },
    {
      flex: 1,
      value: 'description',
      headerName: 'Description',
      field: 'description',
      text: 'text'
    },
    {
      flex: 1,
      headerName: 'Action',
      field: 'action',
      edit: 'edit',
      sortable: false,
      editOnClick: editOnClickHandler,
      deletedCurrency: 'deletedCurrency',
      deletedOnClickCurrency: deleteOnClickHandler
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
              setExistingFileUrl('')
              toggleDrawer()
            }}
            title={true}
            titleTect="Expense List"
            ButtonName='Add Expense'
          />
          <CommonTable
            isSuccess={isSuccess}
            columns={column}
            endpoint={"v1/admin/expanse"}
          />
        </Card>
      </Grid>
      <Drawer
        open={drawerAction}
        anchor='right'
        variant='temporary'
        onClose={toggleDrawer}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: 500 } } }}
      >
        <DrawerHeader
          title={`${dialogTitle} Expense`}
          onClick={() => {
            clearFormData()
            toggleDrawer()
          }}
        />
        <Divider sx={{ mb: 6 }} />
        <Box
          sx={{ p: (theme: { spacing: (arg0: number, arg1: number, arg2: number) => any }) => theme.spacing(0, 6, 6) }}
        >
          <form onSubmit={handleSubmit(onSubmit)}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <AutocompleteControlField
                  label='Category*'
                  fieldName='category'
                  control={control}
                  errors={errors}
                  options={categoryOptions}
                  disabled={loading}
                  required={true}
                />
              </Grid>
              {userRole?.roleId == 0 && (
                <Grid item xs={12}>
                  <AutocompleteControlField
                    label='Company*'
                    fieldName='company_id'
                    control={control}
                    errors={errors}
                    options={companyOptions}
                    disabled={loading}
                    required={true}
                  />
                </Grid>
              )}

              <Grid item xs={12}>
                <InputControlField
                  label='Amount*'
                  type='number'
                  fieldName='amount'
                  control={control}
                  errors={errors}
                  placeholder='0.00'
                  disabled={loading}
                  required={true}
                  InputProps={{
                    startAdornment: <Typography sx={{ mr: 1 }}>$</Typography>
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <DateControlField
                  label='Date*'
                  fieldName='date'
                  control={control}
                  errors={errors}
                  allowPast={true}
                />
              </Grid>
              <Grid item xs={12}>
                <InputControlField
                  label='Payee / Vendor*'
                  type='text'
                  fieldName='payee'
                  control={control}
                  errors={errors}
                  placeholder='e.g., Office Supplies Inc.'
                  disabled={loading}
                  required={true}
                />
              </Grid>
              <Grid item xs={12}>
                <InputControlField
                  label='Description'
                  type='text'
                  fieldName='description'
                  control={control}
                  errors={errors}
                  placeholder='Enter expense description'
                  disabled={loading}
                  required={false}
                  multiline={true}
                  maxRows={3}
                />
              </Grid>
              <Grid item xs={12}>
                <FileUploadControlField
                  label='File Upload'
                  fieldName='file'
                  control={control}
                  errors={errors}
                  accept='image/*,application/pdf'
                  disabled={loading}
                  required={false}
                  existingFileUrl={existingFileUrl ? existingFileUrl : ''}
                />
              </Grid>
            </Grid>
            <Box sx={{ display: 'flex', alignItems: 'center', mt: 4 }}>
              <Button variant='contained' sx={{ mr: 3 }} color="primary" type='submit' disabled={loading}>
                {!loading ? dialogTitle === 'Add' ? 'SUBMIT' : 'EDIT' : <span className='loader'></span>}
              </Button>
              <Button variant='outlined' color='secondary' onClick={toggleDrawer}>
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

export default Expense
