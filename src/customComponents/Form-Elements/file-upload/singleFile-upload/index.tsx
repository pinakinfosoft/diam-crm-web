// ** React Imports
import { Fragment, useEffect, useState } from 'react'

// ** MUI Imports
import Box from '@mui/material/Box'
import List from '@mui/material/List'
import Button from '@mui/material/Button'
import ListItem from '@mui/material/ListItem'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'

// ** Icon Imports
import Icon from 'src/@core/components/icon'

// ** Third Party Imports
import { useDropzone } from 'react-dropzone'
import FileUploadWapper from '../../styles/file-upload'
import toast from 'react-hot-toast'

interface FileProp {
  name: string
  type: string
  size: number
}
const SingleFileUpload = (props: any) => {
  // ** State
  const [files, setFiles] = useState<File[]>([])

  const IMAGE_END_POINT = process.env.NEXT_PUBLIC_IMG_ENDPOINT
  const imageUrl = String(props?.imageFile)
  let imagePath = `${imageUrl}`

  async function createFile(fileUrl: any) {
    if (typeof fileUrl !== 'string') {

      return;
    }

    const response = await fetch(fileUrl, { mode: 'no-cors' });
    const extension = fileUrl.split('.').pop();

    const data = await response.blob();

    const metadata = {
      type:
        extension === 'jpeg'
          ? 'image/jpeg'
          : extension === 'svg'
            ? 'image/svg+xml'
            : extension === 'jpg'
              ? 'image/jpeg'
              : extension === 'pdf'
                ? 'application/pdf'
                : 'image/png',
    };

    const segments = fileUrl.split('/');
    const imageName = segments.pop() || segments.pop();

    const file = new File([data], `${imageName}` || '', metadata);
    setFiles([file]);
  }


  useEffect(() => {
    if (props.imageFile && typeof props.imageFile === 'string' && props.imageFile !== IMAGE_END_POINT) {
      createFile(props.imageFile);
    }
  }, [props]);


  // ** Hooks
  const { getRootProps, getInputProps } = useDropzone({
    maxSize: undefined,
    accept: {
      'image/*': [
        '.png',
        '.jpg',
        '.jpeg',
        '.gif',
        '.svg',
        '.doc',
        '.docx',
        '.odt',
        '.pages',
        '.txt',
        '.wpd',
        '.wps',
        'application/pdf',
        '.MP4',
        '.WEBM'
      ]
    },
    multiple: false,
    onDrop: (acceptedFiles: any) => {
      const fileSizeInMB = Math.round(acceptedFiles?.find((t:any) => t)?.size / 1024 / 1024);
      const maxSize = 10;

      if (fileSizeInMB > 20) {
        toast.error('The file size exceeds the maximum limit of 10MB. Please upload a file smaller than 10MB.')
        setFiles([])
      } else {

        setFiles(
          acceptedFiles.map((file: File) =>
            Object.assign(file, {
              preview: URL.createObjectURL(file)
            })
          )
        )

        if (props.onDrop) {
          props.onDrop(acceptedFiles[0])
        }
      }
    }
  })

  const renderFilePreview = (file: any) => {
    if (file.path === undefined && file.type === 'application/pdf') {
      return <Icon icon='tabler:file-description' />
    } else if (file.path === undefined) {
      return <img width={38} height={38} alt={file.name} src={imagePath} />
    }

    // Reset imagePath for other cases if needed
    imagePath = ''

    if (file.type.startsWith('image')) {
      return <img width={38} height={38} alt={file.name} src={URL.createObjectURL(file)} />
    } else {
      return <Icon icon='tabler:file-description' />
    }
  }

  const handleRemoveFile = (file: FileProp) => {
    imagePath = ''
    const uploadedFiles = files
    const filtered = uploadedFiles.filter((i: FileProp) => i.name !== file.name)
    setFiles([...filtered])
    if (props.onDrop) {
      props.onDrop([...filtered])
    }
  }

  const img = files.map((file: FileProp) => (
    <ListItem key={file.name}>
      <div className='file-details'>
        <div className='file-preview'>{renderFilePreview(file)}</div>
        {props?.imageNameShow !== true && (
         <div>
            <Box sx={{ flexWrap: 'wrap', gap: 0.5, width: '100%' }}>
              <Typography
                className="file-name"
                sx={{
                  wordBreak: 'break-word',
                  maxWidth: '100%',
                }}
              >
                {file.name}
              </Typography>
            </Box>

            <Typography className='file-size' variant='body2'>
              {Math.round(file.size / 100) / 10 > 1000
                ? `${(Math.round(file.size / 100) / 10000).toFixed(1)} mb`
                : `${(Math.round(file.size / 100) / 10).toFixed(1)} kb`}
            </Typography>
          </div>
        )}
      </div>
    </ListItem>
  ))

  const handleRemoveAllFiles = () => {
    setFiles([])
    if (props.onDrop) {
      props.onDrop()
    }
  }

  useEffect(() => {
    if (props.onClick == '0') {
      handleRemoveAllFiles()
    }
  }, [props.onClick])

  return (
    <FileUploadWapper>
      <Fragment>
        <div {...getRootProps({ className: 'dropzone' })} style={{ border: '2px dotted #7575754d' }}>
          <input {...getInputProps()} />
          <Box sx={{ display: 'flex', textAlign: 'center', alignItems: 'center', flexDirection: 'column' }}>
            <Icon icon='tabler:file-upload' width={60} />
            <Typography sx={{ mb: 2.5 }}>Drop files here or click to upload.</Typography>
          </Box>
        </div>
        {props?.uploadedImage!== undefined && props?.uploadedImage?.length !== 0 && props?.imageFile !== undefined ? (
          <Fragment>
            <List>{img}</List>
            {files?.length !== 0 &&<div className='buttons'>
              <Button color='error' variant='outlined' onClick={handleRemoveAllFiles}>
                Remove
              </Button>
            </div>}
          </Fragment>
        ) : null}
      </Fragment>
    </FileUploadWapper>
  )
}

export default SingleFileUpload
