// ** MUI Imports
import { Icon } from '@iconify/react'
import { Tooltip } from '@mui/material'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import FilterAltIcon from '@mui/icons-material/FilterAlt';
import DeleteIcon from '@mui/icons-material/Delete';
import { Typo2xSemiBold } from 'src/customComponents/Typography'

const TableHeader = ({ title, pdfButton, pdfButtonClick, titleTect, onChange, toggle, value, isButton, ButtonName, exportButton, infoButton, deleteBulkButtonName, deleteBulkUrl, deleteBulkButton, filterButton, filterButtonClick, excelButtonClick, excelButton, importUniversityButton, uploadOnClick, onChangeUpload, importCourseButton, importCourseLocationButton }: any) => {

    return (
        <Box
            sx={{
                width: '100%',
                py: 4,
                px: 6,
                pr: 4,
                pl: 4,
                rowGap: 2,
                columnGap: 4,
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between'
            }}
        >
            {exportButton ? <Button color='secondary' variant='outlined' startIcon={<Icon icon='tabler:upload' />}>
                Export
            </Button> : <></>}


            {title === true &&
                <Typo2xSemiBold sx={{ pl: 4 }}>{titleTect}</Typo2xSemiBold>
            }

            {exportButton ? <Box sx={{ rowGap: 2, display: 'flex', flexWrap: 'wrap', alignItems: 'center' }}>
                <TextField
                    size='small'
                    value={value}
                    placeholder='Search'
                    onChange={onChange}
                />
                {infoButton ? <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    {isButton ? <Button onClick={toggle} variant='contained' sx={{ '& svg': { mr: 2 } }}>
                        <Icon fontSize='1.125rem' icon='tabler:plus' />
                        {ButtonName}
                    </Button> : <></>} </Box> :
                    <>
                        {isButton ? <Button onClick={toggle} variant='contained' sx={{ '& svg': { mr: 2 } }}>
                            <Icon fontSize='1.125rem' icon='tabler:plus' />
                            {ButtonName}
                        </Button> : <></>}
                    </>
                }

            </Box> :
                <>
                    {/* <TextField
                        size='small'
                        value={value}
                        placeholder='Search'
                        onChange={onChange}
                    /> */}

                    <Box>
                    </Box>
                    {infoButton ? <Box sx={{ display: 'flex', alignItems: 'center' }}>

                        {isButton ? <Box sx={{ display: 'flex', mr: 2 }}>
                            {excelButton &&
                                <Box sx={{ pr: '10px' }}>
                                    <Tooltip title="Export to Excel" arrow>
                                        <Box sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            minWidth: 'auto',
                                            gap: 1,
                                            height: '100%',
                                            width: '100%'
                                        }}>
                                            <img
                                                onClick={excelButtonClick}
                                                src="/excel.png"
                                                alt=""
                                                style={{
                                                    width: '30px',
                                                    height: '28px',
                                                    marginRight: '5px',
                                                    cursor: 'pointer',
                                                    borderRadius: '5px'
                                                }}
                                            />
                                        </Box>
                                    </Tooltip>
                                </Box>
                            }
                            <Button onClick={toggle} variant='contained' sx={{
                                '& svg': { mr: 2 },
                            }}>
                                <Icon fontSize='1.125rem' icon='tabler:plus' />
                                {ButtonName}
                            </Button>
                        </Box> : <></>} </Box> :
                        <>
                            {isButton ?
                                <Box sx={{ display: 'flex', mr: 2 }}>

                                    {excelButton &&
                                        <Box sx={{ pr: '10px' }}>
                                            <Tooltip title="Export to Excel" arrow>
                                                <Box sx={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    minWidth: 'auto',
                                                    gap: 1,
                                                    height: '100%',
                                                    width: '100%'
                                                }}>
                                                    <img
                                                        onClick={excelButtonClick}
                                                        src="/excel.png"
                                                        alt=""
                                                        style={{
                                                            width: '30px',
                                                            height: '28px',
                                                            marginRight: '5px',
                                                            cursor: 'pointer',
                                                            borderRadius: '5px'
                                                        }}
                                                    />
                                                </Box>
                                            </Tooltip>
                                        </Box>
                                    }

                                    {pdfButton &&
                                        <Box sx={{ pr: '10px' }}>
                                            <Tooltip title="Export to PDF" arrow>
                                                <Box sx={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    minWidth: 'auto',
                                                    gap: 1,
                                                    height: '100%',
                                                    width: '100%'
                                                }}>
                                                    <img
                                                        onClick={pdfButtonClick}
                                                        src="/pdf-file.png"
                                                        alt=""
                                                        style={{
                                                            width: '33px',
                                                            height: '33px',
                                                            marginRight: '5px',
                                                            cursor: 'pointer',
                                                            borderRadius: '5px'
                                                        }}
                                                    />
                                                </Box>
                                            </Tooltip>
                                        </Box>
                                    }

                                    {deleteBulkButton &&
                                        <Button
                                            variant="contained"
                                            sx={{
                                                '& svg': { mr: 2 },
                                                bgcolor: '#E70202',
                                                '&:hover': {
                                                    bgcolor: 'lightcoral',
                                                },
                                                mr: 2,
                                            }}
                                            onClick={() => window.open(deleteBulkUrl, '_blank')}
                                        >
                                            <DeleteIcon />
                                            {deleteBulkButtonName ? deleteBulkButtonName : 'Delete Bulk Stock'}
                                        </Button>
                                    }


                                    {filterButton &&
                                        <Box sx={{ pr: '10px' }}>
                                            <Button onClick={filterButtonClick} variant='contained' sx={{
                                                '& svg': { mr: 2 },
                                            }}>
                                                <FilterAltIcon />
                                                Filter
                                            </Button>
                                        </Box>
                                    }

                                    {ButtonName &&
                                        <Button onClick={toggle} variant='contained' sx={{
                                            '& svg': { mr: 2 },
                                        }}>
                                            <Icon fontSize='1.125rem' icon='tabler:plus' />
                                            {ButtonName}
                                        </Button>
                                    }

                                </Box> : <></>}
                        </>
                    }
                </>
            }

            {importUniversityButton ?
                <Box sx={{ display: 'flex', justifyContent: "end", mt: 3 }}>
                    <Button variant='contained' sx={{ '& svg': { mr: 2 }, mr: 1 }}>
                        <input className="MuiButtonBase-root MuiButton-root MuiButton-contained MuiButton-containedPrimary MuiButton-sizeMedium MuiButton-containedSizeMedium MuiButton-root MuiButton-contained MuiButton-containedPrimary MuiButton-sizeMedium MuiButton-containedSizeMedium css-ya582n-MuiButtonBase-root-MuiButton-root"
                            style={{ marginRight: '5px', fontSize: '15px' }}
                            type="file"
                            accept="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
                            onChange={onChangeUpload}
                        />
                    </Button>
                    <Button onClick={uploadOnClick} variant='contained' sx={{ '& svg': { mr: 2 }, mr: 1 }}>
                        <Icon icon='vaadin:refresh' fontSize='1.125rem' /> Apply Changes
                    </Button>
                    <Button onClick={toggle} variant='contained' sx={{ '& svg': { mr: 2 } }}>
                        <Icon fontSize='1.125rem' icon='tabler:plus' />
                        Add University
                    </Button>
                </Box> :
                <></>
            }

            {importCourseButton ?
                <Box sx={{ display: 'flex', justifyContent: "end", mt: 3 }}>
                    <Button variant='contained' sx={{ '& svg': { mr: 2 }, mr: 1 }}>
                        <input className="MuiButtonBase-root MuiButton-root MuiButton-contained MuiButton-containedPrimary MuiButton-sizeMedium MuiButton-containedSizeMedium MuiButton-root MuiButton-contained MuiButton-containedPrimary MuiButton-sizeMedium MuiButton-containedSizeMedium css-ya582n-MuiButtonBase-root-MuiButton-root"
                            style={{ marginRight: '5px', fontSize: '15px' }}
                            type="file"
                            accept="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
                            onChange={onChangeUpload}
                        />
                    </Button>
                    <Button onClick={uploadOnClick} variant='contained' sx={{ '& svg': { mr: 2 }, mr: 1 }}>
                        <Icon icon='vaadin:refresh' fontSize='1.125rem' /> Apply Changes
                    </Button>
                    <Button onClick={toggle} variant='contained' sx={{ '& svg': { mr: 2 } }}>
                        <Icon fontSize='1.125rem' icon='tabler:plus' />
                        Add Course
                    </Button>
                </Box>
                : <></>
            }
            {importCourseLocationButton ?
                <Box sx={{ display: 'flex', justifyContent: "end", mt: 3 }}>
                    <Button variant='contained' sx={{ '& svg': { mr: 2 }, mr: 1 }}>
                        <input className="MuiButtonBase-root MuiButton-root MuiButton-contained MuiButton-containedPrimary MuiButton-sizeMedium MuiButton-containedSizeMedium MuiButton-root MuiButton-contained MuiButton-containedPrimary MuiButton-sizeMedium MuiButton-containedSizeMedium css-ya582n-MuiButtonBase-root-MuiButton-root"
                            style={{ marginRight: '5px', fontSize: '15px' }}
                            type="file"
                            accept="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
                            onChange={onChangeUpload}
                        />
                    </Button>
                    <Button onClick={uploadOnClick} variant='contained' sx={{ '& svg': { mr: 2 }, mr: 1 }}>
                        <Icon icon='vaadin:refresh' fontSize='1.125rem' /> Apply Changes
                    </Button>
                    <Button onClick={toggle} variant='contained' sx={{ '& svg': { mr: 2 } }}>
                        <Icon fontSize='1.125rem' icon='tabler:plus' />
                        Add Course Location
                    </Button>
                </Box>
                : <></>}

        </Box>
    )
}

export default TableHeader
