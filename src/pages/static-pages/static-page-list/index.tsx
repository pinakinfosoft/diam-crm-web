// ** MUI Imports
import {
  Grid,
  Card,
  Button,
  Box,
  DialogTitle,
  Dialog,
  CardContent
} from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import TableHeader from 'src/customComponents/data-table/header'
import Editor from 'src/customComponents/Form-Elements/editor'
import { createPagination } from 'src/utils/sharedFunction'
import { toast } from 'react-hot-toast'
import { appErrors } from 'src/AppConstants'
import DeleteDataModel from 'src/customComponents/delete-model'
import { useForm } from 'react-hook-form'
import { FormType } from 'src/utils/formTitle'
import { ADD_STATIC_PAGE, DELETE_STATIC_PAGE, EDIT_STATIC_PAGE, STATUS_UPDATE_STATIC_PAGE } from 'src/services/AdminServices'
import InputControlField from 'src/customComponents/inputControlField'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import CommonTable from 'src/customComponents/data-table/material-react-table'

const Schema = yup.object().shape({
  name: yup.string().required('Static page name is required'),
  slug: yup.string().required('Slug is required'),
})

const StaticPageList = () => {

  // ----- State ----- //
  const [drawerAction, setDrawerAction] = useState(false)
  const [showModel, setShowModel] = useState(false)
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [staticPageId, setStaticPageId] = useState('')
  const [editorData, setEditorData] = useState('<p></p>')
  const [edit, setEdit] = useState<string>('<p></p>')
  const [called, setCalled] = useState(true)
  const [dialogTitle, setDialogTitle] = useState<string>(FormType.add)
  const [error, setError] = useState<string>('')
  const editorRef = useRef(null);
  const [loadingDelete, setLoadingDelete] = useState(false)
  const [loading, setLoading] = useState(false)
  const [isSuccess, SetIsSuccess] = useState<boolean>(false)

  // ----- Hook ----- //

  const defaultValues = {
    name: name,
    slug: slug
  }

  const {
    control,
    setValue,
    reset,
    handleSubmit,
    clearErrors,
    formState: { errors }
  } = useForm({
    defaultValues,
    resolver: yupResolver(Schema)
  })

  const clearFormData = () => {
    reset()
    setError('')
    setCalled(false)
    setEdit('<p><p>')
    setEditorData('<p></p>')
    handleClearEditor()
  }

  const handleClearEditor = () => {
    if (editorRef.current) {
      (editorRef.current as any).clearEditor();
    }
  };

  // ----- Add All Static Page Api ----- //
  const addStaticPageApi = async (data: any) => {
    setLoading(true)
    const payload = {
      "name": data.name,
      "slug": data.slug,
      "description": editorData,
    }
    try {
      const data = await ADD_STATIC_PAGE(payload)
      if (data.code === 200 || data.code === "200") {
        toggleAddStaticPageDrawer();
        clearFormData();
        toast.success(data.message)
        setEditorData("")
        setEdit('')
        SetIsSuccess(true)
      } else {
        setError(data.message)
      }
    } catch (e: any) {
      setError(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    } finally {
      setLoading(false)
    }

    return false
  }

  // ----- Edit All Static Page Api ----- //
  const editStaticPageDataApi = async (data: any) => {
    setLoading(true)
    const payload = {
      "name": data.name,
      "slug": data.slug,
      "description": editorData,
    }
    try {
      const data = await EDIT_STATIC_PAGE(payload, staticPageId)
      if (data.code === 200 || data.code === "200") {
        toggleAddStaticPageDrawer();
        clearFormData();
        toast.success(data.message)
        SetIsSuccess(true)
      } else {
        setError(data.message)
      }
    } catch (e: any) {
      setError(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    } finally {
      setLoading(false)
    }

    return false
  }

  // ----- Delete All Static Page Api ----- //
  const deleteStaticPageDataApi = async () => {
    setLoadingDelete(true)
    try {
      const data = await DELETE_STATIC_PAGE(staticPageId);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        setShowModel(!showModel)
        SetIsSuccess(true)
      } else {
        setError(data.message)
      }
    } catch (error) {
    } finally {
      setLoadingDelete(false)
    }
  }

  const activeStatusDataApi = async (row: any) => {
    try {
      const data = await STATUS_UPDATE_STATIC_PAGE(row.id)
      if (data.code === 200 || data.code === "200") {
        toast.success("Successfully updated")
        SetIsSuccess(true)

        return true
      } else {
      }
    } catch (error) {
      return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  // ----- Function ----- //
  const toggleAddStaticPageDrawer = () => {
    if (drawerAction == true) {
      setCalled(false)
      clearFormData()
      reset()
    }
    if (drawerAction == false) {
      setCalled(true)
    }
    setDrawerAction(!drawerAction)
  }

  const editOnClickHandler = (data: any) => {
    clearErrors(['name', 'slug'])
    setValue('name', data?.original?.name)
    setValue('slug', data?.original?.slug)
    setEdit(data?.original?.description)
    setStaticPageId(data?.original?.id)
    setDialogTitle(FormType.edit)
    toggleAddStaticPageDrawer()
  }

  const deleteOnClickHandler = (data: any) => {
    setStaticPageId(data?.original?.id)
    setShowModel(!showModel)
  }

  const onSubmit = (data: any) => {
    if (dialogTitle === FormType.add) {
      addStaticPageApi(data)
    } else {
      editStaticPageDataApi(data)
    }
  }

  // ----- useEffect ----- //

  useEffect(() => {
    if (isSuccess) {
      setTimeout(() => {
        SetIsSuccess(false)
      }, 10);
    }
  }, [isSuccess])

  // ----- Table column ----- //
  const column = [
    {
      flex: 1,
      headerName: 'Action',
      field: 'action',
      edit: 'edit',
      deleted: 'deleted',
      editOnClick: editOnClickHandler,
      sortable: false,
      deletedOnClick: deleteOnClickHandler
    },
    {
      flex: 1,
      value: 'name',
      headerName: 'title',
      field: 'name',
      text: 'text'
    },
    {
      flex: 1,
      value: 'slug',
      headerName: 'slug',
      field: 'slug',
      text: 'text'
    },
    {
      flex: 1,
      headerName: 'Status',
      field: 'Status',
      chips: 'chips',
      value: 'is_active'
    },
    {
      flex: 1,
      headerName: 'status',
      field: 'is_active',
      switch: 'switch',
      value: 'is_active',
      SwitchonChange: activeStatusDataApi
    }
  ]

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <TableHeader
            isButton
            toggle={(e: any) => {
              e.preventDefault()
              clearFormData()
              toggleAddStaticPageDrawer()
              setDialogTitle(FormType.add)
            }}
            title={true}
            titleTect="Static Page"
            ButtonName='Add Static Page'
          />
          <CommonTable
            isSuccess={isSuccess}
            columns={column}
            endpoint={"v1/admin/static-pages"}
          />
        </Card>
      </Grid>
      <Dialog
        open={drawerAction}
        onClose={() => setDrawerAction(!drawerAction)}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        fullWidth
        maxWidth="md"
        PaperProps={{
          sx: {
            width: '70vw',
            height: 'auto',
            margin: 0,
            padding: 1,
            px: 2,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            borderRadius: 2,
            boxShadow: 3,
          }
        }}
      >
        <DialogTitle id="alert-dialog-title" sx={{ pl: 2, mb: 2, fontWeight: 'bold', fontSize: '1.5rem' }}>
          {`${dialogTitle} Static Page`}
        </DialogTitle>
        <CardContent sx={{ padding: 2, height: '100%', overflowY: 'auto' }}>
          <Box sx={{ p: theme => theme.spacing(0, 6, 6) }}>
            <form onSubmit={handleSubmit(onSubmit)}>
              <InputControlField checkEValidation={false} label="Static Page Name *" maxLength={60} errors={errors} fieldName="name" control={control} />
              <InputControlField checkEValidation={false} label="Slug *" maxLength={60} errors={errors} fieldName="slug" control={control} />
              <Editor ref={editorRef} getHtmlData={setEditorData} data={edit} called={called} />
              <Box sx={{ color: 'red' }}>{error}</Box>
              <Box sx={{ display: 'flex', alignItems: 'center', mt: 4 }}>
                <Button variant='contained' sx={{ mr: 3 }} type='submit' disabled={loading}>
                  {!loading ? dialogTitle === FormType.add ? 'SUBMIT' : 'EDIT' : <span className='loader'></span>}
                </Button>
                <Button
                  variant='outlined'
                  color='secondary'
                  onClick={() => {
                    toggleAddStaticPageDrawer()
                    clearFormData()
                  }}
                >
                  Cancel
                </Button>
              </Box>
            </form>
          </Box>
        </CardContent>
      </Dialog>
      <DeleteDataModel showModel={showModel} isloading={loadingDelete} toggle={(show: any) => setShowModel(show)} onClick={deleteStaticPageDataApi} />
    </Grid>
  )
}

export default StaticPageList
