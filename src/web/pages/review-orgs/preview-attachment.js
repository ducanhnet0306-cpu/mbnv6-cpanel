import Head from 'next/head';
import { parse } from 'query-string';
import { useEffect, useState } from 'react';

function PreviewAttachment() {
  const [file, setFile] = useState({});

  useEffect(() => {
    setFile(parse(location.search));
  }, []);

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
          }
        `}
        </style>
      </Head>

      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}>
        <iframe
          src={file.url}
          style={{
            width: '100%',
            height: '100%',
            border: 'none',
            display: 'block'
          }}
        />
      </div>
    </>
  );
}

PreviewAttachment.layoutConfig = {
  type: 'none'
};

export default PreviewAttachment;
