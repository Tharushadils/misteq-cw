import * as FileSystem from 'expo-file-system/legacy';

const MEDIA_DIR = `${FileSystem.documentDirectory}misteq_media/`;

async function ensureDirExists() {
  const dirInfo = await FileSystem.getInfoAsync(MEDIA_DIR);
  if (!dirInfo.exists) {
    await FileSystem.makeDirectoryAsync(MEDIA_DIR, { intermediates: true });
  }
}

export const mediaService = {
  async saveMediaLocally(tempUri: string, prefix: 'diagram' | 'voice'): Promise<string> {
    await ensureDirExists();
    const ext = tempUri.split('.').pop()?.split('?')[0] || (prefix === 'diagram' ? 'jpg' : 'm4a');
    const fileName = `${prefix}_${Date.now()}.${ext}`;
    const destUri = `${MEDIA_DIR}${fileName}`;

    await FileSystem.copyAsync({
      from: tempUri,
      to: destUri,
    });

    return destUri;
  },

  async deleteLocalMedia(uri?: string): Promise<void> {
    if (!uri) return;
    try {
      const info = await FileSystem.getInfoAsync(uri);
      if (info.exists) {
        await FileSystem.deleteAsync(uri);
      }
    } catch (error) {
      console.warn('Could not delete media file:', error);
    }
  },
};