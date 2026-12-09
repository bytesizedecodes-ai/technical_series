import { Config } from "@remotion/cli/config";

// PNG frames keep text and hairlines crisp; JPEG leaves ringing around glyphs.
Config.setVideoImageFormat("png");
Config.setCodec("h264");
Config.setCrf(18);
Config.setPixelFormat("yuv420p");
Config.setOverwriteOutput(true);
