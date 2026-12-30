import { supabase } from '../supabaseInit';
import { getCurrentUser } from '../auth/session';
import { mapStudyBundleRow } from './webReads';
import { customStudyParams } from '../study/customStudy';

export async function fetchCustomStudySelection(deckId, configuration, includeIDs = false) {
  const owner = getCurrentUser()?.supabaseUid;
  const { data, error } = await supabase.rpc('custom_study_selection_v1', customStudyParams(deckId, configuration, includeIDs));
  if (owner !== getCurrentUser()?.supabaseUid) throw new Error('Account changed');
  if (error) throw error;
  return { count: Number(data?.matching_count) || 0, cardIDs: data?.card_ids || [] };
}
function isMissingRpcError(error) {
  if (!error) return false;
  const code = String(error.code || '');
  const msg = String(error.message || '');
  return code === 'PGRST202' || code === '42883' || msg.includes('Could not find the function');
}

export async function fetchCustomStudyCards(deckId, ids) {
  const owner = getCurrentUser()?.supabaseUid;
  const cards = [];
  let rpcName = 'custom_study_cards_v2';
  for (let offset = 0; offset < ids.length; offset += 500) {
    const params = { p_deck_id: deckId, p_card_ids: ids.slice(offset, offset + 500) };
    let { data, error } = await supabase.rpc(rpcName, params);
    if (error && rpcName === 'custom_study_cards_v2' && isMissingRpcError(error)) {
      rpcName = 'custom_study_cards_v1';
      ({ data, error } = await supabase.rpc(rpcName, params));
    }
    if (owner !== getCurrentUser()?.supabaseUid) throw new Error('Account changed');
    if (error) throw error;
    cards.push(...(data || []).map(mapStudyBundleRow));
  }
  return cards;
}
