import { FormControlLabel, Radio } from "@mui/material"

const RadioButton = ({ value, label, color, onChange, checked }: any) => {
    return (
        <div>
            <FormControlLabel
                value={value}
                label={label}
                control={<Radio
                    checked={checked}
                    color={color}
                    onChange={onChange}
                />}
            />
        </div>
    )
}

export default RadioButton