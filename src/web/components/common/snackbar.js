import { Alert, Snackbar } from '@mui/material'

const CustomSnackbar = (props) => {
    return (
        <Snackbar
            key={props.key}
            open={props.open}
            autoHideDuration={3000}
            onClose={props.handleClose()}
            anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
            <Alert
                open={props.open}
                onClose={props.handleClose()}
                color={props.color}
            >
                {props.content || ""}

            </Alert>
        </Snackbar>
    )
}

export default CustomSnackbar;