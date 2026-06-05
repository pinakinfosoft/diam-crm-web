import { Fragment, useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import { useTheme } from '@mui/material/styles'
import Icon from 'src/@core/components/icon'
import toast from 'react-hot-toast'
import { useDropzone } from 'react-dropzone'
import FileUploadWrapper from '../../styles/file-upload'
import { Button } from '@mui/material'
interface FileProp {
    name: string
    type: string
    size: number
    preview?: string
}

const MultipleImageFileUploadComponent = (props: any) => {
    const [files, setFiles] = useState<FileProp[]>([])

    const createFile = async (fileUrls: string[]) => {
        const newFiles: FileProp[] = []
        for (const fileUrl of fileUrls) {
            const response = await fetch(fileUrl)

            const blob = await response.blob()
            const file = new File([blob], fileUrl, { type: blob.type })
            newFiles.push({ name: fileUrl, type: blob.type, size: blob.size, preview: URL.createObjectURL(blob) })
        }
        setFiles(newFiles)
    }

    const theme = useTheme()
    const { getRootProps, getInputProps } = useDropzone({
        accept: {},
        maxSize: 2 * 1024 * 1024,
        onDrop: (acceptedFiles: File[]) => {
            const mappedFiles = acceptedFiles.map((file: File) =>
                Object.assign(file, {
                    preview: URL.createObjectURL(file)
                })
            )
            setFiles(prevFiles => [...prevFiles, ...mappedFiles])
            if (props.onDrop) {
                props.onDrop([...files, ...mappedFiles])
            }
        },
        onDropRejected: () => {
            toast.error('You can only upload files of maximum size 2 MB.', {
                duration: 3500
            })
        }
    })

    const renderFilePreview = (file: FileProp) => {
        if (file.type.startsWith('image')) {
            return <img width={38} height={38} alt={file.name} src={file.preview} />
        } else {
            return <Icon icon='tabler:file-description' />
        }
    }

    const handleRemoveFile = (file: FileProp) => {
        const filteredFiles = files.filter(f => f.name !== file.name)
        setFiles(filteredFiles)
        if (props.onDrop) {
            props.onDrop(filteredFiles)
        }
        if (props.onRemoveFile) {
            props.onRemoveFile(file.name)
        }
    }

    const handleRemoveAllFiles = () => {
        setFiles([])
        if (props.onDrop) {
            props.onDrop([])
        }
        if (props.onRemoveAllFiles) {
            props.onRemoveAllFiles()
        }
    }

    useEffect(() => {
        if (props.onClick === '0') {
            handleRemoveAllFiles()
        }
    }, [props.onClick])

    useEffect(() => {
        if (props.imageFile && props.imageFile.length > 0 && files.length === 0) {
            createFile(props.imageFile)
        }
    }, [props.imageFile, files.length])

    const fileList = files.map((file: FileProp) => (
        <ListItem key={file.name}>
            <div className='file-details'>
                <div className='file-preview'>{renderFilePreview(file)}</div>
                <div>
                    <Typography className='file-name' sx={{ width: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {file.name.startsWith("http")
                            ? file.name.split("/").pop()?.replace(/^(-?pdf-?)/i, "")
                            : file.name}
                    </Typography>
                    <Typography className='file-size' variant='body2'>
                        {Math.round(file.size / 100) / 10 > 1000
                            ? `${(Math.round(file.size / 100) / 10000).toFixed(1)} mb`
                            : `${(Math.round(file.size / 100) / 10).toFixed(1)} kb`}
                    </Typography>
                </div>
            </div>
            <IconButton onClick={() => handleRemoveFile(file)}>
                <Icon icon='tabler:x' fontSize={20} />
            </IconButton>
        </ListItem>
    ))

    return (
        <FileUploadWrapper>
            <Fragment>
                <div {...getRootProps({ className: 'dropzone' })} style={{ border: '2px dotted #7575754d' }}>
                    <input {...getInputProps()} />
                    <Box sx={{ display: 'flex', textAlign: 'center', alignItems: 'center', flexDirection: 'column' }}>
                        <Icon icon='tabler:file-upload' width={60} />
                        <Typography sx={{ mb: 2.5, mt: 2.5 }}>Drop files here or click to upload.</Typography>
                    </Box>
                </div>
                {files.length ? (
                    <Fragment>
                        <List>{fileList}</List>
                        <div className='buttons'>
                            <Button color='error' variant='outlined' onClick={handleRemoveAllFiles}>
                                Remove All
                            </Button>
                        </div>
                    </Fragment>
                ) : null}
            </Fragment>
        </FileUploadWrapper>
    )
}

export default MultipleImageFileUploadComponent
