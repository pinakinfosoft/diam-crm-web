import {
    FormControl,
    FormHelperText,
    Typography,
    Button,
    Box,
} from '@mui/material';
import React, { useState, useEffect } from 'react';
import { Controller } from 'react-hook-form';

const FileUploadControlField = ({
    label,
    errors,
    fieldName,
    control,
    accept,
    disabled,
    required = true,
    existingFileUrl,
}: any) => {
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [fileSizeError, setFileSizeError] = useState<string | null>(null);
    const [existingFile, setExistingFile] = useState<string | null>(null);

    const MAX_FILE_SIZE = 10 * 1024 * 1024;

    const formatFileSize = (bytes: number): string => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));

        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    useEffect(() => {
        if (existingFileUrl && existingFileUrl.trim() !== '') {
            setExistingFile(existingFileUrl);
        } else {
            setExistingFile(null);
        }
    }, [existingFileUrl]);

    useEffect(() => {
        return () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
            setFileSizeError(null);
        };
    }, [previewUrl]);

    return (
        <FormControl fullWidth sx={{ mb: 4 }}>
            <Typography>
                {label.split('*').map((part: any, index: any) => (
                    <React.Fragment key={index}>
                        {part}
                        {index < label.split('*').length - 1 && (
                            <span style={{ color: 'red' }}>*</span>
                        )}
                    </React.Fragment>
                ))}
            </Typography>

            <Controller
                name={fieldName}
                control={control}
                rules={{ required: required }}
                render={({ field }) => (
                    <>
                        <Button
                            variant="outlined"
                            component="label"
                            disabled={disabled}
                            sx={{ mt: 1 }}
                        >
                            Upload File
                            <input
                                type="file"
                                hidden
                                accept={accept}
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                        if (file.size > MAX_FILE_SIZE) {
                                            setFileSizeError(`File size (${formatFileSize(file.size)}) exceeds the maximum limit of 10MB`);
                                            setPreviewUrl(null);
                                            field.onChange(null);

                                            return;
                                        }
                                        setFileSizeError(null);
                                        setExistingFile(null);
                                        const url = URL.createObjectURL(file);
                                        setPreviewUrl(url);
                                        field.onChange(file);
                                    }
                                }}
                            />
                        </Button>
                        <Typography variant="caption" sx={{ mt: 0.5, color: 'text.secondary', display: 'block' }}>
                            Maximum file size: 10MB
                        </Typography>
                        {field.value && previewUrl && (
                            <Box
                                sx={{
                                    position: 'relative',
                                    mt: 2,
                                    width: '100%',
                                    height: 250,
                                    borderRadius: 2,
                                    border: '1px solid #ccc',
                                    overflow: 'hidden',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                {field.value.type?.startsWith('image/') ? (
                                    <img
                                        src={previewUrl}
                                        alt="preview"
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                    />
                                ) : field.value.type === 'application/pdf' ? (
                                    <iframe
                                        src={previewUrl}
                                        title="PDF Preview"
                                        width="100%"
                                        height="100%"
                                        style={{ border: 'none' }}
                                    />
                                ) : (
                                    <Box
                                        sx={{
                                            textAlign: 'center',
                                            fontSize: 14,
                                            px: 2,
                                        }}
                                    >
                                        No preview available
                                    </Box>
                                )}
                                <Box
                                    sx={{
                                        position: 'absolute',
                                        bottom: 0,
                                        left: 0,
                                        width: '100%',
                                        bgcolor: 'rgba(0,0,0,0.6)',
                                        color: '#fff',
                                        fontSize: 12,
                                        textAlign: 'center',
                                        py: 0.5,
                                        px: 1,
                                        whiteSpace: 'nowrap',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                    }}
                                    title={field.value.name}
                                >
                                    {field.value.name}
                                </Box>
                            </Box>
                        )}
                        {!field.value && !previewUrl && existingFile && (
                            <Box
                                sx={{
                                    position: 'relative',
                                    mt: 2,
                                    width: '100%',
                                    height: 250,
                                    borderRadius: 2,
                                    border: '1px solid #ccc',
                                    overflow: 'hidden',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                {existingFile.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                                    <img
                                        src={existingFile}
                                        alt="existing file"
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                    />
                                ) : existingFile.endsWith('.pdf') ? (
                                    <iframe
                                        src={existingFile}
                                        title="PDF Preview"
                                        width="100%"
                                        height="100%"
                                        style={{ border: 'none' }}
                                    />
                                ) : (
                                    <Box
                                        sx={{
                                            textAlign: 'center',
                                            fontSize: 14,
                                            px: 2,
                                        }}
                                    >
                                        <a href={existingFile} target="_blank" rel="noopener noreferrer" style={{ color: '#1976d2', textDecoration: 'underline' }}>
                                            View existing file
                                        </a>
                                    </Box>
                                )}
                                <Box
                                    sx={{
                                        position: 'absolute',
                                        bottom: 0,
                                        left: 0,
                                        width: '100%',
                                        bgcolor: 'rgba(0,0,0,0.6)',
                                        color: '#fff',
                                        fontSize: 12,
                                        textAlign: 'center',
                                        py: 0.5,
                                        px: 1,
                                        whiteSpace: 'nowrap',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                    }}
                                >
                                    Existing File
                                </Box>
                            </Box>
                        )}
                    </>
                )}
            />
            {(errors[fieldName] || fileSizeError) && (
                <FormHelperText sx={{ color: 'error.main' }}>
                    {fileSizeError || errors[fieldName]?.message || 'This field is required'}
                </FormHelperText>
            )}
        </FormControl>
    );
};

export default FileUploadControlField;
