export interface Character {
  id: string;
  name: string;
  description: string;
  category: string;
  modelPath: string;
  thumbnailPath?: string;
  modelFormat: string;
  modelSizeBytes: number;
  polyCount?: number;
  textureResolution?: string;
  animationList: string[];
  createdAt?: string;
  tags: string[];
}
