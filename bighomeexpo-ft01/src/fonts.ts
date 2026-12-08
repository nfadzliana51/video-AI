import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';

// Inter Display (SIL OFL) bundled in public/fonts so renders do not depend on system fonts.
export const FONT = 'IDisp';
const files: [string, string][] = [
  ['InterDisplay-Black.otf', '900'],
  ['InterDisplay-ExtraBold.otf', '800'],
  ['InterDisplay-SemiBold.otf', '600'],
  ['InterDisplay-Medium.otf', '500'],
];
const handle = delayRender('Loading fonts');
Promise.all(
  files.map(([f, w]) =>
    new FontFace(FONT, `url(${staticFile('fonts/' + f)})`, {weight: w}).load().then((l) => {
      document.fonts.add(l);
    }),
  ),
)
  .then(() => continueRender(handle))
  .catch((e) => cancelRender(e));
