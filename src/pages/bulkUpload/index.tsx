import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import {
    Button,
    CardContent,
    CircularProgress,
    Divider,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography
} from '@mui/material'
import { Box } from '@mui/system'
import Link from 'next/link'
import FileUpload from 'src/customComponents/Form-Elements/file-upload/xml-file-upload'
import { BULK_UPLOAD, BULK_UPLOAD_EDIT } from 'src/services/AdminServices'
import { toast } from 'react-hot-toast'
import { useState } from 'react'
import { appErrors } from 'src/AppConstants'
import { useRouter } from 'next/router'
import BackArrow from 'src/customComponents/components/back-arrow'

const BulkUploadFile = () => {

    // ---- state ---- //

    const [file, setFile] = useState<any>()
    const [errorMessage, setErrorMessage] = useState<string[]>([])
    const [loading, setLoading] = useState<boolean>(false);

    // ---- const ---- //
    const path = process.env.NEXT_PUBLIC_IMG_ENDPOINT

    const route = useRouter()
    const URL = `${path}SAMPLE_PRODUCT_Import.xlsx`
    const { edit } = route.query

    console.log(edit)

    // ---- function ---- //

    const handleRedirect = () => {
        route.back()
    }

    const onButtonClick = (e: React.MouseEvent) => {
        e.preventDefault()
        fetch(URL).then(response => {
            response.blob().then(blob => {
                const fileURL = window.URL.createObjectURL(blob)
                const alink = document.createElement('a')
                alink.href = fileURL
                alink.download = 'Stock_sample_product.xlsx'
                alink.click()
            })
        })
    }

    const bulkUploadApi = async () => {
        setLoading(true);
        const formData: any = new FormData()
        formData.append('stock_file', file || '')
        if (edit === 'true') {
            try {
                const data = await BULK_UPLOAD_EDIT(formData)
                if (data.code === 200 || data.code === '200') {
                    toast.success(data.message)
                    setErrorMessage([])
                    setFile(null)
                    route.back()
                } else {
                    return toast.error(data.data.map((t: any) => t.error_message))
                }
            } catch (e: any) {
                toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
                setErrorMessage(e.data.data)
            } finally {
                setLoading(false);
            }
        } else {
            try {
                const data = await BULK_UPLOAD(formData)
                if (data.code === 200 || data.code === '200') {
                    toast.success(data.message)
                    setErrorMessage([])
                    setFile(null)
                    route.back()
                } else {
                    return toast.error(data.data.map((t: any) => t.error_message))
                }
            } catch (e: any) {
                toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
                setErrorMessage(e.data.data)
            } finally {
                setLoading(false);
            }
        }

        return false
    }

    return (
        <Grid container spacing={6}>
            <Grid item xs={12}>
                <Card>
                    <Box
                        sx={{
                            rowGap: 2,
                            columnGap: 4,
                            marginLeft: 7,
                            marginRight: 6,
                            marginTop: 2,
                            marginBottom: 2,
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            justifyContent: 'space-between'
                        }}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <BackArrow fallbackPath='/stock' tooltipTitle='Back to Stock' size='md' onClick={handleRedirect} />
                            <h2 style={{ marginTop: 10, marginBottom: 10 }}>{edit === 'true' ? 'Bulk Edit' : 'Bulk Upload'}</h2>
                        </Box>
                        <Button
                            onClick={handleRedirect}
                            variant="contained"
                            sx={{ '& svg': { mr: 2 }, padding: '6px 16px' }}
                        >
                            Single Upload
                        </Button>
                    </Box>
                    <Divider />
                    <CardContent>
                        <Typography variant='h6'>Information:</Typography>
                        <Typography>1. You can download the example file to understand how the data must be filled.</Typography>
                        <Typography>
                            2. Once you have downloaded and filled the format file upload it in the form below and submit.
                        </Typography>
                        <form>
                            <Box sx={{ my: '20px' }}>
                                <FileUpload onDrop={setFile} />
                            </Box>
                            <Box sx={{ mt: 4 }}>
                                <Link href='#' onClick={onButtonClick} style={{ cursor: 'pointer' }}>
                                    Download demo file
                                </Link>
                            </Box>
                            <Button disabled={loading} variant='contained' sx={{ mt: 4 }} type='button' onClick={bulkUploadApi}>
                                {loading === true ? (
                                    <CircularProgress color="inherit" size="20px" style={{ color: 'white' }} />
                                ) : (
                                    'Submit'
                                )}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </Grid>
            {errorMessage?.length > 0 && (
                <Grid item xs={12} sm={12}>
                    <TableContainer component={Paper} sx={{ maxHeight: 350 }}>
                        <Table stickyHeader aria-label='sticky table'>
                            <TableHead>
                                <TableRow>
                                    <TableCell align='left'>Column</TableCell>
                                    <TableCell align='center'>Error</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {errorMessage?.map((t: any, index: any) => (
                                    <TableRow key={'ERR_' + index}>
                                        <TableCell align='left'>{t.row_id} :-</TableCell>
                                        <TableCell align='center'>{t.error_message}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Grid>
            )}
        </Grid>
    )
}

export default BulkUploadFile
