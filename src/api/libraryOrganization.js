import { supabase, supabaseAnonKey } from '../supabaseInit';
import { getAccessToken, getCurrentUser } from '../auth/session';
import { edgeFunctionUrl } from './functionsUrl';
import { createLibraryOrganizationClient } from '../study/libraryOrganization.js';

async function pickLibraryFolderAppearance({ name, emoji, backgroundColor }) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(edgeFunctionUrl('pick_library_folder_emoji'), {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        apikey: supabaseAnonKey,
      },
      body: JSON.stringify({
        name,
        emoji: emoji ?? null,
        backgroundColor: backgroundColor ?? null,
      }),
    });
    if (!response.ok) throw new Error('Folder appearance suggestion unavailable');
    return await response.json();
  } finally {
    clearTimeout(timeout);
  }
}

const client = createLibraryOrganizationClient({
  getUserId: () => getCurrentUser()?.supabaseUid || null,
  pickAppearance: pickLibraryFolderAppearance,
  rpc: async (name, parameters) => {
    const expectedUser = getCurrentUser()?.supabaseUid;
    await getAccessToken();
    if (getCurrentUser()?.supabaseUid !== expectedUser) throw new Error('Account changed');
    return supabase.rpc(name, parameters);
  },
});

export const getCachedLibraryOrganization = () => client.getSnapshot();
export const loadLibraryOrganization = options => client.load(options);
export const createLibraryFolder = payload => client.createFolder(payload);
export const renameLibraryFolder = (folder, payload) => client.renameFolder(folder, payload);
export const deleteLibraryFolder = folder => client.deleteFolder(folder);
export const moveLibraryDecks = (decks, destinationFolderId) => client.moveDecks(decks, destinationFolderId);
export const resolveLibraryFolderAppearances = onUpdate => client.resolvePendingAppearances(onUpdate);
