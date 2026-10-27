export const cards = {
  arbor: {name:'Northwind Arbor', type:'Fictional land', text:'A quiet place to read a card. This is synthetic fixture content.', color:'mint'},
  ember: {name:'Ember Cartographer', type:'Fictional creature', text:'Maps change; a pinned reference stays clearly marked.', color:'coral'},
  tide: {name:'Tidal Lantern', type:'Fictional artifact', text:'No Magic artwork, models or game rules are used here.', color:'blue'},
  stone: {name:'Stone Courier', type:'Fictional creature', text:'An extra candidate used to test the three-option limit.', color:'sand'},
};
const front = {id:'front', rect:[260,85,140,104], candidates:['arbor'], accepted:'arbor'};
const rear = {id:'rear', rect:[216,155,134,88], candidates:['ember'], accepted:'ember'};
const clear = {id:'single', rect:[240,85,115,160], candidates:['arbor'], accepted:'arbor'};
export const scenes = {
  clear: {title:'Clear card', note:'One supplied detection; hover or focus the rectangle.', surfaces:[clear], boxes:[clear]},
  overlap: {title:'Overlapping cards', note:'Both supplied boxes cover part of the front surface. Choose an instance; box score does not establish stacking order.', surfaces:[rear,front], boxes:[front,rear]},
  repeated: {title:'Two copies, one identity', note:'Same card identity, separate physical instances. Their outlines must remain separate.', surfaces:[{...rear,candidates:['arbor'],accepted:'arbor'},front], boxes:[front,{...rear,candidates:['arbor'],accepted:'arbor'}]},
  uncertain: {title:'Uncertain identity', note:'Supplied plausible alternatives, not probabilities. The correct answer may be absent.', surfaces:[{...clear,accepted:null}], boxes:[{...clear,accepted:null,candidates:['arbor','ember','tide','stone']}]},
  unknown: {title:'No plausible match', note:'An outlined card can stay unidentified without arbitrary suggestions.', surfaces:[{...clear,accepted:null}], boxes:[{...clear,accepted:null,candidates:[]}]},
  empty: {title:'Empty scene', note:'No detections or cards. Do not retain a previous selection.', surfaces:[], boxes:[]},
  duplicate: {title:'Duplicate supplied box', note:'These two boxes explicitly share a fixture instance ID. This does not prove automatic duplicate detection.', surfaces:[clear], boxes:[clear,{...clear,rect:[242,86,113,159]}]},
  missing: {title:'Missing rear detection', note:'The rear drawing exists, but its supplied detection is absent. Hover its exposed area: no card is invented.', surfaces:[rear,front], boxes:[front]},
  false: {title:'False supplied detection', note:'The extra detection has no drawn card. Its overlap exposes the cost of conservative ambiguity handling.', surfaces:[clear], boxes:[clear,{id:'artifact',rect:[280,110,110,120],candidates:[],accepted:null}]},
};
