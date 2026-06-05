
import { TextField } from "@mui/material";
import React from "react";

const InputField  = ({ value, label, placeholder, type, onChange, fullWidth, rows, multiline, sx, disabled, InputProps, error }: any) => {

    return (
        <div className="form-group">
            <TextField
                InputProps={{ readOnly: InputProps }}
                disabled={disabled}
                label={label}
                value={value}
                placeholder={placeholder}
                type={type}
                fullWidth={fullWidth}
                size='small'
                onChange={onChange}
                rows={rows}
                multiline={multiline}
                sx={sx}
                error={error}
            />
        </div>
    );
};

export default InputField;