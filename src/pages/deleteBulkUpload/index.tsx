import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import {
    Button,
    CardContent,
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
import { BULK_UPLOAD_DELETE } from 'src/services/AdminServices'
import { toast } from 'react-hot-toast'
import { useState } from 'react'
import { appErrors } from 'src/AppConstants'
import BackArrow from 'src/customComponents/components/back-arrow'

const BulkUploadFile = () => {

    // ---- state ---- //

    const [file, setFile] = useState<any>()
    const [errorMessage, setErrorMessage] = useState<string[]>([])

    // ---- const ---- //

    const URL = 'https://ompl-dev.s3.ap-south-1.amazonaws.com/Stock-bulk-delete.xlsx'

    // ---- function ---- //

    const onButtonClick = () => {
        fetch(URL).then(response => {
            response.blob().then(blob => {
                const fileURL = window.URL.createObjectURL(blob)
                const alink = document.createElement('a')
                alink.href = fileURL
                alink.download = 'SAMPLE_PRODUCT_Import.xlsx'
                alink.click()
            })
        })
    }

    const bulkUploadApi = async () => {
        const formData: any = new FormData()
        formData.append('stock_file', file || '')

        try {
            const data = await BULK_UPLOAD_DELETE(formData)
            if (data.code === 200 || data.code === '200') {
                toast.success(data.message)
                setErrorMessage([])
                setFile(null)
                window.close()
            } else {
                return toast.error(data.data.map((t: any) => t.error_message))
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
            setErrorMessage(e.data.data)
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
                            <BackArrow fallbackPath='/stock' tooltipTitle='Back to Stock' size='md' />
                            <h2 style={{ marginTop: 10, marginBottom: 10 }}>Delete Bulk Upload</h2>
                        </Box>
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
                                <Link href='' onClick={onButtonClick}>
                                    Download demo file
                                </Link>
                            </Box>
                            <Button variant='contained' sx={{ mt: 4 }} type='button' onClick={bulkUploadApi}>
                                Submit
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
                                        <TableCell align='left'>{t.column_name} :-</TableCell>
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
