export function proofManifest(browser='chromium') {
  if(!['chromium','firefox','safari'].includes(browser))throw Error('Unknown proof browser');
  return {
    manifest_version:3,name:'Scryframe source proof',version:'0.1.0',
    permissions:['activeTab','scripting'],
    action:{default_title:'Run owned video-source proof'},
    background:browser==='chromium'?{service_worker:'background.js',type:'module'}:{scripts:['background.js'],type:'module'},
    ...(browser==='firefox'?{browser_specific_settings:{gecko:{id:'scryframe-source-proof@strixia.local'}}}:{}),
    content_security_policy:{extension_pages:"script-src 'self'; object-src 'none'; connect-src 'none'"},
  };
}
