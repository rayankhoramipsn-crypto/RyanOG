/* Explicit adapter metadata only. An enabled flag alone never establishes coin support. */
export function checkoutAssets(config){
 if(config?.schema_version!==1||config.enabled!==true||!Array.isArray(config.assets))return [];
 const seen=new Set(),out=[];
 for(const row of config.assets){
  if(!['BTC','LTC'].includes(row?.currency)||seen.has(row.currency)||!Array.isArray(row.networks))continue;
  // The existing canonical invoice adapter implements native BTC/LTC only.
  const networks=[...new Set(row.networks.filter(n=>n===row.currency))];
  if(networks.length){seen.add(row.currency);out.push({currency:row.currency,networks})}
 }return out;
}
export function validSelection(assets,currency,network){return assets.some(a=>a.currency===currency&&a.networks.includes(network))}
export function capabilityState(config){
 if(!config)return 'unavailable';
 if(config.enabled===false)return 'unconfigured';
 if(config.enabled!==true||config.schema_version!==1||!Array.isArray(config.assets))return 'metadata_missing';
 return checkoutAssets(config).length?'ready':'unsupported';
}
export function restoreSelection(value,assets){
 const first=assets[0];if(!first)return {currency:null,network:null};
 return validSelection(assets,value?.currency,value?.network)?{currency:value.currency,network:value.network}:{currency:first.currency,network:first.networks[0]};
}
