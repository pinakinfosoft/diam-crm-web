// ** React Imports
import { Fragment, useEffect, useState } from 'react'

// ** MUI Imports
import Box from '@mui/material/Box'
import List from '@mui/material/List'
import Button from '@mui/material/Button'
import ListItem from '@mui/material/ListItem'
import Typography from '@mui/material/Typography'
import { styled, useTheme } from '@mui/material/styles'

// ** Third Party Imports
import { useDropzone } from 'react-dropzone'

import { IMG_ENDPOINT } from 'src/AppConfig'

interface FileProp {
  name: string
  type: string
  size: number
}

// Styled component for the upload image inside the dropzone area
const Img = styled('img')(({ theme }) => ({
  width: 48,
  height: 48,
  marginBottom: theme.spacing(8.75)
}))

const ApplicationDocument = (props: any) => {
  // ** State
  const [files, setFiles] = useState<File[]>([])

  async function createFile(fileUrl: string) {
    const response = await fetch(IMG_ENDPOINT + '/' + fileUrl)
    const extension = fileUrl.split('.').pop()
    const data = await response.blob()
    const metadata = {
      type:
        extension == 'jpeg'
          ? 'image/jpeg'
          : extension == 'svg'
          ? 'image/svg+xml'
          : extension == 'jpg'
          ? 'image/jpg'
          : 'image/png'
    }
    const segments = fileUrl.split('/')
    const imageName = segments.pop() || segments.pop() // Handle potential trailing slash

    const file = new File([data], imageName || '', metadata)
    const filesArray = [file]
    setFiles(filesArray)

    // ... do something with the file or return it
  }

  useEffect(() => {
    if (props.imageFile && props.imageFile != null) {
      //File Exists
      createFile(props.imageFile as string)
    }
  }, [props.imageFile])

  // ** Hooks
  const theme = useTheme()
  const { getRootProps, getInputProps } = useDropzone({
    maxSize: 5000000,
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
        '.pdf'
      ]
    },
    multiple: false,
    onDrop: (acceptedFiles: File[]) => {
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
  })

  const img = files.map((file: FileProp) => (
    <ListItem key={file.name}>
      <div className='file-details'>
        <div>
          <Typography className='file-name'>{file.name}</Typography>
        </div>
      </div>
    </ListItem>
  ))

  return (
    <Box sx={{ display: 'flex' }}>
      {files.length ? (
        <Fragment>
          {/* <List sx={{ padding: '0px' }}>{img}</List> */}
        </Fragment>
      ) : null}
      <Button variant='contained' color='secondary' size='small' sx={{ margin: '2px', height: '35px' }}>
        <div {...getRootProps({ className: 'dropzone' })}>
          <input {...getInputProps()} />
          <Typography>upload.</Typography>
        </div>
      </Button>
    </Box>
  )
}

export default ApplicationDocument