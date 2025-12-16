
export interface TextLayer {
  id: string;
  text: string;
  x: number;
  y: number;
  color: string;
  fontSize: number;
  fontFamily: string;
}

export interface StickerLayer {
  id: string;
  svg: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ImageLayer {
  id: string;
  url: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface EditState {
  blur: number;
  brightness: number;
  contrast: number;
  grayscale: number;
  saturate: number;
  rotate: number;
  scaleX: number;
  scaleY: number;
  warmth: number;
  sharpen: number;
  denoise: number;
  textLayers: TextLayer[];
  stickerLayers: StickerLayer[];
  imageLayers: ImageLayer[];
}

export const initialEditState: EditState = {
  blur: 0,
  brightness: 100,
  contrast: 100,
  grayscale: 0,
  saturate: 100,
  rotate: 0,
  scaleX: 1,
  scaleY: 1,
  warmth: 0,
  sharpen: 0,
  denoise: 0,
  textLayers: [],
  stickerLayers: [],
  imageLayers: [],
};
