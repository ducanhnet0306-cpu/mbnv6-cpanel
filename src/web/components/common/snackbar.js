import { Alert, Snackbar } from '@mui/material'

export const SnackbarWrapper = (props) => {
    return (
        <Snackbar
            key={props.id}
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