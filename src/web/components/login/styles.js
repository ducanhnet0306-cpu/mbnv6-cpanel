import { LoadingButton } from '@mui/lab';
import styled from 'styled-components';

export const LoginWrapper = styled('div')`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 32px;
  padding: 0;
  width: 100%;
  max-width: 600px;
  height: 438px;
  margin: auto;
  margin-top: 10px;
`;

export const LogoWrapper = styled('img')`
  height: 20px;
  width: fit-content;
`;

export const TitleWrapper = styled('div')`
  height: 36px;
  font-size: 30px;
  font-weight: 700;
  line-height: 36px;
  color: #111827;
`;

export const FormWrapper = styled('form')`
  display: flex;
  flex-direction: column;
  /* align-items: center; */
  padding: 32px 40px;
  gap: 24px;
  background-color: #ffffff;
  box-shadow: 0px 1px 3px rgba(0, 0, 0, 0.1), 0px 1px 2px rgba(0, 0, 0, 0.06);
  border-radius: 8px;
  align-self: stretch;
  line-height: 20px;
  font-weight: 700;
`;

export const LoginButton = styled(LoadingButton)`
  padding: 9px 17px;
  height: 38px;
  background-color: #ff641e;
  box-shadow: 0px 1px 2px rgba(0, 0, 0, 0.05);
  border-radius: 6px;
  font-weight: 700;
  font-size: 14px;
  line-height: 20px;
  color: #ffffff;
  &:hover {
    &.MuiLoadingButton-root {
      background-color: #ff641e;
      box-shadow: 0px 2px 4px -1px rgb(0 0 0 / 20%),
        0px 4px 5px 0px rgb(0 0 0 / 14%), 0px 1px 10px 0px rgb(0 0 0 / 12%);
    }
  }
`;

export const InputWrapper = styled('div')`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

export const LabelWrapper = styled('label')`
  font-weight: 700;
  line-height: 20px;
  color: #454749;
`;

export const TextInputWrapper = styled('input')`
  height: 42px;
  border: 1px solid #dadcdf;
  box-shadow: 0px 1px 2px rgba(0, 0, 0, 0.05);
  border-radius: 6px;
  padding: 9px 13px;
  font-weight: 100;
`;

export const TextErrorWrapper = styled('p')`
  color: red;
  font-size: 12px;
  font-weight: 400;
`;

export const OtherWrapper = styled('div')`
  display: flex;
  justify-content: space-around;
`;

export const CheckboxWrapper = styled('div')`
  display: flex;
  align-items: center;
`;

export const CheckboxInputWrapper = styled('input').attrs({ type: 'checkbox' })`
  box-sizing: border-box;
  width: 16px;
  height: 16px;
  background: #ffffff;
  border: 1px solid #d1d5db;
  border-radius: 4px;
`;

export const CheckboxLabelWrapper = styled('label')`
  font-family: Inter, sans-serif;
  font-weight: 400;
  font-size: 14px;
  line-height: 20px;
  color: #454749;
  margin-left: 8px;
`;

export const ForgotPassword = styled('div')`
  font-weight: 700;
  color: #ff641e;
  margin-left: auto;
  cursor: pointer;
`;
