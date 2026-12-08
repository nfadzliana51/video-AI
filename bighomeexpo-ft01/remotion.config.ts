import {Config} from '@remotion/cli/config';
// Uses the Chromium headless shell already on this machine; change or remove on another computer.
Config.setBrowserExecutable('/opt/pw-browsers/chromium_headless_shell');
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setConcurrency(4);
