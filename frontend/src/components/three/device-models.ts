export type DeviceModel = {
  url: string;
  animation: 'spring-up' | 'laptop-open';
};

/** The 3D phone and laptop, made by Hamish Williams (MIT license) */
export const deviceModels = {
  phone: { url: '/models/phone.glb', animation: 'spring-up' },
  laptop: { url: '/models/laptop.glb', animation: 'laptop-open' },
} satisfies Record<string, DeviceModel>;
