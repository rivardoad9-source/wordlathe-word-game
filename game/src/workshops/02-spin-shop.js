// Workshop 2 of 8, Spin Shop: 15 work orders, par 2 to 4.
// Written by tools/gen-workshops.mjs (do not edit by hand); every par is proved by solver.js.
export const SPIN_SHOP = {"id":2,"name":"Spin Shop","blurb":"SPIN and SHUNT roll letters round the ends: ATE, TEA, EAT.","newTool":"spin","tools":["flip","cut","add","spin","shunt"],
  orders: [
    {"start":"evils","target":"vile","par":2,"hand":[{"kind":"spin"},{"kind":"cut"},{"kind":"cut"}],"solution":[{"card":1,"at":4,"word":"evil"},{"card":0,"at":0,"word":"vile"}]},
    {"start":"owns","target":"now","par":2,"hand":[{"kind":"shunt"},{"kind":"shunt"},{"kind":"shunt"},{"kind":"cut"}],"solution":[{"card":3,"at":3,"word":"own"},{"card":0,"at":0,"word":"now"}]},
    {"start":"opts","target":"pot","par":3,"hand":[{"kind":"shunt"},{"kind":"flip"},{"kind":"cut"},{"kind":"spin"}],"solution":[{"card":2,"at":3,"word":"opt"},{"card":0,"at":0,"word":"top"},{"card":1,"at":0,"word":"pot"}]},
    {"start":"fare","target":"tear","par":3,"hand":[{"kind":"cut"},{"kind":"flip"},{"kind":"shunt"},{"kind":"add","letter":"t"},{"kind":"spin"}],"solution":[{"card":0,"at":0,"word":"are"},{"card":2,"at":0,"word":"ear"},{"card":3,"at":0,"word":"tear"}]},
    {"start":"sweat","target":"beats","par":3,"hand":[{"kind":"add","letter":"r"},{"kind":"spin"},{"kind":"add","letter":"b"},{"kind":"cut"}],"solution":[{"card":3,"at":1,"word":"seat"},{"card":1,"at":0,"word":"eats"},{"card":2,"at":0,"word":"beats"}]},
    {"start":"suit","target":"kits","par":3,"hand":[{"kind":"add","letter":"k"},{"kind":"spin"},{"kind":"add","letter":"a"},{"kind":"shunt"},{"kind":"cut"}],"solution":[{"card":4,"at":1,"word":"sit"},{"card":1,"at":0,"word":"its"},{"card":0,"at":0,"word":"kits"}]},
    {"start":"spot","target":"opt","par":3,"hand":[{"kind":"cut"},{"kind":"cut"},{"kind":"flip"},{"kind":"spin"}],"solution":[{"card":1,"at":0,"word":"pot"},{"card":2,"at":0,"word":"top"},{"card":3,"at":0,"word":"opt"}]},
    {"start":"devil","target":"alive","par":3,"hand":[{"kind":"add","letter":"a"},{"kind":"add","letter":"e"},{"kind":"add","letter":"n"},{"kind":"flip"},{"kind":"cut"}],"solution":[{"card":4,"at":0,"word":"evil"},{"card":3,"at":0,"word":"live"},{"card":0,"at":0,"word":"alive"}]},
    {"start":"rash","target":"hats","par":3,"hand":[{"kind":"shunt"},{"kind":"cut"},{"kind":"add","letter":"t"},{"kind":"add","letter":"a"}],"solution":[{"card":1,"at":0,"word":"ash"},{"card":0,"at":0,"word":"has"},{"card":2,"at":2,"word":"hats"}]},
    {"start":"tape","target":"part","par":3,"hand":[{"kind":"add","letter":"r"},{"kind":"shunt"},{"kind":"cut"},{"kind":"flip"},{"kind":"add","letter":"d"}],"solution":[{"card":2,"at":3,"word":"tap"},{"card":3,"at":0,"word":"pat"},{"card":0,"at":2,"word":"part"}]},
    {"start":"hear","target":"area","par":3,"hand":[{"kind":"add","letter":"a"},{"kind":"cut"},{"kind":"spin"},{"kind":"cut"}],"solution":[{"card":1,"at":0,"word":"ear"},{"card":2,"at":0,"word":"are"},{"card":0,"at":3,"word":"area"}]},
    {"start":"chair","target":"arch","par":4,"hand":[{"kind":"add","letter":"h"},{"kind":"cut"},{"kind":"spin"},{"kind":"cut"},{"kind":"cut"},{"kind":"cut"}],"solution":[{"card":5,"at":3,"word":"char"},{"card":4,"at":1,"word":"car"},{"card":2,"at":0,"word":"arc"},{"card":0,"at":3,"word":"arch"}]},
    {"start":"mate","target":"east","par":4,"hand":[{"kind":"cut"},{"kind":"spin"},{"kind":"add","letter":"s"},{"kind":"spin"},{"kind":"cut"}],"solution":[{"card":0,"at":0,"word":"ate"},{"card":1,"at":0,"word":"tea"},{"card":3,"at":0,"word":"eat"},{"card":2,"at":2,"word":"east"}]},
    {"start":"town","target":"worn","par":4,"hand":[{"kind":"cut"},{"kind":"add","letter":"r"},{"kind":"shunt"},{"kind":"flip"},{"kind":"cut"},{"kind":"cut"}],"solution":[{"card":0,"at":0,"word":"own"},{"card":2,"at":0,"word":"now"},{"card":3,"at":0,"word":"won"},{"card":1,"at":2,"word":"worn"}]},
    {"start":"hits","target":"tin","par":4,"hand":[{"kind":"cut"},{"kind":"add","letter":"n"},{"kind":"spin"},{"kind":"cut"},{"kind":"shunt"}],"solution":[{"card":0,"at":3,"word":"hit"},{"card":1,"at":2,"word":"hint"},{"card":4,"at":0,"word":"thin"},{"card":3,"at":1,"word":"tin"}]},
  ],
};
