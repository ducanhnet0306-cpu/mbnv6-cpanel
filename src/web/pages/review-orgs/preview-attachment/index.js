import ImageViewer from 'components/review-org/attachment-preview/image-viewer';
import Head from 'next/head';
import styled from 'styled-components';

const PDFViewer = styled.div`
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;

  iframe {
    width: 100%;
    height: 100%;
    border: none;
    display: block;
  }
`;

function PreviewAttachment({ file }) {
  const isPdf = file.url?.endsWith('.pdf');

  return (
    <>
      <Head>
        <title>{file.title}</title>

        <style>
          {`
          html, body {
            margin: 0;
            padding: 0;
            height: 100%;
            overflow: hidden;
          }
        `}
        </style>
      </Head>

      {isPdf ? (
        <PDFViewer>
          <iframe src={file.url} />
        </PDFViewer>
      ) : (
        <ImageViewer file={file} />
      )}
    </>
  );
}

PreviewAttachment.getInitialProps = ({ query }) => {
  return { file: query };
};

PreviewAttachment.layoutConfig = {
  type: 'none'
};

export default PreviewAttachment;
