import {
  Autocomplete,
  FormControl,
  TextField,
  Typography
} from '@mui/material';
import React from 'react';
import { Controller } from 'react-hook-form';
import AddIcon from '@mui/icons-material/Add';

const AutocompleteField = ({
  name,
  errors,
  control,
  label,
  disabled,
  defaultValue,
  Options,
  fullWidth,
  sx,
  size,
  onAddNewUser,
}: any) => {
  return (
    <FormControl fullWidth={fullWidth} sx={{ mb: 4, ...sx }}>
      <Controller
        name={name}
        control={control}
        rules={{ required: true }}
        defaultValue={defaultValue || ''}
        render={({ field: { onChange, value } }) => {
          const selectedOption = Options?.find((option: any) => option.id === value) || null;

          return (
            <>
              <Typography sx={{ mb: 1 }}>
                {label.split('*').map((part: any, index: any) => (
                  <React.Fragment key={index}>
                    {part}
                    {index < label.split('*').length - 1 && (
                      <span style={{ color: 'red' }}>*</span>
                    )}
                  </React.Fragment>
                ))}
              </Typography>
              <Autocomplete
                size={size || 'small'}
                fullWidth
                disabled={disabled}
                options={Options || []}
                getOptionLabel={(option: any) =>
                  option?.title || option?.name || option?.company_name || ''
                }
                isOptionEqualToValue={(option: any, val: any) => option.id === val.id}
                value={selectedOption}
                onChange={(_, newValue) => {
                  if (newValue?.id === 'add-new-user') {
                    if (onAddNewUser) onAddNewUser();

                    return;
                  }
                  onChange(newValue?.id || '');
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    error={Boolean(errors[name])}
                    helperText={
                      errors[name]
                        ? String(errors[name].message) || `${name} is required`
                        : ''
                    }
                  />
                )}
                renderOption={(props, option: any) => (
                  <li
                    {...props}
                    style={
                      option.id === 'add-new-user'
                        ? {
                          color: 'black',
                          fontWeight: 600,
                          backgroundColor: '#90EE90',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                        }
                        : {}
                    }
                  >
                    {option.id === 'add-new-user' ? (
                      <>
                        <AddIcon sx={{ color: 'black', fontSize: 20 }} />
                        Add New User
                      </>
                    ) : (
                      option?.title || option?.name || option?.company_name
                    )}
                  </li>
                )}

              />
            </>
          );
        }}
      />
    </FormControl>
  );
};

export default AutocompleteField;
