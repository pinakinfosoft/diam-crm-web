import { Checkbox, FormControlLabel } from "@mui/material"

const SSICheckBox = ({ label, defaultChecked, color, checked, onChange, sx, size, id, indeterminate, disabled }: any) => {
    return (
        <div className="form-group">
            <FormControlLabel
                label={label}
                sx={sx}
                control={<Checkbox
                    disabled={disabled}
                    defaultChecked={defaultChecked}
                    color={color}
                    checked={checked}
                    onChange={onChange}
                    size={size}
                    id={id}
                    indeterminate={indeterminate}
                />}
            />
        </div>
    )
}

export default SSICheckBox
