import {
    Autocomplete,
    TextField,
    FormControl,
    Typography,
    Chip
} from '@mui/material';
import { Controller } from 'react-hook-form';
import React from 'react';

const AutocompleteMultipleSelect = ({
    label,
    errors,
    fieldName,
    control,
    options,
    disabled,
}: any) => {
    return (
        <FormControl
            size="small"
            fullWidth
            sx={{ mb: 4 }}
            error={Boolean(errors[fieldName])}
        >
            <Typography sx={{ color: errors[fieldName] ? 'red' : 'inherit' }}>
                {label}
            </Typography>
            <Controller
                name={fieldName}
                control={control}
                rules={{ required: true }}
                render={({ field }) => {
                    const selectedOptions = options?.filter((option: any) =>
                        field.value?.includes(option.value)
                    );

                    return (
                        <Autocomplete
                            size="small"
                            multiple
                            disabled={disabled}
                            options={options || []}
                            getOptionLabel={(option: any) => option.label}
                            isOptionEqualToValue={(option: any, value: any) =>
                                option.value === value.value
                            }
                            value={selectedOptions || []}
                            onChange={(_, newValue) => {
                                field.onChange(newValue.map((opt: any) => opt.value));
                            }}
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    error={Boolean(errors[fieldName])}
                                    placeholder={`Select ${label}`}
                                    helperText={
                                        errors[fieldName]
                                            ? errors[fieldName]?.message || 'This field is required'
                                            : ''
                                    }
                                    size="small"
                                    InputProps={{
                                        ...params.InputProps,
                                        sx: {
                                            minHeight: 22,
                                            alignItems: 'center',
                                        },
                                    }}
                                />
                            )}
                            renderTags={(selected: any[], getTagProps) =>
                                selected.map((option: any, index: number) => (
                                    // eslint-disable-next-line react/jsx-key
                                    <Chip
                                        {...getTagProps({ index })}
                                        label={option.label}
                                        color="primary"
                                        size="small"
                                        sx={{
                                            height: 20,
                                            mr: 1,
                                            '& .MuiChip-deleteIcon': {
                                                marginRight: 0.5,
                                            },
                                        }}
                                    />
                                ))
                            }
                        />
                    );
                }}
            />
        </FormControl>
    );
};

export default AutocompleteMultipleSelect;
