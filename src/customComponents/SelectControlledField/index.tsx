import {
    Autocomplete,
    FormControl,
    FormHelperText,
    TextField,
    Typography
} from '@mui/material';
import React from 'react';
import { Controller } from 'react-hook-form';

const AutocompleteControlField = ({
    label,
    errors,
    fieldName,
    control,
    options,
    disabled,
    required = true,
    disableClearable = true,
    getOptionLabel = (option: any) => option.label || ''
}: any) => {
    return (
        <FormControl size='small' fullWidth sx={{ mb: 2 }} error={Boolean(errors[fieldName])}>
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
                rules={{ 
                    required: required ? `${label.replace('*', '').trim()} is required` : false 
                }}
                render={({ field: { onChange, value } }) => (
                    <Autocomplete
                        options={options}
                        disabled={disabled}
                        value={options?.find((option: any) => option.value === value) || null}
                        onChange={(_, newValue) => onChange(newValue?.value || '')}
                        getOptionLabel={getOptionLabel}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                size="small"
                                error={Boolean(errors[fieldName])}
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        borderRadius: '8px',
                                    }
                                }}
                            />
                        )}
                        disableClearable={disableClearable}
                    />
                )}
            />

            {errors[fieldName] && (
                <FormHelperText sx={{ color: 'error.main' }}>
                    {errors[fieldName]?.message || `${label.replace('*', '').trim()} is required`}
                </FormHelperText>
            )}
        </FormControl>
    );
};

export default AutocompleteControlField;
