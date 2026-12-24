import { DEFAULT_LANGUAGE, getLaunchLanguageDirection } from "../utils/launchLanguage";
// frontend/pages/_document.js
import Document, {
  Html,
  Head,
  Main,
  NextScript,
} from "next/document";

export default class MyDocument extends Document {
  render() {
    return (
      <Html
        lang={DEFAULT_LANGUAGE}
        dir={getLaunchLanguageDirection(DEFAULT_LANGUAGE)}
      >
        <Head>
          <meta
            name="theme-color"
            content="#18224B"
          />
        </Head>

        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}
