import styled, { css } from 'styled-components';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import { device } from 'styles/break-points';

export const WrapperDialog = styled(Dialog)`
  .MuiPaper-root {
    border-radius: ${props => props.radius || 16}px;
    min-width: ${props => props.width || 550}px;
    max-height: ${props => (props?.height ? `${props.height}px` : 'auto')};
    ${device.down.md`
   min-width: 100%;
  `};
  }
`;

export const WrapperDialogTitle = styled(DialogTitle)`
  display: flex;
  flex-direction: column;
  position: relative;
  width: 100%;
  min-height: 50px;
  padding: ${props => (props.padding ? props.padding : '16px 16px 20px')};
  border-bottom: 1px solid #ecedef;
  .title-content {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;
    position: relative;
    width: 100%;
    height: 100%;
    .title {
      font-size: 18px;
      font-weight: 700;
      line-height: 27px;
      color: #000000;
      width: 86%;
      overflow-wrap: break-word;
      text-align: center;
    }
    .btn-close {
      position: absolute;
      display: flex;
      align-items: center;
      justify-content: center;
      right: 0px;
    }
  }

  ${props => props.titlestyle && props.titlestyle};
`;

export const WrapperDialogActions = styled(DialogActions)`
  display: ${props => (props.nonactionbutton ? 'none' : 'flex')};
  width: 100%;
  min-height: 50px;
  flex-direction: column;
  padding: ${props => (props.padding ? props.padding : '16px 16px 20px')};
  border-top: 1px solid #ecedef;

  .button-content {
    width: 100%;
    height: 100%;
    flex-direction: row;
    align-items: center;
    justify-content: center;
  }
  ${props => props.actionstyles && props.actionstyles}
`;

export const WrapperDialogContent = styled(DialogContent)`
  padding: ${props => (props.padding ? props.padding : '16px 16px 20px')};
  padding-top: 16px !important;
  padding-bottom: 16px;
  ${props => props.cssContent && props.cssContent}
`;
