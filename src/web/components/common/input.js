import {TextField} from '@mui/material';
import { specialCharacter } from '../../utils/const';

export const CustomInput = props => {

    const onKeyPress = (e) => {
        switch (props.inputType) {
            case "code": {
                const key = String.fromCharCode(!e.charCode ? e.which : e.charCode);
                if (specialCharacter.test(key)) {
                    e.preventDefault();
                }
                return;
            }
            
            default : return;
        }
    }

    return (
        <TextField
            id={props.id}
            variant={props.variant || "outlined"}
            label={props.label || "Mặc định"}
            color={props.color || "primary"}
            type={props.type || "search"}
            value={props.value}
            placeholder={props.placeHolder || ""}
            onChange={props && props.onChange} 
            onKeyPress={onKeyPress}
        >
        </TextField>
    );
};